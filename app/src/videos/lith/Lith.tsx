// "The stone baby: 3 real cases" ~71 s reel (lithopedion). Times = Whisper times of projects/lithopedion/voice/take.wav (OpenRadio Ahmad).
// Images (all CC BY): Medhi R et al. SpringerPlus 2014 (CC BY 2.0, PMC3979976); Gebresenbet FF et al. J Med Case Rep 2019 (CC BY 4.0, PMC6849196);
// Kryeziu A et al. Oxf Med Case Rep 2025 (CC BY 4.0, PMC12648519).
import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame } from "remotion";

export const LITH_FRAMES = 2130;
const URDU = "'Noto Nastaliq Urdu', 'Noto Naskh Arabic', serif";
const NUM = "'Noto Sans', 'DejaVu Sans', sans-serif";
const INK = "#1a0d10", AMB = "#ffb53a", RED = "#ff3b54", HL = "#ff8f9c", GRN = "#3ddc84";
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const back = (x: number) => { const t = clamp(x), c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

type Ring = { x: number; y: number; r: number; a: number; b: number };
type Sc = { a: number; b: number; img: string; w: number; cx: number; cy: number; s: number; cx2: number; cy2: number; s2: number; rings?: Ring[] };
const SCENES: Sc[] = [
  { a: 0, b: 6.9, img: "lith/c1.jpg", w: 600, cx: 300, cy: 400, s: 1.8, cx2: 190, cy2: 300, s2: 2.8, rings: [{ x: 140, y: 232, r: 170, a: 1.0, b: 6.9 }] },
  { a: 6.9, b: 26.0, img: "lith/c1.jpg", w: 600, cx: 190, cy: 300, s: 2.8, cx2: 150, cy2: 250, s2: 4.2, rings: [{ x: 140, y: 232, r: 190, a: 14.9, b: 19.8 }] },
  { a: 26.0, b: 29.2, img: "lith/c1b.jpg", w: 600, cx: 300, cy: 315, s: 1.8, cx2: 300, cy2: 322, s2: 1.86 },
  { a: 29.2, b: 36.8, img: "lith/c2a.jpg", w: 310, cx: 155, cy: 190, s: 3.48, cx2: 155, cy2: 200, s2: 4.0 },
  { a: 36.8, b: 40.6, img: "lith/c2b.jpg", w: 391, cx: 195, cy: 130, s: 2.76, cx2: 195, cy2: 130, s2: 3.1 },
  { a: 40.6, b: 45.4, img: "lith/c3x.jpg", w: 750, cx: 385, cy: 330, s: 1.9, cx2: 385, cy2: 400, s2: 2.4, rings: [{ x: 385, y: 445, r: 200, a: 42.0, b: 45.4 }] },
  { a: 45.4, b: 51.0, img: "lith/c3c.jpg", w: 200, cx: 100, cy: 74, s: 5.4, cx2: 100, cy2: 80, s2: 5.9, rings: [{ x: 108, y: 92, r: 220, a: 46.2, b: 51.0 }] },
  { a: 51.0, b: 54.0, img: "lith/c3j.jpg", w: 200, cx: 100, cy: 74, s: 5.4, cx2: 100, cy2: 74, s2: 5.8 },
];
const CLOSE = 54.0;
type Chip = { a: number; b: number; text: string; bg: string; fg: string; size: number; pos: "top" | "bot"; en?: string };
const CHIPS: Chip[] = [
  { a: 0.1, b: 3.4, text: "تیر کا نشان: یہ کیا ہے؟ 🤔", bg: "#fff", fg: INK, size: 70, pos: "top" },
  { a: 3.5, b: 6.9, text: "ہڈی؟ پتھر؟ یا کچھ اور؟", bg: AMB, fg: INK, size: 70, pos: "bot" },
  { a: 7.2, b: 12.0, text: "👩 20 سال کی عورت", bg: "#fff", fg: INK, size: 76, pos: "top" },
  { a: 9.5, b: 12.6, text: "💍 شادی کو 2 سال، بچہ نہیں", bg: INK, fg: "#fff", size: 58, pos: "bot" },
  { a: 12.8, b: 14.8, text: "🩻 پیٹ کا ایکس رے", bg: INK, fg: "#fff", size: 62, pos: "bot" },
  { a: 14.9, b: 19.4, text: "💀 کھوپڑی کا سایہ!", bg: AMB, fg: INK, size: 84, pos: "top" },
  { a: 16.1, b: 19.4, text: "⏳ ڈیڑھ سال پہلے: ایک مہینہ رکا", bg: INK, fg: "#fff", size: 54, pos: "bot" },
  { a: 19.5, b: 23.4, text: "🔊 الٹراساؤنڈ: 17 ہفتے کا بچہ", bg: "#fff", fg: INK, size: 62, pos: "top" },
  { a: 23.5, b: 26.0, text: "🪨 کیلشیم جم کر پتھر جیسا", bg: RED, fg: "#fff", size: 62, pos: "top" },
  { a: 26.2, b: 29.2, text: "🦴 پورا ڈھانچہ نکلا", bg: GRN, fg: INK, size: 80, pos: "top" },
  { a: 29.7, b: 33.4, text: "👵 55 سال کی عورت", bg: "#fff", fg: INK, size: 76, pos: "top" },
  { a: 31.8, b: 35.0, text: "⏱️ 22 سال پہلے ڈیلیوری رکی", bg: INK, fg: "#fff", size: 58, pos: "bot" },
  { a: 34.6, b: 36.8, text: "💔 بچہ پیٹ کے اندر مر گیا", bg: RED, fg: "#fff", size: 60, pos: "top" },
  { a: 36.9, b: 40.5, text: "🩻 سی ٹی: بچے کی ہڈیاں!", bg: AMB, fg: INK, size: 74, pos: "top" },
  { a: 41.2, b: 45.2, text: "👵 70 سال کی عورت", bg: "#fff", fg: INK, size: 76, pos: "top" },
  { a: 43.0, b: 46.2, text: "😣 صرف کمر کا درد", bg: INK, fg: "#fff", size: 64, pos: "bot" },
  { a: 46.2, b: 48.6, text: "⚪ گول، سخت سایہ", bg: AMB, fg: INK, size: 70, pos: "top" },
  { a: 48.7, b: 51.8, text: "💀 کھوپڑی جیسی دیوار", bg: RED, fg: "#fff", size: 72, pos: "top" },
  { a: 52.0, b: 54.0, text: "🕰️ 20 سال سے پرانا", bg: GRN, fg: INK, size: 70, pos: "top" },
];
const CLOSE_CHIPS: Chip[] = [
  { a: 54.1, b: 58.6, text: "🪨 لیتھوپیڈیئن", bg: AMB, fg: INK, size: 86, pos: "top", en: "Lithopedion = “stone child” (Greek)" },
  { a: 58.8, b: 62.0, text: "📚 400 سال، تقریباً 330 کیس", bg: "#fff", fg: INK, size: 64, pos: "top" },
  { a: 62.2, b: 65.6, text: "🏥 بار بار درد؟ ڈاکٹر کو دکھائیں", bg: RED, fg: "#fff", size: 58, pos: "top" },
  { a: 65.8, b: 71.0, text: "📲 شیئر کریں", bg: "#fff", fg: INK, size: 88, pos: "top" },
  { a: 68.4, b: 71.0, text: "کیا پہلے سنا تھا؟ 👇", bg: INK, fg: AMB, size: 58, pos: "bot" },
];

const ChipEl: React.FC<{ t: number; c: Chip }> = ({ t, c }) => (
  <div style={{ transform: `scale(${back((t - c.a) / 0.3)})`, background: c.bg, color: c.fg, border: `7px solid ${INK}`, borderRadius: 44, padding: "2px 44px 20px",
    fontFamily: URDU, fontSize: c.size, fontWeight: 800, direction: "rtl", lineHeight: 1.8, textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,.5)" }}>
    {c.text}
    {c.en && <div style={{ fontFamily: NUM, fontSize: 34, color: HL, lineHeight: 1.2, marginTop: -6, direction: "ltr" }}>{c.en}</div>}
  </div>
);

const Box: React.FC<{ top: number; label: string; img: string; w: number; cx: number; cy: number; s: number }> = ({ top, label, img, w, cx, cy, s }) => (
  <div style={{ position: "absolute", left: 40, top, width: 1000, height: 440, borderRadius: 34, overflow: "hidden", border: `7px solid ${AMB}`, boxShadow: "0 0 40px rgba(255,181,58,.35)", background: "#000" }}>
    <Img src={staticFile(img)} style={{ position: "absolute", width: w * s, left: 500 - cx * s, top: 220 - cy * s }} />
    <div style={{ position: "absolute", left: 18, top: 10, background: INK, color: AMB, border: `5px solid ${AMB}`, borderRadius: 20, padding: "0 26px 4px", fontFamily: NUM, fontWeight: 900, fontSize: 54 }}>{label}</div>
  </div>
);

export const LithShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  const close = t >= CLOSE;
  const sc = SCENES.find((x) => t >= x.a && t < x.b);
  const u = sc ? clamp((t - sc.a) / (sc.b - sc.a)) : 0;
  const s = sc ? lerp(sc.s, sc.s2, u) : 1, cx = sc ? lerp(sc.cx, sc.cx2, u) : 0, cy = sc ? lerp(sc.cy, sc.cy2, u) : 0;
  const flash = [26.0, 29.2, 36.8, 40.6, 45.4, 51.0, 54.0].some((x) => t >= x && t < x + 0.12) ? 0.5 : 0;
  const pulse = 1 + 0.07 * Math.sin(t * 9);
  const cu = clamp((t - CLOSE) / 17);
  const chips = (close ? CLOSE_CHIPS : CHIPS).filter((c) => t >= c.a && t < c.b);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, #0b2f5a 0%, #050d1c 75%)", overflow: "hidden" }}>
      {sc && !close && <Img src={staticFile(sc.img)} style={{ position: "absolute", width: sc.w * s, left: 540 - cx * s, top: 960 - cy * s }} />}
      {!close && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.65) 100%)" }} />}
      {close && (<>
        <Box top={290} label="1" img="lith/c1.jpg" w={600} cx={135} cy={230} s={lerp(2.5, 3.0, cu)} />
        <Box top={760} label="2" img="lith/c2a.jpg" w={310} cx={150} cy={215} s={lerp(3.2, 3.6, cu)} />
        <Box top={1230} label="3" img="lith/c3c.jpg" w={200} cx={100} cy={74} s={lerp(5.0, 5.5, cu)} />
      </>)}
      {sc && !close && (sc.rings || []).filter((r) => t >= r.a && t < r.b).map((r, i) => (
        <div key={i} style={{ position: "absolute", left: 540 + (r.x - cx) * s - r.r * pulse, top: 960 + (r.y - cy) * s - r.r * pulse, width: 2 * r.r * pulse, height: 2 * r.r * pulse, borderRadius: "50%", border: `8px solid ${AMB}`, boxShadow: `0 0 30px ${AMB}` }} />
      ))}
      <div style={{ position: "absolute", top: 70, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        {chips.filter((c) => c.pos === "top").map((c, i) => <ChipEl key={i} t={t} c={c} />)}
      </div>
      <div style={{ position: "absolute", bottom: 190, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        {chips.filter((c) => c.pos === "bot").map((c, i) => <ChipEl key={i} t={t} c={c} />)}
      </div>
      <div style={{ position: "absolute", bottom: 36, left: 0, right: 0, textAlign: "center", color: "rgba(255,255,255,.7)", fontFamily: NUM, fontSize: 21 }}>
        Images: Medhi 2014 (CC BY 2.0) · Gebresenbet 2019 · Kryeziu 2025 (CC BY 4.0) · educational only
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};

// Hook variant: 3 s opening on a user-supplied image (credit + "not verified" note), then the full reel.
export const LITHHOOK_FRAMES = LITH_FRAMES + 90;
export const LithHookShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  const z = 1 + 0.12 * clamp(t / 3);
  return (
    <AbsoluteFill style={{ background: "#050d1c" }}>
      <Sequence from={90}><LithShort /></Sequence>
      {f < 90 && (
        <AbsoluteFill style={{ background: "#050d1c", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, overflow: "hidden" }}>
            <Img src={staticFile("lith/hook.jpg")} style={{ position: "absolute", width: 1280 * 0.84 * z, left: Math.max(1080 - 1280 * 0.84 * z, Math.min(0, 540 - 965 * 0.84 * z)), top: (1920 - 1430 * 0.84 * z) / 2 }} />
          </div>
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.65) 100%)" }} />
          <div style={{ position: "absolute", top: 90, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div style={{ transform: `scale(${back(t / 0.3)})`, background: AMB, color: INK, border: `7px solid ${INK}`, borderRadius: 44, padding: "2px 44px 20px", fontFamily: URDU, fontSize: 84, fontWeight: 800, direction: "rtl", lineHeight: 1.8, boxShadow: "0 10px 30px rgba(0,0,0,.5)" }}>😳 پیٹ میں کیا ہے؟</div>
          </div>
          <div style={{ position: "absolute", bottom: 36, left: 0, right: 0, textAlign: "center", color: "rgba(255,255,255,.85)", fontFamily: NUM, fontSize: 24 }}>
            Image credit: Dr Basharat Pandit · not independently verified as a real case
          </div>
          <AbsoluteFill style={{ background: "#fff", opacity: f >= 86 ? 0.5 : 0 }} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
