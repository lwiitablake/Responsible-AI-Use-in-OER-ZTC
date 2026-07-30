(function () {
  "use strict";

  const questions = {
    instructor: {
      total: 5,
      first: "instructor-data"
    },
    learners: {
      total: 4,
      first: "learner-skill"
    }
  };

  const nodes = {
    "instructor-data": {
      prompt: "Does any input contain learner data or other restricted information?",
      help: "Consider names, grades, IDs, messages, accommodations, identifiable submissions, and confidential institutional information.",
      options: [
        { label: "Yes", result: "stop-data" },
        { label: "No", next: "instructor-policy" },
        { label: "Not sure", result: "pause-data" }
      ]
    },
    "instructor-policy": {
      prompt: "Is this tool and this specific use permitted by institutional policy?",
      help: "An approved tool does not automatically permit every data type or use.",
      options: [
        { label: "Yes", next: "instructor-license" },
        { label: "No", result: "pause-policy" },
        { label: "Not sure", result: "pause-policy" }
      ]
    },
    "instructor-license": {
      prompt: "Do you have permission to use the source material this way?",
      help: "Check the license, terms of use, copyright status, and any contractual restrictions.",
      options: [
        { label: "Yes, or no third-party material is involved", next: "instructor-review" },
        { label: "No", result: "pause-license" },
        { label: "Not sure", result: "pause-license" }
      ]
    },
    "instructor-review": {
      prompt: "Can a qualified person verify the result before learners see it?",
      help: "Review accuracy, accessibility, alignment, attribution, privacy, and learner impact.",
      options: [
        { label: "Yes", next: "instructor-benefit" },
        { label: "No", result: "pause-review" },
        { label: "Not sure", result: "pause-review" }
      ]
    },
    "instructor-benefit": {
      prompt: "Does this use support the learning goal and improve learner access, clarity, or support?",
      help: "Efficiency alone is not sufficient. The use should create a meaningful learner benefit.",
      options: [
        { label: "Yes", result: "proceed-instructor" },
        { label: "No", result: "redesign-benefit" },
        { label: "Not sure", result: "redesign-benefit" }
      ]
    },
    "learner-skill": {
      prompt: "Would AI perform the core skill learners are supposed to practice or demonstrate?",
      help: "Focus on the assessed learning, not only the final product.",
      options: [
        { label: "Yes", result: "redesign-skill" },
        { label: "No", next: "learner-access" },
        { label: "Not sure", result: "pause-skill" }
      ]
    },
    "learner-access": {
      prompt: "Can every learner participate without paying, surrendering protected data, or losing an accessible alternative?",
      help: "An equivalent path must support the same learning goal without adding a penalty or burden.",
      options: [
        { label: "Yes", next: "learner-expectations" },
        { label: "No", result: "redesign-access" },
        { label: "Not sure", result: "pause-access" }
      ]
    },
    "learner-expectations": {
      prompt: "Are allowed uses, prohibited uses, disclosure, and learner responsibilities explicit?",
      help: "Learners should know what AI may do, what they must do themselves, and how to acknowledge use.",
      options: [
        { label: "Yes", next: "learner-evidence" },
        { label: "No", result: "pause-expectations" },
        { label: "Not sure", result: "pause-expectations" }
      ]
    },
    "learner-evidence": {
      prompt: "Will learning be evaluated using evidence beyond the AI-produced output?",
      help: "Use process evidence, explanation, reflection, performance, or other demonstrations of learning.",
      options: [
        { label: "Yes", result: "proceed-learners" },
        { label: "No", result: "redesign-assessment" },
        { label: "Not sure", result: "redesign-assessment" }
      ]
    }
  };

  const results = {
    "stop-data": {
      status: "STOP",
      tone: "stop",
      summary: "Do not upload or share this material with the AI tool.",
      rationale: "The proposed input contains learner data or restricted information. Human review after upload cannot undo a disclosure.",
      action: "Use a generic or synthetic example, remove protected information, or use an approved process only when policy explicitly permits that exact data and use.",
      card: "can-i-upload-this"
    },
    "pause-data": {
      status: "PAUSE AND VERIFY",
      tone: "pause",
      summary: "Confirm the data classification before using AI.",
      rationale: "Uncertainty about protected or restricted information is itself a reason to pause.",
      action: "Ask the responsible institutional office or data steward. Do not upload the material while classification remains uncertain.",
      card: "can-i-upload-this"
    },
    "pause-policy": {
      status: "PAUSE AND VERIFY",
      tone: "pause",
      summary: "Do not proceed until the specific tool and use are permitted.",
      rationale: "Tool approval and use approval are separate questions. Local policy may restrict data, tasks, accounts, or decision types.",
      action: "Check the current institutional policy and document who authorized the use.",
      card: "should-ai-be-used"
    },
    "pause-license": {
      status: "PAUSE AND VERIFY",
      tone: "pause",
      summary: "Resolve licensing or permission before using the material.",
      rationale: "Access to content does not necessarily grant permission to submit it to an AI service or create adaptations.",
      action: "Check the license and terms, seek permission, or use an openly licensed or original alternative.",
      card: "can-i-upload-this"
    },
    "pause-review": {
      status: "PAUSE AND ASSIGN REVIEW",
      tone: "pause",
      summary: "A qualified human reviewer is required before learners see the result.",
      rationale: "AI output can introduce factual, accessibility, alignment, attribution, and bias problems.",
      action: "Identify the reviewer, criteria, and approval point before generating or publishing the material.",
      card: "trust-this-output"
    },
    "redesign-benefit": {
      status: "REDESIGN",
      tone: "redesign",
      summary: "Use a simpler or more instructionally appropriate approach.",
      rationale: "Faster production is not a sufficient learner benefit. The use should support the learning goal and improve access, clarity, or support.",
      action: "Restate the learner need, then choose the least complex method that addresses it.",
      card: "ready-for-learners"
    },
    "proceed-instructor": {
      status: "PROCEED WITH SAFEGUARDS",
      tone: "proceed",
      summary: "AI may be appropriate if every condition remains satisfied.",
      rationale: "The input, policy, permissions, human review, and learner-benefit checks are in place.",
      action: "Document the decision, generate one bounded draft, verify it, and revise or reject it before learners see it.",
      card: "document-ai-use"
    },
    "redesign-skill": {
      status: "REDESIGN OR RESTRICT AI",
      tone: "redesign",
      summary: "Do not let AI perform the core skill being taught or assessed.",
      rationale: "If AI completes the target skill, the activity may no longer produce valid evidence of learning.",
      action: "Move AI to a supporting role after learners demonstrate the core skill, or redesign the task.",
      card: "should-learners-use-ai"
    },
    "pause-skill": {
      status: "PAUSE AND CLARIFY",
      tone: "pause",
      summary: "Identify the assessed skill before deciding about AI.",
      rationale: "You cannot judge whether AI supports or replaces learning until the intended performance is explicit.",
      action: "Write an observable learning goal and identify what learners must do independently.",
      card: "should-learners-use-ai"
    },
    "redesign-access": {
      status: "PROVIDE AN EQUIVALENT ALTERNATIVE",
      tone: "redesign",
      summary: "The current design creates an access, cost, privacy, or accessibility barrier.",
      rationale: "Participation should not depend on payment, protected-data disclosure, or use of an inaccessible tool.",
      action: "Provide an equivalent no-cost, privacy-protective, accessible path to the same learning goal.",
      card: "should-learners-use-ai"
    },
    "pause-access": {
      status: "PAUSE AND CHECK ACCESS",
      tone: "pause",
      summary: "Verify cost, privacy, accessibility, and alternatives before assigning the activity.",
      rationale: "Unknown access conditions can create unequal participation and invalid assessment results.",
      action: "Test the tool and the alternative with representative learners and accessibility support.",
      card: "should-learners-use-ai"
    },
    "pause-expectations": {
      status: "PAUSE AND DEFINE EXPECTATIONS",
      tone: "pause",
      summary: "Publish clear AI-use expectations before assigning the activity.",
      rationale: "Learners need to know what is allowed, what is prohibited, what must be disclosed, and what they must do themselves.",
      action: "Add plain-language expectations, examples, and an accessible alternative to the assignment.",
      card: "document-ai-use"
    },
    "redesign-assessment": {
      status: "REDESIGN THE ASSESSMENT",
      tone: "redesign",
      summary: "Collect evidence of learning beyond the AI-produced output.",
      rationale: "An AI-generated product alone may not show what the learner understands or can do.",
      action: "Add process evidence, explanation, reflection, oral defense, performance, or another valid demonstration.",
      card: "should-learners-use-ai"
    },
    "proceed-learners": {
      status: "ALLOW WITH CONDITIONS",
      tone: "proceed",
      summary: "Learner AI use may be appropriate with explicit safeguards.",
      rationale: "The activity protects the core skill, provides equitable access, states expectations, and gathers valid evidence of learning.",
      action: "Document the conditions, provide an equivalent alternative, and review the activity after learners complete it.",
      card: "should-learners-use-ai"
    }
  };

  const lab = document.querySelector("[data-decision-lab]");
  if (!lab) return;

  const startPanel = document.getElementById("decision-start");
  const questionPanel = document.getElementById("decision-question-panel");
  const resultPanel = document.getElementById("decision-result");
  const questionTitle = document.getElementById("decision-question-title");
  const prompt = document.getElementById("decision-prompt");
  const help = document.getElementById("decision-help");
  const options = document.getElementById("decision-options");
  const error = document.getElementById("decision-error");
  const progress = document.getElementById("decision-progress");
  const form = document.getElementById("decision-question-form");
  const status = document.getElementById("decision-status");
  const history = [];
  let route = "";
  let current = "";

  function focusHeading(element) {
    element.focus({ preventScroll: true });
    element.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start"
    });
  }

  function show(panel) {
    [startPanel, questionPanel, resultPanel].forEach(function (item) {
      item.hidden = item !== panel;
    });
  }

  function renderQuestion(nodeId, restoredValue) {
    current = nodeId;
    const node = nodes[nodeId];
    const step = history.length + 1;
    progress.textContent = "Question " + step + " of " + questions[route].total + " on this path";
    questionTitle.textContent = "Question " + step;
    prompt.textContent = node.prompt;
    help.textContent = node.help;
    options.replaceChildren();
    error.hidden = true;

    node.options.forEach(function (option, index) {
      const wrapper = document.createElement("label");
      wrapper.className = "choice-option";
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "decision-answer";
      input.value = String(index);
      input.checked = restoredValue === String(index);
      const text = document.createElement("span");
      text.textContent = option.label;
      wrapper.append(input, text);
      options.append(wrapper);
    });

    show(questionPanel);
    focusHeading(questionTitle);
    status.textContent = progress.textContent;
  }

  function renderResult(resultId) {
    const result = results[resultId];
    const banner = document.getElementById("decision-result-banner");
    banner.className = "recommendation-banner " + result.tone;
    document.getElementById("decision-result-title").textContent = result.status;
    document.getElementById("decision-result-summary").textContent = result.summary;
    document.getElementById("decision-result-rationale").textContent = result.rationale;
    document.getElementById("decision-result-action").textContent = result.action;
    document.getElementById("decision-card-link").href = "cards.html#" + result.card;
    show(resultPanel);
    focusHeading(document.getElementById("decision-result-title"));
    status.textContent = result.status + ". " + result.summary;
  }

  function restart() {
    route = "";
    current = "";
    history.length = 0;
    show(startPanel);
    focusHeading(document.getElementById("decision-start-title"));
    status.textContent = "Decision tool restarted.";
  }

  document.querySelectorAll("[data-route]").forEach(function (button) {
    button.addEventListener("click", function () {
      route = button.dataset.route;
      history.length = 0;
      renderQuestion(questions[route].first);
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const selected = form.querySelector('input[name="decision-answer"]:checked');
    if (!selected) {
      error.textContent = "Choose an answer before continuing.";
      error.hidden = false;
      options.querySelector("input").focus();
      status.textContent = error.textContent;
      return;
    }

    const choice = nodes[current].options[Number(selected.value)];
    history.push({ node: current, value: selected.value });
    if (choice.next) renderQuestion(choice.next);
    else renderResult(choice.result);
  });

  function goBack() {
    const previous = history.pop();
    if (!previous) {
      restart();
      return;
    }
    renderQuestion(previous.node, previous.value);
  }

  document.getElementById("decision-back").addEventListener("click", goBack);
  document.getElementById("decision-result-back").addEventListener("click", goBack);
  document.getElementById("decision-restart").addEventListener("click", restart);
  document.getElementById("decision-result-restart").addEventListener("click", restart);
}());
