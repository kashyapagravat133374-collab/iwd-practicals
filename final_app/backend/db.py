"""
Prediction storage.

MongoStore  - MongoDB through PyMongo (used when MONGO_URI is set).
MemoryStore - a Python list, used when MONGO_URI is empty (tests, quick demos).
              It is NOT persistent: data is lost when the server stops.
Both expose the same methods, so the routes do not care which one is used.
"""
import threading
import uuid
from collections import Counter
from datetime import datetime, timezone


def now_iso():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


class MemoryStore:
    kind = "memory"

    def __init__(self):
        self._items = []
        self._lock = threading.Lock()

    def ping(self):
        return True

    def insert(self, doc):
        doc = {**doc, "id": uuid.uuid4().hex, "created_at": now_iso()}
        with self._lock:
            self._items.append(doc)
        return dict(doc)

    def list(self, kind=None, limit=50):
        with self._lock:
            items = [d for d in self._items if kind in (None, d["type"])]
        return [dict(d) for d in reversed(items)][:limit]

    def delete(self, item_id):
        with self._lock:
            before = len(self._items)
            self._items = [d for d in self._items if d["id"] != item_id]
            return len(self._items) < before

    def all(self):
        with self._lock:
            return [dict(d) for d in self._items]


class MongoStore:
    kind = "mongodb"

    def __init__(self, uri, db_name):
        from pymongo import DESCENDING, MongoClient

        self._desc = DESCENDING
        self.client = MongoClient(uri, serverSelectionTimeoutMS=3000)
        self.collection = self.client[db_name]["predictions"]
        self.collection.create_index([("created_at", DESCENDING)])

    def ping(self):
        try:
            self.client.admin.command("ping")
            return True
        except Exception:
            return False

    @staticmethod
    def _out(doc):
        doc = dict(doc)
        doc["id"] = str(doc.pop("_id"))       # ObjectId -> string for JSON
        return doc

    def insert(self, doc):
        doc = {**doc, "created_at": now_iso()}
        result = self.collection.insert_one(doc)   # adds _id to doc
        return self._out(doc | {"_id": result.inserted_id})

    def list(self, kind=None, limit=50):
        query = {"type": kind} if kind else {}
        cursor = (self.collection.find(query)
                  .sort([("created_at", self._desc), ("_id", self._desc)]).limit(limit))
        return [self._out(d) for d in cursor]

    def delete(self, item_id):
        from bson import ObjectId
        from bson.errors import InvalidId

        try:
            return self.collection.delete_one({"_id": ObjectId(item_id)}).deleted_count == 1
        except InvalidId:
            return False

    def all(self):
        return [self._out(d) for d in self.collection.find({})]


def make_store(config):
    if config.MONGO_URI:
        return MongoStore(config.MONGO_URI, config.DB_NAME)
    return MemoryStore()


def label_counts(items):
    return dict(Counter(d["label"] for d in items))
