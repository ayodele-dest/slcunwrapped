import { describe, expect, it } from "vitest";
import { computeScore, deriveBadges, derivePersonality, getEligibleItems, gradeItem, normalizeText, rankFor, type Answer } from "@/features/unwrapped/domain";
import { fullYearProfile, question, weights } from "./fixtures";

describe("eligibility", () => {
  const questions = [question("jan","themes",1), question("jul","themes",7), question("dec","trivia",12)];
  it("does not penalise someone for months before joining", () => expect(getEligibleItems({...fullYearProfile,joinedMonth:7,joinedYear:2026},questions,"2026-12-19").items.map(i=>i.question.id)).toEqual(["jul","dec"]));
  it("keeps guests unranked without fabricating January membership", () => expect(getEligibleItems({...fullYearProfile,guest:true,joinedMonth:null},questions,"2026-12-19").items).toHaveLength(0));
  it("treats a pre-2026 joining year as full-year 2026 eligibility", () => expect(getEligibleItems({...fullYearProfile,joinedMonth:null,joinedYear:2025},questions,"2026-12-19").items).toHaveLength(3));
  it("does not assume full-year participation for an unknown joining year", () => expect(getEligibleItems({...fullYearProfile,joinedMonth:null,joinedYear:null},questions,"2026-12-19").items).toHaveLength(0));
  it("keeps dated items ineligible when a 2026 joining month is unknown", () => expect(getEligibleItems({...fullYearProfile,joinedMonth:null,joinedYear:2026},questions,"2026-12-19").items).toHaveLength(0));
  it("excludes items after the frozen cutoff", () => expect(getEligibleItems(fullYearProfile,questions,"2026-08-31").excluded).toContainEqual({id:"dec",reason:"after-cutoff"}));
});

describe("grading", () => {
  it("normalises punctuation, spacing and case", () => expect(normalizeText("  KINGDOM,  Life! ")).toBe("kingdom life"));
  it("locks knowledge grading to first attempt", () => { const q={...question("fact","trivia",3,1),correctOptionId:"right",options:[{id:"right",label:"Right"},{id:"wrong",label:"Wrong"}]}; expect(gradeItem(q,{questionId:q.id,state:"answered",firstAttemptOptionId:"wrong",selectedOptionId:"right"}).rawEarned).toBe(0); });
});

describe("scoring", () => {
  const ratios = [0.8,0.9,0.7,1,0.5,0.6];
  const categories = Object.keys(weights) as (keyof typeof weights)[];
  const items=categories.map((category,index)=>({question:question(category,category,index+1,10),calendarMonth:index+1}));
  function scoredItems(count=6){ return items.slice(0,count).map((item,index)=>({...item,question:{...item.question,options:[{id:"value",label:"Value",rawScore:ratios[index]*10}]}})); }
  function answers(count=6): Map<string, Answer> { return new Map(scoredItems(count).map(i=>[i.question.id,{questionId:i.question.id,state:"answered",selectedOptionId:"value"}])); }
  it("matches the documented all-category fixture",()=>expect(computeScore(scoredItems(),answers(),weights,fullYearProfile).displayScore).toBe(78));
  it("reweights a truly inapplicable category",()=>expect(computeScore(scoredItems(5),answers(5),weights,fullYearProfile).displayScore).toBe(80));
  it("treats an eligible skip as zero",()=>{ const a=answers(); a.set("community",{questionId:"community",state:"skipped"}); expect(computeScore(scoredItems(),a,weights,fullYearProfile).displayScore).toBe(72); });
  it("does not require a joining month for members who joined before 2026",()=>expect(computeScore(scoredItems(),answers(),weights,{...fullYearProfile,joinedMonth:null}).reasons).not.toContain("known join period required"));
  it.each([[39,"The Story Continues"],[40,"The Journey Maker"],[59,"The Journey Maker"],[60,"The Familiar Face"],[74,"The Familiar Face"],[75,"Certified SLC Original"],[89,"Certified SLC Original"],[90,"SLC Hall of Fame"],[100,"SLC Hall of Fame"]])("maps %i to its boundary rank",(score,label)=>expect(rankFor(score)).toBe(label));
});

describe("personalisation",()=>{
  it("uses a deterministic stable tie break",()=>expect(derivePersonality([{id:"word",score:7,reason:"Word",evidenceCount:2},{id:"prayer",score:7,reason:"Prayer",evidenceCount:2}],false).primary).toBe("prayer"));
  const none={correctThemeCount:0,eligibleThemeCount:0,knowledgeRatio:0,knowledgeItemCount:0,statementsCorrect:false,physicalExpressionCount:0,joinedIn2026:false,mostlyOnline:false,activityIds:[]};
  it("awards nothing without evidence",()=>expect(deriveBadges(none)).toEqual([]));
  it("needs at least 4 themes and 8 knowledge questions",()=>{expect(deriveBadges({...none,correctThemeCount:3,eligibleThemeCount:3,knowledgeRatio:1,knowledgeItemCount:7})).toEqual([]);expect(deriveBadges({...none,correctThemeCount:4,eligibleThemeCount:4,knowledgeRatio:.9,knowledgeItemCount:8})).toEqual(["archive","theme_memory"])});
  it("breaks a tie in favour of the chosen favourite",()=>expect(derivePersonality([{id:"memory",score:10,reason:"",evidenceCount:9},{id:"word",score:10,reason:"",evidenceCount:2}],false,{favourite:"word"}).primary).toBe("word"));
});
