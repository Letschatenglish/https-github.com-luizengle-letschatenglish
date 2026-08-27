import { env } from "cloudflare:workers";
import { currentUser, json } from "../auth/_lib";

type MistakePayload = {
  action?: "wrong" | "resolve";
  activityId?: string;
  activityTitle?: string;
  questionId?: string;
  prompt?: string;
  selectedAnswer?: string;
  correctAnswer?: string;
  category?: string;
  metadata?: unknown;
};

function clean(value: unknown, max = 2000) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function GET(request: Request) {
  try {
    const user = await currentUser(request);

    if (!user) {
      return json({ loggedIn: false, mistakes: [] }, 401);
    }

    const url = new URL(request.url);
    const includeResolved = url.searchParams.get("all") === "1";

    const query = includeResolved
      ? `SELECT *
         FROM activity_mistakes
         WHERE user_id = ?
         ORDER BY last_wrong_at DESC
         LIMIT 500`
      : `SELECT *
         FROM activity_mistakes
         WHERE user_id = ?
           AND resolved_at IS NULL
         ORDER BY last_wrong_at DESC
         LIMIT 500`;

    const rows = await env.DB.prepare(query)
      .bind(user.id)
      .all();

    return json({
      loggedIn: true,
      username: user.username,
      mistakes: rows.results ?? [],
    });
  } catch (error) {
    console.error("Activity mistake GET failed:", error);
    return json(
      { error: "Activity mistakes are temporarily unavailable." },
      503
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await currentUser(request);

    if (!user) {
      return json(
        {
          loggedIn: false,
          error: "Log in to save mistakes across devices.",
        },
        401
      );
    }

    const payload = (await request.json()) as MistakePayload;

    const action = payload.action ?? "wrong";
    const activityId = clean(payload.activityId, 200);
    const activityTitle = clean(payload.activityTitle, 300);
    const questionId = clean(payload.questionId, 300);

    if (!activityId || !questionId) {
      return json(
        { error: "activityId and questionId are required." },
        400
      );
    }

    if (action === "resolve") {
      await env.DB.prepare(
        `UPDATE activity_mistakes
         SET practice_correct_count = practice_correct_count + 1,
             resolved_at = CURRENT_TIMESTAMP
         WHERE user_id = ?
           AND activity_id = ?
           AND question_id = ?`
      )
        .bind(user.id, activityId, questionId)
        .run();

      return json({ ok: true, resolved: true });
    }

    const prompt = clean(payload.prompt, 5000);
    const selectedAnswer = clean(payload.selectedAnswer, 3000);
    const correctAnswer = clean(payload.correctAnswer, 3000);
    const category = clean(payload.category, 200);

    if (!activityTitle || !prompt || !correctAnswer) {
      return json(
        {
          error:
            "activityTitle, prompt, and correctAnswer are required for a wrong answer.",
        },
        400
      );
    }

    const id = crypto.randomUUID();
    const metadataJson =
      payload.metadata === undefined
        ? null
        : JSON.stringify(payload.metadata).slice(0, 10000);

    await env.DB.prepare(
      `INSERT INTO activity_mistakes (
         id,
         user_id,
         activity_id,
         activity_title,
         question_id,
         prompt,
         selected_answer,
         correct_answer,
         category,
         wrong_count,
         practice_correct_count,
         first_wrong_at,
         last_wrong_at,
         resolved_at,
         metadata_json
       )
       VALUES (
         ?, ?, ?, ?, ?, ?, ?, ?, ?,
         1, 0,
         CURRENT_TIMESTAMP,
         CURRENT_TIMESTAMP,
         NULL,
         ?
       )
       ON CONFLICT(user_id, activity_id, question_id)
       DO UPDATE SET
         activity_title = excluded.activity_title,
         prompt = excluded.prompt,
         selected_answer = excluded.selected_answer,
         correct_answer = excluded.correct_answer,
         category = excluded.category,
         wrong_count = activity_mistakes.wrong_count + 1,
         last_wrong_at = CURRENT_TIMESTAMP,
         resolved_at = NULL,
         metadata_json = excluded.metadata_json`
    )
      .bind(
        id,
        user.id,
        activityId,
        activityTitle,
        questionId,
        prompt,
        selectedAnswer || null,
        correctAnswer,
        category || null,
        metadataJson
      )
      .run();

    return json({ ok: true, saved: true });
  } catch (error) {
    console.error("Activity mistake POST failed:", error);
    return json(
      { error: "The mistake could not be saved." },
      503
    );
  }
}
