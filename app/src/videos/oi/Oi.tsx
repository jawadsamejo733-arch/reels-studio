// "Glass bones": one boy's osteogenesis imperfecta story told over his own X-rays (Rella et al., Cureus 2023, CC BY 4.0).
// Board (public/oi/board.jpg, 1337x1908): top-left Fig 1 (femur fracture at 8 weeks), top-right Fig 3 (bowed femur,
// intra-op fluoroscopy), bottom Fig 4 (both femurs with Fassier-Duval rods). Bones/rods glow light red (public/oi/mask.png).
// All times are voice seconds (OpenRadio take B, atempo 1.12, Whisper word times / 1.12).
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";

export const OI_FRAMES = 2725; // 90.8 s
const IW = 1337, IH = 1908;
const URDU = "'Noto Nastaliq Urdu', 'Noto Naskh Arabic', serif";
const NUM = "'Noto Sans', 'DejaVu Sans', sans-serif";
const INK = "#1a0d10", HL = "#ff8f9c", AMB = "#ffb53a", RED = "#ff3b54", GRN = "#2fbf8f", WHITE = "#ffffff";
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (x: number) => { const t = clamp(x); return t * t * t * (t * (t * 6 - 15) + 10); };
const back = (x: number) => { const t = clamp(x), c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const END = 90.8;

type Cam = { t: number; x: number; y: number; z: number };
const CAMS: Cam[] = [
  { t: 0, x: 668, y: 954, z: 1.0 },        // whole board (scan)
  { t: 6.55, x: 370, y: 390, z: 2.15 },    // the baby
  { t: 16.9, x: 275, y: 330, z: 4.0 },     // femur fracture
  { t: 20.6, x: 470, y: 560, z: 3.0 },     // bowed lower leg
  { t: 23.9, x: 668, y: 954, z: 1.0 },     // name of the disease, collagen
  { t: 39.55, x: 370, y: 390, z: 1.9 },    // chain of fractures
  { t: 51.6, x: 1045, y: 400, z: 2.35 },   // bowed femur
  { t: 55.15, x: 668, y: 1344, z: 1.62 },  // surgery
  { t: 60.65, x: 366, y: 1400, z: 2.1 },   // rod right
  { t: 63.0, x: 1035, y: 1400, z: 2.1 },   // rod left
  { t: 66.3, x: 366, y: 1100, z: 4.2 },    // telescoping top end
  { t: 68.8, x: 366, y: 1720, z: 4.2 },    // lower end
  { t: 70.8, x: 668, y: 1344, z: 1.4 },    // the drip
  { t: 75.65, x: 668, y: 954, z: 1.0 },    // today: whole board
];
const MOVE = 0.8;
const camAt = (t: number) => {
  let i = 0; while (i + 1 < CAMS.length && t >= CAMS[i + 1].t) i++;
  const c = CAMS[i], p = CAMS[Math.max(0, i - 1)];
  const k = i === 0 ? 1 : ss((t - c.t) / MOVE);
  const lerp = (a: number, b: number) => a + (b - a) * k;
  const z = Math.exp(lerp(Math.log(p.z), Math.log(c.z)));
  const creep = 1 + 0.012 * Math.max(0, t - c.t - MOVE);
  return { x: lerp(p.x, c.x), y: lerp(p.y, c.y), z: z * creep };
};

type Box = [number, number, number, number];
type Item = { t: number; t1: number; boxes: Box[]; title: string; sub: string };
const ITEMS: Item[] = [
  { t: 17.45, t1: 20.6, boxes: [[180, 245, 345, 385]], title: "ران کی ہڈی ٹوٹی", sub: "Femur fracture · 8 weeks old" },
  { t: 20.9, t1: 23.9, boxes: [[380, 385, 560, 740]], title: "پیدائش سے مُڑی ہڈیاں", sub: "Bowed tibia · from birth" },
  { t: 53.0, t1: 55.15, boxes: [[950, 70, 1145, 745]], title: "کمان جیسی ران", sub: "Bowed femur · before surgery" },
  { t: 62.4, t1: 63.0, boxes: [[322, 1030, 411, 1795]], title: "لوہے کی سلاخ", sub: "Fassier-Duval rod · right femur" },
  { t: 63.25, t1: 66.3, boxes: [[1005, 1000, 1064, 1815]], title: "دوسری ران میں بھی", sub: "Fassier-Duval rod · left femur" },
  { t: 66.6, t1: 68.8, boxes: [[322, 1030, 411, 1130]], title: "دوربین جیسی سلاخ", sub: "Telescoping · grows with the child" },
  { t: 68.85, t1: 70.8, boxes: [[340, 1690, 400, 1800]], title: "نیچے کا سِرا", sub: "Anchored at the growth plate" },
];
// chips: top or middle captions
const CAPS: { t: number; t1: number; text: string; col: string; y?: number; size?: number }[] = [
  { t: 7.36, t1: 13.2, text: "🚨 بچے پر تشدد؟", col: RED },
  { t: 10.98, t1: 13.2, text: "Child Protection بلا لی گئی", col: WHITE, y: 1500, size: 54 },
  { t: 13.27, t1: 16.85, text: "لیکن سچ کچھ اور تھا… 🤔", col: AMB },
  { t: 24.95, t1: 39.5, text: "Osteogenesis Imperfecta", col: HL, y: 330, size: 64 },
  { t: 27.37, t1: 39.5, text: "شیشے جیسی ہڈیاں 🥛🦴", col: WHITE, y: 520 },
  { t: 31.45, t1: 39.5, text: "کولیجن = ہڈی کا سریا 🏗️", col: AMB, y: 820 },
  { t: 33.68, t1: 39.5, text: "🧬 جین کی غلطی · COL1A1", col: WHITE, y: 1110, size: 56 },
  { t: 37.55, t1: 39.5, text: "سیمنٹ ✅  سریا ❌", col: RED, y: 1400 },
  { t: 55.2, t1: 60.6, text: "سرجن کیا کریں؟ 🩺", col: AMB },
  { t: 57.39, t1: 60.6, text: "✂️ دو جگہ سے توڑا · سیدھا کیا", col: WHITE, y: 1440, size: 56 },
  { t: 71.86, t1: 75.6, text: "💉 ہر 3 ماہ · ہڈی مضبوط کرنے کی ڈرپ", col: HL, size: 56 },
  { t: 72.95, t1: 75.6, text: "Pamidronate (bisphosphonate)", col: WHITE, y: 1440, size: 48 },
  { t: 76.29, t1: 82.5, text: "اور آج؟ 💪", col: GRN },
  { t: 82.55, t1: END, text: "ہڈیاں شیشے کی… حوصلہ لوہے کا 💪", col: HL, size: 62 },
];
// fracture chain counter (age, what broke)
const BREAKS: { t: number; age: string; what: string }[] = [
  { t: 39.55, age: "8 ہفتے", what: "ران" },
  { t: 42.54, age: "8 ماہ", what: "بازو" },
  { t: 45.12, age: "9 ماہ", what: "سر" },
  { t: 47.98, age: "3 سال", what: "ران" },
  { t: 49.75, age: "3 سال", what: "دوسری ران" },
  { t: 50.98, age: "3½ سال", what: "پھر ران" },
];

const Chip: React.FC<{ text: string; bg: string; fg?: string; size?: number; s?: number; o?: number; rot?: number }> = ({ text, bg, fg = "#fff", size = 62, s = 1, o = 1, rot = 0 }) => (
  <div style={{ background: bg, color: fg, border: `7px solid ${INK}`, borderRadius: 48, padding: "2px 44px 20px", fontFamily: URDU, fontSize: size, fontWeight: 800,
    direction: "rtl", lineHeight: 1.9, whiteSpace: "nowrap", transform: `rotate(${rot}deg) scale(${s})`, opacity: o, boxShadow: "0 10px 0 rgba(0,0,0,.35)", unicodeBidi: "plaintext" }}>{text}</div>
);
const fgFor = (c: string) => (c === WHITE || c === AMB || c === HL ? INK : "#fff");

export const OiShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  const c = camAt(t);
  const s = (1920 / IH) * c.z, L = 540 - c.x * s, T = 960 - c.y * s;
  const toS = (x: number, y: number) => [L + x * s, T + y * s];
  let cur = -1; for (let i = 0; i < ITEMS.length; i++) if (t >= ITEMS[i].t - 0.1 && t < ITEMS[i].t1) cur = i;
  const active = ITEMS.filter((it) => t >= it.t - 0.1 && t < it.t1 + 0.2);
  const scan = t < 6.6 ? 0.06 + 0.94 * ss(t / 5.6) : 1;
  const hook = t < 6.55;
  const closing = t >= 75.65;
  const explain = t >= 24.4 && t < 39.55;
  const chain = t >= 39.55 && t < 51.6;
  const maskAll = hook ? 1 : closing ? ss((t - 75.8) / 0.8) * (0.85 + 0.15 * Math.sin(t * 5)) : 0;
  const dim = explain ? 0.32 : chain ? 0.45 : closing ? 0.6 : hook ? 0.6 : 0.85;
  const imgStyle = (extra: React.CSSProperties = {}): React.CSSProperties => ({ position: "absolute", left: L, top: T, width: IW * s, height: IH * s, ...extra });
  const pulse = 0.75 + 0.25 * Math.sin(t * 6);
  const nBreaks = BREAKS.filter((b) => t >= b.t).length;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Img src={staticFile("oi/board.jpg")} style={imgStyle({ filter: `brightness(${dim})` })} />
      {maskAll > 0 && (
        <Img src={staticFile("oi/mask.png")} style={imgStyle({ opacity: maskAll, clipPath: hook ? `inset(0 0 ${100 - scan * 100}% 0)` : undefined,
          filter: `drop-shadow(0 0 ${6 * c.z}px ${HL})` })} />
      )}
      {active.map((it, k) => it.boxes.map((b, j) => {
        const a = ss((t - it.t + 0.1) / 0.35) * (1 - ss((t - it.t1) / 0.2));
        const pct = (v: number, n: number) => (v / n) * 100;
        return (
          <Img key={`${k}-${j}`} src={staticFile("oi/mask.png")} style={imgStyle({ opacity: a * pulse,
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
        {hook && <line x1={0} x2={1080} y1={T + scan * IH * s} y2={T + scan * IH * s} stroke={HL} strokeWidth={6} opacity={0.9 * (1 - ss((t - 5.9) / 0.5))} />}
      </svg>
      {/* minimap */}
      {!hook && !explain && (
        <div style={{ position: "absolute", left: 30, top: 60, width: 150, height: (150 * IH) / IW, border: `5px solid ${HL}`, borderRadius: 14, overflow: "hidden", background: "#000",
          opacity: closing ? 1 - ss((t - 75.65) / 0.6) : ss((t - 6.55) / 0.5) }}>
          <Img src={staticFile("oi/board.jpg")} style={{ width: 150, height: (150 * IH) / IW, filter: "brightness(.8)" }} />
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
      {/* fracture chain */}
      {chain && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
          <div style={{ transform: `scale(${0.9 + 0.1 * back((t - BREAKS[Math.max(0, nBreaks - 1)].t) / 0.25)})`, background: RED, color: "#fff", border: `7px solid ${INK}`, borderRadius: 40,
            padding: "6px 40px", fontFamily: NUM, fontWeight: 900, fontSize: 84 }}>💥 × {nBreaks}</div>
          {BREAKS.slice(0, nBreaks).map((b, i) => (
            <div key={i} style={{ opacity: clamp((t - b.t) / 0.2), transform: `translateX(${(1 - back((t - b.t) / 0.3)) * 200}px)`, display: "flex", gap: 18, direction: "rtl",
              background: "rgba(26,13,16,.88)", border: `5px solid ${i === nBreaks - 1 ? HL : "rgba(255,143,156,.45)"}`, borderRadius: 30, padding: "0 34px 12px", fontFamily: URDU, fontSize: 52, lineHeight: 1.8, color: "#fff" }}>
              <span style={{ color: AMB }}>{b.age}</span><span>—</span><span>{b.what}</span>
            </div>
          ))}
        </div>
      )}
      {/* hook */}
      {t < 6.7 && (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", opacity: 1 - ss((t - 6.1) / 0.5) }}>
            <Chip text="8 ہفتے کا بچہ… ہڈی ٹوٹی! 💔" bg={RED} size={74} s={0.9 + 0.1 * back(t / 0.25)} rot={-3} />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 210, display: "flex", justifyContent: "center", opacity: clamp((t - 4.5) / 0.3) * (1 - ss((t - 6.1) / 0.5)) }}>
            <Chip text="صرف ڈائپر بدلتے ہوئے 😳" bg={WHITE} fg={INK} size={64} s={back((t - 4.5) / 0.3)} />
          </div>
        </>
      )}
      {CAPS.map((k, i) => t >= k.t && t < k.t1 && (
        <div key={i} style={{ position: "absolute", left: 0, right: 0, top: k.y ?? 170, display: "flex", justifyContent: "center", opacity: clamp((k.t1 - t) / 0.25) }}>
          <Chip text={k.text} bg={k.col} fg={fgFor(k.col)} size={k.size ?? 70} s={back((t - k.t) / 0.3)} rot={k.y ? 0 : -2} />
        </div>
      ))}
      {closing && t >= 77.0 && t < 82.5 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          {[{ t: 77.16, x: "کروٹیں ✅" }, { t: 78.96, x: "گھٹنوں کے بل ✅" }, { t: 81.16, x: "پیروں پر کھڑا ✅" }].map((r, i) => t >= r.t && (
            <Chip key={i} text={r.x} bg="rgba(26,13,16,.9)" fg="#fff" size={58} s={back((t - r.t) / 0.3)} />
          ))}
        </div>
      )}
      {t >= 87.66 && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 230, display: "flex", justifyContent: "center", gap: 30 }}>
          <div style={{ transform: `scale(${back((t - 87.66) / 0.3)})`, background: INK, color: AMB, border: `7px solid ${AMB}`, borderRadius: 40, padding: "8px 40px", fontFamily: NUM, fontWeight: 900, fontSize: 60 }}>Comment 🤲</div>
          {t >= 89.23 && <div style={{ transform: `scale(${back((t - 89.23) / 0.3)})`, background: RED, color: "#fff", border: `7px solid ${INK}`, borderRadius: 40, padding: "8px 40px", fontFamily: NUM, fontWeight: 900, fontSize: 60 }}>Follow +</div>}
        </div>
      )}
      {/* progress bar + credit */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 14, background: "rgba(255,255,255,.15)" }}>
        <div style={{ width: 1080 * clamp(t / END), height: 14, background: `linear-gradient(90deg, ${HL}, ${AMB})` }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, textAlign: "center", fontFamily: NUM, fontSize: 24, color: "rgba(255,255,255,.6)", lineHeight: 1.35 }}>
        X-rays: Rella et al., Cureus 2023 (CC BY 4.0) · educational, not medical advice
      </div>
      {(() => { const k = CAMS.find((q) => q.t > 0 && t >= q.t && t < q.t + 0.12); return k ? <AbsoluteFill style={{ background: "#fff", opacity: 0.25 * (1 - (t - k.t) / 0.12) }} /> : null; })()}
    </AbsoluteFill>
  );
};
