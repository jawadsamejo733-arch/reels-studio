// "Doodle on a hook-plate X-ray" ~48 s reel. Hook: user-supplied unverified shoulder X-ray with stick-figure doodles (public/hp/shoulder.jpg), red glow on the plate.
// Real case: os acromiale & clavicle hook plate, BMC Musculoskeletal Disord 2021 (CC BY 4.0), PMC8609833. Times = Whisper times of projects/hook-plate/voice/take.wav.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";

export const HP_FRAMES = 1430;
const URDU = "'Noto Nastaliq Urdu', 'Noto Naskh Arabic', serif";
const NUM = "'Noto Sans', 'DejaVu Sans', sans-serif";
const INK = "#1a0508", AMB = "#ffb53a", RED = "#ff2a3d", GRN = "#3ddc84";
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const back = (x: number) => { const t = clamp(x), c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const ss = (x: number) => { const t = clamp(x); return t * t * t * (t * (t * 6 - 15) + 10); };

type Sc = { a: number; b: number; img: string; w: number; cx: number; cy: number; s: number; cx2: number; cy2: number; s2: number; user?: boolean; glow?: number; dim?: number };
const SCENES: Sc[] = [
  { a: 0, b: 4.95, img: "hp/shoulder.jpg", w: 1320, cx: 660, cy: 520, s: 0.818, cx2: 660, cy2: 520, s2: 0.85, user: true, glow: 0.9 },
  { a: 4.95, b: 11.7, img: "hp/shoulder.jpg", w: 1320, cx: 560, cy: 470, s: 1.2, cx2: 760, cy2: 470, s2: 1.5, user: true, glow: 0.85 },
  { a: 11.7, b: 21.6, img: "hp/shoulder.jpg", w: 1320, cx: 560, cy: 560, s: 1.05, cx2: 760, cy2: 600, s2: 1.15, user: true, glow: 0.7, dim: 0.8 },
  { a: 21.6, b: 27.1, img: "hp/c2.jpg", w: 708, cx: 354, cy: 117, s: 1.52, cx2: 354, cy2: 117, s2: 1.62 },
  { a: 27.1, b: 31.2, img: "hp/c2.jpg", w: 708, cx: 372, cy: 115, s: 3.1, cx2: 372, cy2: 115, s2: 3.4 },
  { a: 31.2, b: 36.3, img: "hp/c2.jpg", w: 708, cx: 130, cy: 80, s: 3.1, cx2: 160, cy2: 90, s2: 3.4 },
  { a: 36.3, b: 41.3, img: "hp/c3.jpg", w: 786, cx: 600, cy: 400, s: 1.7, cx2: 500, cy2: 400, s2: 1.4 },
  { a: 41.3, b: 48, img: "hp/shoulder.jpg", w: 1320, cx: 660, cy: 560, s: 0.95, cx2: 660, cy2: 560, s2: 1.05, user: true, glow: 0.4, dim: 0.45 },
];
type Chip = { a: number; b: number; text: string; bg: string; fg: string; size: number; pos: "top" | "bot" };
const CHIPS: Chip[] = [
  { a: 0.1, b: 4.95, text: "🎨 ایکس رے پر ڈرائنگ؟", bg: AMB, fg: INK, size: 74, pos: "top" },
  { a: 2.7, b: 4.95, text: "📲 دوست کو بھیجیں", bg: INK, fg: AMB, size: 66, pos: "bot" },
  { a: 5.0, b: 7.2, text: "⚠️ غیر تصدیق شدہ تصویر", bg: RED, fg: "#fff", size: 66, pos: "top" },
  { a: 7.3, b: 11.7, text: "🔩 ہُک والی پلیٹ", bg: INK, fg: "#fff", size: 72, pos: "top" },
  { a: 10.5, b: 11.7, text: "Clavicle Hook Plate", bg: AMB, fg: INK, size: 54, pos: "bot" },
  { a: 11.8, b: 14.0, text: "🦴 ہنسلی کی ہڈی کو تھامتی ہے", bg: RED, fg: "#fff", size: 56, pos: "top" },
  { a: 14.3, b: 17.6, text: "⤵️ ہُک: اکرومیئن کے نیچے", bg: INK, fg: "#fff", size: 60, pos: "top" },
  { a: 17.8, b: 21.6, text: "ہنسلی ٹوٹنا · کندھے کا جوڑ سرکنا", bg: GRN, fg: INK, size: 52, pos: "top" },
  { a: 21.7, b: 24.5, text: "⚠️ ہر مریض کو نہیں!", bg: AMB, fg: INK, size: 74, pos: "top" },
  { a: 24.0, b: 27.1, text: "✅ اصلی کیس", bg: GRN, fg: INK, size: 80, pos: "top" },
  { a: 24.9, b: 31.2, text: "👴 70 سال کا آدمی", bg: "#fff", fg: INK, size: 64, pos: "bot" },
  { a: 27.2, b: 31.2, text: "🧩 اکرومیئن کا حصہ جُڑا نہیں", bg: RED, fg: "#fff", size: 56, pos: "top" },
  { a: 31.3, b: 31.3 + 0.01, text: "", bg: INK, fg: "#fff", size: 10, pos: "top" },
  { a: 31.8, b: 36.3, text: "⚠️ ہُک پلیٹ اسے گھِس سکتی ہے", bg: RED, fg: "#fff", size: 54, pos: "top" },
  { a: 36.4, b: 38.8, text: "🔩 دوسری پلیٹ لگائی", bg: GRN, fg: INK, size: 70, pos: "top" },
  { a: 38.9, b: 41.3, text: "✅ 2 سال بعد: ہڈی جُڑ گئی", bg: INK, fg: "#fff", size: 58, pos: "top" },
  { a: 41.4, b: 45.5, text: "📊 1 سے 15 فیصد میں", bg: AMB, fg: INK, size: 74, pos: "top" },
  { a: 43.3, b: 45.5, text: "اکثر کوئی علامت نہیں", bg: INK, fg: "#fff", size: 60, pos: "bot" },
  { a: 45.6, b: 48, text: "📲 شیئر کریں", bg: "#fff", fg: INK, size: 86, pos: "top" },
];
const ChipEl: React.FC<{ t: number; c: Chip }> = ({ t, c }) => (
  <div style={{ transform: `scale(${back((t - c.a) / 0.3)})`, background: c.bg, color: c.fg, border: `7px solid ${INK}`, borderRadius: 44, padding: "2px 44px 20px",
    fontFamily: c.text.startsWith("Clavicle") ? NUM : URDU, fontSize: c.size, fontWeight: 800, direction: "rtl", lineHeight: 1.8, textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,.5)" }}>{c.text}</div>
);
const footer = (t: number) =>
  t >= 21.6 && t < 41.3 ? "Case: Sun et al., BMC Musculoskelet Disord 2021 (CC BY 4.0) · educational only"
  : t < 4.95 ? "Not verified · educational only"
  : "Unverified image · source unknown · educational only, not medical advice";

export const HpShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  const sc = SCENES.find((x) => t >= x.a && t < x.b) || SCENES[SCENES.length - 1];
  const u = clamp((t - sc.a) / (sc.b - sc.a));
  const s = lerp(sc.s, sc.s2, u), cx = lerp(sc.cx, sc.cx2, u), cy = lerp(sc.cy, sc.cy2, u);
  const L = 540 - cx * s, T = 960 - cy * s;
  const flash = SCENES.slice(1).some((x) => t >= x.a && t < x.a + 0.12) ? 0.45 : 0;
  const pulse = 0.6 + 0.4 * Math.sin(t * 6);
  const hook = t < 4.95;
  const scan = hook ? 0.08 + 0.92 * ss(t / 4.0) : 1;
  const chips = CHIPS.filter((c) => t >= c.a && t < c.b && c.text);
  const imgBox: React.CSSProperties = { position: "absolute", left: L, top: T, width: sc.w * s };
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, #3a0a12 0%, #090203 75%)", overflow: "hidden" }}>
      <Img src={staticFile(sc.img)} style={{ ...imgBox, filter: sc.user ? `brightness(${sc.dim ?? 0.95})` : undefined }} />
      {sc.user && (
        <Img src={staticFile("hp/mask.png")} style={{ ...imgBox, opacity: (sc.glow ?? 0.8) * (hook ? 1 : 0.7 + 0.3 * pulse),
          clipPath: hook ? `inset(0 ${100 - scan * 100}% 0 0)` : undefined, filter: `drop-shadow(0 0 ${6 * Math.min(s, 2.2)}px ${RED}) drop-shadow(0 0 2px ${RED})` }} />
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
        <div style={{ width: 1080 * clamp(t / 47.6), height: 12, background: RED }} />
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};
