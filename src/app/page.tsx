import { filterQuestions, isPublishable, loadContent } from "@/features/unwrapped/data/content";
import type { Question } from "@/features/unwrapped/domain";
import { Journey } from "@/features/unwrapped/flow/Journey";
import type { JourneyConfig } from "@/features/unwrapped/flow";

export default async function Home() {
  const mode="preview" as const;
  const {campaign,bank,anniversary}=await loadContent();
  const sources=new Map<string,{status:string;approved:boolean}>();
  for(const item of [...campaign.expressions,...campaign.themes,...campaign.events,...campaign.otherMilestones,...campaign.identityFacts]) sources.set(item.id,item);
  sources.set("annualTheme",campaign.annualTheme); sources.set("mission",campaign.mission); sources.set("vision",campaign.vision);
  const config:JourneyConfig={
    mode,
    title:campaign.workingTitle,
    contentVersion:campaign.contentVersion,
    cutoffDate:campaign.draftCutoffDate,
    weights:campaign.scoring.weights,
    expressions:campaign.expressions.filter((item)=>mode==="preview"?item.status==="confirmed":isPublishable(item)).map((item)=>({id:item.id,label:String(item.label)})),
    events:campaign.events.filter((item)=>item.status==="confirmed"&&(mode==="preview"||item.approved)&&item.scope==="global"&&item.audience==="general"&&item.scoreEligible).map((item)=>({id:item.id,label:String(item.label),month:typeof item.actualMonth==="number"?item.actualMonth:null})),
    questions:filterQuestions(bank.questions as Question[],sources,mode),
    slcian:{title:anniversary.bonus.title,items:anniversary.bonus.items.map(({id,order,label,group,sensitive})=>({id,order,label,group,sensitive})),ratings:anniversary.bonus.ratings.map(({min,max,label})=>({min,max,label}))},
  };
  return <Journey config={config}/>;
}
