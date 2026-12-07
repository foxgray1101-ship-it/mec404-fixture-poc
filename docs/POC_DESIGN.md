# MEC 404 — Fixtures and Workflow · Proof of Concept, Challenges 1–4

**Course:** MEC 404 Fixtures and Workflow (Clover Park Technical College)
**Method:** the eight-step method, applied to each challenge
**Deliverables per challenge:** Development Plan · Fixture Design data package · narrated acceptance-test video

This document is the **Development Plan** content for all four challenges, plus the reasoning that
makes the fixture designs defensible. Measured numbers, measurement methods and the record sheet are
in [`ACCEPTANCE_TEST.md`](ACCEPTANCE_TEST.md). Challenge 4's line is in
[`ASSEMBLY_FLOW.md`](ASSEMBLY_FLOW.md). Parts list in [`../data/bom.csv`](../data/bom.csv).

## In plain words

- A part must not move. If it moves, the hole lands somewhere new.
- So we hold it in a shaped seat. Then we clamp it where it cannot bend.
- We put something under the exit, so the tool does not tear the part.
- We let a hard guide find the spot, not the person.
- Then we measure ten parts, and we report the spread.

---

## 1. What was actually asked

| # | Brief (verbatim targets) | Machine | The real difficulty |
|---|---|---|---|
| 1 | Drill `1"×3"` wood boards, **17 × 59 mm actual**, 305 mm (12") long | standard drill press | Soft, splintering material; the board is 59 mm wide and only 17 mm thick, so it wants to skate and to blow out on exit |
| 2 | **Split 1–1/2" ABS pipe along its centreline**, OD 1.9" / ID 1.5" / wall 0.2" | miter or circular saw | A round, slippery, thin-wall tube must not rotate while a blade rips it lengthwise |
| 3 | Drill **3"×3" (59 × 59 mm) flat stock, 1 mm thick** | standard drill press | 1 mm sheet deforms under clamp load and tears out on exit; it cannot be held by its edges alone |
| 4 | **Automated** Lego-car assembly, input stage → output stage, "machine centred, no human interaction other than to initialize" | lab Lego kits + automation | Not a manual line: stations must sequence, sense, and refuse bad parts without a person |

Every challenge also requires the **eight-step method documented step by step**, which is what
section 2 forces.

## 2. The eight steps, as used here

The briefings require "the 8-steps method" and point to a support document for its canonical names.
The eight steps below are the structure used throughout this package; if the course's names differ,
rename the rows — the *content* under each step is unchanged.

| # | Step | The question it answers | Artefact in this package |
|---:|---|---|---|
| 1 | **Requirement** | What part, what operation, what tolerance, how many? | §3, per-challenge spec table |
| 2 | **Locating scheme** | Which surfaces are the datum, and how many degrees of freedom are removed? | 3-2-1 maps, §3 |
| 3 | **Clamping scheme** | Where do I push so the part cannot move *and* cannot distort? | clamp callouts, §3 |
| 4 | **Support & rigidity** | What backs the part up against tool force? | backing blocks, cradle, support screws |
| 5 | **Tool guidance** | How does the tool find the position instead of the operator? | bushings, kerf slot, end stops |
| 6 | **Clearance, waste, safety** | Where do chips, dust and the offcut go; what can hurt someone? | open bottoms, dust port, offcut stand |
| 7 | **Build & first article** | What is the cheapest thing that proves the concept? | prototype scope, §5 |
| 8 | **Measure & revise** | What number proves it worked, and what do I change if it did not? | ten-part run, `ACCEPTANCE_TEST.md` |

## 3. The platform idea

All three fixturing challenges use **one base plate** with swappable top tooling. That is how the
course work compounds: the second and third challenge cost a module, not a fixture.

```
   module:  wood channel │ ABS cradle │ sheet & backing pod
            ▼            ▼             ▼
  ┌──────────────────────────────────────────────────────┐
  │  BASE PLATE  300 × 200 × 12   M6 grid @ 50 mm        │
  │  datum: 2 × Ø8 dowel pins · clamp: 2 × M6 thumbscrew │
  └──────────────────────────────────────────────────────┘
```

Changeover target **≤ 30 s** without re-indenting the drill press (dowels locate the module; the
spindle never has to be re-referenced between modules).

### 3.1 Challenge 1 — drilling 17 × 59 mm wood, 305 mm long

**Spec:** 17 × 59 mm cross-section, 305 mm length, drilled through the 17 mm thickness, one hole
located from the end face. Wood = soft, abrasive, splinter-prone.

**Locating (3-2-1):** the 59 mm width sits in a machined channel (2 faces = 2 DOF), the underside
rests on the channel floor (1 DOF + rotation about the long axis), and the end face hits an
adjustable stop (1 DOF). Remaining rotation is killed by channel side contact over 305 mm.

**Clamping:** a cam clamp pushes the board **down and against the far channel wall** at a point
~25 mm from the hole — never on top of the hole, which would crush the fibres and oval the hole.

**Support:** a **sacrificial backing block** (MDF or ply, 6 mm) under the exit face. This is the
single most important part of the wood fixture: it converts a blow-out into a clean exit. Backing is
consumable, replaced when the witness hole gets ragged.

**Tool guidance:** hardened bushing plate (Ø6, Ø8, Ø10 slip bushings) over the channel; bushing
length ≥ 1.5 × drill Ø. The stop sets position, the bushing sets perpendicularity.

**Waste/safety:** channel open at the bottom, dust port to a shop vac, no gloves at the spindle,
board fully supported so it cannot lift on retract.

**Acceptance (proposed targets):** hole position ±0.30 mm from the end stop; perpendicularity
≤ 0.5°; no splinter > 1 mm on the exit face; cycle ≤ 30 s; spread over 10 parts ≤ 0.20 mm.

### 3.2 Challenge 2 — splitting 1.5" ABS pipe along the centreline

**Spec:** OD 48.3 mm, ID 38.1 mm, wall 5.1 mm, split lengthwise into two equal halves.

**Why this is the hard one:** the part is round. Any fixture that only clamps across the top lets
the tube rotate on the first tooth engagement, and the cut walks off centreline. The cut line must be
established **by the fixture**, not by the operator's eye.

**Locating:** a **half-round cradle** machined to the pipe OD (48.3 mm + 0.1 clearance) holds the
lower half; the pipe is pushed axially against an end stop. Rotation is removed by a **kerf slot
through the cradle's crown**, which is the only place the blade can enter — so the cut plane is
fixed. The cradle is the datum for the centreline.

**Clamping:** two over-centre clamps across the crown, either side of the blade path, pressing the
pipe into the cradle. Clamp force must be *between* the supports, not over the slot, or the tube
ovalses and pinches the blade.

**Support:** cradle supports 180° of the circumference; the **offcut half** is supported by a
matching lower cradle segment so it cannot drop into the blade. A roller stand takes the far end of
the 305 mm length.

**Tool guidance:** the kerf slot is 3 mm wide × 8 mm deep in an aluminium cradle insert; the saw's
guide runs in it. The blade exits into a sacrificial HDPE block — melted plastic on a witness block
is the signal that feed rate is too high, which matters for ABS.

**Waste/safety:** ABS swarf is stringy — vacuum port at the kerf exit; eye protection; blade guard
never pinned up; offcut secured before the cut so it does not become a projectile.

**Acceptance (proposed targets):** split symmetry (both halves within ±0.5 mm of nominal 24.15 mm
across the cut); straightness ≤ 1.0 mm over 305 mm; no melt smear or burr > 0.5 mm; cycle ≤ 60 s;
spread over 10 parts ≤ 0.50 mm.

### 3.3 Challenge 3 — drilling 59 × 59 × 1 mm flat stock

**Spec:** 59 × 59 mm square, 1.0 mm thick, drilled through, hole pattern referenced to two edges.

**Locating:** two machined **edge fences** (X and Y) give 3 DOF; the sheet is pushed into the corner
by a spring plunger so it registers the same way every time. No pins through the part — a 1 mm hole
would be a clearance hole and would not locate.

**Clamping:** a **transparent polycarbonate pressure plate** with clearance holes for the bushings
clamps *around* the hole, never on it. Clamp load is limited by the plate's own compliance — a
0.5 mm gap stop under each clamp screw prevents the operator from over-tightening and dishing the
sheet.

**Support:** the sheet sits on a **sacrificial 6 mm MDF backing** with a fresh area under each hole
position. This does three jobs: stops tear-out, stops the sheet from dishing, and gives the drill a
witness hole to exit into. Backing is indexed so it can be rotated to a fresh patch (4 positions).

**Tool guidance:** drill bushing plate (Ø4, Ø6, Ø8) fixed to the pressure plate, so the hole pattern
is set by the plate, not by marking out. Bushing length ≥ 1.5 × Ø, and a **spindle-depth stop** so
the drill breaks through by 0.5 mm only — a 1 mm sheet does not tolerate 3 mm of breakthrough.

**Waste/safety:** the sheet is 1 mm — edges are sharp; deburr block at the same height as the
fixture so the part is deburred without re-chucking. Vacuum at the bushing.

**Acceptance (proposed targets):** hole position ±0.20 mm from the fences; go/no-go plug gauge;
**no tear-out** on the exit face; flatness ≤ 0.3 mm after drilling; cycle ≤ 20 s; spread ≤ 0.15 mm.

### 3.4 Challenge 4 — automated Lego-car assembly

The brief is explicit that this is **machine-centred, with no human interaction beyond
initialization** — so it is not seven manual stations. Full detail in [`ASSEMBLY_FLOW.md`](ASSEMBLY_FLOW.md);
the shape is:

- **Stations:** input magazine → chassis nest → axle press → wheel press → body nest → roof press →
  check → output chute. Each station has an actuator, a sensor and a defined fail state.
- **Transport:** indexing conveyor (or a rotary table) advances one car per cycle; the nest is the
  fixture and repeats position to the actuator, exactly like the base plate in §3.
- **Cycle:** 12 s nominal → 5 cars/min; takt set by the slowest station (body press).
- **Error-proofing by geometry, not inspection:** the body shell only seats on a 2-pin nest; the
  roof plate only drops into a recess. A reversed part physically stops the press.
- **Sensing:** a photoelectric at each nest confirms "part present" before the actuator fires; a
  missing part halts the cycle and lights the station — that is the only human interaction.
- **Video is a training video** for the operator who initializes and supports the line: startup,
  what each light means, how to clear a jam, what never to reach into.

**Acceptance (proposed targets):** 20 consecutive cars with zero manual interventions after
start-up; cycle ≤ 12 s; first-pass yield ≥ 95% (check station reject < 1 in 20); jam recovery
≤ 60 s using only the documented procedure.

## 4. Sample handling (from the briefings)

The parts are **on loan, unique, possibly wrong, and irreplaceable** — the briefing's own words are
"treat all product/target samples like they were holy / secret / made of sugar". Operating rules for
this package:

1. Nothing is ever clamped on a finished/visible face; jaws and clamps get soft pads (masking tape
   or 1 mm HDPE).
2. No measurement is made by flexing the sample. Fixtures are set from the **fixture**, then checked
   against the sample.
3. Each sample is photographed on receipt, and its condition logged before the first cut.
4. If a sample is already wrong (short, twisted, oval), that is recorded and the fixture is set to
   the **drawing**, not to the bad part — otherwise one bad sample propagates.

## 5. Prototype scope (what "build it" means for a PoC)

| Item | Build level | Why that is enough |
|---|---|---|
| Base plate | drilled and tapped 6061, or 18 mm MDF with a steel wear plate | Proves changeover and datum repeatability |
| Wood channel | 3 pieces of 18 mm MDF, glued and screwed, faced with tape | Proves anti-rotation + backing-block logic |
| ABS cradle | 3D printed half-round insert (PLA), or a routed wooden block with a half-round groove | Proves the kerf-slot centreline argument |
| Sheet pod | 6 mm MDF backing + polycarbonate pressure plate | Proves tear-out and dishing control |
| Lego line | lab conveyor/rotary index + Lego-built station mechanisms, servo/pneumatic presses | Proves the automated sequence and jam handling |

## 6. Submission map

| Challenge | Canvas dropbox | What goes in it |
|---|---|---|
| 1 | DP: Basic Shapes – Drill Operation | this document, §2–§3.1 + BOM + fixture captures |
| 1 | Fixture Design: Drill Operation | dimensioned views of channel, bushing plate, stop, backing |
| 1 | Video: Drill Operation – Acceptance Test | `video/out/fixture-poc.mp4` chapters 1–3, re-shot with real parts |
| 2 | DP / Fixture Design / Video — Saw Operation | §3.2 + cradle drawings; video chapters 1–2, 4 |
| 3 | DP / Fixture Design / Video — Drill Flat Stock | §3.3 + sheet pod drawings; video chapters 1–2, 5 |
| 4 | DP: Assembly Operation – Lego Car | §3.4 + `ASSEMBLY_FLOW.md` |
| 4 | Process Flow Chart – Lego Car | `ASSEMBLY_FLOW.md` §1 |
| 4 | Assembly Step Documentation – Lego Car | `ASSEMBLY_FLOW.md` §2–§3 (eight steps per station) |
| 4 | Video: Assembly process of a product | training-video script, `ASSEMBLY_FLOW.md` §6 |

## 7. Risks

| Risk | Effect | Mitigation |
|---|---|---|
| Wood splinter on exit | Fails the visual criterion | Sacrificial backing block, replaced every 10 parts |
| Board skates during spotting | Hole off position | Bushing + channel walls; never spot-drill by eye |
| ABS tube rotates at blade entry | Cut walks off centreline | Kerf slot in the cradle crown is the only blade path |
| ABS melts at high feed | Smear, dimensional loss | Witness block; feed in two passes, let the blade do the work |
| 1 mm sheet dishes under clamp | Flatness fail | Pressure plate with 0.5 mm gap stops; clamp around, not on, the hole |
| Tear-out under 1 mm sheet | Reject | Fresh MDF backing patch per hole block |
| Lego part mis-orientation | Jam or scrap | 2-pin / recess nests: wrong part cannot seat |
| Automation jam needs a person | Fails "no human interaction" | Documented jam-recovery procedure; missing-part sensor halts instead of pressing |

## 8. Debris and tidiness, per challenge

Nothing in the briefings says where chips or offcuts go. These are practical rules that fit the work.

| Challenge | Debris | Where it goes | Tidy before you leave |
|---|---|---|---|
| 1 wood | chips, MDF dust, used backing blocks | vacuum at the channel; blocks to scrap | channel brushed, block turned to a fresh face, clamp open |
| 2 ABS | plastic strings, melt smear, offcut halves | vacuum at the kerf; witness block swapped, not scraped | cradle slot clean, guard down, halves labeled in a tray |
| 3 sheet | razor-sharp slivers, deburr cloth, MDF patches | slivers and cloth in a labeled sharps cup | sheet flat in a folder, plate on its hook, floor checked with a torch |
| 4 line | bags, film, cardboard, spare small parts | bags to recycling; spares in a labeled bag in the kit | line powered down, e-stop pressed, nests empty, floor checked |

**The one safety rule that is in the source:** the LEGO booklet prints a small-parts warning. Loose
parts on the floor are a choking hazard, so the floor gets checked before anyone leaves.

## 9. Honest limits

- **The eight-step names are an instantiation.** The briefing points to a support document for the
  canonical wording; this package keeps the structure and would be renamed in one pass.
- **Tolerances are proposed**, not given by the briefing. They are set tight enough to be meaningful
  and loose enough to hit with a drill press and hand tools.
- **The rubric was not readable** in the provided PDFs (it is a linked/image page), so grading
  emphasis is inferred from the submission list.
- **The video is a rendered animation of this concept**, not footage of a built fixture. It is
  structured like the required acceptance-test walkthrough so it can be re-shot with real parts.
- The second photo from the earlier message (`IMG_0973.JPG`) was unreadable at every rotation; these
  PDFs supersede it with the real dimensions.


## 10. Plain words

| Term | Plain meaning |
|---|---|
| Development Plan | the written plan of what, how, when, and how you will know it worked |
| Framework / 8 steps | the outline the plan follows, so nothing is skipped |
| IPO | input, process, output — what goes in, what happens, what comes out |
| System map | a drawing of what connects to what |
| Tag table | names for every sensor, valve, and wire |
| HMI | the screen a person uses to run the machine |
| Currencies | the numbers we measure, like time per part |
| Acceptance test | the fixed test that proves the work meets the plan |
| Bushing | a hard guide that makes the drill land in the same spot |
| Kerf slot | the groove the saw blade must follow |
