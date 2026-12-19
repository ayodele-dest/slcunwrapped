import { describe,expect,it } from "vitest";
import { buildJourneySteps,clearSession,createJourneyState,eventsForProfile,loadSession,questionsForProfile,saveSession,sessionKey,sessionKeyFor } from "@/features/unwrapped/flow";
import type { JourneyConfig,JourneyProfile } from "@/features/unwrapped/flow";
import { question } from "./fixtures";

const profile:JourneyProfile={nickname:"",expressionIds:[],joined:"before-2026",participationMode:"online",serviceTeam:"no"};
const config:JourneyConfig={mode:"preview",title:"[Mock preview]",contentVersion:"test-1",expressions:[],events:[{id:"event",label:"[Mock event]",month:3}],questions:[question("theme","themes",3),question("community","community",8)]};
class MemoryStorage { values=new Map<string,string>(); getItem(key:string){return this.values.get(key)??null} setItem(key:string,value:string){this.values.set(key,value)} removeItem(key:string){this.values.delete(key)} }

describe("journey routing",()=>{
  it("builds the configured preview flow",()=>expect(buildJourneySteps(config,profile).map((step)=>step.id)).toEqual(["landing","onboarding","programmes","questions-themes","questions-community","reflection","complete"]));
  it("shows a safe empty state when public content is unavailable",()=>expect(buildJourneySteps({...config,mode:"public",events:[],questions:[]},profile).map((step)=>step.id)).toEqual(["landing","empty"]));
  it("recomputes conditional content after a profile change",()=>{const july={...profile,joined:"2026-7" as const};expect(eventsForProfile(config.events,july)).toEqual([]);expect(questionsForProfile(config.questions,july).map((item)=>item.id)).toEqual(["community"])});
});

describe("local session recovery",()=>{
  it("saves and resumes the same content version",()=>{const storage=new MemoryStorage();const state={...createJourneyState("test-1"),stepId:"onboarding"};expect(saveSession(storage,state)).toBe(true);expect(loadSession(storage,"test-1")).toMatchObject({recovered:true,state:{stepId:"onboarding"}})});
  it("rejects outdated and corrupt state",()=>{const storage=new MemoryStorage();storage.setItem(sessionKey,"not-json");expect(loadSession(storage,"test-1").reason).toBe("saved-session-invalid");storage.setItem(sessionKey,JSON.stringify(createJourneyState("old")));expect(loadSession(storage,"test-1").reason).toBe("saved-version-mismatch")});
  it("clears a saved session",()=>{const storage=new MemoryStorage();storage.setItem(sessionKey,"saved");expect(clearSession(storage)).toBe(true);expect(storage.getItem(sessionKey)).toBeNull()});
  it("keeps public and internal-preview sessions isolated",()=>expect(sessionKeyFor("preview")).not.toBe(sessionKeyFor("public")));
});
