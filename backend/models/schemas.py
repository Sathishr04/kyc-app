from pydantic import BaseModel
from typing import Optional
from enum import Enum


class KYCStatus(str, Enum):
    PENDING    = "pending"
    PROCESSING = "processing"
    VERIFIED   = "verified"
    FAILED     = "failed"


class CardType(str, Enum):
    DEBIT   = "debit"
    CREDIT  = "credit"
    PREPAID = "prepaid"


class ExtractedIDData(BaseModel):
    country_code: str          # ISO 3166-1 alpha-2 e.g. "SG"
    country_name: str
    id_type: str               # "Passport", "NRIC", "Driver's License" …
    full_name: str
    id_number: str
    date_of_birth: Optional[str] = None
    address: Optional[str]     = None
    expiry_date: Optional[str] = None
    nationality: Optional[str] = None
    flag_emoji: str            = "🌍"
    kyc_provider: str          = "Sumsub"   # default global fallback
    kyc_provider_url: str      = ""
    confidence_score: float    = 0.0        # 0–1 from AI extraction


class KYCResult(BaseModel):
    status: KYCStatus
    reference_id: str
    provider: str
    message: str
    verified_fields: list[str] = []


class CardApplication(BaseModel):
    session_id: str
    card_type: CardType
    extracted_data: ExtractedIDData
    kyc_result: KYCResult


class ApplicationResponse(BaseModel):
    application_id: str
    status: str
    card_type: str
    applicant_name: str
    country: str
    reference_number: str
    estimated_delivery: str


class ChatMessage(BaseModel):
    session_id: str
    message: str
    step: str = "welcome"


class ChatResponse(BaseModel):
    reply: str
    step: str
    data: Optional[dict] = None
