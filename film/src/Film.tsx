import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { Close } from "./scenes/Close";
import { ColdOpen } from "./scenes/ColdOpen";
import { Label } from "./scenes/Label";
import { Stage } from "./scenes/Stage";
import { C, D } from "./theme";

// SAYS WHO? — a film about github.com/joseruiz1571/governance-card-stack
//
//   0:00  A claim                 "status": "implemented"
//   0:03  A label                 zero data retention, November 2026
//   0:15  A record, a gate,       the Agent Card and scripts/card-gate.sh
//         a basis, a missing field
//   0:52  Verified cannot be typed in.
export const Film: React.FC = () => {
  const label = D.coldOpen;
  const stage = label + D.label;
  const close = stage + D.stage - D.closeOverlap;
  return (
    <AbsoluteFill style={{ backgroundColor: C.paper }}>
      <Sequence name="01 A claim" durationInFrames={D.coldOpen}>
        <ColdOpen />
      </Sequence>
      <Sequence name="02 A label" from={label} durationInFrames={D.label} premountFor={30}>
        <Label />
      </Sequence>
      <Sequence name="03 The Card and the gate" from={stage} durationInFrames={D.stage} premountFor={30}>
        <Stage />
      </Sequence>
      <Sequence
        name="04 Close"
        from={close}
        durationInFrames={D.close + D.closeOverlap}
        premountFor={30}
      >
        <Close />
      </Sequence>
    </AbsoluteFill>
  );
};
