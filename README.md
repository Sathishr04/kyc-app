# 🏦 NovaBanc — AI-Powered KYC Card Application

Hackathon project: A conversational chatbot that lets users from **190+ countries** apply for a bank card by uploading their government ID. Claude Vision extracts the data, routes to the correct country KYC API, verifies identity, then submits the card application.

---

## Architecture

```
┌──────────────────────────────────────────────────┐
│  React Frontend (Port 3000)                      │
│  Chatbot UI · Upload · Card selector             │
└────────────────┬─────────────────────────────────┘
                 │ REST / multipart
┌────────────────▼─────────────────────────────────┐
│  FastAPI Backend (Port 8000)                     │
│                                                  │
│  POST /api/kyc/extract   ← Claude Vision AI      │
│  POST /api/kyc/verify    ← Country KYC router    │
│  POST /api/chat/message  ← Claude chat           │
│  POST /api/card/apply    ← Card issuance         │
└────────────────┬─────────────────────────────────┘
                 │
    ┌────────────┴───────────────────┐
    │  Country KYC API Routing       │
    │  SG → MyInfo (Singpass)        │
    │  IN → DigiLocker / UIDAI       │
    │  US → Stripe Identity / Persona│
    │  GB → Onfido                   │
    │  AU → Document Verification    │
    │  MY → MyKad (JPN)             │
    │  AE → UAE Pass                 │
    │  *  → Sumsub (global fallback) │
    └────────────────────────────────┘
```

---

## Quick Start

### 1. Clone & navigate
```bash
git clone <repo>
cd kyc-app
```

### 2. Backend setup
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# Edit .env: add your ANTHROPIC_API_KEY
```

### 3. Run backend
```bash
uvicorn main:app --reload --port 8000
# API docs: http://localhost:8000/docs
```

### 4. Frontend setup
```bash
cd ../frontend
npm install
npm start
# Opens: http://localhost:3000
```

---

## Environment Variables

### Backend `.env`
```
ANTHROPIC_API_KEY=sk-ant-...          # Required — Claude Vision + Chat
KYC_API_KEY=                          # Optional — your KYC provider key
```

---

## Project Structure

```
kyc-app/
├── backend/
│   ├── main.py                    # FastAPI app entry point
│   ├── requirements.txt
│   ├── .env.example
│   ├── models/
│   │   └── schemas.py             # Pydantic models
│   ├── routers/
│   │   ├── kyc.py                 # /api/kyc/* endpoints
│   │   ├── chat.py                # /api/chat/* endpoints
│   │   └── card.py                # /api/card/* endpoints
│   └── services/
│       ├── id_extractor.py        # Claude Vision ID extraction
│       ├── kyc_service.py         # Country KYC routing
│       └── chat_service.py        # Claude conversational AI
│
└── frontend/
    ├── package.json
    └── src/
        ├── App.jsx                # Root component
        ├── App.css                # Global styles
        ├── index.js
        ├── hooks/
        │   └── useChat.js         # All state & API orchestration
        ├── services/
        │   └── api.js             # Axios API calls
        └── components/
            ├── Sidebar.jsx/css    # Progress tracker
            ├── Messages.jsx/css   # Chat bubbles + rich cards
            └── UploadZone.jsx/css # Drag & drop upload
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/kyc/extract` | Upload ID image → AI extraction |
| POST | `/api/kyc/verify` | Run KYC for extracted data |
| POST | `/api/chat/message` | Conversational chat turn |
| DELETE | `/api/chat/session/{id}` | Clear session history |
| POST | `/api/card/apply` | Submit card application |
| GET | `/health` | Health check |

Full Swagger docs: `http://localhost:8000/docs`

---

## Adding a Real KYC Provider

In `backend/services/kyc_service.py`, replace the mock function for your country:

```python
async def _verify_myinfo_sg(data: ExtractedIDData, api_key: str) -> KYCResult:
    # 1. Exchange Singpass auth code for access token
    # 2. Call GET /person with attributes
    # 3. Return KYCResult with verified fields
    async with httpx.AsyncClient() as client:
        r = await client.get(
            f"{data.kyc_provider_url}/person",
            headers={"Authorization": f"Bearer {access_token}"},
            params={"attributes": "name,dob,nationality,nric"}
        )
    ...
```

---

## Supported Countries & KYC Providers

| Country | Provider | ID Types |
|---------|----------|----------|
| 🇸🇬 Singapore | MyInfo (Singpass) | NRIC, Passport |
| 🇮🇳 India | DigiLocker / UIDAI | Aadhaar, PAN |
| 🇺🇸 USA | Stripe Identity / Persona | Driver's License, Passport |
| 🇬🇧 UK | Onfido | NIN, Passport |
| 🇦🇺 Australia | Document Verification Svc | Medicare, Passport |
| 🇲🇾 Malaysia | MyKad (JPN) | MyKad |
| 🇦🇪 UAE | UAE Pass | Emirates ID |
| 🇯🇵 Japan | My Number (JPKI) | My Number Card |
| 🇰🇷 South Korea | PASS | National ID |
| 🇩🇪 Germany | Bundesdruckerei eID | National ID |
| 🌍 190+ others | Sumsub (fallback) | Passport, National ID |

---

## Hackathon Notes

- Replace mock KYC functions with real API calls for production
- Add Redis for session storage instead of in-memory dict
- Add a selfie liveness check step (most KYC providers support it)
- Card issuance: integrate Stripe Issuing or Marqeta
- Add rate limiting, auth middleware, and audit logging before go-live
