import type { EligibilityResult, Profile, Question } from "./types";

export function getEligibleItems(profile: Profile, questions: readonly Question[], cutoff: string): EligibilityResult {
  const cutoffMonth = Number(cutoff.slice(5, 7));
  const result: EligibilityResult = { items: [], excluded: [] };
  for (const question of questions) {
    const month = question.eligibility.month;
    let reason: string | null = null;
    if (month !== null && month > cutoffMonth) reason = "after-cutoff";
    else if (profile.guest || profile.joinedYear === null) reason = "unknown-join-period";
    else if (profile.joinedYear === 2026 && profile.joinedMonth === null && month !== null) reason = "unknown-join-period";
    else if (profile.joinedYear === 2026 && profile.joinedMonth !== null && month !== null && month < profile.joinedMonth) reason = "before-joining";
    if (reason) result.excluded.push({ id: question.id, reason });
    else result.items.push({ question, calendarMonth: month });
  }
  return result;
}
