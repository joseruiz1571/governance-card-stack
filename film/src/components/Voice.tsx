import React from "react";
import { useCurrentFrame } from "remotion";
import { prog, EASE } from "../lib/anim";
import { C, SERIF } from "../theme";

/**
 * The editor's voice: serif, eased, never typed.
 * Machine text is mono and arrives in steps; this is the other register.
 */
export const Voice: React.FC<{
  from: number;
  to: number;
  size?: number;
  italic?: boolean;
  weight?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ from, to, size = 60, italic, weight = 400, style, children }) => {
  const frame = useCurrentFrame();
  const inP = prog(frame, from, from + 16);
  const outP = prog(frame, to, to + 9, EASE.in);
  if (frame < from || frame > to + 9) return null;
  return (
    <div
      style={{
        fontFamily: SERIF,
        fontSize: size,
        fontStyle: italic ? "italic" : "normal",
        fontWeight: weight,
        lineHeight: 1.12,
        letterSpacing: "-0.012em",
        color: C.ink,
        opacity: inP * (1 - outP),
        translate: `0px ${(1 - inP) * 18}px`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
