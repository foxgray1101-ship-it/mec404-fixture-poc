# Acceptance Test — procedure, criteria, record sheet

**Purpose:** prove the fixture repeats, not that one part came out well. One good part is an
anecdote; ten parts with a recorded range is capability. Run the whole sheet before filming — the
video should show the *result*, not the experiment.

### In plain words

- One good part proves nothing. Ten parts show the truth.
- Clean the seat first. Dirt makes a good fixture look bad.
- Write the numbers down as you go. Do not trust your memory.
- The spread is the big number minus the small number. That is the score.

**Common setup, every challenge**
1. Clean the base plate and module faces; chips under a part are the number-one cause of a bad reading.
2. Seat the module on the dowels by hand (it should drop, not need a tap); finger-tight + ¼ turn on both thumbscrews.
3. Zero the measurement reference on the **fixture datum**, not on the part.
4. Mark ten parts 1–10 on the same face, same orientation, with a paint marker.
5. Start the stopwatch at the first cutting motion; stop when the part leaves the nest.

---

## 1. Challenge 1 — wood board, 17 × 59 × 305 mm

| Measurement | Instrument | Pass |
|---|---|---|
| Hole position from end stop | caliper, hole centre to end face | ±0.30 mm |
| Perpendicularity of hole | square on a drill rod, or pin in hole against square | ≤ 0.5° |
| Exit-face splinter | visual + 1 mm feeler between splinters | no splinter > 1.0 mm |
| Cycle time | stopwatch | ≤ 30 s |
| Repeatability, 10 parts | max − min of position | ≤ 0.20 mm |

## 2. Challenge 2 — ABS pipe split along centreline

| Measurement | Instrument | Pass |
|---|---|---|
| Symmetry of split | caliper across each half at 3 stations | both halves 24.15 mm ±0.50 mm |
| Straightness of cut | straightedge + feeler along the kerf | ≤ 1.0 mm over 305 mm |
| Melt smear / burr | visual at 3×, feeler | no smear; burr ≤ 0.5 mm |
| Wall collapse at the cut | caliper across the cut edge | wall 5.1 mm ±0.3 mm |
| Cycle time | stopwatch | ≤ 60 s |
| Repeatability, 10 parts | max − min of symmetry dimension | ≤ 0.50 mm |

## 3. Challenge 3 — flat stock, 59 × 59 × 1.0 mm

| Measurement | Instrument | Pass |
|---|---|---|
| Hole position from fences | caliper or pin gauge against edge | ±0.20 mm |
| Hole diameter | plug gauge (go / no-go) | go enters, no-go does not |
| Tear-out on exit face | backlight + 3× loupe | no tear-out; edge clean |
| Flatness after drilling | dial indicator on surface plate | ≤ 0.30 mm |
| Cycle time | stopwatch | ≤ 20 s |
| Repeatability, 10 parts | max − min of position | ≤ 0.15 mm |

## 4. Challenge 4 — automated Lego line

| Measurement | Instrument | Pass |
|---|---|---|
| Consecutive cars without intervention | count | 20 |
| Cycle time | PLC counter / stopwatch over 10 cycles | ≤ 12 s |
| First-pass yield | accepted ÷ attempted | ≥ 95% |
| Jam recovery | timed procedure, no reaching into the nest | ≤ 60 s |
| Fail-safe behaviour | remove one part mid-cycle | line halts, station light on, no press fire |

---

## Record sheet

```
Challenge: ____   Part: ______________   Fixture/module: __________   Date: ________
Operator: __________   Ambient: ____ °C   Backing block used: Y / N   Block age: ____ parts

Part | Cycle s | Position dev (mm) | Perp / gauge | Burr or tear-out (mm) | Pass?
-----+---------+-------------------+--------------+-----------------------+------
  1  |         |                   |              |                       |
  2  |         |                   |              |                       |
  3  |         |                   |              |                       |
  4  |         |                   |              |                       |
  5  |         |                   |              |                       |
  6  |         |                   |              |                       |
  7  |         |                   |              |                       |
  8  |         |                   |              |                       |
  9  |         |                   |              |                       |
 10  |         |                   |              |                       |

Mean deviation: ______   Max − Min (repeatability): ______   Mean cycle: ______
Backing block replaced at part: ____   PASS / FAIL: ______   Notes: __________________
```

**ABS symmetry sub-sheet (Challenge 2)**

```
Station along length (mm) |  Upper half (mm) |  Lower half (mm)  |  Difference
          0               |                  |                   |
         100              |                  |                   |
         200              |                  |                   |
         305              |                  |                   |
```

## Failure order of investigation

Do not re-run until you have checked, in this order:

1. **Chips or dust** under the part or under the module (most common).
2. **Clamp** not fully over-centre, or clamped on the hole line instead of beside it.
3. **Dowel pins** not seated, or module swapped without re-zeroing.
4. **Backing block** exhausted (wood/ABS witness hole ragged, MDF torn).
5. **Bushing or kerf slot** worn — both are designed to be replaced in under a minute.
6. **Part** out of spec on receipt (check the sample log from §4 of the design doc).

## Filming notes (the video is part of the submission)

- Show the setup being zeroed, not just the cut.
- Show the gauge **going in** and the no-go **stopping**.
- Get the caliper digits legible on camera; if they are not, overlay them.
- End on the ten parts laid out in a row — with the record sheet visible. That is the proof shot.
- Narrate *why* each feature exists while you touch it: bushing, stop, clamp position, backing block.


## After the test: clean up

| What | Where it goes |
|---|---|
| Test parts | keep with the report, or scrape only if the instructor says so |
| Used backing blocks and worn bushings | scrap bin, with a note of parts lasted |
| Printed sheets | paper bin; only the signed sheet stays |
| Sharps (1 mm slivers, deburr cloth) | labeled sharps cup, sealed |
| Failed photos, duplicate exports | delete; keep one folder with clear names |

**Tidy check before you leave:** bench empty, tools on the shadow board, clamps open, machine off,
guard down, sample box closed, bins emptied or labeled, and one folder with the report and the video
link in it.
