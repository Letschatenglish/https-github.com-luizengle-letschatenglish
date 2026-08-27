import { env } from "cloudflare:workers";
import {
  currentUser,
  json,
} from "../_lib";

export async function GET(request: Request) {
  try {
    const user = await currentUser(request);
    if (!user) return json({ ok: true, loggedIn: false });

    const summary = await env.DB.prepare(
      `SELECT
         COUNT(*) AS activities,
         COALESCE(SUM(attempts), 0) AS attempts,
         COALESCE(SUM(questions_answered), 0) AS questions_answered,
         COALESCE(SUM(correct_answers), 0) AS correct_answers
       FROM student_progress
       WHERE user_id = ?`,
    )
      .bind(user.id)
      .first<{
        activities: number;
        attempts: number;
        questions_answered: number;
        correct_answers: number;
      }>();

    return json({
      ok: true,
      loggedIn: true,
      user,
      progress: summary || {
        activities: 0,
        attempts: 0,
        questions_answered: 0,
        correct_answers: 0,
      },
    });
  } catch (error) {
    console.error("me error", error);
    return json({ ok: false, error: "Could not read account status." }, 500);
  }
}
