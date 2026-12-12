# Presets — the JSON format, and the Starter preset

Written 2026-12-12 for PP02.04. The menu keeps named presets per tool in this browser, under the editor's Play
preferences. **Default** is not a stored preset: it always means "the values the tool declares", cannot be renamed or
deleted, and is never exported. The **Starter** preset is a normal preset that holds those declared values, so a
player can see the feature and edit it.

## One tool's presets as a file

```json
{
  "format": "penteract.tool-presets",
  "version": 1,
  "tool": "physicsplayground:rope",
  "presets": [
    {
      "name": "Starter",
      "values": { "width": 1, "force": 0, "material": "Rope", "colour": "#c9a06a" }
    }
  ]
}
```

| Field | Rule |
| --- | --- |
| `format` | Always `penteract.tool-presets`. |
| `version` | `1`. A later version may add fields; a reader ignores what it does not know. |
| `tool` | The class id the presets belong to. Importing a file into another tool is refused per value. |
| `presets` | 1–32 entries. An entry without a name or with a name longer than 40 characters is refused with a sentence. |
| `name` | `Default` is refused: it is built in. Any other name replaces an existing preset with the same name in any case. |
| `values` | One entry per option key. A value outside its declared range, choice list or length is refused; an unknown key is ignored. |

A file may also be a bare array of presets; the reader accepts both. Export writes the object above with two-space
indentation, so a preset file diffs readably in version control.

## Where the values come from

`src/world/play-tools/tool-defaults.ts` declares every stock tool's control-panel settings and their defaults, and
validates the whole table with `normaliseToolContent` when the module loads. The same values are shipped in the
package's `tools/**.json`, and `tests/physicsplayground-tools.test.ts` fails if the two disagree. `Starter` is built
from `toolDefaults(id)` and handed to the store as the file body above, so it travels the same validator as an
imported file.
