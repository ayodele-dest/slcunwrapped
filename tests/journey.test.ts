import { describe,expect,it } from "vitest";
import { activities,badgeCopy,favourites,personalityCopy,lockFirstAttempt,buildJourneyPersonality,buildJourneyRecap,buildJourneyResult,buildJourneySteps,buildShareCardSvg,cardColours,cardDesigns,clearSession,createJourneyState,eventsForProfile,loadSession,questionsForProfile,reconcileStep,saveSession,sessionKey,sessionKeyFor,shareCardText,slcianRating,themeArcs } from "@/features/unwrapped/flow";
import type { JourneyConfig,JourneyHighlights,JourneyProfile } from "@/features/unwrapped/flow";
import { question } from "./fixtures";

const profile:JourneyProfile={nickname:"",expressionIds:[],joinedYear:2019,joinedMonth:null,participationMode:"online",serviceTeam:"no"};
const mockItems=Array.from({length:28},(_,index)=>({id:`legacy-${index+1}`,order:index+1,label:`Legacy ${index+1}`,group:"services" as const,sensitive:false}));
const config:JourneyConfig={mode:"preview",title:"[Mock preview]",contentVersion:"test-1",cutoffDate:"2026-12-19",weights:{programmes:25,regular:20,themes:20,identity:15,trivia:10,community:10},expressions:[],events:[{id:"event",label:"[Mock event]",month:3}],questions:[question("theme","themes",3),question("community","community",8)],slcian:{title:"SLCian",items:mockItems,ratings:[{min:0,max:9,label:"Just Getting Started"},{min:10,max:14,label:"Correct Guy"},{min:15,max:22,label:"Sharp Somebori"},{min:23,max:27,label:"OG"},{min:28,max:28,label:"I Dey Fear You"}]}};
class MemoryStorage { values=new Map<string,string>(); getItem(key:string){return this.values.get(key)??null} setItem(key:string,value:string){this.values.set(key,value)} removeItem(key:string){this.values.delete(key)} }

describe("journey routing",()=>{
  it("builds the mixed story journey without the removed programme attendance matrix",()=>expect(buildJourneySteps(config,profile).map((step)=>step.id)).toEqual(["landing","onboarding-name","onboarding-expressions","onboarding-year","onboarding-mode","intermission-memory","question-theme","intermission-beyond","question-community","year-favourite","year-activities","reflection","slcian-intro","slcian-services","slcian-community","slcian-fun","slcian-growth","slcian-history","complete"]));
  it("shows a safe empty state when public content is unavailable",()=>expect(buildJourneySteps({...config,mode:"public",events:[],questions:[]},profile).map((step)=>step.id)).toEqual(["landing","empty"]));
  it("recomputes conditional content after a profile change",()=>{const july={...profile,joinedYear:2026,joinedMonth:7};expect(eventsForProfile(config.events,july)).toEqual([]);expect(questionsForProfile(config.questions,july).map((item)=>item.id)).toEqual(["community"])});
  it("asks for a month only when the joining year is 2026",()=>{expect(buildJourneySteps(config,{...profile,joinedYear:2026}).some((step)=>step.id==="onboarding-month")).toBe(true);expect(buildJourneySteps(config,{...profile,joinedYear:"unknown"}).some((step)=>step.id==="onboarding-month")).toBe(false)});
  it("does not infer a joining month from an unknown year",()=>expect(eventsForProfile(config.events,{...profile,joinedYear:"unknown",joinedMonth:null})).toEqual(config.events));
  it("moves saved progress past the removed programme matrix",()=>expect(reconcileStep({...createJourneyState("test-1"),profile,stepId:"programmes"},config).stepId).toBe("reflection"));
  it("sends a saved visit on the old rating screen to the results",()=>expect(reconcileStep({...createJourneyState("test-1"),profile,stepId:"slcian-result"},config)).toMatchObject({stepId:"complete",completed:true}));
});

describe("SLCian Challenge",()=>{
  it.each([[0,"Just Getting Started"],[9,"Just Getting Started"],[10,"Correct Guy"],[14,"Correct Guy"],[15,"Sharp Somebori"],[22,"Sharp Somebori"],[23,"OG"],[27,"OG"],[28,"I Dey Fear You"]])("maps %i unique memories to %s",(count,label)=>expect(slcianRating(mockItems.slice(0,count).map((item)=>item.id),config)).toEqual({count,label}));
  it("deduplicates IDs and ignores unknown items",()=>expect(slcianRating(["legacy-1","legacy-1","unknown"],config).count).toBe(1));
  it("restores the completed rating from saved selections",()=>{const state=createJourneyState("test-1");state.slcian={selectedIds:mockItems.slice(0,15).map((item)=>item.id),completed:true,skipped:false};expect(slcianRating(state.slcian.selectedIds,config)).toEqual({count:15,label:"Sharp Somebori"})});
});

describe("local session recovery",()=>{
  it("saves and resumes the same content version",()=>{const storage=new MemoryStorage();const state={...createJourneyState("test-1"),stepId:"onboarding"};expect(saveSession(storage,state)).toBe(true);expect(loadSession(storage,"test-1")).toMatchObject({recovered:true,state:{stepId:"onboarding"}})});
  it("rejects outdated and corrupt state",()=>{const storage=new MemoryStorage();storage.setItem(sessionKey,"not-json");expect(loadSession(storage,"test-1").reason).toBe("saved-session-invalid");storage.setItem(sessionKey,JSON.stringify(createJourneyState("old")));expect(loadSession(storage,"test-1").reason).toBe("saved-version-mismatch")});
  it("clears a saved session",()=>{const storage=new MemoryStorage();storage.setItem(sessionKey,"saved");expect(clearSession(storage)).toBe(true);expect(storage.getItem(sessionKey)).toBeNull()});
  it("keeps public and internal-preview sessions isolated",()=>expect(sessionKeyFor("preview")).not.toBe(sessionKeyFor("public")));
  it("migrates saved preview progress into the live session",()=>{const storage=new MemoryStorage();const state={...createJourneyState("test-1"),stepId:"onboarding-year"};storage.setItem(sessionKeyFor("preview"),JSON.stringify(state));expect(loadSession(storage,"test-1",sessionKeyFor("live"))).toMatchObject({recovered:true,state:{stepId:"onboarding-year"}})});
});

describe("journey recap",()=>{
  it("derives only values supplied by the visitor",()=>{const state=createJourneyState("test-1");state.profile.joinedYear="unknown";state.programmeAnswers={one:"physical",two:"missed",three:"skip"};state.answers={one:{questionId:"one",state:"answered"},two:{questionId:"two",state:"skipped"}};state.reflection.oneWord=" Grace ";expect(buildJourneyRecap(state)).toEqual({programmeMemories:1,questionsAnswered:1,questionsSkipped:1,oneWord:"Grace",rankingAvailable:false})});
  it("permits ranking context for a known pre-2026 joining year without a month",()=>{const state=createJourneyState("test-1");state.profile.joinedYear=2025;expect(buildJourneyRecap(state).rankingAvailable).toBe(true)});
});

describe("journey personality",()=>{
  it("uses New Chapter for a recent joiner without enough evidence",()=>{const state=createJourneyState("test-1");state.profile.joinedYear=2026;expect(buildJourneyPersonality(state,config).id).toBe("new")});
  it("uses a neutral fallback when answers do not support a type",()=>expect(buildJourneyPersonality(createJourneyState("test-1"),config).id).toBe("unfolding"));
});

describe("journey result",()=>{
  it("does not score archived programme-matrix answers after that screen is removed",()=>{const state=createJourneyState("test-1");state.profile.joinedYear=2025;state.programmeAnswers.event="physical";expect(buildJourneyResult(state,config).score.categories.some((item)=>item.category==="programmes")).toBe(false)});
  it("does not include SLCian selections in the main score",()=>{const state=createJourneyState("test-1");state.profile.joinedYear=2025;state.programmeAnswers.event="physical";const before=buildJourneyResult(state,config).score.score;state.slcian.selectedIds=mockItems.map((item)=>item.id);expect(buildJourneyResult(state,config).score.score).toBe(before)});
  it("keeps an unknown joining period unranked",()=>expect(buildJourneyResult(createJourneyState("test-1"),config).score.rankable).toBe(false));
});

describe("share card",()=>{
  const card={nickname:"Grace",personality:"The Programme Enthusiast",memories:4,score:78,rank:"Certified SLC Original",includeName:true,includeScore:true};
  it("builds an exact 1080 by 1350 export",()=>{const svg=buildShareCardSvg(card);expect(svg).toContain('width="1080" height="1350"');expect(svg).toContain("Grace, this was your story.");expect(svg).toContain("78")});
  it("omits hidden name and score from share output",()=>{const hidden={...card,includeName:false,includeScore:false};expect(shareCardText(hidden)).not.toMatch(/Grace|78|Certified/);expect(buildShareCardSvg(hidden)).not.toMatch(/Grace|Certified/)});
  it("escapes user text before placing it in SVG",()=>expect(buildShareCardSvg({...card,nickname:'<script>alert("x")</script>'})).not.toContain("<script>"));
  const themed={...card,memories:0,themes:[true,false,true]};
  it("states how many themes were remembered and dims the others",()=>{expect(shareCardText(themed)).toContain("2 of 3 themes remembered");const svg=buildShareCardSvg(themed);expect(svg.match(/fill="url\(#card-arc-/g)).toHaveLength(2)});
  it("hides theme recall together with the score",()=>{const hidden={...themed,includeScore:false};expect(shareCardText(hidden)).not.toContain("themes");const svg=buildShareCardSvg(hidden);expect(svg).not.toContain("remembered");expect(svg.match(/fill="url\(#card-arc-/g)).toHaveLength(9)});
  it("leaves out a zero programme count",()=>expect(shareCardText(themed)).not.toContain("programme memor"));
});

describe("share card styles",()=>{
  const card={nickname:"Grace",personality:"The Kingdom Encyclopaedia",memories:0,score:84,rank:"Certified SLC Original",themes:[true,false,true],slcianRating:"Sharp Somebori",includeName:true,includeScore:true,includeSlcian:true};
  const logo="<svg width=\"666\" height=\"207\"><g clip-path=\"url(#clip0_772_23)\"/></svg>";
  const combinations=cardDesigns.flatMap(({id:design})=>(Object.keys(cardColours) as (keyof typeof cardColours)[]).map((colour)=>({design,colour})));
  it.each(combinations)("puts the logo, score and SLCian rating on $design in $colour",({design,colour})=>{const svg=buildShareCardSvg(card,{design,colour,logo});expect(svg).toContain("url(#card-logo)");expect(svg).toContain(">84<");expect(svg).toContain("SLCian rating:");expect(svg).toContain("Somebori");expect(svg).toContain(cardColours[colour].background)});
  it.each(combinations)("shows the SLC logo in a readable colour on $design in $colour",({design,colour})=>{const churchLogo='<svg width="686"><path d="M0 0" fill="white"/></svg>';const fill=["night","blue"].includes(colour)?"#ffffff":"#000000";expect(buildShareCardSvg(card,{design,colour,logo,churchLogo})).toMatch(new RegExp(`data-logo="slc"[^>]*><path d="M0 0" fill="${fill}"`,"i"))});
  it.each(combinations)("names up to three badges on $design in $colour",({design,colour})=>{const badges=["Kingdom Archivist","Theme Keeper","SLC DNA","Early Bird"];const svg=buildShareCardSvg({...card,badges,includeBadges:true},{design,colour,logo});expect(svg).toContain("4 badges, including");for(const name of badges.slice(0,3))expect(svg).toContain(name);expect(svg).not.toContain("Early Bird")});
  it("uses a long nickname alone rather than shrinking the greeting",()=>{expect(buildShareCardSvg(card,{design:"poster",colour:"night",logo})).toContain("Grace, this was your story.");const long=buildShareCardSvg({...card,nickname:"Oluwafunmilayo-Christabel Wmwm"},{design:"poster",colour:"night",logo});expect(long).toContain(">Oluwafunmilayo-Christabel Wmwm<")});
  it.each(cardDesigns.map((item)=>item.id))("still draws %s when everything optional is hidden",(design)=>{const svg=buildShareCardSvg({personality:"The All-Rounder",memories:0,includeName:false,includeScore:false},{design,colour:"night",logo});expect(svg).toContain("All-Rounder");expect(svg).not.toMatch(/NaN|undefined|Infinity/)});
  it("leaves badges off when hidden or when none were earned",()=>{expect(buildShareCardSvg({...card,badges:["SLC DNA"],includeBadges:false})).not.toContain("SLC DNA");expect(shareCardText({...card,badges:[],includeBadges:true})).not.toContain("badge");expect(shareCardText({...card,badges:["SLC DNA"],includeBadges:true})).toContain("My badge: SLC DNA")});
  it("hides the SLCian rating when asked or when it was skipped",()=>{expect(buildShareCardSvg({...card,includeSlcian:false})).not.toContain("SLCian");expect(buildShareCardSvg({...card,slcianRating:null})).not.toContain("SLCian")});
});

describe("theme arcs",()=>{
  const themed={...config,questions:[question("early","themes",3),question("late","themes",9),question("community","community",8)]};
  const withProfile=(patch:Partial<JourneyProfile>)=>({...createJourneyState("test-1"),profile:{...profile,...patch}});
  it("gives one arc per eligible theme, in month order",()=>expect(themeArcs(withProfile({}),themed).map((arc)=>arc.id)).toEqual(["early","late"]));
  it("leaves out themes from before someone joined",()=>expect(themeArcs(withProfile({joinedYear:2026,joinedMonth:7}),themed).map((arc)=>arc.id)).toEqual(["late"]));
  it("does not claim theme recall for an unknown joining period",()=>expect(themeArcs(withProfile({joinedYear:"unknown"}),themed)).toEqual([]));
  it("separates answered from remembered",()=>{const state=withProfile({});state.answers={early:{questionId:"early",state:"answered",selectedOptionId:"not-an-option",firstAttemptOptionId:"not-an-option"},late:{questionId:"late",state:"skipped"}};expect(themeArcs(state,themed)).toEqual([{id:"early",answered:true,remembered:false},{id:"late",answered:false,remembered:false}])});
});

describe("agreed personalities and badges",()=>{
  const bank=[...Array.from({length:5},(_,i)=>question(`theme-${i}`,"themes",3)),question("trivia-1","trivia",1),question("trivia-2","trivia",1),question("dna-mission","identity",1),question("dna-vision","identity",1)];
  const full={...config,questions:bank,expressions:[{id:"lagos",label:"Lagos",kind:"physical" as const},{id:"uk",label:"UK",kind:"physical" as const},{id:"online",label:"Online",kind:"online" as const}]};
  const visit=(highlights:Partial<JourneyHighlights>={},patch:Partial<JourneyProfile>={},correct=0)=>{
    const state=createJourneyState("test-1");
    state.profile={...profile,participationMode:"physical",...patch};
    state.highlights={...state.highlights,...highlights};
    bank.forEach((item,index)=>{const right=index<correct;const id=right?item.correctOptionId??item.options[0].id:"wrong";state.answers[item.id]={questionId:item.id,state:"answered",selectedOptionId:id,firstAttemptOptionId:id}});
    return state;
  };
  const personality=(...input:Parameters<typeof visit>)=>buildJourneyPersonality(visit(...input),full);
  const badges=(...input:Parameters<typeof visit>)=>buildJourneyResult(visit(...input),full).badges.map((badge)=>badge.id);

  it("has 11 personalities and 12 badges with unique names",()=>{const names=[...Object.values(personalityCopy),...Object.values(badgeCopy)].map((item)=>item.label);expect(Object.keys(personalityCopy)).toHaveLength(11);expect(Object.keys(badgeCopy)).toHaveLength(12);expect(new Set(names).size).toBe(23)});
  it.each(favourites.map((item)=>item.id))("lets the favourite %s decide on its own",(favourite)=>expect(personality({favourite}).id).toBe(favourite));
  it.each([
    ["word",{activityIds:["notes","replay"]},{},0],
    ["builder",{activityIds:["serve"]},{},0],
    ["connector",{activityIds:["invite","trybe"]},{},0],
    ["digital",{},{participationMode:"online"},0],
    ["memory",{},{},9],
    ["balanced",{favourite:"none",activityIds:["notes","morning-prayer","invite"]},{},9],
    ["new",{},{joinedYear:2026,joinedMonth:1},0],
    ["unfolding",{},{},0],
  ] as [string,Partial<JourneyHighlights>,Partial<JourneyProfile>,number][])("can reach %s",(id,highlights,patch,correct)=>expect(personality(highlights,patch,correct).id).toBe(id));
  it("keeps a supported favourite ahead of a perfect memory",()=>expect(personality({favourite:"word",activityIds:["notes"]},{},9).id).toBe("word"));
  it("does not decide on a single light activity",()=>expect(personality({activityIds:["notes"]}).id).toBe("unfolding"));

  it("awards every badge except the online one to a full year in person",()=>expect(badges({activityIds:activities.map((item)=>item.id)},{expressionIds:["lagos","uk"],joinedYear:2026,joinedMonth:1},9).sort()).toEqual(Object.keys(badgeCopy).filter((id)=>id!=="digital").sort()));
  it("awards No Distance only to a mostly online year",()=>{expect(badges({},{participationMode:"online",expressionIds:["lagos","uk"]})).toEqual(["digital"]);expect(badges({},{participationMode:"both"})).toEqual([])});
  it("does not count Online Church as a second physical expression",()=>expect(badges({},{expressionIds:["lagos","online"]})).toEqual([]));
  it("counts skipped knowledge questions against Kingdom Archivist",()=>{const state=visit({},{},9);state.answers["trivia-1"]={questionId:"trivia-1",state:"skipped"};expect(buildJourneyResult(state,full).badges.map((badge)=>badge.id)).not.toContain("archive")});
  it("never lets the two questions change the score",()=>expect(buildJourneyResult(visit({favourite:"word",activityIds:activities.map((item)=>item.id)},{},5),full).score).toEqual(buildJourneyResult(visit({},{},5),full).score));
  it("restores a visit saved before the two questions existed",()=>{const storage=new MemoryStorage();const {highlights,...old}=createJourneyState("test-1");storage.setItem(sessionKey,JSON.stringify(old));expect(loadSession(storage,"test-1").state.highlights).toEqual(highlights)});
});

describe("typed answers",()=>{
  const typed=(text:string)=>{const state=createJourneyState("test-1");state.answers.blank={questionId:"blank",state:"answered",text};return state;};
  it("marks what was typed when the visitor moved on",()=>expect(lockFirstAttempt(typed("personal relationship"),"blank").answers.blank.firstAttemptText).toBe("personal relationship"));
  it("keeps the first attempt after a later correction",()=>{const first=lockFirstAttempt(typed("wrong"),"blank");first.answers.blank={...first.answers.blank,text:"right"};expect(lockFirstAttempt(first,"blank").answers.blank.firstAttemptText).toBe("wrong")});
  it("does not lock an empty box",()=>expect(lockFirstAttempt(typed(" "),"blank").answers.blank.firstAttemptText).toBeUndefined());
});
