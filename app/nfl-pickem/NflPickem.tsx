"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

const SUPABASE_URL = "https://dgdgahbavkohjyzoedyt.supabase.co";
const SUPABASE_PUBLIC_KEY = "sb_publishable_PxbIUQJMlBo3nJ_2D5QmBA_MNQx2ESQ";
const SEASON = 2026;
const PLAYER_KEY = "lceNflPickemPlayerNameV1";
const NFL_LOGO_BASE_URL = "https://a.espncdn.com/i/teamlogos/nfl/500";

const NFL_TEAMS = [
  ["ARI", "Arizona Cardinals"], ["ATL", "Atlanta Falcons"], ["BAL", "Baltimore Ravens"], ["BUF", "Buffalo Bills"],
  ["CAR", "Carolina Panthers"], ["CHI", "Chicago Bears"], ["CIN", "Cincinnati Bengals"], ["CLE", "Cleveland Browns"],
  ["DAL", "Dallas Cowboys"], ["DEN", "Denver Broncos"], ["DET", "Detroit Lions"], ["GB", "Green Bay Packers"],
  ["HOU", "Houston Texans"], ["IND", "Indianapolis Colts"], ["JAX", "Jacksonville Jaguars"], ["KC", "Kansas City Chiefs"],
  ["LV", "Las Vegas Raiders"], ["LAC", "Los Angeles Chargers"], ["LAR", "Los Angeles Rams"], ["MIA", "Miami Dolphins"],
  ["MIN", "Minnesota Vikings"], ["NE", "New England Patriots"], ["NO", "New Orleans Saints"], ["NYG", "New York Giants"],
  ["NYJ", "New York Jets"], ["PHI", "Philadelphia Eagles"], ["PIT", "Pittsburgh Steelers"], ["SEA", "Seattle Seahawks"],
  ["SF", "San Francisco 49ers"], ["TB", "Tampa Bay Buccaneers"], ["TEN", "Tennessee Titans"], ["WSH", "Washington Commanders"],
] as const;

type NflTeam = { code: string; name: string };

function normalizeTeam(value: string) {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

const NFL_TEAM_BY_ALIAS = NFL_TEAMS.reduce<Record<string, NflTeam>>((teams, [code, name]) => {
  const team = { code, name };
  teams[normalizeTeam(code)] = team;
  teams[normalizeTeam(name)] = team;
  return teams;
}, {});

NFL_TEAM_BY_ALIAS.JAC = NFL_TEAM_BY_ALIAS.JAX;
NFL_TEAM_BY_ALIAS.WAS = NFL_TEAM_BY_ALIAS.WSH;
NFL_TEAM_BY_ALIAS.WASHINGTONREDSKINS = NFL_TEAM_BY_ALIAS.WSH;

function TeamLogo({ team, size = "regular" }: { team: string; size?: "regular" | "small" }) {
  const info = NFL_TEAM_BY_ALIAS[normalizeTeam(team)];
  const initials = (info?.code || team.replace(/[^a-z0-9]/gi, "").slice(0, 3) || "NFL").toUpperCase();

  return <span className={`pickem-team-logo ${size === "small" ? "small" : ""}`}>
    <span aria-hidden="true">{initials}</span>
    {info && <img src={`${NFL_LOGO_BASE_URL}/${info.code.toLowerCase()}.png`} alt={`${info.name} logo`} loading="lazy" decoding="async" onError={(event) => { event.currentTarget.hidden = true; }} />}
  </span>;
}

type Game = {
  id: number;
  week: number;
  away_team: string;
  home_team: string;
  kickoff: string;
  status: string;
  away_score: number | null;
  home_score: number | null;
  winner: string | null;
};

type Ranking = {
  rank: number;
  name: string;
  total_points: number;
  graded_games: number;
};

type Awards = {
  weeklyWins: number[];
  weeklyWinner: boolean;
  seasonChampion: boolean;
  seasonComplete: boolean;
};

type AccountUser = {
  id: string;
  username: string;
};

function pickKey(playerName: string) {
  return `lceNflPickem2026:${playerName.trim().toLocaleLowerCase()}`;
}

function readPicks(playerName: string): Record<number, string> {
  if (!playerName.trim()) return {};
  try {
    const saved = JSON.parse(localStorage.getItem(pickKey(playerName)) || "{}");
    return saved && typeof saved === "object" ? saved : {};
  } catch {
    return {};
  }
}

async function readJson(response: Response) {
  const text = await response.text();
  try { return JSON.parse(text); } catch { return { error: text || `HTTP ${response.status}` }; }
}

export default function NflPickem() {
  const [games, setGames] = useState<Game[]>([]);
  const [rankings, setRankings] = useState<Ranking[]>([]);
  const [avatars, setAvatars] = useState<Record<string, string>>({});
  const [awards, setAwards] = useState<Awards>({ weeklyWins: [], weeklyWinner: false, seasonChampion: false, seasonComplete: false });
  const [week, setWeek] = useState(1);
  const [playerName, setPlayerName] = useState("");
  const [accountUser, setAccountUser] = useState<AccountUser | null>(null);
  const [picks, setPicks] = useState<Record<number, string>>({});
  const [savedPicks, setSavedPicks] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("Loading the 2026 schedule…");
  const [saving, setSaving] = useState(false);
  const [now, setNow] = useState(0);

  const loadLeaderboard = useCallback(async () => {
    const path = "leaderboard?select=rank,name,total_points,graded_games&order=rank.asc&limit=100";

    const [leaderboardResponse, avatarResponse] = await Promise.all([
      fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
        headers: { apikey: SUPABASE_PUBLIC_KEY },
      }),
      fetch("/api/nfl-pickem?avatars=1", {
        cache: "no-store",
        credentials: "same-origin",
      }),
    ]);

    const leaderboardData = await readJson(leaderboardResponse);
    const avatarData = await readJson(avatarResponse);

    if (!leaderboardResponse.ok || !Array.isArray(leaderboardData)) {
      throw new Error(leaderboardData.message || leaderboardData.error || "Leaderboard unavailable");
    }

    setRankings(leaderboardData);
    setAvatars(
      avatarResponse.ok && avatarData.avatars && typeof avatarData.avatars === "object"
        ? avatarData.avatars
        : {}
    );
  }, []);

  const loadAwards = useCallback(async (name: string) => {
    const cleanName = name.trim();
    if (!cleanName) return;
    const response = await fetch(`/api/nfl-pickem?playerName=${encodeURIComponent(cleanName)}`, {
      cache: "no-store",
      credentials: "same-origin",
    });
    const data = await readJson(response);

    if (response.ok) {
      setAwards(data);

      if (
        data.savedPicks &&
        typeof data.savedPicks === "object"
      ) {
        const serverPicks =
          data.savedPicks as Record<number, string>;

        setSavedPicks(serverPicks);

        setPicks((current) => ({
          ...serverPicks,
          ...current,
        }));

        try {
          localStorage.setItem(
            pickKey(data.playerName || cleanName),
            JSON.stringify(serverPicks)
          );
        } catch {
          /* storage unavailable */
        }
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    const clock = window.setInterval(() => setNow(Date.now()), 30_000);
    setNow(Date.now());

    async function load() {
      try {
        let savedName = localStorage.getItem(PLAYER_KEY) || "";
        const previousSavedName = savedName;

        try {
          const accountResponse = await fetch("/api/auth/me", {
            cache: "no-store",
            credentials: "same-origin",
          });
          const accountData = await readJson(accountResponse);
          if (accountResponse.ok && accountData.loggedIn && accountData.user?.username) {
            const user = accountData.user as AccountUser;
            savedName = user.username;
            setAccountUser(user);
            localStorage.setItem(PLAYER_KEY, savedName);
          } else {
            setAccountUser(null);
          }
        } catch {
          setAccountUser(null);
        }

        const accountStoredPicks = readPicks(savedName);

        const legacyStoredPicks =
          previousSavedName &&
          previousSavedName !== savedName
            ? readPicks(previousSavedName)
            : {};

        const storedPicks = {
          ...legacyStoredPicks,
          ...accountStoredPicks,
        };
        setPlayerName(savedName);
        setPicks(storedPicks);
        setSavedPicks(storedPicks);

        const fields = "id,week,away_team,home_team,kickoff,status,away_score,home_score,winner";
        const response = await fetch(`${SUPABASE_URL}/rest/v1/games?season=eq.${SEASON}&order=kickoff.asc&select=${fields}`, {
          headers: { apikey: SUPABASE_PUBLIC_KEY },
        });
        const data = await readJson(response);
        if (!response.ok || !Array.isArray(data)) throw new Error(data.message || data.error || "Schedule unavailable");
        setGames(data);
        const nextGame = data.find((game: Game) => new Date(game.kickoff).getTime() > Date.now());
        if (nextGame) setWeek(nextGame.week);
        await loadLeaderboard();
        if (savedName) {
          for (const game of data as Game[]) {
            const selectedTeam = storedPicks[game.id];
            if (!selectedTeam || new Date(game.kickoff).getTime() <= Date.now()) continue;
            await fetch("/api/nfl-pickem", {
              method: "POST",
              credentials: "same-origin",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ playerName: savedName, gameId: game.id, selectedTeam }),
            }).catch(() => undefined);
          }
          await loadAwards(savedName);
        }
        setMessage(savedName
          ? `Signed in as ${savedName}. Select your teams and save your picks.`
          : "Select your teams now. Enter your student name before saving.");
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "The schedule could not be loaded.");
      } finally {
        setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
      window.clearInterval(clock);
    };
  }, [loadAwards, loadLeaderboard]);

  const weeks = useMemo(() => [...new Set(games.map((game) => game.week))].sort((a, b) => a - b), [games]);
  const weeklyGames = useMemo(() => games.filter((game) => game.week === week), [games, week]);
  const unsavedGames = useMemo(() => weeklyGames.filter((game) => {
    const selectedTeam = picks[game.id];
    return selectedTeam && selectedTeam !== savedPicks[game.id] && now < new Date(game.kickoff).getTime();
  }), [now, picks, savedPicks, weeklyGames]);

  function rememberPlayer() {
    if (accountUser) return;
    const cleanName = playerName.trim();
    setPlayerName(cleanName);
    if (cleanName) localStorage.setItem(PLAYER_KEY, cleanName);
    const storedPicks = readPicks(cleanName);
    setPicks(storedPicks);
    setSavedPicks(storedPicks);
    if (cleanName) void loadAwards(cleanName);
  }

  function selectPick(game: Game, selectedTeam: string) {
    if (now >= new Date(game.kickoff).getTime()) {
      setMessage("That game is locked because kickoff has passed.");
      return;
    }
    setPicks((current) => ({ ...current, [game.id]: selectedTeam }));
    setMessage(`Selection ready: ${selectedTeam}. Use the Save Week ${game.week} Picks button above the games.`);
  }

  async function saveWeekPicks() {
    const cleanName = playerName.trim();
    if (cleanName.length < 2 || cleanName.length > 40) {
      setMessage("Enter a student name between 2 and 40 characters first.");
      return;
    }
    if (unsavedGames.length === 0) {
      setMessage(`Choose at least one team for Week ${week} before saving.`);
      return;
    }

    setSaving(true);
    setMessage(`Saving ${unsavedGames.length} Week ${week} ${unsavedGames.length === 1 ? "pick" : "picks"}…`);
    let nextSaved = { ...savedPicks };
    try {
      for (const game of unsavedGames) {
        const selectedTeam = picks[game.id]!;
        const response = await fetch("/api/nfl-pickem", {
          method: "POST",
          credentials: "same-origin",
          headers: { apikey: SUPABASE_PUBLIC_KEY, "Content-Type": "application/json" },
          body: JSON.stringify({ playerName: cleanName, gameId: game.id, selectedTeam }),
        });
        const data = await readJson(response);
        if (!response.ok || !data.ok) throw new Error(data.error || "Picks could not be saved");
        nextSaved = { ...nextSaved, [game.id]: selectedTeam };
        setSavedPicks(nextSaved);
        localStorage.setItem(pickKey(cleanName), JSON.stringify(nextSaved));
      }
      setPlayerName(cleanName);
      localStorage.setItem(PLAYER_KEY, cleanName);
      setMessage(`✓ ${unsavedGames.length} Week ${week} ${unsavedGames.length === 1 ? "pick" : "picks"} saved successfully.`);
      await loadLeaderboard();
      await loadAwards(cleanName);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Picks could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  async function savePlayerAvatar(file: File) {
    const cleanName = playerName.trim();

    if (cleanName.length < 2) {
      setMessage("Enter your student name before choosing a logo.");
      return;
    }

    if (!file.type.match(/^image\/(png|jpeg|webp)$/)) {
      setMessage("Choose a PNG, JPG, or WebP image.");
      return;
    }

    try {
      setMessage("Preparing your logo…");

      const imageUrl = URL.createObjectURL(file);
      const image = new Image();

      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error("That image could not be opened."));
        image.src = imageUrl;
      });

      const size = 128;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;

      const context = canvas.getContext("2d");
      if (!context) throw new Error("Image processing is unavailable.");

      const sourceSize = Math.min(image.naturalWidth, image.naturalHeight);
      const sourceX = (image.naturalWidth - sourceSize) / 2;
      const sourceY = (image.naturalHeight - sourceSize) / 2;

      context.drawImage(
        image,
        sourceX,
        sourceY,
        sourceSize,
        sourceSize,
        0,
        0,
        size,
        size
      );

      URL.revokeObjectURL(imageUrl);

      const avatarData = canvas.toDataURL("image/webp", 0.78);

      const response = await fetch("/api/nfl-pickem", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          playerName: cleanName,
          avatarData,
        }),
      });

      const data = await readJson(response);

      if (!response.ok || !data.ok) {
        throw new Error(data.error || "Your logo could not be saved.");
      }

      if (!accountUser) {
        localStorage.setItem(PLAYER_KEY, cleanName);
      }

      setPlayerName(cleanName);
      setMessage("✓ Your Pick’em logo was saved.");
      await loadLeaderboard();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Your logo could not be saved."
      );
    }
  }

  return <>
    <section className="pickem-hero">
      <div className="shell pickem-hero-grid">
        <div>
          <p className="eyebrow"><span /> Weekly student challenge</p>
          <h1>NFL Pick&apos;em <em>2026.</em></h1>
          <p>Choose each winner before kickoff, follow the live scores, and climb the shared Let’s Chat English leaderboard.</p>
        </div>
        <aside><span aria-hidden="true">🏈</span><strong>1 point</strong><small>for every correct pick</small></aside>
      </div>
    </section>

    <section className="section pickem-section">
      <div className="shell pickem-layout">
        <div className="pickem-main">
          <section className="pickem-card pickem-player" aria-labelledby="player-title">
            <div><p className="pickem-kicker">Your entry</p><h2 id="player-title">{accountUser ? `Signed in as ${accountUser.username}` : "Choose your student name"}</h2><p>{accountUser ? "Your account session and NFL entry stay connected on this device." : "You can select teams first. Enter your name before saving so your picks appear on the leaderboard."}</p></div>
            <label><span>{accountUser ? "Signed-in nickname" : "Student name"}</span><input value={playerName} maxLength={40} autoComplete="nickname" placeholder="Example: Luiz" readOnly={Boolean(accountUser)} aria-readonly={Boolean(accountUser)} onChange={(event) => setPlayerName(event.target.value)} onBlur={rememberPlayer} /></label>
            <label className="pickem-avatar-upload">
              <span>Pick’em logo</span>
              <span className="pickem-avatar-button">📸 Choose Logo</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0];
                  if (file) void savePlayerAvatar(file);
                  event.currentTarget.value = "";
                }}
              />
              <small>Your picture will be cropped to a small square logo.</small>
            </label>
            <p className="pickem-status" role="status" aria-live="polite">{message}</p>
          </section>

          <section className="pickem-card" aria-labelledby="matchups-title">
            <div className="pickem-heading"><div><p className="pickem-kicker">2026 regular season</p><h2 id="matchups-title">Weekly matchups</h2></div><strong>Week {week}</strong></div>
            <div className="pickem-weeks" aria-label="Choose NFL week">
              {(weeks.length ? weeks : Array.from({ length: 18 }, (_, index) => index + 1)).map((number) => <button type="button" key={number} className={number === week ? "active" : ""} aria-pressed={number === week} onClick={() => setWeek(number)}>W{number}</button>)}
            </div>
            <div className="pickem-save-bar">
              <div><strong>{unsavedGames.length ? `${unsavedGames.length} ${unsavedGames.length === 1 ? "pick" : "picks"} ready` : "Select your winners, then save"}</strong><small>Your choices are official only after you save them.</small></div>
              <button type="button" onClick={() => void saveWeekPicks()} disabled={saving || loading || unsavedGames.length === 0}>{saving ? "Saving…" : `Save Week ${week} Picks`}</button>
            </div>
            <div className="pickem-games">
              {loading && <p className="pickem-empty">Loading matchups…</p>}
              {!loading && weeklyGames.length === 0 && <p className="pickem-empty">No games are available for this week yet.</p>}
              {weeklyGames.map((game) => {
                const locked = now >= new Date(game.kickoff).getTime();
                const final = game.status === "final";
                const live = game.status === "in_progress";
                return <article className="pickem-game" key={game.id}>
                  <div className="pickem-game-meta"><time dateTime={game.kickoff}>{new Date(game.kickoff).toLocaleString([], { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</time><span className={live ? "live" : locked ? "locked" : "open"}>{live ? "● Live" : final ? "Final" : locked ? "Locked" : "Open"}</span></div>
                  <div className="pickem-teams">
                    {[{ team: game.away_team, score: game.away_score, label: "Away" }, { team: game.home_team, score: game.home_score, label: "Home" }].map(({ team, score, label }) => {
                      const selected = picks[game.id] === team;
                      const saved = savedPicks[game.id] === team;
                      return <button type="button" key={team} className={`${selected ? "selected" : ""}${selected && saved ? " saved" : ""}`} aria-pressed={selected} disabled={locked || saving} onClick={() => selectPick(game, team)}>
                        <TeamLogo team={team} />
                        <span className="pickem-team-copy"><small>{label}</small><strong>{team}</strong>{selected && <span className="pickem-choice-state">{saved ? "Saved ✓" : "Selected"}</span>}</span>
                        {score !== null && <b>{score}</b>}
                      </button>;
                    })}
                  </div>
                  {game.winner && <p className="pickem-winner">Winner: <TeamLogo team={game.winner} size="small" /><strong>{game.winner}</strong></p>}
                </article>;
              })}
            </div>
          </section>
        </div>

        <aside className="pickem-card pickem-leaderboard" aria-labelledby="leaderboard-title">
          <p className="pickem-kicker">Class competition</p><h2 id="leaderboard-title">Shared leaderboard</h2><p>Scores update automatically after games become final.</p>
          {rankings.length === 0 ? <div className="pickem-empty">No players yet. Be the first to save a pick.</div> : <ol>{rankings.map((row) => <li key={row.name}><span>{row.rank}</span><div><strong className="pickem-player-name">{(avatars[row.name] || row.name === "SpongeBob Picks") && <img className="pickem-player-logo" src={avatars[row.name] || "/nfl-pickem/spongebob-picks.png"} alt="" aria-hidden="true" />}{row.name}</strong><small>{row.graded_games} graded picks</small></div><b>{row.total_points} pts</b></li>)}</ol>}
          <div className="pickem-awards" aria-label="Your NFL Pick'em awards">
            <strong>Your awards</strong>
            <div className={awards.weeklyWinner ? "earned" : "locked"}><span aria-hidden="true">{awards.weeklyWinner ? "🥇" : "🔒"}</span><div><b>Winner of the Week</b><small>{awards.weeklyWinner ? `Won Week ${awards.weeklyWins.join(", ")}` : "Awarded after a completed week"}</small></div></div>
            <div className={awards.seasonChampion ? "earned" : "locked"}><span aria-hidden="true">{awards.seasonChampion ? "🏆" : "🔒"}</span><div><b>NFL Pick&apos;em Champion</b><small>{awards.seasonChampion ? "2026 season champion" : awards.seasonComplete ? "Season results are final" : "Awarded after the regular season"}</small></div></div>
          </div>
          <div className="pickem-rules"><strong>How it works</strong><ul><li>Picks lock at each game’s kickoff time.</li><li>One point for every correct winner.</li><li>Your saved choices remain official in the shared database.</li><li>This device also remembers successful picks for convenience.</li></ul></div>
        </aside>
      </div>
    </section>
  </>;
}
