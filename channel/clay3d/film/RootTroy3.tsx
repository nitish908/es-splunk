import React from "react";
import { Composition, registerRoot } from "remotion";
import { TroyV3 } from "./films/trojan-v3";
import { TL } from "./timeline_trojan3";
const R: React.FC = () => <Composition id="troy-v3" component={TroyV3} durationInFrames={Math.ceil(TL.total * 10)} fps={10} width={1080} height={1920} />;
registerRoot(R);
