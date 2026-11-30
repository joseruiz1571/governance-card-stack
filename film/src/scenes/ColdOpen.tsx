import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { prog } from "../lib/anim";
import { C, MONO, SERIF } from "../theme";

// The whole film in one line of JSON: a control that calls itself done.
const LINE = '"status": "implemented"';
const KEY_LEN = 9; // "status":
const WORD_AT = 11; // implemented
const WORD_LEN = 11;

const FS = 104;
const CW = FS * 0.6;
export const OPEN_X = 160;
export const OPEN_Y = 318;
export const QUESTION_X = OPEN_X + WORD_AT * CW - 10;
export const QUESTION_Y = OPEN_Y + 196;

export const SaysWho: React.FC<{ opacity?: number; lift?: number }> = ({
  opacity = 1,
  lift = 0,
}) => (
  <div
    style={{
      position: "absolute",
      left: QUESTION_X,
      top: QUESTION_Y,
      fontFamily: SERIF,
      fontStyle: "italic",
      fontSize: 208,
      lineHeight: 1,
      letterSpacing: "-0.02em",
      color: C.ink,
      opacity,
      translate: `0px ${lift}px`,
      whiteSpace: "nowrap",
    }}
  >
    Says who?
  </div>
);

export const ColdOpen: React.FC = () => {
  const frame = useCurrentFrame();

  // Frame 0 is never blank: two characters and a cursor are already down.
  const n = Math.round(
    interpolate(frame, [0, 21], [2, LINE.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  const shown = LINE.slice(0, n);
  const cursorOn = frame < 22 || (frame < 44 && Math.floor(frame / 8) % 2 === 0);

  const underline = prog(frame, 30, 46);
  const ask = prog(frame, 50, 66);

  return (
    <AbsoluteFill style={{ backgroundColor: C.paper }}>
      <div
        style={{
          position: "absolute",
          left: OPEN_X,
          top: OPEN_Y,
          fontFamily: MONO,
          fontWeight: 500,
          fontSize: FS,
          lineHeight: 1.2,
          whiteSpace: "pre",
          color: C.ink,
        }}
      >
        <span style={{ color: C.inkSoft }}>{shown.slice(0, KEY_LEN)}</span>
        <span>{shown.slice(KEY_LEN)}</span>
        <span
          style={{
            display: "inline-block",
            width: CW * 0.56,
            height: FS * 0.92,
            marginLeft: 6,
            verticalAlign: "-0.12em",
            backgroundColor: C.ink,
            opacity: cursorOn ? 1 : 0,
          }}
        />
      </div>

      {/* Dashed vermilion: nothing has checked this yet. */}
      <svg
        width={WORD_LEN * CW}
        height={20}
        style={{
          position: "absolute",
          left: OPEN_X + WORD_AT * CW,
          top: OPEN_Y + FS * 1.2 + 6,
          overflow: "visible",
        }}
      >
        <defs>
          <clipPath id="open-underline">
            <rect x={0} y={-10} width={WORD_LEN * CW * underline} height={40} />
          </clipPath>
        </defs>
        <line
          x1={0}
          y1={8}
          x2={WORD_LEN * CW}
          y2={8}
          stroke={C.spot}
          strokeWidth={9}
          strokeDasharray="30 17"
          clipPath="url(#open-underline)"
        />
      </svg>

      <SaysWho opacity={ask} lift={(1 - ask) * 26} />
    </AbsoluteFill>
  );
};
