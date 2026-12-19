import { describe,expect,it } from "vitest";
import { buildJourneyRecap,buildJourneySteps,clearSession,createJourneyState,eventsForProfile,loadSession,questionsForProfile,saveSession,sessionKey,sessionKeyFor } from "@/features/unwrapped/flow";
import type { JourneyConfig,JourneyProfile } from "@/features/unwrapped/flow";
import { question } from "./fixtures";

const profile:JourneyProfile={nickname:"",expressionIds:[],joinedYear:2019,joinedMonth:null,participationMode:"online",serviceTeam:"no"};
const config:JourneyConfig={mode:"preview",title:"[Mock preview]",contentVersion:"test-1",expressions:[],events:[{id:"event",label:"[Mock event]",month:3}],questions:[question("theme","themes",3),question("community","community",8)]};
class MemoryStorage { values=new Map<string,string>(); getItem(key:string){return this.values.get(key)??null} setItem(key:string,value:string){this.values.set(key,value)} removeItem(key:string){this.values.delete(key)} }

describe("journey routing",()=>{
  it("builds the configured preview flow",()=>expect(buildJourneySteps(config,profile).map((step)=>step.id)).toEqual(["landing","onboarding-name","onboarding-expressions","onboarding-year","onboarding-mode","intermission-moments","programmes","intermission-memory","question-theme","question-community","reflection","complete"]));
  it("shows a safe empty state when public content is unavailable",()=>expect(buildJourneySteps({...config,mode:"public",events:[],questions:[]},profile).map((step)=>step.id)).toEqual(["landing","empty"]));
  it("recomputes conditional content after a profile change",()=>{const july={...profile,joinedYear:2026,joinedMonth:7};expect(eventsForProfile(config.events,july)).toEqual([]);expect(questionsForProfile(config.questions,july).map((item)=>item.id)).toEqual(["community"])});
  it("asks for a month only when the joining year is 2026",()=>{expect(buildJourneySteps(config,{...profile,joinedYear:2026}).some((step)=>step.id==="onboarding-month")).toBe(true);expect(buildJourneySteps(config,{...profile,joinedYear:"unknown"}).some((step)=>step.id==="onboarding-month")).toBe(false)});
  it("does not infer a joining month from an unknown year",()=>expect(eventsForProfile(config.events,{...profile,joinedYear:"unknown",joinedMonth:null})).toEqual(config.events));
});

describe("local session recovery",()=>{
  it("saves and resumes the same content version",()=>{const storage=new MemoryStorage();const state={...createJourneyState("test-1"),stepId:"onboarding"};expect(saveSession(storage,state)).toBe(true);expect(loadSession(storage,"test-1")).toMatchObject({recovered:true,state:{stepId:"onboarding"}})});
  it("rejects outdated and corrupt state",()=>{const storage=new MemoryStorage();storage.setItem(sessionKey,"not-json");expect(loadSession(storage,"test-1").reason).toBe("saved-session-invalid");storage.setItem(sessionKey,JSON.stringify(createJourneyState("old")));expect(loadSession(storage,"test-1").reason).toBe("saved-version-mismatch")});
  it("clears a saved session",()=>{const storage=new MemoryStorage();storage.setItem(sessionKey,"saved");expect(clearSession(storage)).toBe(true);expect(storage.getItem(sessionKey)).toBeNull()});
  it("keeps public and internal-preview sessions isolated",()=>expect(sessionKeyFor("preview")).not.toBe(sessionKeyFor("public")));
});

describe("journey recap",()=>{
  it("derives only values supplied by the visitor",()=>{const state=createJourneyState("test-1");state.profile.joinedYear="unknown";state.programmeAnswers={one:"physical",two:"missed",three:"skip"};state.answers={one:{questionId:"one",state:"answered"},two:{questionId:"two",state:"skipped"}};state.reflection.oneWord=" Grace ";expect(buildJourneyRecap(state)).toEqual({programmeMemories:1,questionsAnswered:1,questionsSkipped:1,oneWord:"Grace",rankingAvailable:false})});
  it("permits ranking context for a known pre-2026 joining year without a month",()=>{const state=createJourneyState("test-1");state.profile.joinedYear=2025;expect(buildJourneyRecap(state).rankingAvailable).toBe(true)});
});
