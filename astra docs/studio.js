"use strict";

// Plain scripts keep the companion usable from file:// without a server or packages.
const stages = [
  { title: "Read code and write a test", label: "00 / Start here", description: "Learn the C# vocabulary, predict a result, and explain a small test with help.", href: "foundations/00-start-here.md", checkpoints: [
    ["readmethod", "Explain a method's inputs, branches, and return value."],
    ["predict", "Predict a Money result and correct one misunderstanding."],
    ["firsttest", "Write a small test and identify Arrange, Act, Assert."],
    ["debug", "Explain a failed assertion, then try a nearby case alone."]
  ] },
  { title: "Understand the system", label: "01 / Foundation", description: "Follow the code. Name the rules. Make one small, safe change.", href: "engineering/01-request-tracing-and-boundaries.md", checkpoints: [
    ["trace", "Trace a request from JSON to storage and back."],
    ["invariant", "Explain a domain invariant with a failing example."],
    ["test", "Run a focused test and explain its failure."],
    ["boundary", "Map the dependency boundaries in your own words."]
  ] },
  { title: "Own a feature", label: "02 / Independent delivery", description: "Turn a requirement into a change another engineer can safely review.", href: "curriculum/practice-labs.md", checkpoints: [
    ["criteria", "Write acceptance criteria and boundary cases."],
    ["slice", "Deliver a tested change across the relevant layers."],
    ["contract", "Show HTTP compatibility and failure behavior."],
    ["review", "Address review feedback with evidence."]
  ] },
  { title: "Reason about failure", label: "03 / System depth", description: "Explore competing writers, tenant scope, retries, and lost state.", href: "engineering/05-concurrency-and-idempotency.md", checkpoints: [
    ["race", "Demonstrate a race with a deterministic test."],
    ["tenant", "Prove a tenant boundary and explain its limits."],
    ["retry", "Specify replay identity and conflict semantics."],
    ["durability", "Design a crash-recovery experiment."]
  ] },
  { title: "Lead with evidence", label: "04 / Senior practice", description: "Choose tradeoffs, plan delivery, and make the system easier to own.", href: "curriculum/capstone.md", checkpoints: [
    ["adr", "Defend an ADR with alternatives and constraints."],
    ["rollout", "Plan rollout, rollback, and observable outcomes."],
    ["incident", "Run an incident drill and record what you learned."],
    ["capstone", "Review a capstone against the evidence rubric."]
  ] }
];

const resources = [
  ["Your first five sessions", "Foundations", "foundations/00-start-here.md", "A beginner route with small tasks, help when stuck, and clear stopping points."],
  ["Read C# in this repository", "Foundations", "foundations/01-csharp-in-this-repo.md", "Types, methods, return values, conditions, exceptions, and worked code predictions."],
  ["Debugging and your first test", "Foundations", "foundations/02-debugging-and-first-test.md", "Arrange, Act, Assert; read a failure; write a focused Money test with guided hints."],
  ["HTTP, Git, and feature work", "Foundations", "foundations/03-http-git-and-feature-work.md", "Understand requests and responses, inspect a diff, and prepare a small change for review."],
  ["Start here", "Curriculum", "curriculum/README.md", "How to use the course, choose your starting point, and collect evidence."],
  ["Skills assessment", "Curriculum", "curriculum/skills-assessment.md", "Calibrate junior, mid-level, and senior practice using observable evidence."],
  ["Growth roadmap", "Curriculum", "curriculum/roadmap.md", "A flexible sequence of reading, implementation, review, and reflection."],
  ["Deliberate practice labs", "Curriculum", "curriculum/practice-labs.md", "Hands-on changes with acceptance criteria, constraints, and hints."],
  ["Capstone project", "Curriculum", "curriculum/capstone.md", "Own a system change from proposal through validation and operational handoff."],
  ["Review and reflection", "Curriculum", "curriculum/review-and-reflection.md", "Templates for engineering notes, pull requests, feedback, and evidence."],
  ["Graduated feature tickets", "Curriculum", "curriculum/feature-tickets.md", "Move from guided changes to independent delivery with acceptance examples and review criteria."],
  ["Data and SQL practice", "Curriculum", "curriculum/data-and-sql-practice.md", "Learn tables, joins, NULL, grouping, and transaction reasoning before durable-storage capstones."],
  ["Request tracing and boundaries", "Engineering", "engineering/01-request-tracing-and-boundaries.md", "Trace the workforce-plan vertical slice and explain dependency direction."],
  ["Domain modeling and invariants", "Engineering", "engineering/02-domain-modeling-and-invariants.md", "Money, state machines, effective dates, value objects, and rule ownership."],
  ["Testing by risk", "Engineering", "engineering/03-testing-by-risk.md", "Choose test layers, build counterexamples, and distinguish guarantees from gaps."],
  ["Tenant and security boundaries", "Engineering", "engineering/04-tenant-and-security-boundaries.md", "Tenant scoping, authenticated identity, IDOR, and authority checks."],
  ["Concurrency and idempotency", "Engineering", "engineering/05-concurrency-and-idempotency.md", "Expected versions, locks, retries, stable identities, and replay semantics."],
  ["Persistence and delivery", "Engineering", "engineering/06-persistence-and-delivery.md", "Durable storage, transaction boundaries, outbox delivery, and crash recovery."],
  ["Observability and system design", "Engineering", "engineering/07-observability-and-system-design.md", "Trace IDs, health checks, measurement, incidents, and architecture tradeoffs."],
  ["Repository learner guide", "Reference", "../LEARNER-GUIDE.md", "Study the existing sprint decision trail and ask useful review questions."],
  ["Why these tests exist", "Reference", "../TESTREADME.md", "The four test suites, commands, regressions, and common testing traps."],
  ["Production readiness", "Reference", "../docs/quality/PRODUCTION-READINESS.md", "The current teaching boundaries and remaining operational gaps."],
  ["Threat model", "Reference", "../docs/security/THREAT-MODEL.md", "Assets, trust boundaries, abuse scenarios, and security limitations."],
  ["Operations runbook", "Reference", "../docs/operations/RUNBOOK.md", "Health checks and how to investigate the current service."],
  ["Incident drill", "Reference", "../docs/operations/INCIDENT-DRILL.md", "Practise diagnosis and response with the teaching system."],
  ["API guide", "Reference", "../docs/integrations/API-GUIDE.md", "Public routes, headers, payload conventions, and errors."],
  ["Over-engineering review", "Reference", "../OEReadMe.md", "Evaluate abstractions against actual needs and change pressure."],
  ["Setup and troubleshooting", "Reference", "SETUP.md", "Open the companion, run .NET tests, and diagnose common setup problems."]
];
const sprintTitles = ["Workforce-plan vertical slice", "Effective-dated policies", "Hire-case state machine", "Offers and approvals", "Onboarding and activation", "Payroll and reconciliation", "Leave, expenses, and benefits", "Contractors and invoices", "Employment changes", "Tenant boundaries", "Outbox and webhooks", "Bulk partial failure", "Compliance evidence", "Flaw harvest", "Operations and retrospective"];
sprintTitles.forEach((title, index) => resources.push([
  `Sprint ${String(index + 1).padStart(2, "0")} · ${title}`, "Sprint",
  `../docs/sprints/sprint-${String(index + 1).padStart(2, "0")}.md`,
  "Original sprint goals, delivered evidence, and extension exercises. Check source before treating planned scope as implemented."
]));

const storageKey = "globehire.learning-studio.v1";
const checkpointIds = new Set(stages.flatMap(stage => stage.checkpoints.map(([id]) => id)));
const $ = id => document.getElementById(id);
let state = { version: 2, completed: [], notes: "", evidence: {}, session: "reading" };
let storageSnapshot = null;
let storageReadFailed = false;

function validateState(value) {
  if (!value || ![1, 2].includes(value.version) || !Array.isArray(value.completed) ||
      !value.completed.every(id => typeof id === "string" && checkpointIds.has(id)) ||
      typeof value.notes !== "string" || value.notes.length > 100000) {
    throw new Error("This is not a supported GlobeHire learning backup.");
  }
  const evidence = {};
  let session = "reading";
  if (value.version === 2) {
    if (!value.evidence || typeof value.evidence !== "object" || Array.isArray(value.evidence) ||
        !Object.hasOwn(learningSessions, value.session)) {
      throw new Error("The evidence or session in this backup is invalid.");
    }
    for (const [id, record] of Object.entries(value.evidence)) {
      if (!checkpointIds.has(id) || !record || typeof record.note !== "string" || record.note.length > 2000 ||
          !["guided", "independent", "reviewed"].includes(record.assistance)) {
        throw new Error("A checkpoint evidence record is invalid.");
      }
      evidence[id] = { note: record.note, assistance: record.assistance };
    }
    session = value.session;
  }
  // Keep the existing storage key and upgrade v1 in memory; never discard old notes/checks.
  return { version: 2, completed: [...new Set(value.completed)], notes: value.notes, evidence, session };
}

try {
  const saved = localStorage.getItem(storageKey);
  storageSnapshot = saved;
  if (saved) state = validateState(JSON.parse(saved));
} catch {
  storageReadFailed = true;
  $("storage-status").hidden = false;
  $("storage-status").textContent = "Saved progress could not be loaded and will not be overwritten by edits. Export this session to keep it, then import a valid backup to explicitly replace the saved data.";
}

function persist(replaceStored = false) {
  try {
    if (!replaceStored && (storageReadFailed || localStorage.getItem(storageKey) !== storageSnapshot)) {
      $("save-status").textContent = "Session changes are not saved. Export a backup before reloading or importing.";
      $("storage-status").hidden = false;
      $("storage-status").textContent = storageReadFailed
        ? "The unreadable saved data has been preserved. Export this session, then import a valid backup to explicitly replace it."
        : "Saved data changed in another tab or window. Automatic saving is paused to avoid overwriting it. Export this session before reloading or importing a backup.";
      return;
    }
    const serialized = JSON.stringify(state);
    localStorage.setItem(storageKey, serialized);
    storageSnapshot = serialized;
    storageReadFailed = false;
    $("save-status").textContent = "Saved in this browser.";
    $("storage-status").hidden = true;
  } catch {
    $("save-status").textContent = "Not saved to browser storage. Export a backup to keep this session.";
    $("storage-status").hidden = false;
    $("storage-status").textContent = "Browser storage is unavailable or full. Your changes are available for this session; export them before leaving.";
  }
}

function updateProgress() {
  $("completed-count").textContent = state.completed.length;
  $("checkpoint-total").textContent = checkpointIds.size;
  $("overall-progress").max = checkpointIds.size;
  $("overall-progress").value = state.completed.length;
  const next = stages.flatMap(stage => stage.checkpoints).find(([id]) => !state.completed.includes(id));
  $("next-step").textContent = next ? `Next evidence: ${next[1]}` : "All checkpoints recorded. Review your evidence, request feedback, and choose a deeper capstone.";
  const missing = state.completed.filter(id => (state.evidence[id]?.note.trim().length || 0) < 20).length;
  const guided = state.completed.filter(id => state.evidence[id]?.assistance === "guided").length;
  $("evidence-status").textContent = missing
    ? `${missing} previously checked milestone(s) have no detailed evidence yet. Your old progress is preserved; add evidence when revisiting them.`
    : `${guided} completed with guidance. Try a nearby case alone before describing the skill as independent. Evidence is self-reported, not automatically graded.`;
}

function renderStages() {
  $("stages").replaceChildren();
  for (const stage of stages) {
    const article = document.createElement("article");
    article.className = "stage";
    const number = document.createElement("span");
    number.className = "stage-number";
    number.textContent = stage.label;
    const title = document.createElement("h3");
    title.textContent = stage.title;
    const description = document.createElement("p");
    description.textContent = stage.description;
    const list = document.createElement("ul");
    list.className = "checkpoints";
    for (const [id, text] of stage.checkpoints) {
      const item = document.createElement("li");
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.id = `checkpoint-${id}`;
      input.checked = state.completed.includes(id);
      const details = document.createElement("details");
      details.className = "checkpoint-evidence";
      const summary = document.createElement("summary");
      summary.textContent = "Record evidence & help used";
      const evidenceLabel = document.createElement("label");
      evidenceLabel.htmlFor = `evidence-${id}`;
      evidenceLabel.textContent = "What did you do, and what did the result show?";
      const evidenceInput = document.createElement("textarea");
      evidenceInput.id = `evidence-${id}`;
      evidenceInput.rows = 3;
      evidenceInput.maxLength = 2000;
      evidenceInput.placeholder = "Name the code/test, result, and what you can explain. At least 20 characters; quality still needs review.";
      evidenceInput.value = state.evidence[id]?.note || "";
      const helpLabel = document.createElement("label");
      helpLabel.htmlFor = `assistance-${id}`;
      helpLabel.textContent = "How much help did you use?";
      const assistance = document.createElement("select");
      assistance.id = `assistance-${id}`;
      for (const [value, caption] of [["guided", "Guided / followed an example"], ["independent", "Solved independently"], ["reviewed", "Reviewed with feedback addressed"]]) {
        assistance.add(new Option(caption, value));
      }
      assistance.value = state.evidence[id]?.assistance || "guided";
      const saveEvidence = () => {
        state.evidence[id] = { note: evidenceInput.value, assistance: assistance.value };
        if (input.checked && evidenceInput.value.trim().length < 20) {
          input.checked = false;
          state.completed = state.completed.filter(value => value !== id);
        }
        persist();
        updateProgress();
      };
      evidenceInput.addEventListener("input", saveEvidence);
      assistance.addEventListener("change", saveEvidence);
      details.append(summary, evidenceLabel, evidenceInput, helpLabel, assistance);
      input.addEventListener("change", () => {
        if (input.checked && evidenceInput.value.trim().length < 20) {
          input.checked = false;
          details.open = true;
          evidenceInput.focus();
          $("evidence-status").textContent = "Record a concrete example (at least 20 characters) before checking this milestone. Guided work counts; label the help honestly.";
          return;
        }
        state.completed = input.checked ? [...new Set([...state.completed, id])] : state.completed.filter(value => value !== id);
        persist();
        updateProgress();
      });
      const caption = document.createElement("span");
      caption.textContent = text;
      label.append(input, caption);
      item.append(label, details);
      list.append(item);
    }
    const link = document.createElement("a");
    link.className = "text-link";
    link.href = stage.href;
    link.textContent = "Open practice material →";
    article.append(number, title, description, list, link);
    $("stages").append(article);
  }
  updateProgress();
}

function renderSession() {
  const session = learningSessions[state.session];
  $("session-choice").value = state.session;
  $("session-title").textContent = session.title;
  $("session-duration").textContent = session.duration;
  $("session-guide").href = session.href;
  $("session-steps").replaceChildren(...session.steps.map(text => {
    const step = document.createElement("li");
    step.textContent = text;
    return step;
  }));
  $("knowledge-checks").replaceChildren();
  for (const id of session.questions) {
    const question = knowledgeChecks.find(item => item.id === id);
    const card = document.createElement("fieldset");
    card.className = "knowledge-check";
    card.id = `question-${id}`;
    const legend = document.createElement("legend");
    legend.textContent = question.prompt;
    card.append(legend);
    question.options.forEach((text, index) => {
      const label = document.createElement("label");
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = `answer-${id}`;
      radio.value = index;
      const caption = document.createElement("span");
      caption.textContent = text;
      label.append(radio, caption);
      card.append(label);
    });
    const hint = document.createElement("details");
    const hintTitle = document.createElement("summary");
    hintTitle.textContent = "Give me a hint";
    const hintText = document.createElement("p");
    hintText.textContent = question.hint;
    hint.append(hintTitle, hintText);
    const check = document.createElement("button");
    check.className = "button";
    check.type = "button";
    check.textContent = "Check my reasoning";
    const feedback = document.createElement("p");
    feedback.className = "answer-feedback";
    feedback.setAttribute("role", "status");
    const transfer = document.createElement("p");
    transfer.className = "fine-print";
    const links = document.createElement("p");
    links.hidden = true;
    const lesson = document.createElement("a");
    lesson.href = question.lesson;
    lesson.textContent = "Review the lesson";
    const source = document.createElement("a");
    source.href = question.href;
    source.textContent = "Inspect the source";
    links.append(lesson, " · ", source);
    check.addEventListener("click", () => {
      const selected = card.querySelector("input:checked");
      if (!selected) {
        feedback.textContent = "Make a prediction first, or open the hint if you are stuck.";
        return;
      }
      const correct = Number(selected.value) === question.answer;
      feedback.textContent = `${correct ? "Your prediction matches the code." : "Revise your prediction."} ${question.explanation}`;
      transfer.textContent = `Try next without copying: ${question.retry}`;
      links.hidden = false;
    });
    card.append(hint, check, feedback, transfer, links);
    $("knowledge-checks").append(card);
  }
}

function renderResources() {
  const words = $("search").value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const category = $("category").value;
  const matches = resources.filter(([title, collection, , description]) =>
    (category === "all" || category === collection) &&
    words.every(word => `${title} ${collection} ${description}`.toLowerCase().includes(word)));
  $("resources").replaceChildren();
  for (const [title, collection, href, description] of matches) {
    const article = document.createElement("article");
    article.className = "resource";
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = collection;
    const heading = document.createElement("h3");
    const link = document.createElement("a");
    link.href = href;
    link.textContent = title;
    heading.append(link);
    const summary = document.createElement("p");
    summary.textContent = description;
    article.append(tag, heading, summary);
    $("resources").append(article);
  }
  $("resource-count").textContent = `${matches.length} of ${resources.length} resources`;
  $("empty-state").hidden = matches.length > 0;
}

$("search").addEventListener("input", renderResources);
$("category").addEventListener("change", renderResources);
$("session-choice").addEventListener("change", () => {
  state.session = $("session-choice").value;
  persist();
  renderSession();
  $("session-note-status").textContent = "";
});
$("session-note").addEventListener("click", () => {
  const session = learningSessions[state.session];
  const addition = `\n\n${session.title}\n${session.evidence}\n`;
  if (state.notes.length + addition.length > 100000) {
    $("session-note-status").textContent = "The notebook is full. Export it and shorten it before adding prompts.";
    return;
  }
  state.notes += addition;
  $("notes").value = state.notes;
  persist();
  $("session-note-status").textContent = "Prompts appended to your notebook; your existing notes are preserved.";
});
$("notes").value = state.notes;
if (state.notes || state.completed.length) $("save-status").textContent = "Loaded your saved learning session.";
$("notes").addEventListener("input", () => { state.notes = $("notes").value; persist(); });

$("export").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify({ ...state, exportedAt: new Date().toISOString() }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `globehire-learning-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  $("backup-status").textContent = "Backup download requested. Keep the JSON file to restore your progress and notes.";
});

$("import").addEventListener("click", () => $("import-file").click());
$("import-file").addEventListener("change", async event => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    if (file.size > 1024 * 1024) throw new Error("Backup exceeds the 1 MB limit.");
    const restored = validateState(JSON.parse(await file.text()));
    if (!window.confirm("Replace this browser's progress and notes with the selected backup? Export first if you need to keep the current session.")) return;
    state = restored;
    $("notes").value = state.notes;
    renderStages();
    renderSession();
    persist(true);
    $("backup-status").textContent = "Backup imported. Your checkpoints and notes have been restored for this session.";
  } catch (error) {
    $("backup-status").textContent = `Import failed. ${error instanceof SyntaxError ? "The file is not valid JSON." : error.message} Your current session is unchanged.`;
  } finally {
    event.target.value = "";
  }
});

renderStages();
renderSession();
renderResources();
