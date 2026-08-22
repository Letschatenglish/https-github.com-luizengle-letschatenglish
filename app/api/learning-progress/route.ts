import { ensureLearningSchema, learningDb, playerForDevice, streakFor, validDeviceId } from "../../../lib/learning-db";
import { todayUtc } from "../../../lib/daily-challenge";

export async function POST(request: Request) {
  try {
    const payload = await request.json() as { deviceId?: unknown };
    if (!validDeviceId(payload.deviceId)) return Response.json({ error: "This device could not be identified." }, { status: 400 });
    await ensureLearningSchema();
    const player = await playerForDevice(payload.deviceId);
    if (!player) return Response.json({ hasProfile: false }, { headers: { "Cache-Control": "no-store" } });

    const d1 = learningDb();
    const [summary, answers, topics, recent, mistakes, streak] = await Promise.all([
      d1.prepare(`SELECT COUNT(*) AS days_played, COALESCE(SUM(score), 0) AS total_points,
        COALESCE(MAX(score), 0) AS best_score FROM challenge_submissions WHERE player_id = ?`).bind(player.id).first<Record<string, number>>(),
      d1.prepare(`SELECT COUNT(*) AS total_answers, COALESCE(SUM(is_correct), 0) AS correct_answers
        FROM challenge_answers WHERE player_id = ?`).bind(player.id).first<Record<string, number>>(),
      d1.prepare(`SELECT topic, COUNT(*) AS total, SUM(is_correct) AS correct
        FROM challenge_answers WHERE player_id = ? GROUP BY topic ORDER BY topic`).bind(player.id).all<Record<string, unknown>>(),
      d1.prepare(`SELECT challenge_date, score, total_questions, duration_seconds
        FROM challenge_submissions WHERE player_id = ? ORDER BY challenge_date DESC LIMIT 7`).bind(player.id).all<Record<string, unknown>>(),
      d1.prepare(`SELECT SUM(CASE WHEN resolved_at IS NULL THEN 1 ELSE 0 END) AS open_count,
        SUM(CASE WHEN resolved_at IS NOT NULL THEN 1 ELSE 0 END) AS resolved_count
        FROM challenge_mistakes WHERE player_id = ?`).bind(player.id).first<Record<string, number | null>>(),
      streakFor(player.id, todayUtc()),
    ]);

    const daysPlayed = Number(summary?.days_played ?? 0);
    const totalPoints = Number(summary?.total_points ?? 0);
    const bestScore = Number(summary?.best_score ?? 0);
    const correctAnswers = Number(answers?.correct_answers ?? 0);
    const totalAnswers = Number(answers?.total_answers ?? 0);
    const resolvedMistakes = Number(mistakes?.resolved_count ?? 0);
    const badges = [
      { id: "first-step", name: "First Step", icon: "🌟", description: "Completed the first daily challenge", earned: daysPlayed >= 1 },
      { id: "three-day", name: "On a Roll", icon: "🔥", description: "Built a 3-day learning streak", earned: streak >= 3 },
      { id: "perfect", name: "Perfect Score", icon: "💯", description: "Earned 100 points in one challenge", earned: bestScore >= 100 },
      { id: "points-500", name: "500 Club", icon: "🏅", description: "Earned 500 total points", earned: totalPoints >= 500 },
      { id: "mistake-master", name: "Mistake Master", icon: "🧠", description: "Corrected five previous mistakes", earned: resolvedMistakes >= 5 },
    ];

    return Response.json({
      hasProfile: true,
      nickname: player.nickname,
      summary: { daysPlayed, totalPoints, bestScore, streak, correctAnswers, totalAnswers, accuracy: totalAnswers ? Math.round(correctAnswers / totalAnswers * 100) : 0, openMistakes: Number(mistakes?.open_count ?? 0), resolvedMistakes },
      topics: topics.results.map((row) => ({ topic: String(row.topic), total: Number(row.total), correct: Number(row.correct), accuracy: Math.round(Number(row.correct) / Number(row.total) * 100) })),
      recent: recent.results.map((row) => ({ date: String(row.challenge_date), score: Number(row.score), totalQuestions: Number(row.total_questions), durationSeconds: Number(row.duration_seconds) })),
      badges,
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Progress is temporarily unavailable." }, { status: 503 });
  }
}
