// "Two X-rays, two kids: which is the coin, which is the battery?" 63 s quiz-story reel (button battery safety).
// All images: Baharudin S, Gendeh BS, Teh HS et al. "Neck Radiograph Halo Sign: Do Not Be Fooled". Cureus 2023;15(5) (CC BY 3.0). PMC10205967.
// Times = Whisper times of projects/coin-battery60/voice/take_v3.wav (OpenRadio Ahmad).
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";

export const CB60_FRAMES = 2130;
const URDU = "'Noto Nastaliq Urdu', 'Noto Naskh Arabic', serif";
const NUM = "'Noto Sans', 'DejaVu Sans', sans-serif";
const INK = "#1a0d10", AMB = "#ffb53a", RED = "#ff3b54", HL = "#ff8f9c", GRN = "#3ddc84";
const END = 71.0;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const back = (x: number) => { const t = clamp(x), c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

// Image scenes: cx,cy centre (source px), s = screen px per source px (zoom creeps to s2).
type Sc = { a: number; b: number; img: string; w: number; cx: number; cy: number; s: number; s2: number };
const SCENES: Sc[] = [
  { a: 9.4, b: 26.0, img: "battery/i01.jpg", w: 750, cx: 200, cy: 215, s: 4.1, s2: 4.5 },   // case 1 X-ray
  { a: 26.0, b: 29.95, img: "battery/i02.jpg", w: 750, cx: 362, cy: 195, s: 5.0, s2: 5.3 },  // two coins photo
  { a: 29.95, b: 38.95, img: "battery/i02.jpg", w: 750, cx: 630, cy: 230, s: 4.17, s2: 4.5 },  // stacked coins, side
  { a: 38.95, b: 49.8, img: "battery/i03.jpg", w: 750, cx: 165, cy: 234, s: 4.09, s2: 4.5 }, // case 2 X-ray
  { a: 49.8, b: 57.55, img: "battery/i04.jpg", w: 750, cx: 575, cy: 232, s: 3.4, s2: 3.7 },   // corroded battery
];
const SPLIT = (t: number) => t < 9.4 || t >= 57.55;
type Chip = { a: number; b: number; text: string; bg: string; fg: string; size: number; pos: "top" | "bot"; en?: string };
const CHIPS: Chip[] = [
  { a: 0.1, b: 9.3, text: "کون سا کون سا؟ 🤔", bg: "#fff", fg: INK, size: 84, pos: "top" },
  { a: 10.2, b: 15.6, text: "👦 2 سال کا لڑکا", bg: "#fff", fg: INK, size: 76, pos: "top" },
  { a: 12.3, b: 16.2, text: "😮 گلے میں تکلیف، رال", bg: INK, fg: "#fff", size: 60, pos: "bot" },
  { a: 15.2, b: 17.4, text: "ماں باپ: سکہ نگل لیا؟", bg: INK, fg: "#fff", size: 60, pos: "bot" },
  { a: 19.4, b: 22.9, text: "ڈبل رنگ والا سایہ", bg: AMB, fg: INK, size: 76, pos: "top" },
  { a: 21.9, b: 24.6, text: "👨‍⚕️ بٹن سیل لگتا ہے!", bg: RED, fg: "#fff", size: 64, pos: "bot" },
  { a: 23.4, b: 26.0, text: "🚨 ایک گھنٹے میں آپریشن", bg: RED, fg: "#fff", size: 66, pos: "top" },
  { a: 26.2, b: 28.9, text: "اندر سے کیا نکلا؟ 😮", bg: "#fff", fg: INK, size: 76, pos: "top" },
  { a: 29.0, b: 32.3, text: "🪙 دو سکے!", bg: GRN, fg: INK, size: 100, pos: "top" },
  { a: 30.1, b: 32.6, text: "20 سینٹ + 5 سینٹ", bg: INK, fg: "#fff", size: 60, pos: "bot", en: "20-cent + 5-cent coins" },
  { a: 32.7, b: 36.2, text: "ایک دوسرے پر چڑھے ہوئے", bg: AMB, fg: INK, size: 64, pos: "top" },
  { a: 34.9, b: 38.9, text: "اسی لیے ڈبل رنگ بنا", bg: INK, fg: "#fff", size: 62, pos: "bot" },
  { a: 37.3, b: 38.95, text: "✅ اگلے دن گھر", bg: GRN, fg: INK, size: 56, pos: "bot" },
  { a: 40.4, b: 45.0, text: "👧 2 سال کی بچی", bg: "#fff", fg: INK, size: 76, pos: "top" },
  { a: 42.7, b: 46.3, text: "⏱️ 5 گھنٹے بعد تکلیف", bg: INK, fg: "#fff", size: 60, pos: "bot" },
  { a: 45.0, b: 48.3, text: "🏔️ ہسپتال دور: 12 گھنٹے", bg: RED, fg: "#fff", size: 62, pos: "top" },
  { a: 48.4, b: 49.8, text: "بالکل ویسا ہی ڈبل رنگ!", bg: AMB, fg: INK, size: 62, pos: "bot" },
  { a: 50.3, b: 57.55, text: "🔋 زنگ لگا بٹن سیل", bg: RED, fg: "#fff", size: 88, pos: "top" },
  { a: 53.3, b: 57.55, text: "غذائی نالی کی دیوار جل گئی", bg: INK, fg: "#fff", size: 58, pos: "bot" },
  { a: 55.9, b: 57.55, text: "✅ بچی ٹھیک ہو گئی", bg: GRN, fg: INK, size: 56, pos: "top" },
];
const SPLIT_CHIPS: Chip[] = [
  { a: 57.7, b: 63.0, text: "ایک جیسے ایکسرے!", bg: AMB, fg: INK, size: 84, pos: "top" },
  { a: 63.1, b: 66.6, text: "🏥 فوراً ہسپتال", bg: RED, fg: "#fff", size: 92, pos: "top" },
  { a: 66.6, b: 71.0, text: "📲 ہر ماں کو بھیجیں", bg: "#fff", fg: INK, size: 84, pos: "top" },
  { a: 69.1, b: 71.0, text: "کتنے صحیح بتائے؟ 👇", bg: INK, fg: AMB, size: 56, pos: "bot" },
];

const ChipEl: React.FC<{ t: number; c: Chip }> = ({ t, c }) => (
  <div style={{ transform: `scale(${back((t - c.a) / 0.3)})`, background: c.bg, color: c.fg, border: `7px solid ${INK}`, borderRadius: 44, padding: "2px 44px 20px",
    fontFamily: URDU, fontSize: c.size, fontWeight: 800, direction: "rtl", lineHeight: 1.8, textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,.5)" }}>
    {c.text}
    {c.en && <div style={{ fontFamily: NUM, fontSize: 34, color: HL, lineHeight: 1.2, marginTop: -6 }}>{c.en}</div>}
  </div>
);

const Box: React.FC<{ top: number; label: string; img: string; w: number; cx: number; cy: number; s: number; reveal?: { text: string; bg: string; fg: string; at: number } | null; t: number }> = ({ top, label, img, w, cx, cy, s, reveal, t }) => (
  <div style={{ position: "absolute", left: 40, top, width: 1000, height: 560, borderRadius: 34, overflow: "hidden", border: `7px solid ${AMB}`, boxShadow: "0 0 40px rgba(255,181,58,.35)" }}>
    <Img src={staticFile(img)} style={{ position: "absolute", width: w * s, left: 500 - cx * s, top: 280 - cy * s }} />
    <div style={{ position: "absolute", left: 18, top: 10, background: INK, color: AMB, border: `5px solid ${AMB}`, borderRadius: 20, padding: "0 26px 4px", fontFamily: NUM, fontWeight: 900, fontSize: 64 }}>{label}</div>
    {reveal && <div style={{ position: "absolute", left: 0, right: 0, bottom: 20, display: "flex", justifyContent: "center", transform: `scale(${back((t - reveal.at) / 0.3)})` }}>
      <div style={{ background: reveal.bg, color: reveal.fg, border: `7px solid ${INK}`, borderRadius: 40, padding: "2px 40px 18px", fontFamily: URDU, fontSize: 62, fontWeight: 800, direction: "rtl", lineHeight: 1.8 }}>{reveal.text}</div></div>}
  </div>
);

export const Cb60Short: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  const sc = SCENES.find((x) => t >= x.a && t < x.b);
  const u = sc ? clamp((t - sc.a) / (sc.b - sc.a)) : 0;
  const s = sc ? sc.s + (sc.s2 - sc.s) * u : 1;
  const flash = [9.4, 26.0, 29.95, 38.95, 49.8, 57.55].some((x) => t >= x && t < x + 0.12) ? 0.5 : 0;
  const split = SPLIT(t);
  const pulse = 1 + 0.07 * Math.sin(t * 9);
  const ss2 = t < 9.4 ? 1.9 + 0.25 * (t / 9.4) : 1.9 + 0.25 * clamp((t - 57.55) / 13.4);
  const chips = (split ? [...CHIPS.filter((c) => c.a < 7.3), ...SPLIT_CHIPS] : CHIPS).filter((c) => t >= c.a && t < c.b);
  // ring on the object
  let ring: { x: number; y: number; r: number } | null = null;
  if (sc && t >= 18.0 && t < 23.0) ring = { x: 540 + (205 - sc.cx) * s, y: 960 + (212 - sc.cy) * s, r: 150 };
  if (sc && t >= 48.4 && t < 49.8) ring = { x: 540 + (155 - sc.cx) * s, y: 960 + (235 - sc.cy) * s, r: 150 };
  const revealA = t >= 59.2 ? { text: "🪙🪙 دو سکے", bg: GRN, fg: INK, at: 59.2 } : null;
  const revealB = t >= 59.95 ? { text: "🔋 بٹن سیل", bg: RED, fg: "#fff", at: 59.95 } : null;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, #0b2f5a 0%, #050d1c 75%)", overflow: "hidden" }}>
      {sc && !split && <Img src={staticFile(sc.img)} style={{ position: "absolute", width: sc.w * s, left: 540 - sc.cx * s, top: 960 - sc.cy * s }} />}
      {!split && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.65) 100%)" }} />}
      {split && (<>
        <Box top={330} label="A" img="battery/i01.jpg" w={750} cx={200} cy={215} s={ss2} reveal={revealA} t={t} />
        <Box top={950} label="B" img="battery/i03.jpg" w={750} cx={165} cy={234} s={ss2} reveal={revealB} t={t} />
      </>)}
      {ring && <div style={{ position: "absolute", left: ring.x - ring.r * pulse, top: ring.y - ring.r * pulse, width: 2 * ring.r * pulse, height: 2 * ring.r * pulse, borderRadius: "50%", border: `8px solid ${AMB}`, boxShadow: `0 0 30px ${AMB}` }} />}
      <div style={{ position: "absolute", top: 70, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        {chips.filter((c) => c.pos === "top").map((c, i) => <ChipEl key={i} t={t} c={c} />)}
      </div>
      <div style={{ position: "absolute", bottom: 190, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        {chips.filter((c) => c.pos === "bot").map((c, i) => <ChipEl key={i} t={t} c={c} />)}
      </div>
      <div style={{ position: "absolute", bottom: 36, left: 0, right: 0, textAlign: "center", color: "rgba(255,255,255,.7)", fontFamily: NUM, fontSize: 24 }}>
        X-rays and photos: Baharudin et al., Cureus 2023 (CC BY) · educational only · any swallowed battery = emergency
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};
