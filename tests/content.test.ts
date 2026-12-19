import { describe, expect, it } from "vitest";
import { filterQuestions, loadContent } from "@/features/unwrapped/data/content";

describe("structured content",()=>{
  it("passes runtime schema and integrity validation",async()=>{ const {campaign,bank,anniversary}=await loadContent(); expect(campaign.contentVersion).toBe(bank.contentVersion); expect(anniversary.bonus.items).toHaveLength(28); expect(new Set(anniversary.bonus.items.map((item)=>item.id)).size).toBe(28); });
  it("scores no unapproved content in public mode",async()=>{ const {campaign,bank}=await loadContent(); const sources=new Map<string,{status:string;approved:boolean}>(); for(const item of [...campaign.expressions,...campaign.themes,...campaign.events,...campaign.otherMilestones]) sources.set(item.id,item); sources.set("annualTheme",campaign.annualTheme); sources.set("mission",campaign.mission); sources.set("vision",campaign.vision); expect(filterQuestions(bank.questions,sources,"public")).toEqual([]); });
});
