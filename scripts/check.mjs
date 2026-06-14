import { access, readFile } from "node:fs/promises";
import { parseMemoRecord } from "../src/spec-engine.js";

const requiredFiles = [
  "index.html",
  "src/app.js",
  "src/spec-engine.js",
  "src/styles.css",
  "data/sample-memos.js",
  "data/sample-memos.json",
  "scripts/parse-memo.mjs",
  "scripts/serve.mjs",
  "docs/product-brief.md",
  "docs/app-screenshot.png",
  "README.md",
  "LICENSE"
];

for (const file of requiredFiles) {
  await access(file);
}

const html = await readFile("index.html", "utf8");
const packageJson = JSON.parse(await readFile("package.json", "utf8"));
const samples = JSON.parse(await readFile("data/sample-memos.json", "utf8"));
const parsed = samples.map(parseMemoRecord);

assert(html.includes("Voice Memo To Working Spec"), "App title is missing.");
assert(packageJson.scripts.dev, "Missing dev script.");
assert(packageJson.scripts.parse, "Missing parse script.");
assert(packageJson.scripts.check, "Missing check script.");
assert(parsed.length >= 3, "Expected at least three sample memos.");

for (const record of parsed) {
  assert(record.spec.productBrief.title, `Missing title for ${record.id}.`);
  assert(record.spec.acceptanceCriteria.length >= 5, `Too few criteria for ${record.id}.`);
  assert(record.spec.implementationPlan.length >= 5, `Too few plan steps for ${record.id}.`);
  assert(record.spec.scaffold.length >= 8, `Scaffold too small for ${record.id}.`);
  assert(record.spec.markdown.includes("## Acceptance Criteria"), `Markdown missing criteria for ${record.id}.`);
}

console.log(`Checked ${requiredFiles.length} files and parsed ${parsed.length} sample memos.`);

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}
