"""
Answers prepared requests with an mlx model, optionally with a LoRA adapter.
Called by compare.mjs; reads and writes JSON so the prompt code stays in JavaScript.

  python answer.py requests.json answers.json --model Qwen/Qwen2.5-1.5B-Instruct [--adapter DIR] [--runs 2]

Settings as in talk.js: temperature 0.7, at most 48 new tokens.
"""

import argparse
import json
import time

import mlx.core as mx
from mlx_lm import generate, load
from mlx_lm.sample_utils import make_sampler

parser = argparse.ArgumentParser()
parser.add_argument("requests")
parser.add_argument("answers")
parser.add_argument("--model", required=True)
parser.add_argument("--adapter")
parser.add_argument("--runs", type=int, default=2)
parser.add_argument("--max-tokens", type=int, default=48)
parser.add_argument("--temp", type=float, default=0.7)
args = parser.parse_args()

model, tokenizer = load(args.model, adapter_path=args.adapter)
sampler = make_sampler(temp=args.temp)
requests = json.load(open(args.requests, encoding="utf-8"))

answers = []
for i, r in enumerate(requests):
    # a request is either system + user, or a full message list (with history)
    messages = r.get("messages") or [{"role": "system", "content": r["system"]}, {"role": "user", "content": r["user"]}]
    prompt = tokenizer.apply_chat_template(messages, add_generation_prompt=True, tokenize=False)
    runs = []
    for run in range(args.runs):
        mx.random.seed(1000 * i + run)
        t0 = time.time()
        raw = generate(model, tokenizer, prompt=prompt, max_tokens=args.max_tokens, sampler=sampler, verbose=False)
        runs.append({"raw": raw, "ms": round((time.time() - t0) * 1000)})
    answers.append({"key": r["key"], "runs": runs})
    print(f"{i + 1}/{len(requests)}", flush=True)

json.dump(answers, open(args.answers, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
