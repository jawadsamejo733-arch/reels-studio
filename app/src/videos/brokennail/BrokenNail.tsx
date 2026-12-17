// "Can a steel rod inside the bone break?" ~48 s reel. Hook: user-supplied unverified femur X-ray (voice in first frame). Case: Durrani S et al., Cureus 2025;17(8):e91011 (CC BY 4.0), PMC12461672.
// Times = Whisper times of projects/broken-nail/voice/take.wav (OpenRadio Ahmad).
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";

export const BROKENNAIL_FRAMES = 1440;
const URDU = "'Noto Nastaliq Urdu', 'Noto Naskh Arabic', serif";
const NUM = "'Noto Sans', 'DejaVu Sans', sans-serif";
const INK = "#1a0d10", AMB = "#ffb53a", RED = "#ff3b54", HL = "#ff8f9c", GRN = "#3ddc84";
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const back = (x: number) => { const t = clamp(x), c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

type Ring = { x: number; y: number; r: number; a: number; b: number };
type Sc = { a: number; b: number; img: string; w: number; cx: number; cy: number; s: number; cx2: number; cy2: number; s2: number; rings?: Ring[] };
const SCENES: Sc[] = [
  { a: 0, b: 3.6, img: "lith/bn_hook.jpg", w: 1150, cx: 575, cy: 655, s: 0.94, cx2: 520, cy2: 740, s2: 1.1 },
  { a: 3.6, b: 14.9, img: "lith/bn_f1a.jpg", w: 372, cx: 186, cy: 640, s: 2.9, cx2: 200, cy2: 680, s2: 3.1 },
  { a: 14.9, b: 22.9, img: "lith/bn_f1.jpg", w: 750, cx: 375, cy: 560, s: 1.44, cx2: 375, cy2: 600, s2: 1.55, rings: [
    { x: 215, y: 562, r: 110, a: 15.2, b: 22.9 }, { x: 215, y: 769, r: 110, a: 15.2, b: 22.9 }, { x: 590, y: 562, r: 110, a: 15.6, b: 22.9 }, { x: 590, y: 769, r: 110, a: 15.6, b: 22.9 }] },
  { a: 22.9, b: 30.8, img: "lith/bn_f2.jpg", w: 750, cx: 375, cy: 120, s: 1.44, cx2: 375, cy2: 120, s2: 1.62 },
  { a: 30.8, b: 36.0, img: "lith/bn_f4a.jpg", w: 247, cx: 123, cy: 420, s: 4.37, cx2: 123, cy2: 380, s2: 4.6 },
  { a: 36.0, b: 48, img: "lith/bn_f4.jpg", w: 750, cx: 375, cy: 297, s: 1.44, cx2: 375, cy2: 297, s2: 1.6 },
];
type Chip = { a: number; b: number; text: string; bg: string; fg: string; size: number; pos: "top" | "bot"; en?: string };
const CHIPS: Chip[] = [
  { a: 0.1, b: 3.6, text: "راڈ بھی ٹوٹتی ہے؟ 😳", bg: AMB, fg: INK, size: 80, pos: "top" },
  { a: 4.3, b: 6.0, text: "✅ اصلی کیس", bg: GRN, fg: INK, size: 84, pos: "top" },
  { a: 6.1, b: 9.5, text: "👨 34 سال کا آدمی", bg: "#fff", fg: INK, size: 76, pos: "top" },
  { a: 7.6, b: 10.0, text: "🦴 ران کی ہڈی ٹوٹی", bg: INK, fg: "#fff", size: 62, pos: "bot" },
  { a: 9.9, b: 14.4, text: "🔩 آپریشن: اندر راڈ", bg: AMB, fg: INK, size: 74, pos: "top" },
  { a: 12.4, b: 14.9, text: "⏱️ 5 مہینے بعد: گر پڑا", bg: RED, fg: "#fff", size: 60, pos: "bot" },
  { a: 15.0, b: 19.0, text: "🩻 راڈ دو جگہ سے ٹوٹی!", bg: RED, fg: "#fff", size: 74, pos: "top" },
  { a: 17.9, b: 22.9, text: "اور سارے پیچ بھی!", bg: INK, fg: "#fff", size: 66, pos: "bot" },
  { a: 19.1, b: 22.9, text: "❓ وجہ: ہڈی نہیں جڑی", bg: AMB, fg: INK, size: 66, pos: "top" },
  { a: 23.1, b: 25.9, text: "🔬 ہڈی کھولے بغیر", bg: GRN, fg: INK, size: 74, pos: "top" },
  { a: 26.0, b: 30.8, text: "🔩 راڈ کے 3 ٹکڑے باہر!", bg: RED, fg: "#fff", size: 66, pos: "top" },
  { a: 28.2, b: 30.8, text: "🆕 نئی، موٹی راڈ", bg: INK, fg: "#fff", size: 64, pos: "bot" },
  { a: 31.0, b: 36.0, text: "🏠 5 دن بعد گھر", bg: GRN, fg: INK, size: 80, pos: "top" },
  { a: 33.3, b: 36.0, text: "🦵 دوسرے دن سے پورا وزن", bg: INK, fg: "#fff", size: 58, pos: "bot" },
  { a: 36.4, b: 40.4, text: "⚠️ آپریشن کے بعد درد؟", bg: AMB, fg: INK, size: 70, pos: "top" },
  { a: 40.5, b: 42.2, text: "فالو اپ ضرور کروائیں", bg: RED, fg: "#fff", size: 62, pos: "bot" },
  { a: 42.3, b: 48, text: "📲 شیئر کریں", bg: "#fff", fg: INK, size: 88, pos: "top" },
  { a: 44.3, b: 48, text: "کیا پہلے سنا تھا؟ 👇", bg: INK, fg: AMB, size: 60, pos: "bot" },
];
const ChipEl: React.FC<{ t: number; c: Chip }> = ({ t, c }) => (
  <div style={{ transform: `scale(${back((t - c.a) / 0.3)})`, background: c.bg, color: c.fg, border: `7px solid ${INK}`, borderRadius: 44, padding: "2px 44px 20px",
    fontFamily: URDU, fontSize: c.size, fontWeight: 800, direction: "rtl", lineHeight: 1.8, textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,.5)" }}>
    {c.text}
    {c.en && <div style={{ fontFamily: NUM, fontSize: 34, color: HL, lineHeight: 1.2, marginTop: -6, direction: "ltr" }}>{c.en}</div>}
  </div>
);
export const BrokenNailShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  const sc = SCENES.find((x) => t >= x.a && t < x.b) || SCENES[SCENES.length - 1];
  const u = clamp((t - sc.a) / (sc.b - sc.a));
  const s = lerp(sc.s, sc.s2, u), cx = lerp(sc.cx, sc.cx2, u), cy = lerp(sc.cy, sc.cy2, u);
  const flash = SCENES.slice(1).some((x) => t >= x.a && t < x.a + 0.12) ? 0.5 : 0;
  const pulse = 1 + 0.07 * Math.sin(t * 9);
  const chips = CHIPS.filter((c) => t >= c.a && t < c.b);
  const hook = t < 3.6;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, #0b2f5a 0%, #050d1c 75%)", overflow: "hidden" }}>
      <Img src={staticFile(sc.img)} style={{ position: "absolute", width: sc.w * s, left: 540 - cx * s, top: 960 - cy * s }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.65) 100%)" }} />
      {(sc.rings || []).filter((r) => t >= r.a && t < r.b).map((r, i) => (
        <div key={i} style={{ position: "absolute", left: 540 + (r.x - cx) * s - r.r * pulse, top: 960 + (r.y - cy) * s - r.r * pulse, width: 2 * r.r * pulse, height: 2 * r.r * pulse, borderRadius: "50%", border: `8px solid ${AMB}`, boxShadow: `0 0 30px ${AMB}` }} />
      ))}
      <div style={{ position: "absolute", top: 70, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        {chips.filter((c) => c.pos === "top").map((c, i) => <ChipEl key={i} t={t} c={c} />)}
      </div>
      <div style={{ position: "absolute", bottom: 190, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        {chips.filter((c) => c.pos === "bot").map((c, i) => <ChipEl key={i} t={t} c={c} />)}
      </div>
      <div style={{ position: "absolute", bottom: 36, left: 0, right: 0, textAlign: "center", color: "rgba(255,255,255,.85)", fontFamily: NUM, fontSize: 22 }}>
        {hook ? "Unverified image · source unknown · educational only" : "Images: Durrani et al., Cureus 2025 (CC BY 4.0) · educational only"}
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};
