// "Can you diagnose this?" 55 s reel: an unverified viral spine image, honestly labelled. Times = Whisper times of projects/spine-diagnose/voice/take.wav.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";

export const SPINE_FRAMES = 1670;
const URDU = "'Noto Nastaliq Urdu', 'Noto Naskh Arabic', serif";
const NUM = "'Noto Sans', 'DejaVu Sans', sans-serif";
const INK = "#1a0d10", AMB = "#ffb53a", RED = "#ff3b54", HL = "#ff8f9c", GRN = "#3ddc84";
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const back = (x: number) => { const t = clamp(x), c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

type Ring = { x: number; y: number; r: number; a: number; b: number };
type Sc = { a: number; b: number; cx: number; cy: number; s: number; cx2: number; cy2: number; s2: number; rings?: Ring[] };
const W = 1320;
const SCENES: Sc[] = [
  { a: 0, b: 7.4, cx: 660, cy: 690, s: 0.82, cx2: 660, cy2: 690, s2: 0.95, rings: [{ x: 660, y: 640, r: 230, a: 4.9, b: 7.4 }] },
  { a: 7.4, b: 16.5, cx: 660, cy: 330, s: 1.5, cx2: 660, cy2: 420, s2: 1.75 },
  { a: 16.5, b: 23.9, cx: 660, cy: 690, s: 0.82, cx2: 660, cy2: 690, s2: 0.9 },
  { a: 23.9, b: 31.4, cx: 340, cy: 600, s: 1.6, cx2: 340, cy2: 640, s2: 1.8, rings: [{ x: 230, y: 330, r: 240, a: 24.2, b: 31.4 }] },
  { a: 31.4, b: 39.6, cx: 640, cy: 800, s: 1.3, cx2: 640, cy2: 880, s2: 1.5 },
  { a: 39.6, b: 46.0, cx: 660, cy: 650, s: 1.1, cx2: 660, cy2: 700, s2: 1.3, rings: [{ x: 660, y: 640, r: 260, a: 40.5, b: 46.0 }] },
  { a: 46.0, b: 56, cx: 660, cy: 690, s: 0.82, cx2: 660, cy2: 690, s2: 0.92 },
];
type Chip = { a: number; b: number; text: string; bg: string; fg: string; size: number; pos: "top" | "bot"; en?: string };
const CHIPS: Chip[] = [
  { a: 0.1, b: 3.4, text: "کیا آپ تشخیص کر سکتے ہیں؟ 🤔", bg: "#fff", fg: INK, size: 68, pos: "top" },
  { a: 3.5, b: 7.4, text: "ریڑھ دو حصوں میں؟ 😳", bg: AMB, fg: INK, size: 80, pos: "top" },
  { a: 7.6, b: 13.0, text: "📱 انسٹاگرام پر وائرل", bg: "#fff", fg: INK, size: 74, pos: "top" },
  { a: 11.4, b: 16.5, text: "🏷️ کیپشن: نوٹوکارڈ ڈس جنیسس", bg: INK, fg: "#fff", size: 56, pos: "bot", en: "“Notochord dysgenesis”" },
  { a: 17.4, b: 23.8, text: "⚠️ تصدیق نہیں ہوئی!", bg: RED, fg: "#fff", size: 84, pos: "top" },
  { a: 21.4, b: 25.8, text: "نہ مریض کا پتا، نہ کیس رپورٹ", bg: INK, fg: "#fff", size: 56, pos: "bot" },
  { a: 23.9, b: 29.1, text: "🩻 پسلیاں شیشے جیسی شفاف", bg: AMB, fg: INK, size: 70, pos: "top" },
  { a: 29.2, b: 33.0, text: "🎨 شاید ڈیجیٹل آرٹ", bg: RED, fg: "#fff", size: 72, pos: "bot" },
  { a: 31.5, b: 36.0, text: "🦴 اصل بیماری کیسی؟", bg: "#fff", fg: INK, size: 74, pos: "top" },
  { a: 33.8, b: 39.4, text: "آدھی بنی ہڈیاں، ٹیڑھا پن", bg: INK, fg: "#fff", size: 60, pos: "bot" },
  { a: 39.7, b: 46.0, text: "✂️ سپلٹ نوٹوکارڈ سنڈروم", bg: AMB, fg: INK, size: 66, pos: "top" },
  { a: 42.3, b: 46.0, text: "نایاب! تشخیص: سی ٹی + ایم آر آئی", bg: INK, fg: "#fff", size: 54, pos: "bot" },
  { a: 46.1, b: 49.9, text: "🚫 ہر وائرل تصویر پر یقین نہیں", bg: RED, fg: "#fff", size: 58, pos: "top" },
  { a: 50.0, b: 56, text: "📲 شیئر کریں", bg: "#fff", fg: INK, size: 88, pos: "top" },
  { a: 51.6, b: 56, text: "اصلی لگی یا نقلی؟ 👇", bg: INK, fg: AMB, size: 60, pos: "bot" },
];
const ChipEl: React.FC<{ t: number; c: Chip }> = ({ t, c }) => (
  <div style={{ transform: `scale(${back((t - c.a) / 0.3)})`, background: c.bg, color: c.fg, border: `7px solid ${INK}`, borderRadius: 44, padding: "2px 44px 20px",
    fontFamily: URDU, fontSize: c.size, fontWeight: 800, direction: "rtl", lineHeight: 1.8, textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,.5)" }}>
    {c.text}
    {c.en && <div style={{ fontFamily: NUM, fontSize: 34, color: HL, lineHeight: 1.2, marginTop: -6, direction: "ltr" }}>{c.en}</div>}
  </div>
);
export const SpineShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  const sc = SCENES.find((x) => t >= x.a && t < x.b) || SCENES[SCENES.length - 1];
  const u = clamp((t - sc.a) / (sc.b - sc.a));
  const s = lerp(sc.s, sc.s2, u), cx = lerp(sc.cx, sc.cx2, u), cy = lerp(sc.cy, sc.cy2, u);
  const flash = SCENES.slice(1).some((x) => t >= x.a && t < x.a + 0.12) ? 0.5 : 0;
  const pulse = 1 + 0.07 * Math.sin(t * 9);
  const chips = CHIPS.filter((c) => t >= c.a && t < c.b);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, #0b2f5a 0%, #050d1c 75%)", overflow: "hidden" }}>
      <Img src={staticFile("lith/spine.jpg")} style={{ position: "absolute", width: W * s, left: 540 - cx * s, top: 960 - cy * s }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.65) 100%)" }} />
      {(sc.rings || []).filter((r) => t >= r.a && t < r.b).map((r, i) => (
        <div key={i} style={{ position: "absolute", left: 540 + (r.x - cx) * s - r.r * pulse, top: 960 + (r.y - cy) * s - r.r * pulse, width: 2 * r.r * pulse, height: 2 * r.r * pulse, borderRadius: "50%", border: `8px solid ${AMB}`, boxShadow: `0 0 30px ${AMB}` }} />
      ))}
      {t >= 17.4 && t < 33 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 880, display: "flex", justifyContent: "center", transform: "rotate(-14deg)" }}>
          <div style={{ border: `10px solid ${RED}`, color: RED, fontFamily: NUM, fontWeight: 900, fontSize: 92, padding: "0 28px", opacity: 0.8, background: "rgba(0,0,0,.25)", transform: `scale(${back((t - 17.4) / 0.3)})` }}>UNVERIFIED IMAGE</div>
        </div>
      )}
      <div style={{ position: "absolute", top: 70, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        {chips.filter((c) => c.pos === "top").map((c, i) => <ChipEl key={i} t={t} c={c} />)}
      </div>
      <div style={{ position: "absolute", bottom: 190, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        {chips.filter((c) => c.pos === "bot").map((c, i) => <ChipEl key={i} t={t} c={c} />)}
      </div>
      <div style={{ position: "absolute", bottom: 36, left: 0, right: 0, textAlign: "center", color: "rgba(255,255,255,.8)", fontFamily: NUM, fontSize: 23 }}>
        Image: Dr Basharat Pandit (Instagram) · not verified as a real patient X-ray · educational only
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};
