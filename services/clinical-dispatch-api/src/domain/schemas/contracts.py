"""
Domain DTOs and validation contracts for Users, Prescriptions, and Deliveries.
"""
from typing import Optional, List
from pydantic import BaseModel


class CourierProfileDTO(BaseModel):
    vehicle: str = "motorcycle"  # motorcycle | bicycle | car
    has_thermal_bag: bool = False
    plate_number: Optional[str] = ""
    is_verified: bool = True


class UserRegisterDTO(BaseModel):
    role: str  # "teacher" | "courier"
    full_name: str
    document_id: str
    email: str
    password: str
    phone: str
    school_or_address: str
    courier_profile: Optional[CourierProfileDTO] = None


class UserLoginDTO(BaseModel):
    email: str
    password: str


class PrescriptionAnalyzeDTO(BaseModel):
    teacher_id: str
    dispensary_point: str = "COHAN - Punto de Dispensación Magisterio"
    prescription_text: str
    image_base64: Optional[str] = None
    language: str = "es"


class AcceptDeliveryDTO(BaseModel):
    courier_id: str


class ConfirmDeliveryPinDTO(BaseModel):
    delivery_pin: str
