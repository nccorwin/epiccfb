import { REQUIRED_ROSTER_SLOTS } from "@/lib/league-rules";

const RosterSlotLabels: Record<string, string> = {
  BIG_TEN: "Big Ten",
  BIG_TWELVE: "Big 12",
  SEC: "SEC",
  ACC: "ACC",
  GROUP_OF_FIVE: "Group of Five",
  FCS: "FCS",
  WILDCARD: "Wildcard",
};

function RuleCard({
  title,
  accent = "emerald",
  children,
}: {
  title: string;
  accent?: "emerald" | "amber" | "sky" | "violet";
  children: React.ReactNode;
}) {
  const accentClasses = {
    emerald: "border-emerald-400/20 bg-emerald-400/5",
    amber: "border-amber-400/20 bg-amber-400/5",
    sky: "border-sky-400/20 bg-sky-400/5",
    violet: "border-violet-400/20 bg-violet-400/5",
  };

  return (
    <section className={`rounded-3xl border p-6 shadow-xl shadow-black/10 ${accentClasses[accent]}`}>
      <h2 className="text-xl font-semibold text-white">{title}</h2>
      <div className="mt-4 space-y-4 text-sm leading-7 text-slate-300">{children}</div>
    </section>
  );
}

function PointsTable({ rows }: { rows: Array<{ label: string; points: string; detail: string }> }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10">
      <table className="w-full text-left">
        <thead className="bg-slate-950/60 text-xs uppercase tracking-wider text-slate-400">
          <tr>
            <th className="px-4 py-3">Result</th>
            <th className="px-4 py-3">Points</th>
            <th className="px-4 py-3">How it works</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-t border-white/10">
              <td className="px-4 py-3 font-medium text-white">{row.label}</td>
              <td className="px-4 py-3 font-semibold text-emerald-300">{row.points}</td>
              <td className="px-4 py-3 text-slate-300">{row.detail}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function RulesPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-white/10 bg-slate-900/80 p-6 shadow-2xl shadow-black/30 sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-400">League guide</p>
        <h1 className="mt-2 text-3xl font-semibold text-white">Rules &amp; Scoring</h1>
        <p className="mt-3 max-w-3xl leading-7 text-slate-300">
          A team earns points for every completed FBS or FCS game it appears in. Outright wins and spread
          performance are calculated together, then postseason appearance and result bonuses are added.
        </p>
      </section>

      <RuleCard title="Regular-season scoring" accent="emerald">
        <PointsTable
          rows={[
            {
              label: "Outright win",
              points: "+1",
              detail: "Awarded to the team that wins the actual game, regardless of the spread.",
            },
            {
              label: "Cover the spread",
              points: "+1",
              detail: "Awarded when the final margin adjusted by the team’s spread is positive.",
            },
            {
              label: "Push the spread",
              points: "+0.5",
              detail: "Awarded when the final margin adjusted by the spread is exactly zero.",
            },
            {
              label: "Miss the spread",
              points: "0",
              detail: "No spread points are awarded.",
            },
            {
              label: "No spread available",
              points: "No ATS points",
              detail: "Without a usable line, the team receives no cover, miss, or push point. A completed score still awards an outright win point.",
            },
          ]}
        />
        <p>
          <strong className="text-white">Maximum standard points per team-game:</strong> 2 points — one for the win
          and one for covering the spread.
        </p>
        <p>
          <strong className="text-white">Spread examples:</strong> a team listed at -24.5 covers if it wins by
          more than 24.5; a team listed at +24.5 covers if it wins, pushes exactly at a 24.5-point result, or
          loses by fewer than 24.5. Half-point spreads prevent most true spread pushes.
        </p>
      </RuleCard>

      <RuleCard title="Underdog upset bonus" accent="amber">
        <p>
          A winning team receives an additional bonus based on its pregame spread. These bonuses apply to regular,
          conference championship, CFP, and FCS playoff games when supported by the game line.
        </p>
        <PointsTable
          rows={[
            { label: "Underdog by 7 to 9.5", points: "+0.5", detail: "Winning team was at least a 7-point underdog and won outright." },
            { label: "Underdog by 10 to 13", points: "+1", detail: "Winning team was at least a 10-point underdog and won outright." },
            { label: "Underdog by 13.5+", points: "+1.5", detail: "Winning team was at least a 13.5-point underdog and won outright." },
            { label: "Favored or +7 underdog", points: "0", detail: "No upset bonus is added outside the listed underdog thresholds." },
          ]}
        />
        <p>
          The upset bonus is based on the team&apos;s positive underdog spread. A negative spread indicates a favorite,
          so it does not qualify.
        </p>
      </RuleCard>

      <RuleCard title="Conference championship bonus" accent="sky">
        <p>
          Both teams receive <strong className="text-white">+2 bonus points</strong> for participating in a recognized
          conference championship. This bonus is not a makeup for an outright win or spread result; it is added to
          the team&apos;s normal scoring.
        </p>
        <p className="text-slate-400">
          CFP and FCS championship designations are excluded from this conference championship label.
        </p>
      </RuleCard>

      <RuleCard title="College Football Playoff bonuses" accent="violet">
        <PointsTable
          rows={[
            {
              label: "CFP appearance",
              points: "+2",
              detail: "Awarded once to each team the first time it appears in a CFP-designated game.",
            },
            {
              label: "CFP quarterfinal appearance",
              points: "+4",
              detail: "Quarterfinal appearance replaces the normal +2 first-appearance bonus, so the team earns +4 once.",
            },
            {
              label: "CFP quarterfinal win",
              points: "+1",
              detail: "Added to the winning team for each victory in a quarterfinal.",
            },
            {
              label: "CFP semifinal win",
              points: "+2",
              detail: "Added to the winning team for a semifinal victory.",
            },
            {
              label: "CFP national championship win",
              points: "+3",
              detail: "Added to the winning team for winning the national championship.",
            },
          ]}
        />
        <p>
          Appearance bonuses are awarded only once per team, in its first CFP game. The system also adds any standard
          win/ATS points and an underdog upset bonus earned in that same game.
        </p>
      </RuleCard>

      <RuleCard title="FCS playoff bonuses" accent="emerald">
        <PointsTable
          rows={[
            {
              label: "FCS first-round appearance",
              points: "+2",
              detail: "Awarded once to each team the first time it appears in an FCS playoff game.",
            },
            {
              label: "FCS second-round appearance",
              points: "+4",
              detail: "Awarded when the team’s first FCS playoff appearance is in the second round.",
            },
            {
              label: "FCS quarterfinal win",
              points: "+1",
              detail: "Added to the winning team for a quarterfinal victory.",
            },
            {
              label: "FCS semifinal win",
              points: "+2",
              detail: "Added to the winning team for a semifinal victory.",
            },
            {
              label: "FCS national championship win",
              points: "+3",
              detail: "Added to the winning team for winning the FCS championship.",
            },
          ]}
        />
        <p>
          FCS appearance bonuses are tracked once per team for postseason scoring. The same game can also earn standard
          win/cover points and an underdog upset bonus.
        </p>
      </RuleCard>

      <RuleCard title="Roster &amp; draft structure" accent="amber">
        <p>
          Every manager drafts a 10-round snake draft and builds the following roster slots:
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {REQUIRED_ROSTER_SLOTS.map((slot) => (
            <div key={slot.slotType} className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
              <p className="font-semibold text-white">{RosterSlotLabels[slot.slotType]}</p>
              <p className="mt-1 text-emerald-300">{slot.count} required</p>
            </div>
          ))}
        </div>
        <ul className="list-disc space-y-2 pl-5">
          <li>A team is initially assigned to its conference slot when the slot is still available.</li>
          <li>A second team from the same conference or an independent team is placed in the wildcard slot.</li>
          <li>FCS teams fill FCS slots and can be used as wildcards when the FCS slots are filled.</li>
          <li>All 10 rounds use a snake order: odd rounds go forward through draft order and even rounds reverse it.</li>
        </ul>
      </RuleCard>

      <RuleCard title="How standings are calculated" accent="sky">
        <ul className="list-disc space-y-2 pl-5">
          <li>Records are calculated from the outright win/loss/push result of every fantasy team.</li>
          <li>ATS records compare the team&apos;s spread-adjusted result: win, loss, or push.</li>
          <li>Weekly standings show the score and record for the selected week or postseason period.</li>
          <li>Cumulative standings carry points and records forward from Week 0 through the selected period.</li>
          <li>Ownership changes are applied retroactively for scoring by the selected effective week.</li>
        </ul>
      </RuleCard>

      <RuleCard title="Roster changes &amp; ownership" accent="violet">
        <p>
          Season re-draft moves apply after the Week 3 period, beginning with Week 4. When a team is dropped,
          it is removed from the former owner&apos;s scoring ownership. When another manager picks it up, that
          manager receives its points for Week 4 and every later period in which the team remains owned.
        </p>
        <p className="text-slate-400">
          During the active season, roster ownership changes and draft/correction records are kept separately from
          historic league results. Admin-performed corrections should be resolved in the league&apos;s official records.
        </p>
      </RuleCard>

      <section className="rounded-3xl border border-white/10 bg-slate-950/40 p-6">
        <h2 className="text-lg font-semibold text-white">Quick scoring recap</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Win", "1 point"],
            ["Cover", "1 point"],
            ["Spread push", "0.5 point"],
            ["Conference title", "2 bonus points"],
            ["CFP/FCS appearance", "2–4 points"],
            ["Playoff win", "1–3 bonus points"],
            ["Underdog upset", "0.5–1.5 points"],
            ["Maximum plus bonuses", "Varies by result"],
          ].map(([label, points]) => (
            <div key={label} className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
              <p className="text-sm text-slate-400">{label}</p>
              <p className="mt-1 font-semibold text-emerald-300">{points}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
