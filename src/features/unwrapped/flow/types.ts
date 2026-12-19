import type { Answer, Question } from "../domain";

export interface JourneyExpression { id: string; label: string }
export interface JourneyEvent { id: string; label: string; month: number | null }
export interface JourneyConfig {
  mode: "public" | "preview";
  title: string;
  contentVersion: string;
  expressions: JourneyExpression[];
  events: JourneyEvent[];
  questions: Question[];
}
export interface JourneyProfile {
  nickname: string;
  expressionIds: string[];
  joinedYear: number | "guest" | "unknown";
  joinedMonth: number | null;
  participationMode: "physical" | "online" | "both" | "visitor" | "";
  serviceTeam: "yes" | "part" | "no" | "unknown";
}
export interface JourneyState {
  schemaVersion: 1;
  contentVersion: string;
  stepId: string;
  profile: JourneyProfile;
  answers: Record<string, Answer>;
  programmeAnswers: Record<string, string>;
  reflection: { oneWord: string; gratitude: string };
  completed: boolean;
  updatedAt: string;
}
export interface JourneyStep { id: string; kind: "landing" | "onboarding" | "intermission" | "programmes" | "questions" | "reflection" | "complete" | "empty"; category?: Question["category"]; questionId?: string }
