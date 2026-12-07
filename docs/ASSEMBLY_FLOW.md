# Challenge 4 — Automated Lego-Car Assembly Line

**Brief:** "an automated process, machine centred, with no human interaction other than to
initialize the process", input stage → output stage, with a process flow chart, eight-step
documentation **for each assembly step**, and a narrated **training video** for the operator who
runs the line.

### In plain words

- The line builds the car without hands. A person only starts it.
- Every station checks that a part is there before it presses.
- If a part is on wrong, it cannot seat. So the line refuses it.
- If a part is missing, the line stops. It does not press an empty nest.
- After the run, the line is off, the nests are empty, and the floor is checked for small parts.

---

## 1. Process flow chart

```
  INPUT STAGE                          ASSEMBLY STAGES (indexing)                       OUTPUT
 ┌───────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌────────┐
 │  S0 KIT   │──►│ S1 CHASSIS│──►│ S2 AXLES │──►│ S3 WHEELS│──►│  S4 BODY │──►│  S5 ROOF │──►│ S6 CHECK│──┐
 │  magazine │   │  nest     │   │  2 presses│  │ 4 presses│  │ 2-pin nest│  │ recess   │   │  sensors │  │
 └───────────┘   └──────────┘   └──────────┘   └──────────┘   └──────────┘   └──────────┘   └────┬─────┘  │
       ▲                                                                                          │        │
       │  operator: load magazine, press START, clear a flagged jam only                              │
       │                                                                                          ▼        ▼
       └──────────────────────────────  S7 OUTPUT CHUTE  ◄──── pass ────  check OK       reject bin ───►  tagged
```

**Cycle:** 12 s per car (5 cars/min). Takt is set by S4 (body press), the longest station.
**Transport:** indexing table with 8 nests; one nest = one fixture. Nests repeat position to every
actuator, which is the same argument as the dowel-pin base plate in the fixturing challenges.

## 2. Station documentation — the eight steps per station

Each station is documented with the same eight steps, so a station is a small, complete design:

| Step | S1 Chassis |
|---|---|
| 1 Requirement | Chassis seated flat, square to the nest, ready for axle presses |
| 2 Locating | 4 wall nest + centre boss; 3-2-1 on the underside and two edges |
| 3 Clamping | Vacuum cup (or light spring finger) holds the chassis down against press force |
| 4 Support | Nest floor is fully supported; press reaction goes into the nest, not the chassis |
| 5 Guidance | Nest walls are 0.2 mm clearance: the chassis cannot enter rotated |
| 6 Clearance/safety | Press guard interlocked; nest open at the front for the index, closed at the press |
| 7 Build | MDF/3D-printed nest on the index table |
| 8 Measure | Nest repeatability ≤ 0.2 mm; sensor confirms part present before press enable |

| Step | S2 Axles | S3 Wheels | S4 Body | S5 Roof | S6 Check |
|---|---|---|---|---|---|
| 1 Requirement | 2 axles pressed to click | 4 wheels pressed to click | shell on 2 pins, flush | plate in recess, flush | car passes: wheels spin, height in spec |
| 2 Locating | V-groove pin guides per axle | 4 funnel guides over wheel bosses | 2 vertical pins through shell holes | recess pocket | car held in a V-block cradle |
| 3 Clamping | Press ram pushes axle; chassis held by nest | Ram presses wheel onto boss | Ram presses shell front then rear | Ram presses plate | light spring hold-down |
| 4 Support | Chassis boss backs the axle (no snap-through) | Chassis web backs the wheel | Nest floor backs the shell | Chassis roof rail backs the plate | Cradle backs the wheels |
| 5 Guidance | Chamfered pin entry, 1 mm lead | Funnel ±2 mm capture | Pins are asymmetric: wrong orientation cannot seat | Recess depth rejects a wrong plate | Go/no-go feeler + spin roller |
| 6 Clearance/safety | Guard interlock; no pinch at the ram | Chute feeds one wheel per cycle | Clearance for a mis-seated shell to be refused, not crushed | Recess is open to the reject chute | Reject bin beside the station |
| 7 Build | Lego-built press + 3D-printed guides | Gravity chute + ram | 2-pin nest block | Recessed plate block | Roller + height gauge |
| 8 Measure | Press force/time window; axle depth 0.1 mm | Wheel spin by hand-check roller | Shell flush ≤ 0.5 mm | Plate proud ≤ 0.3 mm | ≥ 95% first-pass yield |

## 3. Control narrative (PLC / relay logic)

**Inputs (X)**
| Tag | Device | Meaning |
|---|---|---|
| X0 | Start pushbutton | operator initializes the line |
| X1 | Stop / E-stop | halts all outputs |
| X2 | Index "home" prox | table is at a station |
| X3–X8 | Part-present sensors S1…S6 | nest loaded / part seated |
| X9 | Check pass prox | car meets the gauge |
| X10 | Jam reset | operator acknowledges a flagged station |

**Outputs (Y)**
| Tag | Device |
|---|---|
| Y0 | Index motor (one station per cycle) |
| Y1–Y5 | Press solenoids S1…S5 |
| Y6 | Pass gate (diverter) |
| Y7 | Reject gate |
| Y8 | Station light tower |

**Cycle logic (one rung per line, mirrored in the flow chart)**
```
IF Start AND all part-present sensors OK AND NOT E-stop:
    index to next station (Y0 one pulse)
    at each station: IF part present -> fire press (Y1..Y5), wait press complete
    at S6: IF pass -> Y6 diverter ; ELSE -> Y7 reject + light
    temperature/force timeout at any press -> halt line, light station, wait for X10
```
**Fail-safe rule:** no press fires without its own part-present signal. A missing part halts the
line instead of pressing an empty nest — that is the difference between a jam and a broken machine.

## 4. Poka-yoke (why quality is not an inspection step)

- **Shell on 2 asymmetric pins** — a reversed shell physically cannot seat, so S4 refuses it.
- **Recess depth at S5** — a wrong roof plate sits 3 mm proud and the check station's gauge rejects it.
- **Funnel guides ±2 mm at S3** — a mis-fed wheel is centred instead of crushed.
- **Part-present per station** — an empty nest stops the line rather than making a scrap car.

## 5. Jam recovery (the only human interaction allowed)

| Symptom | Meaning | Action |
|---|---|---|
| Station light solid | part missing at that nest | open the guard **only after E-stop**, place the part, reset |
| Station light flashing | press timed out (mis-seat) | remove the car to the reject bin, log the part, reset |
| Index fault | table not home | check X2 prox, clear obstruction, reset home |
| Repeated reject at S6 | upstream drift (wheel not seated) | check S3 press depth before restarting |

Never reach into a nest while the line is energized. The guard interlock is the only reason this
procedure is safe; do not defeat it to "save time".

## 6. Training video script (what the submission video must show)

The brief says a person should be able to support the process **from the video alone**. Structure as
a task-module video, not a documentary:

| Time | Shot | Narration focus |
|---|---|---|
| 0:00–0:15 | line at rest, wide | what the line makes, cycle time, one car per 12 s |
| 0:15–0:35 | S0–S1 | how to load the magazine, what the start sequence is, what "all sensors OK" looks like |
| 0:35–1:10 | S2–S5 close-ups | what a good press sounds/looks like at each station; the two nests that refuse wrong parts |
| 1:10–1:30 | S6 check + diverter | pass/reject path, where the reject bin is, what gets logged |
| 1:30–1:50 | deliberate mis-seat, guard up | the line halting rather than pressing — the fail-safe behaviour |
| 1:50–2:10 | jam recovery | E-stop, clear, reset, restart; what never to do |

**Filming rules:** narrate over the machine while it is idle and safe; never film with a guard
defeated; show the light tower states explicitly (solid vs flashing) because that is what the
operator will actually see.

## 7. Acceptance

| Check | Pass |
|---|---|
| 20 consecutive cars, zero intervention after start | 20 / 20 |
| Cycle time over 10 cycles | ≤ 12 s |
| First-pass yield | ≥ 95% |
| Remove a part mid-cycle | line halts, station light on, no press fire |
| Jam recovery, documented procedure only | ≤ 60 s |


## 8. Debris and tidy (kit and line)

| What | Where it goes |
|---|---|
| Empty LEGO bags and film | plastic recycling, flattened |
| Cardboard from the box | cardboard bin, flat |
| Spare small parts | labeled zip bag, back in the kit box |
| Booklet | clear sleeve, back in the box, page marked |
| Failed photos and test clips | delete right away |

**Line shutdown, every time:** press the e-stop, power down, leave the nests empty, guard down, and
check the floor around the line with a light. Small parts on the floor are a choking hazard, and the
LEGO booklet says so in print.

**Tidy check:** spares bagged, booklet stored, line off and e-stop pressed, floor checked, files
named and filed.
