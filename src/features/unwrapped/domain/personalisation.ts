import type { BadgeContext, PersonalityResult, PersonalitySignal } from "./types";

export function derivePersonality(signals: readonly PersonalitySignal[], recentlyJoined: boolean): PersonalityResult {
  const eligible = signals.filter((signal) => signal.evidenceCount >= 2 && signal.score >= 5).sort((a,b) => b.score-a.score || a.id.localeCompare(b.id));
  if (!eligible.length) return { primary: recentlyJoined ? "new" : "unfolding", secondary: null, reason: recentlyJoined ? "Your SLC story is just beginning." : "Every journey is different, and yours is still unfolding." };
  const [primary, secondary] = eligible;
  return { primary: primary.id, secondary: secondary && secondary.score >= 6 && primary.score-secondary.score <= 1 ? secondary.id : null, reason: primary.reason };
}

export function deriveBadges(context: BadgeContext): string[] {
  const badges: string[] = [];
  if (context.eligibleEventIds.length >= 3 && context.eligibleEventIds.every((id) => context.liveEventIds.includes(id))) badges.push("all_events");
  if (context.eligibleThemeCount >= 4 && context.correctThemeCount === context.eligibleThemeCount) badges.push("theme_memory");
  if (context.joinedIn2026) badges.push("fresh");
  if (context.primarilyOnline && (context.regularServiceScore ?? 0) >= 8) badges.push("digital");
  if (context.invited) badges.push("invite");
  if (context.volunteered) badges.push("builder");
  return badges;
}
