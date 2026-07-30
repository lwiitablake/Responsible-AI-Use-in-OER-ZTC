(function () {
  "use strict";

  const form = document.getElementById("decision-record-form");
  if (!form) return;

  const status = document.getElementById("record-status");
  const summary = document.getElementById("record-errors");
  const errorList = document.getElementById("record-error-list");
  const saveState = document.getElementById("record-save-state");
  const completion = document.getElementById("record-complete");
  const completionMessage = document.getElementById("record-complete-message");
  let hasUnexportedChanges = false;

  const sample = {
    task: "Clarify a weekly OER module overview",
    problem: "Learners report that they cannot tell which activity to complete first in the weekly module.",
    goal: "Learners can identify the required sequence and begin the first activity without additional clarification.",
    decision: "Proceed with safeguards",
    rationale: "The draft uses no learner data, supports a clarity need, and will be reviewed by the instructor for accuracy, accessibility, and alignment before release.",
    evidence: "Use only the openly licensed module text. Verify heading order, link purpose, reading order, dates, and alignment with the weekly objective.",
    disposition: "Revise before use",
    nextAction: "Instructor reviews the bounded draft against the six criteria and revises it before publication.",
    documentation: "Record the tool, date, bounded purpose, and substantive human revisions in the project notes."
  };

  function setStatus(message) {
    status.textContent = message;
  }

  function markChanged() {
    hasUnexportedChanges = true;
    completion.hidden = true;
    saveState.className = "record-save-state unsaved";
    saveState.textContent = "Not saved. Copy or download this record before leaving the page.";
  }

  function markExported(method) {
    hasUnexportedChanges = false;
    saveState.className = "record-save-state exported";
    saveState.textContent = "A copy was " + method + ". New edits will need another copy or download.";
    completionMessage.textContent = "A copy was " + method + ". Keep that copy in an approved location and complete the actions below.";
    completion.hidden = false;
    completion.focus({ preventScroll: true });
    completion.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start"
    });
  }

  function collect() {
    return new FormData(form);
  }

  function validate() {
    const errors = [];
    form.querySelectorAll("[required]").forEach(function (field) {
      if (!field.value.trim()) {
        const label = form.querySelector('label[for="' + field.id + '"]');
        errors.push({ field: field, message: (label ? label.textContent.replace("*", "").trim() : "Required field") + " is required." });
      }
    });

    if (!form.querySelector('input[name="decision"]:checked')) {
      errors.push({
        field: form.querySelector('input[name="decision"]'),
        message: "Current decision is required."
      });
    }

    errorList.replaceChildren();
    if (!errors.length) {
      summary.hidden = true;
      return true;
    }

    errors.forEach(function (item) {
      const li = document.createElement("li");
      const link = document.createElement("a");
      link.href = "#" + item.field.id;
      link.textContent = item.message;
      link.addEventListener("click", function (event) {
        event.preventDefault();
        item.field.focus();
      });
      li.append(link);
      errorList.append(li);
    });

    summary.hidden = false;
    summary.focus();
    setStatus("The decision record has " + errors.length + " incomplete required section" + (errors.length === 1 ? "." : "s."));
    return false;
  }

  function recordText() {
    const data = collect();
    const lines = [
      "RESPONSIBLE AI USE DECISION RECORD",
      "Created: " + new Date().toLocaleDateString(),
      "",
      "Project or task",
      data.get("task"),
      "",
      "Instructional problem",
      data.get("problem"),
      "",
      "Learning goal or learner benefit",
      data.get("goal"),
      "",
      "Decision",
      data.get("decision"),
      "",
      "Rationale",
      data.get("rationale"),
      "",
      "SIX-PART HUMAN REVIEW",
      "Accuracy: " + data.get("accuracy"),
      "Accessibility: " + data.get("accessibility"),
      "Privacy: " + data.get("privacy"),
      "Alignment: " + data.get("alignment"),
      "Licensing and attribution: " + data.get("licensing"),
      "Learner impact: " + data.get("learnerImpact"),
      "",
      "Evidence and safeguards",
      data.get("evidence") || "Not recorded",
      "",
      "Final disposition",
      data.get("disposition"),
      "",
      "Next action and owner",
      data.get("nextAction"),
      "",
      "Documentation plan",
      data.get("documentation") || "Not recorded"
    ];
    return lines.join("\n");
  }

  document.getElementById("load-sample").addEventListener("click", function () {
    if (
      hasUnexportedChanges &&
      !window.confirm("Replace your current responses with the fictional sample? Your unexported changes will be lost.")
    ) {
      setStatus("Sample load canceled.");
      return;
    }

    Object.keys(sample).forEach(function (name) {
      const value = sample[name];
      const field = form.elements[name];
      if (!field) return;
      field.value = value;
    });
    markChanged();
    setStatus("Fictional sample loaded. Review and revise each section.");
    document.getElementById("record-task").focus();
  });

  form.addEventListener("input", markChanged);
  form.addEventListener("change", markChanged);

  document.getElementById("copy-record").addEventListener("click", async function () {
    if (!validate()) return;
    try {
      await navigator.clipboard.writeText(recordText());
      setStatus("Decision record copied to the clipboard.");
      markExported("copied to the clipboard");
    } catch (error) {
      setStatus("Copy was unavailable. Use Download text or Print instead.");
    }
  });

  document.getElementById("download-record").addEventListener("click", function () {
    if (!validate()) return;
    const blob = new Blob([recordText()], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "responsible-ai-decision-record.txt";
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatus("Decision record download started.");
    markExported("downloaded as a text file");
  });

  document.getElementById("print-record").addEventListener("click", function () {
    if (!validate()) return;
    setStatus("Opening the print dialog. If you cancel, your responses remain temporary; copy or download them before leaving.");
    window.print();
  });

  document.getElementById("clear-record").addEventListener("click", function () {
    const clearMessage = hasUnexportedChanges
      ? "Clear all responses? Your unexported work will be permanently lost."
      : "Clear all responses and start a new record? Any exported copy will not be affected.";
    if (!window.confirm(clearMessage)) return;
    form.reset();
    summary.hidden = true;
    hasUnexportedChanges = false;
    completion.hidden = true;
    saveState.className = "record-save-state";
    saveState.textContent = "Blank record. Nothing is saved by this website.";
    setStatus("Decision record cleared.");
    document.getElementById("record-task").focus();
  });

  window.addEventListener("beforeunload", function (event) {
    if (!hasUnexportedChanges) return;
    event.preventDefault();
    event.returnValue = "";
  });

  document.addEventListener("click", function (event) {
    if (!hasUnexportedChanges) return;
    const link = event.target.closest("a[href]");
    if (!link || link.getAttribute("href").startsWith("#")) return;

    const leave = window.confirm(
      "Your decision record has not been saved. If you leave now, your responses will be lost. Choose Cancel to stay and download or copy the record."
    );

    if (!leave) {
      event.preventDefault();
      setStatus("Navigation canceled. Download or copy the record before leaving.");
      return;
    }

    hasUnexportedChanges = false;
  });
}());
