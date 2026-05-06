import anthropic
import base64
import json
import re
from models.schemas import ExtractedIDData

client = anthropic.Anthropic()   # reads ANTHROPIC_API_KEY from env

# Country → KYC provider routing table
COUNTRY_KYC_MAP: dict[str, dict] = {
    "SG": {"provider": "MyInfo (Singpass)",        "url": "https://api.myinfo.gov.sg/v3",         "flag": "🇸🇬", "name": "Singapore"},
    "IN": {"provider": "DigiLocker / UIDAI eKYC",  "url": "https://api.digilocker.gov.in/v1",     "flag": "🇮🇳", "name": "India"},
    "US": {"provider": "Stripe Identity / Persona", "url": "https://api.withpersona.com/api/v1",   "flag": "🇺🇸", "name": "United States"},
    "GB": {"provider": "Onfido",                   "url": "https://api.onfido.com/v3.6",          "flag": "🇬🇧", "name": "United Kingdom"},
    "AU": {"provider": "Document Verification Svc", "url": "https://dvs.gov.au/api/v1",           "flag": "🇦🇺", "name": "Australia"},
    "MY": {"provider": "MyKad Verify (JPN)",        "url": "https://api.jpn.gov.my/verify",        "flag": "🇲🇾", "name": "Malaysia"},
    "PH": {"provider": "PhilSys / PSA API",        "url": "https://api.psa.gov.ph/philsys",       "flag": "🇵🇭", "name": "Philippines"},
    "ID": {"provider": "Dukcapil eKTP",            "url": "https://api.dukcapil.kemendagri.go.id","flag": "🇮🇩", "name": "Indonesia"},
    "DE": {"provider": "Bundesdruckerei eID",       "url": "https://eid.bundesdruckerei.de/api",   "flag": "🇩🇪", "name": "Germany"},
    "FR": {"provider": "France Connect",            "url": "https://api.franceconnect.gouv.fr",    "flag": "🇫🇷", "name": "France"},
    "AE": {"provider": "UAE Pass",                  "url": "https://api.uaepass.ae/v1",            "flag": "🇦🇪", "name": "UAE"},
    "JP": {"provider": "My Number (JPKI)",          "url": "https://api.jpki.go.jp",               "flag": "🇯🇵", "name": "Japan"},
    "KR": {"provider": "PASS (SKT/KT/LG U+)",      "url": "https://api.pass.or.kr",               "flag": "🇰🇷", "name": "South Korea"},
    "ZA": {"provider": "DHA / Home Affairs API",   "url": "https://api.dha.gov.za",               "flag": "🇿🇦", "name": "South Africa"},
    "NG": {"provider": "NIMC NIN Verify",           "url": "https://api.nimc.gov.ng/v1",           "flag": "🇳🇬", "name": "Nigeria"},
}
DEFAULT_KYC = {"provider": "Sumsub (Global)",  "url": "https://api.sumsub.com", "flag": "🌍", "name": "Unknown"}


EXTRACTION_PROMPT = """
You are an AI specialized in reading government-issued identity documents.
Analyze the provided image and extract the following information in JSON format ONLY.
Do NOT include any explanation — return raw JSON only.

Required JSON schema:
{
  "country_code": "<ISO 3166-1 alpha-2 code, e.g. SG, IN, US>",
  "id_type": "<Passport | National ID | Driver's License | NRIC | Aadhaar | PAN | Other>",
  "full_name": "<full name as printed>",
  "id_number": "<document/ID number>",
  "date_of_birth": "<DD MMM YYYY or null>",
  "address": "<address if present or null>",
  "expiry_date": "<DD MMM YYYY or null>",
  "nationality": "<nationality or null>",
  "confidence_score": <0.0-1.0 float — how confident you are in the extraction>
}

If the image is not a government ID, return: {"error": "not_an_id"}
""".strip()


def encode_image(image_bytes: bytes, content_type: str) -> str:
    return base64.standard_b64encode(image_bytes).decode("utf-8")


async def extract_id_data(image_bytes: bytes, content_type: str) -> ExtractedIDData:
    """Send image to Claude Vision, parse JSON response, enrich with KYC routing."""
    b64 = encode_image(image_bytes, content_type)

    response = client.messages.create(
        model="claude-opus-4-5",
        max_tokens=1024,
        messages=[{
            "role": "user",
            "content": [
                {
                    "type": "image",
                    "source": {
                        "type": "base64",
                        "media_type": content_type,
                        "data": b64,
                    },
                },
                {"type": "text", "text": EXTRACTION_PROMPT},
            ],
        }],
    )

    raw_text = response.content[0].text.strip()

    # Strip markdown code fences if present
    raw_text = re.sub(r"^```(?:json)?\s*", "", raw_text)
    raw_text = re.sub(r"\s*```$", "", raw_text)

    parsed = json.loads(raw_text)

    if "error" in parsed:
        raise ValueError("Uploaded image does not appear to be a government ID.")

    country_code = (parsed.get("country_code") or "").upper()
    kyc_info     = COUNTRY_KYC_MAP.get(country_code, DEFAULT_KYC)

    return ExtractedIDData(
        country_code     = country_code,
        country_name     = kyc_info["name"],
        id_type          = parsed.get("id_type", "Unknown"),
        full_name        = parsed.get("full_name", "Unknown"),
        id_number        = parsed.get("id_number", ""),
        date_of_birth    = parsed.get("date_of_birth"),
        address          = parsed.get("address"),
        expiry_date      = parsed.get("expiry_date"),
        nationality      = parsed.get("nationality"),
        flag_emoji       = kyc_info["flag"],
        kyc_provider     = kyc_info["provider"],
        kyc_provider_url = kyc_info["url"],
        confidence_score = float(parsed.get("confidence_score", 0.8)),
    )
