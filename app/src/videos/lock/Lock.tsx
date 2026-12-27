// "Freehand distal locking in 4 steps" ~49 s Urdu reel. Original diagrams drawn in SVG (no third-party images or footage).
// Technique per Sivro & Brankovic 2025 (PMC12746272) and Gao et al. 2022 (PMC9585874), both CC BY 4.0. Times = Whisper times of projects/locking/voice/take.wav.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

export const LOCK_FRAMES = 1472;
const URDU = "'Noto Nastaliq Urdu', 'Noto Naskh Arabic', serif";
const NUM = "'Noto Sans', 'DejaVu Sans', sans-serif";
const INK = "#1a0508", AMB = "#ffb53a", RED = "#ff2a3d", GRN = "#3ddc84";
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const back = (x: number) => { const t = clamp(x), c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const ss = (x: number) => { const t = clamp(x); return t * t * t * (t * (t * 6 - 15) + 10); };
const seg = (t: number, a: number, b: number) => ss((t - a) / (b - a));

type Chip = { a: number; b: number; text: string; bg: string; fg: string; size: number; pos: "top" | "bot" };
const CHIPS: Chip[] = [
  { a: 0.1, b: 4.1, text: "🎯 آخری سوراخ نہیں مل رہا؟", bg: AMB, fg: INK, size: 66, pos: "top" },
  { a: 2.6, b: 4.1, text: "📲 دوست سرجن کو بھیجیں", bg: INK, fg: AMB, size: 60, pos: "bot" },
  { a: 4.2, b: 8.2, text: "🧩 ڈسٹل لاکنگ: سب سے مشکل مرحلہ", bg: RED, fg: "#fff", size: 54, pos: "top" },
  { a: 8.3, b: 13.0, text: "📊 فری ہینڈ: پہلی کوشش میں ≈ دو تہائی", bg: INK, fg: "#fff", size: 50, pos: "top" },
  { a: 13.1, b: 18.3, text: "1️⃣ سی آرم گھمائیں", bg: GRN, fg: INK, size: 74, pos: "top" },
  { a: 16.0, b: 18.3, text: "⭕ بالکل گول دائرہ", bg: "#fff", fg: INK, size: 62, pos: "bot" },
  { a: 18.4, b: 21.4, text: "2️⃣ چھوٹا کٹ", bg: GRN, fg: INK, size: 74, pos: "top" },
  { a: 21.5, b: 24.7, text: "🎯 نوک: عین درمیان", bg: AMB, fg: INK, size: 70, pos: "top" },
  { a: 24.8, b: 28.0, text: "3️⃣ ڈرل کو بیم کی سیدھ میں", bg: GRN, fg: INK, size: 56, pos: "top" },
  { a: 30.4, b: 32.7, text: "⚫ ایک نقطہ!", bg: "#fff", fg: INK, size: 80, pos: "bot" },
  { a: 32.8, b: 35.2, text: "4️⃣ اسی سمت میں ڈرل", bg: GRN, fg: INK, size: 66, pos: "top" },
  { a: 35.3, b: 40.4, text: "☢️ ہر شاٹ = ریڈی ایشن", bg: RED, fg: "#fff", size: 62, pos: "top" },
  { a: 38.5, b: 40.4, text: "ہر قدم پر ایک ہی چیز دیکھیں", bg: INK, fg: AMB, size: 46, pos: "bot" },
  { a: 40.5, b: 45.2, text: "👨‍⚕️ ٹریننگ اور استاد کی ہدایت کے مطابق", bg: AMB, fg: INK, size: 48, pos: "top" },
  { a: 45.3, b: 49, text: "📲 شیئر کریں", bg: "#fff", fg: INK, size: 86, pos: "top" },
  { a: 47.0, b: 49, text: "آپ کی ترکیب کیا ہے؟ 👇", bg: INK, fg: AMB, size: 58, pos: "bot" },
];
const ChipEl: React.FC<{ t: number; c: Chip }> = ({ t, c }) => (
  <div style={{ transform: `scale(${back((t - c.a) / 0.3)})`, background: c.bg, color: c.fg, border: `7px solid ${INK}`, borderRadius: 44, padding: "2px 40px 20px",
    fontFamily: URDU, fontSize: c.size, fontWeight: 800, direction: "rtl", lineHeight: 1.8, textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,.5)" }}>{c.text}</div>
);
const footer = (t: number) =>
  t >= 8.3 && t < 13.1 ? "Gao H et al. 2022, PMC9585874 (CC BY 4.0) · original diagram"
  : t >= 13.1 && t < 35.3 ? "Technique: Sivro & Brankovic 2025, PMC12746272 (CC BY 4.0) · original diagram · educational only"
  : "Educational only · follow your training and supervisor · original diagram";

const CX = 450, CY = 280;
export const LockShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  // step progress
  const circ = seg(t, 13.6, 17.6);                         // ellipse -> circle
  const cut = seg(t, 18.5, 19.8);                          // skin cut
  const tipIn = seg(t, 21.6, 23.6);                        // oblique drill appears with tip over the centre
  const vert = seg(t, 25.6, 30.2);                         // oblique -> vertical
  const adv = seg(t, 33.0, 35.0);                          // drill advances
  const missPulse = t < 4.1 ? 0.5 + 0.5 * Math.sin(t * 9) : 0;
  const rx = t < 13.1 ? 20 + 3 * Math.sin(t * 5) : lerp(20, 62, circ);
  const arm = Math.round(55 * (1 - circ));
  const dim = t >= 4.2 && t < 13.1 ? 0.18 : 1;
  const show2 = t >= 13.1 && t < 40.5, flash = [4.2, 13.1, 40.5].some((x) => t >= x && t < x + 0.12) ? 0.4 : 0;
  // drill geometry
  const s = 1 - vert;                                       // 1 = oblique, 0 = vertical
  const ang = (33 * s * Math.PI) / 180;
  const dTipY = lerp(98, 300, adv);
  const dLen = 330;
  const bx = CX + Math.sin(ang) * dLen, by = dTipY - Math.cos(ang) * dLen;
  const drillOn = t >= 21.6 && t < 40.5 ? tipIn : 0;
  // X-ray view drill (projection)
  const xs = s;                                             // projected length factor
  const xEnd = [CX + 250 * xs, CY - 175 * xs];
  const dose = t < 13.1 ? 0 : clamp((t - 13.1) / 22.2) * (t < 35.3 ? 1 : 1);
  const doseShown = t >= 13.1 ? 0.06 + 0.9 * dose : 0;
  const chips = CHIPS.filter((c) => t >= c.a && t < c.b);
  const stat = clamp((t - 8.3) / 1.6);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, #3a0a12 0%, #090203 75%)", overflow: "hidden" }}>
      <div style={{ opacity: dim, transform: `translate(${14 * Math.sin(t * 0.9)}px, ${18 * Math.sin(t * 1.3)}px) scale(${1 + 0.02 * Math.sin(t * 0.8)})`, transformOrigin: "540px 900px" }}>
        {/* panel A: X-ray view */}
        <div style={{ position: "absolute", left: 120, top: 340, width: 840, height: 523, border: `6px solid ${INK}`, borderRadius: 28, overflow: "hidden", background: "#10151a", boxShadow: "0 12px 40px rgba(0,0,0,.6)" }}>
          <svg viewBox="0 0 900 560" width="840" height="523">
            <rect x="0" y="130" width="900" height="300" fill="#4a4f57" /><rect x="0" y="190" width="900" height="180" fill="#2a2f36" />
            <rect x="60" y="215" width="780" height="130" rx="30" fill="#c8ccd2" />
            <ellipse cx={CX} cy={CY} rx={rx} ry="62" fill="#10151a" stroke="#fff" strokeOpacity=".35" strokeWidth="4" />
            {t >= 13.1 && <ellipse cx={CX} cy={CY} rx={rx} ry="62" fill="none" stroke={circ > 0.98 ? GRN : AMB} strokeWidth="6" strokeDasharray={circ > 0.98 ? "0" : "12 10"} />}
            {t < 4.1 && [[-120, -70], [150, 60], [-60, 100], [200, -50]].map(([dx, dy], i) => (
              <text key={i} x={CX + dx} y={CY + dy} fontSize="64" fontWeight="800" fill={RED} opacity={0.35 + 0.65 * Math.abs(Math.sin(t * 7 + i * 1.7))} textAnchor="middle" fontFamily={NUM}>✕</text>
            ))}
            {t >= 21.6 && t < 40.5 && (s > 0.02
              ? <g opacity={tipIn}><line x1={xEnd[0]} y1={xEnd[1]} x2={CX} y2={CY} stroke="#fff" strokeWidth="12" strokeLinecap="round" /><circle cx={CX} cy={CY} r="9" fill="#fff" /></g>
              : <g><circle cx={CX} cy={CY} r={11 + (t > 30.2 ? 3 * Math.sin(t * 8) : 0)} fill="#fff" /><circle cx={CX} cy={CY} r="26" fill="none" stroke={GRN} strokeWidth="5" /></g>)}
            <text x="24" y="52" fontSize="30" fill="#fff" fillOpacity=".8" fontFamily={NUM} fontWeight="700">X-ray view (side)</text>
            <text x="876" y="52" fontSize="30" fill={AMB} textAnchor="end" fontFamily={NUM} fontWeight="700">{t >= 13.1 ? `C-arm ${arm}°` : ""}</text>
          </svg>
        </div>
        {/* panel B: cross section */}
        <div style={{ position: "absolute", left: 120, top: 890, width: 840, height: 523, border: `6px solid ${INK}`, borderRadius: 28, overflow: "hidden", background: "#10151a", boxShadow: "0 12px 40px rgba(0,0,0,.6)" }}>
          <svg viewBox="0 0 900 560" width="840" height="523">
            <rect x="0" y="0" width="900" height="95" fill="#8a5543" /><rect x="0" y="95" width="900" height="90" fill="#5b3a33" />
            {cut > 0 && <rect x={CX - 18} y="0" width="36" height={95 * cut} fill="#2a0c10" />}
            <circle cx={CX} cy="380" r="160" fill="#d9c9a3" /><circle cx={CX} cy="380" r="112" fill="#2a1a14" />
            <circle cx={CX} cy="380" r="100" fill="#c8ccd2" /><circle cx={CX} cy="380" r="64" fill="#10151a" />
            <rect x={CX - 18} y="270" width="36" height="60" fill="#10151a" /><rect x={CX - 18} y="430" width="36" height="60" fill="#10151a" />
            {show2 && <g stroke={AMB} strokeWidth="4" strokeDasharray="14 12" strokeDashoffset={-t * 60} opacity=".7"><line x1={CX - 62} y1="0" x2={CX - 62} y2="560" /><line x1={CX + 62} y1="0" x2={CX + 62} y2="560" /></g>}
            {drillOn > 0 && (
              <g opacity={drillOn}>
                <line x1={bx} y1={by} x2={CX} y2={dTipY} stroke="#9aa0a8" strokeWidth="16" strokeLinecap="round" />
                <line x1={bx} y1={by} x2={CX} y2={dTipY} stroke="#e8ebef" strokeWidth="5" strokeLinecap="round" />
                <circle cx={CX} cy={dTipY} r="9" fill={RED} />
              </g>
            )}
            <text x="24" y="52" fontSize="30" fill="#fff" fillOpacity=".9" fontFamily={NUM} fontWeight="700">Cross-section (from above)</text>
            <text x="24" y="150" fontSize="24" fill="#fff" fillOpacity=".7" fontFamily={NUM}>skin</text>
          </svg>
        </div>
        {/* dose bar */}
        {t >= 13.1 && t < 40.5 && (
          <div style={{ position: "absolute", left: 120, top: 1435, width: 840, height: 58, borderRadius: 29, border: `6px solid ${INK}`, background: "#1c1013", overflow: "hidden" }}>
            <div style={{ width: `${doseShown * 100}%`, height: "100%", background: `linear-gradient(90deg, ${AMB}, ${RED})` }} />
            <div style={{ position: "absolute", left: 20, top: 2, fontFamily: NUM, fontSize: 28, fontWeight: 800, color: "#fff" }}>☢️ radiation dose</div>
          </div>
        )}
      </div>
      {/* problem stat card */}
      {t >= 4.2 && t < 13.1 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 560 + 14 * Math.sin(t * 1.7), display: "flex", flexDirection: "column", alignItems: "center", gap: 20, transform: `scale(${back((t - 4.2) / 0.4)})` }}>
          <svg width="520" height="520" viewBox="0 0 520 520">
            <circle cx="260" cy="260" r="210" fill="none" stroke="#2a1014" strokeWidth="46" />
            <circle cx="260" cy="260" r="210" fill="none" stroke={t < 8.3 ? RED : AMB} strokeWidth="46" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 210 * 0.625 * stat} ${2 * Math.PI * 210}`} transform="rotate(-90 260 260)" />
            <text x="260" y="292" textAnchor="middle" fontSize="130" fontWeight="800" fill="#fff" fontFamily={NUM}>20/32</text>
          </svg>
          <div style={{ fontFamily: URDU, fontSize: 56, color: "#fff", direction: "rtl", fontWeight: 800, textShadow: "0 4px 12px #000" }}>پہلی کوشش میں کامیاب</div>
        </div>
      )}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.65) 100%)" }} />
      <div style={{ position: "absolute", top: 70, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        {chips.filter((c) => c.pos === "top").map((c, i) => <ChipEl key={i} t={t} c={c} />)}
      </div>
      <div style={{ position: "absolute", bottom: 190, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        {chips.filter((c) => c.pos === "bot").map((c, i) => <ChipEl key={i} t={t} c={c} />)}
      </div>
      <div style={{ position: "absolute", bottom: 36, left: 0, right: 0, textAlign: "center", color: "rgba(255,255,255,.85)", fontFamily: NUM, fontSize: 22 }}>{footer(t)}</div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 12, background: "rgba(255,255,255,.15)" }}>
        <div style={{ width: 1080 * clamp(t / 49), height: 12, background: RED }} />
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};
