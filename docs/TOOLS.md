# Physics Playground Tools — the player guide

One row per tool, in the menu's order. **Options** are the keys the tool's own file declares; the menu shows their
labels. The last column says what the tool does and the limit that comes with it, in plain words. A marker or an
outline is named as one, and a feature the app cannot draw is named as missing.

The measured number behind each working tool is in [PARITY.md](PARITY.md).

| Tool | Id | Category | Options | What it does, and its limit |
| --- | --- | --- | --- | --- |
| Axis | `physicsplayground:axis` | constraints | `force`, `torque`, `friction`, `no_collide` | Hinge two props on an axle. No hinge friction or torque limit is applied. |
| Ball Socket | `physicsplayground:ball-socket` | constraints | `force`, `limits`, `cone` | Join two props at a free joint. No angle limits. |
| Elastic | `physicsplayground:elastic` | constraints | `width`, `force`, `stiffness`, `damping` | Join two props with a spring. No rope is drawn. |
| Hydraulic | `physicsplayground:hydraulic` | constraints | `speed`, `force` | Extend and retract a joint while its key is held. A target speed, not a held one; a heavy pair turns slowly. |
| Motor | `physicsplayground:motor` | constraints | `speed`, `torque`, `key` | Turn a prop at a set speed. A target speed, not a held torque. |
| Muscle | `physicsplayground:muscle` | constraints | `speed`, `force`, `key` | Move two props closer on a key. It moves only while the key is held. |
| Pulley | `physicsplayground:pulley` | constraints | `width`, `force`, `ratio` | A fixed wheel with a band on each side. **Gap:** the ratio swings from 0.198 to 11.0 with clamp, so a ratio is stored but not applied. |
| Rope | `physicsplayground:rope` | constraints | `width`, `force`, `material`, `colour` | Tie two props with a rope. It links with a spring, so no rope is drawn. |
| Slider | `physicsplayground:slider` | constraints | `width`, `force`, `limit`, `friction` | Let a prop slide on one axis. It creeps 0.087 m past the bound. |
| Weld | `physicsplayground:weld` | constraints | `force`, `nail` | Fix two props together. No break force: the joint never breaks at its Force limit. |
| Winch | `physicsplayground:winch` | constraints | `speed`, `force`, `key` | Wind a rope in and out on a key. No rope is drawn; the key only changes the length. |
| Balloon | `physicsplayground:balloon` | construction | `lift`, `material`, `string` | Lift a prop with a balloon. The string is a soft limit, not a rope. |
| Button | `physicsplayground:button` | construction | `output`, `delay`, `toggle` | Press to fire an output. **Gap:** Play has no pressable prop kind that fires an entity output. |
| Duplicator | `physicsplayground:duplicator` | construction | `ghost`, `constraints` | Copy and paste a set of props. No named dupe library. |
| Dynamite | `physicsplayground:dynamite` | construction | `fuse`, `damage`, `radius` | Explode after a fuse. No fire, smoke or sound. |
| Emitter | `physicsplayground:emitter` | construction | `particle`, `speed`, `size`, `rate` | Spray particles. It emits a ball, not any class, and only in Play. |
| Hover Ball | `physicsplayground:hover-ball` | construction | `height`, `strength`, `key` | Hold a prop above the ground. It needs the ground under the prop. |
| Lamps | `physicsplayground:lamps` | construction | `colour`, `brightness`, `fov`, `key` | Light a prop's surroundings. It is a bright marker, not a light source. |
| Light | `physicsplayground:light` | construction | `colour`, `brightness`, `distance` | Place a light. It is a bright marker, not a light source. |
| No-Collide | `physicsplayground:no-collide` | construction | `restore` | Stop two props touching. Only the chosen pair is filtered. |
| Physical Properties | `physicsplayground:physical-properties` | construction | `mass`, `elasticity`, `friction`, `gravity`, `drag` | Change mass, bounce and friction. Values are not saved in the world file; right-click refills the prop's own values. |
| Remover | `physicsplayground:remover` | construction | `constraints`, `effects` | Delete a prop and its joints. Scenery is refused. |
| Thruster | `physicsplayground:thruster` | construction | `force`, `angle`, `key`, `toggle`, `effect` | Push a prop with a force. The force stays until it is switched off. |
| Wheel | `physicsplayground:wheel` | construction | `friction`, `suspension`, `power`, `reverse` | Add a turning wheel. One wheel; it does not steer. |
| Eye Poser | `physicsplayground:eye-poser` | posing | `pitch`, `yaw` | Aim a ragdoll's eyes. The clamp is 35 degrees; no bone means no eye. |
| Face Poser | `physicsplayground:face-poser` | posing | `expression`, `amount` | Change a face. **Gap:** the model surface has no face-flex or expression control. |
| Finger Poser | `physicsplayground:finger-poser` | posing | `finger`, `curl` | Bend fingers; 1 is a closed hand. No matching bone means no hand to close. |
| Inflator | `physicsplayground:inflator` | posing | `part`, `scale` | Make a body part fat or thin. **Gap:** no bone scale and no body resize. |
| Camera | `physicsplayground:camera` | render | `fov`, `name` | Watch through a camera. A still camera: it does not follow, and it records nothing. |
| Color | `physicsplayground:color` | render | `colour`, `alpha` | Paint a prop one colour. An outline; the prop's own surface cannot be tinted in Play. |
| Material | `physicsplayground:material` | render | `material` | Change a prop's material. An outline, not a retexture. |
| Paint | `physicsplayground:paint` | render | `colour`, `radius` | Paint a surface. **Gap:** Play has no surface paint; `paintHit` is an Edit path. |
| Trails | `physicsplayground:trails` | render | `start`, `end`, `length`, `width`, `additive` | Leave a coloured trail. A line, not a ribbon; one trail per prop. |

## Key actions

The package ships five key actions, each rebound in the Play controls:

| Action | Default key | What it does |
| --- | --- | --- |
| `rope` | O | Arms the Rope tool without the T menu. |
| `hydraulic` | J | Drives a Hydraulic joint while held. |
| `motor` | — | Drives a Motor joint while held. |
| `muscle` | — | Drives a Muscle joint while held. |
| `winch` | — | Winds a Winch in and out while held. |

## What is not here

- **Paint**, **Button**, **Pulley**, **Face Poser** and **Inflator** are gaps. They keep their rows, with the reason
  in the table above.
- **Material** and **Color** are outlines, not a retexture: a Play prop's own surface cannot change.
- **Lamps** and **Light** are markers, not light sources.
