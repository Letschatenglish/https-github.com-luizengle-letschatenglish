import { env } from "cloudflare:workers";
import { currentUser, json } from "../auth/_lib";

export async function GET(request: Request) {
  try {
    const user = await currentUser(request);

    if (!user) {
      return json({ loggedIn: false }, 401);
    }

    const [
      attempts,
      mistakes,
      days,
      recent,
      activities
    ] = await Promise.all([
      env.DB.prepare(
        `SELECT
           COUNT(*) AS attempts,
           COALESCE(SUM(score), 0) AS total_points,
           COALESCE(MAX(score), 0) AS best_score,
           COALESCE(SUM(total_questions), 0) AS total_answers,
           COALESCE(SUM(correct_answers), 0) AS correct_answers
         FROM activity_attempts
         WHERE user_id = ?`
      ).bind(user.id).first<Record<string, number>>(),

      env.DB.prepare(
        `SELECT
           COUNT(*) AS total_mistakes,
           SUM(CASE WHEN resolved_at IS NULL THEN 1 ELSE 0 END) AS open_count,
           SUM(CASE WHEN resolved_at IS NOT NULL THEN 1 ELSE 0 END) AS resolved_count
         FROM activity_mistakes
         WHERE user_id = ?`
      ).bind(user.id).first<Record<string, number>>(),

      env.DB.prepare(
        `SELECT COUNT(DISTINCT day) AS days_played
         FROM (
           SELECT date(completed_at) AS day
           FROM activity_attempts
           WHERE user_id = ?
           UNION
           SELECT date(last_wrong_at) AS day
           FROM activity_mistakes
           WHERE user_id = ?
         )`
      ).bind(user.id, user.id).first<{ days_played: number }>(),

      env.DB.prepare(
        `SELECT
           activity_id,
           score,
           total_questions,
           correct_answers,
           completed_at
         FROM activity_attempts
         WHERE user_id = ?
         ORDER BY completed_at DESC
         LIMIT 10`
      ).bind(user.id).all(),

      env.DB.prepare(
        `SELECT
           activity_title,
           COUNT(*) AS mistakes,
           SUM(CASE WHEN resolved_at IS NULL THEN 1 ELSE 0 END) AS open_mistakes
         FROM activity_mistakes
         WHERE user_id = ?
         GROUP BY activity_title
         ORDER BY MAX(last_wrong_at) DESC`
      ).bind(user.id).all()
    ]);

    const attemptCount = Number(attempts?.attempts ?? 0);
    const totalPoints = Number(attempts?.total_points ?? 0);
    const bestScore = Number(attempts?.best_score ?? 0);
    const totalAnswers = Number(attempts?.total_answers ?? 0);
    const correctAnswers = Number(attempts?.correct_answers ?? 0);

    const totalMistakes = Number(mistakes?.total_mistakes ?? 0);
    const openMistakes = Number(mistakes?.open_count ?? 0);
    const resolvedMistakes = Number(mistakes?.resolved_count ?? 0);
    const daysPlayed = Number(days?.days_played ?? 0);

    const accuracy =
      totalAnswers > 0
        ? Math.round((correctAnswers / totalAnswers) * 100)
        : 0;

    const hasActivity =
      attemptCount > 0 ||
      totalMistakes > 0 ||
      resolvedMistakes > 0;

    return json({
      hasProfile: true,
      accountBased: true,
      nickname: user.username,

      summary: {
        daysPlayed,
        totalPoints,
        bestScore,
        streak: 0,
        correctAnswers,
        totalAnswers,
        accuracy,
        openMistakes,
        resolvedMistakes,
        activityAttempts: attemptCount,
        totalMistakes
      },

      topics: [],

      recent: (recent.results ?? []).map((row: any) => ({
        date: String(row.completed_at ?? ""),
        score: Number(row.score ?? 0),
        totalQuestions: Number(row.total_questions ?? 0),
        correctAnswers: Number(row.correct_answers ?? 0),
        activityId: String(row.activity_id ?? "")
      })),

      activities: activities.results ?? [],

      badges: [
        {
          id: "first-step",
          name: "First Step",
          icon: "🌟",
          description: "Started practicing English",
          earned: hasActivity
        },
        {
          id: "mistake-master",
          name: "Mistake Master",
          icon: "🧠",
          description: "Corrected five previous mistakes",
          earned: resolvedMistakes >= 5
        }
      ]
    });
  } catch (error) {
    console.error("Account progress failed:", error);

    return json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Account progress is temporarily unavailable."
      },
      503
    );
  }
}
