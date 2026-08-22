export const DEVICE_KEY = "lce-challenge-device";
export const EXERCISE_PROGRESS_KEY = "lce-exercise-progress-v1";

export type ExerciseProgress = Record<string, { attempts: number; best: number; last: number; completedAt: string }>;

export function getDeviceId(create = false) {
  let value = localStorage.getItem(DEVICE_KEY);
  if (!value && create) {
    value = crypto.randomUUID();
    localStorage.setItem(DEVICE_KEY, value);
  }
  return value;
}

export function getExerciseProgress(): ExerciseProgress {
  try { return JSON.parse(localStorage.getItem(EXERCISE_PROGRESS_KEY) ?? "{}"); }
  catch { return {}; }
}

export function saveExerciseResult(slug: string, score: number) {
  const current = getExerciseProgress();
  const previous = current[slug];
  const best = Math.max(previous?.best ?? 0, score);
  current[slug] = { attempts: (previous?.attempts ?? 0) + 1, best, last: score, completedAt: new Date().toISOString() };
  localStorage.setItem(EXERCISE_PROGRESS_KEY, JSON.stringify(current));
  return best;
}
