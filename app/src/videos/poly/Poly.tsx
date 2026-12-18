// "Is this X-ray real?" ~58 s reel. Hook: user-supplied unverified full-body image (public/poly/body.jpg) + red glow mask of the metal.
// Then 4 signs why it looks AI-generated, then 3 real CC BY case reports (Mahmood et al. Cureus 2026 PMC13380328; JCM 2026 PMC13302543; Chilala et al. Front Surg 2026 PMC13817232).
// Times = Whisper times of projects/poly-hook/voice/take.wav (OpenRadio Ahmad).
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";

export const POLY_FRAMES = 1740;
const URDU = "'Noto Nastaliq Urdu', 'Noto Naskh Arabic', serif";
const NUM = "'Noto Sans', 'DejaVu Sans', sans-serif";
const INK = "#1a0508", AMB = "#ffb53a", RED = "#ff2a3d", HL = "#ff8f9c", GRN = "#3ddc84";
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const back = (x: number) => { const t = clamp(x), c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const ss = (x: number) => { const t = clamp(x); return t * t * t * (t * (t * 6 - 15) + 10); };

type Box = [number, number, number, number];
type Sc = { a: number; b: number; img: string; w: number; cx: number; cy: number; s: number; cx2: number; cy2: number; s2: number; body?: boolean; boxes?: Box[] };
const BW = 1320, BH = 1621;
const SCENES: Sc[] = [
  { a: 0, b: 4.3, img: "poly/body.jpg", w: BW, cx: 660, cy: 538, s: 0.818, cx2: 660, cy2: 538, s2: 0.84, body: true },
  { a: 4.3, b: 9.0, img: "poly/body.jpg", w: BW, cx: 215, cy: 830, s: 2.2, cx2: 235, cy2: 800, s2: 2.5, body: true },
  { a: 9.0, b: 13.9, img: "poly/body.jpg", w: BW, cx: 260, cy: 300, s: 2.4, cx2: 1000, cy2: 330, s2: 2.4, body: true },
  { a: 13.9, b: 17.9, img: "poly/body.jpg", w: BW, cx: 660, cy: 130, s: 2.4, cx2: 660, cy2: 640, s2: 1.5, body: true, boxes: [[280, 0, 600, 100], [740, 20, 1060, 110]] },
  { a: 17.9, b: 23.6, img: "poly/body.jpg", w: BW, cx: 660, cy: 810, s: 1.1, cx2: 660, cy2: 810, s2: 1.2, body: true },
  { a: 29.6, b: 35.7, img: "poly/c1.jpg", w: 750, cx: 375, cy: 218, s: 1.44, cx2: 375, cy2: 218, s2: 1.6 },
  { a: 35.7, b: 40.9, img: "poly/c2a.jpg", w: 699, cx: 349, cy: 560, s: 1.45, cx2: 480, cy2: 620, s2: 1.6 },
  { a: 40.9, b: 45.9, img: "poly/c2b.jpg", w: 686, cx: 343, cy: 387, s: 1.5, cx2: 343, cy2: 387, s2: 1.62 },
  { a: 45.9, b: 52.7, img: "poly/c3.jpg", w: 1600, cx: 400, cy: 600, s: 1.3, cx2: 1200, cy2: 560, s2: 1.3 },
  { a: 52.7, b: 58, img: "poly/body.jpg", w: BW, cx: 660, cy: 810, s: 1.0, cx2: 660, cy2: 810, s2: 1.08, body: true },
];
type Chip = { a: number; b: number; text: string; bg: string; fg: string; size: number; pos: "top" | "bot" };
const CHIPS: Chip[] = [
  { a: 2.2, b: 4.3, text: "📲 دوست کو بھیجیں", bg: AMB, fg: INK, size: 74, pos: "bot" },
  { a: 4.4, b: 9.0, text: "🤖 ① آؤٹ لائن بہت چکنا", bg: RED, fg: "#fff", size: 72, pos: "top" },
  { a: 9.1, b: 13.9, text: "🔢 ② نمبر، ڈایاگرام جیسے", bg: RED, fg: "#fff", size: 70, pos: "top" },
  { a: 14.0, b: 17.9, text: "🪞 ③ دونوں طرف ایک جیسے", bg: RED, fg: "#fff", size: 66, pos: "top" },
  { a: 18.0, b: 23.6, text: "❌ ④ کوئی حوالہ نہیں", bg: RED, fg: "#fff", size: 74, pos: "top" },
  { a: 21.0, b: 23.6, text: "اسے اصلی نہ سمجھیں", bg: INK, fg: "#fff", size: 66, pos: "bot" },
  { a: 29.6, b: 35.7, text: "1️⃣ دوسری منزل سے گرا", bg: GRN, fg: INK, size: 70, pos: "top" },
  { a: 31.4, b: 35.7, text: "🦴 کھلا بازو + کہنی", bg: INK, fg: "#fff", size: 64, pos: "bot" },
  { a: 35.7, b: 45.9, text: "2️⃣ ٹکر کا حادثہ", bg: GRN, fg: INK, size: 74, pos: "top" },
  { a: 38.3, b: 42.3, text: "🦴 کولہے کی گیند ٹوٹی", bg: INK, fg: "#fff", size: 64, pos: "bot" },
  { a: 44.0, b: 45.9, text: "🔄 نیا کولہا", bg: RED, fg: "#fff", size: 66, pos: "bot" },
  { a: 45.9, b: 52.7, text: "3️⃣ ہاتھ کے بل گرا", bg: GRN, fg: INK, size: 74, pos: "top" },
  { a: 48.6, b: 52.7, text: "🦴 کلائی + کہنی سرکی", bg: INK, fg: "#fff", size: 64, pos: "bot" },
  { a: 52.8, b: 58, text: "📲 شیئر کریں", bg: "#fff", fg: INK, size: 86, pos: "top" },
  { a: 54.8, b: 58, text: "پہلی تصویر کیسی لگی؟ 👇", bg: INK, fg: AMB, size: 60, pos: "bot" },
];
const ChipEl: React.FC<{ t: number; c: Chip }> = ({ t, c }) => (
  <div style={{ transform: `scale(${back((t - c.a) / 0.3)})`, background: c.bg, color: c.fg, border: `7px solid ${INK}`, borderRadius: 44, padding: "2px 44px 20px",
    fontFamily: URDU, fontSize: c.size, fontWeight: 800, direction: "rtl", lineHeight: 1.8, textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,.5)" }}>{c.text}</div>
);
const footer = (t: number) =>
  t < 4.3 ? "Not verified · educational only"
  : t < 29.6 ? "Unverified image · possibly AI-generated · educational only"
  : t < 35.7 ? "Case 1: Mahmood et al., Cureus 2026 (CC BY 4.0) · educational only"
  : t < 45.9 ? "Case 2: J Clin Med 2026, PMC13302543 (CC BY 4.0) · educational only"
  : t < 52.7 ? "Case 3: Chilala et al., Front Surg 2026 (CC BY 4.0) · educational only"
  : "Unverified image · possibly AI-generated · educational only";

export const PolyShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  const gap = t >= 23.6 && t < 29.6;
  const sc = SCENES.find((x) => t >= x.a && t < x.b) || SCENES[SCENES.length - 1];
  const u = clamp((t - sc.a) / (sc.b - sc.a));
  const s = lerp(sc.s, sc.s2, u), cx = lerp(sc.cx, sc.cx2, u), cy = lerp(sc.cy, sc.cy2, u);
  const L = 540 - cx * s, T = 960 - cy * s;
  const flash = SCENES.slice(1).some((x) => t >= x.a && t < x.a + 0.12) ? 0.45 : 0;
  const pulse = 0.55 + 0.45 * Math.sin(t * 6);
  const scan = t < 4.3 ? 0.05 + 0.95 * ss(t / 3.6) : 1;
  const chips = CHIPS.filter((c) => t >= c.a && t < c.b);
  const hook = t < 4.3;
  const imgBox: React.CSSProperties = { position: "absolute", left: L, top: T, width: sc.w * s };
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, #3a0a12 0%, #090203 75%)", overflow: "hidden" }}>
      {!gap && <Img src={staticFile(sc.img)} style={{ ...imgBox, filter: sc.body ? `brightness(${hook ? 0.8 : 0.85})` : undefined }} />}
      {!gap && sc.body && (
        <Img src={staticFile("poly/mask.png")} style={{ ...imgBox, opacity: hook ? 0.9 : t >= 13.9 && t < 17.9 ? 0.95 : 0.4 + 0.25 * pulse,
          clipPath: hook ? `inset(0 0 ${100 - scan * 100}% 0)` : undefined, filter: `drop-shadow(0 0 ${8 * Math.min(s, 2.4)}px ${RED}) drop-shadow(0 0 3px ${RED})` }} />
      )}
      {!gap && (sc.boxes || []).map((b, i) => (
        <div key={i} style={{ position: "absolute", left: L + b[0] * s - 14, top: T + b[1] * s - 14, width: (b[2] - b[0]) * s + 28, height: (b[3] - b[1]) * s + 28,
          border: `7px dashed ${RED}`, borderRadius: 22, boxShadow: `0 0 26px ${RED}`, opacity: pulse + 0.4 }} />
      ))}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.65) 100%)" }} />
      {hook && (
        <div style={{ position: "absolute", top: 70, left: 0, right: 0, textAlign: "center", fontFamily: URDU, direction: "rtl", fontSize: 118, lineHeight: 1.7, fontWeight: 900, color: RED,
          textShadow: `0 0 18px ${RED}, 0 0 46px ${RED}, 0 4px 0 #000`, transform: `scale(${0.9 + 0.1 * back(t / 0.3)})` }}>اس تصویر میں<br />4 غلطیاں! 🔍</div>
      )}
      {gap && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 36, transform: `scale(${1 + 0.012 * (t - 23.6)})` }}>
          <div style={{ fontFamily: URDU, direction: "rtl", fontSize: 108, fontWeight: 900, lineHeight: 1.7, color: RED, textAlign: "center", textShadow: `0 0 20px ${RED}, 0 0 50px ${RED}`, transform: `scale(${back((t - 23.7) / 0.35)})` }}>اب دیکھیں:<br />3 اصلی کیس</div>
          <div style={{ fontFamily: NUM, fontSize: 44, fontWeight: 800, color: "#fff", textAlign: "center", transform: `scale(${back((t - 24.8) / 0.3)})` }}>Real published case reports<br />(CC BY 4.0)</div>
          <div style={{ display: "flex", gap: 24 }}>
            {["poly/c1.jpg", "poly/c2a.jpg", "poly/c3.jpg"].map((p, i) => (
              <Img key={p} src={staticFile(p)} style={{ width: 300, height: 380, objectFit: "cover", border: `6px solid ${RED}`, borderRadius: 24, boxShadow: `0 0 30px ${RED}`, transform: `scale(${back((t - 25.5 - i * 0.5) / 0.35)})` }} />
            ))}
          </div>
        </AbsoluteFill>
      )}
      <div style={{ position: "absolute", top: 70, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        {chips.filter((c) => c.pos === "top").map((c, i) => <ChipEl key={i} t={t} c={c} />)}
      </div>
      <div style={{ position: "absolute", bottom: 190, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        {chips.filter((c) => c.pos === "bot").map((c, i) => <ChipEl key={i} t={t} c={c} />)}
      </div>
      <div style={{ position: "absolute", bottom: 36, left: 0, right: 0, textAlign: "center", color: "rgba(255,255,255,.85)", fontFamily: NUM, fontSize: 22 }}>{footer(t)}</div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 12, background: "rgba(255,255,255,.15)" }}>
        <div style={{ width: 1080 * clamp(t / 57.7), height: 12, background: RED }} />
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};
