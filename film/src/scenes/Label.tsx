import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Voice } from "../components/Voice";
import { EASE, hash, mix, prog, window_ } from "../lib/anim";
import { C, MONO, SERIF } from "../theme";
import { OPEN_X, OPEN_Y, SaysWho } from "./ColdOpen";

// November 2026. A label, a test, and what the test found.
// Every number on screen is from the two posts the README cites.

const BOX = { x: 640, y: 372, w: 520, h: 340 };
const PILL_W = 1022;
const TAG_SCALE = 0.4;

const T = {
  toTag: [44, 74],
  box: [50, 76],
  dots: [72, 186],
  cap1: [80, 164],
  cap2: [172, 222],
  strike: [214, 228],
  stats: [232, 280],
  statement: 294,
} as const;

const Pill: React.FC<{
  x: number;
  y: number;
  scale: number;
  strike: number;
}> = ({ x, y, scale, strike }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      scale: String(scale),
      transformOrigin: "0 0",
      width: PILL_W,
      boxSizing: "border-box",
      padding: "24px 0 26px",
      textAlign: "center",
      border: `5px solid ${C.ink}`,
      borderRadius: 999,
      backgroundColor: C.paper,
      fontFamily: MONO,
      fontWeight: 600,
      fontSize: 72,
      lineHeight: 1.2,
      letterSpacing: "0.05em",
      color: C.ink,
      whiteSpace: "nowrap",
    }}
  >
    ZERO DATA RETENTION
    <div
      style={{
        position: "absolute",
        left: -40,
        top: "50%",
        height: 13,
        marginTop: -6,
        width: (PILL_W + 80) * strike,
        backgroundColor: C.spot,
      }}
    />
  </div>
);

const DOTS = Array.from({ length: 57 }, (_, i) => ({
  spawn: T.dots[0] + i * 2,
  lane: BOX.y + 56 + Math.floor(hash(i) * 6) * 42,
  canary: i % 5 === 2,
}));

// Laid out so no dashed line crosses a tag.
const TRIPS = [
  { at: 138, y0: 452, x: 1350, y: 418, tag: true },
  { at: 150, y0: 622, x: 1420, y: 664, tag: false },
  { at: 162, y0: 536, x: 1590, y: 536, tag: true },
  { at: 173, y0: 684, x: 1296, y: 700, tag: false },
  { at: 184, y0: 404, x: 1560, y: 350, tag: false },
  { at: 194, y0: 590, x: 1630, y: 636, tag: true },
];

// 125 endpoints, one mark each.
const GRID = { x: 1218, y: 384, cols: 13, dx: 48, dy: 33.5 };

export const Label: React.FC = () => {
  const frame = useCurrentFrame();

  const toTag = prog(frame, T.toTag[0], T.toTag[1], EASE.inOut);
  const strike = prog(frame, T.strike[0], T.strike[1], EASE.inOut);
  const boxIn = prog(frame, T.box[0], T.box[1]);
  const sceneOut = frame >= T.statement;

  const n125 = Math.round(prog(frame, T.stats[0] + 2, T.stats[0] + 28, EASE.inOut) * 125);

  return (
    <AbsoluteFill style={{ backgroundColor: C.paper }}>
      {!sceneOut ? (
        <>
          <div
            style={{
              position: "absolute",
              left: OPEN_X,
              top: 112,
              fontFamily: MONO,
              fontWeight: 500,
              fontSize: 22,
              letterSpacing: "0.14em",
              color: C.inkSoft,
              opacity: prog(frame, 6, 18),
            }}
          >
            NOVEMBER 2026 &nbsp;—&nbsp; A LABEL ON AI INFERENCE ENDPOINTS
          </div>

          {/* The same question, held across the cut. */}
          <SaysWho opacity={1 - prog(frame, 26, 40, EASE.in)} />

          {/* The endpoint. Opaque on purpose: nobody outside can see in. */}
          <div
            style={{
              position: "absolute",
              left: BOX.x,
              top: BOX.y,
              width: BOX.w,
              height: BOX.h,
              boxSizing: "border-box",
              border: `4px solid ${C.ink}`,
              backgroundColor: C.sheet,
              opacity: boxIn,
              scale: String(mix(boxIn, 0.97, 1)),
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 28,
                bottom: 22,
                fontFamily: MONO,
                fontSize: 22,
                color: C.inkSoft,
              }}
            >
              inference endpoint
            </div>
          </div>

          {/* Prompts in. One in five carries a canary token. */}
          <svg
            width={1920}
            height={1080}
            style={{ position: "absolute", left: 0, top: 0 }}
          >
            {DOTS.map((d, i) => {
              const p = prog(frame, d.spawn, d.spawn + 44, EASE.linear);
              if (p <= 0 || p >= 1) return null;
              const x = mix(p, -30, BOX.x - 6);
              return (
                <g key={i}>
                  <circle
                    cx={x}
                    cy={d.lane}
                    r={8}
                    fill={d.canary ? C.spot : C.ink}
                  />
                  {d.canary ? (
                    <circle
                      cx={x}
                      cy={d.lane}
                      r={16}
                      fill="none"
                      stroke={C.spot}
                      strokeWidth={2.5}
                    />
                  ) : null}
                </g>
              );
            })}

            {/* Tokens that were meant to be forgotten turn up again. */}
            {TRIPS.map((t, i) => {
              const fly = prog(frame, t.at, t.at + 16);
              if (frame < t.at) return null;
              const x = mix(fly, BOX.x + BOX.w + 4, t.x);
              const y = mix(fly, t.y0, t.y);
              const since = frame - (t.at + 14);
              const ring = since > 0 ? (since % 30) / 30 : 0;
              const fade = 1 - prog(frame, T.stats[0] - 8, T.stats[0] + 2);
              return (
                <g key={i} opacity={fade}>
                  <line
                    x1={BOX.x + BOX.w}
                    y1={t.y0}
                    x2={x}
                    y2={y}
                    stroke={C.spot}
                    strokeWidth={2}
                    strokeDasharray="5 7"
                  />
                  <circle cx={x} cy={y} r={9} fill={C.spot} />
                  {since > 0 ? (
                    <circle
                      cx={t.x}
                      cy={t.y}
                      r={mix(ring, 10, 46)}
                      fill="none"
                      stroke={C.spot}
                      strokeWidth={3}
                      opacity={1 - ring}
                    />
                  ) : null}
                  {t.tag && since > 0 ? (
                    <text
                      x={t.x + 26}
                      y={t.y + 8}
                      fontFamily={MONO}
                      fontSize={23}
                      fontWeight={500}
                      fill={C.spot}
                      opacity={prog(frame, t.at + 14, t.at + 22)}
                    >
                      canary tripped
                    </text>
                  ) : null}
                </g>
              );
            })}

            {/* Each one a label that came off. */}
            {Array.from({ length: n125 }, (_, i) => {
              const cx = GRID.x + (i % GRID.cols) * GRID.dx;
              const cy = GRID.y + Math.floor(i / GRID.cols) * GRID.dy;
              return (
                <g key={i}>
                  <rect
                    x={cx}
                    y={cy}
                    width={34}
                    height={14}
                    rx={7}
                    fill={C.paper}
                    stroke={C.ink}
                    strokeWidth={2}
                  />
                  <line
                    x1={cx - 4}
                    y1={cy + 7}
                    x2={cx + 38}
                    y2={cy + 7}
                    stroke={C.spot}
                    strokeWidth={3.2}
                  />
                </g>
              );
            })}
          </svg>

          <Pill
            x={mix(toTag, OPEN_X, BOX.x + 30)}
            y={mix(toTag, OPEN_Y - 12, BOX.y - 30)}
            scale={mix(toTag, 1, TAG_SCALE)}
            strike={strike}
          />

          {/* Caption band */}
          <div style={{ position: "absolute", left: OPEN_X, top: 806, width: 1600 }}>
            <Voice from={T.cap1[0]} to={T.cap1[1]} size={62}>
              Researchers sent
              <span
                style={{
                  fontFamily: MONO,
                  fontWeight: 500,
                  fontSize: 53,
                  letterSpacing: "-0.03em",
                  margin: "0 16px",
                }}
              >
                ~2,000,000
              </span>
              prompts
              <br />
              seeded with canary tokens.
              <Source>Dragos · 19 Nov 2026 · sent July–November</Source>
            </Voice>
          </div>
          <div style={{ position: "absolute", left: OPEN_X, top: 806, width: 1600 }}>
            <Voice from={T.cap2[0]} to={T.cap2[1]} size={70} italic>
              “providers often ignore these settings”
              <Source>Dragos · 19 Nov 2026</Source>
            </Voice>
          </div>

          <div
            style={{
              position: "absolute",
              left: OPEN_X,
              top: 800,
              display: "flex",
              gap: 90,
              opacity: window_(frame, T.stats[0], T.statement, 10, 1),
            }}
          >
            <Stat n="3" label={["providers", "off-boarded"]} />
            <Stat n={String(n125)} label={["endpoints lose", "the label"]} width={306} />
            <div
              style={{
                alignSelf: "flex-end",
                fontFamily: MONO,
                fontSize: 21,
                color: C.inkSoft,
                paddingBottom: 16,
                marginLeft: 20,
              }}
            >
              OpenRouter · 22 Nov 2026
            </div>
          </div>
        </>
      ) : (
        <Statement frame={frame - T.statement} />
      )}
    </AbsoluteFill>
  );
};

const Source: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      fontFamily: MONO,
      fontStyle: "normal",
      fontSize: 21,
      letterSpacing: 0,
      color: C.inkSoft,
      marginTop: 18,
    }}
  >
    {children}
  </div>
);

const Stat: React.FC<{ n: string; label: string[]; width?: number }> = ({
  n,
  label,
  width,
}) => (
  <div style={{ display: "flex", alignItems: "flex-end", gap: 26 }}>
    <div
      style={{
        fontFamily: SERIF,
        fontSize: 176,
        lineHeight: 0.86,
        letterSpacing: "-0.03em",
        color: C.ink,
        width,
        fontVariantNumeric: "lining-nums tabular-nums",
      }}
    >
      {n}
    </div>
    <div
      style={{
        fontFamily: MONO,
        fontWeight: 500,
        fontSize: 26,
        lineHeight: 1.3,
        color: C.ink,
        whiteSpace: "nowrap",
        paddingBottom: 12,
      }}
    >
      {label[0]}
      <br />
      {label[1]}
    </div>
  </div>
);

/** Solid ink under the test, dashed vermilion under the label: the film's notation, stated once. */
const Statement: React.FC<{ frame: number }> = ({ frame }) => {
  const a = prog(frame, 0, 14);
  const b = prog(frame, 6, 22);
  const marks = prog(frame, 16, 34, EASE.inOut);
  return (
    <>
      <Pill x={OPEN_X} y={196} scale={TAG_SCALE} strike={1} />
      <div
        style={{
          position: "absolute",
          left: OPEN_X - 6,
          top: 330,
          fontFamily: SERIF,
          fontSize: 148,
          lineHeight: 1.08,
          letterSpacing: "-0.022em",
          color: C.ink,
        }}
      >
        <div style={{ opacity: a, translate: `0px ${(1 - a) * 22}px` }}>
          A{" "}
          <Mark p={marks} kind="solid">
            test
          </Mark>{" "}
          found what
        </div>
        <div style={{ opacity: b, translate: `0px ${(1 - b) * 22}px` }}>
          the{" "}
          <Mark p={marks} kind="dashed">
            label
          </Mark>{" "}
          had not.
        </div>
      </div>
    </>
  );
};

const Mark: React.FC<{
  p: number;
  kind: "solid" | "dashed";
  children: React.ReactNode;
}> = ({ p, kind, children }) => (
  <span style={{ position: "relative", display: "inline-block" }}>
    {children}
    <svg
      width="100%"
      height={14}
      style={{ position: "absolute", left: 0, bottom: 2, overflow: "visible" }}
    >
      <line
        x1={0}
        y1={7}
        x2={`${p * 100}%`}
        y2={7}
        stroke={kind === "solid" ? C.ink : C.spot}
        strokeWidth={8}
        strokeDasharray={kind === "solid" ? undefined : "24 14"}
      />
    </svg>
  </span>
);
