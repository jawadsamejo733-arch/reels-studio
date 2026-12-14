// Short cuts (60-67 s) of the OI, FOP and Gorham-Stout shorts: each segment plays the original composition at
// its own old time (Freeze), with a new progress bar and a flash at every cut. Segments come from tools/recut.py.
import React from "react";
import { AbsoluteFill, Freeze, useCurrentFrame } from "remotion";
import { OiShort } from "../oi/Oi";
import { FopShort } from "../fop/Fop";
import { GsShort } from "../gs/Gs";

type Seg = { a: number; b: number; n: number };
const FOP_SEGS: Seg[] = [{"a": 3.962, "b": 7.32, "n": 0.0}, {"a": 0.0, "b": 3.901, "n": 3.358}, {"a": 20.068, "b": 33.07, "n": 7.259}, {"a": 41.82, "b": 53.466, "n": 20.261}, {"a": 62.119, "b": 66.22, "n": 31.907}, {"a": 66.22, "b": 73.269, "n": 36.007}, {"a": 80.24, "b": 89.866, "n": 43.056}, {"a": 94.733, "b": 107.086, "n": 52.683}];
const OI_SEGS: Seg[] = [{"a": 0.0, "b": 14.965, "n": 0.0}, {"a": 16.995, "b": 20.64, "n": 14.965}, {"a": 24.016, "b": 29.5, "n": 18.609}, {"a": 39.576, "b": 51.643, "n": 24.093}, {"a": 55.24, "b": 71.099, "n": 36.161}, {"a": 75.799, "b": 90.641, "n": 52.02}];
const GS_SEGS: Seg[] = [{"a": 0.0, "b": 11.919, "n": 0.0}, {"a": 17.01, "b": 26.506, "n": 11.919}, {"a": 40.617, "b": 50.486, "n": 21.415}, {"a": 57.0, "b": 68.786, "n": 31.284}, {"a": 72.8, "b": 76.506, "n": 43.069}, {"a": 81.28, "b": 87.34, "n": 46.775}, {"a": 100.42, "b": 112.17, "n": 52.835}];
export const FOPCUT_FRAMES = 1951, OICUT_FRAMES = 2005, GSCUT_FRAMES = 1937;

const Cut: React.FC<{ segs: Seg[]; dur: number; Comp: React.FC }> = ({ segs, dur, Comp }) => {
  const f = useCurrentFrame(), t = f / 30;
  let i = 0; while (i + 1 < segs.length && t >= segs[i + 1].n) i++;
  const s = segs[i], old = Math.round((s.a + (t - s.n)) * 30);
  const sinceCut = t - s.n;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Freeze frame={old}><Comp /></Freeze>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 14, background: "#2a2a2a" }}>
        <div style={{ width: 1080 * Math.min(1, t / dur), height: 14, background: "linear-gradient(90deg, #ff8f9c, #ffb53a)" }} />
      </div>
      {i > 0 && sinceCut < 0.15 && <AbsoluteFill style={{ background: "#fff", opacity: 0.35 * (1 - sinceCut / 0.15) }} />}
    </AbsoluteFill>
  );
};
export const FopCut: React.FC = () => <Cut segs={FOP_SEGS} dur={65.036} Comp={FopShort} />;
export const OiCut: React.FC = () => <Cut segs={OI_SEGS} dur={66.862} Comp={OiShort} />;
export const GsCut: React.FC = () => <Cut segs={GS_SEGS} dur={64.585} Comp={GsShort} />;
