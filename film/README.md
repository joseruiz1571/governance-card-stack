# Says who?

A 60-second film about [governance-card-stack](https://github.com/joseruiz1571/governance-card-stack),
built in code with [Remotion](https://www.remotion.dev).

1920 × 1080, 30 fps, 1795 frames (59.8 s), silent. Storyboard: [STORYBOARD.md](STORYBOARD.md).

## Render it

```bash
npm install
```

```bash
npm run render
```

The film lands in `out/says-who.mp4`. Fonts ship in `public/fonts`, so a render
needs no network. `npm run dev` opens Remotion Studio, where the film and each
scene have their own timeline.

## The idea

The repository's sharpest thought is a field it refuses to have. A control
marked `implemented` is a claim; the evidence it cites has a `basis`
(`attestation`, `inspection` or `test`); and whether the control counts as
verified is worked out by the gate, never written on the Card. Add
`"verified": true` yourself and the schema rejects the file.

So the film follows one word, `implemented`, and keeps asking who says so.
It ends on the comment in `policies/agent_card.rego` that answers it:
the answer cannot be typed in.

## Three treatments considered

| | **A. Says who?** (made) | **B. Authority record** | **C. Fail closed** |
|---|---|---|---|
| Thesis | Verified is derived, never declared | AI governance is a cataloguing problem | A check that can pass silently is not a check |
| Arc | A claim → a label a test broke → the Card → the gate → the missing field | PDFs collapse into catalogue cards; cross-references light up | Five green ticks, each shown to be hollow, each closed |
| Metaphor | A thread from a word to what it rests on | The library card catalogue | A turnstile that opens when nobody is there |
| Art direction | Paper, ink, one vermilion; serif against mono | Card stock, typewriter, rubber stamp | Terminal, monochrome green and black |
| Motion | Typed machine text, eased editorial text, drawn lines | Drawers, flips, stamps | Hard cuts, counters |
| Tone | Dry, exact, a little amused | Warm, archival | Tense, procedural |
| Last line | Verified cannot be typed in. | Governance is a cataloguing problem. | A gate that passes on an empty set is not a gate. |

B is the author's own framing and the obvious reading of the word "card"; it
would have been charming and said little about what the code does. C is true
to the engineering but is a list, and lists do not build. A has a question, an
antagonist from the real world, a turn, and a demonstration nobody has to take
on trust.

## Design decisions

- **Two voices.** Mono is the machine and is always typed or printed in steps.
  Serif is the editor and always eases in whole. The last line is serif: it is
  the one thing in the film that is not typed.
- **One spot colour, used as notation.** Dashed vermilion marks a claim nothing
  has checked. Solid vermilion is the gate refusing. Solid ink is something
  that resolved. The same two underlines sit under `implemented` in the first
  shot, under *test* and *label* at the end of the first act, and under
  *Verified* and *typed* in the last frame.
- **One page for the second act.** Card on the left, gate bottom right, voice
  top right. Nothing changes place for 37 seconds, so every movement is
  information: prose turning into fields, a reference being followed, a value
  flipping.
- **The gate is the only dark object,** and it prints only what the real gate
  printed.
- **The colophon applies the Card's rule to the film.** It says what is built,
  what is a stub, and what the terminal output rests on.

## Where every fact comes from

| On screen | Source |
|---|---|
| ~2,000,000 canary-seeded prompts, July–November; "providers often ignore these settings" | Dragos blog post, 19 Nov 2026, cited in the repo README |
| 3 providers off-boarded, 125 endpoints removed from ZDR eligibility | OpenRouter announcement, 22 Nov 2026, cited in the repo README |
| "A test found what the label had not." and the other serif lines in act two | Repo `README.md`, verbatim |
| The Card on the sheet | `examples/dispute-triage-agent.card.json`, abridged: lines dropped, none invented |
| The policy paragraph that turns into fields | Written for the film from that Card's own values and `docs/autonomy-levels.md` |
| Every line in the gate panel | `scripts/card-gate.sh` run at commit `7258c4e` with opa 1.19.1 and check-jsonschema 0.38.2; wording verbatim, long lines wrapped, omissions marked `…` |
| `'verified' was unexpected` | Same run. Not in the README: the film adds `"verified": true` to `control_mappings[1]` and the schema's `additionalProperties: false` rejects it |
| Closing comment | `policies/agent_card.rego`, lines 43–44 |

The dots, the "canary tripped" marks and their one-in-five ratio are an
illustration of how a canary test works, not data from the Dragos post.

The "VERIFIED / CLAIMED" tag beside `implemented` is the film's drawing of
`control_is_verified` in the policy. The real gate says nothing for a verified
control and prints a `warn` for a claimed one.

One thing the film leaves out: `basis` is itself declared by the Card's author.
The README says so, and says why it is still a narrower claim (one artifact,
one hash, open to a reviewer).

## Layout

```
src/
  Film.tsx              the timeline: four sequences
  Root.tsx              compositions (the film, and each scene on its own)
  theme.ts              colours, fonts, scene lengths
  gate-output.ts        captured gate output, with provenance
  scenes/
    ColdOpen.tsx        0:00  "status": "implemented" — Says who?
    Label.tsx           0:03  zero data retention, November 2026
    Stage.tsx           0:15  the Card, the gate, the basis, the missing field
    Close.tsx           0:52  Verified cannot be typed in.
  components/
    GatePanel.tsx       the terminal
    Voice.tsx           serif captions
  lib/anim.ts           the timing helpers everything uses
scripts/contact-sheet.sh  pull four frames from the render into one image
```

Timing lives in a `T` object at the top of each scene, in frames. Scene lengths
are in `theme.ts`.

Type: Newsreader and IBM Plex Mono, both under the SIL Open Font License.

Remotion is free for individuals and small teams; companies may need a
licence. See remotion.dev/license.
