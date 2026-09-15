import { env } from "cloudflare:workers";
import { currentUser } from "../auth/_lib";

type AdminSettingKey = "voiceRelayRounds" | "activityDelayMs";

type AdminCommand =
  | { action: "preview"; key: AdminSettingKey; value: number }
  | { action: "apply"; key: AdminSettingKey; value: number; confirm: true };

const SETTINGS = {
  voiceRelayRounds: {
    dbKey: "admin.voiceRelayRounds",
    label: "Voice Relay rounds",
    defaultValue: 10,
    min: 3,
    max: 20,
  },
  activityDelayMs: {
    dbKey: "admin.activityDelayMs",
    label: "Activity delay",
    defaultValue: 650,
    min: 0,
    max: 10000,
  },
} as const;

function noStore(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  try {
    const user = await currentUser(request);

    if (!user?.isAdmin) {
      return noStore({ error: "Admin access required." }, 403);
    }

    const origin = request.headers.get("Origin");
    if (origin && origin !== new URL(request.url).origin) return noStore({ error: "Same-origin request required." }, 403);
    let body: Partial<AdminCommand>;
    try { body = await request.json(); } catch { return noStore({ error: "Invalid command." }, 400); }
    if (!body || typeof body !== "object") return noStore({ error: "Invalid command." }, 400);

    if (body.key !== "voiceRelayRounds" && body.key !== "activityDelayMs") {
      return noStore({ error: "Unsupported admin setting." }, 400);
    }

    const setting = SETTINGS[body.key];
    const value = body.value;

    if (typeof value !== "number" || !Number.isInteger(value) || value < setting.min || value > setting.max) {
      return noStore({
        error: `${setting.label} must be between ${setting.min} and ${setting.max}.`,
      }, 400);
    }

    if (body.action === "preview") {
      const current = await env.DB.prepare(
        "SELECT value FROM schema_meta WHERE key = ?"
      ).bind(setting.dbKey).first<{ value: string }>();

      return noStore({
        ok: true,
        preview: {
          key: body.key,
          label: setting.label,
          currentValue: current && Number.isInteger(Number(current.value)) && Number(current.value) >= setting.min && Number(current.value) <= setting.max ? Number(current.value) : setting.defaultValue,
          proposedValue: value,
          message: `Change ${setting.label} to ${value}${body.key === "activityDelayMs" ? " milliseconds" : " rounds"}.`,
        },
      });
    }

    if (body.action === "apply") {
      if (body.confirm !== true) {
        return noStore({ error: "Explicit confirmation is required." }, 400);
      }

      await env.DB.prepare(
        `INSERT INTO schema_meta (key, value)
         VALUES (?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`
      ).bind(setting.dbKey, String(value)).run();

      return noStore({
        ok: true,
        applied: {
          key: body.key,
          label: setting.label,
          value,
        },
        message: `${setting.label} changed to ${value}${body.key === "activityDelayMs" ? " milliseconds" : " rounds"}.`,
      });
    }

    return noStore({ error: "Unsupported admin action." }, 400);
  } catch (error) {
    console.error("admin-command error", error);
    return noStore({ error: "Admin command could not be processed." }, 500);
  }
}

export async function GET() {
  try {
    const rows = await env.DB.prepare(
      "SELECT key, value FROM schema_meta WHERE key IN (?, ?)"
    )
      .bind(
        SETTINGS.voiceRelayRounds.dbKey,
        SETTINGS.activityDelayMs.dbKey
      )
      .all<{ key: string; value: string }>();

    const values = new Map(
      (rows.results || []).map((row) => [row.key, Number(row.value)])
    );

    const relayValue = values.get(SETTINGS.voiceRelayRounds.dbKey);
    const delayValue = values.get(SETTINGS.activityDelayMs.dbKey);

    const voiceRelayRounds =
      Number.isInteger(relayValue) &&
      relayValue! >= SETTINGS.voiceRelayRounds.min &&
      relayValue! <= SETTINGS.voiceRelayRounds.max
        ? relayValue!
        : 10;

    const activityDelayMs =
      Number.isInteger(delayValue) &&
      delayValue! >= SETTINGS.activityDelayMs.min &&
      delayValue! <= SETTINGS.activityDelayMs.max
        ? delayValue!
        : 650;

    return noStore({
      ok: true,
      settings: {
        voiceRelayRounds,
        activityDelayMs,
      },
    });
  } catch (error) {
    console.error("admin settings read error", error);

    return noStore({
      ok: true,
      defaultsUsed: true,
      settings: {
        voiceRelayRounds: 10,
        activityDelayMs: 650,
      },
    });
  }
}
