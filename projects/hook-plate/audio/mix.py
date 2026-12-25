"""X-ray short mix: OpenRadio voice take2 + OpenRadio score (ducked) + OpenRadio SFX.
Usage: python3 mix.py -> mix.wav (48 kHz stereo, 73.0 s, -14 LUFS) + stems."""
import subprocess, numpy as np
from scipy.io import wavfile
SR, DUR = 48000, 47.7
N = int(SR * DUR); D = "/home/user/reels-studio/projects/hook-plate"; A = "/home/user/reels-studio/assets"
def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "quiet", "-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
def db(x): return 10 ** (x / 20)
def add(buf, x, at, g):
    i = int(at * SR); x = x[: max(0, N - i)]; buf[i:i + len(x)] += g * x
subprocess.run(["ffmpeg","-v","error","-y","-i",f"{D}/voice/take.wav","-af","highpass=f=70,equalizer=f=3000:t=q:w=1:g=3,acompressor=threshold=-24dB:ratio=4:attack=4:release=120:makeup=4",f"{D}/voice/take_comp.wav"],check=True)
voice = np.zeros((N, 2)); v = load(f"{D}/voice/take_comp.wav"); add(voice, v, 0.0, db(-3) / np.abs(v).max())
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
ev("heart", 0.0, -10)
for at in [4.95, 11.7, 21.6, 27.1, 31.2, 36.3, 41.3]: ev("whoosh", at - 0.1, -14)
for at in [0.1, 2.7, 5.0, 7.3, 10.5, 11.8, 14.3, 17.8, 21.7, 24.9, 27.2, 31.8, 36.4, 38.9, 41.4, 43.3, 45.6]: ev("pop", at, -11)
for at in [24.0, 36.4]: ev("ding", at, -8)
ev("boom", 4.95, -12); ev("scan", 0.2, -10, 4.0); ev("heart", 0.0, -10)
sfx = np.clip(sfx, -1.5, 1.5)
mix = voice * db(6) + music + sfx * db(-7)  # louder voice (user asked)
mix /= max(1.0, np.abs(mix).max() / db(-1))
for name, x in [("voice", voice), ("music", music), ("sfx", sfx), ("mix_pre", mix)]:
    wavfile.write(f"{D}/audio/{name}.wav", SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{D}/audio/mix_pre.wav", "-af", "acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=3,loudnorm=I=-11:TP=-1.5:LRA=11", "-ar", str(SR), "-t", str(DUR), f"{D}/audio/mix.wav"], check=True)
print("ok")
