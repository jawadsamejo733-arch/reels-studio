// "How many fractures in this hand?" ~57 s reel. Hook: user-supplied hand X-ray (public/hand/hand.jpg) with 3 fractures revealed one by one.
// Cases: (1) multiple CMC fracture-dislocations, Cureus 2026, PMC12981997; (2) pediatric hand compartment syndrome, Neto S et al., Cureus 2026, PMC13453147 (both CC BY 4.0).
// Times = Whisper times of projects/hand/voice/take.wav (OpenRadio Ahmad).
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";

export const HAND_FRAMES = 1700;
const URDU = "'Noto Nastaliq Urdu', 'Noto Naskh Arabic', serif";
const NUM = "'Noto Sans', 'DejaVu Sans', sans-serif";
const INK = "#1a0508", AMB = "#ffb53a", RED = "#ff2a3d", GRN = "#3ddc84";
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const back = (x: number) => { const t = clamp(x), c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

type Box = [number, number, number, number, number]; // x0,y0,x1,y1,tStart
const BOXES: Box[] = [[565, 790, 790, 1270, 4.1], [735, 880, 995, 1275, 7.1], [975, 915, 1185, 1135, 9.96]];
type Sc = { a: number; b: number; img: string; w: number; cx: number; cy: number; s: number; cx2: number; cy2: number; s2: number; user?: boolean; dim?: number };
const SCENES: Sc[] = [
  { a: 0, b: 4.1, img: "hand/hand.jpg", w: 1313, cx: 656, cy: 705, s: 0.8226, cx2: 656, cy2: 705, s2: 0.85, user: true },
  { a: 4.1, b: 7.1, img: "hand/hand.jpg", w: 1313, cx: 680, cy: 1030, s: 1.9, cx2: 680, cy2: 1030, s2: 2.1, user: true },
  { a: 7.1, b: 9.96, img: "hand/hand.jpg", w: 1313, cx: 870, cy: 1080, s: 2.1, cx2: 870, cy2: 1080, s2: 2.3, user: true },
  { a: 9.96, b: 12.8, img: "hand/hand.jpg", w: 1313, cx: 1080, cy: 1025, s: 2.8, cx2: 1080, cy2: 1025, s2: 3.1, user: true },
  { a: 12.8, b: 19.56, img: "hand/hand.jpg", w: 1313, cx: 800, cy: 1000, s: 1.2, cx2: 800, cy2: 1000, s2: 1.35, user: true },
  { a: 19.56, b: 28.7, img: "hand/a1.jpg", w: 750, cx: 375, cy: 560, s: 1.44, cx2: 335, cy2: 720, s2: 2.1 },
  { a: 28.7, b: 32.0, img: "hand/a4.jpg", w: 750, cx: 375, cy: 238, s: 1.44, cx2: 375, cy2: 238, s2: 1.6 },
  { a: 32.0, b: 43.5, img: "hand/b2.jpg", w: 750, cx: 375, cy: 257, s: 1.44, cx2: 330, cy2: 250, s2: 1.7 },
  { a: 43.5, b: 48.2, img: "hand/hand.jpg", w: 1313, cx: 656, cy: 900, s: 0.95, cx2: 656, cy2: 900, s2: 1.05, user: true, dim: 0.45 },
  { a: 48.2, b: 57, img: "hand/hand.jpg", w: 1313, cx: 656, cy: 900, s: 0.95, cx2: 656, cy2: 900, s2: 1.05, user: true, dim: 0.45 },
];
type Chip = { a: number; b: number; text: string; bg: string; fg: string; size: number; pos: "top" | "bot" };
const CHIPS: Chip[] = [
  { a: 0.1, b: 4.1, text: "🖐️ کتنے فریکچر؟", bg: AMB, fg: INK, size: 84, pos: "top" },
  { a: 2.0, b: 4.1, text: "📲 دوست کو بھیجیں", bg: INK, fg: AMB, size: 66, pos: "bot" },
  { a: 4.15, b: 7.1, text: "1️⃣ درمیانی انگلی کی ہڈی", bg: RED, fg: "#fff", size: 62, pos: "top" },
  { a: 5.6, b: 7.1, text: "کئی ٹکڑے", bg: INK, fg: "#fff", size: 66, pos: "bot" },
  { a: 7.15, b: 9.96, text: "2️⃣ اگلی انگلی کی ہڈی", bg: RED, fg: "#fff", size: 62, pos: "top" },
  { a: 8.9, b: 9.96, text: "ترچھا فریکچر", bg: INK, fg: "#fff", size: 66, pos: "bot" },
  { a: 10.0, b: 12.8, text: "3️⃣ چھوٹی انگلی کی ہڈی", bg: RED, fg: "#fff", size: 60, pos: "top" },
  { a: 11.9, b: 12.8, text: "آڑا فریکچر", bg: INK, fg: "#fff", size: 66, pos: "bot" },
  { a: 12.9, b: 16.0, text: "🦴 میٹاکارپل ہڈیاں", bg: GRN, fg: INK, size: 70, pos: "top" },
  { a: 16.1, b: 19.56, text: "👊 مُکّا یا کُچلنا", bg: AMB, fg: INK, size: 72, pos: "top" },
  { a: 19.6, b: 22.2, text: "✅ اصلی کیس 1", bg: GRN, fg: INK, size: 80, pos: "top" },
  { a: 21.2, b: 25.6, text: "🏍️ 21 سال، موٹر سائیکل", bg: "#fff", fg: INK, size: 60, pos: "bot" },
  { a: 23.5, b: 25.6, text: "⬆️ چار ہڈیاں سرک گئیں", bg: RED, fg: "#fff", size: 56, pos: "top" },
  { a: 26.0, b: 28.7, text: "👁️ اکثر نظر سے رہ جاتی ہے", bg: AMB, fg: INK, size: 56, pos: "top" },
  { a: 28.8, b: 32.0, text: "🔩 تار + پلیٹ + سکرو", bg: GRN, fg: INK, size: 66, pos: "top" },
  { a: 32.1, b: 35.0, text: "✅ اصلی کیس 2", bg: GRN, fg: INK, size: 80, pos: "top" },
  { a: 33.2, b: 38.6, text: "🚲 3 سال کی بچی", bg: "#fff", fg: INK, size: 66, pos: "bot" },
  { a: 36.0, b: 40.1, text: "⬆️ درد اور سوجن بڑھتی گئی", bg: AMB, fg: INK, size: 56, pos: "top" },
  { a: 40.2, b: 43.5, text: "🚨 کمپارٹمنٹ سنڈروم", bg: RED, fg: "#fff", size: 66, pos: "top" },
  { a: 43.6, b: 46.0, text: "⏱️ 2 گھنٹے میں آپریشن", bg: GRN, fg: INK, size: 62, pos: "top" },
  { a: 46.0, b: 48.2, text: "✅ 3 ماہ بعد: ہاتھ ٹھیک", bg: INK, fg: "#fff", size: 58, pos: "top" },
  { a: 48.3, b: 52.9, text: "⚠️ درد + سوجن بڑھے؟", bg: AMB, fg: INK, size: 74, pos: "top" },
  { a: 51.2, b: 52.9, text: "🏥 فوراً ہسپتال", bg: RED, fg: "#fff", size: 70, pos: "bot" },
  { a: 53.0, b: 57, text: "📲 شیئر کریں", bg: "#fff", fg: INK, size: 86, pos: "top" },
  { a: 54.9, b: 57, text: "کتنے فریکچر ملے؟ 👇", bg: INK, fg: AMB, size: 60, pos: "bot" },
];
const ChipEl: React.FC<{ t: number; c: Chip }> = ({ t, c }) => (
  <div style={{ transform: `scale(${back((t - c.a) / 0.3)})`, background: c.bg, color: c.fg, border: `7px solid ${INK}`, borderRadius: 44, padding: "2px 44px 20px",
    fontFamily: URDU, fontSize: c.size, fontWeight: 800, direction: "rtl", lineHeight: 1.8, textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,.5)" }}>{c.text}</div>
);
const footer = (t: number) =>
  t >= 19.56 && t < 32.0 ? "Case 1: Cureus 2026, PMC12981997 (CC BY 4.0) · educational only"
  : t >= 32.0 && t < 43.5 ? "Case 2: Neto S et al., Cureus 2026, PMC13453147 (CC BY 4.0) · educational only"
  : "Unverified image · educational only, not medical advice";

export const HandShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  const sc = SCENES.find((x) => t >= x.a && t < x.b) || SCENES[SCENES.length - 1];
  const u = clamp((t - sc.a) / (sc.b - sc.a));
  const s = lerp(sc.s, sc.s2, u), cx = lerp(sc.cx, sc.cx2, u), cy = lerp(sc.cy, sc.cy2, u);
  const L = 540 - cx * s, T = 960 - cy * s;
  const flash = SCENES.slice(1).some((x) => t >= x.a && t < x.a + 0.12) ? 0.45 : 0;
  const pulse = 0.6 + 0.4 * Math.sin(t * 6);
  const chips = CHIPS.filter((c) => t >= c.a && t < c.b);
  const imgBox: React.CSSProperties = { position: "absolute", left: L, top: T, width: sc.w * s };
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, #3a0a12 0%, #090203 75%)", overflow: "hidden" }}>
      <Img src={staticFile(sc.img)} style={{ ...imgBox, filter: sc.user ? `brightness(${sc.dim ?? 0.92})` : undefined }} />
      {sc.user && BOXES.map((b, i) => {
        const ts = b[4]; if (t < ts) return null;
        const a = back((t - ts) / 0.35);
        return (
          <div key={i} style={{ position: "absolute", left: L + b[0] * s - 14, top: T + b[1] * s - 14, width: (b[2] - b[0]) * s + 28, height: (b[3] - b[1]) * s + 28,
            border: `${s > 1.5 ? 8 : 6}px dashed ${RED}`, borderRadius: 24, background: "rgba(255,42,61,.10)", boxShadow: `0 0 ${24 + 10 * pulse}px ${RED}`, opacity: clamp(a) * (0.75 + 0.25 * pulse) }} />
        );
      })}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.65) 100%)" }} />
      <div style={{ position: "absolute", top: 70, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        {chips.filter((c) => c.pos === "top").map((c, i) => <ChipEl key={i} t={t} c={c} />)}
      </div>
      <div style={{ position: "absolute", bottom: 190, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        {chips.filter((c) => c.pos === "bot").map((c, i) => <ChipEl key={i} t={t} c={c} />)}
      </div>
      <div style={{ position: "absolute", bottom: 36, left: 0, right: 0, textAlign: "center", color: "rgba(255,255,255,.85)", fontFamily: NUM, fontSize: 22 }}>{footer(t)}</div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 12, background: "rgba(255,255,255,.15)" }}>
        <div style={{ width: 1080 * clamp(t / 56.6), height: 12, background: RED }} />
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};
