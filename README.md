# MEC 404 · Fixtures and Workflow — Proof of Concept, Challenges 1–4

A single design package that answers all four challenge briefings: three fixturing modules on one
base plate, plus an automated Lego-car line, each documented with the eight-step method, each with a
ten-part acceptance test — and a narrated video to walk the viewer through it.

Built from the four Canvas briefings (`MEC 404 Skill - Challenge 1…4 Briefing CANVAS.pdf`).

## What the briefings actually ask for

| # | Part | Operation | Machine |
|---|---|---|---|
| 1 | `1"×3"` wood board — **17 × 59 mm actual**, 305 mm long | drill through the 17 mm thickness | standard drill press |
| 2 | 1–1½" ABS pipe — OD 48.3 / ID 38.1 / wall 5.1 mm | **split along the centreline** into two halves | miter or circular saw |
| 3 | `3"×3"` flat stock — **59 × 59 × 1.0 mm** | drill a hole pattern | standard drill press |
| 4 | Lego car kit | **automated** assembly, input → output, "no human interaction other than to initialize" | lab kit + automation |

Every challenge needs: a Development Plan, a Fixture Design data package, and a **narrated
acceptance-test video** — and the eight-step method documented step by step.

## In plain words

- We build three small holders, and one toy car line.
- Each holder keeps the part still, so the tool hits the same spot every time.
- We test with ten parts, not one. Ten parts show if the work repeats.
- Every step has a place for its mess. Chips, strings, slivers, and spare parts all have a bin.
- At the end the bench is clean, and the loan samples go back in their box.

## Where the mess goes

| What | Where it goes |
|---|---|
| Wood chips, MDF dust | vacuum, then the machine bin — never the floor |
| ABS strings and melt smear | vacuum at the kerf; used witness block to scrap |
| 1 mm slivers | labeled sharps cup — a magnet will not catch them |
| Used backing blocks, worn bushings | scrap bin, with a note of how many parts they lasted |
| LEGO bags and film | plastic recycling, flattened |
| LEGO spare parts | labeled zip bag, back in the kit |
| Paper drafts, failed prints | paper bin; one final sheet stays |
| Temp files, duplicate exports | delete; one folder, clear names |

Full six-division version, with workflow and tidiness checks: [`docs/SIX-DIVISIONS.md`](docs/SIX-DIVISIONS.md).

## Deliverables

| File | What it is |
|---|---|
| `docs/POC_DESIGN.md` | Development Plan: the eight steps, locating/clamping/support/guidance per challenge, the shared platform, prototype scope, submission map, risks |
| `docs/ACCEPTANCE_TEST.md` | Procedure, per-challenge criteria, record sheet, failure-investigation order, filming rules |
| `docs/ASSEMBLY_FLOW.md` | Challenge 4: flow chart, eight steps **per station**, PLC I/O and cycle logic, poka-yoke, jam recovery, training-video script |
| `data/bom.csv` | 20-line concept BOM, manual-shop buildable (plus lab automation) |
| `video/out/fixture-poc.mp4` | **11:34, 1280×720, narrated** — 37 chapters in 7 acts (6 are tidy-up chapters) |
| `video/out/poster-*.jpg` | One still per chapter (37), pulled from the finished video |
| `video/{script.json,scene.js,render.mjs,tts.ps1}` | The video as reproducible source |

## Watch

`video/out/fixture-poc.mp4`

| Time | Act | Chapters | What it covers |
|---|---|---|---|
| 0:00 | **Method** | 7 | deliverables, the eight steps, the platform, 3-2-1 locating, clamp rules, **tidy: the bench stays clear** |
| 2:11 | **Ch 1 · wood** | 6 | 17 × 59 × 305 spec, blow-out failure, channel + stop + bushing + backing, the four-move cycle, measurement, **tidy: chips and dust** |
| 4:02 | **Ch 2 · ABS** | 6 | Ø48.3 split, why a vise fails, cradle + kerf slot, two-pass cut, symmetry, **tidy: plastic strings** |
| 5:54 | **Ch 3 · sheet** | 6 | 59 × 59 × 1 spec, dishing and tear-out, pressure plate + MDF, 20 s cycle, measurement, **tidy: slivers are sharps** |
| 7:40 | **Acceptance** | 2 | the ten-part protocol and the deviation chart |
| 8:22 | **Ch 4 · automation** | 6 | automated brief, 8-nest flow, one station in eight steps, PLC + fail-safe, training script, **tidy: small parts are a hazard** |
| 10:20 | **Close** | 4 | loan-sample rules, submission map, **tidy: leave the shop ready**, summary |

Every chapter states its argument, its failure mode, and its measurement. Each division also ends
with a **tidy-up chapter**: what gets messy, where it goes, and what must be true before you leave.
The film is the documents read aloud and drawn, so the two never disagree. Narration is exactly
`video/script.json`; drawings are `video/scene.js`.

## The voice

Narration is a **Microsoft neural voice** (`en-US-BrianNeural`, casual and sincere) through
`edge-tts` — free, no key, and nothing like the old desktop robot. To change voice and re-render:

```bash
VOICE=en-US-AndrewNeural node video/render.mjs    # warm, confident
VOICE=en-US-GuyNeural    node video/render.mjs    # energetic
VOICE=en-US-AvaNeural    node video/render.mjs    # friendly female
```

A recognisable real-person voice (e.g. a celebrity) is not something this pipeline can or should
clone; using someone's actual voice needs their consent. A named human narrator would need to
record it, and the script is written to be read out loud.

## Re-render

```bash
node video/render.mjs          # TTS → frames → mux (≈2 min; needs Edge on :9334 + ffmpeg)
node video/render.mjs --frames # frames only
```

Narration lives in `video/script.json`; scene lengths re-time themselves to the new audio. Each
frame is a pure function of scene progress, so any frame can be pulled as a still.

## Design in one paragraph

A 300 × 200 × 12 mm base plate carries a 50 mm M6 grid and two Ø8 dowel datums; every module lands
on the dowels and is held by two thumbscrews, so the drill press never has to be re-indicated. The
wood module is a channel with an end stop and a consumable MDF backing block. The ABS module is a
half-round cradle whose kerf slot is the only path the blade can take, which is what keeps a round
part from rotating off centreline. The sheet module clamps through a polycarbonate pressure plate
(with clearance holes and 0.5 mm gap stops) onto fresh MDF backing, so a 1 mm sheet neither
dishes nor tears out. Challenge 4 replaces hand stations with eight indexing nests, five press
stations, a part-present sensor per press, and a documented jam-recovery procedure.

## Honest limits

- **The eight-step names are an instantiation.** The briefings point to a support document for the
  canonical wording; rename section 2 of `docs/POC_DESIGN.md` and the structure holds.
- **Tolerances are proposed**, not given. They are tight enough to be meaningful and loose enough to
  hit with a drill press and hand tools.
- **The rubric was not readable** in the supplied PDFs (it is a linked/image page), so grading
  emphasis is inferred from the submission lists.
- **The video is a rendered animation of the concept**, not footage of a built fixture. It is
  structured exactly like the required acceptance walkthrough (zero the datum → operate → measure →
  ten parts on the bench) so it can be re-shot with real parts and the same narration.
- The earlier photo `IMG_0973.JPG` was unreadable at every rotation; these PDFs supersede it with
  the real part dimensions.

MIT © David Sitthideth
