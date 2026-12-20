import React from "react";
import { Composition, registerRoot } from "remotion";
import { CleoV2 } from "./films/cleo-v2";
import { TL } from "./timeline_cleo2";
const R: React.FC = () => <Composition id="cleo-v2" component={CleoV2} durationInFrames={Math.ceil(TL.total * 10)} fps={10} width={1080} height={1920} />;
registerRoot(R);
