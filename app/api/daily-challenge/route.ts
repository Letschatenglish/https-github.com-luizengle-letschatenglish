import { currentUser } from "../auth/_lib";
import { getDailyQuestions, POINTS_PER_QUESTION, publicQuestions, todayUtc, weekStartUtc } from "../../../lib/daily-challenge";
import { ensureLearningSchema, hashDevice, learningDb, streakFor, validDeviceId } from "../../../lib/learning-db";

type LeaderboardRow = { nickname: string; score: number; daysPlayed: number; durationSeconds: number };
function cleanNickname(value: unknown) {
  if (typeof value !== "string") return "";
  return value.trim().replace(/\s+/g, " ").slice(0, 24);
}

function validNickname(value: string) {
  return value.length >= 2 && /^[\p{L}\p{N} _.-]+$/u.test(value);
}

async function leaderboard(date: string) {
  const d1 = learningDb();
  const weeklyStart = weekStartUtc(date);
  const daily = await d1.prepare(`SELECT p.nickname, s.score, 1 AS days_played, s.duration_seconds
    FROM challenge_submissions s JOIN challenge_players p ON p.id = s.player_id
    WHERE s.challenge_date = ? ORDER BY s.score DESC, s.duration_seconds ASC, s.submitted_at ASC LIMIT 10`).bind(date).all();
  const weekly = await d1.prepare(`SELECT p.nickname, SUM(s.score) AS score, COUNT(*) AS days_played, SUM(s.duration_seconds) AS duration_seconds
    FROM challenge_submissions s JOIN challenge_players p ON p.id = s.player_id
    WHERE s.challenge_date BETWEEN ? AND ? GROUP BY s.player_id
    ORDER BY score DESC, days_played DESC, duration_seconds ASC LIMIT 10`).bind(weeklyStart, date).all();
  const allTime = await d1.prepare(`SELECT p.nickname, SUM(s.score) AS score, COUNT(*) AS days_played, SUM(s.duration_seconds) AS duration_seconds
    FROM challenge_submissions s JOIN challenge_players p ON p.id = s.player_id
    GROUP BY s.player_id ORDER BY score DESC, days_played DESC, duration_seconds ASC LIMIT 10`).all();
  const map = (rows: Record<string, unknown>[]) => rows.map((row) => ({ nickname: String(row.nickname), score: Number(row.score), daysPlayed: Number(row.days_played), durationSeconds: Number(row.duration_seconds) })) satisfies LeaderboardRow[];
  return { daily: map(daily.results), weekly: map(weekly.results), allTime: map(allTime.results) };
}

export async function GET() {
  try {
    await ensureLearningSchema();
    const date = todayUtc();
    const rankings = await leaderboard(date);
    return Response.json({ date, questions: publicQuestions(date), pointsPerQuestion: POINTS_PER_QUESTION, rankings }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Challenge unavailable" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    await ensureLearningSchema();
    const payload = await request.json() as { nickname?: unknown; deviceId?: unknown; answers?: unknown; durationSeconds?: unknown };
    const accountUser = await currentUser(request);
    const nickname = cleanNickname(accountUser?.username ?? payload.nickname);
    if (!validNickname(nickname)) return Response.json({ error: "Use a nickname with 2–24 letters or numbers." }, { status: 400 });
    if (!validDeviceId(payload.deviceId)) return Response.json({ error: "This device could not be identified." }, { status: 400 });
    if (!Array.isArray(payload.answers) || payload.answers.length !== 5 || payload.answers.some((answer) => !Number.isInteger(answer) || answer < 0 || answer > 3)) return Response.json({ error: "Please answer all five questions." }, { status: 400 });

    const d1 = learningDb();
    const date = todayUtc();
    const deviceHash = await hashDevice(payload.deviceId);
    const nicknameKey = nickname.toLocaleLowerCase("en-US");
    const byDevice = await d1.prepare("SELECT id, nickname, nickname_key FROM challenge_players WHERE device_hash = ?").bind(deviceHash).first<{ id: number; nickname: string; nickname_key: string }>();
    const byNickname = await d1.prepare("SELECT id FROM challenge_players WHERE nickname_key = ?").bind(nicknameKey).first<{ id: number }>();

    if (!accountUser && byNickname && byNickname.id !== byDevice?.id) {
      return Response.json(
        { error: "That nickname is already taken. Please choose another." },
        { status: 409 }
      );
    }

    let playerId = accountUser && byNickname ? byNickname.id : byDevice?.id;

    if (!playerId) {
      const inserted = await d1.prepare("INSERT INTO challenge_players (device_hash, nickname, nickname_key) VALUES (?, ?, ?) RETURNING id").bind(deviceHash, nickname, nicknameKey).first<{ id: number }>();
      playerId = inserted!.id;
    } else if (byDevice && (byDevice.nickname_key !== nicknameKey || byDevice.nickname !== nickname)) {
      await d1.prepare("UPDATE challenge_players SET nickname = ?, nickname_key = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?").bind(nickname, nicknameKey, playerId).run();
    }

    const previous = await d1.prepare("SELECT score FROM challenge_submissions WHERE player_id = ? AND challenge_date = ?").bind(playerId, date).first<{ score: number }>();
    if (previous) return Response.json({ error: "You have already completed today’s challenge.", score: previous.score, rankings: await leaderboard(date) }, { status: 409 });

    const questions = getDailyQuestions(date);
    const answers = payload.answers as number[];
    const correctCount = questions.reduce((total, question, index) => total + (answers[index] === question.correct ? 1 : 0), 0);
    const score = correctCount * POINTS_PER_QUESTION;
    const durationSeconds = Math.max(1, Math.min(3600, Math.round(Number(payload.durationSeconds) || 1)));
    const writes = [
      d1.prepare("INSERT INTO challenge_submissions (player_id, challenge_date, score, total_questions, duration_seconds) VALUES (?, ?, ?, ?, ?)").bind(playerId, date, score, questions.length, durationSeconds),
      ...questions.flatMap((question, index) => {
        const correct = answers[index] === question.correct;
        const answerWrite = d1.prepare(`INSERT INTO challenge_answers
          (player_id, challenge_date, question_id, topic, level, selected_index, correct_index, is_correct)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
          .bind(playerId, date, question.id, question.topic, question.level, answers[index], question.correct, correct ? 1 : 0);
        const mistakeWrite = correct
          ? d1.prepare("UPDATE challenge_mistakes SET resolved_at = CURRENT_TIMESTAMP WHERE player_id = ? AND question_id = ?").bind(playerId, question.id)
          : d1.prepare(`INSERT INTO challenge_mistakes (player_id, question_id) VALUES (?, ?)
              ON CONFLICT(player_id, question_id) DO UPDATE SET wrong_count = wrong_count + 1, last_wrong_at = CURRENT_TIMESTAMP, resolved_at = NULL`)
              .bind(playerId, question.id);
        return [answerWrite, mistakeWrite];
      }),
    ];
    await d1.batch(writes);

    const streak = await streakFor(playerId, date);
    const results = questions.map((question, index) => ({ questionId: question.id, selected: answers[index], correct: question.correct, isCorrect: answers[index] === question.correct, explanation: question.explanation }));
    return Response.json({ date, nickname, score, maxScore: questions.length * POINTS_PER_QUESTION, correctCount, streak, results, rankings: await leaderboard(date) }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to save your score.";
    return Response.json({ error: message.includes("UNIQUE") ? "Your score has already been recorded." : message }, { status: message.includes("UNIQUE") ? 409 : 500 });
  }
}
