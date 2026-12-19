import { gradeItem } from "./grading";
import type { Answer, CategoryBreakdown, EligibleItem, Profile, ScoreResult, Weights } from "./types";

const ranks = [[90,"SLC Hall of Fame"],[75,"Certified SLC Original"],[60,"The Familiar Face"],[40,"The Journey Maker"],[0,"The Story Continues"]] as const;
export function rankFor(score: number): string { return ranks.find(([minimum]) => score >= minimum)![1]; }

export function computeScore(items: readonly EligibleItem[], answers: ReadonlyMap<string, Answer>, weights: Weights, profile: Profile): ScoreResult {
  const categories: CategoryBreakdown[] = [];
  for (const category of Object.keys(weights) as (keyof Weights)[]) {
    const relevant = items.filter((item) => item.question.category === category);
    if (!relevant.length) continue;
    const grades = relevant.map((item) => gradeItem(item.question, answers.get(item.question.id)));
    const rawEarned = grades.reduce((sum, grade) => sum + grade.rawEarned, 0);
    const rawPossible = grades.reduce((sum, grade) => sum + grade.rawPossible, 0);
    const ratio = rawPossible ? rawEarned / rawPossible : 0;
    categories.push({ category, rawEarned, rawPossible, ratio, weighted: ratio * weights[category], answered: grades.every((grade) => grade.answered) });
  }
  const applicableWeight = categories.reduce((sum, item) => sum + weights[item.category], 0);
  const provisional = categories.some((item) => !item.answered);
  const score = applicableWeight ? 100 * categories.reduce((sum, item) => sum + item.weighted, 0) / applicableWeight : null;
  const displayScore = score === null ? null : Math.min(100, Math.max(0, Math.round(score)));
  const monthCount = new Set(items.map((item) => item.calendarMonth).filter(Boolean)).size;
  const reasons: string[] = [];
  if (profile.guest || profile.joinedYear === null || (profile.joinedYear === 2026 && profile.joinedMonth === null)) reasons.push("known join period required");
  if (monthCount < 2) reasons.push("at least two eligible calendar months required");
  if (categories.length < 3) reasons.push("at least three applicable categories required");
  if (items.length < 8) reasons.push("at least eight eligible scored items required");
  if (provisional) reasons.push("all required prompts must be answered or skipped");
  if (profile.scoreMode === "no-score") reasons.push("no-score mode selected");
  const rankable = reasons.length === 0;
  return { categories, score, displayScore, rank: rankable && displayScore !== null ? rankFor(displayScore) : null, rankable, provisional, reasons, eligibleItemCount: items.length, applicableWeight };
}
