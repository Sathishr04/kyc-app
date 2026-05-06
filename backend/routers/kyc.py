from fastapi import APIRouter, UploadFile, File, HTTPException
from models.schemas import ExtractedIDData, KYCResult
from services.id_extractor import extract_id_data
from services.kyc_service import run_kyc
import os

router = APIRouter()

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
MAX_SIZE_MB   = 10


@router.post("/extract", response_model=ExtractedIDData)
async def extract_id(file: UploadFile = File(...)):
    """Upload a government ID image → AI extracts structured data."""
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(400, f"Unsupported file type: {file.content_type}")

    image_bytes = await file.read()
    if len(image_bytes) > MAX_SIZE_MB * 1024 * 1024:
        raise HTTPException(413, f"File exceeds {MAX_SIZE_MB}MB limit")

    try:
        return await extract_id_data(image_bytes, file.content_type)
    except ValueError as e:
        raise HTTPException(422, str(e))
    except Exception as e:
        raise HTTPException(500, f"ID extraction failed: {str(e)}")


@router.post("/verify", response_model=KYCResult)
async def verify_kyc(data: ExtractedIDData):
    """Run KYC check using the country-appropriate provider."""
    api_key = os.getenv("KYC_API_KEY", "")
    return await run_kyc(data, api_key)
