# PP00.01 — Surface audit (2026-12-09)

This is the audit the roadmap asks for: every row of §5 of [ROADMAP.md](../ROADMAP.md), with a citation from the
working tree. It is a **code read**, not a running check. Nothing here proves a tool works; PP00.03 measures the
physics and PP01 proves the menu.

## Build pin

| Item | Value | Evidence |
| --- | --- | --- |
| Editor version | **0.1.0** | `package.json` `"version": "0.1.0"` |
| Commit | **cd6dc1d** (`cd6dc1d4c719ee76e2892999f65fcede264a61a7`), 2026-12-03 14:18:15 -0800 | `git rev-parse HEAD`, `git log -1` |
| Working tree | **dirty: 120 entries** (modified + untracked) | `git status --porcelain \| wc -l` → 120 |
| `PENTERACT_VERSION` | **0.1.0**, hand-maintained (not read from `package.json`) | `src/world/addon-dependencies.ts:214` |
| Script API | **1.4** | `src/world/scripting/api-version.ts:22` |
| Plugin API | **2**; API 1 is deprecated | `src/plugins/manifest.ts:45`, `:48`; `docs/PLUGIN-FORMAT.md:239` |

All line numbers below are working-tree lines, not committed ones. Nothing is committed.

## Verdicts

**Confirmed** = the §5 statement matches the code. **Corrected** = the code is narrower or different, and the
correction is listed in §2. **Document only** = the surface exists but this audit read its document, not its
behaviour; the behaviour check belongs to a later task.

| §5 row | What the roadmap claims | Citation | Verdict |
| --- | --- | --- | --- |
| Gun model and screen code | The model, screen and recolour can be reused; `script-gun` is a read-only reference | `src/world/weapons.ts:25` (applicator), `:27` (`script-gun`, same model), `:33` (slot 10); `src/renderer/play-weapons.ts:394` (`ToolGunRecolor`), `:395` (`ApplicatorScreen`); `src/renderer/applicator-screen.ts:13`; `src/renderer/tool-gun-recolor.ts:9` | **Corrected** (F1) |
| Tool classes and options | Class contract, ghost, 8 typed options, validation | `src/world/scripting/class-registry.ts:97`, `:122`; `src/world/scripting/script-tool-content.ts:12`, `:15`, `:16`; `src/world/scripting/script-tools.ts:75`, `:96`, `:123`, `:161` | **Confirmed** |
| Saved options | Convars per option, `saved` flag, Settings rows | `src/world/scripting/convars.ts:217` (`toolConVarName`), `:229` (`ConVarRegistry`); `src/world/scripting/script-tools.ts:75` declares them | **Confirmed** |
| Trigger routing | Primary/secondary/reload exist; only the Hand of God reaches them today | `src/renderer/play-weapons.ts:593` (Hand of God condition), `:641` (reload); `src/renderer/script-bindings.ts:2508` (`toolActive`), `:2509` (`toolSelect`), `:2519` (`toolPrimary`) | **Corrected** (F2) |
| Play tool menu | The Hand of God wheel is the only T surface | `src/app/App.tsx:2853`, `:2857`, `:2862`; `src/renderer/play-weapons.ts:624` (`KeyT`), `:731` (`tHeld`, hold-to-use) | **Corrected** (F3) |
| Constraints | 11 kinds stored, 9 live | `src/world/constraints.ts:11` (kinds), `:73` (cap 16); `src/world/prefab-physics.ts:759`; `docs/CONSTRAINTS.md` | **Corrected** (F4) |
| Duplicator | Clip format, ghost paste, one-undo commit | `src/world/duplicator.ts:30`–`:33` (512 objects, 2 MB); `src/editor/editor.ts:11107`, `:11158`, `:11182`, `:11261` | **Corrected** (F5) |
| Physics API | `ctx.physics`, `ctx.scene.connect/raycast`, gravity zones | `docs/SCRIPTING-PHYSICS.md` | **Document only** |
| Particles, materials, cameras | `ctx.fx`, `ctx.materials`, `ctx.render` exist | `src/world/scripting/api.ts:2015` (`materials`), `:2021` (`render`), `:2052` (`fx`) | **Confirmed** (existence); behaviour not run |
| Plugin tools | A `tools` contribution equips through the tool runtime | `src/plugins/manifest.ts:117`; `src/plugins/equip.ts:43`, `:68`; `src/renderer/script-bindings.ts:2470`, `:2472` | **Corrected** (F6, F7) |
| Play scripts | `scripts/*.ts` run as World scripts with declared capabilities | `src/plugins/play-scripts.ts:23`, `:54`, `:67` | **Confirmed** |
| Evidence | The progress entry format | `docs/PLUGIN-ARCHITECTURE.md` §8.1; `docs/ultimate/progress.md` | **Confirmed** |

## Corrections and findings

| # | Finding | Evidence | Owning task |
| --- | --- | --- | --- |
| F1 | The gun **screen and recolour are hard-coded** to the `script-applicator` and `script-gun` ids. A plugin weapon gets neither today, so the plugin's Tool Gun needs a declared screen/recolour flag in its weapon content, or a host change, and the built-in path must stay as it is. | `src/renderer/play-weapons.ts:394`–`:395` | PP01.01 |
| F2 | Tool routing is **Hand-of-God only**. The Script Gun has its own gun-hook dispatch, so it is not a working fallback. The plugin gun needs its own primary/secondary/reload path. | `src/renderer/play-weapons.ts:593`, `:641` | PP01.05 |
| F3 | The T wheel is a **DOM overlay** owned by the Hand of God and has a **hold-to-use** mode (`tHeld`, `tDown`). The new menu must decide press versus hold, close the wheel before it opens, and never open two surfaces. | `src/renderer/play-weapons.ts:624`, `:731`; `src/app/App.tsx:2853` | PP01.02, PP01.09 |
| F4 | Of 11 constraint kinds, **9 map to live joints**. `no-collide` and `keep-upright` are authored data only, so §2.2 rows 20 and 24 start lower than "Partly" suggests. | `src/world/prefab-physics.ts:759`; `docs/CONSTRAINTS.md` | PP03.05 |
| F5 | The duplicator is an **editor** API. It has no Play path and its library is **session-only**; `.dupe` export is the only persistent form. | `src/editor/editor.ts:11107`–`:11261`; `docs/DUPLICATOR.md` | PP05.03 |
| F6 | A plugin tool class equips as a **mode** (`toolSelect`), not as a held weapon. That supports the separate-gun design: the gun is a weapon, the 33 tools are modes. | `src/renderer/script-bindings.ts:2509` | PP01.01, PP01.08 |
| F7 | Plugin class sync runs on a **`spawnList()` read**, so registration is lazy. The menu must force the sync before it lists tools, or the first open can be empty. | `src/renderer/script-bindings.ts:2470`, `:2472` | PP01.03 |
| F8 | Every registered class becomes a Spawn row: `scriptSpawnEntries` lists all classes and `spawnTabForKind("tool")` returns `"tools"`. 33 modes would show 33 rows without the mode flag. | `src/world/scripting/script-spawns.ts:31`, `:56` | PP01.08 |

## What this audit did not do

- No app, Play session or browser run. No menu was seen, no tool was clicked, no physics was measured.
- No Rapier harness. Joint motors, limits, break force, continuous force, per-pair filtering, restitution, ragdoll
  bones, Play paint and trails are **not measured** here; PP00.03 owns that.
- No package was built or installed; PP00.05 and PP00.06 own that.
- Row 8 and the behaviour half of row 9 are document-confirmed only.
- The tree is dirty (120 entries). A later commit will move every line number in this file.
