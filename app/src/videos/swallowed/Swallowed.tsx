// "3 X-rays, 3 questions: what did they swallow?" Quiz reel.
// Earbud: Japhina et al., Cureus 2026, doi 10.7759/cureus.118560 (CC BY 4.0).
// Coins: Rossi et al., Cureus 2023, doi 10.7759/cureus.38795 (CC BY 4.0).
// Magnets: Aishat et al., Cureus 2024, doi 10.7759/cureus.64541 (CC BY 4.0).
// Board public/swallowed/board.jpg (1200x4700): earbud X-ray, earbud retrieval, coins (AP + lateral),
// magnets X-ray (big), magnets X-ray (full) + removed beads photo. Times = Whisper times of the first take, warped (WARP) to voice/take_or_final.wav (OpenRadio Ahmad).
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";

export const SW_FRAMES = 2138;
// The scene was timed to the first (Asad) take; WARP maps time in the final Ahmad take (new) back to it (old).
const W_OLD = [0.0, 1.5, 3.8, 5.94, 6.9, 8.58, 10.08, 12.58, 14.34, 15.96, 17.74, 20.78, 22.42, 25.04, 26.48, 28.4, 29.46, 31.72, 34.74, 35.48, 38.0, 40.46, 41.86, 44.3, 46.12, 47.54, 48.72, 50.72, 53.18, 54.18, 56.64, 58.82, 59.68, 61.75];
const W_NEW = [0.0, 1.58, 3.8, 6.5, 7.68, 9.22, 11.18, 13.86, 16.74, 19.14, 21.7, 25.18, 26.78, 29.54, 30.98, 33.22, 34.68, 37.1, 40.58, 41.56, 45.26, 47.58, 48.82, 50.88, 53.36, 54.86, 55.68, 57.82, 61.72, 63.14, 66.02, 68.06, 69.78, 71.25];
const warp = (n: number) => { let i = 0; while (i + 2 < W_NEW.length && n >= W_NEW[i + 1]) i++;
  const k = (n - W_NEW[i]) / (W_NEW[i + 1] - W_NEW[i]); return W_OLD[i] + k * (W_OLD[i + 1] - W_OLD[i]); };
const IW = 1200, IH = 4700;
const URDU = "'Noto Nastaliq Urdu', 'Noto Naskh Arabic', serif";
const NUM = "'Noto Sans', 'DejaVu Sans', sans-serif";
const INK = "#1a0d10", HL = "#ff8f9c", AMB = "#ffb53a", RED = "#ff3b54", GRN = "#2fbf8f", WHITE = "#ffffff";
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (x: number) => { const t = clamp(x); return t * t * t * (t * (t * 6 - 15) + 10); };
const back = (x: number) => { const t = clamp(x), c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const END = 61.75;
type Cam = { t: number; x: number; y: number; z: number };
const CAMS: Cam[] = [
  { t: 0, x: 600, y: 640, z: 2.7 },         // hook: full abdomen X-ray (looks like a body X-ray, spoils nothing)
  { t: 5.94, x: 580, y: 600, z: 3.6 },      // Q1 earbud X-ray
  { t: 13.98, x: 570, y: 400, z: 6.5 },     // the beep: zoom on stomach
  { t: 17.74, x: 860, y: 1720, z: 3.6 },    // colonoscopy retrieval photo
  { t: 20.78, x: 350, y: 2458, z: 3.8 },    // Q2 coin AP
  { t: 26.48, x: 580, y: 2590, z: 6.0 },    // double ring inset
  { t: 31.72, x: 990, y: 2520, z: 4.6 },    // lateral: two coins
  { t: 34.74, x: 350, y: 2470, z: 4.4 },    // warning
  { t: 40.46, x: 295, y: 4285, z: 5.0 },    // Q3 toddler X-ray
  { t: 46.12, x: 705, y: 3590, z: 4.0 },    // the chain
  { t: 54.18, x: 885, y: 4170, z: 5.2 },    // removed beads photo
  { t: 56.64, x: 600, y: 2350, z: 1.0 },    // whole board: score yourself
];
const MOVE = 0.7;
const camAt = (t: number) => {
  let i = 0; while (i + 1 < CAMS.length && t >= CAMS[i + 1].t) i++;
  const c = CAMS[i], p = CAMS[Math.max(0, i - 1)];
  const k = i === 0 ? 1 : ss((t - c.t) / MOVE);
  const lerp = (a: number, b: number) => a + (b - a) * k;
  const z = Math.exp(lerp(Math.log(p.z), Math.log(c.z)));
  const creep = i === 0 ? 1 + 0.03 * t : 1 + 0.012 * Math.max(0, t - c.t - MOVE);
  return { x: lerp(p.x, c.x), y: lerp(p.y, c.y), z: z * creep };
};

type Box = [number, number, number, number];
type Item = { t: number; t1: number; boxes: Box[]; title: string; sub: string };
const ITEMS: Item[] = [
  { t: 0.5, t1: 5.9, boxes: [[580, 3480, 830, 3700]], title: "یہ کیا ہے؟ 🤔", sub: "Guess! Answer at the end" },
  { t: 15.96, t1: 17.7, boxes: [[490, 320, 650, 450]], title: "وائرلیس ایئربڈ! 🎧", sub: "Wireless earbud in the stomach" },
  { t: 17.9, t1: 20.7, boxes: [[790, 1830, 935, 2080]], title: "کیمرے والی نالی سے نکالا", sub: "Removed by colonoscopy" },
  { t: 24.22, t1: 26.45, boxes: [[290, 2280, 410, 2380]], title: "سکہ… یا بیٹری؟", sub: "Coin or button battery?" },
  { t: 26.6, t1: 31.6, boxes: [[460, 2480, 700, 2700]], title: "کنارے پر دوہری لکیر", sub: "'Double ring' = battery sign?" },
  { t: 31.72, t1: 34.7, boxes: [[915, 2385, 985, 2485], [1040, 2450, 1180, 2700]], title: "دو سکے، آپس میں چپکے!", sub: "Two stacked coins (side view)" },
  { t: 48.72, t1: 54.1, boxes: [[580, 3480, 830, 3700]], title: "62 مقناطیسی موتی! 🧲", sub: "62 magnetic beads · 2-year-old" },
  { t: 54.3, t1: 56.6, boxes: [[720, 3880, 1050, 4460]], title: "آپریشن: سارے موتی نکالے", sub: "All beads removed in surgery" },
];
const CAPS: { t: number; t1: number; text: string; col: string; y?: number; size?: number }[] = [
  { t: 0.0, t1: 5.9, text: "3 ایکسرے · 3 سوال", col: WHITE, y: 150, size: 66 },
  { t: 1.5, t1: 5.9, text: "انہوں نے کیا نگلا؟ 🤔", col: RED, y: 340, size: 76 },
  { t: 3.8, t1: 5.9, text: "آخری والا حیران کر دے گا 😳", col: HL, y: 540, size: 58 },
  { t: 6.9, t1: 13.9, text: "33 سال کا آدمی 🧔", col: WHITE, y: 170, size: 62 },
  { t: 9.16, t1: 13.9, text: "😴 گانے سنتے سنتے سو گیا", col: HL, y: 360, size: 58 },
  { t: 10.96, t1: 13.9, text: "صبح: ایک ایئربڈ غائب!", col: AMB, y: 550, size: 58 },
  { t: 13.98, t1: 15.9, text: "📱 Find My Earbuds…", col: WHITE, y: 170, size: 60 },
  { t: 14.66, t1: 15.9, text: "🔊 آواز پیٹ سے آئی!", col: RED, y: 360, size: 72 },
  { t: 22.42, t1: 26.4, text: "4 سال کی بچی 👧", col: WHITE, y: 170, size: 62 },
  { t: 25.04, t1: 26.4, text: "🪙 سکہ یا 🔋 بیٹری؟", col: AMB, y: 360, size: 70 },
  { t: 28.94, t1: 31.6, text: "ڈاکٹرز: بیٹری! 🔋", col: RED, y: 170 },
  { t: 29.46, t1: 31.6, text: "🚑 فوراً بڑا ہسپتال", col: WHITE, y: 360, size: 60 },
  { t: 34.74, t1: 38.0, text: "⚠️ بیٹری = 2 گھنٹے میں نالی جل سکتی ہے", col: RED, y: 170, size: 50 },
  { t: 38.0, t1: 40.4, text: "📲 ہر ماں باپ کو بھیجیں", col: AMB, y: 170, size: 66 },
  { t: 41.86, t1: 46.1, text: "2 سال کی بچی 👶", col: WHITE, y: 170, size: 62 },
  { t: 43.36, t1: 46.1, text: "🤮 بار بار الٹیاں", col: HL, y: 360, size: 60 },
  { t: 44.6, t1: 46.1, text: "ڈاکٹر: فلو ہے… گھر جاؤ 🤒", col: AMB, y: 550, size: 56 },
  { t: 47.54, t1: 48.7, text: "یہ ہار نہیں…", col: WHITE, y: 170, size: 70 },
  { t: 50.72, t1: 54.1, text: "🧲 آنتوں کے آر پار کھنچاؤ", col: HL, y: 170, size: 60 },
  { t: 53.18, t1: 54.1, text: "آنت بند! ⛔", col: RED, y: 360 },
  { t: 56.64, t1: END, text: "آپ نے کتنے صحیح بتائے؟", col: WHITE, y: 300, size: 64 },
  { t: 58.0, t1: END, text: "ایک، دو یا تین؟ 👇", col: AMB, y: 520, size: 70 },
];
const BREAKS: { t: number; age: string; what: string }[] = [];
const ROUNDS = [5.94, 20.78, 40.46];

const Chip: React.FC<{ text: string; bg: string; fg?: string; size?: number; s?: number; o?: number; rot?: number }> = ({ text, bg, fg = "#fff", size = 62, s = 1, o = 1, rot = 0 }) => (
  <div style={{ background: bg, color: fg, border: `7px solid ${INK}`, borderRadius: 48, padding: "2px 44px 20px", fontFamily: URDU, fontSize: size, fontWeight: 800,
    direction: "rtl", lineHeight: 1.9, whiteSpace: "nowrap", transform: `rotate(${rot}deg) scale(${s})`, opacity: o, boxShadow: "0 10px 0 rgba(0,0,0,.35)", unicodeBidi: "plaintext" }}>{text}</div>
);
const fgFor = (c: string) => (c === WHITE || c === AMB || c === HL ? INK : "#fff");

export const SwShort: React.FC = () => {
  const f = useCurrentFrame(), t = warp(f / 30);
  const c = camAt(t);
  const s = (1920 / IH) * c.z, L = 540 - c.x * s, T = 960 - c.y * s;
  const toS = (x: number, y: number) => [L + x * s, T + y * s];
  let cur = -1; for (let i = 0; i < ITEMS.length; i++) if (t >= ITEMS[i].t - 0.1 && t < ITEMS[i].t1) cur = i;
  const closing = t >= 56.64;
  const active = closing ? [ITEMS[1], ITEMS[5], ITEMS[6]].map((it) => ({ ...it, t: 56.7, t1: 999 })) : ITEMS.filter((it) => t >= it.t - 0.1 && t < it.t1 + 0.2);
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
      <Img src={staticFile("swallowed/board.jpg")} style={imgStyle({ filter: `brightness(${dim})` })} />
      {maskAll > 0 && (
        <Img src={staticFile("swallowed/mask.png")} style={imgStyle({ opacity: maskAll, clipPath: hook ? `inset(0 0 ${100 - scan * 100}% 0)` : undefined,
          filter: `drop-shadow(0 0 ${6 * c.z}px ${HL})` })} />
      )}
      {active.map((it, k) => it.boxes.map((b, j) => {
        const a = ss((t - it.t + 0.1) / 0.35) * (1 - ss((t - it.t1) / 0.2));
        const pct = (v: number, n: number) => (v / n) * 100;
        return (
          <Img key={`${k}-${j}`} src={staticFile("swallowed/mask.png")} style={imgStyle({ opacity: a * pulse,
            clipPath: `inset(${pct(b[1], IH)}% ${100 - pct(b[2], IW)}% ${100 - pct(b[3], IH)}% ${pct(b[0], IW)}%)`, filter: `drop-shadow(0 0 ${4 + 3 * c.z}px ${HL})` })} />
        );
      }))}
      {t < 6.4 && (() => { const [x0, y0] = toS(-300, 1212), [x1, y1] = toS(1500, 4700); return <div style={{ position: "absolute", left: x0, top: y0, width: x1 - x0, height: y1 - y0, background: "#000" }} />; })()}
      {t < 54.0 && (() => { const [x0, y0] = toS(605, 3866), [x1, y1] = toS(1200, 4700); return <div style={{ position: "absolute", left: x0, top: y0, width: x1 - x0, height: y1 - y0, background: "#000" }} />; })()}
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
      {/* minimap */}
      {t >= 5.94 && !closing && (
        <div style={{ position: "absolute", left: 30, top: 60, width: 150, height: (150 * IH) / IW, border: `5px solid ${HL}`, borderRadius: 14, overflow: "hidden", background: "#000",
          opacity: 1 }}>
          <Img src={staticFile("swallowed/board.jpg")} style={{ width: 150, height: (150 * IH) / IW, filter: "brightness(.8)" }} />
          {(() => { const k = 150 / IW, vh = IH / c.z, vw = (vh * 1080) / 1920;
            return <div style={{ position: "absolute", left: (c.x - vw / 2) * k, top: (c.y - vh / 2) * k, width: vw * k, height: vh * k, border: `4px solid ${RED}`, borderRadius: 4 }} />; })()}
        </div>
      )}
      {/* round badge */}
      {t >= 5.94 && t < 56.64 && (() => { const r = ROUNDS.filter((q) => t >= q).length, t0 = ROUNDS[r - 1];
        return <div style={{ position: "absolute", right: 34, top: 66, transform: `scale(${back((t - t0) / 0.35)})`, background: INK, color: AMB, border: `5px solid ${AMB}`, borderRadius: 30, padding: "0 28px 10px", fontFamily: URDU, fontWeight: 900, fontSize: 46, direction: "rtl", lineHeight: 1.8 }}>سوال {r}/3</div>; })()}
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
      {t >= 59.68 && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 230, display: "flex", justifyContent: "center", gap: 30 }}>
          <div style={{ transform: `scale(${back((t - 59.68) / 0.3)})`, background: INK, color: AMB, border: `7px solid ${AMB}`, borderRadius: 40, padding: "8px 40px", fontFamily: NUM, fontWeight: 900, fontSize: 60 }}>Comment 👇</div>
          {t >= 60.6 && <div style={{ transform: `scale(${back((t - 60.6) / 0.3)})`, background: RED, color: "#fff", border: `7px solid ${INK}`, borderRadius: 40, padding: "8px 40px", fontFamily: NUM, fontWeight: 900, fontSize: 60 }}>Follow +</div>}
        </div>
      )}
      {/* progress bar + credit */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 14, background: "rgba(255,255,255,.15)" }}>
        <div style={{ width: 1080 * clamp(t / END), height: 14, background: `linear-gradient(90deg, ${HL}, ${AMB})` }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, textAlign: "center", fontFamily: NUM, fontSize: 24, color: "rgba(255,255,255,.6)", lineHeight: 1.35 }}>
        Images: Japhina 2026, Rossi 2023, Aishat 2024 · Cureus (CC BY 4.0) · educational only
      </div>
      {(() => { const k = CAMS.find((q) => q.t > 0 && t >= q.t && t < q.t + 0.12); return k ? <AbsoluteFill style={{ background: "#fff", opacity: 0.25 * (1 - (t - k.t) / 0.12) }} /> : null; })()}
    </AbsoluteFill>
  );
};
