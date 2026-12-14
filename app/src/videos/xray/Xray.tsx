// "One X-ray, head to toe": a 2D walkthrough of a multi-trauma patient's full-body radiograph.
// The camera zooms region by region (timed to the Urdu voice), the implants in view glow (a top-hat mask of the
// metal, public/xray/mask.png), each finding gets a label card, a minimap shows where we are.
// All times are voice seconds (OpenRadio take A, atempo 1.1, Whisper word times / 1.1).
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";

export const XRAY_FRAMES = 2571; // 85.7 s
const IW = 1222, IH = 1724;
const URDU = "'Noto Nastaliq Urdu', 'Noto Naskh Arabic', serif";
const NUM = "'Noto Sans', 'DejaVu Sans', sans-serif";
const INK = "#0d1416", CYAN = "#5ae6ff", AMB = "#ffb53a", RED = "#ff3b54";
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (x: number) => { const t = clamp(x); return t * t * t * (t * (t * 6 - 15) + 10); };
const back = (x: number) => { const t = clamp(x), c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

type Cam = { t: number; x: number; y: number; z: number };
const CAMS: Cam[] = [
  { t: 0, x: 611, y: 862, z: 1.0 },
  { t: 11.6, x: 645, y: 220, z: 4.0 },     // jaw
  { t: 17.1, x: 655, y: 330, z: 2.8 },     // clavicles, ribs, sternum
  { t: 27.0, x: 450, y: 520, z: 1.9 },     // one arm
  { t: 32.0, x: 870, y: 560, z: 1.9 },     // the other arm
  { t: 33.3, x: 390, y: 805, z: 3.6 },     // hand
  { t: 35.0, x: 925, y: 800, z: 3.6 },     // other hand
  { t: 36.0, x: 668, y: 640, z: 2.6 },     // spine
  { t: 41.1, x: 690, y: 770, z: 3.0 },     // pelvis
  { t: 47.8, x: 755, y: 880, z: 3.4 },     // hip replacement
  { t: 52.2, x: 585, y: 920, z: 2.6 },     // femoral nail
  { t: 57.1, x: 545, y: 1220, z: 4.0 },    // knee replacement
  { t: 60.9, x: 780, y: 1220, z: 2.8 },    // knee plates
  { t: 63.7, x: 665, y: 1520, z: 1.9 },    // ankles and feet
  { t: 68.3, x: 611, y: 862, z: 1.0 },     // whole body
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
type Item = { t: number; boxes: Box[]; title: string; sub: string };
const ITEMS: Item[] = [
  { t: 12.6, boxes: [[600, 170, 705, 275]], title: "جبڑا", sub: "Mandible fractures · mini-plates" },
  { t: 18.33, boxes: [[480, 255, 615, 318], [736, 265, 818, 308]], title: "ہنسلی کی ہڈی", sub: "Clavicle plates · both sides" },
  { t: 22.05, boxes: [[512, 302, 615, 412]], title: "پسلیاں", sub: "Rib fixation plates" },
  { t: 23.73, boxes: [[622, 330, 692, 412]], title: "سینے کی ہڈی", sub: "Sternum plates" },
  { t: 27.3, boxes: [[458, 292, 505, 398], [402, 398, 488, 578]], title: "بازو کی ہڈی", sub: "Humerus · proximal & distal plates" },
  { t: 30.96, boxes: [[340, 632, 422, 828]], title: "کلائی تک", sub: "Forearm · radius plate & screws" },
  { t: 32.2, boxes: [[805, 300, 870, 510], [830, 530, 948, 770]], title: "دوسرا بازو", sub: "Humerus · elbow · forearm plates" },
  { t: 33.44, boxes: [[362, 785, 405, 840]], title: "ہاتھ", sub: "Small screws & K-wires" },
  { t: 35.07, boxes: [[890, 760, 968, 840]], title: "دوسرا ہاتھ", sub: "Screws & wires" },
  { t: 37.4, boxes: [[628, 532, 708, 622], [636, 648, 718, 752]], title: "ریڑھ کی ہڈی", sub: "Spine · pedicle screws & rods" },
  { t: 42.53, boxes: [[556, 682, 828, 848]], title: "کولہے کا پیالہ", sub: "Pelvis · curved plates" },
  { t: 49.49, boxes: [[718, 792, 804, 1012]], title: "مصنوعی کولہا", sub: "Hip replacement" },
  { t: 52.73, boxes: [[548, 812, 610, 1008]], title: "ران کی ہڈی", sub: "Femur · intramedullary nail" },
  { t: 57.96, boxes: [[498, 1152, 592, 1290]], title: "مصنوعی گھٹنا", sub: "Total knee replacement" },
  { t: 61.07, boxes: [[728, 1058, 830, 1335]], title: "دوسرا گھٹنا", sub: "Distal femur + tibial plateau plates" },
  { t: 65.0, boxes: [[526, 1418, 594, 1548], [760, 1365, 804, 1552]], title: "ٹخنے", sub: "Ankle · distal tibia plates" },
  { t: 66.25, boxes: [[486, 1566, 562, 1628], [726, 1556, 812, 1610]], title: "پاؤں", sub: "Foot · screws" },
];
const CAPS: { t: number; t1: number; text: string; col: string }[] = [
  { t: 70.44, t1: 74.4, text: "🚗 تیز رفتار حادثہ", col: RED },
  { t: 74.58, t1: 77.2, text: "🧗 اونچائی سے گرنا", col: AMB },
  { t: 77.31, t1: 81.0, text: "جدید آرتھوپیڈک سرجری 👏", col: "#2fbf8f" },
  { t: 81.07, t1: 85.7, text: "کتنے پیچ؟ 🤔", col: CYAN },
];

const Chip: React.FC<{ text: string; bg: string; fg?: string; size?: number; s?: number; o?: number; rot?: number }> = ({ text, bg, fg = "#fff", size = 62, s = 1, o = 1, rot = 0 }) => (
  <div style={{ background: bg, color: fg, border: `7px solid ${INK}`, borderRadius: 48, padding: "2px 44px 20px", fontFamily: URDU, fontSize: size, fontWeight: 800,
    direction: "rtl", lineHeight: 1.9, whiteSpace: "nowrap", transform: `rotate(${rot}deg) scale(${s})`, opacity: o, boxShadow: "0 10px 0 rgba(0,0,0,.35)" }}>{text}</div>
);

export const XrayShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  const c = camAt(t);
  const s = (1920 / IH) * c.z, L = 540 - c.x * s, T = 960 - c.y * s;
  const toS = (x: number, y: number) => [L + x * s, T + y * s];
  // which item is current: the last started, while the camera has not moved on to a new region past it
  let cur = -1; for (let i = 0; i < ITEMS.length; i++) if (t >= ITEMS[i].t - 0.1) cur = i;
  const closing = t >= 68.3;
  if (closing) cur = -1;
  const active = ITEMS.filter((it, i) => t >= it.t - 0.1 && !closing && (i === cur || (i === cur - 1 && t < ITEMS[cur].t + 0.4) || sameCam(it.t, t)));
  // hook scan line: reveals the metal from top to bottom
  const scan = t < 7.5 ? 0.08 + 0.92 * ss(t / 6.2) : 1;
  const hook = t < 7.0;
  const maskAll = hook ? 1 : closing ? ss((t - 68.4) / 0.8) * (0.85 + 0.15 * Math.sin(t * 5)) : 0;
  const dim = closing ? 0.65 : hook ? 0.6 : 0.85;
  const imgStyle = (extra: React.CSSProperties = {}): React.CSSProperties => ({ position: "absolute", left: L, top: T, width: IW * s, height: IH * s, ...extra });
  const pulse = 0.75 + 0.25 * Math.sin(t * 6);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Img src={staticFile("xray/xray.jpg")} style={imgStyle({ filter: `brightness(${dim})` })} />
      {hook && <Img src={staticFile("xray/mask.png")} style={imgStyle({ opacity: 0.3 + 0.1 * Math.sin(t * 8), filter: `drop-shadow(0 0 6px ${CYAN})` })} />}
      {maskAll > 0 && (
        <Img src={staticFile("xray/mask.png")} style={imgStyle({ opacity: maskAll, clipPath: hook ? `inset(0 0 ${100 - scan * 100}% 0)` : undefined,
          filter: `drop-shadow(0 0 ${6 * c.z}px ${CYAN})` })} />
      )}
      {active.map((it, k) => it.boxes.map((b, j) => {
        const a = ss((t - it.t + 0.1) / 0.35);
        const pct = (v: number, n: number) => (v / n) * 100;
        return (
          <Img key={`${k}-${j}`} src={staticFile("xray/mask.png")} style={imgStyle({ opacity: a * pulse,
            clipPath: `inset(${pct(b[1], IH)}% ${100 - pct(b[2], IW)}% ${100 - pct(b[3], IH)}% ${pct(b[0], IW)}%)`, filter: `drop-shadow(0 0 ${4 + 3 * c.z}px ${CYAN})` })} />
        );
      }))}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {active.map((it, k) => it.boxes.map((b, j) => {
          const [x0, y0] = toS(b[0], b[1]), [x1, y1] = toS(b[2], b[3]);
          const a = back((t - it.t + 0.1) / 0.35), pad = 14;
          return <rect key={`${k}-${j}`} x={x0 - pad} y={y0 - pad} width={x1 - x0 + 2 * pad} height={y1 - y0 + 2 * pad} rx={22} fill="none" stroke={AMB}
            strokeWidth={7} strokeDasharray="26 16" strokeDashoffset={-f * 2} opacity={clamp(a)} />;
        }))}
        {hook && <line x1={0} x2={1080} y1={T + scan * IH * s} y2={T + scan * IH * s} stroke={CYAN} strokeWidth={6} opacity={0.9 * (1 - ss((t - 6.4) / 0.5))} />}
      </svg>
      {/* minimap */}
      {!hook && (
        <div style={{ position: "absolute", left: 30, top: 60, width: 150, height: (150 * IH) / IW, border: `5px solid ${CYAN}`, borderRadius: 14, overflow: "hidden", background: "#000",
          opacity: closing ? 1 - ss((t - 68.3) / 0.6) : ss((t - 7.0) / 0.5) }}>
          <Img src={staticFile("xray/xray.jpg")} style={{ width: 150, height: (150 * IH) / IW, filter: "brightness(.8)" }} />
          {(() => { const k = 150 / IW, vh = IH / c.z, vw = (vh * 1080) / 1920;
            return <div style={{ position: "absolute", left: (c.x - vw / 2) * k, top: (c.y - vh / 2) * k, width: vw * k, height: vh * k, border: `4px solid ${RED}`, borderRadius: 4 }} />; })()}
        </div>
      )}
      {/* progress counter */}
      {!hook && !closing && cur >= 0 && (
        <div style={{ position: "absolute", right: 34, top: 66, background: INK, color: AMB, border: `5px solid ${AMB}`, borderRadius: 30, padding: "4px 26px", fontFamily: NUM, fontWeight: 900, fontSize: 46 }}>
          {cur + 1}/{ITEMS.length}
        </div>
      )}
      {/* label card */}
      {cur >= 0 && (() => {
        const it = ITEMS[cur], a = back((t - it.t + 0.1) / 0.4);
        return (
          <div style={{ position: "absolute", left: 60, right: 60, bottom: 150, display: "flex", justifyContent: "center", transform: `translateY(${(1 - clamp(a)) * 80}px) scale(${0.7 + 0.3 * a})`, opacity: clamp(a * 2) }}>
            <div style={{ background: "rgba(13,20,22,.92)", border: `6px solid ${CYAN}`, borderRadius: 40, padding: "4px 46px 22px", textAlign: "center" }}>
              <div style={{ fontFamily: URDU, fontSize: 76, color: "#fff", direction: "rtl", lineHeight: 1.85 }}>{it.title}</div>
              <div style={{ fontFamily: NUM, fontSize: 40, color: CYAN, fontWeight: 800 }}>{it.sub}</div>
            </div>
          </div>
        );
      })()}
      {/* hook text */}
      {t < 7.2 && (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", opacity: 1 - ss((t - 6.6) / 0.5) }}>
            <Chip text="سر سے پاؤں تک… لوہا! 🔩" bg={RED} size={76} s={0.9 + 0.1 * back(t / 0.25)} rot={-3} />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 210, display: "flex", justifyContent: "center", opacity: clamp((t - 3.0) / 0.3) * (1 - ss((t - 6.6) / 0.5)) }}>
            <Chip text="کیا ٹوٹا؟ کیسے جوڑا؟ 👇" bg="#ffffff" fg={INK} size={62} s={back((t - 3.0) / 0.3)} />
          </div>
        </>
      )}
      {/* closing captions */}
      {CAPS.map((k, i) => t >= k.t && t < k.t1 && (
        <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", justifyContent: "center", opacity: clamp((k.t1 - t) / 0.25) }}>
          <Chip text={k.text} bg={k.col} fg={k.col === CYAN || k.col === AMB ? INK : "#fff"} size={70} s={back((t - k.t) / 0.3)} rot={-2} />
        </div>
      ))}
      {t >= 82.67 && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 230, display: "flex", justifyContent: "center", gap: 30 }}>
          <div style={{ transform: `scale(${back((t - 82.67) / 0.3)})`, background: INK, color: AMB, border: `7px solid ${AMB}`, borderRadius: 40, padding: "8px 40px", fontFamily: NUM, fontWeight: 900, fontSize: 64 }}>Comment</div>
          {t >= 84.2 && <div style={{ transform: `scale(${back((t - 84.2) / 0.3)})`, background: RED, color: "#fff", border: `7px solid ${INK}`, borderRadius: 40, padding: "8px 40px", fontFamily: NUM, fontWeight: 900, fontSize: 64 }}>Follow +</div>}
        </div>
      )}
      {/* progress bar + disclaimer */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 14, background: "rgba(255,255,255,.15)" }}>
        <div style={{ width: 1080 * clamp(t / 85.7), height: 14, background: `linear-gradient(90deg, ${CYAN}, ${AMB})` }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 40, textAlign: "center", fontFamily: NUM, fontSize: 26, color: "rgba(255,255,255,.6)" }}>
        Educational reading of an X-ray · not a diagnosis
      </div>
      {/* white flash on each region change */}
      {(() => { const k = CAMS.find((q) => q.t > 0 && t >= q.t && t < q.t + 0.12); return k ? <AbsoluteFill style={{ background: "#fff", opacity: 0.25 * (1 - (t - k.t) / 0.12) }} /> : null; })()}
    </AbsoluteFill>
  );
};
/** items that share the current camera region stay lit together */
const sameCam = (ti: number, t: number) => {
  const ci = (x: number) => { let i = 0; while (i + 1 < CAMS.length && x >= CAMS[i + 1].t) i++; return i; };
  return ci(ti) === ci(t);
};
