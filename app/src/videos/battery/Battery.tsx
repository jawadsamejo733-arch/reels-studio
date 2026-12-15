// "Coin or button battery?" 11 s child-safety share reel.
// X-rays + battery photo: Baharudin S, Gendeh BS, Teh HS et al. "Neck Radiograph Halo Sign: Do Not Be Fooled". Cureus 2023;15(5) (CC BY 3.0).
// Times = Whisper times of projects/battery/voice/take_final.wav (OpenRadio Ahmad).
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";

export const BATTERY_FRAMES = 340;
const URDU = "'Noto Nastaliq Urdu', 'Noto Naskh Arabic', serif";
const NUM = "'Noto Sans', 'DejaVu Sans', sans-serif";
const INK = "#1a0d10", HL = "#ff8f9c", AMB = "#ffb53a", RED = "#ff3b54";
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const back = (x: number) => { const t = clamp(x), c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

// scene = which image/crop. cx,cy = centre in source px, s = screen px per source px.
const SCENES = [
  { a: 0, b: 3.44, img: "battery/i03.jpg", w: 750, cx: 165, cy: 234, s: 4.09, s2: 4.4 },
  { a: 3.44, b: 6.78, img: "battery/i03.jpg", w: 750, cx: 155, cy: 235, s: 6.4, s2: 7.0 },
  { a: 6.78, b: 9.22, img: "battery/i04.jpg", w: 750, cx: 575, cy: 232, s: 3.4, s2: 3.7 },
  { a: 9.22, b: 99, img: "battery/i03.jpg", w: 750, cx: 165, cy: 234, s: 4.09, s2: 4.2 },
];

const Chip: React.FC<{ t: number; t0: number; bg: string; fg: string; size: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ t, t0, bg, fg, size, children, style }) =>
  t < t0 ? null : (
    <div style={{ transform: `scale(${back((t - t0) / 0.3)})`, background: bg, color: fg, border: `7px solid ${INK}`, borderRadius: 44, padding: "2px 44px 20px",
      fontFamily: URDU, fontSize: size, fontWeight: 800, direction: "rtl", lineHeight: 1.8, textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,.5)", ...style }}>{children}</div>
  );

export const BatteryShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  const sc = SCENES.find((x) => t >= x.a && t < x.b)!;
  const u = clamp((t - sc.a) / (Math.min(sc.b, 11.3) - sc.a));
  const s = sc.s + (sc.s2 - sc.s) * u;
  const flash = SCENES.some((x) => x.a > 0 && t >= x.a && t < x.a + 0.12) ? 0.55 : 0;
  const pulse = 1 + 0.08 * Math.sin(t * 9);
  const dim = t >= 9.22 ? 0.4 : 1;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Img src={staticFile(sc.img)} style={{ position: "absolute", width: sc.w * s, left: 540 - sc.cx * s, top: 960 - sc.cy * s, opacity: dim, filter: t >= 6.78 && t < 9.22 ? "none" : "contrast(1.05)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.65) 100%)" }} />
      {/* ring highlight on the object */}
      {t >= 1.6 && t < 6.78 && (() => {
        const big = t >= 3.44, r = big ? 150 : 100, cx = 540 + (155 - sc.cx) * s, cy = 960 + (235 - sc.cy) * s;
        return (<>
          <div style={{ position: "absolute", left: cx - r * pulse, top: cy - r * pulse, width: 2 * r * pulse, height: 2 * r * pulse, borderRadius: "50%", border: `8px solid ${AMB}`, boxShadow: `0 0 30px ${AMB}` }} />
          {t >= 3.9 && <div style={{ position: "absolute", left: cx - r * 0.72, top: cy - r * 0.72, width: 1.44 * r, height: 1.44 * r, borderRadius: "50%", border: `7px solid ${HL}`, boxShadow: `0 0 24px ${HL}` }} />}
        </>);
      })()}
      {/* top chips */}
      <div style={{ position: "absolute", top: 120, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        {t < 3.44 && <Chip t={t} t0={0.1} bg="#fff" fg={INK} size={84}>🪙 یا 🔋؟</Chip>}
        {t >= 3.44 && t < 6.78 && <Chip t={t} t0={3.44} bg={AMB} fg={INK} size={72}>ڈبل رنگ والا سایہ</Chip>}
        {t >= 6.78 && t < 9.22 && <Chip t={t} t0={6.9} bg={RED} fg="#fff" size={110}>⏱️ 2 گھنٹے!</Chip>}
        {t >= 9.22 && <Chip t={t} t0={9.22} bg="#fff" fg={INK} size={76}>📲 ہر ماں کو بھیجیں</Chip>}
      </div>
      {/* bottom chips */}
      <div style={{ position: "absolute", bottom: 210, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        {t >= 2.36 && t < 3.44 && <Chip t={t} t0={2.36} bg={INK} fg="#fff" size={64}>دونوں گول! 🤔</Chip>}
        {t >= 5.2 && t < 6.78 && <Chip t={t} t0={5.2} bg={INK} fg={HL} size={64}>🔋 بٹن سیل ہو سکتا ہے</Chip>}
        {t >= 7.76 && t < 9.22 && <Chip t={t} t0={7.76} bg={INK} fg="#fff" size={62}>گلا جلا دیتا ہے</Chip>}
        {t >= 9.62 && <div style={{ transform: `scale(${back((t - 9.62) / 0.3)})`, background: RED, color: "#fff", border: `7px solid ${INK}`, borderRadius: 40, padding: "8px 40px", fontFamily: NUM, fontWeight: 900, fontSize: 54 }}>Send to every parent 📲</div>}
      </div>
      <div style={{ position: "absolute", bottom: 40, left: 0, right: 0, textAlign: "center", color: "rgba(255,255,255,.7)", fontFamily: NUM, fontSize: 24 }}>
        X-rays: Baharudin et al., Cureus 2023 (CC BY) · educational only · any swallowed battery = emergency
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};
