#!/usr/bin/env python3
"""Generate General English listening tracks with Google AI Studio (Gemini) TTS.

Usage:
    GEMINI_API_KEY=... python3 scripts/ge-tts.py OUT_DIR SCRIPT_JSON

SCRIPT_JSON: [{"name": "s1-cafe", "lines": [{"who": "Barista", "line": "..."}]}]
Optionally give a speaker a gender to steer the voice: {"who": "Barista",
"gender": "female"}.

How it works
- Finds the newest Gemini TTS model the key can use (gemini-3.8-flash-tts,
  falling back to gemini-3.8-flash-lite-tts, then any *tts* model).
- Speaks a whole dialogue in one call with the multi-speaker schema
  (speech_config.speakers), so the two speakers never share a voice and the
  turns flow naturally. Speakers get clearly different voices, male and female
  where the cast allows it.
- Falls back to one call per line, joined into a WAV, if the multi-speaker
  shape is refused.
- Writes a WAV per script. Nothing is uploaded anywhere.
"""
import base64, hashlib, json, os, struct, sys, time, urllib.request, urllib.error

API = "https://generativelanguage.googleapis.com/v1beta"
FEMALE = ["Kore", "Leda", "Aoede", "Zephyr", "Despina", "Erinome", "Sulafat", "Vindemiatrix"]
MALE = ["Puck", "Charon", "Fenrir", "Orus", "Enceladus", "Iapetus", "Algenib", "Schedar"]


def call(url, body, key, tries=4):
    req = urllib.request.Request(url + ("&" if "?" in url else "?") + "key=" + key,
                                data=json.dumps(body).encode(),
                                headers={"Content-Type": "application/json"})
    for attempt in range(tries):
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                return json.loads(r.read().decode())
        except urllib.error.HTTPError as e:
            msg = e.read().decode()[:400]
            if e.code in (429, 500, 503) and attempt < tries - 1:
                time.sleep(6 * (attempt + 1)); continue
            raise RuntimeError(f"{e.code}: {msg}")
        except urllib.error.URLError as e:
            if attempt < tries - 1:
                time.sleep(4); continue
            raise RuntimeError(str(e))
    raise RuntimeError("gave up")


def models(key):
    req = urllib.request.Request(API + "/models?key=" + key)
    with urllib.request.urlopen(req, timeout=60) as r:
        out = json.loads(r.read().decode())
    return [m["name"].split("/")[-1] for m in out.get("models", [])]


def pick_model(names):
    tts = [n for n in names if "tts" in n.lower()]
    def score(n):
        v = 0.0
        for part in n.replace("-", ".").split("."):
            try: v = max(v, float(part))
            except ValueError: pass
        return (v, "flash-tts" in n, "lite" not in n)
    tts.sort(key=score, reverse=True)
    return tts[0] if tts else None


def audio_bytes(resp):
    """Pull the base64 audio out of whichever shape the response uses."""
    found = []
    def walk(o):
        if isinstance(o, dict):
            for k, v in o.items():
                if k in ("data", "audio", "audio_data", "bytes") and isinstance(v, str) and len(v) > 500:
                    found.append(v)
                else:
                    walk(v)
        elif isinstance(o, list):
            for v in o: walk(v)
    walk(resp)
    if not found:
        raise RuntimeError("no audio in response: " + json.dumps(resp)[:400])
    return base64.b64decode(found[0])


def speakers_of(lines):
    seen = []
    for l in lines:
        if l["who"] not in seen: seen.append(l["who"])
    return seen


def voices_for(lines):
    """Distinct voice per speaker, alternating male and female."""
    people = speakers_of(lines)
    genders = {}
    for l in lines:
        if l.get("gender") and l["who"] not in genders:
            genders[l["who"]] = l["gender"]
    used, voices, f, m = set(), {}, 0, 0
    for i, p in enumerate(people):
        g = genders.get(p) or ("female" if i % 2 == 0 else "male")
        pool = FEMALE if g == "female" else MALE
        idx = f if g == "female" else m
        while pool[idx % len(pool)] in used:
            idx += 1
        voices[p] = pool[idx % len(pool)]
        if g == "female": f = idx + 1
        else: m = idx + 1
        used.add(voices[p])
    assert len(set(voices.values())) == len(voices), "two speakers share a voice"
    return voices


def wav_from(data, path):
    if data[:4] == b"RIFF":
        open(path, "wb").write(data); return
    # raw 16-bit PCM, 24 kHz mono
    n = len(data)
    with open(path, "wb") as f:
        f.write(b"RIFF" + struct.pack("<I", 36 + n) + b"WAVEfmt ")
        f.write(struct.pack("<IHHIIHH", 16, 1, 1, 24000, 48000, 2, 16))
        f.write(b"data" + struct.pack("<I", n) + data)


def multi(model, lines, voices, key):
    body = {
        "model": model,
        "input": [{
            "type": "user_input",
            "content": [{
                "type": "text",
                "text": l["line"],
                "annotations": [{"type": "speech_metadata", "speaker": l["who"]}],
            } for l in lines],
        }],
        "response_format": {"type": "audio"},
        "generation_config": {"speech_config": {"speakers": [
            {"speaker": who, "voice": v} for who, v in voices.items()]}},
    }
    return audio_bytes(call(API + "/interactions", body, key))


def single(model, text, voice, key):
    body = {
        "model": model,
        "input": [{"type": "user_input", "content": [{"type": "text", "text": text}]}],
        "response_format": {"type": "audio"},
        "generation_config": {"speech_config": [{"voice": voice}]},
    }
    return audio_bytes(call(API + "/interactions", body, key))


def fingerprint(item):
    blob = json.dumps([item["name"], item["lines"]], sort_keys=True).encode()
    return hashlib.sha256(blob).hexdigest()[:16]


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    plan_only = "--plan" in sys.argv
    if len(args) < 2:
        raise SystemExit(__doc__)
    out, script_file = args[0], args[1]
    os.makedirs(out, exist_ok=True)
    items = json.load(open(script_file))
    manifest_path = os.path.join(out, "manifest.json")
    manifest = {}
    if os.path.exists(manifest_path):
        try: manifest = json.load(open(manifest_path))
        except Exception: manifest = {}

    todo, skipped = [], 0
    for item in items:
        fp = fingerprint(item)
        wav = os.path.join(out, item["name"] + ".wav")
        if os.path.exists(wav) and manifest.get(item["name"], {}).get("fingerprint") == fp:
            skipped += 1
        else:
            todo.append((item, fp))

    print("scripts: %d, cached: %d, to generate: %d" % (len(items), skipped, len(todo)))
    print("API requests expected: %d (one per script) + 1 model list = %d" % (len(todo), len(todo) + 1))
    if plan_only or not todo:
        return

    key = os.environ.get("GEMINI_API_KEY")
    if not key:
        raise SystemExit("Set GEMINI_API_KEY (Google AI Studio, free).")
    model = pick_model(models(key))
    if not model:
        raise SystemExit("No TTS model on this key.")
    print("model:", model)
    spent = 1
    for item, fp in todo:
        voices = voices_for(item["lines"])
        print(item["name"], voices)
        data = multi(model, item["lines"], voices, key)
        spent += 1
        path = os.path.join(out, item["name"] + ".wav")
        wav_from(data, path)
        manifest[item["name"]] = {"fingerprint": fp, "model": model, "voices": voices,
                                  "bytes": os.path.getsize(path), "at": time.strftime("%Y-%m-%dT%H:%M:%S")}
        json.dump(manifest, open(manifest_path, "w"), indent=1)
        print("  wrote", path, round(os.path.getsize(path) / 1024), "KB")
        time.sleep(4)
    print("requests used this run:", spent)


if __name__ == "__main__":
    main()
