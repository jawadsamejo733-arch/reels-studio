// "Spine split in two: 2 real cases" ~50 s reel (split notochord syndrome) with a 3 s opening hook on a user-supplied, unverified image.
// Images (CC BY): Case 1: Children (Basel) 2022;9(8):1138, PMC9406422. Case 2: de Sousa CSM et al., Radiol Bras 2018, PMC5844442.
// Times = Whisper times of projects/split-spine/voice/take.wav (OpenRadio Ahmad), offset by the 3 s hook.
import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame } from "remotion";

export const SPLITSPINE_FRAMES = 1530;
const URDU = "'Noto Nastaliq Urdu', 'Noto Naskh Arabic', serif";
const NUM = "'Noto Sans', 'DejaVu Sans', sans-serif";
const INK = "#1a0d10", AMB = "#ffb53a", RED = "#ff3b54", HL = "#ff8f9c", GRN = "#3ddc84";
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const back = (x: number) => { const t = clamp(x), c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

type Ring = { x: number; y: number; r: number; a: number; b: number };
type Sc = { a: number; b: number; img: string; w: number; cx: number; cy: number; s: number; cx2: number; cy2: number; s2: number; rings?: Ring[] };
const SCENES: Sc[] = [
  { a: 0, b: 5.4, img: "lith/ss_ct.jpg", w: 600, cx: 300, cy: 500, s: 1.8, cx2: 300, cy2: 560, s2: 2.0, rings: [{ x: 320, y: 690, r: 260, a: 2.0, b: 5.4 }] },
  { a: 5.4, b: 15.5, img: "lith/ss_ct.jpg", w: 600, cx: 300, cy: 690, s: 2.0, cx2: 300, cy2: 700, s2: 2.35, rings: [{ x: 320, y: 690, r: 300, a: 9.0, b: 15.3 }] },
  { a: 15.5, b: 22.9, img: "lith/ss_mb.jpg", w: 230, cx: 115, cy: 157, s: 4.7, cx2: 115, cy2: 157, s2: 5.1, rings: [{ x: 118, y: 152, r: 200, a: 17.0, b: 22.9 }] },
  { a: 22.9, b: 30.6, img: "lith/ss_ma.jpg", w: 185, cx: 92, cy: 157, s: 5.8, cx2: 92, cy2: 157, s2: 6.1 },
  { a: 30.6, b: 34.2, img: "lith/ss_mc.jpg", w: 228, cx: 114, cy: 157, s: 4.74, cx2: 114, cy2: 157, s2: 5.0 },
  { a: 34.2, b: 38.7, img: "lith/ss_xa.jpg", w: 365, cx: 182, cy: 222, s: 2.96, cx2: 182, cy2: 222, s2: 3.25 },
  { a: 38.7, b: 41.8, img: "lith/ss_xb.jpg", w: 396, cx: 198, cy: 222, s: 2.73, cx2: 198, cy2: 222, s2: 3.0 },
  { a: 41.8, b: 48.5, img: "lith/ss_xc.jpg", w: 380, cx: 190, cy: 253, s: 2.84, cx2: 190, cy2: 253, s2: 3.1 },
];
type Chip = { a: number; b: number; text: string; bg: string; fg: string; size: number; pos: "top" | "bot"; en?: string };
const CHIPS: Chip[] = [
  { a: 0.1, b: 3.8, text: "ریڑھ دو حصوں میں؟ 😳", bg: AMB, fg: INK, size: 80, pos: "top" },
  { a: 3.9, b: 5.4, text: "✅ اصلی کیس", bg: GRN, fg: INK, size: 84, pos: "top" },
  { a: 5.5, b: 12.4, text: "👶 پیدائش سے دو ریڑھیں", bg: "#fff", fg: INK, size: 72, pos: "top" },
  { a: 8.6, b: 12.5, text: "کمر کا تیسرا مہرہ ⬇️ دم کی ہڈی", bg: INK, fg: "#fff", size: 54, pos: "bot" },
  { a: 12.5, b: 15.5, text: "🩻 3D سی ٹی: دو ریڑھیں", bg: AMB, fg: INK, size: 70, pos: "top" },
  { a: 15.7, b: 19.8, text: "🧲 ایم آر آئی", bg: "#fff", fg: INK, size: 80, pos: "top" },
  { a: 16.8, b: 22.9, text: "حرام مغز بھی دو حصوں میں!", bg: RED, fg: "#fff", size: 62, pos: "bot" },
  { a: 19.8, b: 21.8, text: "🪨 سپلٹ نوٹوکارڈ سنڈروم", bg: AMB, fg: INK, size: 62, pos: "top" },
  { a: 21.9, b: 22.9, text: "💎 بہت نایاب", bg: GRN, fg: INK, size: 76, pos: "top" },
  { a: 23.0, b: 27.0, text: "⏱️ ڈھائی سال کی عمر", bg: "#fff", fg: INK, size: 74, pos: "top" },
  { a: 24.4, b: 27.2, text: "بار بار گرنا", bg: INK, fg: "#fff", size: 64, pos: "bot" },
  { a: 26.4, b: 30.5, text: "🦵 ٹانگ میں اکڑاؤ", bg: AMB, fg: INK, size: 70, pos: "top" },
  { a: 28.2, b: 30.6, text: "🔬 مائیکرو سرجری", bg: RED, fg: "#fff", size: 64, pos: "bot" },
  { a: 30.8, b: 34.1, text: "✅ ایک سال بعد چال بہتر", bg: GRN, fg: INK, size: 64, pos: "top" },
  { a: 34.4, b: 38.6, text: "👩 36 سال کی عورت", bg: "#fff", fg: INK, size: 76, pos: "top" },
  { a: 36.9, b: 38.7, text: "😣 صرف کمر درد", bg: INK, fg: "#fff", size: 64, pos: "bot" },
  { a: 38.8, b: 41.8, text: "🩻 سی ٹی: اتفاقاً دو ریڑھیں!", bg: AMB, fg: INK, size: 64, pos: "top" },
  { a: 41.9, b: 48.5, text: "📲 شیئر کریں", bg: "#fff", fg: INK, size: 88, pos: "top" },
  { a: 44.2, b: 48.5, text: "کیا پہلے سنا تھا؟ 👇", bg: INK, fg: AMB, size: 60, pos: "bot" },
];
const ChipEl: React.FC<{ t: number; c: Chip }> = ({ t, c }) => (
  <div style={{ transform: `scale(${back((t - c.a) / 0.3)})`, background: c.bg, color: c.fg, border: `7px solid ${INK}`, borderRadius: 44, padding: "2px 44px 20px",
    fontFamily: URDU, fontSize: c.size, fontWeight: 800, direction: "rtl", lineHeight: 1.8, textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,.5)" }}>
    {c.text}
    {c.en && <div style={{ fontFamily: NUM, fontSize: 34, color: HL, lineHeight: 1.2, marginTop: -6, direction: "ltr" }}>{c.en}</div>}
  </div>
);
const Inner: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  const sc = SCENES.find((x) => t >= x.a && t < x.b) || SCENES[SCENES.length - 1];
  const u = clamp((t - sc.a) / (sc.b - sc.a));
  const s = lerp(sc.s, sc.s2, u), cx = lerp(sc.cx, sc.cx2, u), cy = lerp(sc.cy, sc.cy2, u);
  const flash = SCENES.slice(1).some((x) => t >= x.a && t < x.a + 0.12) ? 0.5 : 0;
  const pulse = 1 + 0.07 * Math.sin(t * 9);
  const chips = CHIPS.filter((c) => t >= c.a && t < c.b);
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
      <div style={{ position: "absolute", bottom: 36, left: 0, right: 0, textAlign: "center", color: "rgba(255,255,255,.7)", fontFamily: NUM, fontSize: 21 }}>
        Images: Children (Basel) 2022 · de Sousa et al., Radiol Bras 2018 (CC BY) · educational only
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};
export const SplitSpineShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  const z = 1 + 0.12 * clamp(t / 3);
  return (
    <AbsoluteFill style={{ background: "#050d1c" }}>
      <Sequence from={90}><Inner /></Sequence>
      {f < 90 && (
        <AbsoluteFill style={{ background: "#050d1c", overflow: "hidden" }}>
          <Img src={staticFile("lith/spine.jpg")} style={{ position: "absolute", width: 1320 * 0.82 * z, left: Math.max(1080 - 1320 * 0.82 * z, Math.min(0, 540 - 660 * 0.82 * z)), top: (1920 - 1383 * 0.82 * z) / 2 }} />
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.65) 100%)" }} />
          <div style={{ position: "absolute", top: 90, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div style={{ transform: `scale(${back(t / 0.3)})`, background: AMB, color: INK, border: `7px solid ${INK}`, borderRadius: 44, padding: "2px 44px 20px", fontFamily: URDU, fontSize: 84, fontWeight: 800, direction: "rtl", lineHeight: 1.8, boxShadow: "0 10px 30px rgba(0,0,0,.5)" }}>😳 یہ کیا ہے؟</div>
          </div>
          <div style={{ position: "absolute", bottom: 36, left: 0, right: 0, textAlign: "center", color: "rgba(255,255,255,.9)", fontFamily: NUM, fontSize: 24 }}>
            Unverified image · credit: Dr Basharat Pandit · not verified as a real case
          </div>
          <AbsoluteFill style={{ background: "#fff", opacity: f >= 86 ? 0.5 : 0 }} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
