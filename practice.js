(function () {
  "use strict";

  const form = document.getElementById("scenario-practice");
  if (!form) return;

  const feedback = document.getElementById("scenario-feedback");
  const title = document.getElementById("scenario-feedback-title");
  const text = document.getElementById("scenario-feedback-text");
  const error = document.getElementById("scenario-error");
  const status = document.getElementById("scenario-status");

  const responses = {
    "review-after": {
      title: "Not yet",
      text: "Review after uploading cannot undo disclosure of learner information or submissions. Stop before the upload and redesign the input."
    },
    "remove-names": {
      title: "Safer, but still incomplete",
      text: "Removing names may not fully de-identify a submission. The writing itself or surrounding details may remain identifiable or protected."
    },
    "synthetic": {
      title: "Best decision",
      text: "A synthetic example avoids exposing learner work. An institutional tool is appropriate only when policy and the applicable data agreement permit that exact data and use."
    }
  };

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const selected = form.querySelector('input[name="scenario-answer"]:checked');
    if (!selected) {
      error.textContent = "Choose an answer before checking your decision.";
      error.hidden = false;
      form.querySelector("input").focus();
      status.textContent = error.textContent;
      return;
    }

    error.hidden = true;
    const response = responses[selected.value];
    title.textContent = response.title;
    text.textContent = response.text;
    feedback.hidden = false;
    feedback.className = "scenario-feedback " + (selected.value === "synthetic" ? "correct" : "needs-revision");
    feedback.focus();
    status.textContent = response.title + ". " + response.text;
  });
}());
