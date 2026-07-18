"""
CivicVillage Live Call Agent Server
====================================
Architecture: WebSocket ↔ Browser Mic
Pipeline: Whisper (STT) → Gemma 4 (Brain) → Edge-TTS (Voice Response)

The browser records a COMPLETE audio blob when it detects silence,
then sends it as one binary message. This ensures ffmpeg gets a valid file.
"""

import asyncio
import websockets
import json
import tempfile
import os
import sys
import requests
import whisper
import edge_tts

sys.stdout.reconfigure(encoding='utf-8')

# ── Load Whisper once at startup ──────────────────────────────
print("[Boot] Loading Whisper STT model (base)...")
stt_model = whisper.load_model("base")
print("[Boot] Whisper ready.")

# ── Gemma 4 Brain ─────────────────────────────────────────────
def ask_gemma(user_text, history=""):
    """Send citizen speech to local Gemma 4 via Ollama and get a response."""
    print(f"[Gemma] Citizen said: {user_text}")

    prompt = f"""You are a friendly, professional emergency call operator for CivicVillage, a civic issue reporting system.
A citizen is calling you to report a problem. Be empathetic, helpful, and concise.
Keep your response to 1-2 short sentences maximum. Ask a follow-up question if needed.

{f"Previous conversation:{chr(10)}{history}" if history else ""}

Citizen says: "{user_text}"

Your spoken reply:"""

    try:
        resp = requests.post(
            "http://localhost:11434/api/generate",
            json={"model": "gemma4:e4b", "prompt": prompt, "stream": False},
            timeout=30,
        )
        if resp.status_code == 200:
            text = resp.json().get("response", "").strip()
            # Remove any surrounding quotes Gemma might add
            text = text.strip('"').strip("'")
            print(f"[Gemma] Reply: {text}")
            return text
    except Exception as e:
        print(f"[Gemma] Error: {e}")

    return "I understand. Could you tell me more about where this issue is located?"


# ── Edge-TTS helper ───────────────────────────────────────────
async def speak(text: str) -> bytes:
    """Convert text to speech bytes using Edge-TTS (Indian English voice)."""
    tmp = tempfile.NamedTemporaryFile(suffix=".mp3", delete=False)
    tmp.close()
    try:
        comm = edge_tts.Communicate(text, "en-IN-NeerjaNeural")
        await comm.save(tmp.name)
        with open(tmp.name, "rb") as f:
            return f.read()
    finally:
        try:
            os.unlink(tmp.name)
        except:
            pass


# ── WebSocket handler (one per call) ──────────────────────────
async def handle_call(ws):
    print("\n========== NEW CALL ==========")
    conversation = []  # history of turns

    # Send a greeting first
    greeting = "Hello! You've reached CivicVillage support. How can I help you today?"
    print(f"[Agent] Greeting: {greeting}")
    await ws.send(json.dumps({"type": "response", "transcript": "", "response": greeting}))
    audio_bytes = await speak(greeting)
    await ws.send(audio_bytes)
    conversation.append(f"Agent: {greeting}")

    try:
        async for message in ws:
            if isinstance(message, bytes):
                # ── Received a complete audio blob from the browser ──
                if len(message) < 500:
                    # Too small, probably empty/noise
                    print("[Skip] Audio too small, ignoring")
                    await ws.send(json.dumps({"type": "listening"}))
                    continue

                print(f"[Audio] Received {len(message)} bytes")

                # Write to a temp file for Whisper
                tmp = tempfile.NamedTemporaryFile(suffix=".webm", delete=False)
                tmp.write(message)
                tmp.close()

                try:
                    # 1. STT
                    print("[STT] Transcribing...")
                    # Run STT in a thread to avoid blocking the asyncio event loop
                    result = await asyncio.to_thread(
                        stt_model.transcribe, tmp.name, fp16=False, language="en"
                    )
                    text = result["text"].strip()
                    print(f"[STT] Result: '{text}'")

                    if not text or len(text) < 2:
                        print("[STT] Empty or noise, skipping")
                        await ws.send(json.dumps({"type": "listening"}))
                        continue

                    # Filter out Whisper hallucinations (common with silence)
                    hallucinations = [
                        "thank you", "thanks for watching", "subscribe",
                        "you", "bye", "the end", "...", "."
                    ]
                    if text.lower().strip(".!?, ") in hallucinations:
                        print(f"[STT] Filtered hallucination: '{text}'")
                        await ws.send(json.dumps({"type": "listening"}))
                        continue

                    conversation.append(f"Citizen: {text}")

                    # 2. Gemma Brain
                    print("[Gemma] Thinking...")
                    history_str = "\n".join(conversation[-6:])  # last 3 exchanges
                    # Run the HTTP request in a thread
                    reply = await asyncio.to_thread(ask_gemma, text, history_str)
                    conversation.append(f"Agent: {reply}")

                    # 3. Send text response immediately so UI updates
                    await ws.send(json.dumps({
                        "type": "response",
                        "transcript": text,
                        "response": reply,
                    }))

                    # 4. TTS
                    print("[TTS] Synthesizing...")
                    audio = await speak(reply)
                    await ws.send(audio)
                    print("[Done] Response sent.\n")

                finally:
                    try:
                        os.unlink(tmp.name)
                    except:
                        pass

            elif isinstance(message, str):
                # Control messages from frontend
                try:
                    data = json.loads(message)
                    if data.get("type") == "ping":
                        await ws.send(json.dumps({"type": "pong"}))
                except:
                    pass

    except websockets.exceptions.ConnectionClosed:
        print("========== CALL ENDED ==========\n")


# ── Main ──────────────────────────────────────────────────────
async def main():
    print("[Server] CivicVillage Call Agent listening on ws://0.0.0.0:5001")
    async with websockets.serve(handle_call, "0.0.0.0", 5001):
        await asyncio.Future()

if __name__ == "__main__":
    asyncio.run(main())
