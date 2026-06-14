const capabilityPacks = [
  {
    id: "intake",
    label: "Intake",
    words: ["paste", "transcript", "memo", "note", "capture", "call"],
    features: ["Memo input", "Transcript cleanup", "Source note preservation"]
  },
  {
    id: "extraction",
    label: "Signal extraction",
    words: ["detect", "extract", "turns", "capture", "identify", "criteria"],
    features: ["Signal detector", "Structured spec generator", "Acceptance criteria builder"]
  },
  {
    id: "planning",
    label: "Planning",
    words: ["implementation", "plan", "scaffold", "file", "roadmap", "junior engineer"],
    features: ["Implementation phases", "File scaffold", "Engineering handoff"]
  },
  {
    id: "risk",
    label: "Risk handling",
    words: ["risk", "missing", "confidence", "assumption", "weak", "auth"],
    features: ["Assumption list", "Missing evidence tracker", "Risk flags"]
  },
  {
    id: "workflow",
    label: "Workflow",
    words: ["workflow", "owner", "handoff", "customer", "support", "sales", "demo"],
    features: ["Workflow map", "Owner routing", "Next-action queue"]
  },
  {
    id: "export",
    label: "Export",
    words: ["paste", "shared doc", "json", "markdown", "copy", "handoff"],
    features: ["Markdown export", "JSON export", "Shareable brief"]
  }
];

const rolePacks = [
  {
    role: "Forward Deployed Engineer",
    words: ["customer", "enterprise", "field", "workflow", "support", "owner", "stakeholder"]
  },
  {
    role: "Applied AI Engineer",
    words: ["llm", "ai", "deterministic", "transcript", "extraction", "classification"]
  },
  {
    role: "AI Product Engineer",
    words: ["product", "spec", "acceptance", "implementation", "v0", "builder"]
  },
  {
    role: "Solutions Engineer",
    words: ["demo", "buyer", "sales", "discovery", "objections", "success metrics"]
  }
];

const weakWords = ["maybe", "probably", "weak", "assume", "assumption", "later", "could"];

export function generateWorkingSpec(input, options = {}) {
  const memo = normalizeText(input || "");
  const sentences = splitSentences(memo);
  const lowerMemo = memo.toLowerCase();
  const title = options.title || inferTitle(sentences, lowerMemo);
  const roleFit = inferRoleFit(lowerMemo);
  const capabilities = inferCapabilities(lowerMemo);
  const user = inferPrimaryUser(sentences, lowerMemo);
  const problem = inferProblem(sentences);
  const outcome = inferOutcome(sentences);
  const constraints = inferConstraints(sentences, lowerMemo);
  const assumptions = inferAssumptions(sentences, lowerMemo);
  const risks = inferRisks(sentences, lowerMemo, assumptions);
  const features = unique(capabilities.flatMap((capability) => capability.features));
  const acceptanceCriteria = buildAcceptanceCriteria({
    title,
    user,
    features,
    constraints,
    assumptions,
    risks,
    lowerMemo
  });
  const implementationPlan = buildImplementationPlan(features, constraints, lowerMemo);
  const scaffold = buildScaffold(title, capabilities, lowerMemo);
  const productBrief = {
    title,
    oneLiner: `${title} turns rough spoken notes into a concrete working spec a builder can act on.`,
    primaryUser: user,
    problem,
    outcome,
    roleFit,
    confidence: scoreConfidence(sentences, assumptions, capabilities),
    sourceSignals: pickSourceSignals(sentences)
  };

  return {
    generatedAt: new Date().toISOString(),
    productBrief,
    capabilities: capabilities.map(({ id, label }) => ({ id, label })),
    features,
    constraints,
    assumptions,
    risks,
    acceptanceCriteria,
    implementationPlan,
    scaffold,
    markdown: toMarkdown({
      productBrief,
      capabilities,
      features,
      constraints,
      assumptions,
      risks,
      acceptanceCriteria,
      implementationPlan,
      scaffold
    })
  };
}

export function parseMemoRecord(record) {
  const spec = generateWorkingSpec(record.text, { title: record.label });
  return {
    id: record.id || slugify(spec.productBrief.title),
    label: record.label || spec.productBrief.title,
    roleSignal: record.roleSignal || spec.productBrief.roleFit[0]?.role || "AI Product Engineer",
    text: record.text,
    spec
  };
}

export function toMarkdown(spec) {
  const lines = [
    `# ${spec.productBrief.title}`,
    "",
    "## Product Brief",
    `- One-liner: ${spec.productBrief.oneLiner}`,
    `- Primary user: ${stripFinalPunctuation(spec.productBrief.primaryUser)}`,
    `- Problem: ${spec.productBrief.problem}`,
    `- Desired outcome: ${spec.productBrief.outcome}`,
    `- Confidence: ${spec.productBrief.confidence}/100`,
    "",
    "## Role Signal",
    ...spec.productBrief.roleFit.map((item) => `- ${item.role}: ${item.score}/100`),
    "",
    "## Core Capabilities",
    ...spec.capabilities.map((item) => `- ${item.label}`),
    "",
    "## Acceptance Criteria",
    ...spec.acceptanceCriteria.map((item) => `- [ ] ${item}`),
    "",
    "## Implementation Plan",
    ...spec.implementationPlan.map((item, index) => `${index + 1}. ${item}`),
    "",
    "## Risks And Assumptions",
    ...unique([...spec.risks, ...spec.assumptions]).map((item) => `- ${item}`),
    "",
    "## Scaffold Outline",
    "```text",
    ...spec.scaffold,
    "```"
  ];

  return lines.join("\n");
}

function normalizeText(text) {
  return text.replace(/\s+/g, " ").trim();
}

function splitSentences(text) {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

function inferTitle(sentences, lowerMemo) {
  const patterns = [
    /need (?:a|an|the)?\s*([^.!?]{8,70})/i,
    /build (?:a|an|the)?\s*([^.!?]{8,70})/i,
    /tool where ([^.!?]{8,70})/i,
    /app (?:that|where|for)\s*([^.!?]{8,70})/i
  ];

  for (const sentence of sentences.slice(0, 5)) {
    for (const pattern of patterns) {
      const match = sentence.match(pattern);
      if (match?.[1]) return titleCase(cleanTitle(match[1]));
    }
  }

  if (lowerMemo.includes("demo")) return "Discovery Memo Demo Builder";
  if (lowerMemo.includes("support")) return "Support Note Triage Spec";
  if (lowerMemo.includes("voice") || lowerMemo.includes("memo")) return "Voice Memo To Working Spec";
  return "Working Spec Generator";
}

function cleanTitle(text) {
  return text
    .replace(/\bwhere\b.*$/i, "")
    .replace(/\bthat\b.*$/i, "")
    .replace(/\bshould\b.*$/i, "")
    .replace(/\bfor v0\b.*$/i, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 64);
}

function titleCase(text) {
  const small = new Set(["a", "an", "and", "for", "of", "the", "to", "with"]);
  return text
    .split(" ")
    .map((word, index) => {
      const clean = word.toLowerCase();
      if (index > 0 && small.has(clean)) return clean;
      return clean.charAt(0).toUpperCase() + clean.slice(1);
    })
    .join(" ");
}

function inferRoleFit(lowerMemo) {
  return rolePacks
    .map((pack) => {
      const hits = pack.words.filter((word) => lowerMemo.includes(word)).length;
      return {
        role: pack.role,
        score: Math.min(100, 35 + hits * 13)
      };
    })
    .sort((a, b) => b.score - a.score);
}

function inferCapabilities(lowerMemo) {
  const matches = capabilityPacks.filter((pack) => {
    return pack.words.some((word) => lowerMemo.includes(word));
  });

  if (!matches.find((pack) => pack.id === "intake")) matches.unshift(capabilityPacks[0]);
  if (!matches.find((pack) => pack.id === "extraction")) matches.push(capabilityPacks[1]);
  return matches;
}

function inferPrimaryUser(sentences, lowerMemo) {
  const userSentence = sentences.find((sentence) => {
    const lower = sentence.toLowerCase();
    return lower.includes("user") || lower.includes("users are") || lower.includes("main user");
  });

  if (userSentence) {
    return cleanClause(userSentence.replace(/^(the )?(main )?users? (are|is)\s*/i, ""));
  }

  if (lowerMemo.includes("solutions engineer")) return "Solutions engineer after a discovery call";
  if (lowerMemo.includes("support")) return "Support lead triaging customer escalation notes";
  if (lowerMemo.includes("builder")) return "Builder turning a rough call memo into a scoped build plan";
  return "Customer-facing builder working from messy notes";
}

function inferProblem(sentences) {
  const sentence = findSentenceByPriority(sentences, ["disappear", "scattered", "hard", "problem", "angry", "rough", "messy"]);
  return sentence ? cleanClause(sentence) : "Useful context is trapped in messy spoken notes and takes too long to convert into implementation-ready work.";
}

function inferOutcome(sentences) {
  const sentence = findSentenceByPriority(sentences, ["success is", "success metrics", "outcome", "under", "hand", "easy to paste", "make a clear", "should give", "should capture", "the output should"]);
  return sentence ? cleanClause(sentence) : "A concise spec, checklist, plan, and scaffold that can start implementation immediately.";
}

function inferConstraints(sentences, lowerMemo) {
  const constraints = [];
  const constraintSentence = findSentence(sentences, ["no paid", "browser", "local", "no auth", "v0", "deterministic", "no external"]);

  if (constraintSentence) constraints.push(cleanClause(constraintSentence));
  if (lowerMemo.includes("no paid api") || lowerMemo.includes("no external paid")) constraints.push("No external paid APIs for v0.");
  if (lowerMemo.includes("browser-only") || lowerMemo.includes("browser only")) constraints.push("Browser-only first version.");
  if (lowerMemo.includes("local")) constraints.push("Must run locally for demo and review.");
  if (lowerMemo.includes("deterministic")) constraints.push("Use deterministic parsing before introducing model calls.");
  if (!constraints.length) constraints.push("Keep v0 small, local, and easy to inspect.");

  return unique(constraints);
}

function inferAssumptions(sentences, lowerMemo) {
  const assumptions = sentences
    .filter((sentence) => weakWords.some((word) => sentence.toLowerCase().includes(word)))
    .map(cleanClause)
    .slice(0, 4);

  if (lowerMemo.includes("later")) assumptions.push("Future integrations are useful but not required for v0.");
  if (!assumptions.length) assumptions.push("Input quality will vary, so the app should expose what it inferred.");
  return unique(assumptions);
}

function inferRisks(sentences, lowerMemo, assumptions) {
  const risks = sentences
    .filter((sentence) => {
      const lower = sentence.toLowerCase();
      return lower.includes("risk is") || lower.startsWith("risk:") || lower.startsWith("the risk");
    })
    .map(cleanClause);

  if (lowerMemo.includes("missing")) risks.push("The memo may omit evidence needed for confident routing.");
  if (lowerMemo.includes("pretending") || assumptions.length) risks.push("The parser may overstate certainty unless assumptions remain visible.");
  if (!risks.length) risks.push("A deterministic parser can miss nuance that a human or later LLM pass would catch.");
  return unique(risks).slice(0, 5);
}

function buildAcceptanceCriteria(context) {
  const criteria = [
    "User can paste a messy voice memo transcript and generate a structured spec without signing in.",
    `Output includes a product brief for ${stripFinalPunctuation(context.user)}.`,
    "Output includes acceptance criteria, implementation plan, risks, assumptions, and scaffold outline.",
    "Every generated spec preserves the original memo as inspectable source context.",
    "The app exposes confidence, constraints, and missing assumptions instead of hiding uncertainty."
  ];

  if (context.constraints.some((item) => item.toLowerCase().includes("no external"))) {
    criteria.push("The default demo works with no external paid API calls.");
  }

  if (context.features.some((feature) => feature.toLowerCase().includes("export"))) {
    criteria.push("User can export the generated spec as Markdown and JSON.");
  }

  return unique(criteria).slice(0, 8);
}

function buildImplementationPlan(features, constraints, lowerMemo) {
  const plan = [
    "Create a local data model for memo, extracted signals, generated spec, and export formats.",
    "Build deterministic extraction for problem, user, outcome, constraints, assumptions, and risks.",
    "Render the generated spec as editable product sections in the browser app.",
    "Add Markdown and JSON export so the output can move into docs, GitHub issues, or implementation tickets.",
    "Add a CLI parser and smoke check to prove the engine works outside the UI."
  ];

  if (features.some((feature) => feature.toLowerCase().includes("owner"))) {
    plan.splice(3, 0, "Add routing fields for owner, urgency, and missing evidence.");
  }

  if (constraints.some((item) => item.toLowerCase().includes("auth")) || lowerMemo.includes("crm")) {
    plan.push("Park auth, CRM, and account sync as clear extension points after v0.");
  }

  return unique(plan);
}

function buildScaffold(title, capabilities, lowerMemo) {
  const slug = slugify(title);
  const lines = [
    `${slug}/`,
    "  index.html",
    "  package.json",
    "  src/",
    "    app.js",
    "    spec-engine.js",
    "    styles.css",
    "  data/",
    "    sample-memos.json",
    "  scripts/",
    "    parse-memo.mjs",
    "    check.mjs",
    "    serve.mjs",
    "  docs/",
    "    product-brief.md"
  ];

  if (capabilities.some((capability) => capability.id === "workflow")) {
    lines.splice(8, 0, "    workflow-map.json");
  }

  if (lowerMemo.includes("crm") || lowerMemo.includes("salesforce")) {
    lines.push("  integrations/");
    lines.push("    crm-adapter.stub.js");
  }

  return lines;
}

function scoreConfidence(sentences, assumptions, capabilities) {
  let score = 58;
  score += Math.min(18, sentences.length * 2);
  score += Math.min(18, capabilities.length * 3);
  score -= Math.min(20, assumptions.length * 4);
  return Math.max(35, Math.min(95, score));
}

function pickSourceSignals(sentences) {
  return sentences
    .filter((sentence) => sentence.length > 20)
    .slice(0, 4)
    .map(cleanClause);
}

function findSentence(sentences, needles) {
  return sentences.find((sentence) => {
    const lower = sentence.toLowerCase();
    return needles.some((needle) => lower.includes(needle));
  });
}

function findSentenceByPriority(sentences, needles) {
  for (const needle of needles) {
    const sentence = sentences.find((item) => item.toLowerCase().includes(needle));
    if (sentence) return sentence;
  }

  return null;
}

function cleanClause(text) {
  return text
    .replace(/\s+/g, " ")
    .replace(/^okay[, ]*/i, "")
    .trim()
    .replace(/[.;]+$/, ".");
}

function stripFinalPunctuation(text) {
  return text.replace(/[.!?]+$/, "");
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 50) || "working-spec";
}

function unique(items) {
  return [...new Set(items.filter(Boolean))];
}
