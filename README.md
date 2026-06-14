# Voice Memo To Working Spec

A small proof app that turns messy voice memo text into a product brief, acceptance criteria, implementation plan, risks, assumptions, and a scaffold outline.

It is built as a GitHub-ready artifact for Forward Deployed Engineer, Applied AI Engineer, AI Product Engineer, Solutions Engineer, and customer-facing AI builder roles.

![Voice Memo To Working Spec screenshot](docs/app-screenshot.png)

## What It Does

- Accepts rough voice memo transcript text
- Extracts product shape with a deterministic local parser
- Generates a working product brief
- Produces acceptance criteria and implementation steps
- Surfaces risks, constraints, and assumptions
- Outputs a repo scaffold outline
- Exports Markdown and JSON
- Runs with no dependencies and no paid APIs

## Quick Start

```bash
npm run dev
```

Open:

```text
http://localhost:4174
```

Run the CLI parser:

```bash
npm run parse
```

Run the smoke check:

```bash
npm run check
```

Parse a plain text memo:

```bash
npm run parse:file -- path/to/memo.txt
```

Parse as JSON:

```bash
npm run parse:file -- path/to/memo.txt --json
```

## Demo Flow

1. Load a sample memo.
2. Click `Generate spec`.
3. Review the brief, criteria, plan, and scaffold tabs.
4. Copy Markdown or JSON from the export tab.
5. Run `npm run parse` to prove the same engine works from the CLI.

## Project Shape

```text
index.html                 Browser app shell
src/app.js                 UI state and rendering
src/spec-engine.js         Deterministic memo-to-spec parser
src/styles.css             Product UI
data/sample-memos.js       Browser demo data
data/sample-memos.json     CLI demo data
scripts/parse-memo.mjs     CLI parser
scripts/serve.mjs          Zero-dependency local server
scripts/check.mjs          Smoke check
docs/product-brief.md      Product and role-positioning brief
docs/sample-output.md      Example generated output
docs/app-screenshot.png    App screenshot
```

## Why This Is FDE-Shaped

The core motion is field work: ambiguous human context becomes a concrete build surface.

This project demonstrates:

- discovery-to-spec translation
- practical product judgment
- uncertainty handling
- implementation planning
- customer-facing technical communication
- local-first prototyping
- clean handoff artifacts

## No Paid API Requirement

The v0 uses deterministic parsing only. A future version could add model-backed extraction or audio transcription, but the proof works offline after cloning.

## Positioning Line

I turn messy workflow signal into working software shape.
