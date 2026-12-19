import type { Profile, Question, Weights } from "@/features/unwrapped/domain";
export const weights: Weights = { programmes:25, regular:20, themes:20, identity:15, trivia:10, community:10 };
export const fullYearProfile: Profile = { joinedMonth: 1, joinedYear: 2025, guest:false, scoreMode:"score", expressions:["preview-expression"] };
export function question(id: string, category: Question["category"], month: number, maxScore=10): Question {
  return { id, category, format:"single_choice", prompt:`[Mock preview] ${id}`, options:[{id:"full",label:"Full",rawScore:maxScore},{id:"none",label:"None",rawScore:0}], maxScore, status:"confirmed", approved:true, eligibility:{sourceIds:[],month} };
}
