# Host files

These are copies of the Penteract files that this plugin's tools run on, from `src/world/play-tools/`:

```
tool-catalogue.ts       the 33 stock tools and their categories
tool-defaults.ts        the stock control panel for every tool
tool-helpers.ts         aim, link, place and cancel behind a ToolHelperHost
tool-menu.ts            the menu model: open, wrap, category, key map
tool-presets.ts         the preset store
tool-rows.ts            the stock rows merged with registered tool classes
t-key.ts                which item owns T
joint-anchors.ts        where a joint is anchored
powered-constraints.ts  the powered joint surface
```

Penteract is the source of truth. Change these in the Penteract repository, not here, and copy them again. They are
not built or tested in this repository; they import Penteract modules that are not part of it.

The editor-side binding (`src/renderer/script-bindings.ts`) and the menu panel (`src/app/App.tsx`) stay in the
Penteract repository. They are editor code, not plugin code.
