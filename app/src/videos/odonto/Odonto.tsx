// "Hundreds of teeth in the jaw?" ~43 s reel. Hook: user-supplied unverified (likely AI-made) jaw image (public/odonto/jaw.jpg), debunked in the voice.
// Real case: Longé E et al., Cureus 2025 (CC BY 4.0), PMC12548830, compound odontoma. Times = Whisper times of projects/odonto/voice/take.wav.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";

export const ODONTO_FRAMES = 1296;
const URDU = "'Noto Nastaliq Urdu', 'Noto Naskh Arabic', serif";
const NUM = "'Noto Sans', 'DejaVu Sans', sans-serif";
const INK = "#1a0508", AMB = "#ffb53a", RED = "#ff2a3d", GRN = "#3ddc84";
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const back = (x: number) => { const t = clamp(x), c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const ss = (x: number) => { const t = clamp(x); return t * t * t * (t * (t * 6 - 15) + 10); };

type Sc = { a: number; b: number; img: string; w: number; cx: number; cy: number; s: number; cx2: number; cy2: number; s2: number; jaw?: boolean; glow?: number; dim?: number };
const SCENES: Sc[] = [
  { a: 0, b: 4.95, img: "odonto/jaw.jpg", w: 1320, cx: 660, cy: 506, s: 0.818, cx2: 660, cy2: 506, s2: 0.84, jaw: true, glow: 0.9 },
  { a: 4.95, b: 9.7, img: "odonto/jaw.jpg", w: 1320, cx: 400, cy: 780, s: 2.0, cx2: 430, cy2: 800, s2: 2.3, jaw: true, glow: 0.5 },
  { a: 9.7, b: 12.75, img: "odonto/jaw.jpg", w: 1320, cx: 1050, cy: 700, s: 1.7, cx2: 1050, cy2: 720, s2: 2.0, jaw: true, glow: 0.9 },
  { a: 12.75, b: 21.55, img: "odonto/jaw.jpg", w: 1320, cx: 660, cy: 506, s: 0.9, cx2: 660, cy2: 506, s2: 1.0, jaw: true, glow: 0.35, dim: 0.45 },
  { a: 21.55, b: 27.95, img: "odonto/c1.jpg", w: 750, cx: 160, cy: 127, s: 2.9, cx2: 260, cy2: 120, s2: 2.4 },
  { a: 27.95, b: 34.05, img: "odonto/c1.jpg", w: 750, cx: 375, cy: 130, s: 1.44, cx2: 375, cy2: 130, s2: 1.6 },
  { a: 34.05, b: 38.55, img: "odonto/c7.jpg", w: 750, cx: 375, cy: 190, s: 1.44, cx2: 375, cy2: 190, s2: 1.6 },
  { a: 38.55, b: 44, img: "odonto/jaw.jpg", w: 1320, cx: 660, cy: 506, s: 0.9, cx2: 660, cy2: 506, s2: 1.0, jaw: true, glow: 0.35, dim: 0.45 },
];
type Chip = { a: number; b: number; text: string; bg: string; fg: string; size: number; pos: "top" | "bot" };
const CHIPS: Chip[] = [
  { a: 0.1, b: 4.95, text: "🦷 جبڑے میں سینکڑوں دانت؟", bg: AMB, fg: INK, size: 70, pos: "top" },
  { a: 2.9, b: 4.95, text: "📲 دوست کو بھیجیں", bg: INK, fg: AMB, size: 66, pos: "bot" },
  { a: 5.0, b: 9.7, text: "⚠️ غیر تصدیق شدہ تصویر", bg: RED, fg: "#fff", size: 68, pos: "top" },
  { a: 7.6, b: 9.7, text: "اصلی ایکس رے ایسا نہیں", bg: INK, fg: "#fff", size: 62, pos: "bot" },
  { a: 9.75, b: 12.75, text: "🔴 بالکل یکساں گول دانے", bg: RED, fg: "#fff", size: 64, pos: "top" },
  { a: 12.8, b: 16.5, text: "✅ مگر اصلی بیماری ہے", bg: GRN, fg: INK, size: 70, pos: "top" },
  { a: 17.0, b: 19.2, text: "🦷 دانت جیسے کئی ٹکڑے", bg: INK, fg: "#fff", size: 62, pos: "top" },
  { a: 19.3, b: 21.55, text: "Compound Odontoma", bg: AMB, fg: INK, size: 62, pos: "top" },
  { a: 21.6, b: 24.0, text: "✅ اصلی کیس", bg: GRN, fg: INK, size: 84, pos: "top" },
  { a: 22.2, b: 27.95, text: "👦 12 سال کا لڑکا", bg: "#fff", fg: INK, size: 66, pos: "bot" },
  { a: 24.2, b: 27.95, text: "😌 سوجن، درد نہیں", bg: INK, fg: "#fff", size: 62, pos: "top" },
  { a: 28.0, b: 31.0, text: "🔬 کئی دانت نما ساختیں", bg: RED, fg: "#fff", size: 66, pos: "top" },
  { a: 31.5, b: 34.05, text: "🚫 مستقل دانت رکا ہوا", bg: AMB, fg: INK, size: 62, pos: "top" },
  { a: 34.1, b: 36.5, text: "🛠️ چھوٹا آپریشن", bg: GRN, fg: INK, size: 74, pos: "top" },
  { a: 36.6, b: 38.55, text: "3 ماہ بعد: ہڈی بھر رہی ہے", bg: INK, fg: "#fff", size: 56, pos: "bot" },
  { a: 38.6, b: 44, text: "📲 شیئر کریں", bg: "#fff", fg: INK, size: 86, pos: "top" },
  { a: 40.6, b: 44, text: "پہلے ایسا ایکس رے دیکھا؟ 👇", bg: INK, fg: AMB, size: 56, pos: "bot" },
];
const ChipEl: React.FC<{ t: number; c: Chip }> = ({ t, c }) => (
  <div style={{ transform: `scale(${back((t - c.a) / 0.3)})`, background: c.bg, color: c.fg, border: `7px solid ${INK}`, borderRadius: 44, padding: "2px 44px 20px",
    fontFamily: c.text.startsWith("Compound") ? NUM : URDU, fontSize: c.size, fontWeight: 800, direction: "rtl", lineHeight: 1.8, textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,.5)" }}>{c.text}</div>
);
const footer = (t: number) =>
  t >= 21.55 && t < 38.55 ? "Case: Longé et al., Cureus 2025, PMC12548830 (CC BY 4.0) · educational only"
  : t < 4.95 ? "Not verified · educational only"
  : "Unverified image · likely AI-made · educational only, not medical advice";

export const OdontoShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  const sc = SCENES.find((x) => t >= x.a && t < x.b) || SCENES[SCENES.length - 1];
  const u = clamp((t - sc.a) / (sc.b - sc.a));
  const s = lerp(sc.s, sc.s2, u), cx = lerp(sc.cx, sc.cx2, u), cy = lerp(sc.cy, sc.cy2, u);
  const L = 540 - cx * s, T = 960 - cy * s;
  const flash = SCENES.slice(1).some((x) => t >= x.a && t < x.a + 0.12) ? 0.45 : 0;
  const pulse = 0.6 + 0.4 * Math.sin(t * 6);
  const hook = t < 4.95;
  const scan = hook ? 0.1 + 0.9 * ss(t / 4.2) : 1;
  const chips = CHIPS.filter((c) => t >= c.a && t < c.b);
  const imgBox: React.CSSProperties = { position: "absolute", left: L, top: T, width: sc.w * s };
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, #3a0a12 0%, #090203 75%)", overflow: "hidden" }}>
      <Img src={staticFile(sc.img)} style={{ ...imgBox, filter: sc.jaw ? `brightness(${sc.dim ?? 0.9})` : undefined }} />
      {sc.jaw && (
        <Img src={staticFile("odonto/mask.png")} style={{ ...imgBox, opacity: (sc.glow ?? 0.8) * (hook ? 1 : 0.7 + 0.3 * pulse),
          clipPath: hook ? `inset(0 ${100 - scan * 100}% 0 0)` : undefined, filter: `drop-shadow(0 0 ${6 * Math.min(s, 2.2)}px ${RED}) drop-shadow(0 0 2px ${RED})` }} />
      )}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.65) 100%)" }} />
      <div style={{ position: "absolute", top: 70, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        {chips.filter((c) => c.pos === "top").map((c, i) => <ChipEl key={i} t={t} c={c} />)}
      </div>
      <div style={{ position: "absolute", bottom: 190, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        {chips.filter((c) => c.pos === "bot").map((c, i) => <ChipEl key={i} t={t} c={c} />)}
      </div>
      <div style={{ position: "absolute", bottom: 36, left: 0, right: 0, textAlign: "center", color: "rgba(255,255,255,.85)", fontFamily: NUM, fontSize: 22 }}>{footer(t)}</div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 12, background: "rgba(255,255,255,.15)" }}>
        <div style={{ width: 1080 * clamp(t / 43.2), height: 12, background: RED }} />
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};
