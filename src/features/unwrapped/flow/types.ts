import type { Answer, Question, Weights } from "../domain";
import type { JourneyHighlights } from "./highlights";

export interface JourneyExpression { id: string; label: string; kind?: "physical" | "online" | "other" }
export interface JourneyEvent { id: string; label: string; month: number | null; artworkUrl?: string | null; artworkAlt?: string }
export interface JourneyPersonality { id: string; label: string; copy: string; secondaryLabel: string | null; reason: string }
export interface SLCianItem { id:string; order:number; label:string; group:"services"|"community"|"fun"|"growth"|"history"; sensitive:boolean }
export interface SLCianRating { min:number; max:number; label:string }
export interface JourneyConfig {
  mode: "live" | "public" | "preview";
  title: string;
  contentVersion: string;
  cutoffDate: string;
  weights: Weights;
  expressions: JourneyExpression[];
  events: JourneyEvent[];
  questions: Question[];
  slcian: { title:string; items:SLCianItem[]; ratings:SLCianRating[] };
}
export interface JourneyProfile {
  nickname: string;
  expressionIds: string[];
  joinedYear: number | "guest" | "unknown";
  joinedMonth: number | null;
  participationMode: "physical" | "online" | "both" | "none" | "";
  serviceTeam: "yes" | "part" | "no" | "unknown";
}
export interface JourneyState {
  schemaVersion: 1;
  contentVersion: string;
  stepId: string;
  profile: JourneyProfile;
  answers: Record<string, Answer>;
  programmeAnswers: Record<string, string>;
  highlights: JourneyHighlights;
  reflection: { oneWord: string; gratitude: string };
  slcian: { selectedIds:string[]; completed:boolean; skipped:boolean };
  completed: boolean;
  updatedAt: string;
}
export interface JourneyStep { id: string; kind: "landing" | "onboarding" | "intermission" | "programmes" | "questions" | "highlights" | "reflection" | "complete" | "slcian-intro" | "slcian-group" | "empty"; category?: Question["category"]; questionId?: string; group?:SLCianItem["group"] }
