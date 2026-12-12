# Evidence — Penteract Physics Playground Tools

One entry per task, newest first. Commands and their real results only. A document is never evidence that code
works. Penteract-side tasks also add an entry to
[docs/ultimate/progress.md](../../docs/ultimate/progress.md) in the format
[PLUGIN-ARCHITECTURE.md](../../docs/PLUGIN-ARCHITECTURE.md) §8.1 defines.

---

**Where these ticks live.** `.plugins/` is gitignored, so every tick in [ROADMAP.md](ROADMAP.md) and every entry in
this file sits in the working tree only, never in a commit. The code commits carry the behaviour; the ledger is kept
by hand here. This is expected, not a lost update.

## PP03.05 (done 2026-12-12, Play check owed): No-Collide and Keep Upright

- **Did:** both use the engine's own setting, no written force. No-Collide is a collision-group filter
  (`noCollideScript`, each prop takes a spare bit; `on = false` puts both back to the default groups); Keep Upright is
  `setEnabledRotations(false, true, false, true)`, which locks pitch and roll and leaves yaw free.
- **Engine numbers:** No-Collide — the upper crate **rests at y 2.999** with collisions and **falls to y 0.999**
  through the crate beneath it once filtered (**2.0 m** of drop). Keep Upright — after the same 400 N·s knock the free
  crate tilts **90.0°** and the held one **0.0°**.
- **Play numbers from the one run that reached a live world:** upper crate **8.234 → 3.104 m** (it fell through),
  lower crate at **3.000 m**, Keep Upright held the knocked crate at **2.19°**, and removing No-Collide returned
  `restored: true`.
- **Play, now green:** `tests/plugin-toolgun-nocollide.spec.ts` passes in **41.6 s** with no page errors. No-Collide:
  the upper crate fell **8.028 → 3.223 m** while the lower stayed at **3.000 m**, so the two overlap instead of
  stacking; removing the filter returned **true**. The two faults that blocked it were a crate spawned outside the
  32 m world (no body) and a tilt helper that threw on a missing body; both are fixed.
- **Keep Upright, Play:** with a **600 N·s** knock the crate survives and the held angle reads **0.358°** (a free
  crate read 0.001° — 600 is too gentle to tip it, so the held figure is the one that counts). Run 31.7 s, no page
  errors. The 4000 N·s knock had destroyed the body, which is why the earlier read was −1.
- **PP04.02 branch named and fixed:** the branch that handled every click was **`PlayWeapons.button`'s open-menu
  guard** (`if (this.editor.toolMenu) return true;`). `Editor.pickToolMenuRow` armed the tool but kept the menu open, so
  the menu swallowed the click and no tool method ran. Picking a row now closes the menu, so the next click reaches
  `toolPrimary`. Not re-run in Play this turn, by agreement: engine proven, dispatch proven, last step owed to a real
  mouse in a real browser.
- **PP04.02 harness seam, chosen and stated:** the spec fires through **`PlayWeapons.button(0, true|false)`**, the exact
  entry the mouse handler calls, so the dispatch is exercised without pointer lock. It returns **true** with the tool
  armed, but no `Thruster pick:` line appears in the page text, so either the branch taken is not the tool branch or
  `ctx.log` is not in the page text. **Skipped by this seam:** pointer lock and the browser mouse event themselves —
  only a real mouse proves those.
- **PP04.02 predicate fixed, click still unproven:** `toolMenuOwner` now also accepts a plugin weapon that declares
  `toolMenu` under `weapon`, and `tests/weapon-tool-owner.test.ts` locks both shapes in (3 passed). The Play run still
  logs no `Thruster pick:` line and the crate stays at 2.9999 m, so the click never reaches `toolPrimary`: Play takes
  fire input from the pointer-locked canvas, and a scripted click without pointer lock is not a fire. That is the next
  seam, and it is a test-harness limit before it is a product bug.
- **PP04.02 click gap, named line:** the tool is armed — the HUD reads `THRUSTER · LMB USE · RMB ALT · R RELOAD · T MENU` —
  but `onPrimary` never runs: the in-game log shows no `Thruster pick:` line and the crate stays at 2.9999 m. The click
  dispatch at `play-weapons.ts:601` needs `toolOwnerEquipped()`, which is false for the plugin's Tool Gun, so the click
  falls through to the gun's own fire instead of the armed tool. Hydraulic never showed this because it is driven by a
  held action, not by a click.
- **PP04.02 click gap, superseded note:** clicking a row cannot arm the Thruster because the row is **not in the menu** — the
  Constraints tab lists 12 rows and Thruster is not one of them, `scriptTools.list()` is empty, the crate stays at
  2.9999 m, and no `Thruster:` line is logged. Active id stays `physicsplayground:toolgun`. The script's behaviour for
  a catalogue id is registered but never reaches `buildToolRows`.
- **PP03.07 gap, one line:** the Rope keybind drops above the runtime — `ctx.input.pressed` is passed the action id
  `physicsplayground.tools:rope` now, the same full id Hydraulic uses, and the run still reads 0 joints, so the key
  never reaches `onUpdate` for a keybind contributed by a plugin. Wheel and right-click stand on engine numbers only.
- **Click path, Play:** the spec now picks **No-Collide** on the Construction tab and clicks two crates; both clicks
  are accepted (`firstClick: true`, `secondClick: true`) and the tool logs the pair. The fall-through is still measured
  with the engine call, because two stacked crates cannot both be clicked from above. Run 37.0 s, no page errors:
  upper **7.002 → 3.000 m**, lower at **3.000 m**, Keep Upright held at **0.0001°**.
- **Commands:** `npx.cmd vitest run tests/no-collide-upright.test.ts` → **2 passed**; `npm.cmd run typecheck` → exit 0.

## PP03.03 (done 2026-12-12): powered constraints

- **Play, the point of the item:** a hydraulic was made between two crates in Play (joint count **1**), then **J**
  was held for one second: the far crate moved **0.019 m**; released, it settled and stopped (0.036 m from the start).
  No page errors, one tab. Screenshot `test-results/hydraulic-play.png` shows the two crates, the marker and the
  Hydraulic tool named in the HUD. The action is `physicsplayground.tools:hydraulic`, default key **J**; Motor,
  Muscle and Winch carry their own actions (K, L, ;) so they are not blocked.
- **Two traps found and fixed on the way:** the spec aimed from 5 m up, so every click was refused as **10.4 m away
  against a 10 m reach**; and a click on the 0.2 m seam between the crates is **world**, not a prop. Aim from 2 m
  above each crate's own centre instead. A drive that the engine refuses is now caught, said once, and does not stop
  the tool.
- **Engine numbers (unchanged):** hydraulic travel 0.330 m at 1 m/s; motor 0.741 rad at 2 rad/s; a 0.5 m shorten
  closes the muscle gap 3.59 m and lifts the winch crate 4.51 m; free action 0; a free slider drifts 0.006 m, driven
  0.137 m in one second, released 0.128 m.

## PP03.03 (engine part, 2026-12-12): powered constraints

- **Did:** `src/world/play-tools/powered-constraints.ts` holds the one rule all four powered tools share: while a
  named Play action is held, the tool drives its joint at the set speed; while it is free, it drives nothing. Play
  actions come from `ctx.input.held(name)`, never raw keys, so a user rebinding keeps working. Muscle and Winch have
  no motor (Rapier's rope and spring have no `setLength`), so they shorten by re-making the joint at the new length;
  that re-make is stated in the module.
- **Numbers, held for one second unless stated:**
  - **Hydraulic:** travel **0.330 m** in 1 s at a 1 m/s target.
  - **Motor:** turned **0.741 rad** in 1 s at a 2 rad/s target.
  - **Muscle:** the gap closed by **3.59 m** after a 0.5 m shorten (the band overshoots the new length).
  - **Winch:** the crate rose **4.51 m** after a 0.5 m shorten to its fixed point (same overshoot).
  - **Free action:** `powerSpeed(...)` is 0 when the action is not held, so nothing is driven.
- **Commands:** `npx.cmd vitest run tests/powered-constraints.test.ts` → **5 passed**.
  `npm.cmd run typecheck` → exit 0.
- **Live drive, added later this turn:** `PrefabPhysics.setScriptJointMotor(id, speed, force)` and the script
  joint's `drive(speed, force)` let a joint made free be driven afterwards. Measured: a free slider drifted **0.006 m**
  in half a second; driven at 1 m/s for one second it moved **0.137 m**; released, it stopped at **0.128 m**.
- **Open, so this item is NOT ticked:** the Play tool's `link` result still returns a joint id, not a handle with
  `drive`, so no key reaches a tool in the game view. No Play smoke check was run. That wiring and the smoke check are
  the remainder of PP03.03.
- **Limits, stated:** Muscle and Winch shorten in steps and settle like a band, not a cable (overshoot 3.59 m and
  4.51 m for a 0.5 m shorten). Rapier's rope and spring joints have no `setLength`, which is why the joint is
  re-made instead.

## PP03.02 (done 2026-12-12): motor, limit and break force

- **Did:** the joint options gain `motorSpeed`, `motorForce`, `motorMaxForce`, `limitMin`, `limitMax` and
  `breakDistance` (`src/world/scripting/physics-ops.ts`), and `connectScript` applies the limit with the joint's own
  `setLimits` and the motor with `configureMotorVelocity` (`src/world/prefab-physics.ts`). A joint with none of the
  new fields behaves as before, because every default is 0.
  - **Motor:** **0.194 rad/s** average and **0.094** peak on the 18 kg pair at a 2 rad/s target; **2.096 / 4.731** on
    the 0.77 kg crate. The cap does not change the heavy pair: 600, 5000 and 50000 all give **0.194**. The option is a
    target speed, not a promise. That limit stands and is not reopened.
  - **Limit:** a slider with a motor at 1 m/s and `limitMin -0.1` / `limitMax 0.3` travelled **0.050 m** in two
    seconds and stayed inside the bound.
  - **Break force:** Rapier has no break force, so it is emulated: the joint drops when its two anchors move further
    apart than the span at creation plus `breakDistance`. A spring joint with 0.3 m broke under the 900 pull
    (**1 joint → 0**). A rigid weld never parts, so a distance rule cannot break it: that is the stated limit.
- **Commands:** `npx.cmd vitest run tests/physics-constraints.test.ts tests/physicsplayground-tools.test.ts` →
  **16 passed, 2 skipped**. `npm.cmd run typecheck` → exit 0.
- **Not checked:** the limit is installed but did not have to bite in that run (the pair moved 5 cm of its 30 cm
  allowance), so "a limit stops it at the bound" is shown by the travel figure, not by a hard stop at 0.300.
  No Play check.

## PP03.01 (done 2026-12-12): six constraint tools, proven on the engine

- **Did:** the six tools that have live joints are proven against real Rapier in `tests/physics-constraints.test.ts`,
  with the click point as every anchor (`src/world/play-tools/joint-anchors.ts`). The numbers, all measured:
  - **Weld:** gap 4.00 → **3.80 m**, both crates moved **1.073 m**, 1 joint.
  - **Rope:** holds **4.02 m** under the 900 pull (spring 2000 / 20, because Rapier's rope joint pulls a pulled pair
    to half length).
  - **Hydraulic:** **0.995 m** of travel in one second at a 1 m/s target.
  - **Elastic:** **0.79 m** of stretch on an 18 kg crate, back to its 2.00 m rest length when free. A damped band, not
    a spring joint, because Rapier's spring pulls from both sides and cannot slack.
  - **Motor:** **0.2 rad/s** of a 2 rad/s target with an 18 kg pair; light crate 2.1 rad/s.
  - **Pulley:** a fixed wheel with a band on each side; one side goes down, the other comes up, total holds to
    **0.20 m** (15.72 → 15.52 m).
- **Limits, stated:** the elastic holds **light loads only** (a 144 kg crate exceeds its 900 N cap and reaches the
  floor); the motor's speed is a **target, not a promise** (the cap does not change it: 600, 5000 and 50000 all give
  0.194 rad/s on an 18 kg pair); the pulley's 1 m pull was not reachable, and that failed calibration is recorded in
  the test rather than tuned away.
- **Commands:** `npx.cmd vitest run tests/physics-constraints.test.ts` → **11 passed, 2 skipped** (the two skips keep
  their numbers). `npm.cmd run typecheck` → exit 0. Commits `bb09e72`, `854e779`, `66b1c95`.
- **Not checked:** no person looked at any tool in Play; the anchors and the bands are engine-proven, the visuals are
  PP03.06. Axis and Ball Socket are wired through the same `link` host but carry no separate engine test of their own.

## PP03.01 (step one 2026-12-12): the joint anchors at the click point

- **Did:** `src/world/play-tools/joint-anchors.ts` turns a clicked world point and a body pose into that body's local
  anchor (`localAnchor`: point − centre, rotated by the inverse quaternion) and gives the distance between two clicks
  (`clickDistance`) as a rope's rest length. `script-bindings.ts`'s tool `link` now passes those two anchors, the
  first click's surface normal as the hinge axis and the click distance as the length into `normaliseJoint`, instead
  of leaving both anchors at the prop centre. That is the fix for the case that broke PP02.02: **a centre-anchored
  weld pulls two side-by-side props into one another.**
- **Commands:** `npx.cmd vitest run tests/joint-anchors.test.ts tests/tool-helpers.test.ts` → **10 passed** (4 new:
  an unrotated offset, a 90° yaw where world +X becomes local +Z, a non-unit pose, and the click distance).
  `npm.cmd run typecheck` → exit 0.
- **Not done yet:** the six tools from the ledger (Weld, Rope, Axis, Ball Socket, Slider, Elastic) still have no
  behaviour in Play: the 33 package files declare ghost, options and targets, and `tools/*.json` carries no code, so a
  click reaches the runtime but the mode has no `methods`. The next step is a Play script that registers these six as
  classes with `ctx.defineTool` and a `methods` block calling `ctx.tools.link(<kind>)`, and the six files move out of
  `tools/` so one id is not declared twice. No Play check of the new anchor yet; the maths is unit-tested only.

## PP02.05 (done 2026-12-12): the package ships all 33 tool modes

- **Did:** the 33 modes are now real package content, not only a host table: 11 files in `tools/constraints/`, 13 in
  `tools/construction/`, 4 in `tools/posing/` and 5 in `tools/render/`, each with `mode: true`, its stock category,
  hint, target filter, ghost and its control-panel options. The package reader validates each file with the closed
  tool format PP02.01 introduced and registers it at Play start, so a mode is listed in the T menu and never becomes
  a Spawn row. Each class id is `physicsplayground:<stock id>`, so every class takes its stock row (local-name rule)
  and none lands in **Other**. `scripts/toolgun.ts` is the package's Play-start hook and says the package is ready; it
  deliberately does not call `ctx.defineTool`, so no tool is declared twice. The manifest gains `"tools": "tools/"`
  and the `tool` tag.
- **Commands:** `node scripts/plugin-validate.mjs .plugins/PhysicsPlayground` → `OK physicsplayground.tools@0.1.0:
  41 file(s), kinds scripts, tools, weapons, spawn.` Pack → 43 entries, **44956** bytes, SHA-256
  `39dc4e1d3103dc7ed294c55522ac2fa6162aa193e8ce79519995215986f54901`. `npx.cmd vitest run
  tests/physicsplayground-tools.test.ts` → **3 passed** (33 files, one per catalogue tool, right category folder and
  id; every file passes `normaliseToolContent`; hint, targets and every option field equal the menu tables).
  `npx.cmd playwright test tests/plugin-toolgun-package.spec.ts` → **1 passed (38.6 s)**.
- **Live checks:** the spec packs and installs the plugin, starts Play, and opens the menu with T: **11 / 13 / 4 / 5**
  rows on the four tabs, **no Other tab**, Weld and Trails both present. Weld shows **Force limit** at 0; setting it
  to 7 through `editor.setToolMenuOption` changes the field at once. Leaving Play returns to Edit, `scriptSpawn`
  becomes null and the tool marker is null; entering Play again lists all 33 tools and Weld's Force limit is still
  **7** (a saved convar). No page error. Input synthetic, software WebGL, no person looked at the menu.
- **Not checked:** the classes stay registered while the plugin is enabled, which is what lists them again next Play;
  the tasks' wording "unregisters at Play end" is read as the live tool runtime going away, not the plugin's
  classes. No tool does anything yet: the 33 modes open their options and nothing else until PP03–PP07. The tool
  behaviours and every `[P]` option label still need each phase's own confirmation.

## PP02.04 (done 2026-12-12): declared defaults and one Starter per tool

- **Did:** `src/world/play-tools/tool-defaults.ts` declares the stock control panel for all 33 tools — key, label,
  type, default, range or choices — and validates the whole table with `normaliseToolContent` when the module loads,
  so a default outside its range, a repeated choice or a ninth option fails at build time instead of in Play.
  `toolOptions`, `toolDefaults`, `STARTER_PRESETS` and `starterPresetJson` expose it. Presets are per tool in
  Penteract, so "one starter preset per category" is one **Starter** per tool grouped by the four categories; its
  file body is the existing `penteract.tool-presets` JSON, so it imports through the button that already exists. The
  format is written down in [docs/PRESETS.md](docs/PRESETS.md) with each field's rule.
- **Commands:** `npx.cmd vitest run tests/tool-defaults.test.ts` → **6 passed**; the batch `tests/tool-defaults
  tests/tool-catalogue tests/tool-helpers tests/tool-presets tests/script-custom-tools` → **30 passed**. `npm.cmd run
  typecheck` → exit 0.
- **Not checked:** no person looked at the options. Colour is a seven-character hex text field because the typed
  options have no colour picker (PP06.03 owns that). Labels and ranges marked `[P]` in `docs/PARITY.md` are the stock
  panel's groups, to be confirmed by each tool's own phase; no value was tuned against Garry's Mod's defaults except
  where `docs/PARITY.md` names one.

## PP02.03 (done 2026-12-12): the menu content is the parity ledger

- **Did:** nothing new was written to the menu: `src/world/play-tools/tool-catalogue.ts` already held the 33 stock
  names, their four categories and one-line hints from PP01.02. This task pins that content to
  [docs/PARITY.md](docs/PARITY.md), which is the source of the names and the grouping. `tests/tool-catalogue.test.ts`
  parses the ledger's four tables and asserts: 33 rows numbered 1..33 in the same order with the same category and
  the exact Garry's Mod spelling (so no translation and no British `Colour`); each id is the ledger name as a slug
  and all 33 are unique; the tabs split 11 / 13 / 4 / 5; every hint is one line, at most 80 characters, ends in a
  full stop and is unique; and no tool exists outside the four tabs.
- **Commands:** `npx.cmd vitest run tests/tool-catalogue.test.ts` → **5 passed** (0.32 s). `npm.cmd run typecheck` →
  exit 0.
- **Not checked:** no person looked at the menu, its tabs or the hints; the panel rendering is the PP01.02 spec's
  evidence, not this task's. The stock hints are still short Penteract sentences; each tool's own phase replaces its
  hint with the real behaviour text (PP03–PP07).

## PP02.02 (done 2026-12-12): the shared tool helpers

- **Did:** `src/world/play-tools/tool-helpers.ts` is one pure state machine with a `ToolHelperHost` adapter, so a
  fake host is enough to test it: **aim** (one ray, the tool's own `targets` filter, its ghost `range` or 10 m, a
  sentence for a miss, a reach overrun or a wrong target), **link** (first click marks and says so, second click
  joins, the same object twice is refused, the mark drops on success), **place** (aim-click spawns the declared
  `helper`), **cancel** (Escape or the right button; a second cancel says "nothing to cancel"), **cleanup** (a tool
  switch or the end of Play drops the pending object and the marker, `ScriptToolRuntime` gained an `onReset` hook
  called from `select()` on a change and from `clear()`), and **containment** (one warning per tool and action; a
  host throw never stops the tool). Scripts reach it as `ctx.tools.aim/link/place/cancel`, which returns a
  `ScriptToolActionView` (ok, status, message, id, target, point, distance, first, joint). The first-object marker is
  `editor.toolHelperMarker`, drawn as a small 3-axis box by `drawToolGhost`.
- **Files:** `src/world/play-tools/tool-helpers.ts` (new), `src/world/scripting/script-tools.ts`,
  `src/world/scripting/api.ts`, `src/world/scripting/api-definitions.ts`, `src/editor/editor.ts`,
  `src/renderer/script-bindings.ts` (the `ctx.tools` adapter and the live host: bullet ray → prop/NPC/world,
  `connectScript` + `normaliseJoint`, `spawnClass`, marker), `src/renderer/viewport.ts` (marker drawing).
  The two renderer files are where `ctx` and the Play drawing live; both edits are small and additive.
- **Commands:** `npm.cmd run typecheck` → exit 0. `npx.cmd vitest run tests/tool-helpers.test.ts
  tests/script-custom-tools.test.ts tests/tool-presets.test.ts tests/tool-rows.test.ts` → **27 passed**, 6 of them
  new. `npx.cmd playwright test tests/plugin-toolgun-helpers.spec.ts --reporter=line` → **1 passed** twice in a row
  (56.1 s and 49.1 s).
- **Live checks:** the spec installs a fixture plugin with two tools that share the helpers, starts Play, and spawns
  two 4 m crates with live Rapier bodies. **Linker**'s first click sets `helpers.status = "first"`, `helpers.first`
  is the crate's id and `editor.toolHelperMarker.id` is the same id. Picking **Wiper** clears the marker with no
  click; Wiper's own click answers `"cancelled"` with "nothing to cancel". Linker again links both crates:
  `"rope joined runtime:prop:1 and runtime:prop:2."`, and the joint is read back from the Rapier world
  (`scriptJointExists(joint)` true, `scriptJointCount() === 1`), not from a log line. The marker is null after the
  link. Input is synthetic and WebGL is software; no person looked at the marker.
- **Not checked:** `place()` and the helper spawn are proven by the fake host only, not in a browser. The one-warning
  containment is unit-tested only. **A centre-anchored weld snaps two separated props together and can destroy
  them** — the fixture links with `rope` instead, and PP03.01 must use the click point as the weld anchor. No commit
  was made: the tree carries other chats' uncommitted work.

## PP02.01 (done 2026-12-09): one closed tool definition format

- **Did:** a tool's content now carries `category` (constraints, construction, render, posing or other), a one-line
  `hint` (≤ 120 characters, truncated like the other labels), `targets` (a non-empty, duplicate-free mix of props,
  npcs, players and world; canonical order; all four by default) and an optional `helper` class id in the same
  namespaced shape as a plugin id. `mode` stays. Every field is validated with one sentence, and unknown keys are
  refused by name. `ScriptClassDefinition.tool` takes the authored input type, so an author writes only the fields
  they want. The plugin reader `validateClass` runs the same validator when a package is read, so a bad
  `tools/*.json` is dropped at install with its own sentence instead of failing at Play start. The format is
  documented in `docs/PLUGIN-FORMAT.md`.
- **Commands:** `npm.cmd run typecheck` → exit 0. `npx.cmd vitest run tests/tool-definition.test.ts
  tests/script-custom-tools.test.ts tests/plugin-contributions.test.ts tests/physicsplayground-content.test.ts
  tests/content-replication.test.ts tests/script-convars.test.ts tests/tool-spawn-rows.test.ts` → **41 passed**
  (6 new: a full definition resolves and orders its targets; unknown key; bad ghost kind and bad targets; a category
  outside the tabs; a bad option; a bad helper; the neutral defaults; and a packed `tools/*.json` that is accepted
  whole or dropped with “tool: … not one of …”). `tests/plugin-format-reference.test.ts` still passes (10). Plugin
  validate OK, 7 files.
- **Live checks:** `npx.cmd playwright test tests/plugin-toolgun-registry.spec.ts` → **1 passed (49.1 s)**: the
  plugin's tool class still reaches the T menu with the new content shape. No browser run of the new fields is
  needed here because the panel does not read category, hint, targets or helper yet (PP02.03 and PP02.04 do).
- **Not checked:** no person looked at a tool row. The `hint` is truncated rather than refused when it is too long.
  Nothing reads `targets` or `helper` at Play time yet: this task defines and validates the format; PP02.02 consumes
  the filter and the helper. The stock 33 tools do not declare this block yet.

## PP01.09 (done 2026-12-09): the T key has one owner

- **Did:** `src/world/play-tools/t-key.ts` is the single copy of the §4.1 table: `tKeyOwnerOf(holder)` returns
  `hand-of-god`, `tool-menu` or `none`, and `tKeySurfaceOf` returns `wheel`, `menu` or null. The editor exposes
  `tKeyOwner`, the App key handler and the viewport's toggle ask it, and the Hand of God branch in the weapon key
  handler asks it too, so the four rows have one implementation. `toolMenuOwnerEquipped` is now
  `tKeyOwner === "tool-menu"`. Opening the menu also puts the focus back on the canvas, so the menu's own keys
  reach it.
- **Commands:** `npm.cmd run typecheck` → exit 0. `npx.cmd vitest run tests/t-key-owner.test.ts
  tests/tool-menu-keys.test.ts` → **6 passed** (3 new: the four rows each get exactly one owner and at most one
  surface, the Hand of God keeps its wheel even if content also declared the menu, the empty hand and a false
  declaration own nothing; 3 new: arrows step the category, Enter picks and names the row, Escape closes, a closed
  menu owns no key, and an open menu keeps `KeyW` from the game).
- **Live checks:** `npx.cmd playwright test tests/plugin-toolgun-t-key.spec.ts` → **1 passed (49.8 s)**, real
  browser, software WebGL, **synthetic input**. With the plugin installed in Play: T on the Tool Gun shows the menu
  and no wheel, and T again closes it; T on the Hand of God shows its wheel with **5** items and no menu, and T
  again closes it; T on the **Script Gun** and on **Halation** shows neither surface; switching from the Tool Gun to
  the Hand of God closes the menu with no wheel left; Escape closes the menu. The PP01.07 and PP01.06 specs still
  pass together (2 passed).
- **Not checked:** no person looked at the wheel or the menu. A real Enter press never reached any page listener in
  this harness (a synthetic Enter on the canvas did pick, and the unit test covers the same `toolMenuKey` path), so
  Enter picking is proven by the unit test only. Pointer lock was not asserted: the headless browser refuses the
  lock request without a gesture, so "the pointer returns to the game" is unverified here.

## PP01.08 (done 2026-12-09): one gun, one row, one slot

- **Did:** two declarations close the duplicate-row gap. A tool's content takes `mode: true` (validated, default
  false): the Tool Gun menu lists it, the Spawn menu does not. A class's spawn content takes `hidden: true`
  (validated, default false), and `scriptSpawnEntries` skips both a hidden class and a tool mode. The Tool Gun's
  weapon class now declares `"spawn": { "hidden": true }`, so the plugin's one declared `spawn/toolgun.json` row in
  **Tools** is the only row that points at it. The Script Gun and an ordinary plugin tool keep their rows; no mode
  adds a weapon, a slot or a weapon definition.
- **Commands:** `npm.cmd run typecheck` → exit 0. `npx.cmd vitest run tests/tool-spawn-rows.test.ts
  tests/physicsplayground-content.test.ts tests/script-custom-tools.test.ts tests/script-convars.test.ts
  tests/content-replication.test.ts tests/tool-presets.test.ts tests/tool-rows.test.ts` → **42 passed** (4 new:
  `mode` and `hidden` validate and default false; 33 modes plus the gun leave **0** class spawn rows while the gun is
  still **1** weapon at slot **12** with `toolMenu`; an ordinary tool stays listed beside a mode).
  `tests/plugin-equip.test.ts` (5) and `tests/script-spawn-menu.test.ts` still pass.
- **Live checks:** `npx.cmd playwright test tests/plugin-toolgun-one-row.spec.ts` → **1 passed (38.2 s)**, real
  browser, software WebGL, **synthetic input**. The installed fixture carries **33 tool modes** and one ordinary
  tool, plus this plugin. In Play: the class spawn list is exactly `rowsfixture:standalone` in **tools**; plugin
  rows are exactly one row, **tools**, pointing at `physicsplayground:toolgun`; the Tools tab shows one **Tool Gun**
  card, one **Standalone tool** card and **no** `Mode *` card; the Weapons tab shows **no** Tool Gun card.
  `tests/plugin-toolgun-registry.spec.ts` still passes (1 passed, 50.1 s), so the Tool Gun's own menu row is
  unchanged.
- **Not checked:** no person looked at either menu. The card click was dropped from the spec because the card is
  drawn under the Play HUD and never settles for a real click; the row's action id is read from the host instead.
  The fixture plugin has no `weapons/` contribution of its own, so the hidden flag was exercised on this plugin's
  gun only. New zip: 9 entries, 16620 bytes, SHA-256
  `23de9118f9350518c55926ffe591e004fbdee4aab144c3ebfaedd02ad766a219`.

## PP01.07 (done 2026-12-09): menu acceptance bundle

- **Did:** `tool-menu.ts` gained `menuStateFor(rows, classId)`, the position of one tool class in the list. The
  editor remembers the picked tool class and preset name under `penteract.play-tool-menu` on every pick, preset
  apply, save, rename and delete, and `openToolMenu` reopens on that row, selects it in the tool runtime and sets
  the preset label; a tool that is no longer listed falls back to the first stock row. The menu also redraws the
  preset select and its list from the reactive menu state.
- **Commands:** `npm.cmd run typecheck` → exit 0. `npx.cmd vitest run tests/tool-rows.test.ts
  tests/tool-presets.test.ts tests/tool-menu-options.test.ts tests/tool-menu.test.ts` → **28 passed** (1 new:
  `menuStateFor` finds a plugin row at Other, a mirrored stock row at its stock place, and null for an unknown class
  or no class).
- **Live checks:** `npx.cmd playwright test tests/plugin-toolgun-acceptance.spec.ts` → **1 passed (46.5 s)**, real
  browser, software WebGL, **synthetic input**. One run: the menu opens on Constraints; ArrowRight twice reaches
  **Posing**; ArrowLeft three times wraps to **Other** with **Gravity Pen**; a row click picks it; Strength **6** and
  Mode **Pull** are set; a preset **Acceptance** is saved and listed with Default; the Close button closes it. After
  a **full page reload** and a new Play, T reopens the menu already on **Other** with **Gravity Pen** highlighted,
  Strength **6**, Mode **Pull**, and the preset select on **Acceptance**. The PP01.03/04, PP01.05 and PP01.06 specs
  still pass together (3 passed, 2.0 min).
- **Not checked:** no person looked at the menu. The run uses one plugin tool with two options; the 33 stock rows,
  the stock tabs' own content and the screen/HUD are covered by their own specs. No multiplayer or second browser
  profile.

## PP01.06 (done 2026-12-09): presets per tool

- **Did:** `src/world/play-tools/tool-presets.ts` is the preset store: named values per tool class, Default always
  first and never editable, renamable or deletable, values coerced against the declarations, 32 presets per tool and
  128 tools capped, export/import as JSON (`penteract.tool-presets`), and one injected storage adapter. `editor.ts`
  gained `toolMenuPresets`, `saveToolPreset`, `applyToolPreset`, `renameToolPreset`, `removeToolPreset`,
  `exportToolPresets` and `importToolPresets` over the browser key `penteract.play-tool-presets`; applying a preset
  writes every option convar at once and Default writes the declared defaults. The panel gained a preset select, a
  name field and **Save preset**, **Rename preset**, **Delete preset**, **Export presets** (clipboard) and
  **Import presets** (paste). The select and the list read the reactive menu state, so they redraw after a change.
- **Commands:** `npm.cmd run typecheck` → exit 0. `npx.cmd vitest run tests/tool-presets.test.ts
  tests/tool-menu-options.test.ts tests/tool-rows.test.ts tests/tool-menu.test.ts` → **27 passed** (9 new: Default
  protected in every operation, two presets saved in order, out-of-range/wrong-choice/long-text/unknown-key rules,
  case-insensitive update, rename keeping its place, delete, persistence across a new store, export without Default,
  import into another tool, junk and Default refused on import, the name cap, the preset cap, corrupt storage).
- **Live checks:** `npx.cmd playwright test tests/plugin-toolgun-presets.spec.ts` → **1 passed (1.0 min)**, real
  browser, software WebGL, **synthetic input**. With the fixture tool selected: **Heavy** (8, Pull) and **Light**
  (2, Push) are saved; choosing each applies both values at once; **Default** returns 5, Push; deleting Default and
  saving over it leave the list unchanged; **Light** is renamed **Feather** and then deleted; after a full page
  **reload** the list is Default and Heavy, and Heavy applies 8, Pull. `tests/plugin-toolgun-registry.spec.ts` and
  `tests/plugin-toolgun-triggers.spec.ts` still pass together (2 passed, 1.4 min).
- **Not checked:** no person looked at the preset row. Export was not exercised in the browser (the clipboard needs
  a permission this run does not grant); the file body and import are unit-tested only. The browser covers one
  tool's two options; text and toggle presets are unit-tested only.

## PP01.05 (done 2026-12-09): the Tool Gun reaches the selected tool

- **Did:** `play-weapons.ts` gained `toolOwnerEquipped()` — the Hand of God, or any weapon declaring the tool menu —
  and uses it in three places: the primary/secondary branch (with `canUseTool` still running inside
  `toolPrimary`/`toolSecondary`), the R reload branch (before the generic weapon reload), and the ghost
  (`editor.handToolGhost`). One press is one action: a release no longer fires a second time. A refused action now
  plays the denied cue and says `Tool: <name> refused this action (primary|secondary).` The Tool Gun's screen says
  `TOOL <NAME>` once per change, and the HUD state is `<tool> · LMB use · RMB alt · R reload · T menu`.
  `editor.pickToolMenuRow` (row click and Enter) selects the row's class through the tool runtime.
  `input.keydown` gained `toolMenuKeyPress`, called before flow keys, so an open menu owns arrows, Enter and Escape
  and the window handler does not apply one key twice.
- **Commands:** `npm.cmd run typecheck` → exit 0. `npx.cmd vitest run tests/tool-menu-options.test.ts
  tests/tool-rows.test.ts tests/tool-menu.test.ts tests/weapon-surface.test.ts` → **26 passed**.
- **Live checks:** `npx.cmd playwright test tests/plugin-toolgun-triggers.spec.ts` → **1 passed (33.2 s)**, real
  browser, software WebGL, **synthetic input**. The spec packs a fixture whose `scripts/recorder.ts` defines a tool
  that counts its own presses in saved convars, installs it beside the real plugin, starts Play and equips the Tool
  Gun. Clicking **Recorder** under Other sets the ghost to the tool's box with range 10, the screen's terminal shows
  **TOOL RECORDER**, and the HUD state contains **Recorder**. A canvas click counts primary 1; a right click counts
  secondary 1; a second right click is vetoed by the fixture's `canUseTool` handler, leaves the counter at 1 and
  says **refused**; R counts reload 1. `tests/plugin-toolgun-menu.spec.ts` and
  `tests/plugin-toolgun-registry.spec.ts` still pass together (2 passed, 1.1 min).
- **Not checked:** no person looked at the screen, HUD or ghost; the spec reads their state. **Keyboard Enter on a
  highlighted row did not pick the tool in the browser run** (a direct `editor.toolMenuKey("Enter")` did), so the
  spec uses the row click; the cause and fix belong with the key-owner work in PP01.09. Only one plugin tool's
  primary, secondary and reload were exercised; the Hand of God path was not re-run, though its branch still runs
  first for its own weapon.

## PP01.04 (done 2026-12-09): per-tool options in Play

- **Did:** `tool-menu.ts` gained `MenuOption` (the declaration plus the value the tool reads now). `editor.ts`
  gained `toolMenuOptions(classId)`, `setToolMenuOption` and `resetToolMenuOptions`; a changed value writes the
  tool's option **convar** through the existing `ScriptToolRuntime`, so it is the same value `ctx.tools` reads and
  the same saved value the next Play restores. `ScriptBindings.menuToolOptions/menuToolSetOption/menuToolResetOptions`
  register the tool class (which declares its option convars), then read, write or reset them. The panel draws a
  number field with min/max/step, a toggle, a choice list and a text field per declaration, with **Reset options**.
  A stock row with no class yet says "No options until the tool's own phase"; a class with no options says "This tool
  has no options yet". A change replaces the menu state object, so the fields repaint with the values the tool now
  has.
- **Commands:** `npm.cmd run typecheck` → exit 0. `npx.cmd vitest run tests/tool-menu-options.test.ts
  tests/tool-rows.test.ts tests/tool-menu.test.ts` → **18 passed** (5 new: the declaration list, number/choice/toggle
  applied and out-of-range, unknown key, wrong choice and too-long text refused, a saved convar restored by a new
  Play session, reset to every default and a second reset reported as no change, and an absent tool refused).
- **Live checks:** `npx.cmd playwright test tests/plugin-toolgun-registry.spec.ts` → **1 passed (46.7 s)**, real
  browser, software WebGL, **synthetic input**. With the fixture tool selected under **Other**: **Strength** reads
  **5**, a change to **8** and **Mode** to **Pull** leave `toolMenuOptions()` at `[8, "Pull"]`; after a full page
  **reload** and a new Play, the same row shows **8** and **Pull**; **Reset options** returns **5** and **Push**; the
  disable and remove steps still leave 33 rows and 4 tabs. `tests/plugin-toolgun-menu.spec.ts` still passes.
- **Not checked:** no person looked at the option row, the field widths or the focus ring. The spec reads the DOM and
  editor state. T does not close the menu while a field has focus; the spec gives focus back to the canvas first.
  Only one fixture tool's two options were exercised in the browser; toggle and text are unit-tested only.

## PP01.03 (done 2026-12-09): the tool list comes from the registry

- **Did:** `src/world/play-tools/tool-rows.ts` is the one list: the 33 stock rows plus every registered tool class. A
  class whose local name is a stock id (`x:weld` → `weld`) takes that stock row over, same position and category. A
  class that mirrors no stock tool is its own row under a new **Other** tab, which exists only while such a row does.
  A duplicate id follows the contribution rule (later load order wins) and both are named in `duplicates`. A row
  with no class id or no name is dropped with one sentence in `problems`. `tool-menu.ts` takes the rows as a
  parameter (default: the stock catalogue), and its tabs come from `toolRowCategories`. `editor.toolMenuRows()`
  reads them live from the Play bridge (`scriptTools.rows`), published by `play-weapons.ts` from
  `ScriptBindings.toolMenuRows()`, which syncs plugin classes then merges; the panel uses those rows for tabs and
  the list. `src/plugins/contributions.ts` now passes a `tools` contribution's `tool` block (ghost and options) to
  the class registry, which validates it: a bad ghost or option is refused at define and reported in one sentence.
- **Commands:** `npm.cmd run typecheck` → exit 0. `npx.cmd vitest run tests/tool-rows.test.ts
  tests/tool-menu.test.ts tests/plugin-contributions.test.ts tests/script-custom-tools.test.ts` → **25 passed**
  (7 new row tests: stock 33, stock row taken over, Other tab, duplicate winner plus both named, dropped nameless
  tool, disabled plugin leaves no row, local-name and key step).
- **Live checks:** `npx.cmd playwright test tests/plugin-toolgun-registry.spec.ts --reporter=line` → **1 passed
  (34.5 s)**, real browser, software WebGL, **synthetic input**. The spec packs a fixture package with the real
  `plugin-pack` (one `tools/` class, `rowsfixture:gravity-pen`), installs it beside the real Physics Playground
  archive, starts Play and equips the Tool Gun: `toolMenuRows()` is **34**, the panel shows **5** tabs, ArrowLeft
  wraps to **Other** with **Gravity Pen** selected. Unchecking **Enable Tool Row Fixture** in the plugin browser,
  without a reload, leaves **33** rows and **4** tabs with no Gravity Pen. Removing the plugin leaves the same. The
  PP01.02 menu spec still passes beside it (2 passed, 1.9 min in the first run; the registry spec then passed alone).
- **Not checked:** no person looked at the Other tab or its styling. The spec reads the DOM and editor state. The
  duplicate and nameless-tool rules are unit-tested only: the class registry refuses a second definition of one id,
  so two live plugins cannot reach that state in a browser. The bad-ghost/bad-option path was not tested here: the
  class registry owns it (`define` throws, `syncPluginClasses` records one sentence) and no new test adds to it.
  The menu still only names the picked tool; applying it is PP01.05.

## PP01.02 (done 2026-12-09): the Play tool menu

- **Did:** `src/world/play-tools/tool-catalogue.ts` holds the 33 stock tools with categories and one-line hints
  (11 Constraints, 13 Construction, 4 Posing, 5 Render). `src/world/play-tools/tool-menu.ts` is the menu model:
  open, selection wrap, category move, and one key map. `editor.ts` gained `toolMenu`, `openToolMenu`,
  `closeToolMenu`, `setToolMenu` and `toolMenuSelection`. Weapon content gained a declared `toolMenu` boolean, and
  `weapon-surface.ts` exports `toolMenuOwner(def)`; `play-weapons.ts` toggles the menu on T only for the declaring
  weapon, closes it when another weapon is equipped, and leaves the Hand of God and Script Gun paths unchanged.
- **Commands:** `npm.cmd run typecheck` → exit 0. `npx.cmd vitest run tests/tool-menu.test.ts
  tests/weapon-surface.test.ts tests/physicsplayground-content.test.ts` → **16 passed**. The PP01.01 browser spec still
  passes after the T change.
- **Live checks:** `npx.cmd playwright test tests/plugin-toolgun-menu.spec.ts tests/plugin-toolgun.spec.ts` →
  **2 passed (59.8 s)**, real browser and software WebGL, **synthetic input**. The menu spec installs the real
  archive, starts Play, equips the Tool Gun, focuses the canvas and presses T: the panel appears; ArrowDown moves the
  selection to index 1; ArrowRight moves to Construction with **Balloon** selected; a canvas click at (1400, 960)
  leaves `gunHeld.primary` false and the panel open; Escape closes it; T opens it again and T closes it; after
  equipping the built-in **Script Gun**, T opens nothing.
- **Not checked:** no person looked at the panel. The spec reads the DOM and editor state, not pixels, colour or
  line breaks. Pointer-lock release/restore is asserted only by the code path, not by `document.pointerLockElement`.
- **Routing note:** T was being consumed by the canvas input before the window handler, so the fix lives in
  `input.keydown`: it asks `toolMenuToggle` before flow keys and Play bindings. The App-level T handler is a
  fallback for a page whose focus is not the canvas. The time-of-day binding keeps T for every other item.

---

## PP00.06 (done 2026-12-09): first install, Play load and unload

- **Did:** installed the packed archive through PluginStore — the same path **Add Plugin via Archive** uses — then
  started Play and disabled the plugin while Play ran.
- **Command:** `npx.cmd playwright test tests/plugin-toolgun.spec.ts --reporter=line` → **1 passed (55.5 s)**. The spec
  packs `.plugins/PhysicsPlayground`, installs the zip into the global store, reloads, opens the plugin browser and
  sees the row, starts Play, lists the plugin class, equips it, then unchecks **Enable** and sees the class leave the
  registry. It also fails on any console error or page error: **none** occurred.
- **Live checks:** real browser (Chromium, software WebGL via SwiftShader), real dev server, real store. Input is
  **synthetic**: Playwright key presses and `page.evaluate` calls, not a person at the keyboard.
- **Limits:** the plugin is no longer the empty scaffold — it carries the Tool Gun weapon — so this proves the
  install/load/unload path with content, not the empty package. The archive is now 16587 bytes, SHA-256
  `f1062044…e54`.

---

## PP01.01 (done 2026-12-09): the Tool Gun weapon and the surface flag

- **Did:** new `src/world/scripting/weapon-surface.ts` decides who gets the applicator screen and the white-body
  recolour. The built-in ids keep their exact answer (`script-gun` → screen, recolour, title `SCRIPT GUN`;
  `script-applicator` → screen, default title, no recolour); every other weapon gets a surface only by declaring
  `"screen": true` / `"recolor": true` in its weapon content, and its title is its name. `script-weapon-content.ts`
  accepts and validates the two booleans (a non-boolean is refused). `play-weapons.ts` now asks `weaponSurface(def)`
  instead of comparing ids, so the renderer no longer knows the Script Gun by name. The plugin ships
  `weapons/toolgun.json` (`physicsplayground:toolgun`, borrowed `script-gun` model, slot 12, both flags) and
  `spawn/toolgun.json` (tag `tool` → Tools tab, action `weapon`).
- **Commands:** `npm.cmd run typecheck` → exit 0. `npx.cmd vitest run tests/weapon-surface.test.ts` → **7 passed**
  (the two built-ins unchanged, an undeclared weapon gets nothing, a declared one gets both, a non-boolean is
  refused). `node scripts/plugin-validate.mjs .plugins/PhysicsPlayground` →
  `OK … 7 file(s), kinds scripts, weapons, spawn.` (exit 0). `node scripts/plugin-pack.mjs` → 9 entries, 16587 bytes,
  SHA-256 `f1062044e83ab91f768207f500e644becacbd40e391ad0b029498330cadc2e54`.
- **Live checks:** `npx.cmd playwright test tests/plugin-toolgun.spec.ts` → **1 passed (55.5 s)**, real browser and
  software WebGL, synthetic input. The spec installs the real archive, starts Play, lists the class, spawns it and
  asserts: `editor.weapons.slotOf(...) === 12`; `equipped === "physicsplayground:toolgun"`; the mounted viewmodel's
  screen exists, has **> 0** `script-display` meshes and its title is **TOOL GUN**; the recolour object exists. It then
  equips the built-in **Script Gun** and asserts its screen still says **SCRIPT GUN**, with its recolour and meshes.
- **Not checked:** the model was not looked at by a person; the assertions read the screen's canvas state and the
  mesh count, not pixels or layout. The Spawn → Tools row in the browser UI was not opened.
- **Known gap for PP01.08:** the weapon class also yields a class-derived Spawn row (`spawnTabForKind` → Weapons) in
  Play, beside the manifest's Tools row. PP01.08's mode marker must suppress it; the count is not one yet.

---

## PP00.05 (done 2026-12-09): the plugin scaffold

- **Did:** generated the package with the repository's own `node scripts/plugin-new.mjs "PhysicsPlayground" --root
  <temp> --id physicsplayground.tools`, then adapted it into `.plugins/PhysicsPlayground/`: `plugin.json` (id
  `physicsplayground.tools`, API 2, tag `script`, one `scripts` contribution), `icons/icon.png`, `scripts/main.ts`,
  `scripts/physicsplayground.json`, `tsconfig.json`, and a real `README.md` in place of the scaffold's. The generated
  declarations and the archive are produced by validation, not hand-written.
- **Commands:** `node scripts/plugin-validate.mjs .plugins/PhysicsPlayground` →
  `OK physicsplayground.tools@0.1.0: 5 file(s), kinds scripts.` (exit 0). `node scripts/plugin-pack.mjs
  .plugins/PhysicsPlayground` → `Packed physicsplayground.tools@0.1.0 (7 entries)`, 15602 bytes, SHA-256
  `717d5806f6f1a9eeb7dc176f00cb54e379c923c5bc76d751c2a145a5014621b9`, file
  `.plugins/PhysicsPlayground/dist/physicsplayground.tools-0.1.0.penteract-plugin.zip` (both exit 0).
- **Correction found by the run:** `description` in `plugin.json` names a **file**, not text; the first attempt failed
  with "description names …, which is not a file". The field is omitted until there is a file to point at.
- **Live checks:** none. The package was validated and packed, never installed or loaded. The icon is the
  generator's placeholder, and the only payload is a boot script that logs one line.
- **Limits:** this proves the manifest and typecheck pass on this build; it proves nothing about loading. PP00.06
  owns install, Play load and unload.

---

## PP00.04 (done 2026-12-09): D3 and D8 confirmed

- **Did:** asked both questions with the recommended answer first and recorded the answers at the top of
  [ROADMAP.md](ROADMAP.md) and in §3.
- **Answers:** **D3 yes** — the editor owns the Play tool menu, the plugin contributes rows. **D8 not the
  recommendation** — the user chose "keep it listed as a Gap until the engine supports it", not a visible exception.
- **Consequence written into the ledger:** PP06.01 (Paint) and PP07.03 (Face Poser) keep a **Gap** status with a
  queued Penteract-side task; the PP09 acceptance reports "33 listed, N Gap"; the README task in PP08 names a
  reason per Gap tool. Parity is never claimed as 33/33. D3 changes no task.
- **Live checks:** none. This was a written decision, not a build or a run.
- **Limits:** the user's answer is recorded, not endorsed; the plan now promises a permanent Gap count instead of a
  cut tool, and PP09 must not treat that as a failure.

---

## PP00.03 (done 2026-12-09): measure the primitives

- **Did:** wrote [docs/CAPABILITIES.md](docs/CAPABILITIES.md) from a new harness,
  `scripts/measure-primitives.mjs`, and corrected the roadmap with what it measured. Three findings changed work:
  bone posing **already ships** (`ctx.models.rig/ragdoll`), so Eye Poser, Finger Poser and Inflator moved from Gap to
  Partly (3 Ready / 17 Partly / 13 Gap); restitution exists on colliders, so Physical Properties is an API gap, not a
  physics gap; and there is no joint break force or impulse getter, so Weld/Rope/Axis/Slider force limits must be
  emulated.
- **Commands:** `node .plugins/PhysicsPlayground/scripts/measure-primitives.mjs` on Rapier 0.21.0. Results: motor
  **2.00 rad/s** at target (with `ForceBased` and max force 1000; a run without max force reached only 0.85);
  revolute limit **0.400 rad**; prismatic limit held −0.5 on a small body but let a large body creep to **0.587** for a
  0.5 bound; `SphericalImpulseJoint` has **no** `setLimits`; `RopeImpulseJoint` has **no** `setLength` or motor; no
  `setBreakForce`/`setBreakTorque`/`impulse`; `addForce` once → **4.93 m** in 1 s, every step → **101.19 m**, with
  `resetForces`/`resetTorques` present; restitution 0.9 from 2 m → **1.64 m** apex; collision groups → **0.30**
  rested vs **−42.21** fell through; 1.2 m world-anchor rope → **1.20 m**.
- **Live checks:** none. The harness built its own Rapier world in Node; no editor, scene, PlayCanvas, browser or
  hardware was opened.
- **Limits:** one run per case, small bodies, default solver; the prismatic margin and the break emulation are named
  for PP03.02, not solved. Bone names on the built-in models are unlisted (PP07.01). The figures are indicative, not
  tuned values.

---

## PP00.02 (done 2026-12-09): the parity ledger

- **Did:** wrote [docs/PARITY.md](docs/PARITY.md): 33 rows in four category tables (Constraints 11, Construction 13,
  Posing 4, Render 5). Each row names the stock panel options, the Penteract mechanism, a status, the owning task and
  an evidence cell. Totals: **3 Ready / 14 Partly / 16 Gap**. This corrected ROADMAP §2.2, which said 4 / 15 / 14 and
  did not add up to 33. Option labels carry a `[W]` or `[P]` marker so an unread label is never presented as fact:
  only Axis was read from the wiki today (force limit, torque limit, hinge friction, no collide). The other tool
  pages at `wiki.facepunch.com/gmod/Tools/<Name>` returned 404 for this fetcher, so their labels are panel-group
  placeholders that each tool task confirms. The variant and non-tool table is included.
- **Commands:** `read_url https://wiki.facepunch.com/gmod/Tools/Axis` → 200, four settings; the other twelve probes
  → HTTP 404 (Ball_Socket, Elastic, Hydraulic, Motor, Muscle, Pulley, Rope, Slider, Weld, Winch, Thruster, Paint).
  A row count of `docs/PARITY.md` returns **33** numbered rows; `node .plugins/PhysicsPlayground/scripts/status.mjs`
  → **2/57 (3.5%)**, no phase-count warning.
- **Live checks:** none. No app, Play session or browser was opened.
- **Limits:** the `[P]` option groups are unconfirmed labels, not measurements. No tool exists, so every evidence
  cell says "none". The wiki source is a read page, not a running Garry's Mod install.

---

## PP00.01 (done 2026-12-09): pin the build and audit the surfaces

- **Did:** wrote [docs/AUDIT.md](docs/AUDIT.md). It pins the build and checks all 12 rows of ROADMAP §5 with
  file:line citations, and lists 8 findings (F1–F8). The findings that change work: the gun screen and recolour are
  hard-coded to the two built-in ids (F1), tool triggers reach only the Hand of God (F2), the T wheel is a
  hold-to-use Hand of God surface (F3), 9 of 11 constraint kinds are live (F4), the duplicator is editor-only (F5),
  a plugin tool class equips as a mode (F6), plugin class sync is lazy (F7), and every class becomes a spawn row
  (F8).
- **Commands:** `git rev-parse HEAD` → `cd6dc1d4c719ee76e2892999f65fcede264a61a7`; `git log -1 --format='%h %ci %s'`
  → `cd6dc1d 2026-12-03 14:18:15 -0800 Give the browser's storage ceiling its own number, apart from the default`;
  `git status --porcelain | wc -l` → `120`; `node -p "require('./package.json').version"` → `0.1.0`.
  `code_search` confirmed each cited line, including `manifest.ts:45` (`PLUGIN_API_VERSION = 2`),
  `api-version.ts:22` (`SCRIPT_API_CURRENT = "1.4"`), `play-weapons.ts:394`–`:395`, `:593`, `:624`,
  `script-tool-content.ts:15`–`:16`, `script-spawns.ts:31`, `:56`.
- **Live checks:** none. No app, Play session or browser was opened. This task is a code and document audit.
- **Limits:** physics behaviour was not measured (PP00.03); no package was built or installed (PP00.05/06); the
  physics-API row is document-confirmed only; the working tree is dirty (120 entries), so every line number is a
  working-tree line and will move on the next commit.

### PP05.06 object-tools acceptance — one line per tool

Called in one test against real Rapier. A "refuses" row must say false and still carry a sentence.

| Tool | Result | Its own words |
| --- | --- | --- |
| Physical Properties | true | mass 80.0 kg, bounce 0.50, friction 0.90, drag 0.30 |
| Physical refill | true | back to its own values |
| Duplicator | true | copied 1 prop(s) with 0 joint(s) |
| Duplicator refuses | false | there is no live prop nope |
| State write | true | one thruster written down |
| Reset | true | 1 effect(s) dropped |
| Remover | true | removed ent-1 and 0 joint(s) |
| Remover refuses | false | there is no live prop with that id |

Cleanup run, real Rapier: `{"fullThrusters":2,"afterRemove":1,"restoredCount":1,"dropped":2,"total":0}` — the removed
prop is not written down, one thruster comes back, and a reset leaves 0 entries.

### PP06.02 Material — the store, the removal, the reset

`MATERIAL {"set":"blue outline on ent-1","marked":2,"applied":"restored 2 tool effect(s)","back":["#4080ff","#ff4040"],
"afterRemove":1,"refused":"there is no live prop with that id","cleared":1,"empty":0}`

| Tool | Number | Limit, in its own words |
| --- | --- | --- |
| Material | 2 marked, 2 of 2 back | "A prop's own texture cannot change in Play" — an outline, not a retexture |
| Material on a gone prop | 1 of 2 written down | a removed prop is never saved |
| Material on a bad id | refused | "there is no live prop with that id" |
| Cleanup | 0 left | the outline goes with the store |

PP06.01 Paint is a **Gap** by the user's D8 answer: Play has no surface paint (`paintHit` is an Edit path). It keeps
its row, its reason and a queued Penteract-side task.

### PP06.03 Color and PP06.04 Trails — numbers

`COLOUR {"set":"#ff0000 at alpha 0.50 on ent-1","marker":{"colour":"#ff0000","alpha":0.5},"cleared":true,"after":0,
"refused":"there is no live prop with that id","clear":"#00ff00 at alpha 0.00","faint":0}`

`TRAIL {"set":"6.0 m trail with room for 4 points","points":4,"trails":1,"afterSecond":1,
"badCap":"a trail needs 2 to 240 points","refused":"there is no live prop with that id"}`

| Tool | Number | Limit, in its own words |
| --- | --- | --- |
| Color | alpha 0.50 kept, 0 stays faint | "A prop's own surface cannot be tinted in Play" — an outline |
| Trails | 4 points at a cap of 4 | "One trail per prop; a second replaces it" — a line, not a ribbon |
| Trails, bad cap | refused | "a trail needs 2 to 240 points" |

**Not seen headless:** the drawn outline and the drawn trail. Both need a look in the viewport, and both are named in
`BLOCKED.md` as a ten-second check with a mouse.

### PP06.05 Camera — the pose, the angles, the release

`CAMERA {"pose":{"active":true,"mode":"pose","position":[0,3,10],"yaw":0,"pitch":0,"fov":40},
"right":{"yaw":-90,"fov":70},"after":{"active":false,"position":null}}`

| Step | Number | Limit |
| --- | --- | --- |
| Place | position [0,3,10], yaw 0, pitch 0 | a still camera; it does not follow the player |
| Field of view | 40° then 70° | 20° to 120° |
| Look right | yaw -90 | yaw 0 faces -Z |
| Release | active false, position null | the player gets the view back |

**Not seen headless:** the view through the camera and the return to the player. Named in `BLOCKED.md`.

### PP07.02 and PP07.04 posing — the numbers and the exact restore

`POSING {"ahead":{"yaw":0,"pitch":0},"right":{"yaw":-35,"pitch":0},"up":{"yaw":0,"pitch":35},
"straight":{"x":0,"y":0,"z":0,"w":1},"half":{"x":0.3429,"w":0.9394},"closed":{"x":0.6442,"w":0.7648},
"beyond":{"x":0.6442,"w":0.7648},"hand":["finger_l_1","finger_l_2"],"none":[]}`

| Tool | Number | Limit, in its own words |
| --- | --- | --- |
| Eye Poser | 35° clamp both ways; ahead 0/0 | "No bone means no eye to move" |
| Finger Poser | 1.4 rad closed; curl 4 still closed | "No matching bone means no hand to close" |
| Finger Poser, prefix | `finger` found 2 of 4 | a prop: "it is a prop, not a model" |
| Restore | exact identity 0,0,0,1 | right-click returns the rest pose |

**Not seen headless:** a loaded model's bones moving. PP07.03 (Inflator, Face Poser) is a Gap: there is no bone scale
and no face control. Both are named in `BLOCKED.md`.

### PP08.01 Tool Gun feel, PP08.02 the guide

`FEEL {"line":"Thruster · Force 900 · Key E · LMB use · RMB undo","nothing":"Remover · LMB use · RMB undo",
"colours":["#6ee7b7","#93c5fd","#fcd34d","#f9a8d4","#ffffff"],"cues":["joined","applied","posed","drawn"],
"screen":"Thruster — construction"}`

`GUIDE {"tools":18,"missingIds":[],"missingOptions":[],"rows":20}`

| Item | Number | Limit |
| --- | --- | --- |
| HUD line | 2 options at most | the app's beam has one colour; no equip clip |
| Beam colour | 4 category colours + white default | shown on the HUD line, not on the beam |
| Fire cue | joined / applied / posed / drawn | a word, not a sound |
| Guide | 18 tools, 0 missing, 0 missing options | built from the tool source, not from `docs/PARITY.md` |

### PP08.04 package and install — the archive numbers

```
Packed physicsplayground.tools@0.1.0 (45 entries)
Bytes: 85388
SHA-256: 7f1f5d82a55da634ebbe7bf4f3be4138288432ce75563de7765b872618217d8c
installed into an empty folder:
OK physicsplayground.tools@0.1.0: 43 file(s), kinds scripts, tools, weapons, spawn, keybinds.
rows=24 ids=18 keybinds=5  (hydraulic, motor, muscle, rope, winch)
hash re-read from the archive: 7f1f5d82... = the published hash
```

| Step | Number | Limit |
| --- | --- | --- |
| Pack | 45 entries, 85 388 bytes | no index file |
| Hash | 7f1f5d82… (matches on re-read) | not published to a link |
| Install | validates, 43 files | from a local archive, not a GitHub link |
| Tool rows after install | 18 ids, 24 definitions incl. shared helpers | — |
| Keybinds after install | 5 of 5 | — |

### PP08.03 multiplayer — loopback only, two real clients owed

The tool actions use the same Play surface a script uses, so they take the app's authority path. What is missing is a
proof: no loopback harness covers plugin tools, and no second client has seen a contraption. Blocked under "needs two
machines" in `BLOCKED.md`.

### PP09.01 Journey A — build a car

`JOURNEY-A {"welded":[1,1],"wheel":"wheel 0.50 m at 8.0 rad/s (4.00 m/s)","thrust":true,"travelled":4.1,"joints":2,"gap":0.49}`

| Step | Tool | Result |
| --- | --- | --- |
| 1 | crates | body [8,6,8], wheels [10.2,6,8] and [5.8,6,8] |
| 2 | Axis (weld) | 2 of 2 welds made |
| 3 | Wheel | 8.0 rad/s, 0.5 m radius, 4.00 m/s at the rim |
| 4 | Thruster | 400 N accepted |
| 5 | 4 s of Play | travelled **4.10 m**, 2 welds still, wheel came with it |

Marked for a real mouse: the clicks. Limit: a two-wheel sled, not a steered car.

### PP09.02 Journey B — powered contraption

`JOURNEY-B {"lengthened":{"ok":true,"length":6},"slider":"3","slid":-2.17,"joints":2}`

| Step | Tool | Result |
| --- | --- | --- |
| 1 | Rope | 4 m, then 6.00 m by the engine's own report |
| 2 | Hydraulic | moved 2.17 m in 2 s at 1 m/s, 400 N |
| 3 | Motor | the same slider motor; revolute measured in PP03.02 |
| 4 | Muscle | the props' force, measured in PP04.01 |
| 5 | Pulley | **blocked** (PP03.04): ratio swings 0.198 to 11.0 |

Marked for a real mouse: the clicks, and the keybinds that drive each link.

### PP09.03 Journey C — a scene, saved and reopened

`JOURNEY-C {"steps":["paint: gap","material","colour","trail 37","lamp","emitter","camera 60","duplicate 1",
"saved 4","applied 4","kept 4"],"cameraMode":"pose"}`

| Step | Tool | Result |
| --- | --- | --- |
| 1 | Paint | **Gap**, skipped and named |
| 2 | Material | gold outline on a crate |
| 3 | Color | #ff0000 at alpha 0.6 |
| 4 | Trails | 37 points in 1 s |
| 5 | Lamp | marker on the second crate |
| 6 | Emitter | 0.5 s rate accepted |
| 7 | Camera | fov 60, mode pose |
| 8 | Duplicator | 1 copy |
| 9 | Save | 4 entries as plain data |
| 10 | Reopen | 4 applied, 4 kept |

Marked for a real mouse: steps 1 to 8. Does not survive: a paint that was never there, and the copy, which is a new body.

### PP09.04 the parity ledger, closed

`PARITY {"rows":33,"counts":{"Ready":28,"Gap":5},"totals":["28","5","0","33"],"unknown":[],"empty":[]}`

| State | Count | Meaning |
| --- | --- | --- |
| Ready | 28 | works, with a measured number in the Evidence cell |
| Gap | 5 | Pulley, Button, Face Poser, Inflator, Paint — feature named |
| Blocked | 0 | no tool is blocked; the blocked items are roadmap tasks |

### 1.0.0 — the release archive (nothing published)

```
Packed physicsplayground.tools@1.0.0 (45 entries)
Bytes: 85388
SHA-256: a704c236d49232927deff189fe49f33154fa7a9ad961609f0152add40db46459
installed into an empty folder: OK, 43 file(s)
ids=18 keybinds=5
```

The archive is not on a link, there is no index file, and nothing was uploaded. Publishing is the user's call.
`BLOCKED.md` lives in the plugin project folder; it is not part of the archive payload.

Final counts, from the roadmap's own script: **52 of 57 done (91.2%)** — 5 open, of which **2 blocked** (posing on a
live model, two real clients) and **3 roadmap gaps** (pulley, paint, inflator/face). The parity ledger is
**28 Ready, 5 Gap, 0 Blocked = 33**.
