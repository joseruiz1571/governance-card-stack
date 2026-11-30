# Storyboard — Says who?

![Twelve frames from the film](docs/storyboard.png)

Frames read left to right, top to bottom. Times are from the final render.

| # | Time | Beat | On screen | What it is doing |
|---|---|---|---|---|
| 1 | 0:00 | A claim | `"status": "implemented"` types on. A dashed vermilion line draws under the word. *Says who?* | The whole film in one line. Dashed vermilion is introduced as "nothing has checked this". |
| 2 | 0:04 | A label | The question holds across the cut; the JSON becomes a **ZERO DATA RETENTION** tag on an opaque box. Prompts flow in, one in five carrying a canary. | The problem, in the world: a label nobody outside could check. |
| 3 | 0:11 | What a test found | Canaries trip on the far side. The tag is struck. 3 providers off-boarded; 125 endpoints lose the label, one struck mark each. | The label was a claim. A test found out. |
| 4 | 0:13 | First statement | *A test found what the label had not.* Solid ink under *test*, dashed vermilion under *label*. | States the notation once, in words. |
| 5 | 0:16 | Governance as prose | A policy paragraph on a sheet. *The information is real; the format is the problem.* | The second problem: nothing can ask a paragraph a question. |
| 6 | 0:20 | Prose becomes a record | Five phrases lift out of the paragraph and land as values in the Agent Card's JSON. *If a control can't be expressed as a field, it isn't yet a control.* | The transformation the project proposes, shown as a transformation. |
| 7 | 0:27 | The gate | `jq` switches the kill switch off; `card-gate.sh` runs; the DENY block draws a line back to the field. `echo $?` prints `1`. | Posture as data a pipeline can refuse. |
| 8 | 0:38 | Following the claim | Back to `implemented`. A thread runs from `evidence_refs` to the evidence item. `basis: "test"`; the gate's tag reads VERIFIED, derived. | The opening question gets an answer: says this artifact, of this kind. |
| 9 | 0:42 | Same artifact, weaker basis | `basis` becomes `attestation`. Thread, underline and tag turn dashed vermilion. Three `warn` lines: *claimed, not verified*. | The distinction the 0.2.0 spec exists for. |
| 10 | 0:46 | The shortcut | *Then just write it in?* A cursor types `"verified": true` into the control. | The tempting fix. |
| 11 | 0:49 | Refused | `'verified' was unexpected`. The line is struck and removed. *The Card has no `verified` field. On purpose.* | The climax is a real schema error. |
| 12 | 0:53 | Close | *Verified cannot be typed in.* The source comment it comes from. Lockup and a colophon: what is built, what is a stub, `basis: test`. | The thesis in five words, and the film held to its own subject's standard. |

## Timeline

| Frames | Time | Scene | File |
|---|---|---|---|
| 0–104 | 0:00–0:03.5 | A claim | `src/scenes/ColdOpen.tsx` |
| 105–459 | 0:03.5–0:15.3 | A label | `src/scenes/Label.tsx` |
| 460–699 | 0:15.3–0:23.3 | Prose becomes a record | `src/scenes/Stage.tsx` (`S3`) |
| 700–954 | 0:23.3–0:31.8 | The gate refuses a Card | `Stage.tsx` (`S4`) |
| 955–1344 | 0:31.8–0:44.8 | Claimed versus verified | `Stage.tsx` (`S5`) |
| 1345–1584 | 0:44.8–0:52.8 | The missing field | `Stage.tsx` (`S6`) |
| 1575–1794 | 0:52.5–0:59.8 | Close | `src/scenes/Close.tsx` |
