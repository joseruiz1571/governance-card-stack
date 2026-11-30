import React from "react";
import { Composition, Folder } from "remotion";
import { Film } from "./Film";
import { Close } from "./scenes/Close";
import { ColdOpen } from "./scenes/ColdOpen";
import { Label } from "./scenes/Label";
import { Stage } from "./scenes/Stage";
import { D, FPS, H, TOTAL, W } from "./theme";

const size = { width: W, height: H, fps: FPS };

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="SaysWho" component={Film} durationInFrames={TOTAL} {...size} />
    <Folder name="Scenes">
      <Composition id="ColdOpen" component={ColdOpen} durationInFrames={D.coldOpen} {...size} />
      <Composition id="Label" component={Label} durationInFrames={D.label} {...size} />
      <Composition id="Stage" component={Stage} durationInFrames={D.stage} {...size} />
      <Composition
        id="Close"
        component={Close}
        durationInFrames={D.close + D.closeOverlap}
        {...size}
      />
    </Folder>
  </>
);
