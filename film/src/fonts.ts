import { loadFont } from "@remotion/fonts";
import { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import { MONO, SERIF } from "./theme";

// Fonts ship in public/fonts, so a render needs no network.
const jobs = [
  loadFont({
    family: SERIF,
    url: staticFile("fonts/newsreader-latin-standard-normal.woff2"),
    weight: "200 800",
    style: "normal",
  }),
  loadFont({
    family: SERIF,
    url: staticFile("fonts/newsreader-latin-standard-italic.woff2"),
    weight: "200 800",
    style: "italic",
  }),
  loadFont({
    family: MONO,
    url: staticFile("fonts/ibm-plex-mono-latin-400-normal.woff2"),
    weight: "400",
  }),
  loadFont({
    family: MONO,
    url: staticFile("fonts/ibm-plex-mono-latin-400-italic.woff2"),
    weight: "400",
    style: "italic",
  }),
  loadFont({
    family: MONO,
    url: staticFile("fonts/ibm-plex-mono-latin-500-normal.woff2"),
    weight: "500",
  }),
  loadFont({
    family: MONO,
    url: staticFile("fonts/ibm-plex-mono-latin-600-normal.woff2"),
    weight: "600",
  }),
];

export const fontsLoaded = Promise.all(jobs);

/** True once every face is usable. Layout that is measured waits on this. */
export const useFontsReady = () => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsLoaded.then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  return ready;
};
