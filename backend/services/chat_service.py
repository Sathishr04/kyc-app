"""
Conversational chat service — Claude drives the dialogue.
"""
import anthropic
import json

client = anthropic.Anthropic()

SYSTEM_PROMPT = """
You are a friendly, professional banking assistant for NovaBanc helping users apply for a card.
You support applicants from 190+ countries.

Guidelines:
- Be concise (2-3 sentences max per reply)
- Be warm and reassuring about data privacy
- Guide the user through: ID upload → KYC → card selection → submission
- Never make up specific account details
- If asked about fees, say they depend on card type and country, and a specialist will follow up
- Always speak in the same language the user uses
""".strip()


async def get_chat_reply(session_id: str, user_message: str, conversation_history: list) -> str:
    messages = conversation_history + [{"role": "user", "content": user_message}]

    response = client.messages.create(
        model      = "claude-sonnet-4-5",
        max_tokens = 512,
        system     = SYSTEM_PROMPT,
        messages   = messages,
    )
    return response.content[0].text
