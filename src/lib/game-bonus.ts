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

export type PostseasonBonusTracker = {
  cfpAppearanceTeams: Set<string>;
  fcsAppearanceTeams: Set<string>;
  cfpByeTeams: Set<string>;
  fcsByeTeams: Set<string>;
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

function isCfpGame(notes: string | null | undefined) {
  return Boolean(notes && notes.includes("College Football Playoff"));
}

function isFcsGame(notes: string | null | undefined) {
  return Boolean(notes && notes.includes("FCS Championship"));
}

export function createPostseasonBonusTracker(): PostseasonBonusTracker {
  return {
    cfpAppearanceTeams: new Set<string>(),
    fcsAppearanceTeams: new Set<string>(),
    cfpByeTeams: new Set<string>(),
    fcsByeTeams: new Set<string>(),
  };
}

function getCfpAppearanceBonus(teamName: string, tracker: PostseasonBonusTracker) {
  return tracker.cfpByeTeams.has(teamName) ? 4 : 2;
}

function getFcsAppearanceBonus(teamName: string, tracker: PostseasonBonusTracker) {
  return tracker.fcsByeTeams.has(teamName) ? 4 : 2;
}

export function addPostseasonByeTeams(
  tracker: PostseasonBonusTracker,
  games: Array<{ homeTeam: string; awayTeam: string; notes?: string | null }>,
) {
  const cfpFirstRoundTeams = new Set<string>();
  const cfpLaterRoundTeams = new Set<string>();
  const fcsFirstRoundTeams = new Set<string>();
  const fcsSecondRoundTeams = new Set<string>();

  for (const game of games) {
    const notes = game.notes ?? "";
    const homeTeam = canonicalizeTeamName(game.homeTeam);
    const awayTeam = canonicalizeTeamName(game.awayTeam);

    if (notes.includes("College Football Playoff") && notes.includes("First Round")) {
      cfpFirstRoundTeams.add(homeTeam);
      cfpFirstRoundTeams.add(awayTeam);
    }
    if (notes.includes("College Football Playoff") && (notes.includes("Quarterfinal") || notes.includes("Semifinal") || notes.includes("National Championship"))) {
      cfpLaterRoundTeams.add(homeTeam);
      cfpLaterRoundTeams.add(awayTeam);
    }

    if (notes.includes("FCS Championship") && notes.includes("First Round")) {
      fcsFirstRoundTeams.add(homeTeam);
      fcsFirstRoundTeams.add(awayTeam);
    }
    if (notes.includes("FCS Championship") && notes.includes("Second Round")) {
      fcsSecondRoundTeams.add(homeTeam);
      fcsSecondRoundTeams.add(awayTeam);
    }
  }

  for (const team of cfpLaterRoundTeams) {
    if (!cfpFirstRoundTeams.has(team)) {
      tracker.cfpByeTeams.add(team);
    }
  }

  for (const team of fcsSecondRoundTeams) {
    if (!fcsFirstRoundTeams.has(team)) {
      tracker.fcsByeTeams.add(team);
    }
  }
}

function getRoundWinBonus(notes: string | null | undefined) {
  if (!notes) return 0;
  if (notes.includes("National Championship") || notes === "FCS Championship") return 3;
  if (notes.includes("Semifinal") || notes.includes("Semifinals")) return 2;
  if (notes.includes("Quarterfinal") || notes.includes("Second Round") || notes.includes("First Round") || notes.includes("FCS Championship")) return 1;
  return 0;
}

export function calculateGameBonusPoints({
  game,
  spreadHome,
  spreadAway,
  teamsWithCfpAppearanceBonus = new Set(),
  teamsWithFcsAppearanceBonus = new Set(),
  cfpByeTeams = new Set(),
  fcsUnderdogTeams = new Set(),
}: {
  game: BonusGame;
  spreadHome?: number | null;
  spreadAway?: number | null;
  teamsWithCfpAppearanceBonus?: Set<string>;
  teamsWithFcsAppearanceBonus?: Set<string>;
  cfpByeTeams?: Set<string>;
  fcsUnderdogTeams?: Set<string>;
}): BonusBreakdown {
  const homePoints = game.homePoints;
  const awayPoints = game.awayPoints;
  const homeWin = homePoints != null && awayPoints != null && homePoints > awayPoints;
  const awayWin = homePoints != null && awayPoints != null && awayPoints > homePoints;
  const notes = game.notes ?? null;
  let homeBonus = 0;
  let awayBonus = 0;

  if (isConferenceChampionshipGame(notes)) {
    homeBonus += 2;
    awayBonus += 2;
  }

  if (isCfpGame(notes)) {
    if (!teamsWithCfpAppearanceBonus.has(game.homeTeam)) {
      const byeBonus = cfpByeTeams.has(game.homeTeam) ? 4 : 2;
      homeBonus += byeBonus;
      teamsWithCfpAppearanceBonus.add(game.homeTeam);
    }
    if (!teamsWithCfpAppearanceBonus.has(game.awayTeam)) {
      const byeBonus = cfpByeTeams.has(game.awayTeam) ? 4 : 2;
      awayBonus += byeBonus;
      teamsWithCfpAppearanceBonus.add(game.awayTeam);
    }
  }

  if (isFcsGame(notes)) {
    if (!teamsWithFcsAppearanceBonus.has(game.homeTeam)) {
      const byeBonus = fcsUnderdogTeams.has(game.homeTeam) ? 4 : 2;
      homeBonus += byeBonus;
      teamsWithFcsAppearanceBonus.add(game.homeTeam);
    }
    if (!teamsWithFcsAppearanceBonus.has(game.awayTeam)) {
      const byeBonus = fcsUnderdogTeams.has(game.awayTeam) ? 4 : 2;
      awayBonus += byeBonus;
      teamsWithFcsAppearanceBonus.add(game.awayTeam);
    }
  }

  if (homeWin) {
    homeBonus += getUnderdogUpsetBonus(spreadHome);
    if (isCfpGame(notes) || isFcsGame(notes)) {
      homeBonus += getRoundWinBonus(notes);
    }
  }

  if (awayWin) {
    awayBonus += getUnderdogUpsetBonus(spreadAway);
    if (isCfpGame(notes) || isFcsGame(notes)) {
      awayBonus += getRoundWinBonus(notes);
    }
  }

  return {
    home: homeBonus,
    away: awayBonus,
  };
}

export function calculatePostseasonGameBonusPoints({
  game,
  spreadHome,
  spreadAway,
  tracker,
}: {
  game: BonusGame;
  spreadHome?: number | null;
  spreadAway?: number | null;
  tracker: PostseasonBonusTracker;
}): BonusBreakdown {
  const notes = game.notes ?? null;
  let homeBonus = 0;
  let awayBonus = 0;

  if (isCfpGame(notes)) {
    if (!tracker.cfpAppearanceTeams.has(game.homeTeam)) {
      homeBonus += getCfpAppearanceBonus(game.homeTeam, tracker);
      tracker.cfpAppearanceTeams.add(game.homeTeam);
    }
    if (!tracker.cfpAppearanceTeams.has(game.awayTeam)) {
      awayBonus += getCfpAppearanceBonus(game.awayTeam, tracker);
      tracker.cfpAppearanceTeams.add(game.awayTeam);
    }
  }

  if (isFcsGame(notes)) {
    if (!tracker.fcsAppearanceTeams.has(game.homeTeam)) {
      homeBonus += getFcsAppearanceBonus(game.homeTeam, tracker);
      tracker.fcsAppearanceTeams.add(game.homeTeam);
    }
    if (!tracker.fcsAppearanceTeams.has(game.awayTeam)) {
      awayBonus += getFcsAppearanceBonus(game.awayTeam, tracker);
      tracker.fcsAppearanceTeams.add(game.awayTeam);
    }
  }

  if (homeBonus > 0 || awayBonus > 0) {
    // no-op: appearance bonuses are handled above; win/cover bonuses still apply below
  }

  if (game.homePoints != null && game.awayPoints != null) {
    const homeWin = game.homePoints > game.awayPoints;
    const awayWin = game.awayPoints > game.homePoints;

    if (homeWin) {
      homeBonus += getUnderdogUpsetBonus(spreadHome);
      homeBonus += getRoundWinBonus(notes);
    }

    if (awayWin) {
      awayBonus += getUnderdogUpsetBonus(spreadAway);
      awayBonus += getRoundWinBonus(notes);
    }
  }

  return {
    home: homeBonus,
    away: awayBonus,
  };
}
