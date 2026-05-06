from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import kyc, chat, card
import uvicorn

app = FastAPI(
    title="NovaBanc KYC API",
    description="AI-powered global card application with KYC verification",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(kyc.router,  prefix="/api/kyc",  tags=["KYC"])
app.include_router(chat.router, prefix="/api/chat", tags=["Chat"])
app.include_router(card.router, prefix="/api/card", tags=["Card"])

@app.get("/health")
async def health():
    return {"status": "ok", "service": "NovaBanc KYC API"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
