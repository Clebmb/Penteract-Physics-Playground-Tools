// Reads the Physics Playground roadmap and prints completion bars per phase and overall.
// Documentation only: it never edits a file. Run from the repository root:
//   node .plugins/PhysicsPlayground/scripts/status.mjs
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const text = readFileSync(join(root, "ROADMAP.md"), "utf8");

const phases = [];
let current = null;
const head = /^#### (PP\d\d) — (.+?) \((\d+)(?:,\s*[^)]*)?\)\s*$/;
const task = /^- \[( |x|X)\] \*\*(PP\d\d)\.(\d\d)\b/;

for (const line of text.split(/\r?\n/)) {
  const h = head.exec(line);
  if (h) {
    current = { id: h[1], name: h[2].trim(), declared: Number(h[3]), done: 0, total: 0, tasks: [] };
    phases.push(current);
    continue;
  }
  const t = task.exec(line);
  if (t && current) {
    const done = t[1].toLowerCase() === "x";
    current.total++;
    if (done) current.done++;
    current.tasks.push({ id: `${t[2]}.${t[3]}`, done });
  }
}

const pct = (d, t) => (t ? (1000 * d) / t / 10 : 0);
const WIDTH = 18;
const bar = (p) => {
  const filled = Math.max(0, Math.min(WIDTH, Math.round((p / 100) * WIDTH)));
  return "█".repeat(filled) + "░".repeat(WIDTH - filled);
};
const num = (v, n) => String(v).padStart(n);
const dec = (p) => p.toFixed(1);
const pad = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s.padEnd(n));

const done = phases.reduce((sum, p) => sum + p.done, 0);
const total = phases.reduce((sum, p) => sum + p.total, 0);
const overall = pct(done, total);
const next = phases.flatMap((p) => p.tasks).find((t) => !t.done);

console.log("Penteract Physics Playground Tools — roadmap status (task counts, not effort)");
console.log("");
console.log(`OVERALL ${bar(overall)} ${num(dec(overall), 5)}%  ${num(done, 3)}/${total}`);
console.log("");
for (const p of phases) {
  const share = pct(p.done, p.total);
  const note = p.total === p.declared ? "" : `  (heading says ${p.declared})`;
  console.log(`${p.id} ${pad(p.name, 34)} ${bar(share)} ${num(dec(share), 5)}%  ${num(p.done, 2)}/${num(p.total, 2)}${note}`);
}
console.log("");
console.log(next ? `NEXT: ${next.id}` : "NEXT: none. Every task is ticked.");
const mismatch = phases.filter((p) => p.total !== p.declared);
if (mismatch.length) {
  console.log(`WARNING: phase counts disagree with the headings: ${mismatch.map((p) => p.id).join(", ")}.`);
}
