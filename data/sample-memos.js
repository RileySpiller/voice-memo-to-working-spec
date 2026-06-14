export const sampleMemos = [
  {
    id: "field-intake",
    label: "Field intake surface",
    roleSignal: "AI Product Engineer",
    text: `Okay messy note. I keep getting voice memos after client calls and they are full of good signal, but they disappear. I need a little internal tool where I can paste the transcript, choose a project type, and it turns the ramble into a working spec. The first version should be browser-only, no paid API, and it should give me a product brief, acceptance criteria, implementation plan, risks, and file scaffold. It should make assumptions visible instead of pretending it knows everything. The main user is a builder after a call who needs to move fast without losing nuance. Success is that I can paste a five minute memo and hand a junior engineer a usable starting point in under ten minutes.`
  },
  {
    id: "support-triage",
    label: "Support escalation triage",
    roleSignal: "Forward Deployed Engineer",
    text: `Customer success keeps sending scattered Slack notes about angry enterprise customers. Need a small triage app. Paste the rough note, detect urgency, impacted account, suspected product area, what evidence is missing, and the next owner. Make a clear acceptance checklist. Should run locally for demo, no auth for v0, but show where auth and CRM sync would go. Users are solutions engineers and support leads. The risk is over-routing based on weak notes, so confidence and missing info matter.`
  },
  {
    id: "sales-demo-builder",
    label: "Demo builder for customer workflow",
    roleSignal: "Solutions Engineer",
    text: `After discovery calls I need to spin up a tailored demo plan from the transcript. It should capture the buyer pain, current workflow, demo storyline, data needed, objections, and success metrics. The output should be easy to paste into a shared doc. For v0 use deterministic extraction, sample data, and a clean UI. Later it can use an LLM and Salesforce, but do not require that now.`
  }
];
