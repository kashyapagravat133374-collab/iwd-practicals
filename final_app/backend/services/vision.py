"""Image classification with a pretrained MobileNetV2 (ImageNet, CPU)."""
import io
import os
import time

import torch
from PIL import Image, UnidentifiedImageError
from torchvision.models import MobileNet_V2_Weights, mobilenet_v2

ALLOWED_FORMATS = {"JPEG": "image/jpeg", "PNG": "image/png", "WEBP": "image/webp"}
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}


class InvalidImage(ValueError):
    pass


class VisionModel:
    def __init__(self):
        self.weights = MobileNet_V2_Weights.IMAGENET1K_V2
        self.model = mobilenet_v2(weights=self.weights).eval()
        self.preprocess = self.weights.transforms()
        self.categories = self.weights.meta["categories"]
        self.name = "torchvision mobilenet_v2 (IMAGENET1K_V2)"
        torch.set_num_threads(max(1, min(4, os.cpu_count() or 1)))

    @staticmethod
    def open_image(data, filename=""):
        ext = os.path.splitext(filename.lower())[1]
        if ext not in ALLOWED_EXTENSIONS:
            raise InvalidImage("Only JPG, PNG or WEBP images are allowed")
        try:
            img = Image.open(io.BytesIO(data))
            img.verify()
            img = Image.open(io.BytesIO(data))
        except (UnidentifiedImageError, OSError, SyntaxError):
            raise InvalidImage("File is not a valid image")
        if img.format not in ALLOWED_FORMATS:
            raise InvalidImage("Only JPG, PNG or WEBP images are allowed")
        return img

    def predict(self, img, top_k=5):
        start = time.perf_counter()
        width, height = img.size
        batch = self.preprocess(img.convert("RGB")).unsqueeze(0)
        with torch.inference_mode():
            probs = torch.softmax(self.model(batch)[0], dim=0)
        values, indices = torch.topk(probs, top_k)
        preds = [
            {"label": self.categories[i], "class_id": int(i), "confidence": round(float(v), 4)}
            for v, i in zip(values.tolist(), indices.tolist())
        ]
        return {
            "label": preds[0]["label"],
            "confidence": preds[0]["confidence"],
            "top_k": preds,
            "image": {"width": width, "height": height, "format": img.format},
            "model": self.name,
            "time_ms": round((time.perf_counter() - start) * 1000, 1),
        }
