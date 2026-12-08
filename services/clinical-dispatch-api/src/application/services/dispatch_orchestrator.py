"""
Application use-case orchestrator coordinating LLM extraction, INVIMA verification,
and last-mile courier dispatch workflows.
"""
import random
from datetime import datetime
from bson import ObjectId
from fastapi import HTTPException

from src.domain.schemas.contracts import (
    UserRegisterDTO,
    UserLoginDTO,
    PrescriptionAnalyzeDTO,
    AcceptDeliveryDTO,
    ConfirmDeliveryPinDTO,
)
from src.infrastructure.database.mongodb import database, serialize_document
from src.infrastructure.external.invima_gateway import query_invima_open_data
from src.infrastructure.external.llm_gateway import extract_prescription_entities


class DispatchOrchestrator:
    @staticmethod
    async def register_user(payload: UserRegisterDTO) -> dict:
        if await database.users.find_one({"email": payload.email}):
            raise HTTPException(status_code=400, detail="Email already registered")
        doc = payload.model_dump()
        doc["created_at"] = datetime.utcnow().isoformat()
        res = await database.users.insert_one(doc)
        created = await database.users.find_one({"_id": res.inserted_id})
        created.pop("password", None)
        return serialize_document(created)

    @staticmethod
    async def authenticate_user(payload: UserLoginDTO) -> dict:
        user = await database.users.find_one({"email": payload.email, "password": payload.password})
        if not user:
            raise HTTPException(status_code=401, detail="Invalid credentials")
        user.pop("password", None)
        return serialize_document(user)

    @staticmethod
    async def process_prescription(payload: PrescriptionAnalyzeDTO) -> dict:
        teacher = await database.users.find_one({"_id": ObjectId(payload.teacher_id)})
        if not teacher or teacher.get("role") != "teacher":
            raise HTTPException(status_code=404, detail="Teacher account not found")

        llm_output = await extract_prescription_entities(
            prescription_text=payload.prescription_text,
            image_base64=payload.image_base64,
            language=payload.language,
        )

        verified_meds = []
        requires_cold_chain = False
        for med in llm_output.get("medications", []):
            invima_meta = await query_invima_open_data(med["name"])
            if med.get("requires_cold_chain"):
                requires_cold_chain = True
            verified_meds.append({**med, **invima_meta})

        auth_token = str(random.randint(1000, 9999))
        delivery_pin = str(random.randint(1000, 9999))

        prescription_doc = {
            "teacher_id": payload.teacher_id,
            "teacher_name": teacher["full_name"],
            "teacher_document": teacher["document_id"],
            "delivery_address": teacher["school_or_address"],
            "dispensary_point": payload.dispensary_point,
            "extracted_medications": verified_meds,
            "patient_usage_guide": llm_output.get("patient_usage_guide", ""),
            "requires_cold_chain": requires_cold_chain,
            "status": "open_for_courier",
            "created_at": datetime.utcnow().isoformat(),
        }
        p_res = await database.prescriptions.insert_one(prescription_doc)
        prescription_id = str(p_res.inserted_id)

        delivery_doc = {
            "prescription_id": prescription_id,
            "teacher_id": payload.teacher_id,
            "teacher_name": teacher["full_name"],
            "teacher_document": teacher["document_id"],
            "dispensary_point": payload.dispensary_point,
            "destination_address": teacher["school_or_address"],
            "requires_cold_chain": requires_cold_chain,
            "medications_summary": [m["name"] for m in verified_meds],
            "courier_id": None,
            "courier_name": None,
            "authorization_token": auth_token,
            "delivery_pin": delivery_pin,
            "status": "pending_courier",
            "created_at": datetime.utcnow().isoformat(),
        }
        d_res = await database.deliveries.insert_one(delivery_doc)

        return {
            "prescription": serialize_document(await database.prescriptions.find_one({"_id": p_res.inserted_id})),
            "delivery": serialize_document(await database.deliveries.find_one({"_id": d_res.inserted_id})),
        }

    @staticmethod
    async def list_teacher_prescriptions(teacher_id: str) -> list:
        cursor = database.prescriptions.find({"teacher_id": teacher_id}).sort("_id", -1)
        return [serialize_document(doc) for doc in await cursor.to_list(50)]

    @staticmethod
    async def list_deliveries() -> list:
        cursor = database.deliveries.find().sort("_id", -1)
        return [serialize_document(doc) for doc in await cursor.to_list(100)]

    @staticmethod
    async def assign_courier(delivery_id: str, payload: AcceptDeliveryDTO) -> dict:
        courier = await database.users.find_one({"_id": ObjectId(payload.courier_id)})
        if not courier or courier.get("role") != "courier":
            raise HTTPException(status_code=404, detail="Courier account not found")

        delivery = await database.deliveries.find_one({"_id": ObjectId(delivery_id)})
        if not delivery:
            raise HTTPException(status_code=404, detail="Delivery order not found")
        if delivery["status"] != "pending_courier":
            raise HTTPException(status_code=400, detail="Delivery already assigned")

        if delivery.get("requires_cold_chain") and not courier.get("courier_profile", {}).get("has_thermal_bag"):
            raise HTTPException(
                status_code=403,
                detail="Cold-chain prescription requires a courier with a certified thermal bag",
            )

        await database.deliveries.update_one(
            {"_id": ObjectId(delivery_id)},
            {
                "$set": {
                    "courier_id": payload.courier_id,
                    "courier_name": courier["full_name"],
                    "status": "in_transit",
                    "accepted_at": datetime.utcnow().isoformat(),
                }
            },
        )
        await database.prescriptions.update_one(
            {"_id": ObjectId(delivery["prescription_id"])},
            {"$set": {"status": "in_transit"}},
        )
        return serialize_document(await database.deliveries.find_one({"_id": ObjectId(delivery_id)}))

    @staticmethod
    async def complete_delivery(delivery_id: str, payload: ConfirmDeliveryPinDTO) -> dict:
        delivery = await database.deliveries.find_one({"_id": ObjectId(delivery_id)})
        if not delivery:
            raise HTTPException(status_code=404, detail="Delivery not found")

        if delivery.get("delivery_pin") != payload.delivery_pin.strip():
            raise HTTPException(status_code=400, detail="Invalid 4-digit teacher delivery PIN")

        await database.deliveries.update_one(
            {"_id": ObjectId(delivery_id)},
            {"$set": {"status": "delivered", "delivered_at": datetime.utcnow().isoformat()}},
        )
        await database.prescriptions.update_one(
            {"_id": ObjectId(delivery["prescription_id"])},
            {"$set": {"status": "delivered"}},
        )
        return serialize_document(await database.deliveries.find_one({"_id": ObjectId(delivery_id)}))
