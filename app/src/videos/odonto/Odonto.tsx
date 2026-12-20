// "Hundreds of teeth in the jaw?" ~43 s reel. Hook: user-supplied unverified jaw image (public/odonto/jaw.jpg), debunked in the voice.
// Real case: Longé E et al., Cureus 2025 (CC BY 4.0), PMC12548830, compound odontoma. Times = Whisper times of projects/odonto/voice/take.wav.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";

export const ODONTO_FRAMES = 1192;
const URDU = "'Noto Nastaliq Urdu', 'Noto Naskh Arabic', serif";
const NUM = "'Noto Sans', 'DejaVu Sans', sans-serif";
const INK = "#1a0508", AMB = "#ffb53a", RED = "#ff2a3d", GRN = "#3ddc84";
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const back = (x: number) => { const t = clamp(x), c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const ss = (x: number) => { const t = clamp(x); return t * t * t * (t * (t * 6 - 15) + 10); };

type Sc = { a: number; b: number; img: string; w: number; cx: number; cy: number; s: number; cx2: number; cy2: number; s2: number; jaw?: boolean; glow?: number; dim?: number };
const SCENES: Sc[] = [
  { a: 0, b: 4.9, img: "odonto/jaw.jpg", w: 1320, cx: 660, cy: 506, s: 0.818, cx2: 660, cy2: 506, s2: 0.84, jaw: true, glow: 0.9 },
  { a: 4.9, b: 8.7, img: "odonto/jaw.jpg", w: 1320, cx: 400, cy: 780, s: 2.0, cx2: 430, cy2: 800, s2: 2.3, jaw: true, glow: 0.5 },
  { a: 8.7, b: 17.08, img: "odonto/jaw.jpg", w: 1320, cx: 660, cy: 506, s: 0.9, cx2: 660, cy2: 506, s2: 1.0, jaw: true, glow: 0.35, dim: 0.45 },
  { a: 17.08, b: 24.5, img: "odonto/c1.jpg", w: 750, cx: 160, cy: 127, s: 2.9, cx2: 260, cy2: 120, s2: 2.4 },
  { a: 24.5, b: 30.6, img: "odonto/c1.jpg", w: 750, cx: 375, cy: 130, s: 1.44, cx2: 375, cy2: 130, s2: 1.6 },
  { a: 30.6, b: 34.9, img: "odonto/c7.jpg", w: 750, cx: 375, cy: 190, s: 1.44, cx2: 375, cy2: 190, s2: 1.6 },
  { a: 34.9, b: 40, img: "odonto/jaw.jpg", w: 1320, cx: 660, cy: 506, s: 0.9, cx2: 660, cy2: 506, s2: 1.0, jaw: true, glow: 0.35, dim: 0.45 },
];
type Chip = { a: number; b: number; text: string; bg: string; fg: string; size: number; pos: "top" | "bot" };
const CHIPS: Chip[] = [
  { a: 0.1, b: 4.9, text: "🦷 جبڑے میں سینکڑوں دانت؟", bg: AMB, fg: INK, size: 70, pos: "top" },
  { a: 2.9, b: 4.9, text: "📲 دوست کو بھیجیں", bg: INK, fg: AMB, size: 66, pos: "bot" },
  { a: 5.0, b: 8.7, text: "⚠️ غیر تصدیق شدہ تصویر", bg: RED, fg: "#fff", size: 68, pos: "top" },
  { a: 7.3, b: 8.7, text: "ماخذ معلوم نہیں", bg: INK, fg: "#fff", size: 62, pos: "bot" },
  { a: 8.8, b: 12.8, text: "✅ اصل بیماری بھی ہے", bg: GRN, fg: INK, size: 70, pos: "top" },
  { a: 11.7, b: 15.5, text: "🦷 دانت جیسے کئی ٹکڑے", bg: INK, fg: "#fff", size: 62, pos: "top" },
  { a: 15.6, b: 17.08, text: "Compound Odontoma", bg: AMB, fg: INK, size: 62, pos: "top" },
  { a: 17.1, b: 19.6, text: "✅ اصلی کیس", bg: GRN, fg: INK, size: 84, pos: "top" },
  { a: 18.2, b: 24.5, text: "👦 12 سال کا لڑکا", bg: "#fff", fg: INK, size: 66, pos: "bot" },
  { a: 20.0, b: 24.5, text: "😌 سوجن، درد نہیں", bg: INK, fg: "#fff", size: 62, pos: "top" },
  { a: 24.6, b: 28.0, text: "🔬 کئی دانت نما ساختیں", bg: RED, fg: "#fff", size: 66, pos: "top" },
  { a: 28.3, b: 30.6, text: "🚫 مستقل دانت رکا ہوا", bg: AMB, fg: INK, size: 62, pos: "top" },
  { a: 30.7, b: 33.0, text: "🛠️ چھوٹا آپریشن", bg: GRN, fg: INK, size: 74, pos: "top" },
  { a: 33.1, b: 34.9, text: "3 ماہ بعد: ہڈی بھر رہی ہے", bg: INK, fg: "#fff", size: 56, pos: "bot" },
  { a: 35.0, b: 40, text: "📲 شیئر کریں", bg: "#fff", fg: INK, size: 86, pos: "top" },
  { a: 37.1, b: 40, text: "پہلے ایسا ایکس رے دیکھا؟ 👇", bg: INK, fg: AMB, size: 56, pos: "bot" },
];
const ChipEl: React.FC<{ t: number; c: Chip }> = ({ t, c }) => (
  <div style={{ transform: `scale(${back((t - c.a) / 0.3)})`, background: c.bg, color: c.fg, border: `7px solid ${INK}`, borderRadius: 44, padding: "2px 44px 20px",
    fontFamily: c.text.startsWith("Compound") ? NUM : URDU, fontSize: c.size, fontWeight: 800, direction: "rtl", lineHeight: 1.8, textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,.5)" }}>{c.text}</div>
);
const footer = (t: number) =>
  t >= 17.08 && t < 34.9 ? "Case: Longé et al., Cureus 2025, PMC12548830 (CC BY 4.0) · educational only"
  : t < 4.9 ? "Not verified · educational only"
  : "Unverified image · source unknown · educational only, not medical advice";

export const OdontoShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  const sc = SCENES.find((x) => t >= x.a && t < x.b) || SCENES[SCENES.length - 1];
  const u = clamp((t - sc.a) / (sc.b - sc.a));
  const s = lerp(sc.s, sc.s2, u), cx = lerp(sc.cx, sc.cx2, u), cy = lerp(sc.cy, sc.cy2, u);
  const L = 540 - cx * s, T = 960 - cy * s;
  const flash = SCENES.slice(1).some((x) => t >= x.a && t < x.a + 0.12) ? 0.45 : 0;
  const pulse = 0.6 + 0.4 * Math.sin(t * 6);
  const hook = t < 4.9;
  const scan = hook ? 0.1 + 0.9 * ss(t / 4.0) : 1;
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
        <div style={{ width: 1080 * clamp(t / 39.7), height: 12, background: RED }} />
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};
