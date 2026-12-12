/**
 * PP01.02 — the 33 stock Garry's Mod tools as menu content.
 *
 * Data only: the menu reads it, and PP02.03's test checks that every id in `docs/PARITY.md` exists here with the
 * right category counts (11 / 13 / 4 / 5). A tool's own phase replaces its hint with the real behaviour text.
 */
export const TOOL_CATEGORIES = ["Constraints", "Construction", "Posing", "Render"] as const;
export type ToolCategory = (typeof TOOL_CATEGORIES)[number];

export interface PlayTool {
  readonly id: string;
  readonly name: string;
  readonly category: ToolCategory;
  /** One line, shown beside the name in the menu. */
  readonly hint: string;
}

export const PLAY_TOOLS: readonly PlayTool[] = [
  { id: "weld", name: "Weld", category: "Constraints", hint: "Fix two props together." },
  { id: "rope", name: "Rope", category: "Constraints", hint: "Tie two props with a rope." },
  { id: "axis", name: "Axis", category: "Constraints", hint: "Hinge two props on an axle." },
  { id: "ball-socket", name: "Ball Socket", category: "Constraints", hint: "Join two props at a free joint." },
  { id: "elastic", name: "Elastic", category: "Constraints", hint: "Join two props with a spring." },
  { id: "hydraulic", name: "Hydraulic", category: "Constraints", hint: "Push and pull on a key." },
  { id: "motor", name: "Motor", category: "Constraints", hint: "Turn a prop at a set speed." },
  { id: "muscle", name: "Muscle", category: "Constraints", hint: "Move two props closer on a key." },
  { id: "pulley", name: "Pulley", category: "Constraints", hint: "A fixed wheel with a band on each side; the side that goes down lifts the other, and the total holds." },
  { id: "slider", name: "Slider", category: "Constraints", hint: "Let a prop slide on one axis." },
  { id: "winch", name: "Winch", category: "Constraints", hint: "Wind a rope in and out." },
  { id: "balloon", name: "Balloon", category: "Construction", hint: "Lift a prop with a balloon." },
  { id: "button", name: "Button", category: "Construction", hint: "Press to fire an output." },
  { id: "duplicator", name: "Duplicator", category: "Construction", hint: "Copy and paste a set of props." },
  { id: "dynamite", name: "Dynamite", category: "Construction", hint: "Explode after a fuse." },
  { id: "emitter", name: "Emitter", category: "Construction", hint: "Spray particles." },
  { id: "hover-ball", name: "Hover Ball", category: "Construction", hint: "Hold a prop above the ground." },
  { id: "lamps", name: "Lamps", category: "Construction", hint: "Light a prop's surroundings." },
  { id: "light", name: "Light", category: "Construction", hint: "Place a light." },
  { id: "no-collide", name: "No-Collide", category: "Construction", hint: "Stop two props touching." },
  // An extra this plugin adds (PP03.05): not one of the 33 stock tools, kept in Constraints where a user looks.
  { id: "keep-upright", name: "Keep Upright", category: "Constraints", hint: "Hold a prop upright against a knock." },
  { id: "physical-properties", name: "Physical Properties", category: "Construction", hint: "Change mass, bounce and friction." },
  { id: "remover", name: "Remover", category: "Construction", hint: "Delete a prop." },
  { id: "thruster", name: "Thruster", category: "Construction", hint: "Push a prop with a force." },
  { id: "wheel", name: "Wheel", category: "Construction", hint: "Add a turning wheel." },
  { id: "eye-poser", name: "Eye Poser", category: "Posing", hint: "Aim a ragdoll's eyes." },
  { id: "face-poser", name: "Face Poser", category: "Posing", hint: "Change a face." },
  { id: "finger-poser", name: "Finger Poser", category: "Posing", hint: "Bend fingers." },
  { id: "inflator", name: "Inflator", category: "Posing", hint: "Make a body fat or thin." },
  { id: "camera", name: "Camera", category: "Render", hint: "Watch through a camera." },
  { id: "color", name: "Color", category: "Render", hint: "Paint a prop one colour." },
  { id: "material", name: "Material", category: "Render", hint: "Change a prop's material." },
  { id: "paint", name: "Paint", category: "Render", hint: "Paint on a surface." },
  { id: "trails", name: "Trails", category: "Render", hint: "Leave a coloured trail." },
];

/** The tools in one category, in catalogue order. */
export function toolsInCategory(category: ToolCategory): PlayTool[] {
  return PLAY_TOOLS.filter((tool) => tool.category === category);
}
