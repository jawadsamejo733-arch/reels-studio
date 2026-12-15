// "Stone baby (lithopedion)" 11 s share reel.
// CT / 3D CT: Fig. 1, "Lithopedion in a Geriatric Patient", Rev Bras Ginecol Obstet 2018/19 (CC BY).
// Axial CT: Fig. 1b, "A 50-year-old refugee woman with a lithopedion and a lifetime of trauma", BMC Womens Health 2023 (CC BY).
// "<300 cases since 1582": Gebresenbet et al., J Med Case Rep 2019;13:330 (CC BY 4.0).
// Times = Whisper times of projects/stone-baby2/voice/take_final.wav (OpenRadio Ahmad).
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";

export const STONEBABY_FRAMES = 342;
const URDU = "'Noto Nastaliq Urdu', 'Noto Naskh Arabic', serif";
const NUM = "'Noto Sans', 'DejaVu Sans', sans-serif";
const INK = "#1a0d10", AMB = "#ffb53a", RED = "#ff3b54", HL = "#ff8f9c";
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const back = (x: number) => { const t = clamp(x), c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

const SCENES = [
  { a: 0, b: 3.28, img: "stonebaby/a.jpg", w: 800, cx: 218, cy: 213, s: 4.5, s2: 4.9 },
  { a: 3.28, b: 5.42, img: "stonebaby/a.jpg", w: 800, cx: 520, cy: 213, s: 4.5, s2: 4.9 },
  { a: 5.42, b: 7.64, img: "stonebaby/b.jpg", w: 708, cx: 517, cy: 370, s: 2.8, s2: 3.05, clip: [330, 216, 706, 524] as number[] },
  { a: 7.64, b: 99, img: "stonebaby/b.jpg", w: 708, cx: 517, cy: 370, s: 2.8, s2: 2.9, clip: [330, 216, 706, 524] as number[] },
];
const END = 11.4;

const Chip: React.FC<{ t: number; t0: number; bg: string; fg: string; size: number; children: React.ReactNode }> = ({ t, t0, bg, fg, size, children }) =>
  t < t0 ? null : (
    <div style={{ transform: `scale(${back((t - t0) / 0.3)})`, background: bg, color: fg, border: `7px solid ${INK}`, borderRadius: 44, padding: "2px 44px 20px",
      fontFamily: URDU, fontSize: size, fontWeight: 800, direction: "rtl", lineHeight: 1.8, textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,.5)" }}>{children}</div>
  );

export const StoneBabyShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  const sc = SCENES.find((x) => t >= x.a && t < x.b)!;
  const u = clamp((t - sc.a) / (Math.min(sc.b, END) - sc.a));
  const s = sc.s + (sc.s2 - sc.s) * u;
  const flash = SCENES.some((x) => x.a > 0 && t >= x.a && t < x.a + 0.12) ? 0.5 : 0;
  const dim = t >= 7.64 ? 0.45 : 1;
  const pulse = 1 + 0.07 * Math.sin(t * 9);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {"clip" in sc && sc.clip ? (
        <div style={{ position: "absolute", left: 540 - (sc.cx - sc.clip[0]) * s, top: 960 - (sc.cy - sc.clip[1]) * s, width: (sc.clip[2] - sc.clip[0]) * s, height: (sc.clip[3] - sc.clip[1]) * s, overflow: "hidden", opacity: dim }}>
          <Img src={staticFile(sc.img)} style={{ position: "absolute", width: sc.w * s, left: -sc.clip[0] * s, top: -sc.clip[1] * s }} />
        </div>
      ) : (
        <Img src={staticFile(sc.img)} style={{ position: "absolute", width: sc.w * s, left: 540 - sc.cx * s, top: 960 - sc.cy * s, opacity: dim }} />
      )}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.7) 100%)" }} />
      {t >= 1.5 && t < 3.28 && <div style={{ position: "absolute", left: 540 + (218 - 218) * s - 150 * pulse + 0, top: 960 + (339 - 213) * s - 150 * pulse, width: 300 * pulse, height: 300 * pulse, borderRadius: "50%", border: `8px solid ${AMB}`, boxShadow: `0 0 30px ${AMB}` }} />}
      <div style={{ position: "absolute", top: 120, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        {t < 3.28 && <Chip t={t} t0={0.1} bg="#fff" fg={INK} size={72}>برسوں تک پیٹ میں مردہ بچہ</Chip>}
        {t >= 3.28 && t < 7.64 && <Chip t={t} t0={4.2} bg={AMB} fg={INK} size={96}>🪨 پتھر بن گیا!</Chip>}
        {t >= 7.64 && <Chip t={t} t0={7.7} bg="#fff" fg={INK} size={76}>📲 دوست کو بھیجیں</Chip>}
      </div>
      <div style={{ position: "absolute", bottom: 230, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        {t >= 6.5 && t < 7.64 && <><Chip t={t} t0={6.5} bg={INK} fg="#fff" size={70}>لیتھوپیڈین</Chip><div style={{ fontFamily: NUM, fontSize: 40, color: HL, fontWeight: 800 }}>Lithopedion: "stone baby"</div></>}
        {t >= 8.36 && <><Chip t={t} t0={8.36} bg={RED} fg="#fff" size={78}>300 سے کم کیس</Chip><div style={{ fontFamily: NUM, fontSize: 40, color: HL, fontWeight: 800 }}>Fewer than 300 cases reported</div></>}
        {t >= 9.76 && <div style={{ transform: `scale(${back((t - 9.76) / 0.3)})`, background: RED, color: "#fff", border: `7px solid ${INK}`, borderRadius: 40, padding: "8px 40px", fontFamily: NUM, fontWeight: 900, fontSize: 54, marginTop: 14 }}>Send to a friend 📲</div>}
      </div>
      <div style={{ position: "absolute", bottom: 40, left: 0, right: 0, textAlign: "center", color: "rgba(255,255,255,.7)", fontFamily: NUM, fontSize: 21, padding: "0 30px" }}>
        CT images: Rev Bras Ginecol Obstet (CC BY) · BMC Womens Health 2023 (CC BY) · cases: Gebresenbet et al., J Med Case Rep 2019 · educational only
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};
