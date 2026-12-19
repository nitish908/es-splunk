import React from "react";
import { Composition, registerRoot } from "remotion";
import { CleoClay } from "./films/cleo-clay";
const R: React.FC = () => <Composition id="cleo-clay" component={CleoClay} durationInFrames={150} fps={30} width={1080} height={1350} />;
registerRoot(R);
