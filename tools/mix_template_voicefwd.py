"""X-ray short mix: OpenRadio voice take2 + OpenRadio score (ducked) + OpenRadio SFX.
Usage: python3 mix.py -> mix.wav (48 kHz stereo, 73.0 s, -14 LUFS) + stems."""
import subprocess, numpy as np
from scipy.io import wavfile
SR, DUR = 48000, 71.25
N = int(SR * DUR); D = "/home/user/reels-studio/projects/swallowed"; A = "/home/user/reels-studio/assets"
def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "quiet", "-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
def db(x): return 10 ** (x / 20)
def add(buf, x, at, g):
    i = int(at * SR); x = x[: max(0, N - i)]; buf[i:i + len(x)] += g * x
subprocess.run(["ffmpeg","-v","error","-y","-i",f"{D}/voice/take_or_final.wav","-af","highpass=f=70,equalizer=f=3000:t=q:w=1:g=3,acompressor=threshold=-24dB:ratio=4:attack=4:release=120:makeup=4",f"{D}/voice/take_or_comp.wav"],check=True)
voice = np.zeros((N, 2)); v = load(f"{D}/voice/take_or_comp.wav"); add(voice, v, 0.0, db(-3) / np.abs(v).max())
mono = np.abs(voice[:, 0]); k = int(0.03 * SR); env = np.convolve(mono, np.ones(k) / k, "same") > 0.02
duck = np.zeros(N); g = 0.0; a, r = np.exp(-1 / (0.03 * SR)), np.exp(-1 / (0.4 * SR))
for i in range(N): c = a if env[i] > g else r; g = c * g + (1 - c) * env[i]; duck[i] = g
music = np.zeros((N, 2)); m = load(f"{A}/music/tense.mp3"); add(music, m, 0.0, 1.0)
t = np.arange(N) / SR
music *= (np.minimum(1, t / 0.3) * np.clip((DUR - 0.2 - t) / 2.0, 0, 1) * (1 - 0.9 * duck))[:, None]
music *= db(-25) / (np.sqrt(np.mean(m ** 2)) * 4)
OLD = [0.0, 1.5, 3.8, 5.94, 6.9, 8.58, 10.08, 12.58, 14.34, 15.96, 17.74, 20.78, 22.42, 25.04, 26.48, 28.4, 29.46, 31.72, 34.74, 35.48, 38.0, 40.46, 41.86, 44.3, 46.12, 47.54, 48.72, 50.72, 53.18, 54.18, 56.64, 58.82, 59.68, 61.75]
NEW = [0.0, 1.58, 3.8, 6.5, 7.68, 9.22, 11.18, 13.86, 16.74, 19.14, 21.7, 25.18, 26.78, 29.54, 30.98, 33.22, 34.68, 37.1, 40.58, 41.56, 45.26, 47.58, 48.82, 50.88, 53.36, 54.86, 55.68, 57.82, 61.72, 63.14, 66.02, 68.06, 69.78, 71.25]
W = lambda x: float(np.interp(x, OLD, NEW))
S = lambda n: load(f"{A}/sfx/{n}.mp3")
sfx = np.zeros((N, 2))
def ev(n, at, gdb, maxlen=None):
    x = S(n); x = x[:int(maxlen * SR)] if maxlen else x; x = x / (np.sqrt(np.mean(x ** 2)) * 8 + 1e-9); add(sfx, x, W(at), db(gdb))
ev("heart", 0.0, -9); ev("blip", 0.45, -9)
for at in [5.94, 13.98, 17.74, 20.78, 26.48, 31.72, 34.74, 40.46, 46.12, 54.18, 56.64]: ev("whoosh", at - 0.1, -14)
for at in [15.96, 31.72, 48.72]: ev("ding", at, -7)
for at in [17.9, 24.22, 26.6, 54.3]: ev("blip", at - 0.05, -9)
for at in [1.5, 3.8, 6.9, 9.16, 10.96, 22.42, 25.04, 28.94, 29.46, 38.0, 41.86, 43.36, 44.6, 47.54, 50.72, 58.0, 59.68, 60.6]: ev("pop", at, -11)
ev("scan", 13.98, -9, 1.6); ev("heart", 46.12, -9); ev("boom", 34.74, -13); ev("crack", 53.18, -9, 0.8); ev("boom", 53.2, -12)
sfx = np.clip(sfx, -1.5, 1.5)
mix = voice * db(6) + music + sfx * db(-7)  # louder voice (user asked)
mix /= max(1.0, np.abs(mix).max() / db(-1))
for name, x in [("voice", voice), ("music", music), ("sfx", sfx), ("mix_pre", mix)]:
    wavfile.write(f"{D}/audio/{name}.wav", SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{D}/audio/mix_pre.wav", "-af", "acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=3,loudnorm=I=-11:TP=-1.5:LRA=11", "-ar", str(SR), "-t", str(DUR), f"{D}/audio/mix.wav"], check=True)
print("ok")
