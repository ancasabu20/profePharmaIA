"""
Version 1 REST API routes for ProfeFarma AI Clinical Dispatch service.
"""
from fastapi import APIRouter
from src.domain.schemas.contracts import (
    UserRegisterDTO,
    UserLoginDTO,
    PrescriptionAnalyzeDTO,
    AcceptDeliveryDTO,
    ConfirmDeliveryPinDTO,
)
from src.application.services.dispatch_orchestrator import DispatchOrchestrator

router = APIRouter()


@router.post("/auth/register")
async def register(payload: UserRegisterDTO):
    return await DispatchOrchestrator.register_user(payload)


@router.post("/auth/login")
async def login(payload: UserLoginDTO):
    return await DispatchOrchestrator.authenticate_user(payload)


@router.post("/prescriptions/analyze")
async def analyze_prescription(payload: PrescriptionAnalyzeDTO):
    return await DispatchOrchestrator.process_prescription(payload)


@router.get("/prescriptions/teacher/{teacher_id}")
async def get_teacher_prescriptions(teacher_id: str):
    return await DispatchOrchestrator.list_teacher_prescriptions(teacher_id)


@router.get("/deliveries")
async def get_deliveries():
    return await DispatchOrchestrator.list_deliveries()


@router.post("/deliveries/{delivery_id}/accept")
async def accept_delivery(delivery_id: str, payload: AcceptDeliveryDTO):
    return await DispatchOrchestrator.assign_courier(delivery_id, payload)


@router.post("/deliveries/{delivery_id}/confirm")
async def confirm_delivery(delivery_id: str, payload: ConfirmDeliveryPinDTO):
    return await DispatchOrchestrator.complete_delivery(delivery_id, payload)
