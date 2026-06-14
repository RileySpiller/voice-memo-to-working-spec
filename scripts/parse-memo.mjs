import { readFile } from "node:fs/promises";
import { parseMemoRecord, generateWorkingSpec } from "../src/spec-engine.js";

const inputPath = process.argv[2];
const format = process.argv.includes("--json") ? "json" : "markdown";

if (!inputPath) {
  console.error("Usage: npm run parse:file -- path/to/memo.txt [--json]");
  process.exit(1);
}

const raw = await readFile(inputPath, "utf8");
const records = loadRecords(raw, inputPath);
const parsed = records.map((record) => {
  if (typeof record === "string") {
    return {
      id: "memo",
      label: "Working Spec",
      text: record,
      spec: generateWorkingSpec(record)
    };
  }

  return parseMemoRecord(record);
});

if (format === "json") {
  console.log(JSON.stringify(parsed, null, 2));
} else {
  console.log(parsed.map((record) => record.spec.markdown).join("\n\n---\n\n"));
}

function loadRecords(raw, path) {
  if (path.endsWith(".json")) {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [parsed];
  }

  return [raw];
}
