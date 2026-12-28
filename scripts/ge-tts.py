#!/usr/bin/env python3
"""Generate General English listening tracks with Google AI Studio (Gemini) TTS.

Usage:
    GEMINI_API_KEY=... python3 scripts/ge-tts.py OUT_DIR [SCRIPT_JSON]

Each listening script is a list of {who, line} pairs. Every line is spoken by
the voice mapped to that speaker, then the pieces are joined into one WAV.
Nothing is uploaded anywhere: the WAVs are written to OUT_DIR and can be put in
Supabase Storage next to the other course audio.

Model: gemini-2.5-flash-preview-tts (AI Studio). Voices: Kore, Puck, Leda,
Orus, Aoede, Charon, Fenrir, Zephyr. Free tier is rate limited; the script
waits and retries on 429.
"""
import base64, json, os, struct, sys, time, urllib.request, urllib.error

MODEL = "gemini-2.5-flash-preview-tts"
URL = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent"
RATE = 24000
VOICES = ["Kore", "Puck", "Leda", "Orus"]


def synth(text, voice, key, tries=4):
    body = {
        "contents": [{"parts": [{"text": text}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}},
        },
    }
    req = urllib.request.Request(
        URL + "?key=" + key,
        data=json.dumps(body).encode(),
        headers={"Content-Type": "application/json"},
    )
    for attempt in range(tries):
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                data = json.loads(r.read().decode())
            part = data["candidates"][0]["content"]["parts"][0]["inlineData"]["data"]
            return base64.b64decode(part)
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 503) and attempt < tries - 1:
                time.sleep(5 * (attempt + 1))
                continue
            raise SystemExit(f"API error {e.code}: {e.read().decode()[:300]}")
        except (KeyError, IndexError):
            raise SystemExit("Unexpected response shape: " + json.dumps(data)[:300])
    raise SystemExit("Gave up after retries")


def wav(pcm, path):
    n = len(pcm)
    with open(path, "wb") as f:
        f.write(b"RIFF" + struct.pack("<I", 36 + n) + b"WAVEfmt ")
        f.write(struct.pack("<IHHIIHH", 16, 1, 1, RATE, RATE * 2, 2, 16))
        f.write(b"data" + struct.pack("<I", n) + pcm)


def main():
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    key = os.environ.get("GEMINI_API_KEY")
    if not key:
        raise SystemExit("Set GEMINI_API_KEY (AI Studio, free).")
    scripts = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else None
    if not scripts:
        raise SystemExit("Pass a JSON file: [{name, lines:[{who,line}]}]")
    for item in scripts:
        speakers = []
        for l in item["lines"]:
            if l["who"] not in speakers:
                speakers.append(l["who"])
        voice_of = {s: VOICES[i % len(VOICES)] for i, s in enumerate(speakers)}
        pcm = b""
        for l in item["lines"]:
            pcm += synth(l["line"], voice_of[l["who"]], key)
            pcm += b"\x00\x00" * RATE // 2  # a short pause between lines
        path = os.path.join(out, item["name"] + ".wav")
        wav(pcm, path)
        print("wrote", path, round(len(pcm) / 1024), "KB", voice_of)


if __name__ == "__main__":
    main()
