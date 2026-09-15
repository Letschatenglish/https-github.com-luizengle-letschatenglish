import { currentUser } from "../auth/_lib";
import { env } from "cloudflare:workers";

const SUPABASE_URL = "https://dgdgahbavkohjyzoedyt.supabase.co";
const SUPABASE_PUBLIC_KEY = "sb_publishable_PxbIUQJMlBo3nJ_2D5QmBA_MNQx2ESQ";
const SEASON = 2026;

type Game = {
  id: number;
  week: number;
  status: string;
  winner: string | null;
};

type PickRow = {
  player_key: string;
  player_name: string;
  game_id: number;
  selected_team: string;
};

function cleanName(value: unknown) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, 40) : "";
}

function nameKey(value: string) {
  return value.toLocaleLowerCase("en");
}

async function ensureAwardSchema() {
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS nfl_pickem_players (
    player_key TEXT PRIMARY KEY,
    player_name TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS nfl_pickem_picks (
    player_key TEXT NOT NULL,
    game_id INTEGER NOT NULL,
    selected_team TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (player_key, game_id)
  )`).run();

  const playerColumns = await env.DB.prepare(`PRAGMA table_info(nfl_pickem_players)`).all<{ name: string }>();
  if (!playerColumns.results.some((column) => column.name === "avatar_data")) {
    await env.DB.prepare(`ALTER TABLE nfl_pickem_players ADD COLUMN avatar_data TEXT`).run();
  }
}

async function readJson(response: Response) {
  const text = await response.text();
  try { return JSON.parse(text); } catch { return { error: text || `HTTP ${response.status}` }; }
}

async function loadGames() {
  const fields = "id,week,status,winner";
  const response = await fetch(`${SUPABASE_URL}/rest/v1/games?season=eq.${SEASON}&order=kickoff.asc&select=${fields}`, {
    headers: { apikey: SUPABASE_PUBLIC_KEY },
  });
  const data = await readJson(response);
  if (!response.ok || !Array.isArray(data)) throw new Error(data.message || data.error || "NFL results are unavailable.");
  return data as Game[];
}

export async function POST(request: Request) {
  try {
    const payload = await request.json() as {
      playerName?: unknown;
      gameId?: unknown;
      selectedTeam?: unknown;
      avatarData?: unknown;
    };
    const accountUser = await currentUser(request);
    const playerName = cleanName(accountUser?.username ?? payload.playerName);
    const avatarData = typeof payload.avatarData === "string" ? payload.avatarData : undefined;

    if (avatarData !== undefined) {
      if (playerName.length < 2) {
        return Response.json({ ok: false, error: "Player name is required." }, { status: 400 });
      }
      if (
        avatarData &&
        (!/^data:image\/(png|jpeg|webp);base64,/.test(avatarData) || avatarData.length > 150000)
      ) {
        return Response.json({ ok: false, error: "Avatar must be a small PNG, JPG, or WebP image." }, { status: 400 });
      }

      await ensureAwardSchema();
      const key = nameKey(playerName);
      await env.DB.prepare(`INSERT INTO nfl_pickem_players
        (player_key, player_name, avatar_data, updated_at)
        VALUES (?, ?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(player_key) DO UPDATE SET
          player_name = excluded.player_name,
          avatar_data = excluded.avatar_data,
          updated_at = CURRENT_TIMESTAMP`)
        .bind(key, playerName, avatarData || null)
        .run();

      return Response.json(
        { ok: true, avatarSaved: true },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const gameId = Number(payload.gameId);
    const selectedTeam = typeof payload.selectedTeam === "string" ? payload.selectedTeam : "";
    if (playerName.length < 2 || !Number.isInteger(gameId) || !selectedTeam) {
      return Response.json({ ok: false, error: "Missing or invalid pick details." }, { status: 400 });
    }

    const upstream = await fetch(`${SUPABASE_URL}/functions/v1/save-pick`, {
      method: "POST",
      headers: { apikey: SUPABASE_PUBLIC_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ playerName, gameId, selectedTeam }),
    });
    const data = await readJson(upstream);
    if (!upstream.ok || !data.ok) {
      return Response.json({ ok: false, error: data.error || "The pick could not be saved." }, { status: upstream.status || 502 });
    }

    await ensureAwardSchema();
    const key = nameKey(playerName);
    await env.DB.batch([
      env.DB.prepare(`INSERT INTO nfl_pickem_players (player_key, player_name, updated_at)
        VALUES (?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(player_key) DO UPDATE SET player_name = excluded.player_name, updated_at = CURRENT_TIMESTAMP`).bind(key, playerName),
      env.DB.prepare(`INSERT INTO nfl_pickem_picks (player_key, game_id, selected_team, updated_at)
        VALUES (?, ?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(player_key, game_id) DO UPDATE SET selected_team = excluded.selected_team, updated_at = CURRENT_TIMESTAMP`).bind(key, gameId, selectedTeam),
    ]);
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return Response.json({ ok: false, error: error instanceof Error ? error.message : "The pick could not be saved." }, { status: 503 });
  }
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);

    if (url.searchParams.get("avatars") === "1") {
      await ensureAwardSchema();
      const result = await env.DB.prepare(`
        SELECT player_name, avatar_data
        FROM nfl_pickem_players
        WHERE avatar_data IS NOT NULL AND avatar_data <> ''
      `).all<{ player_name: string; avatar_data: string }>();

      return Response.json(
        {
          avatars: Object.fromEntries(
            result.results.map((row) => [row.player_name, row.avatar_data])
          ),
        },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const accountUser = await currentUser(request);
    const playerName = cleanName(
      accountUser?.username ?? new URL(request.url).searchParams.get("playerName")
    );
    if (!playerName) return Response.json({ error: "Player name is required." }, { status: 400 });
    await ensureAwardSchema();
    const [games, pickResult] = await Promise.all([
      loadGames(),
      env.DB.prepare(`SELECT p.player_key, p.player_name, k.game_id, k.selected_team
        FROM nfl_pickem_players p JOIN nfl_pickem_picks k ON k.player_key = p.player_key`).all<PickRow>(),
    ]);

    const gameById = new Map(games.map((game) => [game.id, game]));
    const scores = new Map<string, Map<number, number>>();
    const names = new Map<string, string>();
    for (const pick of pickResult.results) {
      names.set(pick.player_key, pick.player_name);
      const game = gameById.get(Number(pick.game_id));
      if (!game?.winner) continue;
      const weekly = scores.get(pick.player_key) ?? new Map<number, number>();
      weekly.set(game.week, (weekly.get(game.week) ?? 0) + (pick.selected_team === game.winner ? 1 : 0));
      scores.set(pick.player_key, weekly);
    }

    const weeks = [...new Set(games.map((game) => game.week))].sort((a, b) => a - b);
    const completedWeeks = weeks.filter((week) => {
      const weekGames = games.filter((game) => game.week === week);
      return weekGames.length > 0 && weekGames.every((game) => game.status === "final");
    });
    const weeklyWinners = new Map<number, string[]>();
    for (const week of completedWeeks) {
      const entries = [...names.keys()].map((key) => ({ key, score: scores.get(key)?.get(week) ?? 0 }));
      const best = Math.max(0, ...entries.map((entry) => entry.score));
      weeklyWinners.set(week, best > 0 ? entries.filter((entry) => entry.score === best).map((entry) => entry.key) : []);
    }

    const key = nameKey(playerName);

    const savedPicks = Object.fromEntries(
      pickResult.results
        .filter((pick) => pick.player_key === key)
        .map((pick) => [
          Number(pick.game_id),
          pick.selected_team
        ])
    );

    const weeklyWins = completedWeeks.filter((week) => weeklyWinners.get(week)?.includes(key));
    const seasonComplete = weeks.length === 18 && completedWeeks.length === 18;
    const seasonTotals = [...names.keys()].map((playerKey) => ({
      key: playerKey,
      score: [...(scores.get(playerKey)?.values() ?? [])].reduce((sum, value) => sum + value, 0),
    }));
    const bestSeasonScore = Math.max(0, ...seasonTotals.map((entry) => entry.score));
    const seasonChampion = seasonComplete && bestSeasonScore > 0 && seasonTotals.some((entry) => entry.key === key && entry.score === bestSeasonScore);

    return Response.json({
      playerName,
      savedPicks,
      weeklyWins,
      weeklyWinner: weeklyWins.length > 0,
      seasonChampion,
      seasonComplete,
      completedWeeks,
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "NFL awards are temporarily unavailable." }, { status: 503 });
  }
}
