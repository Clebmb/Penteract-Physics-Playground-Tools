// PP00.03 — measure the Rapier primitives the tool tasks depend on.
// Run from the repository root:  node .plugins/PhysicsPlayground/scripts/measure-primitives.mjs
// It builds its own tiny world; it never opens the editor, a scene or a saved world.
import RAPIER from "@dimforge/rapier3d-compat";

await RAPIER.init();
const V = (x, y, z) => ({ x, y, z });
const GRAVITY = V(0, -9.81, 0);
const results = [];
const probe = (name, fn) => {
  try {
    results.push({ name, ...fn() });
  } catch (error) {
    results.push({ name, error: error instanceof Error ? error.message : String(error) });
  }
};
const methods = (object) => {
  const out = new Set();
  for (let o = object; o && o !== Object.prototype; o = Object.getPrototypeOf(o))
    for (const key of Object.getOwnPropertyNames(o)) if (typeof object[key] === "function") out.add(key);
  return [...out].sort();
};
const angleAboutY = (body) => {
  const q = body.rotation();
  const a = 2 * Math.atan2(q.y, q.w);
  return Math.abs(a) > Math.PI ? a - Math.sign(a) * 2 * Math.PI : a;
};

const base = (gravity = V(0, 0, 0)) => new RAPIER.World(gravity);
const box = (world, at, half = 0.5, dynamic = true) => {
  const desc = dynamic ? RAPIER.RigidBodyDesc.dynamic() : RAPIER.RigidBodyDesc.fixed();
  const body = world.createRigidBody(desc.setTranslation(at.x, at.y, at.z));
  world.createCollider(RAPIER.ColliderDesc.cuboid(half, half, half).setMass(1), body);
  return body;
};

// 1. Revolute motor.
probe("motor", () => {
  const world = base();
  const a = box(world, V(0, 0, 0), 0.5, false);
  const b = box(world, V(2, 0, 0));
  const joint = world.createImpulseJoint(RAPIER.JointData.revolute(V(0.5, 0, 0), V(-1.5, 0, 0), V(0, 1, 0)), a, b, true);
  if (typeof joint.configureMotorVelocity !== "function") return { supported: false, methods: methods(joint) };
  joint.configureMotorVelocity(2, 4);
  for (let i = 0; i < 120; i++) world.step();
  return { supported: true, radians: Number(angleAboutY(b).toFixed(3)), angularVelocity: Number(b.angvel().y.toFixed(3)) };
});

// 2. Revolute limits.
probe("limits", () => {
  const world = base();
  const a = box(world, V(0, 0, 0), 0.5, false);
  const b = box(world, V(2, 0, 0));
  const joint = world.createImpulseJoint(RAPIER.JointData.revolute(V(0.5, 0, 0), V(-1.5, 0, 0), V(0, 1, 0)), a, b, true);
  if (typeof joint.setLimits !== "function") return { supported: false, methods: methods(joint) };
  joint.setLimits(-0.4, 0.4);
  joint.configureMotorVelocity(4, 6);
  for (let i = 0; i < 240; i++) world.step();
  return { supported: true, radians: Number(angleAboutY(b).toFixed(3)), limit: 0.4 };
});

// 3. Prismatic limits, with two body sizes so a half-extent offset shows up.
probe("prismatic", () => {
  const runs = [];
  for (const half of [0.1, 0.5]) {
    const world = base();
    const a = box(world, V(0, 0, 0), 0.1, false);
    const b = box(world, V(0, 0, 0), half);
    const joint = world.createImpulseJoint(RAPIER.JointData.prismatic(V(0, 0, 0), V(0, 0, 0), V(0, 1, 0)), a, b, true);
    joint.setLimits(-0.5, 0.5);
    b.setLinvel(V(0, 3, 0), true);
    const trail = [];
    for (let i = 0; i < 300; i++) {
      world.step();
      if (i % 60 === 59) trail.push(Number(b.translation().y.toFixed(3)));
    }
    runs.push({ half, yEachSecond: trail, limitsMin: joint.limitsMin?.(), limitsMax: joint.limitsMax?.(), enabled: joint.limitsEnabled?.() });
  }
  return { runs, methods: methods(runs.length ? undefined : {}) };
});

// 4. Spherical limits, rope length control, and the full method lists.
probe("spherical-and-rope", () => {
  const world = base();
  const a = box(world, V(0, 0, 0), 0.5, false);
  const b = box(world, V(1, 0, 0));
  const ball = world.createImpulseJoint(RAPIER.JointData.spherical(V(0.5, 0, 0), V(-0.5, 0, 0)), a, b, true);
  const ropeA = box(world, V(0, 5, 0), 0.2, false);
  const ropeB = box(world, V(0, 3, 0), 0.2);
  const rope = world.createImpulseJoint(RAPIER.JointData.rope(1.5, V(0, 0, 0), V(0, 0, 0)), ropeA, ropeB, true);
  return {
    sphericalLimits: typeof ball.setLimits === "function",
    sphericalMethods: methods(ball),
    ropeLength: typeof rope.setLength === "function",
    ropeMethods: methods(rope),
  };
});

// 5. Break force and torque.
probe("break", () => {
  const world = base();
  const a = box(world, V(0, 0, 0), 0.5, false);
  const b = box(world, V(2, 0, 0));
  const joint = world.createImpulseJoint(RAPIER.JointData.revolute(V(0.5, 0, 0), V(-1.5, 0, 0), V(0, 1, 0)), a, b, true);
  return {
    setBreakForce: typeof joint.setBreakForce === "function",
    setBreakTorque: typeof joint.setBreakTorque === "function",
    impulse: typeof joint.impulse === "function",
    methods: methods(joint).filter((m) => /break|impulse|force|torque/i.test(m)),
  };
});

// 6. Continuous force and torque.
probe("force", () => {
  const world = base();
  const b = box(world, V(0, 0, 0));
  const spin = box(world, V(5, 0, 0));
  for (let i = 0; i < 60; i++) {
    b.addForce(V(0, 9.81, 0), true);
    spin.addTorque(V(0, 2, 0), true);
    world.step();
  }
  return { y: Number(b.translation().y.toFixed(3)), spinY: Number(spin.angvel().y.toFixed(3)) };
});

// 7. Restitution, with gravity. Ground top at y = 0; a 0.9 ball dropped from 2.
probe("restitution", () => {
  const world = base(GRAVITY);
  const ground = world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
  world.createCollider(RAPIER.ColliderDesc.cuboid(5, 0.1, 5).setTranslation(0, -0.1, 0).setRestitution(0.9), ground);
  const ball = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0, 2, 0));
  world.createCollider(RAPIER.ColliderDesc.ball(0.3).setRestitution(0.9), ball);
  let touched = false;
  let apex = 0;
  let lowest = 2;
  for (let i = 0; i < 300; i++) {
    world.step();
    const y = ball.translation().y;
    lowest = Math.min(lowest, y);
    if (!touched && y < 0.45) touched = true;
    if (touched) apex = Math.max(apex, y);
  }
  return { touched, firstBounceApex: Number(apex.toFixed(2)), lowest: Number(lowest.toFixed(2)), droppedFrom: 2 };
});

// 8. Per-pair filtering with collision groups, with gravity.
probe("collision-groups", () => {
  const world = base(GRAVITY);
  const ground = world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
  world.createCollider(RAPIER.ColliderDesc.cuboid(5, 0.1, 5).setTranslation(0, -0.1, 0).setCollisionGroups(0x00010001), ground);
  const collides = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(-1, 2, 0));
  world.createCollider(RAPIER.ColliderDesc.ball(0.3).setCollisionGroups(0x00010001), collides);
  const passes = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(1, 2, 0));
  world.createCollider(RAPIER.ColliderDesc.ball(0.3).setCollisionGroups(0x00020002), passes);
  for (let i = 0; i < 180; i++) world.step();
  return { collidesY: Number(collides.translation().y.toFixed(2)), passesY: Number(passes.translation().y.toFixed(2)) };
});

// 9. A joint from a prop to a fixed world anchor, with gravity.
probe("world-anchor", () => {
  const world = base(GRAVITY);
  const anchor = box(world, V(0, 5, 0), 0.2, false);
  const b = box(world, V(0, 4, 0), 0.2);
  const joint = world.createImpulseJoint(RAPIER.JointData.rope(1.2, V(0, 0, 0), V(0, 0, 0)), anchor, b, true);
  for (let i = 0; i < 240; i++) world.step();
  const t = b.translation();
  return { distance: Number(Math.hypot(t.x, t.y - 5, t.z).toFixed(2)), length: 1.2, exists: joint.isValid?.() ?? null };
});

// 10. Motor with an explicit max force. 2 rad/s for 2 s should give about 4 rad.
probe("motor-with-max-force", () => {
  const world = base();
  const a = box(world, V(0, 0, 0), 0.5, false);
  const b = box(world, V(2, 0, 0));
  const joint = world.createImpulseJoint(RAPIER.JointData.revolute(V(0.5, 0, 0), V(-1.5, 0, 0), V(0, 1, 0)), a, b, true);
  joint.configureMotorVelocity(2, 4);
  if (typeof joint.setMotorMaxForce === "function") joint.setMotorMaxForce(50);
  for (let i = 0; i < 120; i++) world.step();
  return {
    maxForceSupported: typeof joint.setMotorMaxForce === "function",
    radians: Number(angleAboutY(b).toFixed(3)),
    expectedAtTarget: 4,
    angularVelocity: Number(b.angvel().y.toFixed(3)),
  };
});

// 11. The full prismatic method list, so the engine task knows what it can call.
probe("prismatic-methods", () => {
  const world = base();
  const a = box(world, V(0, 0, 0), 0.1, false);
  const b = box(world, V(0, 0, 0), 0.1);
  const joint = world.createImpulseJoint(RAPIER.JointData.prismatic(V(0, 0, 0), V(0, 0, 0), V(0, 1, 0)), a, b, true);
  return { methods: methods(joint) };
});

// 12. Is addForce persistent between steps?
probe("force-persistence", () => {
  const run = (eachStep) => {
    const world = base();
    const b = box(world, V(0, 0, 0));
    if (eachStep) for (let i = 0; i < 60; i++) { b.addForce(V(0, 9.81, 0), true); world.step(); }
    else { b.addForce(V(0, 9.81, 0), true); for (let i = 0; i < 60; i++) world.step(); }
    return Number(b.translation().y.toFixed(2));
  };
  const probeBody = new RAPIER.World(V(0, 0, 0)).createRigidBody(RAPIER.RigidBodyDesc.dynamic());
  return { addedOnce: run(false), addedEachStep: run(true), resetForces: typeof probeBody.resetForces === "function", resetTorques: typeof probeBody.resetTorques === "function" };
});

// 13. A clean motor baseline: no colliders, no contacts, one fixed body and one dynamic body.
probe("motor-baseline", () => {
  const world = base();
  const fixed = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(0, 0, 0));
  world.createCollider(RAPIER.ColliderDesc.cuboid(0.1, 0.1, 0.1), fixed);
  const spin = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0, 0, 0));
  world.createCollider(RAPIER.ColliderDesc.cuboid(0.5, 0.5, 0.5).setMass(1), spin);
  const joint = world.createImpulseJoint(RAPIER.JointData.revolute(V(0, 0, 0), V(0, 0, 0), V(0, 1, 0)), fixed, spin, true);
  joint.setContactsEnabled(false);
  joint.configureMotorModel?.(RAPIER.MotorModel.ForceBased);
  joint.setMotorMaxForce?.(1000);
  joint.configureMotorVelocity(2, 10);
  const trail = [];
  for (let i = 0; i < 240; i++) {
    world.step();
    if (i % 60 === 59) trail.push(Number(angleAboutY(spin).toFixed(2)));
  }
  return { radiansEachSecond: trail, angularVelocity: Number(spin.angvel().y.toFixed(2)), motorModels: Object.keys(RAPIER.MotorModel ?? {}) };
});

console.log(JSON.stringify({ rapier: RAPIER.version?.() ?? "compat", results }, null, 2));
