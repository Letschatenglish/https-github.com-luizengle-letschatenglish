(function () {
  "use strict";

  const STORAGE_KEY = "lceSavedMistakesV1";
  const CORRECTED_KEY = "lceCorrectedMistakesV1";

  function read() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(value) ? value : [];
    } catch (error) {
      return [];
    }
  }

  function write(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      window.dispatchEvent(new CustomEvent("lce-mistakes-changed", { detail: items }));
      return true;
    } catch (error) {
      return false;
    }
  }

  function normalize(value) {
    return String(value == null ? "" : value).trim();
  }

  
  function syncWrongToAccount(details) {
    try {
      if (!details || !details.activity || details.questionId == null) return;

      fetch("/api/activity-mistakes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "wrong",
          activityId: String(details.activity),
          activityTitle: String(details.activityTitle || details.activity),
          questionId: String(details.questionId),
          prompt: String(details.prompt || ""),
          selectedAnswer: String(details.selected || ""),
          correctAnswer: String(details.correct || ""),
          category: String(details.category || details.activityTitle || "English Practice"),
          metadata: {
            explanation: String(details.explanation || "")
          }
        })
      }).catch(function () {});
    } catch (e) {}
  }

  function syncCorrectToAccount(details) {
    try {
      if (!details || !details.activity || details.questionId == null) return;

      fetch("/api/activity-mistakes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "resolve",
          activityId: String(details.activity),
          questionId: String(details.questionId)
        })
      }).catch(function () {});
    } catch (e) {}
  }

function record(details) {
    if (details && details.isCorrect === true) {
      syncCorrectToAccount(details);
    } else {
      syncWrongToAccount(details);
    }

    if (!details || !details.activity || details.questionId == null) return false;
    const id = normalize(details.activity) + ":" + normalize(details.questionId);
    const items = read().filter(function (item) { return item.id !== id; });

    if (details.isCorrect) return write(items);

    items.unshift({
      id: id,
      activity: normalize(details.activity),
      activityTitle: normalize(details.activityTitle || details.activity),
      questionId: normalize(details.questionId),
      prompt: normalize(details.prompt),
      selected: normalize(details.selected),
      correct: normalize(details.correct),
      explanation: normalize(details.explanation),
      savedAt: new Date().toISOString()
    });
    return write(items.slice(0, 500));
  }

  function remove(id) {
    return write(read().filter(function (item) { return item.id !== id; }));
  }

  function correct(id) {
    const matched = read().find(function (item) { return item.id === id; });
    if (matched) syncCorrectToAccount(matched);

    const items = read();
    const updated = items.filter(function (item) { return item.id !== id; });
    if (updated.length === items.length || !write(updated)) return false;
    const current = parseInt(localStorage.getItem(CORRECTED_KEY) || "0", 10);
    const next = (Number.isFinite(current) && current > 0 ? current : 0) + 1;
    localStorage.setItem(CORRECTED_KEY, String(next));
    window.dispatchEvent(new CustomEvent("lce-corrections-changed", { detail: next }));
    return true;
  }

  function clear() {
    return write([]);
  }

  window.LCEMistakes = { key: STORAGE_KEY, read: read, record: record, correct: correct, remove: remove, clear: clear };
}());
