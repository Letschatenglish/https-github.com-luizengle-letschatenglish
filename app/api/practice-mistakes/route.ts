import { getQuestionById, publicQuestion } from "../../../lib/daily-challenge";
import { ensureLearningSchema, learningDb, playerForDevice, validDeviceId } from "../../../lib/learning-db";

export async function POST(request: Request) {
  try {
    const payload = await request.json() as { deviceId?: unknown; action?: unknown; questionId?: unknown; selected?: unknown };
    if (!validDeviceId(payload.deviceId)) return Response.json({ error: "This device could not be identified." }, { status: 400 });
    await ensureLearningSchema();
    const player = await playerForDevice(payload.deviceId);
    if (!player) return Response.json({ hasProfile: false });
    const d1 = learningDb();

    if (payload.action === "answer") {
      if (typeof payload.questionId !== "string" || !Number.isInteger(payload.selected)) return Response.json({ error: "Choose an answer first." }, { status: 400 });
      const question = getQuestionById(payload.questionId);
      if (!question || Number(payload.selected) < 0 || Number(payload.selected) >= question.options.length) return Response.json({ error: "That question is unavailable." }, { status: 400 });
      const correct = Number(payload.selected) === question.correct;
      if (correct) {
        await d1.prepare(`UPDATE challenge_mistakes SET practice_correct_count = practice_correct_count + 1,
          resolved_at = CURRENT_TIMESTAMP WHERE player_id = ? AND question_id = ?`).bind(player.id, question.id).run();
      } else {
        await d1.prepare(`UPDATE challenge_mistakes SET wrong_count = wrong_count + 1,
          last_wrong_at = CURRENT_TIMESTAMP, resolved_at = NULL WHERE player_id = ? AND question_id = ?`).bind(player.id, question.id).run();
      }
      const remaining = await d1.prepare("SELECT COUNT(*) AS count FROM challenge_mistakes WHERE player_id = ? AND resolved_at IS NULL").bind(player.id).first<{ count: number }>();
      return Response.json({ correct, correctIndex: question.correct, explanation: question.explanation, remaining: Number(remaining?.count ?? 0) });
    }

    const rows = await d1.prepare(`SELECT question_id, wrong_count FROM challenge_mistakes
      WHERE player_id = ? AND resolved_at IS NULL ORDER BY last_wrong_at DESC LIMIT 20`).bind(player.id).all<{ question_id: string; wrong_count: number }>();
    const questions = rows.results.map((row) => {
      const question = getQuestionById(row.question_id);
      return question ? { ...publicQuestion(question), wrongCount: row.wrong_count } : null;
    }).filter(Boolean);
    return Response.json({ hasProfile: true, nickname: player.nickname, questions }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Mistake practice is temporarily unavailable." }, { status: 503 });
  }
}
