// "Stone Man": fibrodysplasia ossificans progressiva in a 10-year-old (Tiwari et al., Cureus 2018, CC BY 3.0).
// Board public/fop/board.jpg (1326x3335): neck X-ray + back photo, chest with arms, pelvis + knees, feet X-ray + photo.
// Times = voice seconds (OpenRadio take B, atempo 1.18, Whisper / 1.18).
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";

export const FOP_FRAMES = 3215;
const IW = 1326, IH = 3335;
const URDU = "'Noto Nastaliq Urdu', 'Noto Naskh Arabic', serif";
const NUM = "'Noto Sans', 'DejaVu Sans', sans-serif";
const INK = "#1a0d10", HL = "#ff8f9c", AMB = "#ffb53a", RED = "#ff3b54", GRN = "#2fbf8f", WHITE = "#ffffff";
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (x: number) => { const t = clamp(x); return t * t * t * (t * (t * 6 - 15) + 10); };
const back = (x: number) => { const t = clamp(x), c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const END = 107.15;
type Cam = { t: number; x: number; y: number; z: number };
const WHOLE = { x: 663, y: 1668, z: 1.0 };
const CAMS: Cam[] = [
  { t: 0, x: 1053, y: 520, z: 2.3 },        // back photo, lumps
  { t: 4.25, ...WHOLE },                    // second skeleton scan
  { t: 12.7, x: 900, y: 3120, z: 2.9 },     // toes photo at birth
  { t: 19.95, x: 663, y: 1500, z: 1.35 },   // story chain
  { t: 35.85, x: 590, y: 470, z: 2.9 },     // neck
  { t: 41.75, x: 663, y: 1480, z: 1.55 },   // chest + arms
  { t: 46.45, x: 663, y: 1760, z: 1.45 },   // elbows
  { t: 53.45, x: 345, y: 2530, z: 2.7 },    // hips
  { t: 59.65, x: 935, y: 2450, z: 2.7 },    // knees
  { t: 62.0, x: 230, y: 3075, z: 3.3 },     // feet X-ray
  { t: 66.1, ...WHOLE },                    // the name
  { t: 80.15, x: 1053, y: 470, z: 1.9 },    // triggers: back photo
  { t: 89.55, ...WHOLE },                   // drug + lesson
];
const MOVE = 0.8;
const camAt = (t: number) => {
  let i = 0; while (i + 1 < CAMS.length && t >= CAMS[i + 1].t) i++;
  const c = CAMS[i], p = CAMS[Math.max(0, i - 1)];
  const k = i === 0 ? 1 : ss((t - c.t) / MOVE);
  const lerp = (a: number, b: number) => a + (b - a) * k;
  const z = Math.exp(lerp(Math.log(p.z), Math.log(c.z)));
  const creep = i === 0 ? 1 + 0.05 * t : 1 + 0.012 * Math.max(0, t - c.t - MOVE);
  return { x: lerp(p.x, c.x), y: lerp(p.y, c.y), z: z * creep };
};

type Box = [number, number, number, number];
type Item = { t: number; t1: number; boxes: Box[]; title: string; sub: string };
const ITEMS: Item[] = [
  { t: 1.4, t1: 4.2, boxes: [[900, 560, 1000, 680], [990, 680, 1110, 800]], title: "یہ گانٹھیں… ہڈیاں ہیں!", sub: "Bony hard lumps on the back" },
  { t: 16.7, t1: 19.9, boxes: [[690, 3060, 820, 3200], [950, 3080, 1080, 3240]], title: "پیدائش: چھوٹے ٹیڑھے انگوٹھے", sub: "Short, bent great toes from birth" },
  { t: 36.6, t1: 41.7, boxes: [[520, 360, 660, 600]], title: "گردن کے پٹھوں میں ہڈی", sub: "Heterotopic bone · left side of neck" },
  { t: 43.1, t1: 44.85, boxes: [[150, 1250, 430, 1560], [1030, 1320, 1160, 1640]], title: "بازوؤں کے گرد ہڈی", sub: "Extra bone around both humeri" },
  { t: 44.9, t1: 46.45, boxes: [[330, 1400, 980, 1560]], title: "سینے تک ہڈی کے پُل", sub: "Through the armpits to the chest wall" },
  { t: 46.5, t1: 53.4, boxes: [[40, 1930, 230, 2120], [1100, 1930, 1300, 2120]], title: "کہنیاں 90° پر جام", sub: "Elbows fixed at 90°" },
  { t: 54.7, t1: 59.6, boxes: [[70, 2470, 260, 2680], [470, 2470, 650, 2680], [0, 2390, 140, 2560]], title: "کولہوں پر ہڈی کے پُل", sub: "Bony bridges across both hips" },
  { t: 60.3, t1: 61.95, boxes: [[740, 2240, 850, 2380], [860, 2520, 960, 2650], [1040, 2500, 1130, 2640]], title: "گھٹنوں کے پاس نئی ہڈی", sub: "Bony outgrowths at the knees" },
  { t: 63.6, t1: 66.05, boxes: [[140, 2855, 225, 3000], [240, 2860, 320, 3000]], title: "اصل سُراغ: انگوٹھا", sub: "Great toe · only one bone" },
];
const CAPS: { t: number; t1: number; text: string; col: string; y?: number; size?: number }[] = [
  { t: 4.3, t1: 7.2, text: "جسم میں… دوسرا ڈھانچہ! 💀", col: RED, y: 170 },
  { t: 7.27, t1: 12.6, text: "پچھلی ویڈیو: شیشے کی ہڈیاں 🥛", col: WHITE, y: 380, size: 58 },
  { t: 9.85, t1: 12.6, text: "آج: پتھر بنتا جسم 🪨", col: HL, y: 600 },
  { t: 33.0, t1: 35.8, text: "آج: 10 سال کا بچہ", col: AMB },
  { t: 49.7, t1: 53.4, text: "🍽️ خود کھانا ❌", col: WHITE, y: 330, size: 58 },
  { t: 51.9, t1: 53.4, text: "👕 کپڑے بدلنا ❌", col: WHITE, y: 520, size: 58 },
  { t: 56.1, t1: 59.6, text: "🪑 کرسی ❌  آلتی پالتی ❌", col: WHITE, y: 330, size: 58 },
  { t: 67.47, t1: 80.1, text: "Fibrodysplasia Ossificans Progressiva", col: HL, y: 330, size: 46 },
  { t: 70.66, t1: 80.1, text: "🪨 پتھر انسان کی بیماری", col: WHITE, y: 560 },
  { t: 73.22, t1: 80.1, text: "20 لاکھ میں 1", col: AMB, y: 840 },
  { t: 75.39, t1: 80.1, text: "🧬 ACVR1 · ہڈی کا بٹن ON", col: RED, y: 1110, size: 58 },
  { t: 81.6, t1: 89.5, text: "⚠️ چوٹ · انجکشن · آپریشن", col: RED, y: 330, size: 60 },
  { t: 85.4, t1: 89.5, text: "= نئی ہڈی 🦴", col: WHITE, y: 560 },
  { t: 87.3, t1: 89.5, text: "پہلا آپریشن ← بیماری تیز 😢", col: AMB, y: 1440, size: 56 },
  { t: 89.7, t1: 94.6, text: "💊 2023: پہلی منظور شدہ دوا", col: GRN, y: 330, size: 60 },
  { t: 91.66, t1: 94.6, text: "Palovarotene", col: WHITE, y: 560, size: 54 },
  { t: 94.69, t1: 104.5, text: "سبق 👇", col: AMB, y: 170 },
  { t: 97.0, t1: END, text: "🦶 چھوٹے ٹیڑھے انگوٹھے + سخت گانٹھیں", col: WHITE, y: 380, size: 52 },
  { t: 100.34, t1: END, text: "✂️ کاٹنے سے پہلے… سوچیں!", col: RED, y: 580 },
];
// story chain at age 2+
const BREAKS: { t: number; age: string; what: string }[] = [
  { t: 19.95, age: "2 سال", what: "بازو پر سوجن" },
  { t: 25.9, age: "✂️", what: "آپریشن" },
  { t: 27.9, age: "↩️", what: "واپس + کہنی جام" },
  { t: 30.5, age: "پھر", what: "دوسرا بازو" },
  { t: 31.2, age: "پھر", what: "کمر" },
  { t: 32.05, age: "پھر", what: "گردن" },
];

const Chip: React.FC<{ text: string; bg: string; fg?: string; size?: number; s?: number; o?: number; rot?: number }> = ({ text, bg, fg = "#fff", size = 62, s = 1, o = 1, rot = 0 }) => (
  <div style={{ background: bg, color: fg, border: `7px solid ${INK}`, borderRadius: 48, padding: "2px 44px 20px", fontFamily: URDU, fontSize: size, fontWeight: 800,
    direction: "rtl", lineHeight: 1.9, whiteSpace: "nowrap", transform: `rotate(${rot}deg) scale(${s})`, opacity: o, boxShadow: "0 10px 0 rgba(0,0,0,.35)", unicodeBidi: "plaintext" }}>{text}</div>
);
const fgFor = (c: string) => (c === WHITE || c === AMB || c === HL ? INK : "#fff");

export const FopShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  const c = camAt(t);
  const s = (1920 / IH) * c.z, L = 540 - c.x * s, T = 960 - c.y * s;
  const toS = (x: number, y: number) => [L + x * s, T + y * s];
  let cur = -1; for (let i = 0; i < ITEMS.length; i++) if (t >= ITEMS[i].t - 0.1 && t < ITEMS[i].t1) cur = i;
  const closing = t >= 94.6;
  const active = closing ? ITEMS.slice(2).map((it) => ({ ...it, t: 94.7, t1: 999 })) : ITEMS.filter((it) => t >= it.t - 0.1 && t < it.t1 + 0.2);
  const scan = t < 4.25 ? 0 : t < 7.3 ? 0.04 + 0.96 * ss((t - 4.25) / 2.6) : 1;
  const hook = t >= 4.25 && t < 7.2;
  const explain = (t >= 7.25 && t < 12.65) || (t >= 66.1 && t < 80.1) || (t >= 81.0 && t < 89.5) || (t >= 89.6 && t < 94.6);
  const chain = t >= 19.95 && t < 33.0;
  const maskAll = hook ? 1 : (t >= 7.2 && t < 12.65) ? 0.55 * (1 - ss((t - 11.9) / 0.7)) : 0;
  const dim = (t >= 81.0 && t < 89.5) ? 0.5 : explain ? 0.32 : chain ? 0.45 : closing ? 0.6 : hook ? 0.6 : 0.85;
  const imgStyle = (extra: React.CSSProperties = {}): React.CSSProperties => ({ position: "absolute", left: L, top: T, width: IW * s, height: IH * s, ...extra });
  const pulse = 0.75 + 0.25 * Math.sin(t * 6);
  const nBreaks = BREAKS.filter((b) => t >= b.t).length;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Img src={staticFile("fop/board.jpg")} style={imgStyle({ filter: `brightness(${dim})` })} />
      {maskAll > 0 && (
        <Img src={staticFile("fop/mask.png")} style={imgStyle({ opacity: maskAll, clipPath: hook ? `inset(0 0 ${100 - scan * 100}% 0)` : undefined,
          filter: `drop-shadow(0 0 ${6 * c.z}px ${HL})` })} />
      )}
      {active.map((it, k) => it.boxes.map((b, j) => {
        const a = ss((t - it.t + 0.1) / 0.35) * (1 - ss((t - it.t1) / 0.2));
        const pct = (v: number, n: number) => (v / n) * 100;
        return (
          <Img key={`${k}-${j}`} src={staticFile("fop/mask.png")} style={imgStyle({ opacity: a * pulse,
            clipPath: `inset(${pct(b[1], IH)}% ${100 - pct(b[2], IW)}% ${100 - pct(b[3], IH)}% ${pct(b[0], IW)}%)`, filter: `drop-shadow(0 0 ${4 + 3 * c.z}px ${HL})` })} />
        );
      }))}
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
      {t >= 12.65 && !explain && !closing && (
        <div style={{ position: "absolute", left: 30, top: 60, width: 150, height: (150 * IH) / IW, border: `5px solid ${HL}`, borderRadius: 14, overflow: "hidden", background: "#000",
          opacity: 1 }}>
          <Img src={staticFile("fop/board.jpg")} style={{ width: 150, height: (150 * IH) / IW, filter: "brightness(.8)" }} />
          {(() => { const k = 150 / IW, vh = IH / c.z, vw = (vh * 1080) / 1920;
            return <div style={{ position: "absolute", left: (c.x - vw / 2) * k, top: (c.y - vh / 2) * k, width: vw * k, height: vh * k, border: `4px solid ${RED}`, borderRadius: 4 }} />; })()}
        </div>
      )}
      {/* item counter */}
      {cur >= 0 && (
        <div style={{ position: "absolute", right: 34, top: 66, background: INK, color: AMB, border: `5px solid ${AMB}`, borderRadius: 30, padding: "4px 26px", fontFamily: NUM, fontWeight: 900, fontSize: 46 }}>
          {cur + 1}/{ITEMS.length}
        </div>
      )}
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
      {/* hook */}
      {t < 4.3 && (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", opacity: 1 - ss((t - 3.9) / 0.4) }}>
            <Chip text="یہ گانٹھیں چربی نہیں… 😳" bg={RED} size={74} s={0.9 + 0.1 * back(t / 0.25)} rot={-3} />
          </div>
        </>
      )}
      {CAPS.map((k, i) => t >= k.t && t < k.t1 && (
        <div key={i} style={{ position: "absolute", left: 0, right: 0, top: k.y ?? 170, display: "flex", justifyContent: "center", opacity: clamp((k.t1 - t) / 0.25) }}>
          <Chip text={k.text} bg={k.col} fg={fgFor(k.col)} size={k.size ?? 70} s={back((t - k.t) / 0.3)} rot={k.y ? 0 : -2} />
        </div>
      ))}
      {t >= 104.58 && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 230, display: "flex", justifyContent: "center", gap: 30 }}>
          <div style={{ transform: `scale(${back((t - 104.58) / 0.3)})`, background: INK, color: AMB, border: `7px solid ${AMB}`, borderRadius: 40, padding: "8px 40px", fontFamily: NUM, fontWeight: 900, fontSize: 60 }}>Share ↗</div>
          {t >= 105.81 && <div style={{ transform: `scale(${back((t - 105.81) / 0.3)})`, background: RED, color: "#fff", border: `7px solid ${INK}`, borderRadius: 40, padding: "8px 40px", fontFamily: NUM, fontWeight: 900, fontSize: 60 }}>Follow +</div>}
        </div>
      )}
      {/* progress bar + credit */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 14, background: "rgba(255,255,255,.15)" }}>
        <div style={{ width: 1080 * clamp(t / END), height: 14, background: `linear-gradient(90deg, ${HL}, ${AMB})` }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, textAlign: "center", fontFamily: NUM, fontSize: 24, color: "rgba(255,255,255,.6)", lineHeight: 1.35 }}>
        Images: Tiwari et al., Cureus 2018 (CC BY 3.0) · educational, not medical advice
      </div>
      {(() => { const k = CAMS.find((q) => q.t > 0 && t >= q.t && t < q.t + 0.12); return k ? <AbsoluteFill style={{ background: "#fff", opacity: 0.25 * (1 - (t - k.t) / 0.12) }} /> : null; })()}
    </AbsoluteFill>
  );
};
