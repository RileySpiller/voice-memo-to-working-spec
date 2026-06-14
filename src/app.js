import { sampleMemos } from "../data/sample-memos.js";
import { generateWorkingSpec } from "./spec-engine.js";

const STORAGE_KEY = "voice-memo-to-working-spec.lastMemo";

const elements = {
  sampleSelect: document.querySelector("#sampleSelect"),
  memoInput: document.querySelector("#memoInput"),
  generateButton: document.querySelector("#generateButton"),
  clearButton: document.querySelector("#clearButton"),
  copyMemoButton: document.querySelector("#copyMemoButton"),
  copyMarkdownButton: document.querySelector("#copyMarkdownButton"),
  copyJsonButton: document.querySelector("#copyJsonButton"),
  exportOutput: document.querySelector("#exportOutput"),
  confidenceMetric: document.querySelector("#confidenceMetric"),
  criteriaMetric: document.querySelector("#criteriaMetric"),
  planMetric: document.querySelector("#planMetric"),
  specTitle: document.querySelector("#specTitle"),
  oneLiner: document.querySelector("#oneLiner"),
  primaryUser: document.querySelector("#primaryUser"),
  problem: document.querySelector("#problem"),
  outcome: document.querySelector("#outcome"),
  roleFit: document.querySelector("#roleFit"),
  capabilities: document.querySelector("#capabilities"),
  assumptionsList: document.querySelector("#assumptionsList"),
  risksList: document.querySelector("#risksList"),
  criteriaList: document.querySelector("#criteriaList"),
  implementationList: document.querySelector("#implementationList"),
  scaffoldOutput: document.querySelector("#scaffoldOutput"),
  tabs: [...document.querySelectorAll(".tab")],
  panels: [...document.querySelectorAll("[data-panel]")]
};

let currentSpec = null;

init();

function init() {
  for (const sample of sampleMemos) {
    const option = document.createElement("option");
    option.value = sample.id;
    option.textContent = sample.label;
    elements.sampleSelect.append(option);
  }

  elements.memoInput.value = localStorage.getItem(STORAGE_KEY) || sampleMemos[0].text;
  renderSpec(generateWorkingSpec(elements.memoInput.value, { title: sampleMemos[0].label }));

  elements.sampleSelect.addEventListener("change", () => {
    const sample = sampleMemos.find((item) => item.id === elements.sampleSelect.value);
    if (!sample) return;
    elements.memoInput.value = sample.text;
    localStorage.setItem(STORAGE_KEY, sample.text);
    renderSpec(generateWorkingSpec(sample.text, { title: sample.label }));
  });

  elements.generateButton.addEventListener("click", () => {
    const text = elements.memoInput.value.trim();
    if (!text) return;
    localStorage.setItem(STORAGE_KEY, text);
    renderSpec(generateWorkingSpec(text));
  });

  elements.clearButton.addEventListener("click", () => {
    elements.memoInput.value = "";
    localStorage.removeItem(STORAGE_KEY);
    elements.memoInput.focus();
  });

  elements.copyMemoButton.addEventListener("click", async () => {
    await copyText(elements.memoInput.value);
  });

  elements.copyMarkdownButton.addEventListener("click", async () => {
    if (!currentSpec) return;
    elements.exportOutput.value = currentSpec.markdown;
    await copyText(currentSpec.markdown);
  });

  elements.copyJsonButton.addEventListener("click", async () => {
    if (!currentSpec) return;
    const json = JSON.stringify(currentSpec, null, 2);
    elements.exportOutput.value = json;
    await copyText(json);
  });

  for (const tab of elements.tabs) {
    tab.addEventListener("click", () => setActiveTab(tab.dataset.tab));
  }
}

function renderSpec(spec) {
  currentSpec = spec;
  elements.confidenceMetric.textContent = spec.productBrief.confidence;
  elements.criteriaMetric.textContent = spec.acceptanceCriteria.length;
  elements.planMetric.textContent = spec.implementationPlan.length;
  elements.specTitle.textContent = spec.productBrief.title;
  elements.oneLiner.textContent = spec.productBrief.oneLiner;
  elements.primaryUser.textContent = spec.productBrief.primaryUser;
  elements.problem.textContent = spec.productBrief.problem;
  elements.outcome.textContent = spec.productBrief.outcome;

  renderRoleFit(spec.productBrief.roleFit);
  renderTags(elements.capabilities, spec.capabilities.map((item) => item.label));
  renderList(elements.assumptionsList, spec.assumptions);
  renderList(elements.risksList, spec.risks);
  renderList(elements.criteriaList, spec.acceptanceCriteria);
  renderTimeline(spec.implementationPlan);
  elements.scaffoldOutput.textContent = spec.scaffold.join("\n");
  elements.exportOutput.value = spec.markdown;
}

function renderRoleFit(items) {
  elements.roleFit.replaceChildren();
  for (const item of items.slice(0, 4)) {
    const row = document.createElement("div");
    row.className = "score-row";
    row.innerHTML = `
      <span>${item.role}</span>
      <strong>${item.score}</strong>
      <i style="width: ${item.score}%"></i>
    `;
    elements.roleFit.append(row);
  }
}

function renderTags(target, items) {
  target.replaceChildren();
  for (const item of items) {
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = item;
    target.append(tag);
  }
}

function renderList(target, items) {
  target.replaceChildren();
  for (const item of items) {
    const li = document.createElement("li");
    li.textContent = item;
    target.append(li);
  }
}

function renderTimeline(items) {
  elements.implementationList.replaceChildren();
  for (const item of items) {
    const li = document.createElement("li");
    li.innerHTML = `<span>${item}</span>`;
    elements.implementationList.append(li);
  }
}

function setActiveTab(tabName) {
  for (const tab of elements.tabs) {
    tab.classList.toggle("active", tab.dataset.tab === tabName);
  }

  for (const panel of elements.panels) {
    panel.classList.toggle("hidden", panel.dataset.panel !== tabName);
  }
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const helper = document.createElement("textarea");
    helper.value = text;
    document.body.append(helper);
    helper.select();
    document.execCommand("copy");
    helper.remove();
  }
}
