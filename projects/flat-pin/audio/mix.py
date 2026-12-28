"""X-ray short mix: OpenRadio voice take2 + OpenRadio score (ducked) + OpenRadio SFX.
Usage: python3 mix.py -> mix.wav (48 kHz stereo, 73.0 s, -14 LUFS) + stems."""
import subprocess, numpy as np
from scipy.io import wavfile
SR, DUR = 48000, 65.2
N = int(SR * DUR); D = "/home/user/reels-studio/projects/flat-pin"; A = "/home/user/reels-studio/assets"
def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "quiet", "-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
def db(x): return 10 ** (x / 20)
def add(buf, x, at, g):
    i = int(at * SR); x = x[: max(0, N - i)]; buf[i:i + len(x)] += g * x
subprocess.run(["ffmpeg","-v","error","-y","-i",f"{D}/voice/full.wav","-af","highpass=f=70,equalizer=f=3000:t=q:w=1:g=3,acompressor=threshold=-24dB:ratio=4:attack=4:release=120:makeup=4",f"{D}/voice/full_comp.wav"],check=True)
voice = np.zeros((N, 2)); v = load(f"{D}/voice/full_comp.wav"); add(voice, v, 0.0, db(-3) / np.abs(v).max())
mono = np.abs(voice[:, 0]); k = int(0.03 * SR); env = np.convolve(mono, np.ones(k) / k, "same") > 0.02
duck = np.zeros(N); g = 0.0; a, r = np.exp(-1 / (0.03 * SR)), np.exp(-1 / (0.4 * SR))
for i in range(N): c = a if env[i] > g else r; g = c * g + (1 - c) * env[i]; duck[i] = g
music = np.zeros((N, 2)); m = load(f"{A}/music/mysterious.mp3"); add(music, m, 0.0, 1.0)
t = np.arange(N) / SR
music *= (np.minimum(1, t / 0.3) * np.clip((DUR - 0.2 - t) / 2.0, 0, 1) * (1 - 0.9 * duck))[:, None]
music *= db(-25) / (np.sqrt(np.mean(m ** 2)) * 4)
S = lambda n: load(f"{A}/sfx/{n}.mp3")
sfx = np.zeros((N, 2))
def ev(n, at, gdb, maxlen=None):
    x = S(n); x = x[:int(maxlen * SR)] if maxlen else x; x = x / (np.sqrt(np.mean(x ** 2)) * 8 + 1e-9); add(sfx, x, at, db(gdb))
MISS = [np.interp(0.65 * k, [0, 2.28, 6.5], [0, 2.5, 9.3]) for k in range(10)]  # each on-screen miss
SHIFT = 4.0  # new 6.6 s hook replaces the first 2.6 s
for at in MISS[3:]: ev("blip", at + SHIFT, -15)
for at in [9.3, 14.35, 18.5, 23.75, 30.55, 41.2, 47.0, 53.75]: ev("whoosh", at + SHIFT - 0.1, -14)
for at in [22.4, 29.2, 38.6, 53.85]: ev("ding", at + SHIFT, -9)   # circle, tip centred, end-on dot, success
for at in [41.88, 43.81, 45.74]: ev("click", at + SHIFT, -8)      # mallet strikes
ev("boom", 9.3 + SHIFT, -12)
# hook: pins slamming in, all miss, fly out, one lands
for at in [0.1, 0.38, 0.68, 0.98, 1.26, 1.5, 1.74]: ev("crack", at, -10, 0.35); ev("click", at, -8)
ev("boom", 2.72, -4); ev("whoosh", 3.65, -6); ev("whoosh", 4.6, -12); ev("ding", 5.5, -4); ev("whoosh", 6.15, -6)
sfx = np.clip(sfx, -1.5, 1.5)
mix = voice * db(6) + music + sfx * db(-7)  # louder voice (user asked)
mix /= max(1.0, np.abs(mix).max() / db(-1))
for name, x in [("voice", voice), ("music", music), ("sfx", sfx), ("mix_pre", mix)]:
    wavfile.write(f"{D}/audio/{name}.wav", SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{D}/audio/mix_pre.wav", "-af", "acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=3,loudnorm=I=-11:TP=-1.5:LRA=11", "-ar", str(SR), "-t", str(DUR), f"{D}/audio/mix.wav"], check=True)
print("ok")
