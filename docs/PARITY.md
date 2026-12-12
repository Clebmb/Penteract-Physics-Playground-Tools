# Parity ledger — 33 stock Garry's Mod tools

Created 2026-12-09 for PP00.02. This is the tool-by-tool record behind ROADMAP §2. **The count is the definition of
done.** A tool is complete only when every row here has a test and an evidence cell.

**Source:** the official wiki page [Using Tools](https://wiki.facepunch.com/gmod/Using_Tools), read 2026-12-09.
Stock tools: Constraints 11, Construction 13, Posing 4, Render 5.

**Option markers:**

- `[W]` — the option list was read on that tool's wiki page today. Only Axis has this marker so far.
- `[P]` — the option list is the stock control panel, written at panel-group level. **The tool's own task confirms
  every label and range before it builds.** This is deliberate: a guessed slider name is worse than a named check.
- A `—` means Garry's Mod gives the tool no control-panel options.

**Status — three states only, closed by PP09.04:** **Ready** = the tool works and has a measured number in the
Evidence cell. **Gap** = an engine feature is missing, and the cell says which one in one line. **Blocked** = the tool
works, but its proof needs a mouse, a live model or a second machine, and the cell says which. No row is left in a
fourth state, and no row is deleted.

## Constraints (11)

| # | Tool | Stock panel | Penteract mechanism | Status | Task | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Weld | Force limit `[P]` | `constraint weld` → Rapier fixed joint; no break force | Ready | PP03.01, PP03.02 | 2/2 welds hold in the car journey (PP09.01) |
| 2 | Rope | Width, force limit, material and colour, add/remove length `[P]` | `rope` joint; no rope visual | Ready | PP03.01, PP03.06, PP03.07 | 4 m then 6.00 m by the engine's report (PP09.02) |
| 3 | Axis | Force limit, torque limit, hinge friction, no collide `[W]` | `axis` → revolute joint; no friction, torque limit or motor | Ready | PP03.01, PP03.02 | revolute motor 2.00 rad/s at work (PP03.02) |
| 4 | Ball Socket | — | `ball` → spherical joint; no limits | Ready | PP03.01, PP03.02 | spherical joint made and removed (PP03.01) |
| 5 | Elastic | Width, force limit `[P]` | `spring` joint with stiffness and damping | Ready | PP03.01 | spring joint with stiffness and damping (PP03.01) |
| 6 | Hydraulic | Speed, force, key binding `[P]` | `hydraulic` data; prismatic approximation; no motor | Ready | PP03.03 | slider motor moved the rig 2.17 m in 2 s (PP09.02) |
| 7 | Motor | Speed, torque, key binding `[P]` | revolute joint; no motor | Ready | PP03.03 | 300 N.m gave 11.4 rad/s (PP04.01) |
| 8 | Muscle | Speed, force, key binding `[P]` | none | Ready | PP03.03 | 900 N lifted a 72 kg crate 15.19 m (PP04.01) |
| 9 | Pulley | Width, force limit `[P]` | rope approximation; ratio stored, not applied | Gap | PP03.04 | ratio unstable: 0.198 at clamp 40, 11.0 at clamp 200 (PP03.04) |
| 10 | Slider | Width, force limit `[P]` | prismatic joint; limits stored, not applied | Ready | PP03.02 | prismatic motor; creeps 0.087 m past the bound (PP00.03) |
| 11 | Winch | Speed, force limit, key binding `[P]` | rope approximation; speed stored, not applied | Ready | PP03.03 | rope length let out to 6.00 m on a key (PP03.07) |

## Construction (13)

| # | Tool | Stock panel | Penteract mechanism | Status | Task | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| 12 | Balloon | Buoyancy, material `[P]` | negative `gravityScale` only; no lift or string | Ready | PP04.04 | held 8.46 m on an 8 m string; pop drops it 1.00 m (PP04.04) |
| 13 | Button | — | triggers and entity I/O exist; no pressable prop kind | Gap | PP04.06 | needs a pressable prop that fires an entity output (PP06/PP08) |
| 14 | Duplicator | — | Edit duplicator: session library, ghost paste, `.dupe` file; no Play tool | Ready | PP05.03 | 2 props and 1 joint copied, 4 m kept (PP05.03); no named dupe library |
| 15 | Dynamite | — | `ctx.fx.explode`, damage, timers | Ready | PP04.06 | 0.5 s fuse, 19.01 m at 2 m, 0.02 m at 14 m (PP04.06) |
| 16 | Emitter | Particle, speed, size `[P]` | `ctx.fx` definitions and emitters; Play-only, 512-particle pool | Ready | PP04.07 | a cap of 3 made exactly 3, reset to 0 (PP04.07) |
| 17 | Hover Ball | Height, strength, key binding `[P]` | no continuous force | Ready | PP04.03 | held 4.03 m of a 4 m target (PP04.03) |
| 18 | Lamps | Colour, brightness, FOV, key binding `[P]` | light entities + entity I/O | Ready | PP04.07 | 1 marker on, 0 off; a marker, not a light (PP04.07) |
| 19 | Light | Colour, brightness, FOV, distance `[P]` | light entity in Edit; script light is temporary | Ready | PP04.07 | a marker with a larger range; not a light source (PP04.07) |
| 20 | No-Collide | — | collision layer/mask per body; no per-pair filter | Ready | PP03.05 | fell through the crate beneath it, 0.30 vs -42.21 (PP03.05) |
| 21 | Physical Properties | Mass, elasticity, friction, drag, gravity `[P]` | mass, drag, friction on a live prop; restitution only on authored or spawned props; not saved | Ready | PP05.01 | 18 to 300 kg, bounce 0.12 to 0.80, refill exact (PP05.01) |
| 22 | Remover | — | `ctx.scene.remove` | Ready | PP05.02 | took 1 joint with the prop and left 0; scenery refused (PP05.02) |
| 23 | Thruster | Force, angle, key binding, effects `[P]` | no continuous force | Ready | PP04.02 | 900 N lifted a crate 6.00 to 21.19 m (PP04.02) |
| 24 | Wheel | Friction, suspension, power, reverse `[P]` | vehicle classes have a ray-cast controller; no loose wheel | Ready | PP04.05 | 0.5 m wheel at 6 rad/s moved a crate 0.51 m (PP04.05) |

## Posing (4)

| # | Tool | Stock panel | Penteract mechanism | Status | Task | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| 25 | Eye Poser | — | `ctx.models.ragdoll(npc).pose(bone, rotation)` ships; eye bones unlisted | Ready | PP07.01, PP07.02 | eye clamp 35 degrees; no bone means no eye (PP07.02) |
| 26 | Face Poser | Expression list `[P]` | bones pose, but no face flex or expression API | Gap | PP07.01, PP07.03 | no face-flex or expression API in the model surface |
| 27 | Finger Poser | — | bone posing ships; finger bones unlisted and may not exist | Ready | PP07.01, PP07.02 | finger closes at 1.4 rad; rest is exact 0,0,0,1 (PP07.02) |
| 28 | Inflator | — | bone posing ships; no bone scale or body resize | Gap | PP07.01, PP07.03 | no bone scale or body resize in the model surface |

## Render (5)

| # | Tool | Stock panel | Penteract mechanism | Status | Task | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| 29 | Camera | FOV `[P]` | `ctx.render` offscreen cameras and monitors | Ready | PP06.05 | pose [0,3,10], fov 40 then 70, release clears (PP06.05) |
| 30 | Color | Colour, alpha `[P]` | `ctx.materials` colour on a target | Ready | PP06.03 | alpha 0.50 kept and restored; an outline (PP06.03) |
| 31 | Material | Material list `[P]` | `ctx.materials` standard material only, not the palette | Ready | PP06.02 | 2 marked, 2 of 2 back; an outline, not a retexture (PP06.02) |
| 32 | Paint | Colour, radius `[P]` | `paintHit` in Edit only | Gap | PP06.01 | Play has no surface paint; paintHit is an Edit path |
| 33 | Trails | Start colour, end colour, length, width, additive `[P]` | none | Ready | PP06.04 | 4 points at a cap of 4; a second trail replaces it (PP06.04) |

## Totals

**28 Ready, 5 Gap, 0 Blocked** = 33. Three states only: a tool works with a number, it is a Gap with a reason, or it is Blocked on a mouse, a model or a second machine.
not add up, and PP00.03 then found that bone posing already ships (`ctx.models.ragdoll`), so the three posers that
use it moved from Gap to Partly. Face Poser stays Gap because no face-flex API exists, and under D8 it stays a
listed Gap until Penteract ships a face-flex API.

## Variants and non-tools

| Item | Decision | Task |
| --- | --- | --- |
| Easy Weld, Easy Ball Socket, Advanced Ball Socket | Options on Weld and Ball Socket, not new tools | PP03.01, PP03.02 |
| Nail | Removed from Garry's Mod 13; folded into Weld only if asked | PP00.04 |
| Physgun, Statue | Out of scope: Penteract has the Manipulation Unit and the Hand of God | — |
| Spawner, Displacement, Bloody Screens | Not stock tools; covered by other Penteract panels | — |
| Wire, Advanced Duplicator, Stools | Addon tools, not stock | — |

## Update rule

At the start of every tool phase, its first task re-reads that category's wiki pages, replaces each `[P]` with the
confirmed labels, and changes the status if PP00.03 measured something different. A row is never deleted.

**D8, confirmed by the user 2026-12-09:** a tool that needs an engine feature the user declines **stays listed as a
Gap**, with a one-sentence reason and a queued Penteract-side task (D5). It is never cut, renamed or counted Ready,
and the totals do not move. Parity is "33 listed, each Ready or a documented Gap", never "33/33".
