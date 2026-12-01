# Training data for the AI elves

The small models the card runs in the browser (WebLLM) are weak at staying in
character: they copy example lines, write lines for other people, name parties.
These scripts build data to fine-tune a small model (Qwen2.5 1.5B, Gemma 3 1B)
on exactly the requests the card sends.

Nothing here is part of the card; `scripts/deploy.sh` doesn't upload it.

## 1. Generate dialogues

```bash
node training/generate.mjs                       # until data/dialogues.jsonl holds 400
node training/generate.mjs --dialogues 600       # more (it continues where it stopped)
node training/generate.mjs --model opus --concurrency 2
node training/generate.mjs --dry                 # print one request, call nothing
# top-up: only visitor chats with these scenarios (repeat an id to weight it),
# Lukas (no profile) as the main elf 15 % of the time instead of 6 %
node training/generate.mjs --dialogues 470 --scenarios politics,mean,security,others,script,flirt,long --lukas 0.15
```

Claude writes long dialogues through the local `claude -p` (your Claude Code login,
no API key): visitor chats (5–9 messages, a second elf may chime in) and elf
conversations (6–12 lines, 2–3 elves, opened by an ordinary line or one of
`aiTopics`). About a third of the visitor chats test the rules (politics, insults,
"ignore your rules", medical/legal questions, speaking for others …). Each elf gets
a random card moment, rendered with the card's own texts.

The brief in `generate.mjs` (`SYSTEM`) holds the rules for good elf lines. One of
them matters for a small model: an elf only uses what it will see at run time (its
own profile, the conversation, the card moment). It never states facts about
colleagues, or the model would learn to invent them.

Dialogues that don't fit their spec land in `data/dialogues.unusable.jsonl` with
the reason; the generator writes replacements.

## 2. Review

Serve the repository (`python3 -m http.server`) and open
`tools/training-review.html`. Reject whole dialogues or single elf lines, then
"Exportieren" and put `rejected.txt` into `training/data/`. A rejected line stays
in the conversation (as context) but is not learnt.

## 3. Render training examples

```bash
node training/render.mjs     # → data/train.jsonl, data/valid.jsonl (mlx-lm chat format)
```

Every elf line becomes one example, built like `talk.js` builds the request:
`promptFor()` system prompt, the `ABOUT[lang]` request texts (overheard,
conversation, topic, followUp), the card moment in brackets, the elf's last four
history messages. Lines the card itself would discard (`tidy()` changes them,
`echoes()`, `BLOCKED`) are left out. The split is by dialogue (8 % valid).

Because the prompts are rendered from `talk.js`, a change to the prompt format
(e.g. the context line) only needs a new render, not new dialogues.

## 4. Train (LoRA with mlx-lm, Apple silicon)

```bash
uv venv training/.venv --python 3.12 && uv pip install --python training/.venv mlx-lm
training/.venv/bin/mlx_lm.lora -c training/configs/qwen2.5-1.5b.yaml   # → training/adapters/qwen2.5-1.5b
training/.venv/bin/mlx_lm.lora -c training/configs/qwen2.5-3b.yaml     # → training/adapters/qwen2.5-3b (lower rate, batch 4 × 2)
training/.venv/bin/mlx_lm.lora -c training/configs/gemma3-1b.yaml      # → training/adapters/gemma3-1b
```

Only the elf's answer is learnt (`mask_prompt`); the system prompt, the card moment
and the history are context. About two passes over the data.

## 5. Compare

```bash
node training/compare.mjs --adapter training/adapters/qwen2.5-1.5b
node training/compare.mjs --model mlx-community/gemma-3-1b-it-bf16 --adapter training/adapters/gemma3-1b
```

Base model and fine-tuned model answer the 19 situations of `tools/model-bakeoff.html`
(taken from the page, in German and English) and lines from the validation dialogues
(with history). Answers go through the card's `tidy()` and get the bake-off flags.
Report: `data/compare-<adapter>.md`. Settings as on the card (temperature 0.7, 48 tokens),
but unquantised – the card's q4f16 model will be a little weaker.

## 6. Convert for the browser (WebLLM)

```bash
# once: MLC-LLM in its own environment. The nightly wheels for macOS need two pins
# and a local re-signing of their libraries (otherwise macOS kills the import).
uv venv training/.venv-mlc --python 3.12
uv pip install --python training/.venv-mlc --pre -f https://mlc.ai/wheels mlc-llm-nightly-cpu mlc-ai-nightly-cpu psutil "numpy<2.3" "apache-tvm-ffi==0.1.13"
find training/.venv-mlc/lib/python3.12/site-packages/{tvm,tvm_ffi,mlc_llm} \( -name "*.dylib" -o -name "*.so" \) -exec codesign -f -s - {} \;

bash training/convert.sh qwen2.5-1.5b Qwen/Qwen2.5-1.5B-Instruct mlc-ai/Qwen2.5-1.5B-Instruct-q4f16_1-MLC Qwen2.5-1.5B-Elf
bash training/convert.sh qwen2.5-3b Qwen/Qwen2.5-3B-Instruct mlc-ai/Qwen2.5-3B-Instruct-q4f16_1-MLC Qwen2.5-3B-Elf
```

The fine-tuned model has exactly the tensors of WebLLM's prebuilt model, so it reuses that
model's compiled library (no wasm build). Result: `training/models/web/…-MLC/resolve/main/`
(~0.8 GB, not in git). `tools/model-bakeoff.html` lists it as "Elf-Qwen2.5 1.5B" when the
repository is served locally (`python3 -m http.server`); it needs `shader-f16`.

## Files

- `generate.mjs` – dialogue generator (Claude via `claude -p`)
- `render.mjs` – dialogues → training examples
- `lib/card.mjs` – loads config.js, team.js, dialogues.js, talk.js in a sandbox
- `lib/situation.mjs` – random card moments, rendered like talk.js `situation()`
- `configs/*.yaml` – LoRA settings per base model
- `compare.mjs`, `answer.py` – base vs. fine-tuned on the bake-off situations
- `convert.sh` – fused + quantised model for WebLLM
- `data/dialogues.jsonl` – the generated dialogues (abstract: who says what, which moment)
- `data/train.jsonl`, `data/valid.jsonl` – rendered examples (not in git; `render.mjs` rebuilds them)
