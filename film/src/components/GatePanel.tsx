import React from "react";
import { useCurrentFrame } from "remotion";
import type { GateLine, GateSession } from "../gate-output";
import { EASE, prog } from "../lib/anim";
import { C, MONO } from "../theme";

export const GATE = { x: 940, y: 470, w: 910, h: 540 };
export const GATE_FS = 25;
export const GATE_LH = 38;
const HEAD = 52;
const PAD_X = 36;
const PAD_TOP = 18;
export const GATE_ROWS = 12;

/** How far the output has scrolled, in px, at `f` frames into a session. */
export const gateScroll = (lines: GateLine[], f: number) => {
  let rows = 0;
  lines.forEach((l, i) => {
    if (i >= GATE_ROWS) rows += prog(f, l.at, l.at + 5, EASE.out);
  });
  return rows * GATE_LH;
};

/** Stage y of the vertical centre of line `i` (pre-scroll). */
export const gateLineY = (i: number) =>
  GATE.y + HEAD + PAD_TOP + i * GATE_LH + GATE_LH / 2;

const Line: React.FC<{ l: GateLine; f: number }> = ({ l, f }) => {
  if (f < l.at) return <div style={{ height: GATE_LH }} />;
  const isCmd = l.kind === "cmd" || l.kind === "cont";
  const n = isCmd
    ? Math.floor(prog(f, l.at, l.at + (l.typed ?? 1), EASE.linear) * l.text.length)
    : l.text.length;
  const text = l.text.slice(0, n);
  const typing = isCmd && n < l.text.length;

  const base: React.CSSProperties = {
    height: GATE_LH,
    lineHeight: `${GATE_LH}px`,
    whiteSpace: "pre",
    fontFamily: MONO,
    fontSize: GATE_FS,
    color: C.onInkSoft,
    margin: `0 -${PAD_X}px`,
    padding: `0 ${PAD_X}px`,
  };

  if (l.kind === "deny") {
    return (
      <div style={{ ...base, backgroundColor: C.spot, color: C.ink, fontWeight: 600 }}>
        {text}
      </div>
    );
  }

  let body: React.ReactNode = text;
  if (l.hl && text.includes(l.hl)) {
    const [pre, post] = text.split(l.hl);
    const block = l.kind === "fail";
    body = (
      <>
        {pre}
        <span
          style={
            block
              ? { backgroundColor: C.spot, color: C.ink, fontWeight: 600, padding: "4px 0" }
              : { color: C.spotOnInk, fontWeight: 600 }
          }
        >
          {l.hl}
        </span>
        {post}
      </>
    );
  }

  const color =
    l.kind === "cmd" || l.kind === "cont" || l.kind === "pass"
      ? C.onInk
      : l.kind === "dim"
        ? C.onInkFaint
        : l.kind === "fail"
          ? C.spotOnInk
          : C.onInkSoft;

  return (
    <div style={{ ...base, color, fontWeight: l.kind === "pass" ? 600 : 400 }}>
      {l.kind === "cmd" ? <span style={{ color: C.onInkFaint }}>$ </span> : null}
      {body}
      {typing ? (
        <span
          style={{
            display: "inline-block",
            width: GATE_FS * 0.55,
            height: GATE_FS * 1.05,
            verticalAlign: "-0.18em",
            backgroundColor: C.onInk,
          }}
        />
      ) : null}
    </div>
  );
};

/** The one dark object in the film. It only ever prints what the real gate printed. */
export const GatePanel: React.FC<{
  enter: number;
  exit: number;
  sessions: GateSession[];
}> = ({ enter, exit, sessions }) => {
  const frame = useCurrentFrame();
  const inP = prog(frame, enter, enter + 18);
  const outP = prog(frame, exit, exit + 10, EASE.in);
  if (frame < enter) return null;

  const live = sessions.filter((s) => frame >= s.start && frame < s.end + 8);

  return (
    <div
      style={{
        position: "absolute",
        left: GATE.x,
        top: GATE.y,
        width: GATE.w,
        height: GATE.h,
        backgroundColor: C.ink,
        overflow: "hidden",
        opacity: inP * (1 - outP),
        translate: `0px ${(1 - inP) * 40 + outP * 30}px`,
      }}
    >
      <div
        style={{
          height: HEAD,
          boxSizing: "border-box",
          padding: `0 ${PAD_X}px`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: `1px solid ${C.onInkFaint}`,
          fontFamily: MONO,
          fontWeight: 500,
          fontSize: 18,
          letterSpacing: "0.14em",
          color: C.onInkSoft,
        }}
      >
        <span>CARD GATE</span>
        <span>SCHEMA, THEN POLICY</span>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: HEAD,
          bottom: 0,
          overflow: "hidden",
        }}
      >
        {live.map((s) => {
          const f = frame - s.start;
          return (
            <div
              key={s.start}
              style={{
                position: "absolute",
                left: PAD_X,
                right: PAD_X,
                top: PAD_TOP,
                translate: `0px ${-gateScroll(s.lines, f)}px`,
                opacity: 1 - prog(frame, s.end, s.end + 8),
              }}
            >
              {s.lines.map((l, i) => (
                <Line key={i} l={l} f={f} />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
};
