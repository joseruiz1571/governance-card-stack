// Everything the gate "says" in this film.
//
// Captured by running scripts/card-gate.sh from governance-card-stack at
// commit 7258c4e with opa 1.19.1 and check-jsonschema 0.38.2, against the
// sample Card and three edited copies of it. Wording is verbatim. Long lines
// are wrapped to the panel's 55 columns; a lone "…" marks output that was
// left out (the sample Card's own passing block).
//
// `at` is frames after the session starts.

export type GateLine = {
  at: number;
  text: string;
  kind: "cmd" | "cont" | "out" | "dim" | "deny" | "fail" | "warn" | "pass";
  /** frames to type a command */
  typed?: number;
  /** substring to set apart */
  hl?: string;
};

export type GateSession = { start: number; end: number; lines: GateLine[] };

// 1. Quickstart step 3: switch off the kill switch on a high-risk agent.
export const DENY_SESSION: GateLine[] = [
  { at: 18, kind: "cmd", typed: 16, text: "jq '.escalation.kill_switch.available = false' \\" },
  { at: 34, kind: "cont", typed: 8, text: "    examples/dispute-triage-agent.card.json \\" },
  { at: 42, kind: "cont", typed: 6, text: "    > examples/broken.card.json" },
  { at: 66, kind: "cmd", typed: 10, text: "./scripts/card-gate.sh" },
  { at: 84, kind: "out", text: "Found 2 Card(s)." },
  { at: 88, kind: "out", text: "Card: examples/broken.card.json" },
  { at: 91, kind: "out", text: "  card_type: agent" },
  { at: 94, kind: "out", text: "  schema:    schemas/agent-card.schema.json" },
  { at: 100, kind: "out", text: "ok -- validation done" },
  { at: 104, kind: "out", text: "  policy:    governance.agent_card" },
  { at: 114, kind: "deny", text: "  DENY: HIGH/CRITICAL agents must declare an available" },
  { at: 114, kind: "deny", text: "  kill switch" },
  { at: 114, kind: "deny", text: "  (escalation.kill_switch.available = true)." },
  { at: 132, kind: "dim", text: "  …" },
  { at: 138, kind: "out", text: "Card gate FAILED — see DENY lines above." },
  { at: 156, kind: "cmd", typed: 5, text: "echo $?" },
  { at: 166, kind: "pass", text: "1" },
];

// 2a. The sample Card as shipped: its evidence has basis "test".
export const PASS_SESSION: GateLine[] = [
  { at: 0, kind: "cmd", typed: 8, text: "./scripts/card-gate.sh" },
  { at: 12, kind: "out", text: "Card: examples/dispute-triage-agent.card.json" },
  { at: 15, kind: "dim", text: "  …" },
  { at: 20, kind: "pass", text: "  PASS: no denials." },
];

// 2b. README, "Claimed versus verified": same Card, same artifact,
// but now the artifact is only somebody's word.
export const WARN_SESSION: GateLine[] = [
  { at: 0, kind: "cmd", typed: 14, text: "jq '.evidence[0].basis = \"attestation\"' \\" },
  { at: 14, kind: "cont", typed: 7, text: "    examples/dispute-triage-agent.card.json \\" },
  { at: 21, kind: "cont", typed: 5, text: "    > examples/claimed.card.json" },
  { at: 44, kind: "cmd", typed: 8, text: "./scripts/card-gate.sh" },
  { at: 58, kind: "out", text: "Card: examples/claimed.card.json" },
  { at: 61, kind: "dim", text: "  …" },
  { at: 68, kind: "warn", text: "  warn: Control MANAGE 2.3 (NIST AI RMF 1.0) is" },
  { at: 68, kind: "warn", hl: "claimed, not verified", text: "  claimed, not verified: none of its evidence has" },
  { at: 68, kind: "warn", text: "  basis 'inspection' or 'test'." },
  { at: 76, kind: "warn", text: "  warn: Control MAP 1.1 (NIST AI RMF 1.0) is" },
  { at: 76, kind: "warn", hl: "claimed, not verified", text: "  claimed, not verified: none of its evidence has" },
  { at: 76, kind: "warn", text: "  basis 'inspection' or 'test'." },
  { at: 84, kind: "warn", text: "  warn: Control Ongoing Monitoring (Federal Reserve SR" },
  { at: 84, kind: "warn", hl: "claimed, not verified", text: "  11-7) is claimed, not verified: none of its evidence" },
  { at: 84, kind: "warn", text: "  has basis 'inspection' or 'test'." },
  { at: 96, kind: "pass", text: "  PASS: no denials." },
];

// 3. Not in the README. Add `"verified": true` to a control and run the gate.
export const VERIFIED_SESSION: GateLine[] = [
  { at: 0, kind: "cmd", typed: 10, text: "./scripts/card-gate.sh" },
  { at: 16, kind: "out", text: "Found 2 Card(s)." },
  { at: 19, kind: "dim", text: "  …" },
  { at: 23, kind: "out", text: "Card: examples/verified.card.json" },
  { at: 26, kind: "out", text: "  card_type: agent" },
  { at: 29, kind: "out", text: "  schema:    schemas/agent-card.schema.json" },
  { at: 38, kind: "out", text: "Schema validation errors were encountered." },
  { at: 44, kind: "fail", text: "  ./examples/verified.card.json::$.governance." },
  { at: 44, kind: "fail", text: "  control_mappings[1]: Additional properties are not" },
  { at: 44, kind: "fail", hl: "('verified' was unexpected)", text: "  allowed ('verified' was unexpected)" },
  { at: 56, kind: "out", text: "  FAIL: schema validation failed — skipping the policy" },
  { at: 56, kind: "out", text: "  for this card, because the policy's rules assume a" },
  { at: 56, kind: "out", text: "  schema-valid input." },
  { at: 64, kind: "out", text: "Card gate FAILED — see DENY lines above." },
];
