import { canonicalizeTeamName } from "@/lib/team-name";

export type BonusGame = {
  homeTeam: string;
  awayTeam: string;
  homePoints: number | null;
  awayPoints: number | null;
  notes?: string | null;
};

export type BonusBreakdown = {
  home: number;
  away: number;
};

export type PlayoffKind = "fcs" | "cfp";
export type PlayoffRound = "firstRound" | "secondRound" | "quarterfinal" | "semifinal" | "championship";

// Earliest playoff round each team appears in, per playoff, keyed by canonical team name.
export type PlayoffEntryRounds = Record<PlayoffKind, Record<string, PlayoffRound>>;

const PLAYOFF_ROUND_ORDER: Record<PlayoffRound, number> = {
  firstRound: 1,
  secondRound: 2,
  quarterfinal: 3,
  semifinal: 4,
  championship: 5,
};

const ROUND_WIN_BONUS: Record<PlayoffRound, number> = {
  firstRound: 0,
  secondRound: 0,
  quarterfinal: 1,
  semifinal: 2,
  championship: 3,
};

function getUnderdogUpsetBonus(spread: number | null | undefined) {
  if (spread == null || spread <= 0) {
    return 0;
  }

  if (spread >= 13.5) {
    return 1.5;
  }

  if (spread >= 10) {
    return 1;
  }

  if (spread >= 7) {
    return 0.5;
  }

  return 0;
}

function isConferenceChampionshipGame(notes: string | null | undefined) {
  if (!notes) {
    return false;
  }

  return notes.includes("Championship")
    && !notes.includes("FCS Championship")
    && !notes.includes("College Football Playoff")
    && !notes.includes("National Championship");
}

export function getCfpMatchupNotes(roundName: string | null | undefined) {
  return roundName ? `College Football Playoff ${roundName}` : null;
}

export function getPlayoffGameInfo(notes: string | null | undefined): { kind: PlayoffKind; round: PlayoffRound } | null {
  if (!notes) {
    return null;
  }

  if (notes.includes("College Football Playoff")) {
    if (/first round/i.test(notes)) return { kind: "cfp", round: "firstRound" };
    if (/quarterfinal/i.test(notes)) return { kind: "cfp", round: "quarterfinal" };
    if (/semifinal/i.test(notes)) return { kind: "cfp", round: "semifinal" };
    if (/national championship/i.test(notes)) return { kind: "cfp", round: "championship" };
    return null;
  }

  if (notes.includes("FCS Championship")) {
    if (/first round/i.test(notes)) return { kind: "fcs", round: "firstRound" };
    if (/second round/i.test(notes)) return { kind: "fcs", round: "secondRound" };
    if (/quarterfinal/i.test(notes)) return { kind: "fcs", round: "quarterfinal" };
    if (/semifinal/i.test(notes)) return { kind: "fcs", round: "semifinal" };
    const remainder = notes.replace("FCS Championship", "").replace(/^[\s-]+/, "").trim();
    return remainder === "" ? { kind: "fcs", round: "championship" } : null;
  }

  return null;
}

export function createEmptyPlayoffEntryRounds(): PlayoffEntryRounds {
  return { fcs: {}, cfp: {} };
}

// Must be fed every playoff game for the season so a team's earliest round is known.
export function buildPlayoffEntryRounds(
  games: Array<{ homeTeam?: string | null; awayTeam?: string | null; notes?: string | null }>,
): PlayoffEntryRounds {
  const entryRounds = createEmptyPlayoffEntryRounds();

  for (const game of games) {
    const info = getPlayoffGameInfo(game.notes);
    if (!info) {
      continue;
    }

    for (const team of [game.homeTeam, game.awayTeam]) {
      if (!team) {
        continue;
      }

      const teamKey = canonicalizeTeamName(team);
      const current = entryRounds[info.kind][teamKey];
      if (!current || PLAYOFF_ROUND_ORDER[info.round] < PLAYOFF_ROUND_ORDER[current]) {
        entryRounds[info.kind][teamKey] = info.round;
      }
    }
  }

  return entryRounds;
}

// +2 for a first-round game, +4 for a bye team's first game (FCS second round, CFP quarterfinal); paid only in the team's earliest round.
function getAppearanceBonus(kind: PlayoffKind, round: PlayoffRound, teamName: string, entryRounds: PlayoffEntryRounds) {
  if (entryRounds[kind][canonicalizeTeamName(teamName)] !== round) {
    return 0;
  }

  if (round === "firstRound") {
    return 2;
  }

  if ((kind === "fcs" && round === "secondRound") || (kind === "cfp" && round === "quarterfinal")) {
    return 4;
  }

  return 0;
}

export function calculateGameBonusPoints({
  game,
  spreadHome,
  spreadAway,
  entryRounds,
}: {
  game: BonusGame;
  spreadHome?: number | null;
  spreadAway?: number | null;
  entryRounds: PlayoffEntryRounds;
}): BonusBreakdown {
  const notes = game.notes ?? null;
  const playoff = getPlayoffGameInfo(notes);
  let homeBonus = 0;
  let awayBonus = 0;

  if (isConferenceChampionshipGame(notes)) {
    homeBonus += 2;
    awayBonus += 2;
  }

  if (playoff) {
    homeBonus += getAppearanceBonus(playoff.kind, playoff.round, game.homeTeam, entryRounds);
    awayBonus += getAppearanceBonus(playoff.kind, playoff.round, game.awayTeam, entryRounds);
  }

  if (game.homePoints != null && game.awayPoints != null) {
    const roundWinBonus = playoff ? ROUND_WIN_BONUS[playoff.round] : 0;

    if (game.homePoints > game.awayPoints) {
      homeBonus += getUnderdogUpsetBonus(spreadHome) + roundWinBonus;
    } else if (game.awayPoints > game.homePoints) {
      awayBonus += getUnderdogUpsetBonus(spreadAway) + roundWinBonus;
    }
  }

  return {
    home: homeBonus,
    away: awayBonus,
  };
}
