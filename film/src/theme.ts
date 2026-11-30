// One paper, one ink, one spot colour.
// The spot colour is notation, never decoration:
//   dashed vermilion = a claim nothing has checked
//   solid vermilion  = the gate refusing
//   solid ink        = something that resolved
export const C = {
  paper: "#EAE5D9",
  sheet: "#F7F4EC",
  ink: "#17150F",
  inkSoft: "rgba(23,21,15,0.58)",
  inkFaint: "rgba(23,21,15,0.30)",
  rule: "rgba(23,21,15,0.14)",
  spot: "#DE3D16",
  spotOnInk: "#FF5B30",
  onInk: "#EAE5D9",
  onInkSoft: "rgba(234,229,217,0.56)",
  onInkFaint: "rgba(234,229,217,0.26)",
};

export const SERIF = "Newsreader";
export const MONO = "IBM Plex Mono";

export const FPS = 30;
export const W = 1920;
export const H = 1080;

// Scene lengths, in frames.
export const D = {
  coldOpen: 105,
  label: 355,
  stage: 1125,
  close: 210,
  closeOverlap: 10,
};
export const TOTAL = D.coldOpen + D.label + D.stage + D.close;
