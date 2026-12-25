# captions + labels alone, transparent
cd /tmp/claude-0/s/751393510594/scratchpad/clay/proj; export DO_NOT_TRACK=1; python3 ../../alex/make.py
cat > src/RootAlexLayer.tsx <<'X'
import React from "react";
import { Composition, registerRoot } from "remotion";
import { AlexOverlay } from "./films/alex-library";
import { PT } from "./timeline_alex";
const R: React.FC = () => <Composition id="layer" component={AlexOverlay} durationInFrames={Math.round(PT.total * 24)} fps={24} width={1080} height={1920} />;
registerRoot(R);
X
rm -rf out/all ../../alex/layer; npx remotion bundle src/RootAlexLayer.tsx --out-dir=out/all --log=error
npx remotion render out/all layer ../../alex/layer --sequence --image-format=png --concurrency=4 --browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome > ../../alex/layer.log 2>&1
ls ../../alex/layer | sed -n '1p;$p'; ls ../../alex/layer | wc -l
