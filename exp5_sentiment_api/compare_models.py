"""
Compare the faculty's default pipeline("sentiment-analysis") model with the
3-class model used by this API on the same sentences.
The default model (DistilBERT fine-tuned on SST-2) only knows POSITIVE/NEGATIVE.
"""
from transformers import pipeline

from sentiment_model import SentimentModel

default = pipeline("sentiment-analysis",
                   model="distilbert/distilbert-base-uncased-finetuned-sst-2-english",
                   revision="714eb0fa89d2f80546fda750413ed43d93601a13")
three = SentimentModel()
S = ["I really enjoyed this product.", "I am very disappointed with this product.",
     "The meeting is scheduled for 3 pm.", "The package arrived on Tuesday.",
     "The app has a settings page and a search bar."]
print(f"{'Sentence':48} {'Faculty default (SST-2)':26} {'3-class model used'}")
for s in S:
    d = default(s)[0]
    t = three.predict(s)
    print(f"{s:48} {d['label'] + ' ' + format(d['score'], '.4f'):26} "
          f"{t['sentiment']} {t['confidence']:.4f}")
