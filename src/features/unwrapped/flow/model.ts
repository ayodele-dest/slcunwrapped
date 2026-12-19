import type { Question } from "../domain";
import type { JourneyConfig, JourneyProfile, JourneyState, JourneyStep } from "./types";

const categoryOrder: Question["category"][] = ["themes", "identity", "trivia", "regular", "community"];
export function createJourneyState(contentVersion: string): JourneyState {
  return { schemaVersion:1, contentVersion, stepId:"landing", profile:{ nickname:"", expressionIds:[], joinedYear:"unknown", joinedMonth:null, participationMode:"", serviceTeam:"unknown" }, answers:{}, programmeAnswers:{}, reflection:{oneWord:"",gratitude:""}, completed:false, updatedAt:new Date(0).toISOString() };
}
export function joinedMonth(profile: JourneyProfile): number | null {
  return profile.joinedYear===2026 ? profile.joinedMonth : null;
}
export function questionsForProfile(questions: readonly Question[], profile: JourneyProfile): Question[] {
  const month = joinedMonth(profile);
  if (month === null) return [...questions];
  return questions.filter((question) => question.eligibility.month === null || question.eligibility.month >= month);
}
export function eventsForProfile<T extends { month: number | null }>(events: readonly T[], profile: JourneyProfile): T[] {
  const month = joinedMonth(profile);
  if (month === null) return [...events];
  return events.filter((event) => event.month === null || event.month >= month);
}
export function buildJourneySteps(config: JourneyConfig, profile: JourneyProfile): JourneyStep[] {
  if (config.mode === "public" && !config.questions.length && !config.events.length) return [{id:"landing",kind:"landing"},{id:"empty",kind:"empty"}];
  const questions = questionsForProfile(config.questions, profile);
  const steps: JourneyStep[] = [
    {id:"landing",kind:"landing"},
    {id:"onboarding-name",kind:"onboarding"},
    {id:"onboarding-expressions",kind:"onboarding"},
    {id:"onboarding-year",kind:"onboarding"},
    ...(profile.joinedYear===2026?[{id:"onboarding-month",kind:"onboarding"} as JourneyStep]:[]),
    {id:"onboarding-mode",kind:"onboarding"},
    {id:"intermission-moments",kind:"intermission"},
  ];
  if (eventsForProfile(config.events, profile).length) steps.push({id:"programmes",kind:"programmes"});
  for (const category of categoryOrder) {
    if (questions.some((question) => question.category === category)) {
      if(category==="themes") steps.push({id:"intermission-memory",kind:"intermission"});
      if(category==="regular") steps.push({id:"intermission-beyond",kind:"intermission"});
      for(const question of questions.filter((item)=>item.category===category)) steps.push({id:`question-${question.id}`,kind:"questions",category,questionId:question.id});
    }
  }
  steps.push({id:"reflection",kind:"reflection"},{id:"complete",kind:"complete"});
  return steps;
}
export function reconcileStep(state: JourneyState, config: JourneyConfig): JourneyState {
  const steps = buildJourneySteps(config,state.profile);
  return steps.some((step)=>step.id===state.stepId) ? state : {...state,stepId:steps[Math.min(1,steps.length-1)].id};
}

export function buildJourneyRecap(state: JourneyState) {
  const programmeValues = Object.values(state.programmeAnswers);
  const questionValues = Object.values(state.answers);
  return {
    programmeMemories: programmeValues.filter((value) => !["missed", "skip"].includes(value)).length,
    questionsAnswered: questionValues.filter((answer) => answer.state === "answered").length,
    questionsSkipped: questionValues.filter((answer) => answer.state === "skipped").length,
    oneWord: state.reflection.oneWord.trim() || null,
    rankingAvailable: state.profile.joinedYear !== "guest" && state.profile.joinedYear !== "unknown" && !(state.profile.joinedYear === 2026 && state.profile.joinedMonth === null),
  };
}
