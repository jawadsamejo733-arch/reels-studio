// "What is in this X-ray?" 10 s object-guessing share reel.
// Controller, helicopter: SarahCartwright, CC BY-SA 2.0. Laptop: Avatar1337, CC0. Car: Mirddincom, CC BY-SA 4.0 (Wikimedia Commons).
// Times = Whisper times of projects/objects/voice/take_final.wav (OpenRadio Ahmad).
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";

export const OBJECTS_FRAMES = 320;
const URDU = "'Noto Nastaliq Urdu', 'Noto Naskh Arabic', serif";
const NUM = "'Noto Sans', 'DejaVu Sans', sans-serif";
const INK = "#1a0d10", AMB = "#ffb53a", RED = "#ff3b54", HL = "#ff8f9c";
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const back = (x: number) => { const t = clamp(x), c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

const ITEMS = [
  { a: 0, b: 2.58, img: "ctl", h: 1000, pos: "50% 50%", reveal: 2.0, name: "🎮 گیم کنٹرولر", en: "Game controller" },
  { a: 2.58, b: 4.24, img: "lap", h: 1000, pos: "50% 50%", reveal: 3.22, name: "💻 لیپ ٹاپ", en: "Laptop" },
  { a: 4.24, b: 6.76, img: "heli", h: 1000, pos: "50% 60%", reveal: 5.5, name: "🚁 ہیلی کاپٹر", en: "RC helicopter" },
  { a: 6.76, b: 8.4, img: "bmw", h: 520, pos: "50% 50%", reveal: 7.44, name: "🚗 پوری گاڑی!", en: "A whole car" },
];
const CLOSE = 8.4;

const Chip: React.FC<{ t: number; t0: number; bg: string; fg: string; size: number; children: React.ReactNode }> = ({ t, t0, bg, fg, size, children }) =>
  t < t0 ? null : (
    <div style={{ transform: `scale(${back((t - t0) / 0.3)})`, background: bg, color: fg, border: `7px solid ${INK}`, borderRadius: 44, padding: "2px 44px 20px",
      fontFamily: URDU, fontSize: size, fontWeight: 800, direction: "rtl", lineHeight: 1.8, textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,.5)" }}>{children}</div>
  );

export const ObjectsShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  const idx = ITEMS.findIndex((x) => t >= x.a && t < x.b);
  const it = idx >= 0 ? ITEMS[idx] : null;
  const flash = ITEMS.some((x) => x.a > 0 && t >= x.a && t < x.a + 0.12) || (t >= CLOSE && t < CLOSE + 0.12) ? 0.5 : 0;
  const imgW = 1040;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, #0b2f5a 0%, #050d1c 75%)", overflow: "hidden" }}>
      {it && (() => {
        const u = clamp((t - it.a) / (it.b - it.a)), sc = 1 + 0.06 * u, h = it.h;
        return (
          <div style={{ position: "absolute", left: 20, top: 960 - h / 2, width: imgW, height: h, transform: `scale(${sc})`, borderRadius: 30, overflow: "hidden", border: `6px solid ${AMB}`, boxShadow: "0 0 50px rgba(0,120,255,.5)" }}>
            <Img src={staticFile(`objects/${it.img}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: it.pos }} />
          </div>
        );
      })()}
      {t >= CLOSE && (
        <div style={{ position: "absolute", left: 30, right: 30, top: 470, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {ITEMS.map((x, i) => (
            <div key={i} style={{ position: "relative", height: 340, borderRadius: 24, overflow: "hidden", border: `5px solid ${AMB}`, transform: `scale(${back((t - CLOSE - i * 0.06) / 0.3)})` }}>
              <Img src={staticFile(`objects/${x.img}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              <div style={{ position: "absolute", left: 10, top: 6, background: INK, color: AMB, fontFamily: NUM, fontWeight: 900, fontSize: 34, padding: "0 14px", borderRadius: 14 }}>{i + 1}</div>
            </div>
          ))}
        </div>
      )}
      {/* top */}
      <div style={{ position: "absolute", top: 110, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        {t < CLOSE && <Chip t={t} t0={0.05} bg="#fff" fg={INK} size={72}>ایکسرے میں کیا ہے؟</Chip>}
        {t >= CLOSE && <Chip t={t} t0={CLOSE + 0.05} bg="#fff" fg={INK} size={80}>کتنی پہچانیں؟ 🤔</Chip>}
      </div>
      {it && <div style={{ position: "absolute", right: 34, top: 280, background: INK, color: AMB, border: `5px solid ${AMB}`, borderRadius: 30, padding: "0 30px 6px", fontFamily: NUM, fontWeight: 900, fontSize: 52 }}>{idx + 1}/4</div>}
      {/* reveal chip */}
      <div style={{ position: "absolute", bottom: 300, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        {it && t >= it.reveal && (<>
          <Chip t={t} t0={it.reveal} bg={INK} fg="#fff" size={78}>{it.name}</Chip>
          <div style={{ fontFamily: NUM, fontSize: 40, color: HL, fontWeight: 800, transform: `scale(${back((t - it.reveal) / 0.3)})` }}>{it.en}</div>
        </>)}
        {t >= 9.62 && <div style={{ transform: `scale(${back((t - 9.62) / 0.3)})`, background: RED, color: "#fff", border: `7px solid ${INK}`, borderRadius: 40, padding: "8px 40px", fontFamily: NUM, fontWeight: 900, fontSize: 56 }}>Send to a friend 📲</div>}
      </div>
      <div style={{ position: "absolute", bottom: 40, left: 0, right: 0, textAlign: "center", color: "rgba(255,255,255,.7)", fontFamily: NUM, fontSize: 22 }}>
        X-rays: SarahCartwright (CC BY-SA 2.0) · Avatar1337 (CC0) · Mirddincom (CC BY-SA 4.0), Wikimedia Commons
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};
