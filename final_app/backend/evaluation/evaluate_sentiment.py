"""
Evaluate the sentiment models on public labelled test sets (Practical 7).

  python -m evaluation.evaluate_sentiment tweeteval   # 3-class model, TweetEval test (12,284 tweets)
  python -m evaluation.evaluate_sentiment sst2        # faculty default model, SST-2 validation (872)

Datasets are downloaded from the Hugging Face Hub as parquet files.
"""
import sys
import time

import pandas as pd
from huggingface_hub import hf_hub_download
from transformers import pipeline

from .common import DATA_DIR, build_report, save

CONFIGS = {
    "tweeteval": {
        "metric_id": "sentiment-tweeteval",
        "name": "Sentiment (3-class) on TweetEval",
        "model": "cardiffnlp/twitter-roberta-base-sentiment-latest",
        "revision": "3216a57f2a0d9c45a2e6c20157c20c49fb4bf9c7",
        "repo": "cardiffnlp/tweet_eval", "file": "sentiment/test-00000-of-00001.parquet",
        "dataset": {"name": "TweetEval - sentiment", "split": "test",
                    "url": "https://huggingface.co/datasets/cardiffnlp/tweet_eval",
                    "note": "Benchmark test split. The model was fine-tuned on the TweetEval sentiment "
                            "training split, so this is its in-domain held-out test set."},
        "labels": ["Negative", "Neutral", "Positive"],          # dataset: 0 neg, 1 neu, 2 pos
        "text": "text", "target": "label",
        "map": {"negative": 0, "neutral": 1, "positive": 2},
    },
    "sst2": {
        "metric_id": "sentiment-sst2-default",
        "name": "Faculty default model on SST-2",
        "model": "distilbert/distilbert-base-uncased-finetuned-sst-2-english",
        "revision": "714eb0fa89d2f80546fda750413ed43d93601a13",
        "repo": "stanfordnlp/sst2", "file": "data/validation-00000-of-00001.parquet",
        "dataset": {"name": "SST-2 (Stanford Sentiment Treebank, binary)", "split": "validation",
                    "url": "https://huggingface.co/datasets/stanfordnlp/sst2",
                    "note": "The SST-2 test labels are not public, so the validation split is used. "
                            "The model was fine-tuned on the SST-2 training split."},
        "labels": ["Negative", "Positive"],                      # dataset: 0 neg, 1 pos
        "text": "sentence", "target": "label",
        "map": {"negative": 0, "positive": 1},
    },
}


def main(key):
    cfg = CONFIGS[key]
    path = hf_hub_download(cfg["repo"], cfg["file"], repo_type="dataset", local_dir=DATA_DIR / key)
    df = pd.read_parquet(path)
    print(f"{cfg['dataset']['name']}: {len(df)} rows, labels {df[cfg['target']].value_counts().sort_index().to_dict()}")
    clf = pipeline("sentiment-analysis", model=cfg["model"], revision=cfg["revision"], device=-1)

    started = time.perf_counter()
    outputs = clf(df[cfg["text"]].tolist(), batch_size=32, truncation=True)
    runtime = time.perf_counter() - started

    y_pred = [cfg["map"][o["label"].lower()] for o in outputs]
    conf = [o["score"] for o in outputs]
    report = build_report(metric_id=cfg["metric_id"], name=cfg["name"], task="text classification",
                          model=cfg["model"], dataset={**cfg["dataset"], "size": len(df)},
                          labels=cfg["labels"], y_true=df[cfg["target"]].tolist(), y_pred=y_pred,
                          confidences=conf, runtime_s=runtime)
    print(f"Runtime {runtime:.1f} s ({len(df) / runtime:.1f} texts/s on CPU)")
    save(report)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "tweeteval")
