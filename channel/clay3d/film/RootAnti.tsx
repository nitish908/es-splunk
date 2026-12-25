import React from "react";
import { Composition, registerRoot } from "remotion";
import { AntiShort } from "./films/anti-short";
import { TL } from "./timeline_anti";
const R: React.FC = () => <Composition id="anti-short" component={AntiShort} durationInFrames={Math.ceil(TL.total * 10)} fps={10} width={1080} height={1920} />;
registerRoot(R);
