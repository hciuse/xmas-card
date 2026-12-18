#!/usr/bin/env bash
#
# Deploys the Christmas card to the server described in .env.deploy (SFTP or FTP/FTPS).
#
#   bash scripts/deploy.sh --check     test the login and list the target folder
#   bash scripts/deploy.sh --dry-run   build the upload folder and list what would be uploaded
#   bash scripts/deploy.sh             build and upload (asks for confirmation)
#   bash scripts/deploy.sh --yes       build and upload without asking
#   bash scripts/deploy.sh --models    upload the fine-tuned models in training/models/web/ to
#                                      models/ (0.8–1.6 GB each, separate from the card; add --yes)
#   bash scripts/deploy.sh --model=NAME   only the model folder whose name starts with NAME
#                                      (e.g. --model=Qwen2.5-3B-Elf)
#   bash scripts/deploy.sh --subdir=NAME  a second copy in the folder NAME below the card, at
#                                      <url>NAME/ (e.g. --subdir=dev to try something out; the
#                                      live card stays as it is; combine with the options above)
#   bash scripts/deploy.sh --subdir=NAME --remove   take that copy away again (SFTP only): deletes
#                                      the files a card upload puts there, then the empty folders;
#                                      shows the plan and stops unless --yes is given
#
# .env.deploy (never committed) has key=value lines:
#   ftp_host      server name, without ftp:// or sftp://
#   ftp_user      login
#   ftp_pass      password
#   url           public address of the card, e.g. https://example.org/
#   ftp_dir       optional: folder on the server, relative to the login folder (default: the login folder)
#   ftp_protocol  optional: auto (default: SFTP for SSH hosts like *.ssh.*, otherwise FTP), sftp, ftp
#   ftp_port      optional: port (default 22 for SFTP, 21 for FTP)
#   ftp_tls       optional, FTP only: auto (default), required, insecure, off
#
# Only the files the card loads are uploaded (no originals, docs or scripts).
# The password never appears on a command line or in the output.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="${DEPLOY_ENV_FILE:-$ROOT/.env.deploy}"
MODE=deploy
YES=0
ONLY_MODEL=""
SUBDIR=""
for arg in "$@"; do
  case "$arg" in
    --subdir=*)
      SUBDIR="${arg#--subdir=}"
      [[ "$SUBDIR" =~ ^[A-Za-z0-9][A-Za-z0-9._-]*$ ]] || { echo "--subdir takes one folder name (letters, digits, . _ -): $SUBDIR" >&2; exit 2; }
      ;;
    --check) MODE=check ;;
    --dry-run) MODE=dry ;;
    --models) MODE=models ;;
    --remove) MODE=remove ;;
    --model=*)
      MODE=models
      ONLY_MODEL="${arg#--model=}"
      ;;
    --yes | -y) YES=1 ;;
    -h | --help)
      sed -n '2,29p' "$0" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    *)
      echo "Unknown option: $arg (see --help)" >&2
      exit 2
      ;;
  esac
done

# ---- Settings from .env.deploy (read as data, never executed) ------------------
[[ -f "$ENV_FILE" ]] || { echo "Missing $ENV_FILE" >&2; exit 1; }
FTP_HOST="" FTP_USER="" FTP_PASS="" SITE_URL="" FTP_DIR="" FTP_TLS="auto" FTP_PROTOCOL="auto" FTP_PORT=""
while IFS= read -r line || [[ -n "$line" ]]; do
  line="${line%$'\r'}"
  [[ "$line" =~ ^[[:space:]]*(#|$) ]] && continue
  [[ "$line" == *=* ]] || continue
  key="${line%%=*}"
  value="${line#*=}"
  key="${key#"${key%%[![:space:]]*}"}"
  key="${key#export }"
  key="${key%"${key##*[![:space:]]}"}"
  value="${value#"${value%%[![:space:]]*}"}"
  value="${value%"${value##*[![:space:]]}"}"
  if [[ "$value" == \"*\" || "$value" == \'*\' ]]; then value="${value:1:${#value}-2}"; fi
  case "$key" in
    ftp_host) FTP_HOST="$value" ;;
    ftp_user) FTP_USER="$value" ;;
    ftp_pass) FTP_PASS="$value" ;;
    url) SITE_URL="$value" ;;
    ftp_dir) FTP_DIR="$value" ;;
    ftp_tls) FTP_TLS="$value" ;;
    ftp_protocol) FTP_PROTOCOL="$value" ;;
    ftp_port) FTP_PORT="$value" ;;
  esac
done <"$ENV_FILE"

missing=()
[[ -n "$FTP_HOST" ]] || missing+=(ftp_host)
[[ -n "$FTP_USER" ]] || missing+=(ftp_user)
[[ -n "$FTP_PASS" ]] || missing+=(ftp_pass)
[[ -n "$SITE_URL" ]] || missing+=(url)
if ((${#missing[@]})); then
  echo "Missing in $(basename "$ENV_FILE"): ${missing[*]}" >&2
  exit 1
fi
case "$FTP_HOST" in sftp://*) FTP_PROTOCOL=sftp ;; esac
FTP_HOST="${FTP_HOST#*://}"
FTP_HOST="${FTP_HOST%/}"
if [[ "$FTP_PROTOCOL" == auto ]]; then
  if [[ "$FTP_HOST" == *ssh* ]]; then FTP_PROTOCOL=sftp; else FTP_PROTOCOL=ftp; fi
fi
case "$FTP_PROTOCOL" in sftp | ftp) ;; *) echo "Unknown ftp_protocol: $FTP_PROTOCOL (auto, sftp, ftp)" >&2; exit 1 ;; esac
SITE_URL="${SITE_URL%/}/"
FTP_DIR="${FTP_DIR#/}"
[[ -z "$FTP_DIR" || "$FTP_DIR" == */ ]] || FTP_DIR="$FTP_DIR/"
BASE_DIR="$FTP_DIR" # the card's own folder: the login test lists this one (a --subdir may not exist yet)
if [[ -n "$SUBDIR" ]]; then
  # a copy below the card: its own folder and its own address
  FTP_DIR="$FTP_DIR$SUBDIR/"
  SITE_URL="$SITE_URL$SUBDIR/"
fi
REMOTE="ftp://$FTP_HOST${FTP_PORT:+:$FTP_PORT}/$FTP_DIR"

# ---- Temporary files (removed on exit) -----------------------------------------
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
NETRC="$WORK/netrc"
(umask 077 && printf 'machine %s login %s password %s\n' "$FTP_HOST" "$FTP_USER" "$FTP_PASS" >"$NETRC")
BUILD="$WORK/site"

# ---- SFTP (OpenSSH): the password comes from a private file via SSH_ASKPASS -----
PASSFILE="$WORK/pass"
(umask 077 && printf '%s\n' "$FTP_PASS" >"$PASSFILE")
ASKPASS="$WORK/askpass"
(umask 077 && printf '#!/bin/sh\ncat "%s"\n' "$PASSFILE" >"$ASKPASS" && chmod 700 "$ASKPASS")
sftp_run() {
  # Runs the sftp commands in file $1. They are fed on stdin, because batch mode (-b)
  # turns password login off. Output goes to $WORK/sftp.out; returns 1 if any command
  # other than mkdir (folders may already exist) reported an error.
  SSH_ASKPASS="$ASKPASS" SSH_ASKPASS_REQUIRE=force DISPLAY="${DISPLAY:-:0}" \
    sftp -P "${FTP_PORT:-22}" \
    -o PubkeyAuthentication=no -o PreferredAuthentications=password,keyboard-interactive \
    -o NumberOfPasswordPrompts=1 -o StrictHostKeyChecking=accept-new -o ConnectTimeout=20 \
    "$FTP_USER@$FTP_HOST" <"$1" >"$WORK/sftp.out" 2>&1 || true
  grep -q '^sftp>' "$WORK/sftp.out" || return 1 # never got a prompt: login failed
  awk '/^sftp> /{cmd=$2; next}
       /(Couldn.t|No such file|Permission denied|[Ff]ailure|not found|Connection closed)/{ if (cmd !~ /^-?mkdir$/) bad=1 }
       END{exit bad}' "$WORK/sftp.out"
}

# ---- Connection and encryption --------------------------------------------------
TLS=()
TLS_NOTE=""
probe() {
  # lists the target folder; returns curl's exit code
  curl --silent --show-error --max-time 30 --netrc-file "$NETRC" ${TLS[@]+"${TLS[@]}"} --list-only "ftp://$FTP_HOST${FTP_PORT:+:$FTP_PORT}/$BASE_DIR" \
    >"$WORK/listing" 2>"$WORK/error"
}
connect() {
  if [[ "$FTP_PROTOCOL" == sftp ]]; then
    printf '%s\n' "${BASE_DIR:+cd \"$BASE_DIR\"}" "ls -1" | sed '/^$/d' >"$WORK/check.batch"
    if sftp_run "$WORK/check.batch"; then
      TLS_NOTE="SFTP (encrypted)"
      grep -v '^sftp>' "$WORK/sftp.out" | grep -v '^Connected to' >"$WORK/listing" || true
      return 0
    fi
    echo "SFTP connection failed: $(grep -v '^sftp>' "$WORK/sftp.out" | tail -3)" >&2
    return 1
  fi
  case "$FTP_TLS" in
    required) TLS=(--ssl-reqd) TLS_NOTE="FTPS" ;;
    insecure) TLS=(--ssl-reqd --insecure) TLS_NOTE="FTPS, certificate not checked" ;;
    off) TLS=() TLS_NOTE="plain FTP (unencrypted)" ;;
    auto)
      TLS=(--ssl-reqd) TLS_NOTE="FTPS"
      local code=0
      probe || code=$?
      case "$code" in
        0) return 0 ;;
        35 | 60)
          # TLS offered, but the certificate doesn't verify (common on shared hosting)
          TLS=(--ssl-reqd --insecure) TLS_NOTE="FTPS, certificate not checked"
          ;;
        64)
          # The server offers no TLS at all
          TLS=() TLS_NOTE="plain FTP (unencrypted – the server offers no FTPS)"
          ;;
        *)
          echo "Connection failed (curl $code): $(cat "$WORK/error")" >&2
          return 1
          ;;
      esac
      ;;
    *)
      echo "Unknown ftp_tls value: $FTP_TLS (auto, required, insecure, off)" >&2
      return 1
      ;;
  esac
  local code=0
  probe || code=$?
  if ((code)); then
    echo "Connection failed (curl $code): $(cat "$WORK/error")" >&2
    return 1
  fi
}

# ---- Files the card loads --------------------------------------------------------
build() {
  cd "$ROOT"
  shopt -s nullglob
  FILES=(
    index.html url-generator.html styles.css
    tools/team-answers.html tools/dialogue-editor.html tools/extras-file.js
    tools/training-review.html training/data/dialogues.jsonl
    config.js team.js team-extra.js dialogues.js dialogues-extra.js snow.js elves.js scenes.js play.js decor.js talk.js days.js advent-doors.js advent.js card.js
    assets/images/background.jpg assets/images/background-vr.jpg assets/images/background-notes.jpg
    assets/images/background-lab.jpg assets/images/og-image.jpg assets/images/.htaccess
    assets/logo/HCIUSE.svg assets/audio/music.mp3
    assets/images/faces/face-crops.js
    assets/images/faces/web/*.jpg assets/images/faces/web/*/*.jpg
    assets/images/mushrooms/*.svg
  )
  shopt -u nullglob
  local f
  for f in "${FILES[@]}"; do
    [[ -f "$f" ]] || { echo "Missing file for the card: $f" >&2; exit 1; }
    mkdir -p "$BUILD/$(dirname "$f")"
    cp "$f" "$BUILD/$f"
  done
  # Every local script, stylesheet and asset index.html refers to must be in the upload
  local ref
  while IFS= read -r ref; do
    ref="${ref#./}"
    [[ -f "$BUILD/$ref" ]] || { echo "index.html uses $ref, but it is not in the upload list" >&2; exit 1; }
  done < <(grep -oE '(src|href)="[^"#:]+\.(js|css|jpg|png|mp3)"' index.html | sed -E 's/^(src|href)="//; s/"$//')
  # Link previews (og:image) need the card's real address
  SITE_URL="$SITE_URL" perl -pi -e 's#https://hciuse\.github\.io/xmas-card/#$ENV{SITE_URL}#g' "$BUILD/index.html"
  # A version marker, so the online check can tell the new upload from a cached old page
  STAMP="$(git -C "$ROOT" rev-parse --short HEAD 2>/dev/null || echo nogit)-$(date +%Y%m%d%H%M%S)"
  STAMP="$STAMP" perl -pi -e 's#</head>#  <meta name="deploy-version" content="$ENV{STAMP}" />\n  </head>#' "$BUILD/index.html"
  # The same marker on every local script and stylesheet: a browser that still holds an older
  # styles.css or scenes.js would otherwise mix it with the new page (the server sends no
  # cache rules for them, so browsers keep them for as long as they guess is fine)
  STAMP="$STAMP" perl -pi -e 's#\b(src|href)="([^"\#:?]+\.(?:js|css))"#$1="$2?v=$ENV{STAMP}"#g' "$BUILD/index.html"
  SIZE="$(du -sh "$BUILD" | cut -f1 | tr -d ' ')"
}

summary() {
  echo "Card address: $SITE_URL"
  echo "Protocol: $FTP_PROTOCOL"
  echo "Target folder: ${FTP_DIR:-(login folder)}"
  local dirty
  dirty="$(git -C "$ROOT" status --porcelain -- . ':!.env*' 2>/dev/null | wc -l | tr -d ' ')"
  echo "Branch: $(git -C "$ROOT" rev-parse --abbrev-ref HEAD) @ $(git -C "$ROOT" rev-parse --short HEAD)$( ((dirty)) && echo " (with $dirty uncommitted or untracked changes)")"
  echo "Files: ${#FILES[@]} ($SIZE)"
}

case "$MODE" in
  check)
    connect
    echo "Login OK – $TLS_NOTE"
    if [[ -n "$SUBDIR" ]]; then
      echo "Target folder: $FTP_DIR (created by the upload if it is missing)"
      echo "The folder above it, ${BASE_DIR:-(login folder)}, contains:"
    else
      echo "Target folder ${FTP_DIR:-(login folder)} contains:"
    fi
    sed 's/^/  /' "$WORK/listing"
    exit 0
    ;;
  dry)
    build
    summary
    echo "Would upload:"
    printf '  %s\n' "${FILES[@]}"
    exit 0
    ;;
esac

# Fine-tuned models: uploaded on their own, they are large and rarely change
models() {
  [[ -d "$ROOT/training/models/web" ]] || { echo "No converted models in training/models/web (see training/README.md)" >&2; exit 1; }
  mkdir -p "$BUILD"
  ln -s "$ROOT/training/models/web" "$BUILD/models"
  FILES=()
  while IFS= read -r f; do FILES+=("$f"); done < <(cd "$BUILD" && find -L models/"$ONLY_MODEL"* -type f ! -name ".*" | sort)
  ((${#FILES[@]})) || { echo "No model folder starts with \"$ONLY_MODEL\" in training/models/web" >&2; exit 1; }
  SIZE="$(cd "$BUILD" && du -shLc models/"$ONLY_MODEL"* | tail -1 | cut -f1 | tr -d ' ')"
  echo "Models: $(cd "$BUILD/models" && ls -d "$ONLY_MODEL"*/ | tr -d / | tr '\n' ' ')"
}

confirm() { # $1: the question, $2: what --yes would do
  ((YES)) && return 0
  if [[ -t 0 ]]; then
    read -r -p "$1 [y/N] " answer
    [[ "$answer" =~ ^[yYjJ] ]] || { echo "Cancelled."; exit 1; }
  else
    echo "Not a terminal: run with --yes to $2." >&2
    exit 1
  fi
}

# Take a --subdir copy away again. Every path starts with the copy's folder, so nothing
# outside it can be hit, and only files a card upload puts there are deleted: anything
# else keeps its folder from being removed and is reported.
if [[ "$MODE" == remove ]]; then
  [[ -n "$SUBDIR" ]] || { echo "--remove needs --subdir=NAME: it takes away a copy below the card, never the card itself." >&2; exit 2; }
  [[ "$FTP_PROTOCOL" == sftp ]] || { echo "--remove works over SFTP only." >&2; exit 1; }
  build
  echo "Folder to remove: $FTP_DIR (the copy at $SITE_URL, ${#FILES[@]} card files)"
  confirm "Delete $FTP_DIR on the server now?" "delete it"
  connect
  BATCH="$WORK/remove.batch"
  : >"$BATCH"
  for f in "${FILES[@]}"; do printf -- '-rm "%s%s"\n' "$FTP_DIR" "$f" >>"$BATCH"; done
  # folders, deepest first
  for f in "${FILES[@]}"; do
    d="$(dirname "$f")"
    while [[ "$d" != . ]]; do
      echo "$d"
      d="$(dirname "$d")"
    done
  done | sort -ru | while IFS= read -r d; do printf -- '-rmdir "%s%s"\n' "$FTP_DIR" "$d" >>"$BATCH"; done
  printf -- '-rmdir "%s"\n' "${FTP_DIR%/}" >>"$BATCH"
  sftp_run "$BATCH" || true
  # Gone? Listing the folder must fail now
  printf 'ls -1a "%s"\n' "${FTP_DIR%/}" >"$WORK/left.batch"
  if sftp_run "$WORK/left.batch"; then
    echo "The folder $FTP_DIR is still there. It contains:" >&2
    grep -v '^sftp>' "$WORK/sftp.out" | grep -v '^Connected to' | sed 's/^/  /' >&2
    exit 1
  fi
  grep -q '^sftp>' "$WORK/sftp.out" || { echo "Could not check whether $FTP_DIR is gone: the connection failed." >&2; exit 1; }
  status="$(curl --silent --max-time 30 -H 'Cache-Control: no-cache' -o /dev/null -w '%{http_code}' "${SITE_URL}?deploycheck=$(date +%s)")"
  echo "Removed $FTP_DIR – $SITE_URL now answers HTTP $status"
  exit 0
fi

if [[ "$MODE" == models ]]; then models; else build; fi
summary
confirm "Upload to $SITE_URL now?" "upload"
connect
echo "Connected – $TLS_NOTE"

if [[ "$FTP_PROTOCOL" == sftp ]]; then
  # One sftp session: create the folders (ignoring "exists"), then put every file
  BATCH="$WORK/upload.batch"
  : >"$BATCH"
  [[ -n "$FTP_DIR" ]] && printf -- '-mkdir "%s"\ncd "%s"\n' "${FTP_DIR%/}" "$FTP_DIR" >>"$BATCH"
  for d in $(printf '%s\n' "${FILES[@]}" | xargs -n1 dirname | sort -u | grep -v '^\.$'); do
    path=""
    IFS=/ read -ra parts <<<"$d"
    for part in "${parts[@]}"; do
      path="${path:+$path/}$part"
      printf -- '-mkdir "%s"\n' "$path" >>"$BATCH"
    done
  done
  for f in "${FILES[@]}"; do printf 'put "%s" "%s"\n' "$BUILD/$f" "$f" >>"$BATCH"; done
  if ! sftp_run "$BATCH"; then
    echo "Upload failed: $(grep -v '^sftp>' "$WORK/sftp.out" | tail -5)" >&2
    exit 1
  fi
else
  # One curl run uploads everything over a single connection
  CFG="$WORK/upload.cfg"
  : >"$CFG"
  for f in "${FILES[@]}"; do
    printf 'upload-file = "%s"\nurl = "%s%s"\n' "$BUILD/$f" "$REMOTE" "$f" >>"$CFG"
  done
  curl --silent --show-error --fail --netrc-file "$NETRC" ${TLS[@]+"${TLS[@]}"} --ftp-create-dirs --config "$CFG"
fi
echo "Uploaded ${#FILES[@]} files."

if [[ "$MODE" == models ]]; then
  bad=0
  for d in "$BUILD"/models/"$ONLY_MODEL"*/; do
    u="${SITE_URL}models/$(basename "$d")/resolve/main/mlc-chat-config.json"
    status="$(curl --silent --max-time 30 -o /dev/null -w '%{http_code}' "$u")"
    echo "$status $u"
    [[ "$status" == 200 ]] || bad=1
  done
  exit "$bad"
fi

# ---- Is the card online? -----------------------------------------------------------
sleep 1
status="$(curl --silent --location --max-time 30 -H 'Cache-Control: no-cache' -o "$WORK/page.html" -w '%{http_code}' "${SITE_URL}?deploycheck=$(date +%s)")"
if [[ "$status" == 200 ]] && grep -q "$STAMP" "$WORK/page.html"; then
  echo "Online: $SITE_URL (HTTP 200, version $STAMP)"
elif [[ "$status" == 200 ]]; then
  echo "Warning: $SITE_URL answers, but still shows an older version (a cache in between, or ftp_dir points elsewhere). Try again in a few minutes." >&2
  exit 1
else
  echo "Warning: $SITE_URL answered HTTP $status – the files are probably outside the web folder: check ftp_dir." >&2
  exit 1
fi
