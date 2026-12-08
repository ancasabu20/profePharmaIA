"""
Async MongoDB connection manager and document serialization helpers.
"""
from motor.motor_asyncio import AsyncIOMotorClient
from src.core.config import settings

client = AsyncIOMotorClient(settings.MONGO_URL)
database = client[settings.DATABASE_NAME]


def serialize_document(doc: dict) -> dict:
    if not doc:
        return {}
    doc["id"] = str(doc.pop("_id"))
    return doc
