import { env } from "cloudflare:workers";
import { json } from "../auth/_lib";

const PLATFORMS = new Set(["android", "ios", "other"]);

export async function GET() {
  try {
    const grouped = await env.DB.prepare(
      `SELECT platform, COUNT(*) AS count FROM academy_installs GROUP BY platform`,
    ).all<{ platform: string; count: number }>();

    const counts = { android: 0, ios: 0, other: 0 };
    for (const row of grouped.results || []) {
      if (row.platform in counts) counts[row.platform as keyof typeof counts] = Number(row.count) || 0;
    }

    return json({
      total: counts.android + counts.ios + counts.other,
      ...counts,
    });
  } catch (error) {
    console.error("Academy installs GET failed:", error);
    return json({ error: "Install statistics are temporarily unavailable." }, 503);
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const deviceId = typeof body.deviceId === "string" ? body.deviceId : "";
    const platform = typeof body.platform === "string" && PLATFORMS.has(body.platform) ? body.platform : "other";

    if (!/^[A-Za-z0-9_-]{8,100}$/.test(deviceId)) {
      return json({ error: "Invalid device ID." }, 400);
    }

    await env.DB.prepare(
      `INSERT INTO academy_installs (device_id, platform, first_seen, last_seen)
       VALUES (?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
       ON CONFLICT(device_id) DO UPDATE SET
         platform = excluded.platform,
         last_seen = CURRENT_TIMESTAMP`,
    ).bind(deviceId, platform).run();

    return json({ ok: true });
  } catch (error) {
    console.error("Academy installs POST failed:", error);
    return json({ error: "Install could not be recorded." }, 503);
  }
}
