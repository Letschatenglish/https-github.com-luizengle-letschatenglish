import { env } from "cloudflare:workers";
import { currentUser, json } from "../auth/_lib";
import { ensureLearningSchema, learningDb, streakFor } from "../../../lib/learning-db";
import { todayUtc } from "../../../lib/daily-challenge";

export async function GET(request: Request) {
  try {
    const user = await currentUser(request);

    if (!user) {
      return json({ loggedIn: false }, 401);
    }

    await ensureLearningSchema();

    const challengeDb = learningDb();
    const challengeNicknameKey = user.username.trim().toLocaleLowerCase("en-US");
    const challengePlayer = await challengeDb
      .prepare("SELECT id FROM challenge_players WHERE nickname_key = ? LIMIT 1")
      .bind(challengeNicknameKey)
      .first<{ id: number }>();

    const [
      attempts,
      mistakes,
      days,
      recent,
      activities,
      beginnerCourse,
      starterCourse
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
      ).bind(user.id).all(),

      env.DB.prepare(
        `SELECT state_json, updated_at
         FROM beginner_course_progress
         WHERE user_id = ? AND course_id = ?
         LIMIT 1`
      ).bind(user.id, "english-from-zero-part-2").first<{ state_json: string; updated_at: string }>(),

      env.DB.prepare(
        `SELECT state_json, updated_at
         FROM beginner_course_progress
         WHERE user_id = ? AND course_id = ?
         LIMIT 1`
      ).bind(user.id, "english-from-zero-part-1").first<{ state_json: string; updated_at: string }>()
    ]);

    const challengeSummary = challengePlayer
      ? await challengeDb.prepare(
          `SELECT
             COUNT(*) AS days_played,
             COALESCE(SUM(score), 0) AS total_points,
             COALESCE(MAX(score), 0) AS best_score
           FROM challenge_submissions
           WHERE player_id = ?`
        ).bind(challengePlayer.id).first<Record<string, number>>()
      : null;

    const challengeAnswers = challengePlayer
      ? await challengeDb.prepare(
          `SELECT
             COUNT(*) AS total_answers,
             COALESCE(SUM(is_correct), 0) AS correct_answers
           FROM challenge_answers
           WHERE player_id = ?`
        ).bind(challengePlayer.id).first<Record<string, number>>()
      : null;

    const challengeStreak = challengePlayer
      ? await streakFor(challengePlayer.id, todayUtc())
      : 0;

    const attemptCount = Number(attempts?.attempts ?? 0);
    const accountPoints = Number(attempts?.total_points ?? 0);
    const challengePoints = Number(challengeSummary?.total_points ?? 0);
    const totalPoints = accountPoints + challengePoints;

    const bestScore = Math.max(
      Number(attempts?.best_score ?? 0),
      Number(challengeSummary?.best_score ?? 0)
    );

    const totalAnswers =
      Number(attempts?.total_answers ?? 0) +
      Number(challengeAnswers?.total_answers ?? 0);

    const correctAnswers =
      Number(attempts?.correct_answers ?? 0) +
      Number(challengeAnswers?.correct_answers ?? 0);

    const totalMistakes = Number(mistakes?.total_mistakes ?? 0);
    const openMistakes = Number(mistakes?.open_count ?? 0);
    const resolvedMistakes = Number(mistakes?.resolved_count ?? 0);

    const daysPlayed = Math.max(
      Number(days?.days_played ?? 0),
      Number(challengeSummary?.days_played ?? 0)
    );

    const accuracy =
      totalAnswers > 0
        ? Math.round((correctAnswers / totalAnswers) * 100)
        : 0;

    const hasActivity =
      attemptCount > 0 ||
      totalMistakes > 0 ||
      resolvedMistakes > 0;

    let englishStarterEarned = false;
    let englishStarterEarnedAt: string | null = null;

    if (starterCourse?.state_json) {
      try {
        const starterState = JSON.parse(starterCourse.state_json) as Record<string, unknown>;
        englishStarterEarned =
          starterState.completed === true &&
          starterState.ready === true &&
          Number(starterState.score ?? 0) >= 12;

        if (englishStarterEarned) {
          englishStarterEarnedAt = starterCourse.updated_at ?? null;
        }
      } catch {
        englishStarterEarned = false;
      }
    }

    let bridgeBuilderEarned = false;
    let bridgeBuilderEarnedAt: string | null = null;

    if (beginnerCourse?.state_json) {
      try {
        const courseState = JSON.parse(beginnerCourse.state_json) as Record<string, any>;
        const completed = Array.isArray(courseState.completed) ? courseState.completed : [];
        const speaking = Array.isArray(courseState.speaking) ? courseState.speaking : [];
        const scores = courseState.scores && typeof courseState.scores === "object" ? courseState.scores : {};
        const voice = courseState.voiceTest && typeof courseState.voiceTest === "object" ? courseState.voiceTest : {};

        let points = 0;
        for (let unit = 1; unit <= 10; unit += 1) {
          points += Number(scores[`u${unit}`] ?? 0);
        }

        const percent = Math.round((points / 35) * 100);

        bridgeBuilderEarned =
          completed.length >= 10 &&
          speaking.length >= 8 &&
          Number(scores.u10 ?? 0) >= 6 &&
          voice.completed === true &&
          Number(voice.overall ?? 0) >= 70 &&
          percent >= 80;

        if (bridgeBuilderEarned) {
          bridgeBuilderEarnedAt = beginnerCourse.updated_at ?? null;
        }
      } catch {
        bridgeBuilderEarned = false;
      }
    }

    return json({
      hasProfile: true,
      accountBased: true,
      nickname: user.username,

      summary: {
        daysPlayed,
        totalPoints,
        bestScore,
        streak: challengeStreak,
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
        },
        {
          id: "english-starter",
          name: "English Starter",
          icon: "🌱",
          description: englishStarterEarned
            ? `Completed English From Zero Part 1${englishStarterEarnedAt ? ` · earned ${englishStarterEarnedAt.slice(0, 10)}` : ""}`
            : "Complete English From Zero Part 1 and pass Ready for Class with at least 12/15.",
          earned: englishStarterEarned
        },
        {
          id: "bridge-builder",
          name: "Bridge Builder",
          icon: "🌉",
          description: bridgeBuilderEarned
            ? `Completed English From Zero Part 2${bridgeBuilderEarnedAt ? ` · earned ${bridgeBuilderEarnedAt.slice(0, 10)}` : ""}`
            : "Complete English From Zero Part 2 and pass the final readiness requirements.",
          earned: bridgeBuilderEarned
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
