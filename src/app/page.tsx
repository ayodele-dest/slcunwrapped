import { filterQuestions, isPublishable, loadContent } from "@/features/unwrapped/data/content";
import type { Question } from "@/features/unwrapped/domain";
import { Journey } from "@/features/unwrapped/flow/Journey";
import type { JourneyConfig } from "@/features/unwrapped/flow";

export default async function Home({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
  const params=await searchParams;
  const mode=params.preview==="1"?"preview":"public";
  const {campaign,bank}=await loadContent();
  const sources=new Map<string,{status:string;approved:boolean}>();
  for(const item of [...campaign.expressions,...campaign.themes,...campaign.events,...campaign.otherMilestones]) sources.set(item.id,item);
  sources.set("annualTheme",campaign.annualTheme); sources.set("mission",campaign.mission); sources.set("vision",campaign.vision);
  const config:JourneyConfig={
    mode,
    title:campaign.workingTitle,
    contentVersion:campaign.contentVersion,
    expressions:campaign.expressions.filter((item)=>mode==="preview"?item.status==="confirmed":isPublishable(item)).map((item)=>({id:item.id,label:String(item.label)})),
    events:campaign.events.filter((item)=>item.status==="confirmed"&&(mode==="preview"||item.approved)&&item.scope==="global"&&item.audience==="general"&&item.scoreEligible).map((item)=>({id:item.id,label:String(item.label),month:typeof item.actualMonth==="number"?item.actualMonth:null})),
    questions:filterQuestions(bank.questions as Question[],sources,mode),
  };
  return <Journey config={config}/>;
}
