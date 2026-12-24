import { POLICIES, policyFor } from "./lib/policy.js";
import {
  createInitialState,
  decideProposal,
  editProposal,
  findProposal,
  resumeProposal,
  summarize,
  verifyUnknownExecution
} from "./lib/state.js";

const STORAGE_KEY = "hermes-approval-gate-starter-v1";
let state = loadState();
let editorOpen = false;
let message = "";

const queueEl = document.querySelector("#queue");
const reviewEl = document.querySelector("#review");
const auditEl = document.querySelector("#audit");
const policyListEl = document.querySelector("#policyList");
const queueCountEl = document.querySelector("#queueCount");

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return createInitialState();
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed.proposals) || !Array.isArray(parsed.audit)) return createInitialState();
    return parsed;
  } catch {
    return createInitialState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function statusLabel(status) {
  return {
    pending: "Pending gate",
    held: "Held",
    rejected: "Rejected",
    completed: "Completed",
    verification_required: "Verify first"
  }[status] ?? status;
}

function formatTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(date);
}

function renderMetrics() {
  const summary = summarize(state);
  document.querySelector("#metricPending").textContent = summary.pending;
  document.querySelector("#metricHeld").textContent = summary.held;
  document.querySelector("#metricVerify").textContent = summary.verificationRequired;
  document.querySelector("#metricCompleted").textContent = summary.completed;
  document.querySelector("#metricVersions").textContent = summary.versions;
  document.querySelector("#metricAudit").textContent = summary.auditEvents;
  queueCountEl.textContent = `${state.proposals.length} proposals`;
}

function renderPolicy() {
  policyListEl.innerHTML = Object.values(POLICIES)
    .map((policy) => `<li><strong>${escapeHtml(policy.label)}:</strong> ${policy.approvalRequired ? "approval required" : "log and complete"}</li>`)
    .join("");
}

function renderQueue() {
  queueEl.innerHTML = state.proposals.map((proposal) => {
    const policy = policyFor(proposal.actionType);
    const active = proposal.id === state.selectedId ? " active" : "";
    return `
      <button class="queue-item${active}" type="button" data-select="${escapeHtml(proposal.id)}">
        <strong>${escapeHtml(proposal.title)}</strong>
        <span class="queue-meta">
          <span class="pill ${escapeHtml(policy.risk)}">${escapeHtml(policy.label)}</span>
          <span class="pill ${escapeHtml(proposal.status)}">${escapeHtml(statusLabel(proposal.status))}</span>
          <span class="pill">v${proposal.versions.length}</span>
        </span>
      </button>
    `;
  }).join("");

  queueEl.querySelectorAll("[data-select]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedId = button.dataset.select;
      editorOpen = false;
      message = "";
      saveState();
      render();
    });
  });
}

function sourceList(proposal) {
  if (!proposal.sources.length) return `<p class="empty">No sources attached.</p>`;
  return `<ul class="source-list">${proposal.sources.map((source) => `
    <li><a href="${escapeHtml(source.url)}" target="_blank" rel="noreferrer">${escapeHtml(source.label)}</a><br>${escapeHtml(source.note)}</li>
  `).join("")}</ul>`;
}

function attachmentList(proposal) {
  if (!proposal.attachments.length) return `<p class="empty">No attachments.</p>`;
  return `<ul class="attachment-list">${proposal.attachments.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
}

function versionList(proposal) {
  return `<ul class="version-list">${[...proposal.versions].reverse().map((version) => `
    <li><strong>Version ${version.number}</strong> by ${escapeHtml(version.changedBy)} at ${escapeHtml(formatTime(version.createdAt))}<br>${escapeHtml(version.subject)}</li>
  `).join("")}</ul>`;
}

function actionButtons(proposal) {
  if (proposal.status === "pending") {
    return `
      <button class="button primary" type="button" data-decision="approve">Approve exact version</button>
      <button class="button" type="button" id="toggleEditor">${editorOpen ? "Close editor" : "Edit as new version"}</button>
      <button class="button warn" type="button" data-decision="hold">Hold</button>
      <button class="button danger" type="button" data-decision="reject">Reject</button>
    `;
  }
  if (proposal.status === "held") {
    return `
      <button class="button primary" type="button" id="resumeProposal">Return to queue</button>
      <button class="button" type="button" id="toggleEditor">${editorOpen ? "Close editor" : "Edit as new version"}</button>
      <button class="button danger" type="button" data-decision="reject">Reject</button>
    `;
  }
  if (proposal.status === "verification_required") {
    return `
      <button class="button primary" type="button" data-verify="confirmed_done">Verified: it completed</button>
      <button class="button warn" type="button" data-verify="confirmed_not_done">Verified: it did not complete</button>
      <button class="button" type="button" disabled>Retry blocked</button>
    `;
  }
  if (proposal.status === "rejected") {
    return `<button class="button" type="button" id="toggleEditor">${editorOpen ? "Close editor" : "Revise and reopen"}</button>`;
  }
  return `<button class="button" type="button" disabled>No action available</button>`;
}

function statusNotice(proposal) {
  if (proposal.status === "verification_required") {
    return `<div class="notice danger"><strong>Unknown outcome.</strong> Simulated execution did not prove completion. Retry stays blocked until the operator verifies the external record and chooses one verification result below.</div>`;
  }
  if (proposal.status === "completed") {
    return `<div class="notice ok"><strong>Completed in simulation.</strong> Verification evidence is in the audit trail. No real external action occurred.</div>`;
  }
  if (proposal.status === "held") {
    return `<div class="notice"><strong>Held.</strong> No execution attempted. Return it to the queue when the missing answer arrives.</div>`;
  }
  if (proposal.status === "rejected") {
    return `<div class="notice danger"><strong>Rejected.</strong> No execution attempted. A revision creates a new version and reopens the gate.</div>`;
  }
  return "";
}

function editor(proposal) {
  if (!editorOpen) return "";
  return `
    <form class="editor" id="editorForm">
      <h3>Edit exact action</h3>
      <p class="empty">Saving creates version ${proposal.versions.length + 1}. Prior versions stay in the record.</p>
      <label for="editSubject">Subject or action title</label>
      <input id="editSubject" name="subject" value="${escapeHtml(proposal.subject)}" required>
      <label for="editBody">Exact body or instruction</label>
      <textarea id="editBody" name="body" required>${escapeHtml(proposal.body)}</textarea>
      <div class="actions">
        <button class="button primary" type="submit">Save new version</button>
        <button class="button ghost" type="button" id="cancelEditor">Cancel</button>
      </div>
    </form>
  `;
}

function renderReview() {
  const proposal = findProposal(state, state.selectedId);
  const policy = policyFor(proposal.actionType);
  reviewEl.innerHTML = `
    <div class="review-head">
      <div>
        <p class="eyebrow">Exact review gate</p>
        <h2 id="reviewTitle">${escapeHtml(proposal.title)}</h2>
      </div>
      <div class="status-line">
        <span class="pill ${escapeHtml(policy.risk)}">${escapeHtml(policy.label)}</span>
        <span class="pill ${escapeHtml(proposal.status)}">${escapeHtml(statusLabel(proposal.status))}</span>
        <span class="pill">Version ${proposal.versions.length}</span>
      </div>
    </div>

    ${message ? `<div class="notice ok">${escapeHtml(message)}</div>` : ""}
    ${statusNotice(proposal)}

    <div class="grid" style="margin-top:14px">
      <article class="field">
        <span class="label">Recipient or destination</span>
        <p><strong>${escapeHtml(proposal.recipient)}</strong></p>
      </article>
      <article class="field">
        <span class="label">Cost</span>
        <p>${escapeHtml(proposal.cost)}</p>
      </article>
      <article class="field full">
        <span class="label">Subject or action title</span>
        <p><strong>${escapeHtml(proposal.subject)}</strong></p>
      </article>
      <article class="field full">
        <span class="label">Exact body or instruction</span>
        <pre class="body-text">${escapeHtml(proposal.body)}</pre>
      </article>
      <article class="field">
        <span class="label">Sources</span>
        ${sourceList(proposal)}
      </article>
      <article class="field">
        <span class="label">Attachments</span>
        ${attachmentList(proposal)}
      </article>
      <article class="field">
        <span class="label">Consequence</span>
        <p>${escapeHtml(proposal.consequence)}</p>
      </article>
      <article class="field">
        <span class="label">Policy reason</span>
        <p>${escapeHtml(policy.reason)}</p>
      </article>
      <article class="field full">
        <span class="label">Version history</span>
        ${versionList(proposal)}
      </article>
    </div>

    <div class="actions">${actionButtons(proposal)}</div>
    ${editor(proposal)}
  `;

  reviewEl.querySelectorAll("[data-decision]").forEach((button) => {
    button.addEventListener("click", () => {
      try {
        state = decideProposal(state, proposal.id, button.dataset.decision);
        editorOpen = false;
        message = button.dataset.decision === "approve"
          ? "Approval recorded. Simulated execution result is shown in status and audit."
          : `Decision recorded: ${button.dataset.decision}.`;
        saveState();
        render();
      } catch (error) {
        message = error.message;
        render();
      }
    });
  });

  reviewEl.querySelectorAll("[data-verify]").forEach((button) => {
    button.addEventListener("click", () => {
      state = verifyUnknownExecution(state, proposal.id, button.dataset.verify);
      message = "Verification recorded. No blind retry was sent.";
      saveState();
      render();
    });
  });

  document.querySelector("#resumeProposal")?.addEventListener("click", () => {
    state = resumeProposal(state, proposal.id);
    message = "Proposal returned to the approval queue.";
    saveState();
    render();
  });

  document.querySelector("#toggleEditor")?.addEventListener("click", () => {
    editorOpen = !editorOpen;
    message = "";
    render();
  });

  document.querySelector("#cancelEditor")?.addEventListener("click", () => {
    editorOpen = false;
    render();
  });

  document.querySelector("#editorForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      state = editProposal(state, proposal.id, {
        subject: String(form.get("subject") ?? ""),
        body: String(form.get("body") ?? "")
      });
      editorOpen = false;
      message = "New version saved. Prior version preserved.";
      saveState();
      render();
    } catch (error) {
      message = error.message;
      render();
    }
  });
}

function renderAudit() {
  const proposalTitles = new Map(state.proposals.map((proposal) => [proposal.id, proposal.title]));
  auditEl.innerHTML = [...state.audit].reverse().map((entry) => `
    <article class="audit-item">
      <strong>${escapeHtml(entry.event.replaceAll("_", " "))} · ${escapeHtml(proposalTitles.get(entry.proposalId) ?? entry.proposalId)}</strong>
      <p>${escapeHtml(entry.detail)}</p>
      <time>${escapeHtml(formatTime(entry.createdAt))}</time>
    </article>
  `).join("");
}

function render() {
  renderMetrics();
  renderPolicy();
  renderQueue();
  renderReview();
  renderAudit();
}

document.querySelector("#resetDemo").addEventListener("click", () => {
  state = createInitialState();
  editorOpen = false;
  message = "Demo reset to fictional seed data.";
  saveState();
  render();
});

render();
