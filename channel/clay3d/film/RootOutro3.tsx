import React from "react";
import { Composition, registerRoot } from "remotion";
import { ClayOutro, setOutro } from "./films/trojan-v3";
setOutro(true);
const R: React.FC = () => <Composition id="troy-outro" component={ClayOutro} durationInFrames={28} fps={10} width={1080} height={1920} />;
registerRoot(R);
