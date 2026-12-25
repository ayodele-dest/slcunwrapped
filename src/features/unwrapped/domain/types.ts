export const categoryIds = ["programmes", "regular", "themes", "identity", "trivia", "community"] as const;
export type CategoryId = (typeof categoryIds)[number];
export type ContentMode = "live" | "public" | "preview";
export type AnswerState = "answered" | "skipped" | "unanswered";

export interface Profile {
  joinedMonth: number | null;
  joinedYear: number | null;
  guest: boolean;
  scoreMode: "score" | "no-score";
  expressions: readonly string[];
  participationMode?: "physical" | "online" | "both" | "visitor";
}

export interface Option { id: string; label: string; description?: string; rawScore?: number }
export interface Question {
  id: string; category: CategoryId; format: "single_choice" | "fill_in";
  prompt: string | null; helper?: string; options: readonly Option[]; correctOptionId?: string | null;
  acceptedAnswers?: readonly string[]; maxScore: number; status: string; approved: boolean;
  eligibility: { sourceIds: readonly string[]; month: number | null };
}
export interface Answer {
  questionId: string; state: AnswerState; selectedOptionId?: string;
  text?: string; firstAttemptOptionId?: string; firstAttemptText?: string;
}
export interface EligibleItem { question: Question; calendarMonth: number | null }
export interface EligibilityExclusion { id: string; reason: string }
export interface EligibilityResult { items: EligibleItem[]; excluded: EligibilityExclusion[] }
export type Weights = Record<CategoryId, number>;

export interface Grade { rawEarned: number; rawPossible: number; answered: boolean }
export interface CategoryBreakdown extends Grade { category: CategoryId; ratio: number; weighted: number }
export interface ScoreResult {
  categories: CategoryBreakdown[]; score: number | null; displayScore: number | null;
  rank: string | null; rankable: boolean; provisional: boolean; reasons: string[];
  eligibleItemCount: number; applicableWeight: number;
}

export interface PersonalitySignal { id: string; score: number; reason: string; evidenceCount: number }
export interface PersonalityResult { primary: string; secondary: string | null; reason: string }
export interface BadgeContext {
  correctThemeCount: number; eligibleThemeCount: number;
  /** Share of eligible knowledge questions answered correctly. Skipped and missing answers count against it. */
  knowledgeRatio: number; knowledgeItemCount: number;
  statementsCorrect: boolean; physicalExpressionCount: number;
  joinedIn2026: boolean; mostlyOnline: boolean; activityIds: readonly string[];
}
