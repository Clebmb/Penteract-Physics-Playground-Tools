/**
 * Penteract Physics Playground Tools — the typed plugin entry.
 * `plugin:validate` checks this against the generated declarations. The tool scripts arrive in PP02; this file
 * documents the package and logs that its payload loaded.
 */
import { definePlugin } from "penteract-plugin";

export default definePlugin({
  api: 2,
  contributes: {
    scripts: [],
  },
  onStart(ctx) {
    ctx.log("Physics Playground Tools 0.1.0 ready");
  },
});
