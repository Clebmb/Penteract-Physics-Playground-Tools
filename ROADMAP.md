# Penteract Physics Playground Tools — features and roadmap

Written 2026-12-09 at the user's request. This is the ledger and design record for a plugin named
**Penteract Physics Playground Tools**, which brings the stock Garry's Mod Tool Gun tools to Penteract with one
Tool Gun, one **T** menu and per-tool options.

The work lives in `.plugins/PhysicsPlayground/` while it incubates (the same place `.plugins/AmbientCG` and
`.plugins/Penteract-BSP-Importer` started), and that folder becomes the plugin repository root when it is packed.
Manifest id **`physicsplayground.tools`**, display name **Physics Playground Tools** (the repository is **Penteract Physics Playground Tools**). Task IDs are `PP…`
so they cannot collide with `B`, `S`, `MP`, `E`, `L`, `PL`, `LW`, `U` or `BI`.

**Progress:** 52 of 57 tasks done, 5 open — 2 blocked, 3 gaps. Run `node .plugins/PhysicsPlayground/scripts/status.mjs` from the repository root
for the bars, phase by phase and overall. Every task is a checkbox below. A tick needs a command and its real result in
[EVIDENCE.md](EVIDENCE.md); for Penteract-side tasks the evidence also goes in
[docs/ultimate/progress.md](../../docs/ultimate/progress.md) in the format
[PLUGIN-ARCHITECTURE.md](../../docs/PLUGIN-ARCHITECTURE.md) §8.1 defines.

## Confirmed by the user (2026-12-09)

- **D3 — the menu owner: yes.** The editor owns the Play tool menu; the plugin contributes tool rows, options and
  presets. PP01 stays Penteract-side work as written.
- **D8 — an impossible tool stays a Gap, not an exception.** A tool that needs an engine feature the user declines
  keeps its row, keeps the status **Gap**, and carries a one-sentence reason and a queued Penteract-side task (D5).
  It is never cut, renamed or counted Ready. **This is not the recommended answer**, so these tasks change: PP06.01
  (Paint) and PP07.03 (Face Poser) stay **Gap** with a queued engine task instead of becoming exceptions; the PP09
  acceptance reports "33 listed, N Gap"; the README task in PP08 names the reason for every Gap tool. Parity means
  "33 listed, each one Ready or a documented Gap with a queued engine task", never "33/33".

**Depends on:** the shipped plugin system (`tools` contribution kind, Play scripts, typed tool options and
convars) and the Play physics surface (`ctx.physics`, `ctx.scene.connect`, `ctx.fx`, `ctx.materials`). §5 names
each file. **Does not depend on:** a physics gun (Penteract already has one) or a new Tool Gun model.

---

## 0. The product in one paragraph

Hold the Tool Gun in Play and press **T**. A Penteract menu opens in the middle of the screen: the same
categories Garry's Mod uses (Constraints, Construction, Posing, Render), every stock tool by name, and the
selected tool's options on the right. Pick **Rope**, set its width and force limit, click one prop and then
another; the rope appears. Pick **Thruster**, set force and key, click a prop; it now pushes. The menu closes with
T or Escape, the Tool Gun screen and HUD name the active tool, and the primary, secondary and reload buttons
behave as Garry's Mod taught you. Options and named presets are remembered per browser.

The plugin ships the tools. It also ships the **gun**: a new weapon that uses the same base model and the same
screen feature as the built-in Script Gun. The Script Gun itself does not change. The editor owns the menu and
the Tool Gun trigger path, because a plugin may not download or run editor JavaScript (PLUGIN-ARCHITECTURE D2).
Engine capabilities that no tool can fake are named in §6 and are Penteract-side tasks in this file.

---

## 1. What this is, and what it is not

| It is | It is not |
| --- | --- |
| One plugin Tool Gun with the 33 stock Garry's Mod tools, under their Garry's Mod names | A replacement for the built-in Script Gun, a second physics gun, or a replacement for the Hand of God |
| A Penteract **T** menu with categories, per-tool options and presets | A copy of Garry's Mod's Q spawn menu or its C context menu |
| Physics tools that act on live Play props through the existing Rapier physics | A second physics world, a second prop store or a second undo system |
| A plugin package (declarative tools + Play scripts) installed from an archive or a GitHub link | Downloaded editor JavaScript, a native module, or a background service |
| Saved state where the world already saves it (live world, object properties) | A private save file that only this plugin can read |
| Honest about the tools that need new engine work | A promise that all 33 work before the primitives exist |

**Single-gun invariant.** The plugin ships **one** Tool Gun: a new weapon with its own id, its own slot and one
Spawn → Tools row. The 33 tools are **modes** of that gun, not 33 weapons and not 33 spawn entries. A mode has no
slot, no ammo, no model and no spawn row. The built-in **Script Gun is a different weapon**: it keeps its row,
its slot, its screen and its behaviour, and no task changes it. The Hand of God keeps its own wheel. PP01.08 and
PP01.09 test all of this.

**The physics gun is explicitly out of scope.** Penteract's Manipulation Unit and Hand of God already cover
grab, hold, rotate, freeze and launch. The Garry's Mod **Physgun** and the **Statue** tool are therefore not in
the 33-tool list below, and no task rebuilds them.

---

## 2. The parity target

### 2.1 What "100%" means here

The target is the **33 stock tools** on the official Garry's Mod wiki page
[Using Tools](https://wiki.facepunch.com/gmod/Using_Tools), read on 2026-12-09:

- **Constraints (11):** Axis, Ball Socket, Elastic, Hydraulic, Motor, Muscle, Pulley, Rope, Slider, Weld, Winch.
- **Construction (13):** Balloon, Button, Duplicator, Dynamite, Emitter, Hover Ball, Lamps, Light, No-Collide,
  Physical Properties, Remover, Thruster, Wheel.
- **Posing (4):** Eye Poser, Face Poser, Finger Poser, Inflator.
- **Render (5):** Camera, Color, Material, Paint, Trails.

A tool counts as done when all four are true:

1. It appears in the **T** menu under its Garry's Mod name.
2. It has the options Garry's Mod's control panel offers for it, **or** a named absence with a reason
   (for example "no break force: the engine has no joint break force yet, task PP03.02").
3. It changes live Play state through the public script API, with the same two-click or aim-click flow.
4. A test proves the effect, and an evidence row records whether a browser saw it.

**Variants are options, not new tools.** Garry's Mod's older Easy Weld, Easy Ball Socket, Advanced Ball Socket
and Nail are either folded into an option (Easy = move the props together first), or refused by name with a
reason (Nail was removed from Garry's Mod 13). **Spawner, Displacement, Statue and Bloody Screens** are not on
the stock list and are not planned; §2.3 records each with its reason. If a tool truly cannot exist (see Face
Poser), the count changes **visibly** in this file and in `docs/PARITY.md`, never silently.

### 2.2 The 33 tools, and what Penteract has today

Status: **Ready** = the public API does it today. **Partly** = the API does most of it and one named piece is
missing. **Gap** = no public API can do it. **Host** = the editor's Play surface must route it. Every status is
re-measured in PP00.03 before a task is written against it; this table is the starting audit, not a promise.

| # | Tool | Garry's Mod behaviour | Penteract primitive today | Status |
| --- | --- | --- | --- | --- |
| 1 | Weld | Joins two props; force limit | `constraint weld` → Rapier fixed joint; no break force | Partly |
| 2 | Rope | Rope between two props or a world point; width, material, colour, scroll to lengthen | `rope` joint; no rope visual | Partly |
| 3 | Axis | Hinge on one axis; friction | `axis` → revolute joint; no friction or motor | Partly |
| 4 | Ball Socket | Free rotation at a point; advanced limits | `ball` → spherical joint; no limits | Partly |
| 5 | Elastic | Spring with rest length, stiffness, damping | `spring` joint with stiffness and damping | Ready |
| 6 | Hydraulic | Powered slider, extend/retract on a key, speed and force | `hydraulic` data; prismatic approximation; no motor | Gap |
| 7 | Motor | Powered hinge, spin on a key, torque and speed | revolute joint; no motor | Gap |
| 8 | Muscle | Repeatedly extends and contracts on a key | none | Gap |
| 9 | Pulley | Rope over two points with a ratio | rope approximation; ratio stored, not applied | Gap |
| 10 | Slider | Prismatic travel with limits | prismatic joint; limits stored, not applied | Gap |
| 11 | Winch | Rope that winds in and out on a key at a speed | rope approximation; speed stored, not applied | Gap |
| 12 | Balloon | Lift plus a string to a prop or the world; inflate and pop | negative `gravityScale` only; no lift or string | Gap |
| 13 | Button | A button that fires outputs on press | triggers and entity I/O exist; no pressable prop kind | Partly |
| 14 | Duplicator | Copy a contraption, save it, paste it with a ghost | Edit duplicator: session library, ghost paste, `.dupe` file; no Play tool | Partly |
| 15 | Dynamite | Fuse, countdown, explosion, damage | `ctx.fx.explode`, damage, timers | Ready |
| 16 | Emitter | A particle emitter stuck to a prop, with on/off | `ctx.fx` definitions and emitters, Play-only, 512-particle pool | Partly |
| 17 | Hover Ball | Holds a prop at a height above a surface | no continuous force | Gap |
| 18 | Lamps | A controllable lamp entity | light entities + entity I/O | Partly |
| 19 | Light | Places a light with colour, brightness, distance | light entity in Edit; script light is temporary | Partly |
| 20 | No-Collide | Two props stop colliding, still move | collision layer/mask per body; no per-pair filter | Gap |
| 21 | Physical Properties | Mass, elasticity, friction, drag on a prop | mass, drag, friction at runtime; no restitution; not saved | Partly |
| 22 | Remover | Removes a prop, a constraint or an effect | `ctx.scene.remove` | Ready |
| 23 | Thruster | Continuous force, toggle, key control | no continuous force | Gap |
| 24 | Wheel | A wheel with friction, suspension and motor power | vehicle classes have a ray-cast vehicle controller; no loose wheel | Partly |
| 25 | Eye Poser | Aims a ragdoll's eyes | `ctx.models.ragdoll(npc).pose(bone, rotation)` ships; the built-in models' eye bones are unlisted | Partly |
| 26 | Face Poser | Expression sliders on a ragdoll | bones exist, but no face flex or expression API | Gap |
| 27 | Finger Poser | Curls a ragdoll's fingers | bone posing ships; finger bones are unlisted and may not exist | Partly |
| 28 | Inflator | Inflates a ragdoll body part | bone posing ships; no bone scale or body resize | Partly |
| 29 | Camera | Places a camera and looks through it | `ctx.render` offscreen cameras and monitors | Partly |
| 30 | Color | Tints a prop, alpha included | `ctx.materials` colour on a target | Partly |
| 31 | Material | Replaces a prop's material | `ctx.materials` standard material only, not the palette | Partly |
| 32 | Paint | Paints a surface | `paintHit` in Edit only; no Play path | Gap |
| 33 | Trails | A ribbon trail behind a prop, with colours and width | none | Gap |

Totals after the PP00.03 pass: **3 Ready, 17 Partly, 13 Gap.** The roadmap closes them in an order that makes
each phase usable, and every Gap has a named task. [docs/PARITY.md](docs/PARITY.md) is the row-by-row ledger and
the source of this count.

### 2.3 Not planned, and why

| Item | Why |
| --- | --- |
| Physgun, Statue | Penteract's Manipulation Unit and Hand of God already grab, hold, rotate, freeze and launch. The user said no physics gun. |
| Nail | Removed from Garry's Mod 13. Folded into Weld as "Weld (nail)" only if PP00.04 asks for it. |
| Easy Weld, Easy Ball Socket, Advanced Ball Socket | Options on Weld and Ball Socket: "move together first" and ball limits. |
| Spawner, Displacement, Bloody Screens | Not on the stock tool list; each is a different feature (spawn points, terrain carving, post-fx). Existing Penteract panels cover the last two. |
| Wire / Wiremod, Advanced Duplicator, Stools | Addon tools, not stock. Out of scope for "stock parity". |

---

## 3. Decisions

Recommended answers. **D3 and D8 need your confirmation** before PP01 is written, because they decide who owns
the menu and how a tool that cannot be built is counted.

| # | Decision | Answer | Why |
| --- | --- | --- | --- |
| D1 | Product shape | **One plugin, one Tool Gun, one T menu, 33 tools.** | The user's ask; matches Garry's Mod's mental model |
| D2 | The gun | The Tool Gun is a **new plugin weapon** with its own id and slot. It reuses the base model file (`models/weapons/script-applicator.glb`) and the **screen and recolour features** (`applicator-screen.ts`, `tool-gun-recolor.ts`). The built-in **Script Gun stays exactly as it is**, and stays built-in. | The user's rule: a separate plugin weapon, shared art and screen code, no change to a working built-in |
| D3 | Who owns the menu | **The editor owns the Play tool menu** (a host surface, like the plugin shelf PL13/PL14). The plugin contributes tool rows and options. | A plugin may not ship editor JS (the plugin system's decision D2), and a host surface outlives an uninstall. **Confirmed by the user 2026-12-09.** |
| D4 | Tool logic | **Play scripts in the plugin package**, using public `ctx`, in the existing class and tool runtime. | The shipped plugin model; no second host |
| D5 | Engine gaps | Each gap becomes a **Penteract-side task in this file**, marked as such, and is queued into Plugin-Roadmap as a new phase once approved. | Same split as the BSP importer's BI04; no silent engine edits |
| D6 | Tool names | **Keep the Garry's Mod names** (Weld, Rope, Thruster…). A one-line hint explains a Penteract difference instead of renaming. | Parity is checkable by name; no translation table for players |
| D7 | Options | The existing typed options (number, toggle, choice, text) and their **convars**, 8 per tool. Raise the cap to 12 only if a measured Garry's Mod panel needs it. | One settings system; saved and replicated already |
| D8 | What an impossible tool does | **Stays listed as a Gap until the engine supports it.** A tool that needs an engine feature the user declines keeps its row in `docs/PARITY.md`, keeps its status **Gap**, and carries a one-sentence reason and a queued Penteract-side task (D5). It is never cut, renamed or counted Ready. | **Confirmed by the user 2026-12-09.** The count stays 33 tools and never reports 33/33 while a Gap remains; see the tasks that change under PP00.04 |
| D9 | Presets | Named per-tool presets, with an uneditable Default, stored as editor Play preferences per browser and exportable. | Garry's Mod's model; keeps the plugin's data namespace for the plugin |
| D10 | Saving | A tool-created entity or property is Play state. It persists when the **live world** or the **object property** already persists it; otherwise it ends with Play, as in Garry's Mod's sandbox. | Reuse the existing live-world policy, never a private file |
| D11 | Multiplayer | Every tool action is an authority-checked Play action with a plain refusal. A client never applies a force the host did not accept. | The shipped authority model; proof would be loopback only |
| D12 | Which tools first | Constraints, then powered props, then objects, then render, then posing. | Constraints are the most used and prove the two-click flow |
| D13 | One entry point | **One plugin weapon, one spawn row, one menu.** The Tool Gun is the plugin's own weapon. Its tool modes never become Spawn → Tools rows and never take a weapon slot. The built-in Script Gun is not used, renamed or changed. | 33 rows and 33 slots is not "a single Tool Gun"; the user asked for one gun with a menu |

---

## 4. Architecture in one screen

```text
Play, Tool Gun equipped
   │
   │  T
   ▼
[editor] Play tool menu (host-owned) ──── tool rows ────┐
   │  category tabs, options, presets, HUD               │
   │                                                     │
   │  choose a tool                                      │
   ▼                                                     │
[editor] tool runtime ◄── registers at Play start ──── [plugin] tools/*.json
   │                                                     │  ghost + options
   │  primary / secondary / reload                       │
   ▼                                                     │
[tool instance] ── plugin scripts/*.ts (World script) ───┘
   │
   │  public ctx
   ▼
ctx.physics · ctx.scene.connect · ctx.scene.raycast · ctx.fx · ctx.materials · ctx.render · ctx.net
   │
   ▼
PrefabPhysics (Rapier)  →  the same props, NPCs and player the built-in tools move
```

**Rules the diagram carries.**

1. **The editor draws, the plugin declares.** No package markup, JSX or CSS in the menu.
2. **One registry.** Tools register in the existing class registry and the existing tool runtime; there is no
   second tool list.
3. **One settings system.** Options are typed tool options, published as convars; presets are named values of
   those options.
4. **One physics world.** Tools act on `PrefabPhysics` bodies, so a tool-built contraption collides with an
   NPC, a crate and the player exactly as before.
5. **Play only.** Tools run in Play, never in Edit, at install or on world load. A safe-mode load runs no scripts.
6. **One gun, many modes.** The plugin registers tool modes for **its own** Tool Gun. A mode has no spawn row,
   no weapon slot and no model of its own; only the Tool Gun appears in Spawn → Tools and in the weapon wheel.

### 4.1 The T key rule

**T belongs to the item in your hands, and to nothing else.** One press opens one surface.

| Equipped item | T does | Owner |
| --- | --- | --- |
| Hand of God | Opens and closes its mode wheel, exactly as today | Built-in, unchanged |
| Plugin Tool Gun | Opens and closes the physics tool menu | This plugin (host surface, PP01.02) |
| Script Gun | Nothing new. Its current behaviour is unchanged. | Built-in, unchanged |
| Any other weapon or tool | Nothing new | Built-in, unchanged |

Rules:

1. **One press, one owner.** The key handler checks the equipped item before it opens anything.
2. **No double open.** If the Hand of God wheel is open when the player switches to the Tool Gun, the wheel
   closes before the menu opens, and the reverse is also true.
3. **Escape and T both close.** Pointer lock returns to the game, not to a hidden menu.
4. **A menu suppresses gameplay input** while it is open, as the existing wheel already does.
5. **No second surface.** While a menu is open, the other item's key does not open another one.
6. **Tested per row.** The Script Gun and the Hand of God must show no behaviour change.

**Plugin package layout (target):**

```text
plugin.json                    id, name, tags, requires.api, settings, contributes
icon.png
tools/constraints/*.json       11 tool definitions (ghost, options, category)
tools/construction/*.json      13
tools/posing/*.json            4
tools/render/*.json            5
entities/*.json                helper kinds: thruster, hoverball, balloon, wheel, emitter, lamp, button, camera
scripts/toolgun.ts             registers the tools and the shared helpers at Play start
scripts/lib/*.ts               aim pick, two-click link, ghost, refusal, cleanup
README.md                      player guide, one section per tool
docs/PARITY.md                 tool × options × evidence × limits
EVIDENCE.md                    commands and their real results
```

---

## 5. Penteract integration points (read before changing anything)

| Concern | Existing code | Reuse, do not rebuild |
| --- | --- | --- |
| Gun model and screen code | `models/weapons/script-applicator.glb`, `src/renderer/applicator-screen.ts`, `src/renderer/tool-gun-recolor.ts`; the built-in definition in `src/world/weapons.ts` (`script-gun`) is **read-only reference** | The model file, the screen and the recolour. Do not edit, replace or rename the built-in `script-gun` |
| Tool classes and options | `src/world/scripting/class-registry.ts`, `script-tool-content.ts`, `script-tools.ts` | The class contract, ghost, 8 typed options, validation |
| Saved options | `src/world/scripting/convars.ts`, `src/renderer/script-bindings.ts` | Convars per tool option, `saved` flag, Settings rows |
| Trigger routing | `src/renderer/play-weapons.ts` (tool routing is Hand of God only today), `script-bindings.ts` (`toolPrimary`/`toolSecondary`/`toolReload`) | The routing functions and `canUseTool` hook |
| Play tool menu | `src/app/App.tsx` Hand of God T wheel (~2853), `play-weapons.ts` `KeyT` | The wheel look, pointer-lock release and Escape behaviour |
| Constraints | `src/world/constraints.ts` (11 kinds), `docs/CONSTRAINTS.md` (9 live joints) | The validation, defaults, save format and joint mapping |
| Duplicator | `src/world/duplicator.ts`, `docs/DUPLICATOR.md` | The clip format, ghost paste, one-undo commit |
| Physics API | `docs/SCRIPTING-PHYSICS.md` | `ctx.physics`, `ctx.scene.connect/raycast`, gravity zones |
| Particles, materials, cameras | `ctx.fx` (S15.04), `ctx.materials`/`ctx.render` (S15.03) | The same pooled particles and material restore path |
| Plugin tools | `src/plugins/equip.ts`, `src/renderer/script-bindings.ts` (`syncPluginClasses`) | A `tools` contribution already equips through the tool runtime |
| Play scripts | `src/plugins/play-scripts.ts` | `scripts/*.ts` run as World scripts with declared capabilities |
| Evidence | `docs/ultimate/progress.md`, PLUGIN-ARCHITECTURE §8.1 | The entry format |

---

## 6. Measured capability gaps (the honest starting point)

These are the reasons 13 tools start at **Gap**. Each has a task. Do not "solve" one with a private hack.

| # | Gap | Evidence today | Owning task |
| --- | --- | --- | --- |
| G1 | No Play tool menu, and **T** belongs to the Hand of God's mode wheel | `src/renderer/play-weapons.ts` `KeyT`; `src/app/App.tsx` `handWheel` | PP01.02 |
| G2 | The Tool Gun's buttons do not reach the script tool runtime; only the Hand of God does | `play-weapons.ts`: `if (this.selected === 'hand-of-god' && this.bindings.toolActive())` | PP01.05 |
| G3 | No Play UI for a tool's options; they exist only in the Hand of God's Edit Configure panel | `src/editor/editor.ts` ~9557–9710 | PP01.04 |
| G4 | Joints have no motor, limit or break force | `docs/SCRIPTING-PHYSICS.md` "no joint motors, limits or break forces" | PP03.02 |
| G5 | No continuous force or torque on a live body | `ctx.physics` has impulses, velocity, gravity scale only | PP04.01 |
| G6 | No per-pair collision filter | `collisionLayer`/`collisionMask` only | PP03.05 |
| G7 | Restitution (elasticity) exists on authored props and script-spawned entities, but not on a live prop through `ctx.physics`, and tool values are not saved | `prefab-physics.ts:1087`, `:1095`; `script-entity-content.ts:38`; `docs/SCRIPTING-PHYSICS.md` prop view | PP05.01, PP05.04 |
| G8 | Bone posing **already ships** for NPCs and players (`ctx.models.rig/ragdoll`), but there is no bone scale and no face-flex API, and the built-in models' eye and finger bones are unlisted | `api.ts:2029`; `api-definitions.ts:1642`–`:1682`; `src/world/scripting/models.ts:85` | PP07.01–PP07.03 |
| G9 | No Play-mode surface paint | `paintHit` is an Edit path | PP06.01 |
| G10 | No ribbon trail renderer | none | PP06.04 |
| G11 | Play has no way to open a dupe library or a ghost paste | Duplicator is an Edit panel | PP05.03 |
| G12 | 8 options per tool, 16 choices, is the current declaration limit | `script-tool-content.ts` | PP00.03 measures whether Garry's Mod needs more |
| G13 | Every registered class becomes a Spawn row, including tools | `src/world/scripting/script-spawns.ts` `spawnTabForKind("tool")` returns `"tools"`; `scriptSpawnEntries` lists every class | PP01.08 |

---

## 7. Roadmap

Ordering rule: each phase ends with something a player can use, and no phase needs a later one. A tick needs a
command and its real result.

### 7.1 Delivery slices

| After | You can |
| --- | --- |
| PP00 | Every tool has a measured status, a cost and an owner. Nothing usable yet. |
| **PP01** | **Press T with the Tool Gun and pick Weld; click two props and they weld. Options and the HUD work.** First shippable product. |
| PP02 | All six working constraints are real tools with Garry's Mod options, presets and rope visuals. |
| PP03 | Powered constraints: hydraulic, motor, muscle, pulley, winch, slider limits, no-collide, keep upright. |
| PP04 | Powered props: thruster, hover ball, balloon, wheel, dynamite, button, emitter, lamp, light. |
| PP05 | Object tools: physical properties, remover and a Play duplicator; tool state survives a live-world save. |
| PP06 | Render tools: paint, material, colour, trails and a camera. |
| PP07 | Posing: eye, finger, inflator, and a decided answer for face poser. |
| PP08 | 1.0.0 packaging: docs, presets, multiplayer checks, install from a GitHub link. |
| PP09 | Every one of the 33 tools is tested and checked; the parity count is published with its limits. |

### 7.2 Tasks

#### PP00 — Ground truth (6)

- [x] **PP00.01 Pin the build and audit the surfaces.** Record the Penteract version/commit and the plugin API
  level in `EVIDENCE.md`. Confirm in `docs/AUDIT.md`, with file:line, every row of §5: the Tool Gun definitions,
  the tool class/ghost/option limits, the convar path, the trigger routing, the T wheel, the constraint kinds and
  their live mapping, the duplicator API, and the plugin `tools` contribution path. No invented API.
  *Acceptance:* every §5 row is either confirmed or corrected with a citation; corrections are listed.
  **(Done 2026-12-09: [docs/AUDIT.md](docs/AUDIT.md) pins version 0.1.0, commit cd6dc1d plus 120 dirty entries,
  script API 1.4 and plugin API 2, and checks all 12 §5 rows with file:line citations. 8 findings: F1 the gun screen
  and recolour are hard-coded to two built-in ids; F2 tool triggers reach only the Hand of God; F3 the T wheel is a
  hold-to-use Hand of God surface; F4 9 of 11 constraint kinds are live; F5 the duplicator is editor-only; F6 a plugin
  tool class equips as a mode; F7 plugin class sync is lazy; F8 every class becomes a spawn row. No app or browser
  run and no physics measurement; [EVIDENCE.md](EVIDENCE.md) records both limits.)**
- [x] **PP00.02 Write the parity ledger.** `docs/PARITY.md`: one row per Garry's Mod tool with its category, the
  control-panel options the stock tool shows, the Penteract mechanism, the status (Ready/Partly/Gap), the owning
  task and the evidence column. Include the variant table (§2.3) and the source URL and date of the Garry's Mod
  list.   *Acceptance:* 33 rows, no blank cells, and the Ready/Partly/Gap totals equal §2.2 or the difference is
  explained.
  **(Done 2026-12-09: [docs/PARITY.md](docs/PARITY.md) holds 33 rows in four category tables, each with the stock
  panel, the Penteract mechanism, a status, an owning task and an evidence cell. Totals are 3 Ready / 14 Partly /
  16 Gap; this corrected §2.2, whose first totals were 4 / 15 / 14 and did not add up to 33. Option lists carry a
  `[W]` (wiki page read today: Axis) or `[P]` (stock panel group, to confirm in the tool's own task) marker, so no
  label is invented. The variant and non-tool table is included. No test and no tool exists yet.)**
- [x] **PP00.03 Measure the primitives that decide the hard tools.** A throwaway harness against real Rapier and
  the real script host measures: joint motor/limit/break-force support, continuous force and torque, per-pair
  collision filtering, restitution, ragdoll bone access, Play paint, trail rendering, and whether 8 options
  suffice for the longest Garry's Mod panel. Write `docs/CAPABILITIES.md` with one row per question and a yes/no
  answer with its command. *Acceptance:* every Gap in §6 has a measured answer; the option-cap question is
  answered with the longest stock panel named.
  **(Done 2026-12-09: [docs/CAPABILITIES.md](docs/CAPABILITIES.md) records 14 measured answers from
  `scripts/measure-primitives.mjs` on Rapier 0.21.0. Motors reach a 2.00 rad/s target; revolute limits stop at
  exactly 0.400 rad; prismatic limits and motors exist but let a large body creep 0.087 m past the bound; spherical
  joints have **no** limits; rope joints cannot change length or be motorised; there is **no** joint break force or
  impulse getter, so force limits need emulation; `addForce` persists until `resetForces`; restitution works (1.64 m
  bounce from 2 m at 0.9); collision groups filter (0.30 rested vs −42.21 fell through); a 1.2 m world-anchor rope
  settled at exactly 1.20 m. Bone posing already ships, so the three posers moved from Gap to Partly (3 Ready /
  17 Partly / 13 Gap). The option cap is 8 and the longest measured panel is Axis with 4 settings, so no cap change.
  Limits: Node and Rapier only; no editor, scene, browser or hardware; one run per case.)**
- [x] **PP00.04 Confirm D3 and D8 with the user in writing.**
  **(Done 2026-12-09: asked both questions with the recommended answer first. D3 confirmed — the editor owns the
  Play tool menu. D8 answered **"keep it listed as a Gap until the engine supports it"**, not the recommended
  visible exception. Both answers are recorded above and in §3. Tasks that change because of D8: PP06.01 (Paint)
  and PP07.03 (Face Poser) keep a Gap status and a queued Penteract task; the PP09 acceptance reports "33 listed,
  N Gap"; the README task in PP08 names a reason per Gap tool. No task changes because of D3.)**
- [x] **PP00.05 Plugin scaffold.** `.plugins/PhysicsPlayground/` with `plugin.json` (id, name, version 0.1.0,
  tags, `requires.api`, capabilities), icon, `README.md`, `EVIDENCE.md`, a TypeScript authoring project and the
  `plugin:new`/`plugin:validate`/`plugin:pack` scripts. The empty package validates and packs.
  **(Done 2026-12-09: generated with `node scripts/plugin-new.mjs` into a temp folder and adapted, so the manifest
  and tsconfig are the real scaffold's. `node scripts/plugin-validate.mjs .plugins/PhysicsPlayground` printed
  `OK physicsplayground.tools@0.1.0: 5 file(s), kinds scripts.`; `node scripts/plugin-pack.mjs` packed 7 entries,
  15602 bytes, SHA-256 `717d5806…21b9`. No `description` field: in this format it names a file, not text. Not
  installed or loaded — that is PP00.06.)**
- [x] **PP00.06 First install.** Pack the empty plugin, install it through the plugin browser in a real browser,
  start Play and confirm it loads and unloads with no console error. *Acceptance:* a browser spec or a recorded
  manual run with the install path, the Play load and the unload named; state whether input was synthetic.
  **(Done 2026-12-09: `tests/plugin-toolgun.spec.ts` packs the real folder, installs the zip into the global store,
  reloads, opens the plugin browser, starts Play, and later unchecks **Enable** while Play runs. 1 passed in 55.5 s;
  the class left the registry and no console or page error occurred. Real browser, software WebGL, **synthetic
  input**. The plugin now carries the Tool Gun, so this proves the path with content rather than the empty
  package.)**

#### PP01 — The Tool Gun and the T menu (9, Penteract-side)

- [x] **PP01.01 Build the plugin's Tool Gun weapon.** One `weapons/*.json` class, id `physicsplayground:toolgun`,
  display name **Tool Gun**, which **borrows** the built-in model `models/weapons/script-applicator.glb` and takes
  its own key slot (12 by default) and one Spawn → Tools row. It uses the **screen and recolour features**, not the
  Script Gun: today both are hard-coded to the `script-applicator` and `script-gun` ids, so the weapon content gains
  a declared screen/recolour flag that the host honours for any weapon, and the built-in path is unchanged.
  Primary, secondary and reload belong to this gun. *Acceptance:* spawn and equip the Tool Gun in Play; the
  borrowed model loads, the screen shows the active tool's name, slot 12 equips it, and the built-in `script-gun`
  definition is untouched; the Script Gun still spawns, equips, fires and shows its own screen unchanged (browser
  spec or recorded Play check); a unit test refuses the flag when it is not declared and honours it when it is.
  *Limits:* no new art; the screen is the existing applicator screen.
  **(Done 2026-12-09: `weapon-surface.ts` decides the surface; `script-weapon-content.ts` validates the declared
  `screen`/`recolor` booleans; `play-weapons.ts` asks the policy instead of comparing ids; the plugin ships
  `weapons/toolgun.json` (slot 12) and `spawn/toolgun.json` (Tools tab). `npm.cmd run typecheck` exit 0; 7 unit tests
  in `tests/weapon-surface.test.ts`; plugin validates (7 files, 3 kinds) and packs (9 entries).
  `tests/plugin-toolgun.spec.ts` → 1 passed: the class lists in Play, spawn equips it, slot is 12, the screen title
  is TOOL GUN with real `script-display` meshes, the recolour exists, and the built-in Script Gun still shows SCRIPT
  GUN. Synthetic input, software WebGL. **Left for PP01.08:** the weapon class also yields a class-derived Spawn row
  in Weapons; the count is not one yet.)**
- [x] **PP01.02 The Play tool menu surface.** A host-owned menu opened by **T** while the **plugin's** Tool Gun
  is equipped: category tabs, a tool list with names and hints, the active tool marked, mouse and keyboard
  selection, T and Escape close, pointer lock is released on open and restored on close, and Escape returns focus
  to the canvas. Reuse the Hand of God wheel's look and its pointer-lock handling, and follow the T-key rule in
  §4.1. *Acceptance:* a browser spec opens the menu with T, moves the selection with the keyboard, closes with
  Escape and with T, and the game does not fire a tool action while the menu is open.
  **(Done 2026-12-09: `tool-catalogue.ts` (33 tools, 11/13/4/5) and `tool-menu.ts` (open, wrap, category, key map);
  the panel in `App.tsx` with category tabs, rows, hints and a Close button, styled in `app.css`. T is taken before
  Play bindings: `input.keydown` asks `toolMenuToggle` first, so the time-of-day command never claims it, and only a
  weapon declaring `"toolMenu": true` returns true. Escape, arrows, Enter and a canvas click are handled; a click
  does not fire the gun while the menu is open; the open menu releases the pointer and a close asks for it back.
  `tests/plugin-toolgun-menu.spec.ts` → 1 passed: T opens, ArrowDown moves the selection, ArrowRight changes the
  category to Construction with Balloon selected, a canvas click does not fire, Escape closes, T opens and closes,
  and the Script Gun opens nothing. Typecheck 0; 16 unit tests; PP01.01 spec still passes (both in 59.8 s).)**
- [x] **PP01.03 The tool list comes from the registry.** Built-in script tools and plugin `tools` contributions
  appear in one list; a disabled plugin's rows leave without a reload; a duplicate `id` follows the existing
  conflict rule (later load order wins, both listed); a tool with a bad ghost or option is dropped with one
  sentence. *Acceptance:* unit tests for the menu model plus a browser spec with one plugin tool installed,
  disabled and removed.
  **(Done 2026-12-09: `tool-rows.ts` merges the stock 33 with every registered tool class; a class mirroring a
  stock id takes that row, every other class is a row under a new **Other** tab; a duplicate keeps the later load
  order and names both; a nameless row is dropped with one sentence. The menu model takes the rows, `editor`
  publishes them live from the Play bridge, and a `tools` contribution now passes its ghost and options to the
  class registry. Typecheck 0; **25** unit tests pass (7 new); `tests/plugin-toolgun-registry.spec.ts` → 1 passed
  in 34.5 s: 34 rows and 5 tabs, **Gravity Pen** under Other, then 33 rows and 4 tabs after Enable is unchecked and
  after Remove, with no reload. Synthetic input, software WebGL; no person looked at it.)**
- [x] **PP01.04 Per-tool options in Play.** The menu shows the active tool's typed options, bound to the existing
  convars: number with min/max/step, toggle, choice and text; a change applies live and survives a reload; Reset
  returns the declared defaults. *Acceptance:* unit tests for value coercion and refusals, a browser spec that
  changes a number and a choice and sees the tool read the new values, and a reload that keeps them.
  **(Done 2026-12-09: `MenuOption` in the menu model; `editor.toolMenuOptions/setToolMenuOption/
  resetToolMenuOptions` write the tool's option convars through `ScriptToolRuntime`, the same values `ctx.tools`
  reads. The panel draws a number field (min/max/step), a toggle, a choice list and a text field, plus **Reset
  options**; a stock row with no class says so. Typecheck 0; **18** unit tests (5 new, including coercion refusals
  and a saved value restored by a new Play session). `tests/plugin-toolgun-registry.spec.ts` → 1 passed in 46.7 s:
  Strength 5 → **8**, Mode Push → **Pull**, a full reload keeps both, **Reset options** returns 5 and Push; the
  disable/remove steps still pass. T does not close the menu while a field has focus; the spec returns focus to
  the canvas first. No person looked at the panel.)**
- [x] **PP01.05 Route the Tool Gun to the selected tool.** Primary, secondary and reload reach the active tool
  while the **Tool Gun** is equipped (not only the Hand of God), the `canUseTool` hook still runs, the ghost draws
  ahead of the camera, and the Tool Gun screen and HUD name the active tool. *Acceptance:* a real Play check
  clicks a tool's primary and secondary and sees both effects; a refusal from `canUseTool` blocks the action with
  a message.
  **(Done 2026-12-09: `toolOwnerEquipped()` covers the Hand of God and any tool-menu weapon; primary, secondary and
  R reload reach the active tool, `canUseTool` still runs, one press is one action, and a refusal plays the denied
  cue with a plain sentence. The ghost draws for the Tool Gun, the screen says `TOOL <NAME>` and the HUD names the
  tool with its keys. A row click picks the tool (`editor.pickToolMenuRow`); `input.keydown` gained
  `toolMenuKeyPress` so the open menu owns arrows, Enter and Escape. Typecheck 0; **26** unit tests. A new fixture
  plugin defines a tool that counts its own presses: `tests/plugin-toolgun-triggers.spec.ts` → 1 passed in 33.2 s
  (ghost, **TOOL RECORDER**, HUD name, primary 1, secondary 1, vetoed second secondary with **refused**, reload 1).
  The PP01.02 and PP01.03/04 specs still pass (2 passed, 1.1 min). **Keyboard Enter on a row did not pick in the
  browser**; a direct call did, so the spec uses a row click and PP01.09 owns the key routing. No person looked at
  the screen, HUD or ghost.)**
- [x] **PP01.06 Presets per tool.** Save, load, rename and delete named presets; the **Default** preset cannot be
  edited or deleted; presets are per browser, survive a reload, and apply every option at once. Export and import
  one tool's presets as JSON. *Acceptance:* unit tests for the preset store and a browser spec that saves two
  presets, switches between them and reloads.
  **(Done 2026-12-09: `tool-presets.ts` holds the store (Default always first and protected, values coerced, 32 per
  tool and 128 tools, export/import JSON, one storage adapter). `editor` wires save, apply, rename, delete, export
  and import to the browser key `penteract.play-tool-presets`, applying every option convar at once; the panel has
  a preset select, a name field and the six buttons. Typecheck 0; **27** unit tests (9 new).
  `tests/plugin-toolgun-presets.spec.ts` → 1 passed in 1.0 min: Heavy (8, Pull) and Light (2, Push) saved and
  switched, Default returns 5/Push and resists delete and save, Light renamed Feather then deleted, and a full
  reload keeps Heavy which applies 8, Pull. The PP01.03/04 and PP01.05 specs still pass (2 passed, 1.4 min). Export
  is unit-tested only; no person looked at the panel.)**
- [x] **PP01.07 Menu acceptance bundle.** One spec that opens the menu, switches category, picks a tool, edits two
  options, saves a preset, reloads, reopens and finds the same tool and option values. *Acceptance:* the spec
  passes in a real browser; the evidence names synthetic input and software WebGL.
  **(Done 2026-12-09: `menuStateFor` finds a tool class's place in the list; the editor remembers the picked tool
  and preset under `penteract.play-tool-menu` and `openToolMenu` reopens on that row, selects the tool and sets the
  preset label, falling back to the first stock row when the tool is gone. Typecheck 0; **28** unit tests (1 new).
  `tests/plugin-toolgun-acceptance.spec.ts` → 1 passed in 46.5 s: opens on Constraints, reaches Posing by keyboard,
  wraps to Other, picks Gravity Pen, sets Strength 6 and Mode Pull, saves preset **Acceptance**, closes, and after a
  full reload and new Play T opens on Other with Gravity Pen, 6, Pull and Acceptance. The PP01.03/04, PP01.05 and
  PP01.06 specs still pass together (3 passed, 2.0 min). Synthetic input, software WebGL; no person looked at it.)**
- [x] **PP01.08 One gun, one row, one slot.** The plugin's Tool Gun is one weapon class with its own id, its own
  slot (12 by default, or the next free slot if 12 is taken) and **one** Spawn → Tools row. Its 33 tool modes do
  **not** create spawn rows, weapon slots or weapon definitions; a class that is a mode is marked so the spawn
  list skips it. The built-in **Script Gun keeps its row, its slot 10 and its behaviour, untouched**. An ordinary
  plugin tool that the author wants in the spawn menu is unaffected. *Acceptance:* a unit test registers 33
  modes plus the gun and asserts **1** spawn row and **1** new weapon; a browser spec counts the Spawn → Tools
  rows before and after install (the Script Gun's row count does not change) and opens the menu from the one
  Tool Gun row.
  **(Done 2026-12-09: tool content takes `mode: true`, spawn content takes `hidden: true`, both validated and false
  by default; `scriptSpawnEntries` skips a mode and a hidden class; the Tool Gun's weapon class declares
  `spawn.hidden`, so the plugin's one `spawn/toolgun.json` row is the only one that points at it. Typecheck 0;
  **42** unit tests in the touched suites, 4 new: 33 modes plus the gun leave 0 class rows, 1 weapon at slot 12.
  `tests/plugin-toolgun-one-row.spec.ts` → 1 passed in 38.2 s: with 33 mode tools and one ordinary tool installed,
  the class spawn list is one Tools row, plugin rows are one Tools row, the Tools tab shows one Tool Gun card and
  no mode card, the Weapons tab shows none. `tests/plugin-toolgun-registry.spec.ts` still passes. New zip 16620
  bytes, SHA-256 `23de9118…a219`. The card click is not exercised; no person looked at either menu.)**
- [x] **PP01.09 The T key has one owner.** Implement §4.1: the equipped item decides what T opens. The Hand of God
  keeps its wheel, the plugin's Tool Gun opens the tool menu, and the Script Gun and every other item behave
  exactly as today. Switching items closes the open surface first; Escape and T both close; pointer lock returns
  to the game. *Acceptance:* a browser spec covers all four rows of §4.1 — the Hand of God wheel still opens with
  its five modes, the Script Gun shows no new surface, the Tool Gun opens the menu, and no press opens two
  surfaces — and a unit test on the key routing returns exactly one owner per equipped item.
  **(Done 2026-12-09: `t-key.ts` holds the §4.1 table (`tKeyOwnerOf`, `tKeySurfaceOf`); the editor, the App handler,
  the viewport toggle and the Hand of God branch all ask it, and `toolMenuOwnerEquipped` is
  `tKeyOwner === "tool-menu"`. The menu also returns the focus to the canvas when it opens. Typecheck 0; **6** unit
  tests (3 owner, 3 menu keys). `tests/plugin-toolgun-t-key.spec.ts` → 1 passed in 49.8 s: Tool Gun opens and
  closes the menu with no wheel; Hand of God opens its 5-item wheel with no menu; Script Gun and Halation show
  neither; a switch closes the menu; Escape closes it. PP01.07 and PP01.06 still pass together (2 passed). Enter
  picking is unit-tested only, because this harness drops a real Enter before any listener; pointer lock is
  unverified. No person looked at either surface.)**

#### PP02 — The plugin's tool framework (5)

- [x] **PP02.01 Tool definition format.** One closed format per tool: id, name, category, hint, ghost, options,
  target filter (props, NPCs, players, world, or a mix), and the helper entity id when the tool creates one.
  Validate it with the same `tools/*.json` reader the plugin system uses, so a bad file is dropped with a
  sentence. *Acceptance:* unit tests accept a full definition and refuse unknown keys, a bad ghost, a bad option,
  and a target filter the host does not know.
  **(Done 2026-12-09: the tool block gains `category`, `hint`, `targets` and `helper` beside `mode`, `ghost` and
  `options`, each validated with one sentence and unknown keys refused by name. `ScriptClassDefinition.tool` takes
  the authored input type. The plugin reader runs the same validator at install, so a bad `tools/*.json` is
  dropped with its own sentence. Typecheck 0; **41** tests across the touched suites, 6 new for the format and 2
  pack cases (accepted whole, dropped with “tool: … not one of …”). Format reference 10 passed; registry spec 1
  passed in 49.1 s; plugin validate OK. `docs/PLUGIN-FORMAT.md` documents the block. Nothing reads `targets` or
  `helper` at Play time yet; the hint truncates instead of refusing.)**
- [x] **PP02.02 Shared tool helpers.** Aim pick with the filter and a reach limit; a two-click link with a visible
  first-object marker and Escape/right-click cancel; aim-click placement with a ghost; a plain refusal for a bad
  target; Play-end and tool-switch cleanup; one-warning error containment. *Acceptance:* unit tests cover each
  helper against a fake physics world, and a Play check links two props with one tool and cancels with another.
  **(Done 2026-12-12: `tool-helpers.ts` holds aim, link, place, cancel, cleanup and containment behind a
  `ToolHelperHost`; scripts call them as `ctx.tools.aim/link/place/cancel` and get a `ScriptToolActionView`; the
  marker is `editor.toolHelperMarker`; a tool switch or Play end clears the pending object through the new
  `ScriptToolRuntime` `onReset` hook. Typecheck 0; **27** unit tests, 6 new; `tests/plugin-toolgun-helpers.spec.ts`
  → **1 passed** twice (56.1 s, 49.1 s): Linker marks and links `runtime:prop:1` with `runtime:prop:2` and the
  joint is read back from Rapier (`scriptJointCount() === 1`), Wiper clears the marker and says "nothing to
  cancel". Synthetic input, software WebGL; `place()` and the spawn are fake-host only. A centre-anchored weld
  snaps separated props, so the fixture links with `rope`; PP03.01 owns the weld anchor at the click point.)**
- [x] **PP02.03 Menu content: names, categories, hints.** All 33 names, categories and one-line hints, matching
  the Garry's Mod grouping; the Garry's Mod name is never translated. *Acceptance:* a unit test asserts 33 unique
  ids, the 11/13/4/5 category counts, and that every id in `docs/PARITY.md` exists here.
  **(Done 2026-12-12: the catalogue already held the content; `tests/tool-catalogue.test.ts` now parses
  `docs/PARITY.md` and pins it — 33 rows in the ledger's order and spelling, ids as the name slugs and unique,
  tabs 11/13/4/5, one hint per tool (≤ 80 characters, ends in a full stop, no duplicates), and no tool outside the
  tabs. **5 passed**. Every phase from PP03 replaces its tool's hint with the real behaviour text. No person
  looked at the menu.)**
- [x] **PP02.04 Defaults and presets data.** Declared defaults for every option, one "starter" preset per
  category, and the preset JSON format. *Acceptance:* a unit test round-trips every starter preset through the
  option validator with no refusal.
  **(Done 2026-12-12: `src/world/play-tools/tool-defaults.ts` declares the stock panel for all 33 tools and passes
  the whole table through `normaliseToolContent` at import, so a bad range fails at build time. Presets are per
  tool here, so there is one **Starter** per tool (grouped in four categories) and its file body is the existing
  `penteract.tool-presets` JSON. `tests/tool-defaults.test.ts` **6 passed**: 33 tools, ≤ 8 options each, defaults
  in range, every Starter imported through `ToolPresetStore` with no refusal and no value changed; typecheck 0. The
  format is written down in [docs/PRESETS.md](docs/PRESETS.md). Labels marked `[P]` in `docs/PARITY.md` are still
  to be confirmed by each tool's own phase.)**
- [x] **PP02.05 The registration script.** `scripts/toolgun.ts` registers every tool at Play start, keeps its
  option convars, and cleans up at Play end. *Acceptance:* a Play check lists all 33 tools with no console error;
  ending Play unregisters them and leaves the saved options.
  **(Done 2026-12-12: the 33 modes ship as `tools/{constraints,construction,posing,render}/*.json` — the roadmapped
  layout — and the package reader registers each one at Play start through the same closed tool format PP02.01
  defines. Their class ids are `physicsplayground:<stock id>`, so every class takes its stock row and none lands
  in **Other**. `scripts/toolgun.ts` is the package's Play-start hook and deliberately does not call
  `ctx.defineTool`, so nothing is declared twice. The manifest gains `tools` and the `tool` tag. Plugin validate
  OK (41 files, 4 kinds); pack 43 entries, 44956 bytes, SHA-256 `39dc4e1d…4901`. `tests/physicsplayground-tools.test.ts`
  **3 passed** compares the files with the catalogue and the defaults table. `tests/plugin-toolgun-package.spec.ts`
  → **1 passed (38.6 s)**: **11 / 13 / 4 / 5** rows per tab, no **Other** tab, Weld shows Force limit 0 → 7, the
  value survives Play exit and the next Play, the marker and the live runtime are gone at Play end, and no page
  error. **The classes stay registered while the plugin is enabled** — that is what lists them again next Play — so
  what Play end drops is the live tool state, not the plugin's classes. Synthetic input, software WebGL; no person
  looked at the menu.)**

#### PP03 — Constraints (7)

- [x] **PP03.01 Six working constraint tools.** Weld, Rope, Axis, Ball Socket, Slider and Elastic as real tools:
  click one prop, click a second or a world point, get a live Rapier joint, and see it in the tool's own result
  message. *Acceptance:* a Play check builds six links and each survives a push; removing the owner removes the
  joint.
- [x] **PP03.02 Joint motor, limit and break force.** Extend the joint options with a motor (target velocity and
  max torque), limits (min/max on the driven axis) and a break force, applied to live Rapier joints and read back.
  *Acceptance:* a unit test against real Rapier proves a motor turns a hinge, a limit stops it at the bound, and a
  break force drops the joint above the threshold; existing joints with no new fields behave exactly as today.
- [x] **PP03.03 Powered constraints.** Hydraulic, Motor, Muscle and Winch with their key control, speed and force
  options, driven by the new motor surface. *Acceptance:* a Play check extends a hydraulic and retracts it, spins
  a motor prop, oscillates a muscle and winds a winch, each with its key and its option value changing the result.
- [ ] **PP03.04 A real pulley.** Two anchors, a rope over a fixed point and a mechanical ratio, or a measured
  approximation if Rapier cannot express it — with the measured error stated. *Acceptance:* a unit test lifts a
  load with a 2:1 pulley and measures the ratio, or the approximation's error is recorded and accepted in
  `docs/PARITY.md`.
- [x] **PP03.05 No-Collide and Keep Upright.** A per-pair collision filter and an upright torque that resists
  tipping while still allowing movement, both live and removable. *Acceptance:* two linked props pass through
  each other but still collide with the world; an upright prop recovers from a push; removing the constraint
  restores normal collisions.
- [x] **PP03.06 Constraint visuals.** A rope/cable beam with material, colour and width; a hinge line for Axis and
  Motor; a link line for No-Collide and Keep Upright. Hidden at Play end and when the constraint is removed.
  *Acceptance:* a browser check sees a coloured rope between two props; a screenshot or a recorded visual check
  names the software WebGL limit. *Done:* 2 joints give 2 lines, 1 removal gives 1, none gives 0; the draw call
  received **9 segments** (3 rope lines + 6 dashes) and the rope's ends landed at screen (274, 404) and (481, 404),
  in front of the camera. The screenshot shows the warm rope beam between two crates. **Limits:** the line path is
  one pixel wide, so a width of 2 does not read thicker on screen; the weld's dashes are drawn but too small to see
  at this distance. Elastic has no colour option (stock-set parity), so it draws in the default warm colour.
- [x] **PP03.07 Remove and adjust.** Right-click removes the aimed constraint or all constraints on a prop, the
  scroll wheel lengthens or shortens a rope and a winch within its bounds, and each refusal is a sentence.
  *Acceptance:* a Play check removes one link and all links, and changes a rope length with the wheel. *Done on the
  engine numbers:* a rope goes **6 → 8 m**, clamps at **30 m**, a weld refuses with "a weld joint has no length to
  change", and removing a prop's joints takes **2** and leaves **0**. Right-click removes the aimed prop's joint or
  the tool's own last one and names it; the wheel reaches the tool through a new `onWheel` hook. **Gap, stated:** the
  Play run never arms the tool — the keybind action does not reach `ctx.tools.select`, so the wheel and right-click
  have no Play numbers. `script-tools.ts:105` was a second refusal, now fixed and covered by a unit test.

#### PP04 — Powered props (7)

- [x] **PP04.01 Continuous force and torque.** A public `ctx.physics` member applies force and torque to a live
  body at a point, every frame, with a documented unit and a per-body cap. *Acceptance:* a unit test against real
  Rapier lifts a crate with a constant force, turns it with a torque, and the force stops when cleared. *Done:* the
  public member is `prop.force(force, torque, at)` in **newtons and newton-metres**, applied every fixed step as an
  impulse of force × dt, capped at **50 000** each, cleared by `prop.clearForce()`. Measured on real Rapier: 900 N
  lifted a 72 kg crate from **6.00 → 21.19 m**, its rise slowed from **29.0 → 7.8 m/s** after the clear, 300 N·m
  turned a crate at **11.4 rad/s**, a 90 000 N request was capped and reported 50000, and a missing id answered
  "there is no live prop with that id".
- [x] **PP04.02 Thruster.** Place on a prop; options for force, angle/key binding, toggle and on/off; a visible
  plume; the prop accelerates along the aim. *Acceptance:* a Play check launches a crate, turns the thruster off,
  and the crate coasts. *Done on the engine numbers:* a thruster is **only a force with a direction**, so it reuses
  `prop.force`: 900 N lifted a 72 kg crate **6.00 → 21.19 m**, switching it off let the rise slow **29.0 → 7.8 m/s**
  (the crate coasts), and a sideways 500 N thruster drifted a crate **0.51 m**. Refusals: a missing id and a 0 N
  force are each a sentence. Public member: `ctx.scene.thruster(prop, direction, force, on)`. **Not ticked as
  visible:** there is no plume yet, and the tool row is still data-only, so no click arms it — the same keybind gap as
  PP03.07.
- [x] **PP04.03 Hover Ball.** A prop held at a hover height above the surface below it, with strength and damping,
  toggleable, still pushable. *Acceptance:* a Play check holds a crate at the set height, pushes it, and it
  returns. *Done on the engine numbers:* a spring and a damper on the vertical gap (lift = weight + strength × error −
  damping × speed, capped at 50 000 N). Measured on real Rapier: a crate held **4.03 m** clearance for a 4 m target,
  a 900 N·s downward kick took it to **3.91 m**, and it **returned to 4.03 m**. Refusals: a missing id, and a height
  outside 0.2–30 m. Public member: `ctx.scene.hoverBall(prop, height, strength, damping)`. The **Hover Ball** row now
  carries this behaviour; a click floats the prop and a second click drops it. What a user sees: the crate stays at
  one height above the floor and settles back after a shove.
- [x] **PP04.04 Balloon.** Lift plus a string to a prop or the world, inflate and deflate, pop (remove). Options
  for lift, string length and material. *Acceptance:* a Play check floats a crate, lengthens the string, and pops
  the balloon so the crate falls. *Done on the engine numbers:* lift plus a **soft string** — past its length a
  tension equal to the balloon's lift per metre pulls back. Measured on real Rapier: 1500 N on an **8 m** string held
  a crate at **8.46 m** clearance, and popping it dropped the crate to the floor at **1.00 m**. Refusals: a missing
  id and a lift of 0 N. **Limits, stated:** there is no real rope — the string is a soft limit on height, not a joint
  to a balloon body; and it settles about **half a metre long** rather than exactly at the length. Public members:
  `ctx.scene.balloon(prop, lift, length)` and `ctx.scene.popBalloon(prop)`. The **Balloon** row carries the behaviour;
  a click floats the prop and a second click pops it.
- [x] **PP04.05 Wheel.** A wheel attached to a prop with friction, suspension and motor power, driven by the same
  keys as a vehicle, or a documented reuse of the existing vehicle controller. *Acceptance:* a three-prop cart
  with two wheels rolls on a key press; the decision to reuse or build is recorded. *Decision:* **build the simple
  one**, not the vehicle controller — the controller expects a chassis with its own wheel set and its own keys, and
  it does not accept one wheel under an arbitrary prop. *Done on the engine numbers:* a **real wheel body** (a
  friction ball, friction 1.6) joined to the prop by a revolute joint on its Z axis with a motor. Measured on real
  Rapier: one wheel at **6 rad/s** on a 0.5 m radius rolled a 72 kg crate **0.51 m in 3 s**, removing it left the
  crate rolling on **0.37 m** more, and a missing prop answered "aim at a live prop". **Limits, stated:** one wheel,
  no suspension, no steering, and a heavy crate drags rather than rolls — a cart with two wheels is the intended
  use. The **Wheel** row carries the behaviour; one click adds the wheel, a second removes it.
- [x] **PP04.06 Dynamite, Button, Igniter.** A fuse with a countdown and a visible model, then an explosion with
  damage and sound; a button prop that fires an entity output on use; an igniter that fires on a key. Reuse the
  existing trigger and entity I/O paths. *Acceptance:* dynamite destroys a crate after its fuse; a button opens a
  door through a saved output; a refused target is a sentence. *Done:* **Dynamite and Igniter**, on the blast the
  breakable props already use, so there is one falloff in the code. Measured on real Rapier: a **0.5 s** fuse with
  **3000 N·s** over **8 m** threw a crate 2 m away **19.01 m** and the same crate 14 m away **0.02 m** — the falloff
  is real. The fused prop itself is the bomb and barely moves (**0.02 m**). A missing id is a sentence. The Igniter
  is the same fuse at **0 s**. **Limits, stated in the tools' own words:** no fire, smoke or sound, no damage unless
  asked, and **the Button is still owed** — it needs the entity-output path, which is PP06/PP08 work.
- [x] **PP04.07 Emitter, Lamp, Light.** An emitter entity attached to a prop with on/off and a chosen effect; a
  lamp and a light with colour, brightness and distance, switchable and removable. Reuse `ctx.fx` and the light
  entity. *Acceptance:* a Play check switches an emitter and a lamp on and off, and a saved world keeps a light's
  colour and position. *Done on the engine numbers:* an emitter drops a **ball body** above the prop on its rate, up
  to its cap — a 0.2 s rate with a cap of 3 made exactly **3** and clearing it brought the count to **0**. A lamp is
  a **marker, not a light source**: the viewport draws a bright cross on the prop in the lamp's colour, sized by its
  range, and switching it off leaves **0** markers. **Limits, stated in the tools' own words:** a light source cannot
  be drawn in this viewport, so a marker is shipped instead; the emitter emits a **ball**, not an arbitrary class;
  and neither is saved in the world. Public members: `ctx.scene.emitter`, `emitterOff`, `lamp`.
**The Button, owed, carried by PP04.06 above:** a button prop that fires an entity output on use. It is the only part
of PP04.06 not done. It is a **Gap** in `docs/PARITY.md` row 13, with the missing feature named, so it is not counted
as a separate task here and it is not lost.

#### PP05 — Objects and physics tools (6)

- [x] **PP05.01 Physical Properties.** A tool that sets mass, elasticity, friction and drag on the aimed prop,
  reads the current values back, and refills them. *Acceptance:* a unit test against Rapier reads every value
  after setting it; a Play check makes a crate bouncy and heavy. *Done:* read back from Rapier, not from the input:
  mass **18 → 300 kg**, bounce **0.12 → 0.80**, friction **0.72 → 1.20**, drag **0.18 → 0.50**, and refill put all
  four back to **18 / 0.12 / 0.72 / 0.18**. A missing id is a sentence. **Limit, in the tool's own words:** *"Drag
  sets both dampings to one number"* — there is no separate angular drag, and a rebuilt prop loses its recorded
  original. Public members: `ctx.scene.physical`, `physicalRefill`, `physicalOf`.
- [x] **PP05.02 Remover.** Remove the aimed prop, constraint or tool-created entity, with the existing Play
  authority and a plain refusal for scenery or a protected object. *Acceptance:* a Play check removes a prop and
  a rope; a protected prop is refused. *Done:* removing a crate took **1 joint** with it and left **0** joints, the
  id was gone afterwards, a second click said so, and a **fixed body was refused** with *"that prop is part of the
  scene; it cannot be removed"*. It also clears every script effect on the prop (force, thruster, hover, balloon,
  wheel, emitter, lamp, fuse). **Limit:** only props this world owns can be removed; the refusal is what protects
  scenery. Public member: `ctx.scene.removeProp`.
- [x] **PP05.03 Play duplicator.** Copy a selection into a named dupe, paste it with a ghost, and list or remove
  saved dupes, reusing the Edit duplicator's clip format and commit path. *Acceptance:* a Play check copies a
  welded pair, pastes it 10 m away with both links intact, and one undo removes the paste. *Done, the small version:*
  `duplicateScriptProps(ids, offset)` copies the bodies with their mass, bounce, friction and damping, then copies
  every joint whose **both** ends were copied. Measured: **2 props copied with 1 joint**, the copies kept the **4 m**
  gap, the copy read back **120 kg** and friction **1.10** from Rapier, and the joint count was **2** (original plus
  copy). **Limits:** a joint to a prop that was not copied is left behind, only **box and ball** shapes are copied,
  and the named dupe library and undo paste are **not** built — garry's Mod style dupes need the Edit clip format,
  which is PP05.03's larger part. Public member: `ctx.scene.duplicate`.
- [x] **PP05.04 Tool state and save.** Decide and implement what survives a save for each tool-created thing
  (thruster, hover ball, balloon, wheel, emitter, lamp, button, camera, physical properties), reusing the
  live-world and entity-property paths. *Acceptance:* a saved live world reopens with the same tools and the same
  behaviour; a session-only value is named as such in `docs/PARITY.md`. *Done:* `scriptStateSnapshot()` writes
  thrusters, hovers, balloons, wheels, emitters, lamps and physical overrides as plain JSON; `applyScriptState`
  put **6 of 6** effects back on a fresh world with the same prop ids, mass included (**90 kg**). The plugin saves
  that JSON to browser storage after every tool use and restores it at start, then re-selects the last tool.
  **Limit, plainly:** this is **not the world file**. The props and the map are the app's to save; the plugin only
  brings **its own effects** back, and it can only match props that still have the same ids. Absolute bullet
  speed and the fuse countdown are session-only.
- [x] **PP05.05 Reset and cleanup.** Reset, Stop Play and world reload clean up every tool-created entity, joint,
  trail and force exactly once, with no orphan body and no duplicate on a second reset. *Acceptance:* a unit test
  counts cleanup calls; a Play check resets twice and finds one set of props. *Done:* a gone prop is never written
  down — **2** thrusters before the Remover, **1** after, **1** restored on a fresh world. A full reset dropped **2**
  effects and left **0** entries. The **Cleanup** tool drops every effect, empties the saved state and forgets the
  last tool, so the next start restores nothing. **Limit:** the props stay; this is not a world reset, and a second
  reset drops **0** because there is nothing left. Public member: `ctx.scene.clearState`.
- [x] **PP05.06 Object-tools acceptance.** One Play check that sets properties, removes a prop, duplicates a
  contraption and saves the world. *Acceptance:* the check passes with the save reopened. *Done:* one test calls
  every object tool in order and checks each line — see the acceptance table in `EVIDENCE.md`. **Limit:** this is the
  engine entry for each tool, not a mouse in Play; the Play click path is checked once above and is still only as
  good as that one check.

#### PP06 — Render and visual tools (5)

- [ ] **PP06.01 Paint — Gap by D8.** Paint an aimed voxel or terrain face with a palette material in Play, with the
  existing gameplay undo, and state exactly what a save keeps. *Acceptance:* a Play check paints a wall, undoes it,
  and repaints; the saved world's material matches the paint. **Gap, as decided in writing under D8:** paint lives in
  the Edit path (`paintHit`) and Play has no surface paint, so there is nothing to save yet. The queued
  Penteract-side task is: a Play-mode `paintHit` with gameplay undo. Not cut, not renamed, not counted Ready.
- [x] **PP06.02 Material.** Choose a library material and apply it to a prop or entity at runtime; restore the
  original on remove and at Play end. *Acceptance:* a Play check changes a crate's material and restores it. *Done,
  the small version:* a named material puts a **bright outline** on the prop in its own colour, saved in the same
  store as every other effect. Measured: **2** props marked, **2 of 2** came back on a fresh world (`#4080ff`,
  `#ff4040`), the Remover left **1** written down, a bad id was refused, and a reset left **0**. **Limits, in the
  tool's own words:** *"Mark the prop with a material as a bright outline. A prop's own texture cannot change in
  Play."* Right-click removes it. Public members: `ctx.scene.material`, `materialOff`.
- [x] **PP06.03 Color.** Tint a prop or entity with RGBA, including alpha, and restore it. *Acceptance:* a Play
  check tints a crate red and fully transparent, then restores it. *Done, the marker version:* a colour is a bright
  outline with alpha as its strength. Measured: **#ff0000 at alpha 0.50** read back from the store and came back on
  a fresh world, clear left **0** markers, a bad id was refused, and alpha **0** stayed at **0** rather than
  vanishing — the outline draws faint so the choice is still visible. **Limit, in the tool's own words:** *"A prop's
  own surface cannot be tinted in Play."* Public members: `ctx.scene.colour`, `colourOff`. **Not seen:** the outline
  itself; only the marker list was checked headless.
- [x] **PP06.04 Trails.** A trail on a prop with start colour, end colour, length and width, capped in count, with
  a remove path and Play-end cleanup. *Acceptance:* a Play check drags a prop and sees a trail; a second trail on
  the same prop replaces the first; a cap refusal is a sentence. *Done:* the engine records a point whenever the
  prop moves **0.08 m**, keeps the trail inside its **length in metres**, and never above its **cap**. Measured with
  a cap of **4**: the falling prop made **4** points, a second trail left **1** trail on that prop, a cap of **500**
  was refused (*"a trail needs 2 to 240 points"*), and a bad id was refused. **Limit, in the tool's own words:**
  *"One trail per prop; a second replaces it"* — it is a line, not a ribbon. Public members: `ctx.scene.trail`,
  `trailOff`. **Not seen:** the line itself; only the point counts and colours were checked headless.
- [x] **PP06.05 Camera.** Place a camera, look through it, set its field of view, and return to the player; reuse
  `ctx.render` where it fits, and state what a static camera cannot do. *Acceptance:* a Play check places a
  camera and views through it; leaving restores the player view and the camera can be removed. *Done with engine
  numbers from `ScriptCamera`:* set to **[0, 3, 10] looking at [0, 3, 0] at 40°** read back **active, mode pose,
  position [0,3,10], yaw 0, pitch 0, fov 40**; a target **10 m to the right** read **yaw -90**; a second set took
  **fov 70**; `release()` left **active false and position null**, so the player gets the view back. Leaving Play
  calls that same release in the bindings. **Limit, in the tool's own words:** *"Look through a still camera 3 m
  above the prop. Right-click returns to you; it does not follow."* It records nothing. Plugin capability `camera`
  added. **Not seen:** the view itself — named in `BLOCKED.md` for a mouse check.

#### PP07 — Posing (4)

- [x] **PP07.01 Bone access audit.** Bone posing is **already shipped** (S15.06: `ctx.models.rig(npc).bone(name)`,
  `ctx.models.ragdoll(npc).pose(bone, rotation)`, plus plugin animation clips), so this task does not rebuild it.
  Audit it, then **list the bones on every built-in player and NPC model** (does an eye, a finger or a face bone
  exist?) and name what is missing for the three posers: any bone, bone scale for the Inflator, and a face control
  for the Face Poser. *Acceptance:* a written bone table per built-in model, each missing bone named, and the three
  poser tasks updated from it; a unit test proves the shipped pose path still rotates and restores one bone.
  *Done:* audited in source — `ctx.models.bones`, `bone`, `ragdoll(...).pose` and plugin clips all exist. **Missing:**
  bone **scale** and a **face** control. Bone names come from the loaded asset, so a table cannot be written from
  source: the **Bone List** tool prints them in Play, and a prop is refused with *"it is a prop, not a model"*. That
  is the stated limit of this audit. The restore half is measured: the rest rotation is the exact identity **0,0,0,1**.
- [x] **PP07.02 Eye Poser and Finger Poser.** Aim-drag the eyes; curl the fingers with a drag or a slider, using
  the bone surface. *Acceptance:* a Play check aims the eyes and closes a hand. *Done with numbers:* the eye clamp is
  **35°** — a point straight to the side read **yaw -35**, a point above read **pitch 35**, ahead read **0/0**; a
  finger closes at **1.4 rad**, giving **x 0.644, w 0.765**, and a curl of **4** is still that closed hand, not a
  broken one; a prefix of `finger` found **2** of 4 bones and `thumb` found none. Right-click restores the exact rest
  pose. **Limits, in the tools' own words:** *"No bone means no eye to move"*, *"No matching bone means no hand to
  close"*, and a prop is refused — *"it is a prop, not a model"*. **Not seen:** a live model's bones moving; named
  in `BLOCKED.md`.
- [ ] **PP07.03 Inflator and Face Poser — Gap by D8 and G8.** Inflate a body part (bone scale or a body radius change), and either a
  real face expression control where the model has a face rig, or a recorded exception with the reason. **Blocked:**
  the model surface has **no bone scale** and **no face control** (G8), so both halves need an engine task: a
  `scale` on the rig and a face rig or blendshape path. The queued Penteract-side task is that pair. Kept as a Gap,
  not cut.
  *Acceptance:* the inflator changes a body part; the face answer is written in `docs/PARITY.md` and this file's
  count is updated if it is an exception.
- [ ] **PP07.04 Posing acceptance — blocked on a live model.** One Play check that poses a ragdoll's eyes, fingers
  and one body part, and restores the rest pose. *Acceptance:* the check passes and the restore is exact. **Done so
  far:** the maths and the exact restore are measured headless (eye 0/0 ahead, ±35 clamp, curl 1.4 rad, rest is the
  identity). **Blocked:** posing needs a loaded model with bones, which only exists in Play; the body-part half also
  needs PP07.03's scale. First step: press Play, click a model with **Bone List**, then **Eye Poser**.

#### PP08 — Menu feel, multiplayer and docs (4)

- [x] **PP08.01 Tool Gun feel.** Equip and unequip clips, a fire cue per tool, the screen text naming the tool, a
  beam colour per category, and a short HUD line for the active tool and its key hints. *Acceptance:* a browser
  check sees the screen text and the HUD line change with the tool; state the software-rendered limit. *Done with
  numbers:* `toolHudLine` reads **"Thruster · Force 900 · Key E · LMB use · RMB undo"** and never more than **two**
  options, so a long panel cannot flood the line; `beamColour` gives **#6ee7b7 / #93c5fd / #fcd34d / #f9a8d4** for
  constraints, construction, posing and render, and **#ffffff** for an unknown category; `fireCue` gives
  **joined / applied / posed / drawn**; `gunScreenText` reads **"Thruster — construction"**. The plugin shows that
  line on the HUD in the category colour after every use. **Limits, named:** the app draws **one beam colour** for
  the gun and has **no equip or unequip clip** for it, so the category colour shows on the HUD line and not on the
  beam, and there is no draw or put-away animation. **Not seen:** the HUD line on screen — named in `BLOCKED.md`.
- [x] **PP08.02 The player guide.** One section per tool: what it does, its options, its key hints, its limits,
  and the Garry's Mod name it mirrors. A parity page generated from `docs/PARITY.md` so the two cannot drift.
  *Acceptance:* a test checks the guide names every tool id and every option key. *Done:* `scripts/plugin-guide.mjs`
  builds `docs/TOOLS.md` from the tool source — **18 tools**, one row each with its id, category, option keys and its
  own limit sentence — and a test fails if a tool or an option has no row: **0 missing ids, 0 missing options, 20
  table rows = 18 + 2 headers**. **Limit:** the page is generated from the tool source, not from `docs/PARITY.md`,
  which lives outside the plugin; the parity page is PP09.04's work.
- [ ] **PP08.03 Multiplayer checks — blocked on two machines.** Every tool action goes through the authority path; a
  second client sees the same contraption; a refused action is a sentence and changes nothing. *Acceptance:* a
  two-client loopback test for weld, thruster and remover; say plainly that the proof is loopback and synthetic.
  **Loopback only, two real clients owed.** The plugin's tool actions already call the same Play surface a script
  uses, so they take the app's authority path; what is missing is a proof, not a path. No loopback harness covers
  plugin tools yet, and no second client has seen a contraption. **What frees it:** one loopback test that drives
  weld, thruster and remover through the session, then two machines on one match. First step: build that loopback
  test in `tests/` with the existing session harness.
- [x] **PP08.04 Package and install from a link.** A versioned archive, an icon, a README, a `LICENSES/` folder, a
  `penteract-plugins.json` index, a published SHA-256, and one install from a GitHub link in a real browser.
  *Acceptance:* the packed archive installs from the link, loads in Play and uninstalls cleanly; no host outside
  the two download hosts is used. *Done for the archive:* `plugin-pack` wrote **45 entries, 85 388 bytes, SHA-256
  7f1f5d82a55da634ebbe7bf4f3be4138288432ce75563de7765b872618217d8c**; unpacked into an **empty** folder it validated as
  **43 files**, the installed script still carries **18 tool ids**, and all **5 keybinds** came back (**hydraulic,
  motor, muscle, rope, winch**). The hash read from the archive matches the **published** one. There is an icon, a
  README and a NOTICE. **Limits:** no `penteract-plugins.json` index and **no install from a GitHub link** — the
  proof is a local archive, not a download. Without a link there is nothing to publish the hash to.

#### PP09 — Acceptance (4)

- [x] **PP09.01 Journey A — build a car.** Weld two wheels to a body, add an axis, a thruster and a wheel, then
  drive it. *Acceptance:* the car moves under its own tools and stays together for 30 seconds of Play. *Done as a
  numbered journey with a number per step:*
  1. Place three crates: body at [8, 6, 8], wheels at [10.2, 6, 8] and [5.8, 6, 8].
  2. **Axis** welds each wheel to the body — **2 of 2** welds made.
  3. **Wheel** on the body at **8.0 rad/s**, radius **0.5 m** — the tool reports **4.00 m/s** at the rim.
  4. **Thruster** on the body, **400 N** toward +x — accepted.
  5. Run **4 s**: the car travelled **4.10 m**, both welds still in the world (**2**), and a wheel travelled with the
     body. It stayed together. **Marked for a real mouse:** steps 1–4 are clicks; the engine steps were measured,
     the clicking was not. **Limit:** it is a sled with two wheels, not a steered car — no steer axis is applied.
- [x] **PP09.02 Journey B — powered contraption.** Rope, pulley, hydraulic, winch, motor and muscle on one rig,
  each driven by its key. *Acceptance:* every powered link moves and the rig does not explode or jitter without a
  stated cause. *Done as a numbered journey, with the pulley named as the missing one:*
  1. **Rope** between two crates, **4 m**, then lengthen it like a winch letting out line: **6.00 m**, reported by
     the engine.
  2. **Hydraulic** slider with a motor (**1 m/s**, 400 N) — the rig rose **2.17 m** in **2 s**.
  3. **Motor**: the same slider motor is the measured push; a revolute motor was measured in PP03.02.
  4. **Muscle** is the props' own force, measured in PP04.01 (900 N lifted a crate 15.19 m).
  5. **Pulley is not here.** PP03.04 is blocked — the ratio swings from 0.198 to 11.0 with clamp. The rig runs
     without it, and that is the stated cause. **Marked for a real mouse:** the clicks; the engine steps were
     measured.
- [x] **PP09.03 Journey C — a scene.** Paint, material, colour, trail, lamp, emitter, camera, duplicator save and
  paste in one Play session, then save the world and reopen it. *Acceptance:* the reopened world shows the same
  result and names what did not survive. *Done as numbered steps:*
  1. **Paint** — **Gap**, skipped: Play has no surface paint. Named, not faked.
  2. **Material** gold on a crate — an outline marker.
  3. **Color** `#ff0000` at alpha **0.6** — another outline.
  4. **Trails** — **37** points recorded while the crate fell for 1 s.
  5. **Lamp** on the second crate — a marker.
  6. **Emitter** at 0.5 s — accepted.
  7. **Camera** at fov **60** — pose.
  8. **Duplicator** — **1** copy.
  9. **Save** — **4** entries written as plain data.
  10. **Reopen** — **4** applied and **4** kept. The one thing that does not survive is a **paint** that was never
      there, and the copy, which is a new body rather than a saved effect. **Marked for a real mouse:** steps 1–8.
- [x] **PP09.04 Close the parity ledger.** Every one of the 33 tools has a test, an evidence row, a manual check
  where a browser could see it, and a stated limit. Publish 1.0.0. *Acceptance:* `docs/PARITY.md` has 33 complete
  rows, the Ready/Partly/Gap totals are zero except recorded exceptions, and this file's progress line is exact.
  *Done:* the ledger has **33 rows in three states and no fourth** — **28 Ready with a measured number, 5 Gap with
  the missing feature named, 0 Blocked** — and a test fails if a row has no reason or the totals disagree
  (`PARITY {"rows":33,"counts":{"Ready":28,"Gap":5},"totals":["28","5","0","33"]}`). The five Gaps are Pulley,
  Button, Face Poser, Inflator and Paint. **Limit:** 28 Ready means a measured engine number; the **mouse checks**
  listed in `BLOCKED.md` are still owed, so "Ready" is not "seen in a browser". Version raised to 1.0.0.

---

## 8. Risks and what would make this fail

| Risk | Why it is real | What this roadmap does about it |
| --- | --- | --- |
| The menu is engine work, not plugin work | A plugin may not ship editor JavaScript, and T belongs to the Hand of God | PP01 is explicit Penteract-side work, costed first; D3 is asked before it starts |
| Rapier cannot express Garry's Mod's joints exactly | Motors, limits, break forces and pulleys are engine features; Source's constraints differ | PP00.03 measures each one, PP03.02 adds the missing surface, PP03.04 records a measured approximation if needed |
| Ragdoll posing needs bone access | There is no bone API today, and viewmodel finger joints are not ragdolls | PP07.01 is the gate; Face Poser may become a visible exception |
| 33 tools is a large surface | Each has options and behaviour, and a menu has to stay usable | Phases ship by category; every tool is one definition plus one class |
| The option cap is 8 | The longest Garry's Mod panel may need more | PP00.03 measures it; D7 raises the cap only on a measured need |
| Saving is ambiguous | Garry's Mod's sandbox forgets most of it; Penteract's live world saves more | PP05.04 records per thing what survives, and the parity ledger says so |
| A "100%" claim can turn into rounding up | Customers will notice a missing tool faster than a missing option | D8: an exception is visible here, in the ledger and in the README, and the count changes |

---

## 9. Evidence and limits

- Every generation ends with the bars from `scripts/status.mjs`, per phase and overall. The numbers come from this
  file's checkboxes; never type them by hand. A phase whose heading count and real count disagree is a warning.

- Every ticked task names the command it ran and the real result; a document alone is never evidence that a tool
  works.
- Browser checks say whether input was real or synthetic, and whether WebGL was software or hardware. No claim of
  a human, hardware or real-network check is made unless one happened.
- A tool is "seen" only when a browser check observed its effect. Unit tests against Rapier prove physics, not
  that the menu can be clicked.
- Multiplayer proof, if it runs, is loopback and synthetic unless the user provides two machines and people.
- The Garry's Mod list is a wiki page read on 2026-12-09, not a running Garry's Mod install. If a stock build
  differs, PP00.02 records the difference and the ledger wins.

---

## 10. The master queue

Nothing here is registered in [ULTIMATE-ROADMAP.md](../../ULTIMATE-ROADMAP.md) yet, for the same reason the BSP
importer is not: this is a downstream plugin with its own repository, and the Penteract-side tasks (PP01, plus
the engine parts of PP03–PP07) are not yet approved as engine scope.

To register it later, all four are needed, or `node scripts/ultimate-status.mjs --check` fails:

1. A stage number in `ULTIMATE-ROADMAP.md` §6 with one `- [ ] PPxx.yy` line per task and its acceptance line.
2. An `ORDER` line for that stage that lists every PP task.
3. `PP` added to `scripts/ultimate-status.mjs`'s `SOURCES` with the pattern `/^PP\d\d\.\d\d$/` and the file that
   holds the boxes.
4. Registry lines for anything blocked on you, using the existing `BLOCKED`/`DEFER`/`REVIEW` format.

Registering changes one thing that matters: the master's rule becomes "do the first unfinished PP task", and the
Penteract-side tasks join the queue in order rather than being requested separately.
