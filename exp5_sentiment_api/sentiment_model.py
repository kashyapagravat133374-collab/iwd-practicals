"""
Loads the pretrained Transformer sentiment model and turns its output into
Positive / Negative / Neutral, as the experiment's aim asks.

Default model: cardiffnlp/twitter-roberta-base-sentiment-latest, a RoBERTa-base
model fine-tuned for 3-class sentiment (negative, neutral, positive).

The faculty code uses pipeline("sentiment-analysis") with no model name. That
loads distilbert-base-uncased-finetuned-sst-2-english, which only has the labels
POSITIVE and NEGATIVE, so it can never answer "Neutral". It can still be selected
with SENTIMENT_MODEL=distilbert/distilbert-base-uncased-finetuned-sst-2-english.
"""
import os

from transformers import pipeline

DEFAULT_MODEL = "cardiffnlp/twitter-roberta-base-sentiment-latest"
DEFAULT_REVISION = "3216a57f2a0d9c45a2e6c20157c20c49fb4bf9c7"  # pinned commit
MAX_CHARS = 1000

# Raw model labels -> the three labels returned by the API
LABEL_MAP = {
    "positive": "Positive", "pos": "Positive", "label_2": "Positive",
    "negative": "Negative", "neg": "Negative", "label_0": "Negative",
    "neutral": "Neutral", "neu": "Neutral", "label_1": "Neutral",
}


class SentimentModel:
    def __init__(self, model_name=None, revision=None):
        self.name = model_name or os.environ.get("SENTIMENT_MODEL", DEFAULT_MODEL)
        if revision is None and self.name == DEFAULT_MODEL:
            revision = DEFAULT_REVISION
        self.pipe = pipeline("sentiment-analysis", model=self.name,
                             revision=revision, device=-1)
        self.labels = sorted({LABEL_MAP.get(l.lower(), l)
                              for l in self.pipe.model.config.id2label.values()})

    def predict(self, text):
        """Return the sentiment, its confidence and the score of every label."""
        scores = self.pipe(text, top_k=None, truncation=True)
        if scores and isinstance(scores[0], list):  # some versions nest one level
            scores = scores[0]
        by_label = {LABEL_MAP.get(s["label"].lower(), s["label"]): float(s["score"])
                    for s in scores}
        best = max(by_label, key=by_label.get)
        return {
            "sentiment": best,
            "confidence": round(by_label[best], 4),
            "scores": {k: round(v, 4) for k, v in sorted(by_label.items())},
        }
