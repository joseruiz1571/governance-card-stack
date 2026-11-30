import { Easing, interpolate } from "remotion";

export const EASE = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  in: Easing.bezier(0.5, 0, 0.75, 0),
  linear: Easing.linear,
};

/** 0 → 1 between frames a and b, clamped. The one timing primitive. */
export const prog = (
  frame: number,
  a: number,
  b: number,
  easing: (n: number) => number = EASE.out,
) =>
  interpolate(frame, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

export const mix = (p: number, a: number, b: number) => a + (b - a) * p;

/** Up at `a`, down at `b`. For anything that is on screen for a while. */
export const window_ = (
  frame: number,
  a: number,
  b: number,
  fadeIn = 12,
  fadeOut = 9,
) => prog(frame, a, a + fadeIn) * (1 - prog(frame, b, b + fadeOut, EASE.in));

/** Characters visible at `frame` when typing `text` from `a` over `dur` frames. */
export const typedCount = (
  frame: number,
  text: string,
  a: number,
  dur: number,
) => Math.floor(prog(frame, a, a + dur, EASE.linear) * text.length);

/** Deterministic pseudo-random in [0,1) — no Math.random in a render. */
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
