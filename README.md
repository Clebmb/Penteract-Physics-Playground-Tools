# Penteract Physics Playground Tools

The stock Garry's Mod Tool Gun tools for [Penteract](https://github.com/Clebmb/Penteract), as modes of one Tool
Gun. Equip the gun in Play and press **T** for the tool menu: four tabs, all 33 stock tools by their Garry's Mod
names, each tool's options on the right, and named presets per tool. The 33 tools are modes, not 33 weapons and not
33 spawn rows. Penteract already has a physics gun, so this plugin does not add one.

Requires Penteract 0.1.0 or later. Plugin version 1.0.0, id `physicsplayground.tools`.

## What it does

- **T opens the menu.** With the Tool Gun in hand, T opens and closes the tool menu, and Escape closes it too. The
  menu has four tabs — Constraints 11, Construction 13, Posing 4, Render 5 — with no Other tab. The built-in Script
  Gun keeps its slot, its screen and its behaviour; the Hand of God keeps its own wheel.
- **Options are typed and saved.** Number, toggle, choice and text, with the declared defaults. A change applies
  live and survives a page reload, and **Reset options** puts the defaults back.
- **28 of the 33 tools work.** Each one below has an engine result that was measured, and the limit that comes with
  it. The other 5 are gaps, listed further down.

| Tool | Measured | Limit |
| --- | --- | --- |
| Weld | 2 of 2 welds hold in the car journey | No break force: the joint never breaks at its Force limit. |
| Rope | 4 m, then 6.00 m by the engine's report | A spring joint: no rope is drawn. |
| Axis | A revolute motor at 2.00 rad/s | No hinge friction or torque limit is applied. |
| Ball Socket | A spherical joint made and removed | No angle limits. |
| Elastic | A spring joint with stiffness and damping | No rope is drawn. |
| Hydraulic | The slider moved the rig 2.17 m in 2 s | A target speed, not a held one; a heavy pair turns slowly. |
| Motor | 300 N·m gave 11.4 rad/s | A target speed, not a held torque. |
| Muscle | 900 N lifted a 72 kg crate 15.19 m | Moves only while its key is held. |
| Slider | A prismatic motor; creeps 0.087 m past the bound | It does not stop exactly at its limit. |
| Winch | Rope length let out to 6.00 m on a key | No rope is drawn; the key only changes length. |
| Balloon | Held 8.46 m on an 8 m string; a pop drops it 1.00 m | The string is a soft limit, not a rope. |
| Duplicator | 2 props and 1 joint copied, 4 m kept | No named dupe library. |
| Dynamite | 0.5 s fuse, 19.01 m of push at 2 m, 0.02 m at 14 m | No fire, smoke or sound. |
| Emitter | A cap of 3 made exactly 3, reset to 0 | It emits a ball, not any class, and only in Play. |
| Hover Ball | Held 4.03 m of a 4 m target | It needs the ground under the prop. |
| Lamps | 1 marker on, 0 off | A marker, not a light source. |
| Light | A marker with a larger range | A marker, not a light source. |
| No-Collide | Fell through the crate beneath it, 0.30 vs −42.21 | Only the chosen pair is filtered. |
| Physical Properties | 18 to 300 kg, bounce 0.12 to 0.80, refill exact | Not saved in the world file; right-click refills the prop's own values. |
| Remover | Took 1 joint with the prop and left 0 | Scenery is refused. |
| Thruster | 900 N lifted a crate 6.00 to 21.19 m | The force stays until it is switched off. |
| Wheel | A 0.5 m wheel at 6 rad/s moved a crate 0.51 m | One wheel; it does not steer. |
| Eye Poser | Eye clamp 35 degrees; rest is the exact identity | No bone means no eye. |
| Finger Poser | A finger closes at 1.4 rad | No matching bone means no hand to close. |
| Camera | fov 40 then 70; release clears the view | A still camera: it does not follow, and it records nothing. |
| Color | Alpha 0.50 kept and restored | An outline; the prop's own surface cannot be tinted in Play. |
| Material | 2 marked, 2 of 2 back on a fresh world | An outline, not a retexture. |
| Trails | 4 points at a cap of 4 | A line, not a ribbon; one trail per prop. |

The numbers come from `docs/PARITY.md`, which has one row per tool with its task and its evidence. `docs/TOOLS.md` is
the player guide with every tool's options.

## Install

This repository holds the plugin source, not a release. There is no tag, no release and no download.

1. From the Penteract repository root, pack the plugin:

   ```
   npm.cmd run plugin:pack -- .plugins/PhysicsPlayground
   ```

   The archive lands in `.plugins/PhysicsPlayground/dist/`.

2. In Penteract open **Plugins → Discover → Add Plugin via Archive** and pick that zip.
3. Start Play, spawn the **Tool Gun** from **Spawn → Tools**, hold it and press **T**.

The plugin package is declarative content plus Play scripts. It runs no editor JavaScript.

## What is not done

Five tools are gaps. Each keeps its row in the menu and in `docs/PARITY.md` with its status **Gap**. None is cut,
renamed or counted as done.

| Tool | Why it is a gap |
| --- | --- |
| Pulley | The ratio swings from 0.198 at clamp 40 to 11.0 at clamp 200, so a ratio is stored but not applied. |
| Button | Play has no pressable prop kind that fires an entity output. |
| Face Poser | The model surface has no face-flex or expression control. |
| Inflator | The model surface has no bone scale or body resize. |
| Paint | Play has no surface paint; `paintHit` is an Edit path only. |

Two proofs are blocked:

- **Posing acceptance (PP07.04).** Posing needs a loaded model with bones, which only exists in Play. The maths and
  the exact rest pose are measured; the Play check is not.
- **Multiplayer checks (PP08.03).** The tools take the app's authority path, but no second client has seen a
  contraption. It needs two machines.

Every browser run used synthetic input and software WebGL. No person has clicked a tool with a real mouse yet, so
"measured" means a number from the engine, not a thing someone watched. The mouse checks owed are listed in
[BLOCKED.md](BLOCKED.md).

## Files

```
plugin.json              the manifest (id physicsplayground.tools, API 2)
tools/                   30 tool definitions in four categories
scripts/toolgun.ts       the Play-start hook and the tools that need a script
scripts/main.ts          the typed entry, checked by plugin:validate
keybinds/                five key actions: hydraulic, motor, muscle, rope, winch
weapons/, spawn/         the one Tool Gun and its one Spawn → Tools row
docs/PARITY.md           the 33-tool ledger: mechanism, status, task, evidence
docs/TOOLS.md            the player guide, one row per tool
docs/CAPABILITIES.md     measured Rapier and Penteract limits
docs/PRESETS.md          the preset JSON format
host/play-tools/         copies of the Penteract host files these tools run on
ROADMAP.md, EVIDENCE.md  the working ledger and its proof
BLOCKED.md               what is stuck, and what frees it
```

`host/play-tools/` is copied from the Penteract tree (`src/world/play-tools/`). Penteract stays the source of
truth, and these files are not built here; they are in the repository so the tool format, the menu model and the
helpers can be read in one place.

`ROADMAP.md` and `EVIDENCE.md` were kept by hand inside the Penteract working tree. Paths in them that start with
`.plugins/` or `../../docs/` refer to that tree, not to this repository.

## Planned features

The roadmap holds 57 tasks and **52 are done (91%)**. Five are open: two wait on you, and the rest are tools Play cannot yet carry.

- **Waits on you.** Posing acceptance needs a loaded model with bones in a Play session (PP07.04), and the multiplayer check needs a second machine with a second client (PP08.03).
- **Still gaps:** Pulley, Button, Face Poser, Inflator and Paint. Each keeps its row in the menu and in `docs/PARITY.md` with its status **Gap** and the engine feature it needs: a ratio it cannot apply, a pressable prop that fires an output, bone and face control, and surface paint outside Edit.
- **How they close.** Each gap has a Penteract-side task queued. The tool ships the day the engine surface exists; none is cut or renamed in the meantime.

## License

MIT. See [LICENSE](LICENSE).
