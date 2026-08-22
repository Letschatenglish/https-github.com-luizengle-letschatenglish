export const ACTIVITY_CORRECTIONS_KEY = "lceCorrectedMistakesV1";

export function getActivityCorrectionCount() {
  if (typeof window === "undefined") return 0;
  const value = Number.parseInt(localStorage.getItem(ACTIVITY_CORRECTIONS_KEY) ?? "0", 10);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

export function recordActivityCorrection() {
  const next = getActivityCorrectionCount() + 1;
  localStorage.setItem(ACTIVITY_CORRECTIONS_KEY, String(next));
  window.dispatchEvent(new CustomEvent("lce-corrections-changed", { detail: next }));
  return next;
}
