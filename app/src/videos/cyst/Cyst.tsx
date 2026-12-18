// "Rice-grain" thigh X-ray reel ~56 s. Hook: user-supplied unverified image (public/cyst/legs.jpg) with a red glow mask of the grains.
// Real case: Soares D et al., Cureus 2026 (CC BY 4.0), PMC13684107. Times = Whisper times of projects/cyst/voice/take.wav (OpenRadio Ahmad).
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";

export const CYST_FRAMES = 1672;
const URDU = "'Noto Nastaliq Urdu', 'Noto Naskh Arabic', serif";
const NUM = "'Noto Sans', 'DejaVu Sans', sans-serif";
const INK = "#1a0508", AMB = "#ffb53a", RED = "#ff2a3d", GRN = "#3ddc84";
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const back = (x: number) => { const t = clamp(x), c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const ss = (x: number) => { const t = clamp(x); return t * t * t * (t * (t * 6 - 15) + 10); };

type Sc = { a: number; b: number; img: string; w: number; cx: number; cy: number; s: number; cx2: number; cy2: number; s2: number; body?: boolean; glow?: number; dim?: number };
const SCENES: Sc[] = [
  { a: 0, b: 4.55, img: "cyst/legs.jpg", w: 1320, cx: 660, cy: 538, s: 0.818, cx2: 660, cy2: 538, s2: 0.84, body: true, glow: 0.9 },
  { a: 4.55, b: 12.2, img: "cyst/legs.jpg", w: 1320, cx: 450, cy: 760, s: 2.2, cx2: 900, cy2: 980, s2: 2.2, body: true, glow: 0.75 },
  { a: 12.2, b: 16.4, img: "cyst/legs.jpg", w: 1320, cx: 660, cy: 800, s: 1.25, cx2: 660, cy2: 800, s2: 1.35, body: true, glow: 1 },
  { a: 16.4, b: 25.7, img: "cyst/legs.jpg", w: 1320, cx: 330, cy: 1000, s: 1.9, cx2: 560, cy2: 800, s2: 1.5, body: true, glow: 0.7 },
  { a: 25.7, b: 32.4, img: "cyst/c1.jpg", w: 1000, cx: 500, cy: 450, s: 1.08, cx2: 500, cy2: 760, s2: 1.12 },
  { a: 32.4, b: 39.0, img: "cyst/c4.jpg", w: 1000, cx: 500, cy: 700, s: 1.08, cx2: 500, cy2: 1050, s2: 1.12 },
  { a: 39.0, b: 45.0, img: "cyst/legs.jpg", w: 1320, cx: 660, cy: 800, s: 1.0, cx2: 660, cy2: 800, s2: 1.1, body: true, glow: 0.35, dim: 0.5 },
  { a: 45.0, b: 49.9, img: "cyst/legs.jpg", w: 1320, cx: 660, cy: 800, s: 1.1, cx2: 660, cy2: 800, s2: 1.2, body: true, glow: 0.35, dim: 0.5 },
  { a: 49.9, b: 56, img: "cyst/legs.jpg", w: 1320, cx: 660, cy: 800, s: 1.0, cx2: 660, cy2: 800, s2: 1.08, body: true, glow: 0.8 },
];
type Chip = { a: number; b: number; text: string; bg: string; fg: string; size: number; pos: "top" | "bot" };
const CHIPS: Chip[] = [
  { a: 2.3, b: 4.55, text: "📲 دوست کو بھیجیں", bg: AMB, fg: INK, size: 74, pos: "bot" },
  { a: 4.7, b: 8.2, text: "🌾 چاول جیسے دانے", bg: RED, fg: "#fff", size: 76, pos: "top" },
  { a: 8.4, b: 12.2, text: "↔️ پٹھوں کے ریشوں کی سمت میں", bg: INK, fg: "#fff", size: 58, pos: "top" },
  { a: 12.3, b: 16.4, text: "🔍 Rice-grain calcification", bg: RED, fg: "#fff", size: 60, pos: "top" },
  { a: 16.5, b: 20.5, text: "🪱 ٹیپ ورم کے پرانے لاروا", bg: RED, fg: "#fff", size: 62, pos: "top" },
  { a: 21.5, b: 25.7, text: "پٹھوں میں سخت ہو گئے", bg: INK, fg: "#fff", size: 66, pos: "top" },
  { a: 23.9, b: 25.7, text: "Muscular cysticercosis", bg: AMB, fg: INK, size: 54, pos: "bot" },
  { a: 25.8, b: 28.2, text: "✅ اصلی کیس", bg: GRN, fg: INK, size: 84, pos: "top" },
  { a: 27.0, b: 32.4, text: "👴 85 سال کا مریض", bg: "#fff", fg: INK, size: 66, pos: "bot" },
  { a: 28.6, b: 32.4, text: "🦵 دونوں ٹانگوں میں درد", bg: INK, fg: "#fff", size: 62, pos: "top" },
  { a: 32.5, b: 36.0, text: "🩻 ایکس رے: یہی دانے", bg: RED, fg: "#fff", size: 68, pos: "top" },
  { a: 33.6, b: 39.0, text: "پرانی، غیر فعال بیماری", bg: INK, fg: "#fff", size: 64, pos: "bot" },
  { a: 37.0, b: 39.0, text: "💊 دوا کی ضرورت نہیں", bg: GRN, fg: INK, size: 62, pos: "top" },
  { a: 39.1, b: 45.0, text: "🥦 سبزی خوروں کو بھی!", bg: AMB, fg: INK, size: 80, pos: "top" },
  { a: 42.3, b: 45.0, text: "آلودہ ہاتھ · پانی · سبزیاں", bg: RED, fg: "#fff", size: 58, pos: "bot" },
  { a: 45.1, b: 46.9, text: "🛡️ بچاؤ", bg: GRN, fg: INK, size: 84, pos: "top" },
  { a: 46.0, b: 47.7, text: "🧼 ہاتھ دھوئیں", bg: INK, fg: "#fff", size: 66, pos: "bot" },
  { a: 47.0, b: 49.9, text: "🥬 سبزیاں دھو کر کھائیں", bg: "#fff", fg: INK, size: 62, pos: "top" },
  { a: 48.4, b: 49.9, text: "🍖 گوشت اچھی طرح پکائیں", bg: INK, fg: "#fff", size: 58, pos: "bot" },
  { a: 50.0, b: 56, text: "📲 شیئر کریں", bg: "#fff", fg: INK, size: 86, pos: "top" },
  { a: 52.5, b: 56, text: "پہلے ایسا ایکس رے دیکھا؟ 👇", bg: INK, fg: AMB, size: 56, pos: "bot" },
];
const ChipEl: React.FC<{ t: number; c: Chip }> = ({ t, c }) => (
  <div style={{ transform: `scale(${back((t - c.a) / 0.3)})`, background: c.bg, color: c.fg, border: `7px solid ${INK}`, borderRadius: 44, padding: "2px 44px 20px",
    fontFamily: c.text.startsWith("🔍") || c.text.startsWith("Muscular") ? NUM : URDU, fontSize: c.size, fontWeight: 800, direction: "rtl", lineHeight: 1.8, textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,.5)" }}>{c.text}</div>
);
const footer = (t: number) =>
  t >= 25.7 && t < 39.0 ? "Case: Soares et al., Cureus 2026, PMC13684107 (CC BY 4.0) · educational only"
  : t < 4.55 ? "Not verified · educational only"
  : "Unverified image · source unknown · educational only, not medical advice";

export const CystShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  const sc = SCENES.find((x) => t >= x.a && t < x.b) || SCENES[SCENES.length - 1];
  const u = clamp((t - sc.a) / (sc.b - sc.a));
  const s = lerp(sc.s, sc.s2, u), cx = lerp(sc.cx, sc.cx2, u), cy = lerp(sc.cy, sc.cy2, u);
  const L = 540 - cx * s, T = 960 - cy * s;
  const flash = SCENES.slice(1).some((x) => t >= x.a && t < x.a + 0.12) ? 0.45 : 0;
  const pulse = 0.6 + 0.4 * Math.sin(t * 6);
  const hook = t < 4.55;
  const scan = hook ? 0.05 + 0.95 * ss(t / 3.8) : 1;
  const chips = CHIPS.filter((c) => t >= c.a && t < c.b);
  const imgBox: React.CSSProperties = { position: "absolute", left: L, top: T, width: sc.w * s };
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, #3a0a12 0%, #090203 75%)", overflow: "hidden" }}>
      <Img src={staticFile(sc.img)} style={{ ...imgBox, filter: sc.body ? `brightness(${sc.dim ?? 0.85})` : undefined }} />
      {sc.body && (
        <Img src={staticFile("cyst/mask.png")} style={{ ...imgBox, opacity: (sc.glow ?? 0.8) * (hook ? 1 : 0.7 + 0.3 * pulse),
          clipPath: hook ? `inset(0 0 ${100 - scan * 100}% 0)` : undefined, filter: `drop-shadow(0 0 ${6 * Math.min(s, 2.2)}px ${RED}) drop-shadow(0 0 2px ${RED})` }} />
      )}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.65) 100%)" }} />
      {hook && (
        <div style={{ position: "absolute", top: 70, left: 0, right: 0, textAlign: "center", fontFamily: URDU, direction: "rtl", fontSize: 112, lineHeight: 1.7, fontWeight: 900, color: RED,
          textShadow: `0 0 18px ${RED}, 0 0 46px ${RED}, 0 4px 0 #000`, transform: `scale(${0.9 + 0.1 * back(t / 0.3)})` }}>یہ دانے<br />کیا ہیں؟ 🤔</div>
      )}
      <div style={{ position: "absolute", top: 70, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        {chips.filter((c) => c.pos === "top").map((c, i) => <ChipEl key={i} t={t} c={c} />)}
      </div>
      <div style={{ position: "absolute", bottom: 190, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        {chips.filter((c) => c.pos === "bot").map((c, i) => <ChipEl key={i} t={t} c={c} />)}
      </div>
      <div style={{ position: "absolute", bottom: 36, left: 0, right: 0, textAlign: "center", color: "rgba(255,255,255,.85)", fontFamily: NUM, fontSize: 22 }}>{footer(t)}</div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 12, background: "rgba(255,255,255,.15)" }}>
        <div style={{ width: 1080 * clamp(t / 55.7), height: 12, background: RED }} />
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};
