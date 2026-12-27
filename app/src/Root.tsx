import React from "react";
import { Composition } from "remotion";
import { XrayShort, XRAY_FRAMES } from "./videos/xray/Xray";
import { OiShort, OI_FRAMES } from "./videos/oi/Oi";
import { FopShort, FOP_FRAMES } from "./videos/fop/Fop";
import { GsShort, GS_FRAMES } from "./videos/gs/Gs";
import { SwShort, SW_FRAMES } from "./videos/swallowed/Swallowed";
import { AteShort, ATE_FRAMES } from "./videos/ate/Ate";
import { BatteryShort, BATTERY_FRAMES } from "./videos/battery/Battery";
import { ObjectsShort, OBJECTS_FRAMES } from "./videos/objects/Objects";
import { StoneBabyShort, STONEBABY_FRAMES } from "./videos/stonebaby/StoneBaby";
import { Cb60Short, CB60_FRAMES } from "./videos/cb60/Cb60";
import { LithShort, LITH_FRAMES, LithHookShort, LITHHOOK_FRAMES } from "./videos/lith/Lith";
import { SpineShort, SPINE_FRAMES } from "./videos/spine/Spine";
import { SplitSpineShort, SPLITSPINE_FRAMES } from "./videos/splitspine/SplitSpine";
import { LockShort, LOCK_FRAMES } from "./videos/lock/Lock";
import { HandShort, HAND_FRAMES } from "./videos/hand/Hand";
import { HpShort, HP_FRAMES } from "./videos/hp/Hp";
import { OdontoShort, ODONTO_FRAMES } from "./videos/odonto/Odonto";
import { CystShort, CYST_FRAMES } from "./videos/cyst/Cyst";
import { PolyShort, POLY_FRAMES } from "./videos/poly/Poly";
import { BrokenNailShort, BROKENNAIL_FRAMES } from "./videos/brokennail/BrokenNail";
import { FopCut, OiCut, GsCut } from "./videos/recut/Recut";
// New reels: copy videos/gs/ to videos/<slug>/, rename the exports, and add a <Composition> here.
export const Root: React.FC = () => (
  <>
    <Composition id="SwShort" component={SwShort} durationInFrames={SW_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BatteryShort" component={BatteryShort} durationInFrames={BATTERY_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ObjectsShort" component={ObjectsShort} durationInFrames={OBJECTS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="StoneBabyShort" component={StoneBabyShort} durationInFrames={STONEBABY_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Cb60Short" component={Cb60Short} durationInFrames={CB60_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="LithShort" component={LithShort} durationInFrames={LITH_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="LithHookShort" component={LithHookShort} durationInFrames={LITHHOOK_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="SpineShort" component={SpineShort} durationInFrames={SPINE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="SplitSpineShort" component={SplitSpineShort} durationInFrames={SPLITSPINE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="LockShort" component={LockShort} durationInFrames={LOCK_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="HandShort" component={HandShort} durationInFrames={HAND_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="HpShort" component={HpShort} durationInFrames={HP_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="OdontoShort" component={OdontoShort} durationInFrames={ODONTO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CystShort" component={CystShort} durationInFrames={CYST_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PolyShort" component={PolyShort} durationInFrames={POLY_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BrokenNailShort" component={BrokenNailShort} durationInFrames={BROKENNAIL_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="AteShort" component={AteShort} durationInFrames={ATE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="XrayShort" component={XrayShort} durationInFrames={XRAY_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="OiShort" component={OiShort} durationInFrames={OI_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="FopShort" component={FopShort} durationInFrames={FOP_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="GsShort" component={GsShort} durationInFrames={GS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="FopCut" component={FopCut} durationInFrames={FOP_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="OiCut" component={OiCut} durationInFrames={OI_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="GsCut" component={GsCut} durationInFrames={GS_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
