/**
 * PP03.01 — the click point becomes the joint's own anchor.
 *
 * A Rapier joint holds two local frames together. If both frames sit at the centre of a prop, two props that are not
 * already touching are pulled into one another the moment the joint is made — the bug that broke the PP02.02 test.
 * Garry's Mod's tools pin the point you clicked, so this turns a world point and a body pose into that body's local
 * anchor, and the host hands it to `connectScript`.
 */
import type { Vec3 } from "../octree";
import type { JointOptions } from "../scripting/physics-ops";

export interface BodyPose {
  readonly translation: { readonly x: number; readonly y: number; readonly z: number };
  readonly rotation: { readonly x: number; readonly y: number; readonly z: number; readonly w: number };
}

const finite = (value: number): number => (Number.isFinite(value) ? value : 0);

/** The world point in the body's own frame: rotate (point − centre) by the inverse rotation. */
export function localAnchor(point: Vec3, pose: BodyPose): Vec3 {
  const dx = finite(point[0] - pose.translation.x);
  const dy = finite(point[1] - pose.translation.y);
  const dz = finite(point[2] - pose.translation.z);
  const { x, y, z, w } = pose.rotation;
  const length = Math.hypot(x, y, z, w) || 1;
  // The inverse of a unit quaternion is its conjugate; a non-unit pose is normalised first.
  const ix = -x / length, iy = -y / length, iz = -z / length, iw = w / length;
  const tx = 2 * (iy * dz - iz * dy);
  const ty = 2 * (iz * dx - ix * dz);
  const tz = 2 * (ix * dy - iy * dx);
  return [
    dx + iw * tx + (iy * tz - iz * ty),
    dy + iw * ty + (iz * tx - ix * tz),
    dz + iw * tz + (ix * ty - iy * tx),
  ];
}

/** The distance between two click points: the rope's rest length, so a rope never pulls on the click. */
export function clickDistance(a: Vec3, b: Vec3): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

/** What the host hands to `normaliseJoint`: the joint kind plus the two clicked anchors. */
export interface LinkJointOptions {
  readonly kind: JointOptions["kind"];
  readonly pointA: Vec3;
  readonly pointB: Vec3;
  readonly poseA: BodyPose;
  /** Null when the second click is the world: `pointB` is then a world offset from body A's centre. */
  readonly poseB: BodyPose | null;
  readonly axis?: Vec3;
  /** Overrides the click distance; a rope usually wants the click distance. */
  readonly length?: number;
}

/** The joint spec for two clicked points: both anchors are the clicks, and the length is the gap between them. */
export function linkJoint(options: LinkJointOptions): {
  kind: JointOptions["kind"];
  anchorA: Vec3;
  anchorB: Vec3;
  axis: Vec3;
  length: number;
} {
  const { pointA, pointB, poseA, poseB } = options;
  const axisLength = options.axis ? Math.hypot(...options.axis) : 0;
  return {
    kind: options.kind,
    anchorA: localAnchor(pointA, poseA),
    anchorB: poseB
      ? localAnchor(pointB, poseB)
      : [pointB[0] - poseA.translation.x, pointB[1] - poseA.translation.y, pointB[2] - poseA.translation.z],
    axis: options.axis && axisLength > 1e-6
      ? [options.axis[0] / axisLength, options.axis[1] / axisLength, options.axis[2] / axisLength]
      : [0, 1, 0],
    length: options.length ?? Math.max(0.1, clickDistance(pointA, pointB)),
  };
}
