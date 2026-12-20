import React from "react";
import { Composition, registerRoot } from "remotion";
import { AntiV2 } from "./films/anti-v2";
import { TL } from "./timeline_anti2";
const R: React.FC = () => <Composition id="anti-v2" component={AntiV2} durationInFrames={Math.ceil(TL.total * 10)} fps={10} width={1080} height={1920} />;
registerRoot(R);
