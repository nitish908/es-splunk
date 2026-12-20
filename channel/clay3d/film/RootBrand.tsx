import React from "react";
import { Composition, registerRoot } from "remotion";
import { BrandComp } from "./films/brand";
const R: React.FC = () => (
  <>
    <Composition id="brand-profile" component={BrandComp} durationInFrames={1} fps={10} width={1080} height={1080} />
    <Composition id="brand-profile-horse" component={BrandComp} durationInFrames={1} fps={10} width={1080} height={1080} />
    <Composition id="brand-profile-pyramid" component={BrandComp} durationInFrames={1} fps={10} width={1080} height={1080} />
    <Composition id="brand-profile-greek" component={BrandComp} durationInFrames={1} fps={10} width={1080} height={1080} />
    <Composition id="brand-profile-gear" component={BrandComp} durationInFrames={1} fps={10} width={1080} height={1080} />
    <Composition id="brand-profile-mascot" component={BrandComp} durationInFrames={1} fps={10} width={1080} height={1080} />
    <Composition id="brand-profile-coin" component={BrandComp} durationInFrames={1} fps={10} width={1080} height={1080} />
    <Composition id="brand-profile-temple" component={BrandComp} durationInFrames={1} fps={10} width={1080} height={1080} />
    <Composition id="brand-banner" component={BrandComp} durationInFrames={1} fps={10} width={2560} height={1440} />
  </>
);
registerRoot(R);
