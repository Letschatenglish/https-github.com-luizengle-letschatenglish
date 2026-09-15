import { levels, prompts, pickNext } from './content.js';
import { speakModel, stopModel, recorder } from '../practice-audio.js';

const $ = id => document.getElementById(id);
const key = 'lceToeflMemoryLadderV1';

let level = 1;
let strongScores = 0;
let completed = 0;
let seen = [];
let current = null;
let epoch = 0;
let lastScore = null;

try {
  const saved = JSON.parse(localStorage.getItem(key) || '{}');
  if (Number.isInteger(saved.level) && saved.level >= 1 && saved.level <= 5) level = saved.level;
  if (Number.isInteger(saved.strongScores) && saved.strongScores >= 0) strongScores = saved.strongScores;
  if (Number.isInteger(saved.completed) && saved.completed >= 0) completed = saved.completed;
  if (Array.isArray(saved.seen)) seen = saved.seen.filter(id => prompts.some(p => p.id === id));
} catch {}

const recording = recorder({
  record: $('record'),
  stop: $('stop'),
  playback: $('playback'),
  status: $('recordStatus'),
  remove: $('remove')
});

function save() {
  try {
    localStorage.setItem(key, JSON.stringify({ level, strongScores, completed, seen }));
  } catch {}
}

function words(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}'’]+/gu, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function lcsLength(a, b) {
  const dp = Array(b.length + 1).fill(0);
  for (const x of a) {
    let previous = 0;
    for (let j = 1; j <= b.length; j++) {
      const saved = dp[j];
      dp[j] = x === b[j - 1] ? previous + 1 : Math.max(dp[j], dp[j - 1]);
      previous = saved;
    }
  }
  return dp[b.length];
}

function difference(expected, actual) {
  const remaining = [...actual];
  const missing = [];
  for (const word of expected) {
    const i = remaining.indexOf(word);
    if (i >= 0) remaining.splice(i, 1);
    else missing.push(word);
  }
  return { missing, extra: remaining };
}

const functionWords = new Set([
  'a','an','the','to','of','in','on','at','for','from','with','by',
  'is','are','was','were','be','been','being',
  'has','have','had','do','does','did',
  'will','would','can','could','should','may','might','must',
  'and','or','but','that','if','as','than'
]);

function gradePractice(target, transcript, confidence, wordData = []) {
  const expected = words(target);
  const actual = words(transcript);

  if (!actual.length) {
    return {
      score: 0,
      recall: 0,
      intelligibility: 0,
      missing: expected,
      extra: [],
      functionMissing: [],
      feedback: 'No usable spoken response was detected.'
    };
  }

  const matched = lcsLength(expected, actual);
  const recall = expected.length ? matched / expected.length : 0;
  const precision = actual.length ? matched / actual.length : 0;
  const sequence = (recall + precision) / 2;

  const wordConfidences = wordData
    .map(w => Number(w.confidence))
    .filter(Number.isFinite);

  const intelligibility = wordConfidences.length
    ? wordConfidences.reduce((a,b) => a + b, 0) / wordConfidences.length
    : (Number.isFinite(Number(confidence)) ? Number(confidence) : 0.75);

  const exact = expected.join(' ') === actual.join(' ');

  let score = 0;
  if (exact && intelligibility >= 0.88) score = 5;
  else if (sequence >= 0.90 && recall >= 0.90 && intelligibility >= 0.78) score = 4;
  else if (sequence >= 0.72 && recall >= 0.70 && intelligibility >= 0.65) score = 3;
  else if (sequence >= 0.45 && recall >= 0.40) score = 2;
  else if (sequence > 0.10) score = 1;

  const { missing, extra } = difference(expected, actual);
  const functionMissing = missing.filter(w => functionWords.has(w));

  const notes = [];
  if (score === 5) {
    notes.push('Excellent recall. The response was essentially exact and clearly recognized.');
  } else {
    if (missing.length) notes.push(`Missing or changed: ${missing.slice(0,8).join(', ')}${missing.length > 8 ? '…' : ''}.`);
    if (functionMissing.length) notes.push(`Watch small grammar words: ${functionMissing.slice(0,6).join(', ')}.`);
    if (recall < .60) notes.push('Focus on holding the sentence in short meaning chunks.');
    else if (recall < .85) notes.push('You retained much of the sentence, but some details disappeared.');
    else notes.push('The sentence was mostly retained. Work on exact wording.');
    if (intelligibility < .65) notes.push('Some speech was difficult for the recognizer to identify clearly.');
  }

  return { score, recall, intelligibility, missing, extra, functionMissing, feedback: notes.join(' ') };
}

function updateStats() {
  const info = levels.find(x => x.id === level);
  $('levelLabel').textContent = String(level);
  $('rangeLabel').textContent = info?.range || '';
  $('strongCount').textContent = `${strongScores} / 2`;
  $('completed').textContent = String(completed);
}

function hideTranscript() {
  $('transcript').hidden = true;
  $('reveal').setAttribute('aria-expanded', 'false');
}

function revealTranscript() {
  $('sentence').textContent = current.text;
  $('transcript').hidden = false;
  $('reveal').setAttribute('aria-expanded', 'true');
}

function cleanupAudio() {
  epoch++;
  stopModel();
}

function choosePrompt() {
  recording.erase();
  cleanupAudio();
  hideTranscript();

  const result = pickNext(level, seen);
  current = result.prompt;

  if (result.reset) {
    seen = seen.filter(id => !id.startsWith(`L${level}-`));
  }

  seen.push(current.id);
  lastScore = null;

  $('gradeResult').hidden = true;
  $('gradeResult').className = 'result';
  $('audioStatus').textContent = 'Ready when you are.';
  $('recordStatus').textContent = 'Your recording stays on this device unless you choose Grade my response.';
  $('adaptiveMessage').textContent = 'Your next sentence will adjust according to your score.';

  updateStats();
  save();
}

async function listen(slow = false) {
  recording.end();
  $('playback').pause();

  const run = ++epoch;
  await speakModel(current.text, slow, message => {
    if (run === epoch) $('audioStatus').textContent = message;
  });
}

function adapt(score) {
  const before = level;

  if (score >= 4) {
    strongScores++;

    if (strongScores >= 2 && level < 5) {
      level++;
      strongScores = 0;
      $('adaptiveMessage').textContent =
        `Great work. Two strong scores moved you from Level ${before} to Level ${level}.`;
    } else if (level === 5 && strongScores >= 2) {
      strongScores = 2;
      $('adaptiveMessage').textContent =
        'Excellent. You are maintaining strong performance at the highest level.';
    } else {
      $('adaptiveMessage').textContent =
        `Strong response. One more score of 4 or 5 will move you up from Level ${level}.`;
    }
  } else if (score === 3) {
    strongScores = 0;
    $('adaptiveMessage').textContent =
      `Stay at Level ${level}. The next sentence will be similar in length so you can strengthen exact recall.`;
  } else {
    strongScores = 0;

    if (level > 1) {
      level--;
      $('adaptiveMessage').textContent =
        `We are shortening the next sentence to Level ${level} so you can rebuild memory accuracy.`;
    } else {
      $('adaptiveMessage').textContent =
        'Stay at Level 1 and focus on holding one short chunk at a time.';
    }
  }

  updateStats();
  save();
}

async function gradeResponse() {
  const blob = recording.getBlob?.();
  const result = $('gradeResult');

  if (!blob) {
    result.hidden = false;
    result.innerHTML = '<strong>Record your response first.</strong><p>Listen, repeat from memory, record, then grade.</p>';
    return;
  }

  $('grade').disabled = true;
  $('grade').textContent = 'Grading…';
  result.hidden = false;
  result.textContent = 'Analyzing your response…';

  try {
    const form = new FormData();
    form.append('audio', blob, 'toefl-memory-ladder.webm');

    const response = await fetch('/api/toefl-listen-repeat-assessment', {
      method: 'POST',
      body: form
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Assessment unavailable');

    const grade = gradePractice(
      current.text,
      data.transcript,
      data.confidence,
      data.words
    );

    lastScore = grade.score;
    completed++;
    revealTranscript();
    adapt(grade.score);

    result.className = `result score-${grade.score}`;
    result.replaceChildren();

    const title = document.createElement('strong');
    title.textContent = `TOEFL-aligned practice score: ${grade.score} / 5`;

    const feedback = document.createElement('p');
    feedback.textContent = grade.feedback;

    const recognized = document.createElement('p');
    recognized.textContent = `Recognized response: “${data.transcript || 'No speech detected'}”`;

    const metrics = document.createElement('p');
    metrics.textContent =
      `Sentence retained: ${Math.round(grade.recall * 100)}% · Speech recognition confidence: ${Math.round(grade.intelligibility * 100)}%`;

    const note = document.createElement('small');
    note.textContent =
      'Practice estimate aligned to TOEFL Listen and Repeat performance levels. This is not an official ETS score.';

    result.append(title, feedback, recognized, metrics, note);
    save();
  } catch {
    result.className = 'result score-0';
    result.innerHTML =
      '<strong>Assessment unavailable.</strong><p>Your recording is still here. Please try grading again.</p>';
  } finally {
    $('grade').disabled = false;
    $('grade').textContent = 'Grade my response';
  }
}

$('listen').onclick = () => listen(false);
$('slow').onclick = () => listen(true);
$('stopAudio').onclick = () => {
  cleanupAudio();
  $('audioStatus').textContent = 'Audio stopped.';
};
$('reveal').onclick = revealTranscript;
$('hide').onclick = hideTranscript;
$('grade').onclick = gradeResponse;

$('retry').onclick = () => {
  recording.erase();
  hideTranscript();
  $('gradeResult').hidden = true;
  $('audioStatus').textContent = 'Listen again, hold the sentence, then repeat.';
  $('recordStatus').textContent = 'Ready for another attempt.';
};

$('next').onclick = () => {
  if (lastScore === null) {
    $('adaptiveMessage').textContent =
      'Grade your response first so the Memory Ladder can choose the correct next level.';
    return;
  }
  choosePrompt();
};

$('reset').onclick = () => {
  level = 1;
  strongScores = 0;
  completed = 0;
  seen = [];
  localStorage.removeItem(key);
  choosePrompt();
};

$('playback').onplay = () => {
  recording.end();
  cleanupAudio();
};

window.addEventListener('pagehide', () => {
  recording.erase();
  cleanupAudio();
});

choosePrompt();
