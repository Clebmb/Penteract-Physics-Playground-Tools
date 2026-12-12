# What is stuck, and what frees it

The plugin has 33 stock tools. **28 work with a measured number. 5 are engine gaps. 2 proofs are blocked.**
This page says why, for each one, and what the next step is.

## The five engine gaps

These tools keep their row in the menu and in [docs/PARITY.md](docs/PARITY.md) with the status **Gap**. None is cut,
renamed or counted as done.

| Tool | What is missing | Next step |
| --- | --- | --- |
| Pulley | No stable pulley ratio. The ratio swings from 0.198 at clamp 40 to 11.0 at clamp 200, so the value is stored and not applied. | An engine joint with a ratio, or a measured approximation that holds. |
| Button | No pressable prop kind that fires an entity output. | A pressable prop and its output path in the engine. |
| Face Poser | No face-flex or expression control on the model surface. | A face rig or blendshape path. |
| Inflator | No bone scale and no body resize. | A `scale` on the rig. |
| Paint | Play has no surface paint. `paintHit` is an Edit path. | A Play-mode `paintHit` with gameplay undo. |

## The two blocked proofs

**Posing acceptance (PP07.04).** Posing needs a loaded model with bones, and a model with bones only exists in Play.
The maths is measured headless: eye 0/0 ahead, the 35 degree clamp, a curl of 1.4 rad, and the exact rest pose as
the identity. The Play check is not done. First step: start Play, click a model with **Bone List**, then **Eye
Poser**. The body-part half also waits on the Inflator gap.

**Multiplayer checks (PP08.03).** Every tool action calls the same Play surface a script uses, so it takes the app's
authority path. What is missing is the proof: no loopback harness covers plugin tools, and no second client has seen
a contraption. First step: one loopback test that drives Weld, Thruster and Remover through the session, then two
machines on one match.

## Mouse checks still owed

Every browser run used synthetic input and software WebGL. These were measured at the engine, and no person has
looked at them:

- The tool menu, the option panel, the presets, the HUD line and the ghost (PP01, PP08.01).
- The Color and Material outlines and the Trails line (PP06.02 to PP06.04).
- The camera view (PP06.05).
- The three journeys: the car, the powered rig and the scene (PP09.01 to PP09.03).
- One real click per tool. A synthetic click is not a mouse.

The first step for each is the same: start Play on this machine, pick the tool in **T**, and use it once.
