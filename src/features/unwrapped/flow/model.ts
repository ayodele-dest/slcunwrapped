import { computeScore, deriveBadges, derivePersonality, getEligibleItems, gradeItem, type Answer, type PersonalitySignal, type Profile, type Question, type ScoreResult } from "../domain";
import { activities, badgeCopy, emptyHighlights, personalityCopy } from "./highlights";
import type { JourneyConfig, JourneyPersonality, JourneyProfile, JourneyState, JourneyStep } from "./types";

function interleaveQuestions(questions:readonly Question[],categories:readonly Question["category"][]):Question[] {
  const queues=categories.map((category)=>questions.filter((question)=>question.category===category));
  const mixed:Question[]=[];
  while(queues.some((queue)=>queue.length)) for(const queue of queues){const question=queue.shift();if(question)mixed.push(question);}
  return mixed;
}
function questionSteps(questions:readonly Question[]):JourneyStep[] {
  return questions.map((question)=>({id:`question-${question.id}`,kind:"questions",category:question.category,questionId:question.id}));
}
export function createJourneyState(contentVersion: string): JourneyState {
  return { schemaVersion:1, contentVersion, stepId:"landing", profile:{ nickname:"", expressionIds:[], joinedYear:"unknown", joinedMonth:null, participationMode:"", serviceTeam:"unknown" }, answers:{}, programmeAnswers:{}, highlights:emptyHighlights(), reflection:{oneWord:"",gratitude:""}, slcian:{selectedIds:[],completed:false,skipped:false}, completed:false, updatedAt:new Date(0).toISOString() };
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
    {id:"intermission-memory",kind:"intermission"},
  ];
  steps.push(...questionSteps(interleaveQuestions(questions,["identity","trivia","themes"])));
  if(questions.some((question)=>["regular","community"].includes(question.category))) steps.push({id:"intermission-beyond",kind:"intermission"});
  steps.push(...questionSteps(interleaveQuestions(questions,["regular","community"])));
  steps.push({id:"year-favourite",kind:"highlights"},{id:"year-activities",kind:"highlights"},{id:"reflection",kind:"reflection"},{id:"slcian-intro",kind:"slcian-intro"});
  for(const group of ["services","community","fun","growth","history"] as const) steps.push({id:`slcian-${group}`,kind:"slcian-group",group});
  steps.push({id:"complete",kind:"complete"});
  return steps;
}

export function slcianRating(selectedIds: readonly string[], config: JourneyConfig): { count:number; label:string } {
  const allowed=new Set(config.slcian.items.map((item)=>item.id));
  const count=new Set(selectedIds.filter((id)=>allowed.has(id))).size;
  const rating=config.slcian.ratings.find((item)=>count>=item.min&&count<=item.max);
  return {count,label:rating?.label??"Just Getting Started"};
}
export function reconcileStep(state: JourneyState, config: JourneyConfig): JourneyState {
  const steps = buildJourneySteps(config,state.profile);
  if (["intermission-moments","programmes"].includes(state.stepId)) {
    const reflection=steps.find((step)=>step.id==="reflection");
    if(reflection)return {...state,stepId:reflection.id};
  }
  if (state.stepId==="slcian-result") return {...state,stepId:"complete",completed:true};
  return steps.some((step)=>step.id===state.stepId) ? state : {...state,stepId:steps[Math.min(1,steps.length-1)].id};
}

/** Typed answers are marked on what was in the box when the visitor first moved on, not on the first letter typed. */
export function lockFirstAttempt(state: JourneyState, questionId: string): JourneyState {
  const answer = state.answers[questionId];
  if (answer?.state !== "answered" || !answer.text?.trim() || answer.firstAttemptText !== undefined) return state;
  return { ...state, answers: { ...state.answers, [questionId]: { ...answer, firstAttemptText: answer.text } } };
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

export interface JourneyResult {
  score: ScoreResult;
  badges: { id:string; label:string; description:string }[];
  unrankedMessage: string | null;
}

const knowledgeCategories:readonly Question["category"][]=["themes","identity","trivia"];
const statementIds=["dna-mission","dna-vision"];

export function scoreProfile(profile:JourneyProfile):Profile {
  return {joinedYear:typeof profile.joinedYear==="number"?profile.joinedYear:null,joinedMonth:profile.joinedYear===2026?profile.joinedMonth:null,guest:profile.joinedYear==="guest",scoreMode:"score",expressions:profile.expressionIds,participationMode:profile.participationMode==="none"?undefined:profile.participationMode||undefined};
}

export function buildJourneyResult(state:JourneyState,config:JourneyConfig):JourneyResult {
  const profile=scoreProfile(state.profile);
  const eligibility=getEligibleItems(profile,config.questions,config.cutoffDate);
  const answers=new Map<string,Answer>(Object.entries(state.answers));
  const score=computeScore(eligibility.items,answers,config.weights,profile);
  const themes=eligibility.items.filter((item)=>item.question.category==="themes");
  const correctThemeCount=themes.filter((item)=>gradeItem(item.question,answers.get(item.question.id)).rawEarned===item.question.maxScore).length;
  const isCorrect=(question:Question)=>gradeItem(question,answers.get(question.id)).rawEarned===question.maxScore;
  const knowledge=eligibility.items.filter((item)=>knowledgeCategories.includes(item.question.category));
  const statements=config.questions.filter((question)=>statementIds.includes(question.id));
  const {participationMode}=state.profile;
  const attendedInPerson=participationMode==="physical"||participationMode==="both";
  const badgeIds=deriveBadges({
    correctThemeCount,eligibleThemeCount:themes.length,
    knowledgeRatio:knowledge.length?knowledge.filter((item)=>isCorrect(item.question)).length/knowledge.length:0,knowledgeItemCount:knowledge.length,
    statementsCorrect:statements.length===statementIds.length&&statements.every(isCorrect),
    physicalExpressionCount:attendedInPerson?config.expressions.filter((item)=>item.kind==="physical"&&state.profile.expressionIds.includes(item.id)).length:0,
    joinedIn2026:state.profile.joinedYear===2026,mostlyOnline:participationMode==="online",activityIds:state.highlights.activityIds,
  });
  const unrankedMessage=score.rankable?null:score.reasons.includes("known join period required")?"Your joining period was left open, so we have not assumed a full year or shown a score.":score.reasons.includes("all required prompts must be answered or skipped")?"Your recap is ready. Finish every eligible prompt to unlock a scored result.":"Your recap is ready. There is not enough eligible material for a fair score yet.";
  return {score,badges:badgeIds.map((id)=>({id,...badgeCopy[id]})).filter((item)=>item.label),unrankedMessage};
}

/** A chosen favourite is a direct answer, so it is enough evidence by itself. Matching activities strengthen it. */
const favouriteScore=8.5;
/** Just above a bare favourite, so an online year stands out unless something else is clearly stronger. */
const onlineScore=9;
const activityScores:Record<string,number>={notes:3,replay:3,"morning-prayer":3,invite:3,trybe:3,serve:6};

export function buildJourneyPersonality(state: JourneyState, config: JourneyConfig): JourneyPersonality {
  const chosen=state.highlights.favourite==="none"?null:state.highlights.favourite;
  const done=activities.filter((item)=>state.highlights.activityIds.includes(item.id));
  const areas=new Set<string>(done.map((item)=>item.personality));
  const signals:PersonalitySignal[]=[];
  for(const id of new Set<string>([...(chosen?[chosen]:[]),...areas])){
    const matching=done.filter((item)=>item.personality===id);
    const favourite=id===chosen;
    signals.push({
      id,
      score:Math.min(10,(favourite?favouriteScore:0)+matching.reduce((sum,item)=>sum+activityScores[item.id],0)),
      // A favourite, or serving on a team, is specific enough to stand alone.
      evidenceCount:favourite||id==="builder"?2:matching.length,
      reason:favourite?"You chose it as your favourite part of the year.":`You ticked: ${matching.map((item)=>item.label.toLowerCase()).join(", ")}.`,
    });
  }
  if(state.profile.participationMode==="online")signals.push({id:"digital",score:onlineScore,evidenceCount:2,reason:"You mostly attended online."});
  const answered=config.questions.filter((question)=>knowledgeCategories.includes(question.category)&&state.answers[question.id]?.state==="answered");
  const answeredCategories=new Set(answered.map((question)=>question.category));
  if(answered.length>=5&&answeredCategories.size>=2){
    const grades=answered.map((question)=>gradeItem(question,state.answers[question.id]));
    const possible=grades.reduce((sum,grade)=>sum+grade.rawPossible,0);
    signals.push({id:"memory",score:possible?grades.reduce((sum,grade)=>sum+grade.rawEarned,0)/possible*10:0,evidenceCount:answered.length,reason:`You answered ${answered.length} knowledge questions across ${answeredCategories.size} categories.`});
  }
  const result=derivePersonality(signals,state.profile.joinedYear===2026,{favourite:chosen,activeAreas:areas.size});
  const primary=personalityCopy[result.primary]??personalityCopy.unfolding;
  return {id:result.primary,label:primary.label,copy:primary.copy,secondaryLabel:result.secondary?personalityCopy[result.secondary]?.label??null:null,reason:result.reason};
}
