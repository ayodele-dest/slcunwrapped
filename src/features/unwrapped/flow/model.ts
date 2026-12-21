import { computeScore, deriveBadges, derivePersonality, getEligibleItems, gradeItem, type Answer, type PersonalitySignal, type Profile, type Question, type ScoreResult } from "../domain";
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
  return { schemaVersion:1, contentVersion, stepId:"landing", profile:{ nickname:"", expressionIds:[], joinedYear:"unknown", joinedMonth:null, participationMode:"", serviceTeam:"unknown" }, answers:{}, programmeAnswers:{}, reflection:{oneWord:"",gratitude:""}, slcian:{selectedIds:[],completed:false,skipped:false}, completed:false, updatedAt:new Date(0).toISOString() };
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
  if(eventsForProfile(config.events,profile).length){steps.push({id:"intermission-moments",kind:"intermission"},{id:"programmes",kind:"programmes"});}
  steps.push({id:"reflection",kind:"reflection"},{id:"complete",kind:"complete"},{id:"slcian-intro",kind:"slcian-intro"});
  for(const group of ["services","community","fun","growth","history"] as const) steps.push({id:`slcian-${group}`,kind:"slcian-group",group});
  steps.push({id:"slcian-result",kind:"slcian-result"});
  return steps;
}

export function slcianRating(selectedIds: readonly string[], config: JourneyConfig): { count:number; label:string } {
  const allowed=new Set(config.slcian.items.map((item)=>item.id));
  const count=new Set(selectedIds.filter((id)=>allowed.has(id))).size;
  const rating=config.slcian.ratings.find((item)=>count>=item.min&&count<=item.max);
  return {count,label:rating?.label??"The Story Continues"};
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

export interface JourneyResult {
  score: ScoreResult;
  badges: { id:string; label:string; description:string }[];
  unrankedMessage: string | null;
}

const attendanceScores:Record<string,number>={physical:10,online:10,"watch-centre":10,replay:7,highlights:3,missed:0,skip:0};
const badgeCopy:Record<string,{label:string;description:string}>={
  all_events:{label:"Programme Passport",description:"You joined every eligible programme live."},
  theme_memory:{label:"Theme Keeper",description:"You remembered every eligible theme."},
  fresh:{label:"New Chapter",description:"Your SLC story began in 2026."},
  digital:{label:"Digital Disciple",description:"You stayed connected online."},
  invite:{label:"The Inviter",description:"You brought someone into the story."},
  builder:{label:"Kingdom Builder",description:"You served and helped make the moments happen."},
};

function scoreProfile(profile:JourneyProfile):Profile {
  return {joinedYear:typeof profile.joinedYear==="number"?profile.joinedYear:null,joinedMonth:profile.joinedYear===2026?profile.joinedMonth:null,guest:profile.joinedYear==="guest",scoreMode:"score",expressions:profile.expressionIds,participationMode:profile.participationMode==="none"?undefined:profile.participationMode||undefined};
}

export function buildJourneyResult(state:JourneyState,config:JourneyConfig):JourneyResult {
  const profile=scoreProfile(state.profile);
  const eventQuestions:Question[]=config.events.map((event)=>({id:`programme-${event.id}`,category:"programmes",format:"single_choice",prompt:event.label,options:Object.entries(attendanceScores).map(([id,rawScore])=>({id,label:id,rawScore})),maxScore:10,status:"confirmed",approved:true,eligibility:{sourceIds:[event.id],month:event.month}}));
  const eligibility=getEligibleItems(profile,[...config.questions,...eventQuestions],config.cutoffDate);
  const answers=new Map<string,Answer>(Object.entries(state.answers));
  for(const event of config.events){const value=state.programmeAnswers[event.id];if(value)answers.set(`programme-${event.id}`,{questionId:`programme-${event.id}`,state:value==="skip"?"skipped":"answered",selectedOptionId:value,firstAttemptOptionId:value});}
  const score=computeScore(eligibility.items,answers,config.weights,profile);
  const eligibleEvents=eligibility.items.filter((item)=>item.question.category==="programmes").map((item)=>item.question.id.replace(/^programme-/,""));
  const liveEvents=eligibleEvents.filter((id)=>["physical","online","watch-centre"].includes(state.programmeAnswers[id]));
  const experiencedEvents=eligibleEvents.filter((id)=>!["missed","skip",undefined].includes(state.programmeAnswers[id]));
  const themes=eligibility.items.filter((item)=>item.question.category==="themes");
  const correctThemeCount=themes.filter((item)=>gradeItem(item.question,answers.get(item.question.id)).rawEarned===item.question.maxScore).length;
  const regular=score.categories.find((item)=>item.category==="regular");
  const badgeIds=deriveBadges({liveEventIds:liveEvents,experiencedEventIds:experiencedEvents,eligibleEventIds:eligibleEvents,correctThemeCount,eligibleThemeCount:themes.length,joinedIn2026:state.profile.joinedYear===2026,primarilyOnline:state.profile.participationMode==="online",regularServiceScore:regular?regular.ratio*10:undefined});
  const unrankedMessage=score.rankable?null:score.reasons.includes("known join period required")?"Your joining period was left open, so we have not assumed a full year or shown a score.":score.reasons.includes("all required prompts must be answered or skipped")?"Your recap is ready. Finish every eligible prompt to unlock a scored result.":"Your recap is ready. There is not enough eligible material for a fair score yet.";
  return {score,badges:badgeIds.map((id)=>({id,...badgeCopy[id]})).filter((item)=>item.label),unrankedMessage};
}

const personalityCopy: Record<string, { label: string; copy: string }> = {
  programmes: { label: "The Programme Enthusiast", copy: "You made some memories along the way." },
  digital: { label: "The Digital Disciple", copy: "Distance did not stop you from connecting." },
  memory: { label: "The Kingdom Encyclopaedia", copy: "The themes and the moments? You remember them." },
  new: { label: "The New Chapter", copy: "Your SLC story is just beginning." },
  unfolding: { label: "The Story Unfolding", copy: "Every journey is different, and yours is still unfolding." },
};

export function buildJourneyPersonality(state: JourneyState, config: JourneyConfig): JourneyPersonality {
  const signals: PersonalitySignal[] = [];
  const eligibleEvents = eventsForProfile(config.events, state.profile);
  const eventAnswers = eligibleEvents.map((event) => state.programmeAnswers[event.id]).filter(Boolean);
  const experienced = eventAnswers.filter((value) => !["missed", "skip"].includes(value));
  if (eventAnswers.length >= 2) signals.push({
    id: "programmes",
    score: Math.min(10, eventAnswers.length ? (experienced.length / eventAnswers.length) * 10 : 0),
    evidenceCount: eventAnswers.length,
    reason: `You recorded ${experienced.length} programme ${experienced.length === 1 ? "memory" : "memories"}.`,
  });
  const digitalEvents = eventAnswers.filter((value) => value === "online" || value === "replay");
  if (state.profile.participationMode === "online" && digitalEvents.length) signals.push({
    id: "digital",
    score: Math.min(10, 5 + (digitalEvents.length / Math.max(1, eventAnswers.length)) * 5),
    evidenceCount: 1 + digitalEvents.length,
    reason: `Online participation connected you to ${digitalEvents.length} programme ${digitalEvents.length === 1 ? "moment" : "moments"}.`,
  });
  const knowledgeAnswers = config.questions
    .filter((question) => ["themes", "identity", "trivia"].includes(question.category))
    .map((question) => ({ question, answer: state.answers[question.id] }))
    .filter(({ answer }) => answer?.state === "answered");
  const knowledgeCategories = new Set(knowledgeAnswers.map(({ question }) => question.category));
  if (knowledgeAnswers.length >= 5 && knowledgeCategories.size >= 2) {
    const grades = knowledgeAnswers.map(({ question, answer }) => gradeItem(question, answer));
    const earned = grades.reduce((sum, grade) => sum + grade.rawEarned, 0);
    const possible = grades.reduce((sum, grade) => sum + grade.rawPossible, 0);
    signals.push({ id: "memory", score: possible ? (earned / possible) * 10 : 0, evidenceCount: knowledgeAnswers.length, reason: `You answered ${knowledgeAnswers.length} verified memory questions across ${knowledgeCategories.size} categories.` });
  }
  const result = derivePersonality(signals, state.profile.joinedYear === 2026);
  const primary = personalityCopy[result.primary] ?? personalityCopy.unfolding;
  return { id: result.primary, label: primary.label, copy: primary.copy, secondaryLabel: result.secondary ? personalityCopy[result.secondary]?.label ?? null : null, reason: result.reason };
}
