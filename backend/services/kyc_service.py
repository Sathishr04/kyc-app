"""
KYC Verification Service
Routes to the appropriate KYC API based on country code.
In production, replace the simulate_* methods with real API calls.
"""
import httpx
import uuid
from models.schemas import ExtractedIDData, KYCResult, KYCStatus


# ─── Real integration stubs ──────────────────────────────────────────────────

async def _verify_myinfo_sg(data: ExtractedIDData, api_key: str) -> KYCResult:
    """Singapore — MyInfo Singpass"""
    # In production: OAuth2 flow with Singpass, then GET /person endpoint
    # async with httpx.AsyncClient() as client:
    #     r = await client.get(
    #         f"{data.kyc_provider_url}/person",
    #         headers={"Authorization": f"Bearer {access_token}"},
    #         params={"attributes": "name,dob,nationality,nric"}
    #     )
    return _mock_success(data, ["name", "NRIC", "date_of_birth", "nationality"])


async def _verify_digilocker_in(data: ExtractedIDData, api_key: str) -> KYCResult:
    """India — DigiLocker / UIDAI eKYC"""
    # In production: Aadhaar OTP-based eKYC via UIDAI certified agency
    return _mock_success(data, ["name", "Aadhaar", "date_of_birth", "address"])


async def _verify_persona_us(data: ExtractedIDData, api_key: str) -> KYCResult:
    """USA — Persona / Stripe Identity"""
    # In production: POST /api/v1/inquiries with selfie + document
    return _mock_success(data, ["name", "SSN_last4", "date_of_birth", "address"])


async def _verify_onfido_gb(data: ExtractedIDData, api_key: str) -> KYCResult:
    """UK — Onfido document + facial similarity"""
    return _mock_success(data, ["name", "NIN", "date_of_birth"])


async def _verify_dvs_au(data: ExtractedIDData, api_key: str) -> KYCResult:
    """Australia — Document Verification Service"""
    return _mock_success(data, ["name", "licence_number", "date_of_birth"])


async def _verify_sumsub_global(data: ExtractedIDData, api_key: str) -> KYCResult:
    """Global fallback — Sumsub"""
    return _mock_success(data, ["name", "id_number", "date_of_birth"])


# ─── Router ──────────────────────────────────────────────────────────────────

COUNTRY_HANDLER = {
    "SG": _verify_myinfo_sg,
    "IN": _verify_digilocker_in,
    "US": _verify_persona_us,
    "GB": _verify_onfido_gb,
    "AU": _verify_dvs_au,
}


async def run_kyc(data: ExtractedIDData, api_key: str = "") -> KYCResult:
    handler = COUNTRY_HANDLER.get(data.country_code, _verify_sumsub_global)
    try:
        return await handler(data, api_key)
    except Exception as e:
        return KYCResult(
            status       = KYCStatus.FAILED,
            reference_id = str(uuid.uuid4()),
            provider     = data.kyc_provider,
            message      = f"KYC check failed: {str(e)}",
        )


# ─── Mock helper (replace with real calls per provider) ──────────────────────

def _mock_success(data: ExtractedIDData, fields: list[str]) -> KYCResult:
    return KYCResult(
        status          = KYCStatus.VERIFIED,
        reference_id    = f"KYC-{uuid.uuid4().hex[:10].upper()}",
        provider        = data.kyc_provider,
        message         = "Identity successfully verified.",
        verified_fields = fields,
    )
