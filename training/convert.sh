#!/usr/bin/env bash
#
# Fine-tuned adapter → WebLLM model folder (q4f16_1), reusing the compiled library of
# WebLLM's prebuilt model with the same architecture (so no wasm build is needed).
#
#   bash training/convert.sh qwen2.5-1.5b Qwen/Qwen2.5-1.5B-Instruct mlc-ai/Qwen2.5-1.5B-Instruct-q4f16_1-MLC Qwen2.5-1.5B-Elf
#
#   $1  adapter name in training/adapters/
#   $2  base model the adapter was trained on
#   $3  WebLLM's prebuilt model of that base (its config and tokenizer are reused)
#   $4  name of the result → training/models/web/<name>-q4f16_1-MLC/resolve/main/
#
# Needs training/.venv (mlx-lm) and training/.venv-mlc (MLC-LLM), see training/README.md.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
ADAPTER="$1" BASE="$2" PREBUILT="$3" NAME="$4"
FUSED="training/models/$ADAPTER-elf"
PRE="training/models/prebuilt-$ADAPTER"
OUT="training/models/web/$NAME-q4f16_1-MLC/resolve/main" # WebLLM appends resolve/main/ to the URL

echo "1/4 fuse adapter into $BASE"
training/.venv/bin/mlx_lm.fuse --model "$BASE" --adapter-path "training/adapters/$ADAPTER" --save-path "$FUSED"

echo "2/4 fetch config and tokenizer of $PREBUILT"
training/.venv/bin/python - "$PREBUILT" "$PRE" <<'EOF'
import sys
from huggingface_hub import hf_hub_download, list_repo_files
repo, out = sys.argv[1:]
for f in list_repo_files(repo):
    if not f.startswith("params_shard") and f not in (".gitattributes", "README.md"):
        hf_hub_download(repo, f, local_dir=out)
EOF

echo "3/4 quantise to q4f16_1"
mkdir -p "$OUT"
training/.venv-mlc/bin/python -m mlc_llm convert_weight "$FUSED" --quantization q4f16_1 --device cpu -o "$OUT"

echo "4/4 check against the prebuilt and copy its config"
python3 - "$OUT" "$PRE" <<'EOF'
import json, sys
out, pre = sys.argv[1:]
def tensors(d):
    j = json.load(open(f"{d}/tensor-cache.json"))
    return {r["name"]: (tuple(r["shape"]), r["dtype"]) for s in j["records"] for r in s["records"]}
a, b = tensors(out), tensors(pre)
if a != b:
    sys.exit(f"tensors differ from the prebuilt model: {[k for k in b if a.get(k) != b[k]][:5]}")
print(f"{len(a)} tensors match the prebuilt model")
EOF
for f in "$PRE"/*; do
  case "$(basename "$f")" in tensor-cache.json | ndarray-cache.json) ;; *) cp "$f" "$OUT/" ;; esac
done
echo "done: $OUT ($(du -sh "$OUT" | cut -f1))"
