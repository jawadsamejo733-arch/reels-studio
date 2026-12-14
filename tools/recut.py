import os
"""Recut a finished short: cut voice+sfx stems into segments (snapped to quiet points), new ducked music bed, mix.
usage: python3 recut.py <project_dir> <music.mp3> <out_dir> "a-b,a-b,..."   -> out_dir/{mix.wav,segs.json}"""
import sys, json, subprocess, numpy as np
from scipy.io import wavfile
D, MUS, OUT, SEGS = sys.argv[1:5]
SR = 48000
def rd(p):
    sr, x = wavfile.read(p); x = x.astype(np.float64) / 32768; return x if x.ndim == 2 else np.stack([x, x], 1)
def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "quiet", "-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
voice, sfx = rd(f"{D}/audio/voice.wav"), rd(f"{D}/audio/sfx.wav")
env = np.convolve(np.abs(voice[:, 0]), np.ones(480) / 480, "same")
def snap(t, w=0.12):
    i0, i1 = max(0, int((t - w) * SR)), min(len(env) - 1, int((t + w) * SR)); return (i0 + int(np.argmin(env[i0:i1]))) / SR
segs = []
for p in SEGS.split(","):
    a, b = map(float, p.split("-")); segs.append([snap(a), snap(b)])
F = int(0.012 * SR); ramp = np.linspace(0, 1, F)[:, None]
vo, sf, out = [], [], []
n = 0.0
for a, b in segs:
    v = voice[int(a * SR):int(b * SR)].copy(); s = sfx[int(a * SR):int(b * SR)].copy()
    for x in (v, s): x[:F] *= ramp; x[-F:] *= ramp[::-1]
    vo.append(v); sf.append(s); out.append({"a": round(a, 3), "b": round(b, 3), "n": round(n, 3)}); n += (b - a)
voice2, sfx2 = np.concatenate(vo), np.concatenate(sf); N = len(voice2); DUR = N / SR
def db(x): return 10 ** (x / 20)
mono = np.abs(voice2[:, 0]); k = int(0.03 * SR); e2 = np.convolve(mono, np.ones(k) / k, "same") > 0.02
duck = np.zeros(N); g = 0.0; aa, rr = np.exp(-1 / (0.03 * SR)), np.exp(-1 / (0.4 * SR))
for i in range(N): c = aa if e2[i] > g else rr; g = c * g + (1 - c) * e2[i]; duck[i] = g
m = load(MUS); music = np.zeros((N, 2)); L = min(N, len(m)); music[:L] = m[:L]
t = np.arange(N) / SR
music *= (np.minimum(1, t / 0.3) * np.clip((DUR - 0.2 - t) / 2.0, 0, 1) * (1 - 0.8 * duck))[:, None]
music *= db(-21) / (np.sqrt(np.mean(m ** 2)) * 4)
wh = load(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../assets/sfx/whoosh.mp3")); wh = wh / (np.sqrt(np.mean(wh ** 2)) * 8 + 1e-9) * db(-15)
for s in out[1:]:
    i = int(max(0, s["n"] - 0.12) * SR); x = wh[: N - i]; sfx2[i:i + len(x)] += x
mix = voice2 + 0 * voice2
mix = voice2 * db(5) + music + np.clip(sfx2, -1.5, 1.5) * db(-3)
mix /= max(1.0, np.abs(mix).max() / db(-1))
subprocess.run(["mkdir", "-p", OUT])
wavfile.write(f"{OUT}/mix_pre.wav", SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{OUT}/mix_pre.wav", "-af", "acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=3,loudnorm=I=-11:TP=-1.5:LRA=11", "-ar", str(SR), f"{OUT}/mix.wav"], check=True)
json.dump({"dur": round(DUR, 3), "segs": out}, open(f"{OUT}/segs.json", "w"))
print(json.dumps({"dur": round(DUR, 2), "segs": out}))
