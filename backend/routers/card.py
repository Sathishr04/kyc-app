from fastapi import APIRouter, HTTPException
from models.schemas import CardApplication, ApplicationResponse, KYCStatus
import uuid, datetime

router = APIRouter()

DELIVERY_DAYS = {"SG": "3-5", "US": "5-7", "GB": "5-7", "IN": "7-10", "AU": "5-7"}


@router.post("/apply", response_model=ApplicationResponse)
async def apply_for_card(application: CardApplication):
    if application.kyc_result.status != KYCStatus.VERIFIED:
        raise HTTPException(400, "KYC must be verified before applying.")

    app_id   = f"APP-{uuid.uuid4().hex[:8].upper()}"
    ref_no   = f"NB-{datetime.date.today().strftime('%Y%m%d')}-{application.extracted_data.country_code}"
    delivery = DELIVERY_DAYS.get(application.extracted_data.country_code, "7-14")

    # In production: POST to Stripe Issuing or Marqeta card provisioning API
    # stripe.issuing.Card.create(cardholder=cardholder_id, currency="usd", type="virtual")

    return ApplicationResponse(
        application_id    = app_id,
        status            = "submitted",
        card_type         = application.card_type.value,
        applicant_name    = application.extracted_data.full_name,
        country           = application.extracted_data.country_name,
        reference_number  = ref_no,
        estimated_delivery = f"{delivery} business days",
    )
