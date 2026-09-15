import { env } from "cloudflare:workers";
import { currentUser } from "../auth/_lib";

function noStore(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function GET(request: Request) {
  try {
    const user = await currentUser(request);

    if (!user?.isAdmin) {
      return noStore({ error: "Admin access required." }, 403);
    }

    const row = await env.DB.prepare(`
      SELECT
        COUNT(*) AS total_devices,
        SUM(CASE
          WHEN datetime(last_seen, '-3 hours') >= datetime('now', '-3 hours', 'start of day')
          THEN 1 ELSE 0 END
        ) AS visitors_today,
        COALESCE(SUM(sessions), 0) AS total_sessions,
        SUM(CASE
          WHEN datetime(last_seen, '-3 hours') >= datetime('now', '-3 hours', '-6 days', 'start of day')
          THEN 1 ELSE 0 END
        ) AS visitors_7_days
      FROM app_device_analytics
    `).first<{
      total_devices: number;
      visitors_today: number;
      total_sessions: number;
      visitors_7_days: number;
    }>();

    return noStore({
      ok: true,
      analytics: {
        visitorsToday: Number(row?.visitors_today ?? 0),
        sessionsToday: null,
        totalSessions: Number(row?.total_sessions ?? 0),
        timeZone: "America/Sao_Paulo",
        sessionScope: "Cumulative tracker records; daily session counts are unavailable.",
        visitorsLast7Days: Number(row?.visitors_7_days ?? 0),
        totalDevices: Number(row?.total_devices ?? 0),
      },
    });
  } catch (error) {
    console.error("admin analytics error", error);
    return noStore({ error: "Analytics are temporarily unavailable." }, 500);
  }
}
