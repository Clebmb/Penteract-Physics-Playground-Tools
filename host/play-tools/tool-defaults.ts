/**
 * PP02.04 — the stock option defaults and one starter preset per tool.
 *
 * Every Garry's Mod tool shows a control panel. This module declares those settings for all 33 stock tools, with the
 * default each one starts at, and validates the whole table with the same reader a plugin's `tools/*.json` uses
 * (`normaliseToolContent`). A bad range, a default outside its range, a repeated choice or a ninth option therefore
 * fails here, at build time, instead of in Play.
 *
 * The starter preset is named **Starter** and holds the declared defaults. Presets are per tool in Penteract, so
 * "one starter preset per category" is one per tool, grouped by the four categories: pick any tool and its Starter
 * is already there, and the four categories each have their starters. The file body is the same
 * `penteract.tool-presets` JSON that export and import already use, so a starter can be imported through the
 * existing button with no special case.
 *
 * Labels are the stock panel's words where the panel is known (`[W]` or `[P]` in `docs/PARITY.md`); a phase's own
 * task confirms a label and range before it builds the tool, exactly as the ledger's update rule says.
 */
import {
  normaliseToolContent,
  type ScriptToolContentInput,
  type ScriptToolOptionDefinition,
} from "../scripting/script-tool-content";
import { PLAY_TOOLS, type ToolCategory } from "./tool-catalogue";
import { PRESET_FILE_FORMAT, type PresetValue } from "./tool-presets";

/** The name every starter preset carries. */
export const STARTER_PRESET = "Starter";

type OptionInput = NonNullable<ScriptToolContentInput["options"]>[number];

export interface ToolOptionData {
  readonly id: string;
  readonly category: ToolCategory;
  readonly options: readonly ScriptToolOptionDefinition[];
}

/** The stock panel, one row per tool, in `docs/PARITY.md` order. */
const STOCK_OPTIONS: Readonly<Record<string, readonly OptionInput[]>> = {
  // Constraints (11)
  weld: [
    { key: "force", label: "Force limit", type: "number", default: 0, min: 0, max: 100000, step: 100, help: "0 means no limit." },
    { key: "nail", label: "Nail mode", type: "toggle", default: false, help: "Move the props together first." },
  ],
  rope: [
    { key: "width", label: "Width", type: "number", default: 1, min: 0.1, max: 10, step: 0.1 },
    { key: "force", label: "Force limit", type: "number", default: 0, min: 0, max: 100000, step: 100 },
    { key: "material", label: "Material", type: "choice", default: "Rope", choices: ["Rope", "Cable", "Chain"] },
    { key: "colour", label: "Colour", type: "text", default: "#c9a06a", maxLength: 7 },
  ],
  axis: [
    { key: "force", label: "Force limit", type: "number", default: 0, min: 0, max: 100000, step: 100 },
    { key: "torque", label: "Torque limit", type: "number", default: 0, min: 0, max: 100000, step: 100 },
    { key: "friction", label: "Hinge friction", type: "number", default: 0, min: 0, max: 100, step: 0.5 },
    { key: "no_collide", label: "No collide", type: "toggle", default: false },
  ],
  "ball-socket": [
    { key: "force", label: "Force limit", type: "number", default: 0, min: 0, max: 100000, step: 100 },
    { key: "limits", label: "Advanced limits", type: "toggle", default: false },
    { key: "cone", label: "Cone limit", type: "number", default: 45, min: 0, max: 180, step: 1, help: "Degrees; used when advanced limits are on." },
  ],
  elastic: [
    { key: "width", label: "Width", type: "number", default: 1, min: 0.1, max: 10, step: 0.1 },
    { key: "force", label: "Force limit", type: "number", default: 0, min: 0, max: 100000, step: 100 },
    { key: "stiffness", label: "Stiffness", type: "number", default: 500, min: 1, max: 100000, step: 10 },
    { key: "damping", label: "Damping", type: "number", default: 20, min: 0, max: 10000, step: 1 },
  ],
  hydraulic: [
    { key: "speed", label: "Speed", type: "number", default: 100, min: 1, max: 1000, step: 1 },
    { key: "force", label: "Force", type: "number", default: 5000, min: 1, max: 100000, step: 100 },
    { key: "key", label: "Key binding", type: "choice", default: "E", choices: ["E", "R", "F", "G"] },
  ],
  motor: [
    { key: "speed", label: "Speed", type: "number", default: 90, min: -360, max: 360, step: 5, help: "Degrees per second; negative reverses." },
    { key: "torque", label: "Torque", type: "number", default: 5000, min: 1, max: 100000, step: 100 },
    { key: "key", label: "Key binding", type: "choice", default: "E", choices: ["E", "R", "F", "G"] },
  ],
  muscle: [
    { key: "speed", label: "Speed", type: "number", default: 10, min: 1, max: 100, step: 1 },
    { key: "force", label: "Force", type: "number", default: 5000, min: 1, max: 100000, step: 100 },
    { key: "key", label: "Key binding", type: "choice", default: "E", choices: ["E", "R", "F", "G"] },
  ],
  pulley: [
    { key: "width", label: "Width", type: "number", default: 1, min: 0.1, max: 10, step: 0.1 },
    { key: "force", label: "Force limit", type: "number", default: 0, min: 0, max: 100000, step: 100 },
    { key: "ratio", label: "Ratio", type: "number", default: 2, min: 1, max: 10, step: 0.5 },
  ],
  slider: [
    { key: "width", label: "Width", type: "number", default: 1, min: 0.1, max: 10, step: 0.1 },
    { key: "force", label: "Force limit", type: "number", default: 0, min: 0, max: 100000, step: 100 },
    { key: "limit", label: "Travel", type: "number", default: 5, min: 0.1, max: 50, step: 0.1, help: "Metres on each side." },
    { key: "friction", label: "Friction", type: "number", default: 0, min: 0, max: 100, step: 0.5 },
  ],
  winch: [
    { key: "speed", label: "Speed", type: "number", default: 10, min: 1, max: 100, step: 1 },
    { key: "force", label: "Force limit", type: "number", default: 0, min: 0, max: 100000, step: 100 },
    { key: "key", label: "Key binding", type: "choice", default: "E", choices: ["E", "R", "F", "G"] },
  ],

  // Construction (13)
  balloon: [
    { key: "lift", label: "Buoyancy", type: "number", default: 10, min: 1, max: 100, step: 1 },
    { key: "material", label: "Material", type: "choice", default: "Rubber", choices: ["Rubber", "Festive"] },
    { key: "string", label: "String length", type: "number", default: 3, min: 0.5, max: 20, step: 0.5 },
  ],
  button: [
    { key: "output", label: "Output", type: "text", default: "OnPressed", maxLength: 64 },
    { key: "delay", label: "Delay", type: "number", default: 0, min: 0, max: 10, step: 0.1, help: "Seconds before the output fires." },
    { key: "toggle", label: "Toggle", type: "toggle", default: false },
  ],
  duplicator: [
    { key: "ghost", label: "Ghost before paste", type: "toggle", default: true },
    { key: "constraints", label: "Copy constraints", type: "toggle", default: true },
  ],
  dynamite: [
    { key: "fuse", label: "Fuse", type: "number", default: 3, min: 0.5, max: 30, step: 0.5, help: "Seconds." },
    { key: "damage", label: "Damage", type: "number", default: 100, min: 0, max: 1000, step: 5 },
    { key: "radius", label: "Radius", type: "number", default: 5, min: 0.5, max: 20, step: 0.5 },
  ],
  emitter: [
    { key: "particle", label: "Particle", type: "choice", default: "Smoke", choices: ["Smoke", "Fire", "Spark"] },
    { key: "speed", label: "Speed", type: "number", default: 5, min: 0, max: 50, step: 0.5 },
    { key: "size", label: "Size", type: "number", default: 1, min: 0.1, max: 10, step: 0.1 },
    { key: "rate", label: "Particles per second", type: "number", default: 20, min: 1, max: 200, step: 1 },
  ],
  "hover-ball": [
    { key: "height", label: "Height", type: "number", default: 3, min: 0.5, max: 20, step: 0.5, help: "Metres above the surface." },
    { key: "strength", label: "Strength", type: "number", default: 20, min: 1, max: 100, step: 1 },
    { key: "key", label: "Key binding", type: "choice", default: "E", choices: ["E", "R", "F", "G"] },
  ],
  lamps: [
    { key: "colour", label: "Colour", type: "text", default: "#ffe2b0", maxLength: 7 },
    { key: "brightness", label: "Brightness", type: "number", default: 1, min: 0, max: 5, step: 0.1 },
    { key: "fov", label: "Cone angle", type: "number", default: 90, min: 10, max: 180, step: 5 },
    { key: "key", label: "Key binding", type: "choice", default: "E", choices: ["E", "R", "F", "G"] },
  ],
  light: [
    { key: "colour", label: "Colour", type: "text", default: "#ffffff", maxLength: 7 },
    { key: "brightness", label: "Brightness", type: "number", default: 1, min: 0, max: 5, step: 0.1 },
    { key: "distance", label: "Distance", type: "number", default: 10, min: 1, max: 100, step: 1 },
  ],
  "no-collide": [
    { key: "restore", label: "Restore collisions", type: "toggle", default: false, help: "On: remove the filter instead of adding it." },
  ],
  // PP03.05: one setting, in the same shape as its neighbours. The first click holds a prop, the second frees it.
  "keep-upright": [
    { key: "release", label: "Release", type: "toggle", default: false, help: "On: free the prop instead of holding it." },
  ],
  "physical-properties": [
    { key: "mass", label: "Mass", type: "number", default: 18, min: 0.1, max: 1000, step: 0.1 },
    { key: "elasticity", label: "Elasticity", type: "number", default: 0.12, min: 0, max: 1, step: 0.01 },
    { key: "friction", label: "Friction", type: "number", default: 0.72, min: 0, max: 2, step: 0.01 },
    { key: "gravity", label: "Gravity scale", type: "number", default: 1, min: -2, max: 2, step: 0.1 },
    { key: "drag", label: "Air drag", type: "number", default: 0, min: 0, max: 10, step: 0.1 },
  ],
  remover: [
    { key: "constraints", label: "Remove constraints", type: "toggle", default: true },
    { key: "effects", label: "Remove effects", type: "toggle", default: true },
  ],
  thruster: [
    { key: "force", label: "Force", type: "number", default: 1000, min: 1, max: 100000, step: 100 },
    { key: "angle", label: "Angle", type: "number", default: 0, min: -180, max: 180, step: 5, help: "Degrees away from the surface normal." },
    { key: "key", label: "Key binding", type: "choice", default: "E", choices: ["E", "R", "F", "G"] },
    { key: "toggle", label: "Toggle", type: "toggle", default: true },
    { key: "effect", label: "Effect", type: "choice", default: "Smoke", choices: ["None", "Smoke", "Fire"] },
  ],
  wheel: [
    { key: "friction", label: "Friction", type: "number", default: 1, min: 0, max: 10, step: 0.1 },
    { key: "suspension", label: "Suspension", type: "number", default: 1, min: 0, max: 10, step: 0.1 },
    { key: "power", label: "Motor power", type: "number", default: 100, min: 0, max: 10000, step: 10 },
    { key: "reverse", label: "Reverse", type: "toggle", default: false },
  ],

  // Posing (4)
  "eye-poser": [
    { key: "pitch", label: "Pitch", type: "number", default: 0, min: -89, max: 89, step: 1 },
    { key: "yaw", label: "Yaw", type: "number", default: 0, min: -180, max: 180, step: 1 },
  ],
  "face-poser": [
    { key: "expression", label: "Expression", type: "choice", default: "Neutral", choices: ["Neutral", "Happy", "Angry", "Sad"] },
    { key: "amount", label: "Amount", type: "number", default: 1, min: 0, max: 1, step: 0.05 },
  ],
  "finger-poser": [
    { key: "finger", label: "Finger", type: "choice", default: "All", choices: ["All", "Thumb", "Index", "Middle", "Ring", "Pinky"] },
    { key: "curl", label: "Curl", type: "number", default: 1, min: 0, max: 1, step: 0.05 },
  ],
  inflator: [
    { key: "part", label: "Body part", type: "choice", default: "Chest", choices: ["Head", "Chest", "Arm", "Leg"] },
    { key: "scale", label: "Scale", type: "number", default: 1.5, min: 0.5, max: 4, step: 0.1 },
  ],

  // Render (5)
  camera: [
    { key: "fov", label: "Field of view", type: "number", default: 90, min: 10, max: 180, step: 1 },
    { key: "name", label: "Name", type: "text", default: "Camera", maxLength: 40 },
  ],
  color: [
    { key: "colour", label: "Colour", type: "text", default: "#ffffff", maxLength: 7 },
    { key: "alpha", label: "Alpha", type: "number", default: 255, min: 0, max: 255, step: 1 },
  ],
  material: [
    { key: "material", label: "Material", type: "choice", default: "Default", choices: ["Default", "Wood", "Metal", "Glass", "Plastic"] },
  ],
  paint: [
    { key: "colour", label: "Colour", type: "text", default: "#ffffff", maxLength: 7 },
    { key: "radius", label: "Radius", type: "number", default: 8, min: 1, max: 128, step: 1 },
  ],
  trails: [
    { key: "start", label: "Start colour", type: "text", default: "#ffffff", maxLength: 7 },
    { key: "end", label: "End colour", type: "text", default: "#4db8ff", maxLength: 7 },
    { key: "length", label: "Length", type: "number", default: 20, min: 1, max: 100, step: 1 },
    { key: "width", label: "Width", type: "number", default: 1, min: 0.1, max: 10, step: 0.1 },
    { key: "additive", label: "Additive", type: "toggle", default: false },
  ],
};

/** The table, validated by the same reader a plugin package uses. A bad row throws at import, never in Play. */
export const TOOL_OPTIONS: readonly ToolOptionData[] = PLAY_TOOLS.map((tool) => ({
  id: tool.id,
  category: tool.category,
  options: normaliseToolContent({ options: [...(STOCK_OPTIONS[tool.id] ?? [])] }).options,
}));

/** One tool's declared options, or null for a tool the catalogue does not hold. */
export function toolOptions(toolId: string): readonly ScriptToolOptionDefinition[] | null {
  return TOOL_OPTIONS.find((tool) => tool.id === String(toolId))?.options ?? null;
}

/** The values a tool starts at: one entry per declared option. */
export function toolDefaults(toolId: string): Record<string, PresetValue> | null {
  const options = toolOptions(toolId);
  if (!options) return null;
  return Object.fromEntries(options.map((option) => [option.key, option.default]));
}

export interface StarterPreset {
  readonly tool: string;
  readonly category: ToolCategory;
  readonly name: string;
  readonly values: Readonly<Record<string, PresetValue>>;
}

/** One Starter per tool, so every category has its starters. */
export const STARTER_PRESETS: readonly StarterPreset[] = TOOL_OPTIONS.map((tool) => ({
  tool: tool.id,
  category: tool.category,
  name: STARTER_PRESET,
  values: Object.freeze(toolDefaults(tool.id) ?? {}),
}));

/** One tool's Starter as a `penteract.tool-presets` file body, ready for the existing Import button. */
export function starterPresetJson(toolId: string): string | null {
  const preset = STARTER_PRESETS.find((entry) => entry.tool === String(toolId));
  if (!preset) return null;
  return JSON.stringify(
    {
      format: PRESET_FILE_FORMAT,
      version: 1,
      tool: preset.tool,
      presets: [{ name: preset.name, values: { ...preset.values } }],
    },
    null,
    2,
  );
}
