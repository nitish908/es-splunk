import React from "react";
import { Composition, registerRoot } from "remotion";
import { TroyShort } from "./films/trojan-short";
import { TL } from "./timeline_trojan";
const R: React.FC = () => <Composition id="troy-short" component={TroyShort} durationInFrames={Math.ceil(TL.total * 10)} fps={10} width={1080} height={1920} />;
registerRoot(R);
