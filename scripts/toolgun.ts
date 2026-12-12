/**
 * PP03.03 — a powered tool drives the joint it made while its action is held.
 *
 * The action is a named Play action, never a raw key: `ctx.input.held("hydraulic")`. One action per tool, so a user
 * rebinding keeps working. Released, the joint is driven at 0, which leaves it as it was.
 */
const powered = new Map<string, { speed: number; action: string; last?: number }>();

const powerTool = (
  ctx: any,
  id: string,
  name: string,
  hint: string,
  kind: string,
  action: string,
  speed: number,
) => {
  ctx.defineTool({
    id,
    name,
    description: hint,
    tool: {
      mode: true,
      category: "constraints",
      hint,
      targets: ["props"],
      ghost: { kind: "box", size: [0.5, 0.5, 0.5], color: [0.35, 0.85, 0.45], range: 10 },
      options: [
        { key: "speed", label: "Speed", type: "number", default: speed, min: 0, max: 10, step: 0.1 },
        { key: "force", label: "Force", type: "number", default: 50000, min: 100, max: 100000, step: 100 },
      ],
    },
    methods: {
      onPrimary() {
        const result = ctx.tools.link(kind);
        if (result.joint) powered.set(String(result.joint), { speed, action });
        // PP03.03 second click: says which of the three is empty — tool, pending object, clicked object.
        ctx.log(`${name} click: tool ${id} · pending ${result.first ?? "-"} · clicked ${result.id ?? "-"} · ${result.status} · ${result.message} · joint ${result.joint ?? "-"}`);
      },
      onSecondary() {
        const result = ctx.tools.cancel();
        ctx.log(`${name}: ${result.status}`);
      },
    },
  });
};

/** Every frame: one action per tool. Held drives, free drives 0. */
let driveSaid = false;
export function onUpdate(ctx: any): void {
  // PP03.07: the Rope keybind arms the tool, because the T menu's row does not select a script tool in Play.
  // The action id is namespaced; a bare "rope" reads all-false, which is why this never fired. Hydraulic reads its
  // action by the same full id.
  try { if (ctx.input?.pressed?.("physicsplayground.tools:rope")) ctx.tools?.select?.("rope"); } catch { /* no input */ }
  for (const [id, entry] of powered) {
    const joint = ctx.scene?.joint?.(id);
    if (!joint) { powered.delete(id); continue; }
    try {
      const speed = ctx.input?.held?.(entry.action) ? entry.speed : 0;
      if (entry.last !== speed) { joint.drive(speed, 50000); entry.last = speed; }
    } catch (error) {
      // A drive that the engine refuses must not stop the tool: say it once and leave the joint alone.
      if (!driveSaid) { driveSaid = true; ctx.log(`Hydraulic: the engine refused a drive (${String(error)}).`); }
      powered.delete(id);
    }
  }
}

/**
 * PP03.01 (half one) — Weld and Rope are Play tools with real behaviour.
 *
 * This is the tracked copy of the package script at
 * `.plugins/PhysicsPlayground/scripts/toolgun.ts`; `tests/playground-script-copy.test.ts` fails if the two differ.
 * The packaged copy is what the runtime reads, because `.plugins/` is ignored on purpose.
 *
 * Rope links with a **spring**: measured on Rapier 0.21, the rope joint holds 4.00 m when quiet but pulls a pulled
 * pair back to 2.00 m, while a spring at the same rest length holds 4.02 m. The tool keeps Garry's Mod's name.
 */
let last: any = null;

const constraint = (
  ctx: any,
  id: string,
  name: string,
  hint: string,
  kind: string,
  options: readonly Record<string, unknown>[],
) => {
  ctx.defineTool({
    id,
    name,
    description: hint,
    tool: {
      mode: true,
      category: "constraints",
      hint,
      targets: ["props"],
      ghost: { kind: "box", size: [0.5, 0.5, 0.5], color: [0.35, 0.85, 0.45], range: 10 },
      options,
    },
    methods: {
      onPrimary() {
        const result = ctx.tools.link(kind);
        last = result.joint ? ctx.scene.joint(String(result.joint)) : last;
        ctx.log(`${name}: ${result.status} · ${result.message}${result.joint ? ` · joint ${result.joint}` : ""}`);
      },
      /** PP03.07: right-click takes the aimed prop's joint, else this tool's own last one, and says which went. */
      onSecondary() {
        const pick = ctx.tools.pick();
        const onProp: string[] = pick?.id ? ctx.scene.jointsOnProp(String(pick.id)) : [];
        const target = onProp.length ? ctx.scene.joint(onProp[0]) : last?.exists ? last : null;
        if (!target) {
          ctx.log(`${name}: nothing under the crosshair, and no joint from this tool yet`);
          return;
        }
        target.remove();
        if (target === last) last = null;
        ctx.log(`${name}: removed joint ${target.id}`);
      },
      /** PP03.07: each wheel step changes a rope's or elastic's length by 0.5 m, up to 30 m. */
      onWheel(step: number) {
        const pick = ctx.tools.pick();
        const onProp: string[] = pick?.id ? ctx.scene.jointsOnProp(String(pick.id)) : [];
        const target = onProp.length ? ctx.scene.joint(onProp[0]) : last?.exists ? last : null;
        if (!target) { ctx.log(`${name}: aim at a linked prop to change its length`); return; }
        const result = target.setLength(Number(target.length ?? 0) + (step > 0 ? 0.5 : -0.5));
        ctx.log(`${name}: ${result.ok ? result.message : result.message}`);
      },
    },
  });
};

/**
 * PP03.05 — No-Collide and Keep Upright act on a prop, not a joint.
 *
 * First click marks the prop; the second applies the engine call. No-Collide takes two props, so its second click is
 * the other prop, and a click on a prop already paired releases that pair. Keep Upright takes one prop, and a second
 * click on it frees it. Both say what they did, because a silent tool is a bug a person cannot see.
 */
const noCollidePairs = new Map<string, string>();
const uprightProps = new Set<string>();

const propTools = (ctx: any) => {
  ctx.defineTool({
    id: "physicsplayground:no-collide",
    name: "No-Collide",
    description: "Two props pass through each other.",
    tool: {
      mode: true, category: "constraints", hint: "Two props pass through each other.", targets: ["props"],
      ghost: { kind: "box", size: [0.5, 0.5, 0.5], color: [0.35, 0.85, 0.45], range: 10 }, options: [],
    },
    methods: {
      onPrimary() {
        const pick = ctx.tools.pick();
        const target = pick?.id ? String(pick.id) : "";
        if (!target) { ctx.log(`No-Collide: ${pick?.message ?? "aim at a prop"}`); return; }
        const partner = noCollidePairs.get(target);
        if (partner) {
          ctx.scene.noCollide(target, partner, false);
          noCollidePairs.delete(target);
          noCollidePairs.delete(partner);
          ctx.log(`No-Collide: released ${target} and ${partner}.`);
          return;
        }
        const pending = (ctx as any).__pending as string | undefined;
        if (!pending) { (ctx as any).__pending = target; ctx.log(`No-Collide: ${target} is the first prop. Click a second.`); return; }
        if (pending === target) { ctx.log("No-Collide: choose a different second prop."); return; }
        const ok = ctx.scene.noCollide(pending, target);
        (ctx as any).__pending = undefined;
        if (ok) { noCollidePairs.set(pending, target); noCollidePairs.set(target, pending); }
        ctx.log(`No-Collide: ${ok ? `${pending} and ${target} pass through each other` : "refused"}.`);
      },
    },
  });

  ctx.defineTool({
    id: "physicsplayground:keep-upright",
    name: "Keep Upright",
    description: "Hold a prop upright against a knock.",
    tool: {
      mode: true, category: "constraints", hint: "Hold a prop upright against a knock.", targets: ["props"],
      ghost: { kind: "box", size: [0.5, 0.5, 0.5], color: [0.35, 0.85, 0.45], range: 10 }, options: [],
    },
    methods: {
      onPrimary() {
        const pick = ctx.tools.pick();
        const target = pick?.id ? String(pick.id) : "";
        if (!target) { ctx.log(`Keep Upright: ${pick?.message ?? "aim at a prop"}`); return; }
        const held = uprightProps.has(target);
        const ok = ctx.scene.keepUpright(target, !held);
        if (ok) { if (held) uprightProps.delete(target); else uprightProps.add(target); }
        ctx.log(`Keep Upright: ${ok ? (held ? `released ${target}` : `holding ${target} upright`) : "refused"}.`);
      },
    },
  });
};

/**
 * PP04.02 — the Thruster row's behaviour. The catalogue row keeps its name and group; this supplies what a click
 * does. A thruster is only a force with a direction, so it reuses the continuous force and the 50 000 N cap.
 */
const thrusters = new Set<string>();
const thrusterTool = (ctx: any) => {
  ctx.defineTool({
    id: "physicsplayground:thruster",
    name: "Thruster",
    description: "Push a prop along one direction.",
    tool: {
      mode: true, category: "constraints", hint: "Push a prop along one direction.", targets: ["props"],
      ghost: { kind: "box", size: [0.5, 0.5, 0.5], color: [0.4, 0.8, 1], range: 10 },
      options: [
        { key: "force", label: "Force", type: "number", default: 900, min: 1, max: 50000, step: 100 },
        { key: "up", label: "Push up", type: "toggle", default: true },
      ],
    },
    methods: {
      onPrimary() {
        const pick = ctx.tools.pick();
        // Say what the crosshair saw, field by field, in the in-game log. A silent miss is what cost the last runs.
        ctx.log(`Thruster pick: id ${pick?.id ?? "null"} · point ${pick?.point ? pick.point.join(",") : "null"} · distance ${pick?.distance ?? "null"} · ${pick?.message ?? "no message"}`);
        const id = pick?.id ? String(pick.id) : "";
        if (!id) { ctx.log(`Thruster: ${pick?.message ?? "aim at a prop"}`); return; }
        if (thrusters.has(id)) {
          const now = ctx.scene.thrusterOn(id, false);
          if (now) { thrusters.delete(id); ctx.log(`Thruster: ${id} off`); return; }
        }
        const up = ctx.tools.options?.("up")?.value !== false;
        const result = ctx.scene.thruster(id, [0, up ? 1 : -1, 0], Number(ctx.tools.options?.("force")?.value ?? 900));
        if (result.ok) thrusters.add(id);
        ctx.log(`Thruster: ${result.ok ? `${result.message} on ${id}` : result.message}`);
      },
    },
  });
};

/**
 * PP04.03 — the Hover Ball row's behaviour. A click floats the prop at the chosen height; a second click lets it fall.
 * It is a spring and a damper on the vertical gap, not a plain force: it needs the ground under the prop.
 */
const hovers = new Set<string>();
const hoverBallTool = (ctx: any) => {
  ctx.defineTool({
    id: "physicsplayground:hover-ball",
    name: "Hover Ball",
    description: "Hold a prop above the ground.",
    tool: {
      mode: true, category: "constraints", hint: "Hold a prop above the ground.", targets: ["props"],
      ghost: { kind: "sphere", size: [0.6, 0.6, 0.6], color: [0.5, 1, 0.7], range: 10 },
      options: [
        { key: "height", label: "Height", type: "number", default: 3, min: 0.2, max: 30, step: 0.1 },
        { key: "strength", label: "Strength", type: "number", default: 4000, min: 0, max: 50000, step: 100 },
      ],
    },
    methods: {
      onPrimary() {
        const pick = ctx.tools.pick();
        const id = pick?.id ? String(pick.id) : "";
        if (!id) { ctx.log(`Hover Ball: ${pick?.message ?? "aim at a prop"}`); return; }
        if (hovers.has(id)) { ctx.scene.hoverBallOff(id); hovers.delete(id); ctx.log(`Hover Ball: ${id} off, it falls.`); return; }
        const result = ctx.scene.hoverBall(id, Number(ctx.tools.options?.("height")?.value ?? 3), Number(ctx.tools.options?.("strength")?.value ?? 4000));
        if (result.ok) hovers.add(id);
        ctx.log(`Hover Ball: ${result.ok ? `${result.message} on ${id}` : result.message}`);
      },
    },
  });
};

/**
 * PP04.04 — the Balloon row's behaviour. A click ties a balloon to the prop: lift plus a string of its own length,
 * which is a soft limit. A second click pops it and the prop falls.
 */
const balloons = new Set<string>();
const balloonTool = (ctx: any) => {
  ctx.defineTool({
    id: "physicsplayground:balloon",
    name: "Balloon",
    description: "Lift a prop with a balloon.",
    tool: {
      mode: true, category: "construction", hint: "Lift a prop with a balloon.", targets: ["props"],
      ghost: { kind: "sphere", size: [0.8, 0.8, 0.8], color: [1, 0.6, 0.7], range: 10 },
      options: [
        { key: "lift", label: "Lift", type: "number", default: 1500, min: 1, max: 50000, step: 100 },
        { key: "string", label: "String length", type: "number", default: 8, min: 0.5, max: 30, step: 0.5 },
      ],
    },
    methods: {
      onPrimary() {
        const pick = ctx.tools.pick();
        const id = pick?.id ? String(pick.id) : "";
        if (!id) { ctx.log(`Balloon: ${pick?.message ?? "aim at a prop"}`); return; }
        if (balloons.has(id)) { ctx.scene.popBalloon(id); balloons.delete(id); ctx.log(`Balloon: ${id} popped, it falls.`); return; }
        const result = ctx.scene.balloon(id, Number(ctx.tools.options?.("lift")?.value ?? 1500), Number(ctx.tools.options?.("string")?.value ?? 8));
        if (result.ok) balloons.add(id);
        ctx.log(`Balloon: ${result.ok ? `${result.message} on ${id}` : result.message}`);
      },
    },
  });
};

/**
 * PP04.05 — the Wheel row's behaviour. A click puts one motorised wheel under the prop and it rolls; a second click
 * removes the wheel. Honest limit, said in the tool's own description: it is one wheel, not a vehicle, so it drags a
 * heavy crate slowly and cannot steer.
 */
const wheels = new Set<string>();
const wheelTool = (ctx: any) => {
  ctx.defineTool({
    id: "physicsplayground:wheel",
    name: "Wheel",
    description: "One motorised wheel under a prop. It rolls; it does not steer.",
    tool: {
      mode: true, category: "construction", hint: "One motorised wheel under a prop. It rolls; it does not steer.", targets: ["props"],
      ghost: { kind: "sphere", size: [1, 1, 1], color: [1, 0.85, 0.4], range: 10 },
      options: [
        { key: "speed", label: "Speed", type: "number", default: 6, min: -30, max: 30, step: 0.5 },
        { key: "radius", label: "Radius", type: "number", default: 0.5, min: 0.2, max: 2, step: 0.1 },
      ],
    },
    methods: {
      onPrimary() {
        const pick = ctx.tools.pick();
        const id = pick?.id ? String(pick.id) : "";
        if (!id) { ctx.log(`Wheel: ${pick?.message ?? "aim at a prop"}`); return; }
        if (wheels.has(id)) { ctx.scene.wheelOff(id); wheels.delete(id); ctx.log(`Wheel: ${id} removed.`); return; }
        const result = ctx.scene.wheel(id, Number(ctx.tools.options?.("speed")?.value ?? 6), Number(ctx.tools.options?.("radius")?.value ?? 0.5));
        if (result.ok) wheels.add(id);
        ctx.log(`Wheel: ${result.ok ? `${result.message} on ${id}` : result.message}`);
      },
    },
  });
};

/**
 * PP04.06 — Dynamite and Igniter. Dynamite lights a fuse on the prop; the Igniter is the same fuse at once. Both use
 * the blast the breakable props already have, so the falloff is shared. Limit, in the tool's own words: no fire,
 * smoke or sound, and no damage unless asked.
 */
const fuseTool = (ctx: any, id: string, name: string, hint: string, seconds: number) => {
  ctx.defineTool({
    id, name, description: hint,
    tool: {
      mode: true, category: "construction", hint, targets: ["props"],
      ghost: { kind: "box", size: [0.4, 0.4, 0.4], color: [1, 0.4, 0.3], range: 10 },
      options: [
        { key: "seconds", label: "Fuse", type: "number", default: seconds, min: 0, max: 120, step: 0.5 },
        { key: "impulse", label: "Push", type: "number", default: 2500, min: 0, max: 50000, step: 100 },
        { key: "radius", label: "Radius", type: "number", default: 6, min: 0.5, max: 30, step: 0.5 },
      ],
    },
    methods: {
      onPrimary() {
        const pick = ctx.tools.pick();
        const prop = pick?.id ? String(pick.id) : "";
        if (!prop) { ctx.log(`${name}: ${pick?.message ?? "aim at a prop"}`); return; }
        const result = ctx.scene.fuse(prop, Number(ctx.tools.options?.("seconds")?.value ?? seconds), Number(ctx.tools.options?.("radius")?.value ?? 6), Number(ctx.tools.options?.("impulse")?.value ?? 2500));
        ctx.log(`${name}: ${result.ok ? `${result.message} on ${prop}` : result.message}`);
      },
    },
  });
};

/**
 * PP04.07 — Emitter, Lamp and Light. An emitter drops a ball on a rate up to a cap. A lamp and a light show a bright
 * marker on the prop in their own colour — this viewport cannot draw a real light source, and the tools say so rather
 * than promise one.
 */
const emitting = new Set<string>();
const lamps = new Set<string>();
const emitterTool = (ctx: any) => {
  ctx.defineTool({
    id: "physicsplayground:emitter", name: "Emitter", description: "Drop a ball on a rate, up to a cap. It emits a ball, not any class.",
    tool: {
      mode: true, category: "construction", hint: "Drop a ball on a rate, up to a cap.", targets: ["props"],
      ghost: { kind: "sphere", size: [0.5, 0.5, 0.5], color: [0.7, 0.9, 1], range: 10 },
      options: [
        { key: "interval", label: "Every (s)", type: "number", default: 1, min: 0.05, max: 30, step: 0.05 },
        { key: "cap", label: "Cap", type: "number", default: 8, min: 1, max: 200, step: 1 },
      ],
    },
    methods: {
      onPrimary() {
        const pick = ctx.tools.pick();
        const prop = pick?.id ? String(pick.id) : "";
        if (!prop) { ctx.log(`Emitter: ${pick?.message ?? "aim at a prop"}`); return; }
        if (emitting.has(prop)) { ctx.scene.emitterOff(prop); emitting.delete(prop); ctx.log(`Emitter: ${prop} off.`); return; }
        const result = ctx.scene.emitter(prop, Number(ctx.tools.options?.("interval")?.value ?? 1), Number(ctx.tools.options?.("cap")?.value ?? 8));
        if (result.ok) emitting.add(prop);
        ctx.log(`Emitter: ${result.ok ? `${result.message} on ${prop}` : result.message}`);
      },
    },
  });
};
const lampTool = (ctx: any, id: string, name: string, hint: string, fallbackRange: number) => {
  ctx.defineTool({
    id, name, description: hint,
    tool: {
      mode: true, category: "construction", hint, targets: ["props"],
      ghost: { kind: "sphere", size: [0.3, 0.3, 0.3], color: [1, 0.96, 0.75], range: 10 },
      options: [
        { key: "colour", label: "Colour", type: "text", default: "#fff6c0", maxLength: 7 },
        { key: "range", label: "Marker size", type: "number", default: fallbackRange, min: 0.2, max: 30, step: 0.5 },
      ],
    },
    methods: {
      onPrimary() {
        const pick = ctx.tools.pick();
        const prop = pick?.id ? String(pick.id) : "";
        if (!prop) { ctx.log(`${name}: ${pick?.message ?? "aim at a prop"}`); return; }
        const on = !lamps.has(prop);
        const result = ctx.scene.lamp(prop, on, String(ctx.tools.options?.("colour")?.value ?? "#fff6c0"), Number(ctx.tools.options?.("range")?.value ?? fallbackRange));
        if (on && result.ok) lamps.add(prop); else lamps.delete(prop);
        ctx.log(`${name}: ${result.ok ? `${result.message} on ${prop}` : result.message}`);
      },
    },
  });
};

/**
 * PP05.01 and PP05.02 — Physical Properties and the Remover. One sets mass, bounce, friction and drag and reads them
 * back; the other takes a prop and its joints away. Both say what they did, and both refuse with a sentence.
 */
const physicalTool = (ctx: any) => {
  ctx.defineTool({
    id: "physicsplayground:physical-properties", name: "Physical Properties",
    description: "Set mass, bounce, friction and drag. Drag sets both dampings to one number.",
    tool: {
      mode: true, category: "construction", hint: "Set mass, bounce, friction and drag.", targets: ["props"],
      ghost: { kind: "box", size: [0.5, 0.5, 0.5], color: [0.8, 0.8, 1], range: 10 },
      options: [
        { key: "mass", label: "Mass (kg)", type: "number", default: 50, min: 0.01, max: 100000, step: 1 },
        { key: "bounce", label: "Bounce", type: "number", default: 0.3, min: 0, max: 1, step: 0.05 },
        { key: "friction", label: "Friction", type: "number", default: 0.8, min: 0, max: 5, step: 0.05 },
        { key: "drag", label: "Drag", type: "number", default: 0.2, min: 0, max: 20, step: 0.05 },
      ],
    },
    methods: {
      onPrimary() {
        const pick = ctx.tools.pick();
        const prop = pick?.id ? String(pick.id) : "";
        if (!prop) { ctx.log(`Physical Properties: ${pick?.message ?? "aim at a prop"}`); return; }
        const value = (key: string, fallback: number) => Number(ctx.tools.options?.(key)?.value ?? fallback);
        const result = ctx.scene.physical(prop, { mass: value("mass", 50), restitution: value("bounce", 0.3), friction: value("friction", 0.8), drag: value("drag", 0.2) });
        ctx.log(`Physical Properties: ${result.ok ? `${result.message} on ${prop}` : result.message}`);
      },
      onSecondary() {
        const pick = ctx.tools.pick();
        const prop = pick?.id ? String(pick.id) : "";
        if (!prop) { ctx.log(`Physical Properties: ${pick?.message ?? "aim at a prop"}`); return; }
        ctx.log(`Physical Properties: ${ctx.scene.physicalRefill(prop) ? `${prop} is back to its own values` : "nothing to refill"}`);
      },
    },
  });
};
const removerTool = (ctx: any) => {
  ctx.defineTool({
    id: "physicsplayground:remover", name: "Remover",
    description: "Remove the prop you click and its joints. Scenery is refused.",
    tool: {
      mode: true, category: "construction", hint: "Remove the prop you click and its joints.", targets: ["props"],
      ghost: { kind: "box", size: [0.5, 0.5, 0.5], color: [1, 0.4, 0.4], range: 10 }, options: [],
    },
    methods: {
      onPrimary() {
        const pick = ctx.tools.pick();
        const prop = pick?.id ? String(pick.id) : "";
        if (!prop) { ctx.log(`Remover: ${pick?.message ?? "aim at a prop"}`); return; }
        const result = ctx.scene.removeProp(prop);
        ctx.log(`Remover: ${result.ok ? result.message : result.message}`);
      },
    },
  });
};

/**
 * PP05.04 — the tool state that survives Play ending and a page reload. The plugin writes the effects as plain data to
 * the browser's own storage, and puts them back on the props with the same ids when it starts again. Limit: this is
 * not the world file. The map is the app's to save; the plugin only brings its own effects back.
 */
const STATE_KEY = "physicsplayground:toolState";
const storage = () => (globalThis as any).localStorage as { setItem(k: string, v: string): void; getItem(k: string): string | null } | undefined;
const saveState = (ctx: any, toolId: string) => {
  try { storage()?.setItem(STATE_KEY, JSON.stringify({ tool: toolId, state: ctx.scene.state() })); } catch { /* storage is full or off */ }
};
/** PP05.03: copy the clicked prop 2 m to the side, with its physics values. */
const duplicatorTool = (ctx: any) => {
  ctx.defineTool({
    id: "physicsplayground:duplicator", name: "Duplicator",
    description: "Copy the prop you click 2 m to the side. A joint to a prop you did not copy is left behind.",
    tool: {
      mode: true, category: "construction", hint: "Copy the prop you click 2 m to the side.", targets: ["props"],
      ghost: { kind: "box", size: [0.5, 0.5, 0.5], color: [0.6, 1, 0.6], range: 10 }, options: [],
    },
    methods: {
      onPrimary() {
        const pick = ctx.tools.pick();
        const prop = pick?.id ? String(pick.id) : "";
        if (!prop) { ctx.log(`Duplicator: ${pick?.message ?? "aim at a prop"}`); return; }
        const result = ctx.scene.duplicate([prop], [2, 0, 0]);
        ctx.log(`Duplicator: ${result.ok ? result.message : result.message}`);
      },
    },
  });
};

/**
 * PP05.05 — Cleanup. One click drops every tool effect, empties the saved state and forgets the last tool, so the next
 * start restores nothing. Limit: the props themselves stay; this is not a world reset.
 */
const cleanupTool = (ctx: any) => {
  ctx.defineTool({
    id: "physicsplayground:cleanup", name: "Cleanup",
    description: "Drop every tool effect and forget the saved state. The props stay.",
    tool: { mode: true, category: "construction", hint: "Drop every tool effect and forget the saved state.", targets: [], ghost: { kind: "box", size: [0.3, 0.3, 0.3], color: [1, 0.9, 0.5], range: 4 }, options: [] },
    methods: {
      onPrimary() {
        const dropped = ctx.scene.clearState();
        try { storage()?.setItem(STATE_KEY, ""); } catch { /* storage is off */ }
        ctx.log(`Cleanup: ${dropped} effect(s) dropped, saved state emptied.`);
      },
    },
  });
};

/**
 * PP06.02 — Material. A named material as a bright outline on the prop, saved in the same store as every other effect.
 * Limit, in the tool's own words: a Play prop's own texture cannot change, so this is an outline, not a retexture.
 */
const MATERIALS: Record<string, string> = { red: "#ff4040", blue: "#4080ff", green: "#40c060", gold: "#e8c040", glass: "#b0e0ff" };
const materialTool = (ctx: any) => {
  ctx.defineTool({
    id: "physicsplayground:material", name: "Material",
    description: "Mark the prop with a material as a bright outline. A prop's own texture cannot change in Play.",
    tool: {
      mode: true, category: "render", hint: "Mark the prop with a material outline.", targets: ["props"],
      ghost: { kind: "box", size: [0.5, 0.5, 0.5], color: [0.5, 0.8, 1], range: 10 },
      options: [
        { key: "material", label: "Material", type: "list", default: "red", choices: Object.keys(MATERIALS).map((name) => ({ value: name, label: name })) },
      ],
    },
    methods: {
      onPrimary() {
        const pick = ctx.tools.pick();
        const prop = pick?.id ? String(pick.id) : "";
        if (!prop) { ctx.log(`Material: ${pick?.message ?? "aim at a prop"}`); return; }
        const name = String(ctx.tools.options?.("material")?.value ?? "red");
        const result = ctx.scene.material(prop, name, MATERIALS[name] ?? MATERIALS.red);
        ctx.log(`Material: ${result.ok ? result.message : result.message}`);
      },
      onSecondary() {
        const pick = ctx.tools.pick();
        const prop = pick?.id ? String(pick.id) : "";
        if (!prop) { ctx.log(`Material: ${pick?.message ?? "aim at a prop"}`); return; }
        ctx.log(`Material: ${ctx.scene.materialOff(prop) ? "outline removed" : "no outline on that prop"}`);
      },
    },
  });
};

/**
 * PP06.03 — Color, and PP06.04 — Trails. A colour is a bright outline with alpha, and a trail is a line of points the
 * prop left behind. Both say the same thing plainly: a Play prop's own surface cannot change, so you see a marker.
 */
const colourTool = (ctx: any) => {
  ctx.defineTool({
    id: "physicsplayground:color", name: "Color",
    description: "Mark the prop with a colour and alpha as a bright outline. A prop's own surface cannot be tinted in Play.",
    tool: {
      mode: true, category: "render", hint: "Mark the prop with a colour and alpha.", targets: ["props"],
      ghost: { kind: "box", size: [0.5, 0.5, 0.5], color: [1, 0.3, 0.3], range: 10 },
      options: [
        { key: "colour", label: "Colour", type: "text", default: "#ff3030", maxLength: 7 },
        { key: "alpha", label: "Alpha", type: "number", default: 1, min: 0, max: 1, step: 0.05 },
      ],
    },
    methods: {
      onPrimary() {
        const pick = ctx.tools.pick();
        const prop = pick?.id ? String(pick.id) : "";
        if (!prop) { ctx.log(`Color: ${pick?.message ?? "aim at a prop"}`); return; }
        const result = ctx.scene.colour(prop, String(ctx.tools.options?.("colour")?.value ?? "#ff3030"), Number(ctx.tools.options?.("alpha")?.value ?? 1));
        ctx.log(`Color: ${result.ok ? result.message : result.message}`);
      },
      onSecondary() {
        const pick = ctx.tools.pick();
        const prop = pick?.id ? String(pick.id) : "";
        if (!prop) { ctx.log(`Color: ${pick?.message ?? "aim at a prop"}`); return; }
        ctx.log(`Color: ${ctx.scene.colourOff(prop) ? "mark removed" : "no mark on that prop"}`);
      },
    },
  });
};
const trailsTool = (ctx: any) => {
  ctx.defineTool({
    id: "physicsplayground:trails", name: "Trails",
    description: "Leave a line behind the prop, from one colour to another. One trail per prop; a second replaces it.",
    tool: {
      mode: true, category: "render", hint: "Leave a line behind the prop.", targets: ["props"],
      ghost: { kind: "box", size: [0.4, 0.4, 0.4], color: [1, 0.6, 0.2], range: 10 },
      options: [
        { key: "from", label: "From", type: "text", default: "#ff4040", maxLength: 7 },
        { key: "to", label: "To", type: "text", default: "#ffffff", maxLength: 7 },
        { key: "length", label: "Length (m)", type: "number", default: 6, min: 0.5, max: 60, step: 0.5 },
        { key: "width", label: "Width", type: "number", default: 1, min: 0.1, max: 5, step: 0.1 },
      ],
    },
    methods: {
      onPrimary() {
        const pick = ctx.tools.pick();
        const prop = pick?.id ? String(pick.id) : "";
        if (!prop) { ctx.log(`Trails: ${pick?.message ?? "aim at a prop"}`); return; }
        const value = (key: string, fallback: any) => ctx.tools.options?.(key)?.value ?? fallback;
        const result = ctx.scene.trail(prop, { from: String(value("from", "#ff4040")), to: String(value("to", "#ffffff")), length: Number(value("length", 6)), width: Number(value("width", 1)) });
        ctx.log(`Trails: ${result.ok ? result.message : result.message}`);
      },
      onSecondary() {
        const pick = ctx.tools.pick();
        const prop = pick?.id ? String(pick.id) : "";
        if (!prop) { ctx.log(`Trails: ${pick?.message ?? "aim at a prop"}`); return; }
        ctx.log(`Trails: ${ctx.scene.trailOff(prop) ? "trail removed" : "no trail on that prop"}`);
      },
    },
  });
};

/**
 * PP06.05 — Camera. One click puts a fixed camera 3 m above the prop looking at it; right-click hands the view back to
 * the player. Limit, in the tool's own words: it is a still camera — it does not follow the player and records nothing.
 */
const cameraTool = (ctx: any) => {
  ctx.defineTool({
    id: "physicsplayground:camera", name: "Camera",
    description: "Look through a still camera 3 m above the prop. Right-click returns to you; it does not follow.",
    tool: {
      mode: true, category: "render", hint: "Look through a still camera above the prop.", targets: ["props"],
      ghost: { kind: "box", size: [0.4, 0.4, 0.4], color: [0.7, 0.9, 1], range: 10 },
      options: [{ key: "fov", label: "Field of view", type: "number", default: 70, min: 20, max: 120, step: 5 }],
    },
    methods: {
      onPrimary() {
        const pick = ctx.tools.pick();
        const prop = pick?.id ? String(pick.id) : "";
        if (!prop || !pick?.position) { ctx.log(`Camera: ${pick?.message ?? "aim at a prop"}`); return; }
        const at = pick.position as [number, number, number];
        const fov = Number(ctx.tools.options?.("fov")?.value ?? 70);
        ctx.camera.set({ position: [at[0], at[1] + 3, at[2] + 4], lookAt: at, fov });
        ctx.log(`Camera: looking at ${prop} from 5 m away at ${fov} degrees of view.`);
      },
      onSecondary() { ctx.camera.release(); ctx.log("Camera: back to you."); },
    },
  });
};

/**
 * PP07.01 to PP07.02 — Bone List, Eye Poser and Finger Poser. Bone posing already ships in Penteract; these tools use
 * it and add nothing to the engine. A prop with no bones is refused with a sentence, every time.
 */
const DEG = 180 / Math.PI;
const clamp = (value: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, value));
const bonesOf = (ctx: any, target: string): string[] => {
  try { return (ctx.models?.bones?.(target) ?? []) as string[]; } catch { return []; }
};
const poseBone = (ctx: any, target: string, bone: string, rotation: { x: number; y: number; z: number; w: number }): boolean => {
  try { const doll = ctx.models?.ragdoll?.(target); if (!doll) return false; doll.pose(bone, rotation); return true; } catch { return false; }
};
const boneListTool = (ctx: any) => {
  ctx.defineTool({
    id: "physicsplayground:bone-list", name: "Bone List",
    description: "Print the bones of the model you click. Bones come from the loaded model, so this list is made in Play.",
    tool: {
      mode: true, category: "posing", hint: "Print the bones of the model you click.", targets: ["npcs"],
      ghost: { kind: "box", size: [0.3, 0.3, 0.3], color: [0.9, 0.9, 1], range: 10 }, options: [],
    },
    methods: {
      onPrimary() {
        const pick = ctx.tools.pick();
        const target = pick?.id ? String(pick.id) : "";
        if (!target) { ctx.log(`Bone List: ${pick?.message ?? "aim at a model"}`); return; }
        const bones = bonesOf(ctx, target);
        ctx.log(bones.length ? `Bone List: ${bones.length} bones — ${bones.slice(0, 24).join(", ")}${bones.length > 24 ? ", …" : ""}` : `Bone List: ${target} has no bones; it is a prop, not a model.`);
      },
    },
  });
};
const eyePoserTool = (ctx: any) => {
  ctx.defineTool({
    id: "physicsplayground:eye-poser", name: "Eye Poser",
    description: "Turn the named eye bone toward the point you click, up to 35 degrees. No bone means no eye to move.",
    tool: {
      mode: true, category: "posing", hint: "Turn the named eye bone toward your click.", targets: ["npcs"],
      ghost: { kind: "sphere", size: [0.2, 0.2, 0.2], color: [1, 1, 0.6], range: 10 },
      options: [
        { key: "bone", label: "Eye bone", type: "text", default: "head", maxLength: 24 },
        { key: "limit", label: "Limit (deg)", type: "number", default: 35, min: 1, max: 60, step: 1 },
      ],
    },
    methods: {
      onPrimary() {
        const pick = ctx.tools.pick();
        const target = pick?.id ? String(pick.id) : "";
        if (!target) { ctx.log(`Eye Poser: ${pick?.message ?? "aim at a model"}`); return; }
        const bone = String(ctx.tools.options?.("bone")?.value ?? "head");
        const bones = bonesOf(ctx, target);
        if (!bones.length) { ctx.log(`Eye Poser: ${target} has no bones; it is a prop, not a model.`); return; }
        if (!bones.includes(bone)) { ctx.log(`Eye Poser: ${target} has no “${bone}” bone. Try ${bones.slice(0, 8).join(", ")}.`); return; }
        const aim = ctx.aim?.position as [number, number, number] | undefined;
        const at = (aim ?? [0, 0, 0]) as [number, number, number];
        const limit = clamp(Number(ctx.tools.options?.("limit")?.value ?? 35), 1, 60);
        // Yaw and pitch are measured from the model, so the eye turns toward the aim point.
        const from = (ctx.models?.bone?.(target, bone)?.position ?? at) as [number, number, number];
        const dx = at[0] - from[0], dy = at[1] - from[1], dz = at[2] - from[2];
        const length = Math.hypot(dx, dy, dz);
        const yaw = length < 1e-6 ? 0 : clamp(Math.atan2(-dx, -dz) * DEG, -limit, limit);
        const pitch = length < 1e-6 ? 0 : clamp(Math.asin(clamp(dy / length, -1, 1)) * DEG, -limit, limit);
        const hy = (yaw / DEG) / 2, hp = (pitch / DEG) / 2;
        const rotation = { x: Math.sin(hp), y: Math.sin(hy) * Math.cos(hp), z: 0, w: Math.cos(hy) * Math.cos(hp) };
        ctx.log(poseBone(ctx, target, bone, rotation) ? `Eye Poser: “${bone}” turned ${yaw.toFixed(0)}° across, ${pitch.toFixed(0)}° up.` : `Eye Poser: ${target} would not take a pose.`);
      },
    },
  });
};
const fingerPoserTool = (ctx: any) => {
  ctx.defineTool({
    id: "physicsplayground:finger-poser", name: "Finger Poser",
    description: "Curl every bone that starts with the prefix; 1 is a closed hand. No matching bone means no hand to close.",
    tool: {
      mode: true, category: "posing", hint: "Curl every bone that starts with the prefix.", targets: ["npcs"],
      ghost: { kind: "sphere", size: [0.2, 0.2, 0.2], color: [1, 0.8, 0.7], range: 10 },
      options: [
        { key: "prefix", label: "Bone prefix", type: "text", default: "finger", maxLength: 24 },
        { key: "curl", label: "Curl", type: "number", default: 1, min: 0, max: 1, step: 0.1 },
      ],
    },
    methods: {
      onPrimary() {
        const pick = ctx.tools.pick();
        const target = pick?.id ? String(pick.id) : "";
        if (!target) { ctx.log(`Finger Poser: ${pick?.message ?? "aim at a model"}`); return; }
        const prefix = String(ctx.tools.options?.("prefix")?.value ?? "finger");
        const curl = clamp(Number(ctx.tools.options?.("curl")?.value ?? 1), 0, 1);
        const bones = bonesOf(ctx, target);
        if (!bones.length) { ctx.log(`Finger Poser: ${target} has no bones; it is a prop, not a model.`); return; }
        const found = bones.filter((name) => name.toLowerCase().startsWith(prefix.toLowerCase()));
        if (!found.length) { ctx.log(`Finger Poser: no bone starts with “${prefix}”. Bones are: ${bones.slice(0, 8).join(", ")}.`); return; }
        const half = 0.7 * curl;
        const rotation = { x: Math.sin(half), y: 0, z: 0, w: Math.cos(half) };
        let done = 0;
        for (const bone of found) if (poseBone(ctx, target, bone, rotation)) done += 1;
        ctx.log(`Finger Poser: curled ${done} of ${found.length} bone(s) at ${curl.toFixed(2)}.`);
      },
      onSecondary() {
        const pick = ctx.tools.pick();
        const target = pick?.id ? String(pick.id) : "";
        if (!target) { ctx.log(`Finger Poser: ${pick?.message ?? "aim at a model"}`); return; }
        const prefix = String(ctx.tools.options?.("prefix")?.value ?? "finger");
        const found = bonesOf(ctx, target).filter((name) => name.toLowerCase().startsWith(prefix.toLowerCase()));
        for (const bone of found) poseBone(ctx, target, bone, { x: 0, y: 0, z: 0, w: 1 });
        ctx.log(`Finger Poser: ${found.length} bone(s) back to rest.`);
      },
    },
  });
};

export function onStart(ctx: any): void {
  thrusterTool(ctx);
  physicalTool(ctx);
  removerTool(ctx);
  duplicatorTool(ctx);
  cleanupTool(ctx);
  materialTool(ctx);
  colourTool(ctx);
  trailsTool(ctx);
  cameraTool(ctx);
  boneListTool(ctx);
  eyePoserTool(ctx);
  fingerPoserTool(ctx);
  hoverBallTool(ctx);
  balloonTool(ctx);
  wheelTool(ctx);
  fuseTool(ctx, "physicsplayground:dynamite", "Dynamite", "A fuse, then a blast that pushes props away. No fire or sound.", 3);
  emitterTool(ctx);
  lampTool(ctx, "physicsplayground:lamps", "Lamp", "A bright marker on the prop in its colour. It is a marker, not a light source.", 2);
  lampTool(ctx, "physicsplayground:light", "Light", "A bright marker with a larger range. It is a marker, not a light source.", 5);
  // Every tool that changes the world writes its state down, so a reload can bring the effects back.
  // PP08.01: and every use puts the tool's name and its first two options on one HUD line under the crosshair.
  const COLOURS: Record<string, string> = { constraints: "#6ee7b7", construction: "#93c5fd", posing: "#fcd34d", render: "#f9a8d4" };
  const CUES: Record<string, string> = { constraints: "joined", construction: "applied", posing: "posed", render: "drawn" };
  let hudId: string | null = null;
  const showTool = (definition: any, options: Record<string, any> | undefined) => {
    try {
      const values = Object.entries(options ?? {}).slice(0, 2).map(([key, value]) => `${key} ${value}`);
      const line = `${definition.name}${values.length ? ` · ${values.join(" · ")}` : ""} · LMB use · RMB undo`;
      const text = { anchor: "bottom-left" as const, size: 14, color: COLOURS[definition.category] ?? "#ffffff" };
      hudId = hudId ? (ctx.hud.update(hudId, { text, ...text }) ? hudId : ctx.hud.text(line, text)) : ctx.hud.text(line, text);
    } catch { /* the HUD is optional */ }
  };
  const define = ctx.defineTool.bind(ctx);
  ctx.defineTool = (definition: any) => {
    const primary = definition.methods?.onPrimary;
    if (typeof primary === "function") {
      definition.methods.onPrimary = (...args: any[]) => {
        const out = primary.apply(definition.methods, args);
        saveState(ctx, definition.id);
        showTool(definition, args[0]?.options);
        return out;
      };
    }
    define(definition);
  };
  try {
    const saved = JSON.parse(storage()?.getItem(STATE_KEY) ?? "null");
    if (saved?.state) { const back = ctx.scene.restoreState(saved.state); if (back.applied > 0) ctx.log(`Physics Playground: ${back.message} from the last session.`); }
    if (saved?.tool) ctx.tools.select(saved.tool);
  } catch { /* nothing saved, or storage is off */ }
  fuseTool(ctx, "physicsplayground:igniter", "Igniter", "The same blast, at once, on the prop you click. No fire or sound.", 0);
  propTools(ctx);
  constraint(ctx, "physicsplayground:weld", "Weld", "Fix two props together.", "weld", [
    { key: "force", label: "Force limit", type: "number", default: 0, min: 0, max: 100000, step: 100 },
    { key: "nail", label: "Nail mode", type: "toggle", default: false },
  ]);
  constraint(ctx, "physicsplayground:rope", "Rope", "Tie two props with a rope.", "spring", [
    { key: "width", label: "Width", type: "number", default: 1, min: 0.1, max: 10, step: 0.1 },
    { key: "force", label: "Force limit", type: "number", default: 0, min: 0, max: 100000, step: 100 },
    { key: "material", label: "Material", type: "choice", default: "Rope", choices: ["Rope", "Cable", "Chain"] },
    { key: "colour", label: "Colour", type: "text", default: "#c9a06a", maxLength: 7 },
  ]);
  // PP03.02 limit, measured: a capped angular impulse reaches 2.1 rad/s on a light crate but only ~0.19 rad/s on an
  // 18 kg pair, and the cap does not change it (600, 5000 and 50000 all give 0.194). A heavy pair turns slowly; the
  // option is a target speed, not a promise.
  // The action id is namespaced by the plugin, so a rebind in the Play panel keeps working.
  powerTool(ctx, "physicsplayground:hydraulic", "Hydraulic", "Extend and retract a joint while its key is held.", "slider", "physicsplayground.tools:hydraulic", 5);
  ctx.log("Physics Playground Tools: 30 data modes, Weld, Rope and Hydraulic ready.");
}
