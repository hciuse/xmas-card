---
name: deploy-card
description: Use when the user asks to deploy, publish, upload or put the xmas card online, to update the live card, or to check the deployment server, .env.deploy or why the live card is missing or outdated.
---

# Deploying the xmas card

`scripts/deploy.sh` uploads exactly the files the card loads (about 24 files,
~3 MB) to the server in `.env.deploy` and then checks that the card answers at
the public `url`. It uses SFTP for SSH hosts (Strato `*.ssh.*`) and FTP/FTPS
otherwise. Uploading publishes the card: everyone with the address sees it.

## Rules

- `.env.deploy` holds the server password. Never print, `cat`, quote or commit
  it. To see which settings exist, show names only:
  `sed -E 's/=.*/=<set>/' .env.deploy`
- Run the real upload only when the user asked in this conversation to deploy
  now. Otherwise stop after the dry run and ask.
- `--check` and `--dry-run` upload nothing; they are always fine to run.
- The script uploads the working tree as it is, not a commit.
- Which branch goes live is the user's call. `main` is the default; a feature
  branch is fine when the user says so.
- You may add or change the non-secret keys (`url`, `ftp_dir`, `ftp_protocol`,
  `ftp_port`, `ftp_tls`) after telling the user, one line at a time, e.g.
  `printf 'ftp_dir=%s\n' "htdocs" >> .env.deploy` – without reading the file.
  Never touch `ftp_user` or `ftp_pass`; the user edits those.

## Steps

1. `git status --short` and `git rev-parse --abbrev-ref HEAD`. If any line
   other than `.env*` shows up (changed or untracked files), or the branch is
   not the one the user wants live, say so and ask whether to deploy as is,
   commit first or switch branches.
2. `bash scripts/deploy.sh --check` – logs in and lists the target folder.
3. `bash scripts/deploy.sh --dry-run` – shows card address, target folder,
   protocol, branch, file list and size (use this to see `url`/`ftp_dir`).
4. If the user asked to deploy: `bash scripts/deploy.sh --yes`
   (`--yes` is needed: without a terminal the script won't ask and stops).
5. Report: the card address, branch and commit, number of files, and the
   script's last line ("Online: …" or the warning). Suggest opening the card
   and a personalised link made with `url-generator.html` on the live site.

## When something fails

| Script says | Do |
| --- | --- |
| `Missing …/.env.deploy` | The file is missing: ask the user to create it (keys in the table below). |
| `Missing in .env.deploy: …` | Ask the user to add those keys (names in the table below). |
| `SFTP connection failed: … Permission denied` | Wrong user or password. Key login is switched off on purpose; ask the user to check the password. |
| `REMOTE HOST IDENTIFICATION HAS CHANGED` or `Host key verification failed` | Stop. Don't remove the known_hosts entry or bypass the check; tell the user (server moved, or someone in between). |
| `Connection failed (curl 67)` | FTP login refused: ask the user to check user and password. |
| `Connection failed (curl 7)` | Port closed: an SSH host needs SFTP (`ftp_protocol=sftp`), an FTP host FTP. |
| `Warning: … answered HTTP 404/403` | Files landed outside the web folder. Run `--check`, ask the user for the domain's folder (Strato: domain settings → target directory), set `ftp_dir`, and ask before deploying again. |
| `Warning: … still shows an older version` | A cache in front of the site, or `ftp_dir` points at a folder the domain doesn't use. Wait a few minutes and open the card; if it stays old, check `ftp_dir` as above. |
| `Missing file for the card: …` / `index.html uses …` | A new asset isn't in the `FILES` list in `scripts/deploy.sh`; add it there. |

## Settings in .env.deploy

| Key | Meaning |
| --- | --- |
| `ftp_host` | Server name, without `sftp://` or `ftp://` |
| `ftp_user`, `ftp_pass` | Login (quotes around values are optional) |
| `url` | Public address of the card, e.g. `https://example.org/` |
| `ftp_dir` | Optional folder on the server, relative to the login folder |
| `ftp_protocol` | Optional: `auto` (default), `sftp`, `ftp` |
| `ftp_port` | Optional: default 22 (SFTP) or 21 (FTP) |
| `ftp_tls` | Optional, FTP only: `auto` (default), `required`, `insecure`, `off` |

## Notes

- The link-preview tags in `index.html` point at `hciuse.github.io`; the script
  replaces that with `url` in the uploaded copy only.
- In the uploaded `index.html` every local script and stylesheet link gets `?v=<version>`
  (the same marker as the `deploy-version` meta tag). The server sends no cache rules for
  them, and a browser that kept an older `styles.css` once showed the new trees with
  black blobs (2026-12-18). Keep this step when changing the build.
- On the first SFTP connection the server's host key is stored in
  `~/.ssh/known_hosts` (`StrictHostKeyChecking=accept-new`); later changes are
  refused.
- Fine-tuned models (`training/models/web/`, ~0.8 GB each) are not part of a normal
  deploy. `bash scripts/deploy.sh --models --yes` uploads them to `models/` on the
  server and checks each `mlc-chat-config.json` URL; only needed after a new
  conversion (`training/convert.sh`). Same rule as the card: only when the user asks.
- A copy to try something out: `bash scripts/deploy.sh --subdir=dev --yes` uploads the
  working tree to the folder `dev/` below the card and checks `<url>dev/`; the live card
  stays as it is. `--check` and `--dry-run` take `--subdir` too. The copy has no `models/`
  of its own, so the fine-tuned AI sizes don't load there (add `--models` to upload them
  into the copy as well). Same rule as the card: only when the user asks.
- Taking such a copy away again: `bash scripts/deploy.sh --subdir=dev --remove` shows the
  folder it would delete and stops; with `--yes` it deletes the card files in `dev/` and the
  empty folders, then checks that the folder is gone (SFTP only). It needs `--subdir`, so it
  can never delete the card itself; files that no card upload put there stay and are listed.
  Deleting can't be undone: only when the user asks. A copy with `models/` keeps them.
- New files the card loads (scripts, images) must be added to `FILES` in
  `scripts/deploy.sh`; the script refuses to upload if `index.html` refers to
  a local file that isn't in the list.
