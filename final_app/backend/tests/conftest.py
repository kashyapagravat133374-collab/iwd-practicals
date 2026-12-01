import os
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app import create_app  # noqa: E402
from config import Config   # noqa: E402
from db import MemoryStore  # noqa: E402


class TestConfig(Config):
    TESTING = True
    MONGO_URI = ""
    FRONTEND_DIST = ""


@pytest.fixture(scope="session")
def app():
    # Real models, in-memory store (no database needed for the unit tests)
    return create_app(TestConfig, store=MemoryStore())


@pytest.fixture()
def client(app):
    return app.test_client()


@pytest.fixture(scope="session")
def mongo_uri():
    uri = os.environ.get("TEST_MONGO_URI")
    if not uri:
        pytest.skip("TEST_MONGO_URI not set (no MongoDB server for integration tests)")
    return uri
