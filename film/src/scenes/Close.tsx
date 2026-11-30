import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { EASE, prog } from "../lib/anim";
import { C, D, MONO, SERIF } from "../theme";

// The film opened on a line being typed. Its last line is the only one that
// could not have been: it arrives whole.
export const Close: React.FC = () => {
  const frame = useCurrentFrame() - D.closeOverlap;

  const wipe = prog(frame, -D.closeOverlap, 2, EASE.inOut);
  const l1 = prog(frame, 6, 26);
  const l2 = prog(frame, 14, 34);
  const marks = prog(frame, 34, 56, EASE.inOut);
  const src = prog(frame, 50, 66);
  const rule = prog(frame, 84, 112, EASE.inOut);
  const lock = prog(frame, 92, 108);
  const colo = prog(frame, 102, 118);

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: C.paper, opacity: wipe }} />

      <div
        style={{
          position: "absolute",
          left: 154,
          top: 128,
          fontFamily: SERIF,
          fontSize: 188,
          lineHeight: 1.1,
          letterSpacing: "-0.028em",
          color: C.ink,
        }}
      >
        <div style={{ opacity: l1, translate: `0px ${(1 - l1) * 26}px` }}>
          <Mark p={marks} kind="solid" lift={34}>
            Verified
          </Mark>{" "}
          cannot
        </div>
        <div style={{ opacity: l2, translate: `0px ${(1 - l2) * 26}px` }}>
          be{" "}
          <Mark p={marks} kind="dashed" lift={-4}>
            typed
          </Mark>{" "}
          in.
        </div>
      </div>

      {/* Where the line comes from. */}
      <div
        style={{
          position: "absolute",
          left: 164,
          top: 600,
          fontFamily: MONO,
          fontSize: 25,
          lineHeight: "40px",
          color: C.inkSoft,
          whiteSpace: "pre",
          opacity: src,
        }}
      >
        {"# The Card never says \"verified\" itself; the gate\n"}
        {"# works it out from the evidence, so "}
        <span style={{ color: C.ink, fontWeight: 600 }}>the answer cannot be typed in.</span>
        {"\n"}
        <span style={{ color: C.inkFaint }}>policies/agent_card.rego:43</span>
      </div>

      <div
        style={{
          position: "absolute",
          left: 160,
          top: 812,
          height: 2,
          width: 1600 * rule,
          backgroundColor: C.ink,
        }}
      />

      <div style={{ position: "absolute", left: 160, top: 846, opacity: lock }}>
        <div
          style={{
            fontFamily: SERIF,
            fontSize: 58,
            lineHeight: 1.1,
            letterSpacing: "-0.015em",
            color: C.ink,
          }}
        >
          Governance Card Stack
        </div>
        <div
          style={{
            marginTop: 14,
            fontFamily: MONO,
            fontSize: 23,
            color: C.inkSoft,
          }}
        >
          github.com/joseruiz1571/governance-card-stack
        </div>
      </div>

      {/* The film holds itself to the Card's own rule. */}
      <div
        style={{
          position: "absolute",
          left: 960,
          top: 848,
          width: 800,
          fontFamily: MONO,
          fontSize: 22,
          lineHeight: "37px",
          whiteSpace: "nowrap",
          color: C.inkSoft,
          opacity: colo,
        }}
      >
        <div>
          <span style={{ color: C.ink }}>Built:</span> Agent Card spec 0.2.0: schema, sample Card, CI gate.
        </div>
        <div>
          <span style={{ color: C.ink }}>Stubs:</span> Model Card, System Card. Project paused.
        </div>
        <div>
          <span style={{ color: C.ink }}>Gate output in this film:</span> run at 7258c4e.{" "}
          <span
            style={{
              color: C.ink,
              fontWeight: 600,
              border: `2px solid ${C.ink}`,
              padding: "2px 8px",
              marginLeft: 4,
            }}
          >
            basis: test
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** The film's two marks, one last time: solid for what resolved, dashed for what was only typed. */
const Mark: React.FC<{
  p: number;
  kind: "solid" | "dashed";
  lift: number;
  children: React.ReactNode;
}> = ({ p, kind, lift, children }) => (
  <span style={{ position: "relative", display: "inline-block" }}>
    {children}
    <svg
      width="100%"
      height={16}
      style={{ position: "absolute", left: 0, bottom: lift, overflow: "visible" }}
    >
      <line
        x1={0}
        y1={8}
        x2={`${p * 100}%`}
        y2={8}
        stroke={kind === "solid" ? C.ink : C.spot}
        strokeWidth={9}
        strokeDasharray={kind === "solid" ? undefined : "30 17"}
      />
    </svg>
  </span>
);
