"""X-ray short mix: OpenRadio voice take2 + OpenRadio score (ducked) + OpenRadio SFX.
Usage: python3 mix.py -> mix.wav (48 kHz stereo, 73.0 s, -14 LUFS) + stems."""
import subprocess, numpy as np
from scipy.io import wavfile
SR, DUR = 48000, 112.3
N = int(SR * DUR); D = "/home/user/gs-short"
def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "quiet", "-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
def db(x): return 10 ** (x / 20)
def add(buf, x, at, g):
    i = int(at * SR); x = x[: max(0, N - i)]; buf[i:i + len(x)] += g * x
voice = np.zeros((N, 2)); v = load(f"{D}/voice/take_final.wav"); add(voice, v, 0.0, db(-3) / np.abs(v).max())
mono = np.abs(voice[:, 0]); k = int(0.03 * SR); env = np.convolve(mono, np.ones(k) / k, "same") > 0.02
duck = np.zeros(N); g = 0.0; a, r = np.exp(-1 / (0.03 * SR)), np.exp(-1 / (0.4 * SR))
for i in range(N): c = a if env[i] > g else r; g = c * g + (1 - c) * env[i]; duck[i] = g
music = np.zeros((N, 2)); m = load(f"{D}/audio/gen/music_g.mp3"); add(music, m, 0.0, 1.0)
t = np.arange(N) / SR
music *= (np.minimum(1, t / 0.3) * np.clip((DUR - 0.2 - t) / 2.0, 0, 1) * (1 - 0.8 * duck))[:, None]
music *= db(-21) / (np.sqrt(np.mean(m ** 2)) * 4)
S = lambda n: load(f"{D}/audio/gen/{n}.mp3")
sfx = np.zeros((N, 2))
def ev(n, at, gdb, maxlen=None):
    x = S(n); x = x[:int(maxlen * SR)] if maxlen else x; x = x / (np.sqrt(np.mean(x ** 2)) * 8 + 1e-9); add(sfx, x, at, db(gdb))
ev("heart", 0.0, -9); ev("pop", 0.05, -9); ev("crack", 3.2, -5); ev("boom", 3.25, -12); ev("heart", 5.0, -10)
ev("pop", 8.72, -10); ev("scan", 12.0, -8, 3.0)
for at in [12.0, 14.85, 20.6, 30.8, 35.0, 40.5, 60.2, 72.7, 82.5, 87.2, 95.7, 100.3]: ev("whoosh", at - 0.1, -14)
for it in [17.8, 22.6, 25.05, 26.65, 31.9, 36.4, 66.9, 84.85, 88.55, 91.5]: ev("blip", it - 0.05, -9)
ev("crack", 25.05, -8, 0.8)
for at in [40.6, 44.7, 48.56, 50.66, 56.92, 60.26, 63.34, 72.76, 76.46, 95.8, 100.36, 102.86, 106.77]: ev("pop", at, -11)
ev("ding", 68.76, -9); ev("ding", 97.46, -9); ev("boom", 104.86, -12); ev("pop", 109.12, -8); ev("pop", 110.82, -8)
sfx = np.clip(sfx, -1.5, 1.5)
mix = voice * db(5) + music + sfx * db(-3)
mix /= max(1.0, np.abs(mix).max() / db(-1))
for name, x in [("voice", voice), ("music", music), ("sfx", sfx), ("mix_pre", mix)]:
    wavfile.write(f"{D}/audio/{name}.wav", SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{D}/audio/mix_pre.wav", "-af", "acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=3,loudnorm=I=-11:TP=-1.5:LRA=11", "-ar", str(SR), "-t", str(DUR), f"{D}/audio/mix.wav"], check=True)
print("ok")
