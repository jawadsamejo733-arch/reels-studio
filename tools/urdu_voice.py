"""Expressive Urdu narration with the free Microsoft Edge voice (ur-PK-AsadNeural).

Script format (one phrase per line):   style  pause_ms  old_t  |  text
  style   : normal / excited / suspense / question / serious / sad / warm / urgent
  pause_ms: silence after the phrase
  old_t   : optional anchor (seconds in an older timeline, or "-"); written to anchors.json so a video timed
            to an older take can be re-timed (piecewise-linear warp)
  text    : plain Urdu WITHOUT zer/zabar/pesh (tests showed diacritics make this voice mispronounce);
            "…" inside the text = a 280 ms dramatic pause.
Lines starting with # are comments.

Pronunciation: every phrase is transcribed back with Whisper and printed next to the script, so words the
voice says badly can be replaced with words it says well (see LEXICON notes in SKILL.md).

Usage: python3 urdu_voice.py script.txt out_dir [voice] [tempo]   (tempo e.g. 1.07 speeds up without changing pitch)
Numbers: write digits ("33", "62"): the voice reads digits correctly; spelled-out numbers can slip.
Writes out_dir/take_final.wav (48 kHz, -21 LUFS), out_dir/phrases.json, out_dir/anchors.json, out_dir/check.txt
"""
import sys, os, ssl, json, asyncio, subprocess
import numpy as np
import edge_tts.network as N, edge_tts.communicate as C
_ctx = ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt") if os.path.exists("/root/.ccr/ca-bundle.crt") else None
if _ctx: N.SSL_CTX = _ctx; C.SSL_CTX = _ctx
import edge_tts

STYLES = {  # rate, pitch, volume
    "normal":   ("+6%",  "+0Hz",  "+0%"),
    "excited":  ("+14%", "+14Hz", "+15%"),
    "suspense": ("-10%", "-4Hz",  "-5%"),
    "question": ("+4%",  "+8Hz",  "+0%"),
    "serious":  ("-6%",  "-8Hz",  "+5%"),
    "sad":      ("-10%", "-6Hz",  "-5%"),
    "warm":     ("+0%",  "+4Hz",  "+0%"),
    "urgent":   ("+16%", "+6Hz",  "+10%"),
}
SR = 48000

def load(f):
    raw = subprocess.run(["ffmpeg", "-v", "quiet", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)

def trim(x, thr=0.01):
    idx = np.where(np.abs(x) > thr)[0]
    if len(idx) == 0: return x
    a, b = max(0, idx[0] - int(0.02 * SR)), min(len(x), idx[-1] + int(0.06 * SR))
    return x[a:b]

async def tts(text, f, voice, style):
    r, p, v = STYLES[style]
    await edge_tts.Communicate(text, voice, rate=r, pitch=p, volume=v).save(f)

def main():
    script, out = sys.argv[1], sys.argv[2]; voice = sys.argv[3] if len(sys.argv) > 3 else "ur-PK-AsadNeural"
    tempo = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
    os.makedirs(f"{out}/ph", exist_ok=True)
    rows = []
    for line in open(script, encoding="utf8"):
        line = line.strip()
        if not line or line.startswith("#"): continue
        head, text = line.split("|", 1); parts = head.split()
        style, pause = parts[0], int(parts[1]); old = None if len(parts) < 3 or parts[2] == "-" else float(parts[2])
        rows.append((style, pause, old, text.strip()))
    audio, phrases, t = [], [], 0.0
    for i, (style, pause, old, text) in enumerate(rows):
        start = t
        subs = [s.strip() for s in text.split("…") if s.strip()]
        for j, sub in enumerate(subs):
            f = f"{out}/ph/p{i:02d}_{j}.mp3"
            asyncio.run(tts(sub, f, voice, style))
            x = trim(load(f)); audio.append(x); t += len(x) / SR
            if j < len(subs) - 1:
                audio.append(np.zeros(int(0.28 * SR))); t += 0.28
        end = t
        audio.append(np.zeros(int(pause / 1000 * SR))); t += pause / 1000
        phrases.append({"i": i, "style": style, "text": text, "start": round(start, 3), "end": round(end, 3), "old": old})
    x = np.concatenate([np.zeros(int(0.15 * SR))] + audio)
    for p in phrases: p["start"] = round((p["start"] + 0.15) / tempo, 3); p["end"] = round((p["end"] + 0.15) / tempo, 3)
    tmp = f"{out}/raw.wav"
    from scipy.io import wavfile
    wavfile.write(tmp, SR, (np.clip(x / (np.abs(x).max() + 1e-9) * 0.9, -1, 1) * 32767).astype(np.int16))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", f"atempo={tempo},loudnorm=I=-21:TP=-2", "-ar", str(SR), f"{out}/take_final.wav"], check=True)
    json.dump(phrases, open(f"{out}/phrases.json", "w"), ensure_ascii=False, indent=1)
    anchors = [[p["start"], p["old"]] for p in phrases if p["old"] is not None]
    json.dump(anchors, open(f"{out}/anchors.json", "w"))
    # pronunciation check: transcribe each phrase back
    try:
        from faster_whisper import WhisperModel
        m = WhisperModel("small", compute_type="int8")
        with open(f"{out}/check.txt", "w", encoding="utf8") as fh:
            for p in phrases:
                a, b = int(p["start"] * tempo * SR), int(p["end"] * tempo * SR)
                seg = x[a:b].astype(np.float32)[:: SR // 16000]
                segs, _ = m.transcribe(seg, language="ur", beam_size=5)
                heard = " ".join(s.text for s in segs).strip()
                fh.write(f"{p['i']:02d} {p['style']:<8} {p['text']}\n   heard: {heard}\n")
    except Exception as e:
        print("check skipped:", e)
    print(f"done {(t + 0.15) / tempo:.2f}s, {len(phrases)} phrases")

if __name__ == "__main__":
    main()
