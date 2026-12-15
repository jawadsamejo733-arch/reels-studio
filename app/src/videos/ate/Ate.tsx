// "5 X-rays: what did they swallow?" Funny quiz reel (fork, phone, spoon, toothbrush, glass bottle).
// Fork: Cureus 2025;17(4):e83138 doi 10.7759/cureus.83138 (CC BY 4.0).
// Phone: Cureus 2022;14(12):e33053 doi 10.7759/cureus.33053 (CC BY 4.0).
// Spoon: Deeba, Purkayastha, Jeyarajah, Darzi. Cases J 2009;2:7532 doi 10.4076/1757-1626-2-7532 (CC BY).
// Toothbrush: Cureus 2024;16(6):e62955 doi 10.7759/cureus.62955 (CC BY 4.0).
// Bottle: Klein et al. Int J Surg Case Rep 2020;72:41-4 doi 10.1016/j.ijscr.2020.05.060 (CC BY).
// Board public/ate/board.jpg (1200x7477). Times = Whisper times of projects/ate/voice/take_final.wav (OpenRadio Ahmad).
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";

export const ATE_FRAMES = 2182;
const IW = 1200, IH = 7477;
const URDU = "'Noto Nastaliq Urdu', 'Noto Naskh Arabic', serif";
const NUM = "'Noto Sans', 'DejaVu Sans', sans-serif";
const INK = "#1a0d10", HL = "#ff8f9c", AMB = "#ffb53a", RED = "#ff3b54", WHITE = "#ffffff";
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (x: number) => { const t = clamp(x); return t * t * t * (t * (t * 6 - 15) + 10); };
const back = (x: number) => { const t = clamp(x), c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const END = 72.7;
type Cam = { t: number; x: number; y: number; z: number };
const CAMS: Cam[] = [
  { t: 0, x: 640, y: 520, z: 5.0 },          // hook: full chest X-ray with the fork
  { t: 7.98, x: 660, y: 640, z: 6.0 },       // Q1
  { t: 11.8, x: 665, y: 660, z: 7.6 },       // reveal: fork
  { t: 15.26, x: 640, y: 540, z: 5.4 },      // the mother
  { t: 20.98, x: 600, y: 1668, z: 5.2 },     // Q2 phone X-ray
  { t: 23.74, x: 840, y: 2130, z: 8.6 },     // zoom: phone
  { t: 25.28, x: 295, y: 2752, z: 9.5 },     // phone in plastic bag (photo)
  { t: 30.14, x: 600, y: 4020, z: 5.7 },     // Q3 spoon X-ray
  { t: 31.46, x: 250, y: 3980, z: 8.0 },     // zoom: spoon
  { t: 34.48, x: 905, y: 2516, z: 7.1 },     // spoon photo
  { t: 38.76, x: 350, y: 5420, z: 5.1 },     // Q4 toothbrush X-ray (invisible)
  { t: 41.26, x: 350, y: 5300, z: 6.2 },     // look closely
  { t: 43.5, x: 905, y: 3020, z: 7.1 },      // toothbrush photo (19 cm)
  { t: 47.76, x: 350, y: 5420, z: 5.1 },     // plastic hardly shows
  { t: 50.9, x: 640, y: 560, z: 4.2 },       // share line over the fork
  { t: 54.9, x: 600, y: 6825, z: 5.7 },      // Q5 CT
  { t: 57.0, x: 650, y: 7110, z: 9.5 },      // zoom: glass shards
  { t: 63.08, x: 600, y: 6825, z: 5.2 },     // warning
  { t: 69.66, x: 600, y: 3738, z: 1.0 },     // whole board: score yourself
];
const MOVE = 0.7;
const camAt = (t: number) => {
  let i = 0; while (i + 1 < CAMS.length && t >= CAMS[i + 1].t) i++;
  const c = CAMS[i], p = CAMS[Math.max(0, i - 1)];
  const k = i === 0 ? 1 : ss((t - c.t) / MOVE);
  const lerp = (a: number, b: number) => a + (b - a) * k;
  const z = Math.exp(lerp(Math.log(p.z), Math.log(c.z)));
  const creep = i === 0 ? 1 + 0.02 * t : 1 + 0.012 * Math.max(0, t - c.t - MOVE);
  return { x: lerp(p.x, c.x), y: lerp(p.y, c.y), z: z * creep };
};

type Box = [number, number, number, number];
type Item = { t: number; t1: number; boxes: Box[]; title: string; sub: string };
const FORK: Box = [550, 350, 780, 960], PHONE: Box = [770, 1960, 910, 2300], SPOON: Box = [160, 3700, 340, 4260], GLASS: Box = [550, 6990, 735, 7230];
const ITEMS: Item[] = [
  { t: 0.5, t1: 7.9, boxes: [FORK], title: "یہ کیا ہے؟ 🤔", sub: "Guess! 5 X-rays, 5 objects" },
  { t: 11.8, t1: 15.2, boxes: [FORK], title: "کھانے والا کانٹا! 🍴", sub: "A whole table fork" },
  { t: 19.54, t1: 20.9, boxes: [FORK], title: "پیٹ کھول کر نکالا", sub: "Removed by open surgery" },
  { t: 23.74, t1: 25.2, boxes: [PHONE], title: "پورا موبائل فون! 📱", sub: "A mobile phone in the stomach" },
  { t: 26.96, t1: 30.1, boxes: [], title: "کیمرے والی نالی سے نکالا", sub: "Removed by endoscopy" },
  { t: 31.46, t1: 34.4, boxes: [SPOON], title: "چمچ! 🥄", sub: "A teaspoon" },
  { t: 34.48, t1: 38.7, boxes: [], title: "10 سال پیٹ میں! ⏳", sub: "Inside for 10 years" },
  { t: 43.5, t1: 47.7, boxes: [], title: "19 سینٹی میٹر کا ٹوتھ برش! 🪥", sub: "A 19 cm toothbrush" },
  { t: 47.76, t1: 50.8, boxes: [], title: "پلاسٹک ایکسرے میں چھپ جاتا ہے", sub: "Plastic hardly shows on X-ray" },
  { t: 57.98, t1: 63.0, boxes: [GLASS], title: "شیشے کی بوتل! 🍾", sub: "A glass bottle, broken inside" },
];
const CAPS: { t: number; t1: number; text: string; col: string; y?: number; size?: number }[] = [
  { t: 0.0, t1: 7.9, text: "5 ایکسرے · 5 چیزیں", col: WHITE, y: 150, size: 66 },
  { t: 1.24, t1: 7.9, text: "لوگوں نے کیا نگل لیا؟ 🤔", col: RED, y: 340, size: 72 },
  { t: 5.72, t1: 7.9, text: "آخری والی… سوچ بھی نہیں سکتے 😳", col: HL, y: 540, size: 50 },
  { t: 9.34, t1: 11.7, text: "سینے سے پیٹ تک… لمبی سی چیز", col: WHITE, y: 170, size: 54 },
  { t: 14.04, t1: 19.5, text: "22 سال کی ماں 👩", col: WHITE, y: 170, size: 62 },
  { t: 15.8, t1: 19.5, text: "بچوں کے ساتھ کھیلتے ہوئے 🧒", col: HL, y: 360, size: 54 },
  { t: 21.74, t1: 23.7, text: "⛓️ جیل کا قیدی", col: WHITE, y: 170, size: 64 },
  { t: 25.28, t1: 26.9, text: "پلاسٹک کی تھیلی میں لپیٹ کر! 🛍️", col: AMB, y: 170, size: 54 },
  { t: 33.06, t1: 34.4, text: "⏳ 10 سال!", col: RED, y: 170, size: 84 },
  { t: 34.88, t1: 38.7, text: "ایک وکیل 👨‍⚖️", col: WHITE, y: 170, size: 64 },
  { t: 37.28, t1: 38.7, text: "10 سال بعد پیٹ میں درد", col: HL, y: 360, size: 56 },
  { t: 39.92, t1: 43.4, text: "غور سے دیکھیں… کچھ نظر آیا؟ 👀", col: AMB, y: 170, size: 54 },
  { t: 46.08, t1: 47.7, text: "👅 زبان صاف کرتے ہوئے پھسل گیا", col: HL, y: 170, size: 52 },
  { t: 50.9, t1: 54.8, text: "📲 اس دوست کو بھیجیں", col: AMB, y: 170, size: 66 },
  { t: 52.42, t1: 54.8, text: "جو غلطی سے کچھ بھی کھا جاتا ہے 😂", col: WHITE, y: 360, size: 52 },
  { t: 55.88, t1: 57.9, text: "یہ منہ سے نہیں گئی… 😳", col: WHITE, y: 170, size: 62 },
  { t: 58.42, t1: 63.0, text: "پیچھے کے راستے پھنس گئی", col: HL, y: 170, size: 58 },
  { t: 60.58, t1: 63.0, text: "اندر ہی ٹوٹ گئی! 💥", col: RED, y: 360, size: 66 },
  { t: 63.08, t1: 69.6, text: "⚠️ خود نکالنے کی کوشش نہ کریں", col: RED, y: 170, size: 52 },
  { t: 68.04, t1: 69.6, text: "🚑 فوراً ہسپتال جائیں", col: WHITE, y: 360, size: 62 },
  { t: 69.66, t1: END, text: "آپ نے کتنی صحیح بتائیں؟", col: WHITE, y: 300, size: 64 },
  { t: 70.5, t1: END, text: "5 میں سے کتنی؟ 👇", col: AMB, y: 520, size: 70 },
];
const BREAKS: { t: number; age: string; what: string }[] = [];
const ROUNDS = [7.98, 20.98, 30.14, 38.76, 54.9];
// panels hidden until their round (no spoilers), photos until their reveal
const COVERS: { r: Box; until: number }[] = [
  { r: [0, 990, 1200, 2345], until: 20.9 }, { r: [0, 2350, 590, 3150], until: 25.2 }, { r: [600, 2350, 1200, 2680], until: 34.4 },
  { r: [600, 2685, 1200, 3355], until: 43.4 }, { r: [0, 3360, 1200, 4680], until: 30.0 }, { r: [0, 4685, 1200, 6165], until: 38.6 },
  { r: [0, 6168, 1200, 7477], until: 54.8 },
];

const Chip: React.FC<{ text: string; bg: string; fg?: string; size?: number; s?: number; o?: number; rot?: number }> = ({ text, bg, fg = "#fff", size = 62, s = 1, o = 1, rot = 0 }) => (
  <div style={{ background: bg, color: fg, border: `7px solid ${INK}`, borderRadius: 48, padding: "2px 44px 20px", fontFamily: URDU, fontSize: size, fontWeight: 800,
    direction: "rtl", lineHeight: 1.9, whiteSpace: "nowrap", transform: `rotate(${rot}deg) scale(${s})`, opacity: o, boxShadow: "0 10px 0 rgba(0,0,0,.35)", unicodeBidi: "plaintext" }}>{text}</div>
);
const fgFor = (c: string) => (c === WHITE || c === AMB || c === HL ? INK : "#fff");

export const AteShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  const c = camAt(t);
  const s = (1920 / IH) * c.z, L = 540 - c.x * s, T = 960 - c.y * s;
  const toS = (x: number, y: number) => [L + x * s, T + y * s];
  let cur = -1; for (let i = 0; i < ITEMS.length; i++) if (t >= ITEMS[i].t - 0.1 && t < ITEMS[i].t1) cur = i;
  const closing = t >= 69.66;
  const active = closing ? [ITEMS[1], ITEMS[3], ITEMS[5], ITEMS[9]].map((it) => ({ ...it, t: 69.7, t1: 999 })) : ITEMS.filter((it) => t >= it.t - 0.1 && t < it.t1 + 0.2);
  const scan = 1;
  const hook = false;
  const explain = false;
  const chain = false;
  const ghost = 1; const maskAll = hook ? 1 : 0;
  const dim = closing ? 0.6 : 0.88;
  const imgStyle = (extra: React.CSSProperties = {}): React.CSSProperties => ({ position: "absolute", left: L, top: T, width: IW * s, height: IH * s, ...extra });
  const pulse = 0.75 + 0.25 * Math.sin(t * 6);
  const nBreaks = BREAKS.filter((b) => t >= b.t).length;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Img src={staticFile("ate/board.jpg")} style={imgStyle({ filter: `brightness(${dim})` })} />
      {maskAll > 0 && (
        <Img src={staticFile("ate/mask.png")} style={imgStyle({ opacity: maskAll, clipPath: hook ? `inset(0 0 ${100 - scan * 100}% 0)` : undefined,
          filter: `drop-shadow(0 0 ${6 * c.z}px ${HL})` })} />
      )}
      {active.map((it, k) => it.boxes.map((b, j) => {
        const a = ss((t - it.t + 0.1) / 0.35) * (1 - ss((t - it.t1) / 0.2));
        const pct = (v: number, n: number) => (v / n) * 100;
        return (
          <Img key={`${k}-${j}`} src={staticFile("ate/mask.png")} style={imgStyle({ opacity: a * pulse,
            clipPath: `inset(${pct(b[1], IH)}% ${100 - pct(b[2], IW)}% ${100 - pct(b[3], IH)}% ${pct(b[0], IW)}%)`, filter: `drop-shadow(0 0 ${4 + 3 * c.z}px ${HL})` })} />
        );
      }))}
      {COVERS.filter((c) => t < c.until).map((c, i) => { const [x0, y0] = toS(c.r[0], c.r[1]), [x1, y1] = toS(c.r[2], c.r[3]);
        return <div key={`cv${i}`} style={{ position: "absolute", left: x0, top: y0, width: x1 - x0, height: y1 - y0, background: "#000" }} />; })}
      {false && (() => { const [x0, y0] = toS(0, 0), [x1, y1] = toS(1, 1);
        return <div style={{ position: "absolute", left: x0, top: y0, width: x1 - x0, height: y1 - y0, borderRadius: 40, background: "rgba(0,0,0,.55)", opacity: (1 - ghost) * ss(t / 1.5), filter: "blur(18px)" }} />; })()}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {active.map((it, k) => it.boxes.map((b, j) => {
          const [x0, y0] = toS(b[0], b[1]), [x1, y1] = toS(b[2], b[3]);
          const a = back((t - it.t + 0.1) / 0.35) * (1 - ss((t - it.t1) / 0.2)), pad = 14;
          return <rect key={`${k}-${j}`} x={x0 - pad} y={y0 - pad} width={x1 - x0 + 2 * pad} height={y1 - y0 + 2 * pad} rx={22} fill="none" stroke={AMB}
            strokeWidth={7} strokeDasharray="26 16" strokeDashoffset={-f * 2} opacity={clamp(a)} />;
        }))}
        {hook && <line x1={0} x2={1080} y1={T + scan * IH * s} y2={T + scan * IH * s} stroke={HL} strokeWidth={6} opacity={0.9 * (1 - ss((t - 6.8) / 0.4))} />}
      </svg>
      {/* round badge */}
      {t >= 7.98 && t < 63.08 && (() => { const r = ROUNDS.filter((q) => t >= q).length, t0 = ROUNDS[r - 1];
        return <div style={{ position: "absolute", right: 34, top: 66, transform: `scale(${back((t - t0) / 0.35)})`, background: INK, color: AMB, border: `5px solid ${AMB}`, borderRadius: 30, padding: "0 28px 10px", fontFamily: URDU, fontWeight: 900, fontSize: 46, direction: "rtl", lineHeight: 1.8 }}>سوال {r}/5</div>; })()}
      {/* label card */}
      {cur >= 0 && (() => {
        const it = ITEMS[cur], a = back((t - it.t + 0.1) / 0.4);
        return (
          <div style={{ position: "absolute", left: 60, right: 60, bottom: 150, display: "flex", justifyContent: "center", transform: `translateY(${(1 - clamp(a)) * 80}px) scale(${0.7 + 0.3 * a})`, opacity: clamp(a * 2) }}>
            <div style={{ background: "rgba(26,13,16,.92)", border: `6px solid ${HL}`, borderRadius: 40, padding: "4px 46px 22px", textAlign: "center" }}>
              <div style={{ fontFamily: URDU, fontSize: 76, color: "#fff", direction: "rtl", lineHeight: 1.85 }}>{it.title}</div>
              <div style={{ fontFamily: NUM, fontSize: 40, color: HL, fontWeight: 800 }}>{it.sub}</div>
            </div>
          </div>
        );
      })()}
      {/* story chain */}
      {chain && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
          <div style={{ transform: `scale(${0.9 + 0.1 * back((t - BREAKS[Math.max(0, nBreaks - 1)].t) / 0.25)})`, background: RED, color: "#fff", border: `7px solid ${INK}`, borderRadius: 40,
            padding: "6px 40px", fontFamily: URDU, fontWeight: 900, fontSize: 64, direction: "rtl" }}>🦴 کہانی</div>
          {BREAKS.slice(0, nBreaks).map((b, i) => (
            <div key={i} style={{ opacity: clamp((t - b.t) / 0.2), transform: `translateX(${(1 - back((t - b.t) / 0.3)) * 200}px)`, display: "flex", gap: 18, direction: "rtl",
              background: "rgba(26,13,16,.88)", border: `5px solid ${i === nBreaks - 1 ? HL : "rgba(255,143,156,.45)"}`, borderRadius: 30, padding: "0 34px 12px", fontFamily: URDU, fontSize: 52, lineHeight: 1.8, color: "#fff" }}>
              <span style={{ color: AMB }}>{b.age}</span><span>—</span><span>{b.what}</span>
            </div>
          ))}
        </div>
      )}
      {CAPS.map((k, i) => t >= k.t && t < k.t1 && (
        <div key={i} style={{ position: "absolute", left: 0, right: 0, top: k.y ?? 170, display: "flex", justifyContent: "center", opacity: clamp((k.t1 - t) / 0.25) }}>
          <Chip text={k.text} bg={k.col} fg={fgFor(k.col)} size={k.size ?? 70} s={back((t - k.t) / 0.3)} rot={k.y ? 0 : -2} />
        </div>
      ))}
      {t >= 71.1 && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 230, display: "flex", justifyContent: "center", gap: 30 }}>
          <div style={{ transform: `scale(${back((t - 71.1) / 0.3)})`, background: INK, color: AMB, border: `7px solid ${AMB}`, borderRadius: 40, padding: "8px 40px", fontFamily: NUM, fontWeight: 900, fontSize: 60 }}>Comment 👇</div>
          {t >= 71.9 && <div style={{ transform: `scale(${back((t - 71.9) / 0.3)})`, background: RED, color: "#fff", border: `7px solid ${INK}`, borderRadius: 40, padding: "8px 40px", fontFamily: NUM, fontWeight: 900, fontSize: 60 }}>Follow +</div>}
        </div>
      )}
      {/* progress bar + credit */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 14, background: "rgba(255,255,255,.15)" }}>
        <div style={{ width: 1080 * clamp(t / END), height: 14, background: `linear-gradient(90deg, ${HL}, ${AMB})` }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, textAlign: "center", fontFamily: NUM, fontSize: 24, color: "rgba(255,255,255,.6)", lineHeight: 1.35 }}>
        X-rays: Cureus 2022–2025, Cases J 2009, IJSCR 2020 (CC BY) · educational only
      </div>
      {(() => { const k = CAMS.find((q) => q.t > 0 && t >= q.t && t < q.t + 0.12); return k ? <AbsoluteFill style={{ background: "#fff", opacity: 0.25 * (1 - (t - k.t) / 0.12) }} /> : null; })()}
    </AbsoluteFill>
  );
};
