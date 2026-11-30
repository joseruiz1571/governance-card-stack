import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  useCurrentFrame,
  useCurrentScale,
} from "remotion";
import {
  GATE,
  GatePanel,
  gateLineY,
  gateScroll,
} from "../components/GatePanel";
import { Voice } from "../components/Voice";
import { useFontsReady } from "../fonts";
import {
  DENY_SESSION,
  PASS_SESSION,
  VERIFIED_SESSION,
  WARN_SESSION,
  type GateSession,
} from "../gate-output";
import { EASE, mix, prog, window_ } from "../lib/anim";
import { C, MONO, SERIF } from "../theme";

// One fixed page for the whole second act.
//   left         the Card: what is asserted
//   bottom right the gate: what is checked
//   top right    the editor's voice
// Nothing moves between those three places; things move inside them.

const SHEET = { x: 70, y: 70, w: 820, h: 940 };
const PADX = 56;
const TOP = 92;
const FS = 25;
const CW = FS * 0.6;
const LH = 42;
const VOICE = { x: 940, y: 78, w: 910 };

// Beats, in frames from the start of this scene.
const S3 = 0; // prose becomes a record
const S4 = 240; // the gate refuses a Card
const S5 = 495; // follow one claim to what it rests on
const S6 = 885; // try to type the answer in
export const STAGE_END = 1125;

const T = {
  flip: S4 + 48, // kill switch goes false
  deny: S4 + 114,
  scroll: [S5 + 5, S5 + 45],
  ask: [S5 + 44, S5 + 60],
  thread: [S5 + 72, S5 + 112],
  basisBox: [S5 + 114, S5 + 130],
  defs: [S5 + 124, S5 + 294],
  passRun: S5 + 158,
  verified: S5 + 180,
  claimed: S5 + 226,
  insert: [S6 + 20, S6 + 30],
  type: [S6 + 30, S6 + 54],
  failRun: S6 + 62,
  strike: [S6 + 112, S6 + 124],
  collapse: [S6 + 130, S6 + 144],
};

const SESSIONS: GateSession[] = [
  { start: S4, end: S5, lines: DENY_SESSION },
  {
    start: T.passRun,
    end: S6,
    lines: [
      ...PASS_SESSION,
      ...WARN_SESSION.map((l) => ({ ...l, at: l.at + (T.claimed - 26 - T.passRun) })),
    ],
  },
  { start: T.failRun, end: STAGE_END + 100, lines: VERIFIED_SESSION },
];

// examples/dispute-triage-agent.card.json, abridged. Field names, values and
// nesting are the file's own; lines were dropped, none were invented.
const CARD: string[] = [
  /* 0 */ "{",
  /* 1 */ '  "card_type": "agent",',
  /* 2 */ '  "metadata": {',
  /* 3 */ '    "name": "acme-dispute-triage-agent"',
  /* 4 */ "  },",
  /* 5 */ '  "classification": {"risk_tier": "high"},',
  /* 6 */ '  "autonomy": {',
  /* 7 */ '    "autonomy_level": "delegated",',
  /* 8 */ '    "human_oversight": "human_on_the_loop"',
  /* 9 */ "  },",
  /* 10 */ '  "decision_boundaries": [{',
  /* 11 */ '    "id": "credit-limit",',
  /* 12 */ '    "threshold": "$500",',
  /* 13 */ '    "on_breach": "escalate"',
  /* 14 */ "  }, …],",
  /* 15 */ '  "escalation": {',
  /* 16 */ '    "kill_switch": {"available": true}',
  /* 17 */ "  },",
  /* 18 */ "  …",
  /* 19 */ '  "governance": {',
  /* 20 */ '    "control_mappings": [ …, {',
  /* 21 */ '      "control_id": "MANAGE 2.3",',
  /* 22 */ '      "framework": "NIST AI RMF 1.0",',
  /* 23 */ '      "status": "implemented",',
  /* 24 */ '      "evidence_refs": ["7b2c9e14-…c0d3"]',
  /* 25 */ "    }, …]",
  /* 26 */ "  },",
  /* 27 */ '  "evidence": [{',
  /* 28 */ '    "uuid": "7b2c9e14-…c0d3",',
  /* 29 */ '    "collected_at": "2026-06-02T09:14:50Z",',
  /* 30 */ '    "basis": "test",',
  /* 31 */ '    "hash": {"algorithm": "sha-256"},',
  /* 32 */ '    "signature": {"type": "cosign-keyless"}',
  /* 33 */ "  }]",
  /* 34 */ "}",
];
const SCROLL_ROWS = 16;
const INSERT_BEFORE = 24;
const INSERTED = '      "verified": true,';

// The same facts as a policy document would put them. Each marked phrase
// lands on the field that replaces it.
type Seg = { t: string; k?: string };
const PROSE: Seg[] = [
  { t: "The " },
  { t: "dispute-triage agent", k: "name" },
  { t: " acts " },
  { t: "on its own", k: "auto" },
  { t: ", within set bounds. It may issue provisional credit " },
  { t: "up to $500", k: "thr" },
  { t: ". " },
  { t: "A human analyst watches", k: "over" },
  { t: " the queue and can pull it back. A " },
  { t: "kill switch", k: "kill" },
  { t: " halts all autonomous action within 60 seconds." },
];
const FLIGHTS = [
  { k: "name", line: 3, col: 12, value: '"acme-dispute-triage-agent"' },
  { k: "auto", line: 7, col: 22, value: '"delegated"' },
  { k: "thr", line: 12, col: 17, value: '"$500"' },
  { k: "over", line: 8, col: 23, value: '"human_on_the_loop"' },
  { k: "kill", line: 16, col: 19, value: '{"available": true}' },
].map((f, i) => ({ ...f, start: S3 + 94 + i * 5, mark: S3 + 30 + i * 5 }));
const FLIGHT_LEN = 28;
const PROSE_TOP = 18;

type Rect = { x: number; y: number; w: number; h: number };

const colX = (c: number) => SHEET.x + PADX + c * CW;

// ---------- JSON colouring ----------

const TOKEN = /("(?:[^"\\]|\\.)*")(\s*:)?|(true|false)|([{}[\],:…]+)|(\s+)|([^\s"{}[\],:…]+)/g;

const Json: React.FC<{ text: string }> = ({ text }) => {
  const out: React.ReactNode[] = [];
  let m: RegExpExecArray | null;
  TOKEN.lastIndex = 0;
  let i = 0;
  while ((m = TOKEN.exec(text))) {
    if (m[1] && m[2]) {
      out.push(
        <span key={i++} style={{ color: C.inkSoft }}>
          {m[1]}
          <span style={{ color: C.inkFaint }}>{m[2]}</span>
        </span>,
      );
    } else if (m[1]) {
      out.push(<span key={i++}>{m[1]}</span>);
    } else if (m[4]) {
      out.push(
        <span key={i++} style={{ color: C.inkFaint }}>
          {m[4]}
        </span>,
      );
    } else {
      out.push(<span key={i++}>{m[0]}</span>);
    }
  }
  return <>{out}</>;
};

// ---------- the scene ----------

export const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = useCurrentScale();
  const fontsReady = useFontsReady();

  // Where the marked phrases sit in the paragraph, measured once.
  const proseRef = useRef<HTMLDivElement>(null);
  const spanRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const [rects, setRects] = useState<Record<string, Rect> | null>(null);
  const [measureHandle] = useState(() => delayRender("measure prose"));

  useLayoutEffect(() => {
    if (!fontsReady || !proseRef.current) return;
    const box = proseRef.current.getBoundingClientRect();
    const next: Record<string, Rect> = {};
    for (const f of FLIGHTS) {
      const el = spanRefs.current[f.k];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      next[f.k] = {
        x: SHEET.x + PADX + (r.left - box.left) / scale,
        y: SHEET.y + TOP + PROSE_TOP + (r.top - box.top) / scale,
        w: r.width / scale,
        h: r.height / scale,
      };
    }
    setRects(next);
  }, [fontsReady, scale]);

  useEffect(() => {
    if (rects) continueRender(measureHandle);
  }, [rects, measureHandle]);

  // ----- derived state -----
  const sheetIn = prog(frame, 0, 20);
  const scroll = prog(frame, T.scroll[0], T.scroll[1], EASE.inOut) * SCROLL_ROWS;
  const ins =
    prog(frame, T.insert[0], T.insert[1], EASE.inOut) -
    prog(frame, T.collapse[0], T.collapse[1], EASE.inOut);
  const rowTop = (i: number) =>
    SHEET.y + TOP + (i - scroll) * LH + (i >= INSERT_BEFORE ? ins * LH : 0);

  const broken = frame >= T.flip && frame < S5 + 20;
  const claimedP = prog(frame, T.claimed, T.claimed + 12);
  const claimed = frame >= T.claimed;
  const verifiedP = prog(frame, T.verified, T.verified + 10);

  const file =
    frame < T.flip
      ? "dispute-triage-agent"
      : frame < S5 + 10
        ? "broken"
        : frame < T.claimed
          ? "dispute-triage-agent"
          : frame < T.insert[0]
            ? "claimed"
            : "verified";

  const recordIn = prog(frame, S3 + 98, S3 + 110);

  // ----- card lines -----
  const lineNode = (i: number): React.ReactNode => {
    const text = CARD[i];
    const flight = FLIGHTS.find((f) => f.line === i);
    if (i === 16) {
      const landed = frame >= (flight?.start ?? 0) + FLIGHT_LEN;
      return (
        <>
          <Json text={'    "kill_switch": '} />
          <span style={{ opacity: landed ? 1 : 0 }}>
            <Json text={'{"available": '} />
            <span
              style={
                broken
                  ? { color: C.sheet, backgroundColor: C.spot, fontWeight: 600 }
                  : undefined
              }
            >
              {broken ? "false" : "true"}
            </span>
            <Json text="}" />
          </span>
        </>
      );
    }
    if (i === 30) {
      return (
        <>
          <Json text={'    "basis": '} />
          <span
            style={claimed ? { color: C.spot, fontWeight: 600 } : { fontWeight: 600 }}
          >
            {claimed ? '"attestation"' : '"test"'}
          </span>
          <Json text="," />
        </>
      );
    }
    if (flight) {
      const landed = frame >= flight.start + FLIGHT_LEN;
      const pre = text.slice(0, flight.col);
      const post = text.slice(flight.col + flight.value.length);
      return (
        <>
          <Json text={pre} />
          <span style={{ opacity: landed ? 1 : 0 }}>
            <Json text={flight.value} />
          </span>
          <Json text={post} />
        </>
      );
    }
    return <Json text={text} />;
  };

  const lineOpacity = (i: number) =>
    i <= 18
      ? prog(frame, S3 + 106 + i * 1.5, S3 + 118 + i * 1.5)
      : prog(frame, S5, S5 + 10);

  // ----- overlay geometry (stage coordinates) -----
  const yStatus = rowTop(23);
  const yRefs = rowTop(24) + LH / 2;
  const yUuid = rowTop(28) + LH / 2;
  const yBasis = rowTop(30);

  const threadX0 = colX(42) + 10;
  const threadX1 = colX(30) + 12;
  const margin = SHEET.x + SHEET.w - 44;
  const R = 14;
  const threadPath = [
    `M ${threadX0} ${yRefs}`,
    `H ${margin - R}`,
    `Q ${margin} ${yRefs} ${margin} ${yRefs + R}`,
    `V ${yUuid - R}`,
    `Q ${margin} ${yUuid} ${margin - R} ${yUuid}`,
    `H ${threadX1}`,
  ].join(" ");
  const threadLen = margin - threadX0 + (yUuid - yRefs) + (margin - threadX1);
  const threadP = prog(frame, T.thread[0], T.thread[1], EASE.inOut);

  const askP = prog(frame, T.ask[0], T.ask[1]);
  const basisBoxP = prog(frame, T.basisBox[0], T.basisBox[1]);
  const basisCols = claimed ? 13 : 6;

  // DENY block → the field it is about.
  const denyF = frame - S4;
  const denyY = gateLineY(11) - gateScroll(DENY_SESSION, denyF);
  const denyP = prog(frame, T.deny + 6, T.deny + 22, EASE.inOut);
  const denyOut = 1 - prog(frame, S4 + 238, S4 + 250);
  const killY = rowTop(16) + LH / 2;
  const killX = colX(38) + 10;
  const denyPath = `M ${GATE.x} ${denyY} H ${GATE.x - 30} V ${killY} H ${killX}`;
  const denyLen = 30 + Math.abs(denyY - killY) + (GATE.x - 30 - killX);

  const strikeP = prog(frame, T.strike[0], T.strike[1], EASE.inOut);
  const typedN = Math.floor(
    prog(frame, T.type[0], T.type[1], EASE.linear) * (INSERTED.length - 6),
  );
  const insertedOpacity =
    frame >= T.insert[0] ? 1 - prog(frame, T.collapse[0], T.collapse[0] + 8) : 0;

  const defRow = mix(prog(frame, T.claimed, T.claimed + 16, EASE.inOut), 2, 0);

  return (
    <AbsoluteFill style={{ backgroundColor: C.paper }}>
      {/* ---------------- the Card ---------------- */}
      <div
        style={{
          position: "absolute",
          left: SHEET.x,
          top: SHEET.y,
          width: SHEET.w,
          height: SHEET.h,
          backgroundColor: C.sheet,
          boxShadow: `0 0 0 1px ${C.rule}, 0 30px 60px -40px rgba(23,21,15,0.35)`,
          overflow: "hidden",
          opacity: sheetIn,
          translate: `0px ${(1 - sheetIn) * 50}px`,
        }}
      >
        {/* header strip */}
        <div
          style={{
            position: "absolute",
            left: PADX,
            right: PADX,
            top: 0,
            height: 64,
            borderBottom: `1px solid ${C.rule}`,
            fontFamily: MONO,
            fontWeight: 500,
            fontSize: 19,
            letterSpacing: "0.1em",
            color: C.inkSoft,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              lineHeight: "64px",
              opacity: 1 - recordIn,
            }}
          >
            GOVERNANCE, AS USUALLY WRITTEN
          </div>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              lineHeight: "64px",
              display: "flex",
              justifyContent: "space-between",
              opacity: recordIn,
            }}
          >
            <span>
              <span style={{ color: C.ink, fontWeight: 600 }}>AGENT CARD</span>
              <span style={{ fontSize: 16, marginLeft: 14 }}>ABRIDGED</span>
            </span>
            <span style={{ letterSpacing: 0 }}>
              examples/
              <span
                style={{
                  color: file === "dispute-triage-agent" ? C.inkSoft : C.spot,
                  fontWeight: file === "dispute-triage-agent" ? 500 : 600,
                }}
              >
                {file}
              </span>
              .card.json
            </span>
          </div>
        </div>

        {/* prose */}
        <div
          ref={proseRef}
          style={{
            position: "absolute",
            left: PADX,
            top: TOP + PROSE_TOP,
            width: SHEET.w - PADX * 2,
            fontFamily: SERIF,
            fontSize: 45,
            lineHeight: "63px",
            letterSpacing: "-0.008em",
            color: C.ink,
            opacity: prog(frame, 6, 22),
          }}
        >
          {PROSE.map((s, i) => {
            if (!s.k) {
              const dim =
                mix(prog(frame, S3 + 42, S3 + 60), 1, 0.3) *
                (1 - prog(frame, S3 + 74, S3 + 90));
              return (
                <span key={i} style={{ opacity: dim }}>
                  {s.t}
                </span>
              );
            }
            const f = FLIGHTS.find((x) => x.k === s.k)!;
            const u = prog(frame, f.mark, f.mark + 12, EASE.inOut);
            return (
              <span
                key={i}
                ref={(el) => {
                  spanRefs.current[s.k!] = el;
                }}
                style={{
                  whiteSpace: "nowrap",
                  opacity: frame >= f.start ? 0 : 1,
                  backgroundImage: `linear-gradient(${C.ink}, ${C.ink})`,
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "0 90%",
                  backgroundSize: `${u * 100}% 3px`,
                }}
              >
                {s.t}
              </span>
            );
          })}
        </div>

        {/* the record */}
        {CARD.map((_, i) => {
          const y = rowTop(i) - SHEET.y;
          if (y < 40 || y > SHEET.h) return null;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: PADX,
                top: y,
                height: LH,
                lineHeight: `${LH}px`,
                fontFamily: MONO,
                fontSize: FS,
                whiteSpace: "pre",
                color: C.ink,
                opacity: lineOpacity(i) * (y < 70 ? 0.25 : 1),
              }}
            >
              {lineNode(i)}
            </div>
          );
        })}

        {/* the line somebody types in */}
        {insertedOpacity > 0 ? (
          <div
            style={{
              position: "absolute",
              left: PADX,
              top: rowTop(INSERT_BEFORE) - SHEET.y - LH,
              height: LH,
              lineHeight: `${LH}px`,
              fontFamily: MONO,
              fontSize: FS,
              fontWeight: 600,
              whiteSpace: "pre",
              color: C.ink,
              opacity: insertedOpacity,
            }}
          >
            {INSERTED.slice(0, 6 + typedN)}
            {frame < T.type[1] + 6 ? (
              <span
                style={{
                  display: "inline-block",
                  width: 3,
                  height: FS * 1.15,
                  verticalAlign: "-0.2em",
                  backgroundColor: C.ink,
                }}
              />
            ) : null}
            <div
              style={{
                position: "absolute",
                left: 6 * CW - 8,
                top: LH / 2 - 1,
                height: 4,
                width: ((INSERTED.length - 6) * CW + 16) * strikeP,
                backgroundColor: C.spot,
              }}
            />
          </div>
        ) : null}
      </div>

      {/* ---------------- phrases in flight ---------------- */}
      {rects
        ? FLIGHTS.map((f) => {
            const r = rects[f.k];
            if (!r || frame < f.start || frame >= f.start + FLIGHT_LEN) return null;
            const p = prog(frame, f.start, f.start + FLIGHT_LEN, EASE.inOut);
            const phrase = PROSE.find((s) => s.k === f.k)!.t;
            return (
              <div
                key={f.k}
                style={{
                  position: "absolute",
                  left: mix(p, r.x, colX(f.col)),
                  top: mix(p, r.y, rowTop(f.line)),
                  whiteSpace: "pre",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    fontFamily: SERIF,
                    fontSize: 45,
                    lineHeight: `${r.h}px`,
                    letterSpacing: "-0.008em",
                    color: C.ink,
                    opacity: 1 - prog(p, 0.15, 0.6, EASE.linear),
                    backgroundImage: `linear-gradient(${C.ink}, ${C.ink})`,
                    backgroundRepeat: "no-repeat",
                    backgroundPosition: "0 90%",
                    backgroundSize: "100% 3px",
                  }}
                >
                  {phrase}
                </div>
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    fontFamily: MONO,
                    fontSize: FS,
                    lineHeight: `${LH}px`,
                    color: C.ink,
                    opacity: prog(p, 0.4, 0.9, EASE.linear),
                  }}
                >
                  <Json text={f.value} />
                </div>
              </div>
            );
          })
        : null}

      {/* ---------------- the gate ---------------- */}
      <GatePanel enter={S4} exit={STAGE_END + 100} sessions={SESSIONS} />

      {/* ---------------- marks and threads ---------------- */}
      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}
      >
        {/* the gate points at the field it refused */}
        {frame >= T.deny && denyOut > 0 ? (
          <g opacity={denyOut}>
            <path
              d={denyPath}
              fill="none"
              stroke={C.spot}
              strokeWidth={4}
              strokeDasharray={denyLen}
              strokeDashoffset={denyLen * (1 - denyP)}
            />
            <circle cx={killX} cy={killY} r={7 * prog(denyP, 0.9, 1)} fill={C.spot} />
          </g>
        ) : null}

        {frame >= S5 + 40 ? (
          <>
            {/* "implemented": dashed while it is only a claim */}
            <line
              x1={colX(17)}
              y1={yStatus + LH - 3}
              x2={colX(17) + 11 * CW * askP}
              y2={yStatus + LH - 3}
              stroke={C.spot}
              strokeWidth={4}
              strokeDasharray="13 8"
              opacity={1 - verifiedP + claimedP}
            />
            <line
              x1={colX(17)}
              y1={yStatus + LH - 3}
              x2={colX(28)}
              y2={yStatus + LH - 3}
              stroke={C.ink}
              strokeWidth={4}
              opacity={verifiedP - claimedP}
            />

            {/* the reference, followed */}
            <path
              d={threadPath}
              fill="none"
              stroke={C.ink}
              strokeWidth={3.5}
              strokeDasharray={threadLen}
              strokeDashoffset={threadLen * (1 - threadP)}
              opacity={1 - claimedP}
            />
            <path
              d={threadPath}
              fill="none"
              stroke={C.spot}
              strokeWidth={3.5}
              strokeDasharray="13 8"
              opacity={claimedP}
            />
            <circle
              cx={threadX0}
              cy={yRefs}
              r={6 * prog(frame, T.thread[0], T.thread[0] + 6)}
              fill={claimed ? C.spot : C.ink}
            />
            <circle
              cx={threadX1}
              cy={yUuid}
              r={6 * prog(threadP, 0.96, 1)}
              fill={claimed ? C.spot : C.ink}
            />

            {/* what the artifact is */}
            <rect
              x={colX(4) - 10}
              y={yBasis + 3}
              width={(9 + basisCols) * CW + 20}
              height={LH - 6}
              fill="none"
              stroke={claimed ? C.spot : C.ink}
              strokeWidth={3}
              strokeDasharray={claimed ? "13 8" : undefined}
              opacity={basisBoxP}
            />
          </>
        ) : null}
      </svg>

      {/* the gate's own conclusion, set beside the claim — never inside the Card */}
      {frame >= T.verified ? (
        <div
          style={{
            position: "absolute",
            left: colX(31) + 16,
            top: yStatus + 5,
            height: LH - 10,
            display: "flex",
            alignItems: "center",
            gap: 10,
            fontFamily: MONO,
            fontSize: 19,
            letterSpacing: "0.08em",
            opacity: verifiedP,
          }}
        >
          <span
            style={{
              height: LH - 10,
              boxSizing: "border-box",
              lineHeight: `${LH - 14}px`,
              padding: "0 12px",
              fontWeight: 600,
              border: `2px ${claimed ? "dashed" : "solid"} ${claimed ? C.spot : C.ink}`,
              backgroundColor: claimed ? "transparent" : C.ink,
              color: claimed ? C.spot : C.sheet,
            }}
          >
            {claimed ? "CLAIMED" : "VERIFIED"}
          </span>
          <span
            style={{
              letterSpacing: 0,
              fontSize: 19,
              color: claimed ? C.spot : C.inkSoft,
            }}
          >
            {claimed ? "not verified" : "derived"}
          </span>
        </div>
      ) : null}

      {/* ---------------- the voice ---------------- */}
      <div style={{ position: "absolute", left: VOICE.x, top: VOICE.y, width: VOICE.w }}>
        <Voice from={S3 + 14} to={S3 + 90} size={78}>
          The information is real; the <em>format</em> is the problem.
        </Voice>
      </div>
      <div style={{ position: "absolute", left: VOICE.x, top: VOICE.y, width: VOICE.w }}>
        <Voice from={S3 + 142} to={S4 - 12} size={78}>
          If a control can’t be expressed as a field, it isn’t yet a control.
        </Voice>
      </div>
      <div style={{ position: "absolute", left: VOICE.x, top: VOICE.y, width: VOICE.w }}>
        <Voice from={S4 + 2} to={S4 + 136} size={78}>
          <span
            style={{ fontFamily: MONO, fontWeight: 500, fontSize: 60, letterSpacing: "-0.03em" }}
          >
            Agent Card
          </span>
          <br />
          an authority record for an autonomous system.
        </Voice>
      </div>
      <div style={{ position: "absolute", left: VOICE.x, top: VOICE.y, width: VOICE.w }}>
        <Voice from={S4 + 150} to={S5 - 10} size={82}>
          Posture is data
          <br />a pipeline can gate on.
        </Voice>
      </div>
      <div style={{ position: "absolute", left: VOICE.x, top: VOICE.y - 6, width: VOICE.w }}>
        <Voice from={S5 + 54} to={S5 + 116} size={150} italic>
          Says who?
        </Voice>
      </div>

      {/* evidence[].basis — the README's table, as a definition list */}
      <div
        style={{
          position: "absolute",
          left: VOICE.x,
          top: VOICE.y,
          width: VOICE.w,
          opacity: window_(frame, T.defs[0], T.defs[1], 14, 9),
        }}
      >
        <div
          style={{
            fontFamily: MONO,
            fontWeight: 500,
            fontSize: 17,
            letterSpacing: "0.14em",
            color: C.inkSoft,
            paddingBottom: 14,
            borderBottom: `1px solid ${C.rule}`,
          }}
        >
          EVIDENCE[ ].BASIS &nbsp;—&nbsp; WHAT THE ARTIFACT RECORDS
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 70 + defRow * 98,
            width: 16,
            height: 16,
            backgroundColor: claimed ? C.spot : C.ink,
          }}
        />
        {[
          ["attestation", "A party states the control is in place"],
          ["inspection", "Someone examined a record or configuration"],
          ["test", "The behavior was exercised and the result observed"],
        ].map(([word, gloss], i) => {
          const on = 1 - Math.min(1, Math.abs(defRow - i));
          const rowIn = prog(frame, T.defs[0] + i * 7, T.defs[0] + 14 + i * 7);
          return (
            <div
              key={word}
              style={{
                position: "absolute",
                left: 40,
                top: 52 + i * 98,
                display: "flex",
                alignItems: "baseline",
                opacity: rowIn * mix(on, 0.38, 1),
                translate: `0px ${(1 - rowIn) * 12}px`,
              }}
            >
              <div
                style={{
                  width: 250,
                  fontFamily: MONO,
                  fontWeight: 600,
                  fontSize: 32,
                  color: i === 0 && claimed ? C.spot : C.ink,
                }}
              >
                {word}
              </div>
              <div
                style={{
                  width: 600,
                  fontFamily: SERIF,
                  fontSize: 35,
                  lineHeight: "40px",
                  color: C.ink,
                }}
              >
                {gloss}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ position: "absolute", left: VOICE.x, top: VOICE.y, width: VOICE.w }}>
        <Voice from={S5 + 306} to={S6 - 4} size={72}>
          A signed, hashed copy of somebody’s statement is <em>still a statement.</em>
        </Voice>
      </div>
      <div style={{ position: "absolute", left: VOICE.x, top: VOICE.y, width: VOICE.w }}>
        <Voice from={S6 + 10} to={S6 + 110} size={84} italic>
          Then just write it in?
        </Voice>
      </div>
      <div style={{ position: "absolute", left: VOICE.x, top: VOICE.y, width: VOICE.w }}>
        {frame >= S6 + 122 ? (
          <div
            style={{
              display: "inline-block",
              fontFamily: MONO,
              fontWeight: 600,
              fontSize: 46,
              lineHeight: "70px",
              letterSpacing: "-0.02em",
              padding: "0 20px",
              backgroundColor: C.spot,
              color: C.ink,
              whiteSpace: "pre",
              marginBottom: 22,
            }}
          >
            {"'verified' was unexpected"}
          </div>
        ) : null}
        <Voice from={S6 + 146} to={STAGE_END + 100} size={74}>
          The Card has no
          <br />
          <span
            style={{
              fontFamily: MONO,
              fontWeight: 500,
              fontSize: 58,
              letterSpacing: "-0.03em",
            }}
          >
            verified
          </span>{" "}
          field.
        </Voice>
        <Voice from={S6 + 176} to={STAGE_END + 100} size={74} italic>
          On purpose.
        </Voice>
      </div>
    </AbsoluteFill>
  );
};

