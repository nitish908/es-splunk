import React from "react";
import { Composition, registerRoot } from "remotion";
import { CleoShort } from "./films/cleo-short";
import { TL } from "./timeline";
const R: React.FC = () => <Composition id="cleo-short" component={CleoShort} durationInFrames={Math.ceil(TL.total * 10)} fps={10} width={1080} height={1920} />;
registerRoot(R);
