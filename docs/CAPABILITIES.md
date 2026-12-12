# PP00.03 — measured primitives

Measured 2026-12-09 with `.plugins/PhysicsPlayground/scripts/measure-primitives.mjs`:

```
node .plugins/PhysicsPlayground/scripts/measure-primitives.mjs
```

The harness builds its own small Rapier world. It does **not** open the editor, a scene, a saved world, PlayCanvas or
a browser. Rapier **0.21.0** (`@dimforge/rapier3d-compat`), Node, software only.

## Results

| # | Question | Measured answer | Consequence |
| --- | --- | --- | --- |
| 1 | Can a revolute joint be motorised? | **Yes.** With `configureMotorModel(ForceBased)`, `setMotorMaxForce(1000)` and `configureMotorVelocity(2, 10)`, the body reached **2.00 rad/s** and turned steadily. The angle stamps wrap at ±π, which is why they read −2.32, −0.32, 1.68. | Motor, Muscle and Winch do not need new physics; they need the public API and tuning. A low max force is the failure mode (an earlier run without it reached only 0.85 rad/s). |
| 2 | Are revolute limits enforced? | **Yes, exactly.** A ±0.4 rad limit stopped a 4 rad/s motor at **0.400 rad**. | Axis, Motor and Ball Socket limits can be built on Rapier limits. |
| 3 | Are prismatic limits and motors available? | **Methods exist.** `setLimits`, `limitsMin`, `limitsMax`, `limitsEnabled`, `configureMotorVelocity`, `configureMotorPosition`, `setMotorMaxForce` are all present. A ±0.5 limit held a small body at −0.5 but let a larger body creep to **0.587** (a 0.087 m margin). | Slider and Hydraulic are wiring work. PP03.02 must measure and clamp the margin; do not promise an exact stop until it does. |
| 4 | Do spherical joints have limits? | **No.** `SphericalImpulseJoint` has no `setLimits`, no cone or swing/twist method. | Advanced Ball Socket limits need an emulation (a custom limit pass or a different joint). Record it in the tool's task. |
| 5 | Can a rope change length or be motorised? | **No.** `RopeImpulseJoint` has no `setLength`, no motor and no limit method. | Winch and Pulley cannot be a live rope joint alone. PP03.03/PP03.04 must re-create the rope at a new length or drive a prismatic joint; that choice is the task's first decision. |
| 6 | Is there a joint break force or torque? | **No.** No `setBreakForce`, no `setBreakTorque`, no `impulse()` getter. The only related method is `setMotorMaxForce`. | Weld, Rope, Axis and Slider **force limits must be emulated**: monitor the joint's strain (relative pose) and drop it past a threshold, or keep a force book. PP03.02 owns the design and must state its accuracy. |
| 7 | Continuous force and torque? | **Yes, and force persists between steps.** `addForce` once gave **4.93 m** after 1 s; adding it every step gave **101.19 m**. `resetForces` and `resetTorques` exist. | A thruster sets one persistent force and clears it when switched off. PP04.01 wires this; no per-tick force calls are needed. |
| 8 | Does restitution work? | **Yes.** A 0.9-restitution ball dropped from 2 m bounced to **1.64 m**. | Physical Properties can offer elasticity on a live collider; G7 is an API gap, not a physics gap. |
| 9 | Can two props be filtered per pair? | **Partly.** Collision groups are a 32-bit membership/filter mask. Two colliders with disjoint groups passed through each other (one rested at **0.30**, the other fell to **−42.21**). | No-Collide works with a group pair, but there are only 32 groups and a group is not a pair. PP03.05 must decide: per-pair groups with a cap, or solver groups. Record the cap. |
| 10 | Can a joint anchor to a point in the world? | **Yes.** A 1.2 m rope to a fixed body settled at exactly **1.20 m**. | Every constraint tool can offer "world point" without a second body. |
| 11 | Can a script pose a ragdoll's bones? | **Yes, already shipped** (S15.06): `ctx.models.rig(npc).bone(name)` and `ctx.models.ragdoll(npc).pose(bone, rotation)`, plus plugin animation clips (`src/world/scripting/models.ts:85`, `api.ts:2029`). | PP07.01 does not rebuild it; it lists the bones the built-in models actually have. Eye Poser, Finger Poser and Inflator move from Gap to Partly. |
| 12 | Can a script paint a surface in Play? | **No.** `paintHit` is an editor command (`src/editor/editor.ts:7162`); the Play path only forwards mouse paint in Edit mode (`src/renderer/viewport.ts:3422`). | Paint stays a Gap; PP06.01 needs a Play paint action with gameplay undo. |
| 13 | Is there a ribbon trail renderer? | **No.** The nearest code is the Hand of God's one pooled ribbon (`src/renderer/manipulation-effects.ts:9`), which is a UI effect, not a prop trail. | Trails stay a Gap; PP06.04 builds a capped trail pool. |
| 14 | Are 8 tool options enough? | **The cap is 8 options and 16 choices** (`src/world/scripting/script-tool-content.ts:15`–`:16`). The longest panel measured today is **Axis with 4 settings** (force limit, torque limit, hinge friction, no collide). | 8 is enough for the only verified panel. No cap change yet; PP03.01 re-checks the Rope and Wheel panels before D7 is revisited. |

## The gap is the API, not Rapier

Rows 1, 2, 3, 7 and 8 are all things Rapier already does. The plugin cannot reach them because `ctx.physics` exposes
impulses, velocity, mass, drag, friction, gravity and buoyancy, and no force, motor, joint limit, break force or
restitution (`docs/SCRIPTING-PHYSICS.md`). So the engine tasks are **wiring plus tests**, not new physics. That is
why §6 still calls these tools Gap: the measure is the public surface, not the library.

## Limits of this measurement

- Node and Rapier only. No editor scene, no `PrefabPhysics`, no PlayCanvas, no browser, no hardware, no frame time.
- One run per case, small bodies, default solver settings. The numbers are indicative, not tuned.
- The prismatic margin (row 3) and the break emulation (row 6) are **not** solved here; they are named for PP03.02.
- The 32-group limit is read from the mask width, not from a stress test of many pairs.
- Bone names, eye bones and finger bones on the built-in models are **not** listed yet; PP07.01 does that.
