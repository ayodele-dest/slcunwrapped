import type { BadgeContext, PersonalityResult, PersonalitySignal } from "./types";

/** Active in at least this many areas, with no favourite chosen, makes an All-Rounder. */
const balancedAreas = 3;

export function derivePersonality(signals: readonly PersonalitySignal[], recentlyJoined: boolean, context: { favourite?: string | null; activeAreas?: number } = {}): PersonalityResult {
  const favourite = context.favourite ?? null;
  if (!favourite && (context.activeAreas ?? 0) >= balancedAreas) return { primary: "balanced", secondary: null, reason: `You were active in ${context.activeAreas} areas of SLC life.` };
  const preferred = (signal: PersonalitySignal) => signal.id === favourite ? 1 : 0;
  const eligible = signals.filter((signal) => signal.evidenceCount >= 2 && signal.score >= 5).sort((a,b) => b.score-a.score || preferred(b)-preferred(a) || a.id.localeCompare(b.id));
  if (!eligible.length) return { primary: recentlyJoined ? "new" : "unfolding", secondary: null, reason: recentlyJoined ? "Your SLC story is just beginning." : "Every journey is different, and yours is still unfolding." };
  const [primary, secondary] = eligible;
  return { primary: primary.id, secondary: secondary && secondary.score >= 6 && primary.score-secondary.score <= 1 ? secondary.id : null, reason: primary.reason };
}

/** Most distinctive first, because the results lead with the first badge. */
export function deriveBadges(context: BadgeContext): string[] {
  const did = (id: string) => context.activityIds.includes(id);
  const earned: [string, boolean][] = [
    ["archive", context.knowledgeItemCount >= 8 && context.knowledgeRatio >= .9],
    ["theme_memory", context.eligibleThemeCount >= 4 && context.correctThemeCount === context.eligibleThemeCount],
    ["dna", context.statementsCorrect],
    ["locations", context.physicalExpressionCount >= 2],
    ["fresh", context.joinedIn2026],
    ["digital", context.mostlyOnline],
    ["builder", did("serve")],
    ["invite", did("invite")],
    ["early", did("morning-prayer")],
    ["repeat", did("replay")],
    ["notes", did("notes")],
    ["trybe", did("trybe")],
  ];
  return earned.filter(([, met]) => met).map(([id]) => id);
}
