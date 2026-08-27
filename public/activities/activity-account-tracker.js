(function () {
  "use strict";

  function safeText(value) {
    return value == null ? "" : String(value);
  }

  function questionId(activityId, suppliedId, prompt) {
    if (suppliedId) return safeText(suppliedId);

    const source = activityId + "|" + safeText(prompt);
    let hash = 2166136261;

    for (let i = 0; i < source.length; i++) {
      hash ^= source.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    return activityId + "-" + (hash >>> 0).toString(16);
  }

  function post(payload) {
    try {
      fetch("/api/activity-mistakes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }).catch(function () {});
    } catch (e) {}
  }

  window.LCEActivityTracker = {
    wrong: function (data) {
      const activityId = safeText(data.activityId);

      post({
        action: "wrong",
        activityId: activityId,
        activityTitle: safeText(data.activityTitle || activityId),
        questionId: questionId(
          activityId,
          data.questionId,
          data.prompt
        ),
        prompt: safeText(data.prompt),
        selectedAnswer: safeText(data.selectedAnswer),
        correctAnswer: safeText(data.correctAnswer),
        category: safeText(data.category || "English Practice"),
        metadata: data.metadata || {}
      });
    },

    correct: function (data) {
      const activityId = safeText(data.activityId);

      post({
        action: "resolve",
        activityId: activityId,
        questionId: questionId(
          activityId,
          data.questionId,
          data.prompt
        )
      });
    }
  };
})();
