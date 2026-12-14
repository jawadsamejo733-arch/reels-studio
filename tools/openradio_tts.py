"""OpenRadio text-to-speech: python3 openradio_tts.py <text_file> <out.mp3> [voice_id] [model_id] [speed]
The API key comes from the OPENRADIO_API_KEY environment variable (never stored in this file).
Default voice: the narrator used for the surgeon short ("Ahmad - Warm & Professional", ElevenLabs v4)."""
import json, os, sys, time, urllib.request
API = "https://openradio.io/api/v1"
key = os.environ["OPENRADIO_API_KEY"]
text = open(sys.argv[1], encoding="utf-8").read().strip()
out = sys.argv[2]
voice = sys.argv[3] if len(sys.argv) > 3 else "elevenlabs_3T5Zbv3ekfwIvj6wyRNC"
model = sys.argv[4] if len(sys.argv) > 4 else "eleven_v4"
speed = float(sys.argv[5]) if len(sys.argv) > 5 else 1.0
H = {"Authorization": f"Bearer {key}", "Content-Type": "application/json"}
def call(url, body=None):
    req = urllib.request.Request(url, data=json.dumps(body).encode() if body else None, headers=H, method="POST" if body else "GET")
    with urllib.request.urlopen(req, timeout=300) as r: return json.load(r)
task = call(f"{API}/tts", {"text": text, "voice_id": voice, "model_id": model, "speed": speed})
while task.get("status") not in ("done", "failed", "error"):
    time.sleep(3); task = call(f"{API}/tasks/{task['id']}")
if task.get("status") != "done": sys.exit(f"TTS failed: {task.get('error')}")
urllib.request.urlretrieve(task["audio_url"], out)
print(json.dumps({"task": task["id"], "credits": task.get("credits_charged"), "out": out}))
