import { getEligibleItems, gradeItem } from "../domain";
import { scoreProfile } from "./model";
import type { JourneyConfig, JourneyState } from "./types";

export interface ThemeArc { id: string; answered: boolean; remembered: boolean }

export const campaignColours = { night:"#1e0620", plum:"#4a1a51", pink:"#ff1f8f", orange:"#ff6a13", yellow:"#ffd21f", violet:"#c81bff", white:"#ffffff" } as const;

const { pink, orange, yellow, violet } = campaignColours;
/** Outer edge colour, then inner colour. Index 0 is the innermost arc. */
export const arcPairs: readonly (readonly [string,string])[] = [[orange,yellow],[violet,pink],[yellow,pink],[orange,pink],[pink,orange],[yellow,orange],[pink,violet],[orange,yellow],[yellow,pink]];

/** One arc per eligible theme question, earliest month first. */
export function themeArcs(state: JourneyState, config: JourneyConfig): ThemeArc[] {
  return getEligibleItems(scoreProfile(state.profile),config.questions,config.cutoffDate).items
    .filter(({question})=>question.category==="themes")
    .map(({question})=>{
      const answer=state.answers[question.id];
      return {id:question.id,answered:answer?.state==="answered",remembered:gradeItem(question,answer).rawEarned===question.maxScore};
    });
}

/** Radii from innermost to outermost, as a fraction of the full fan. */
export function arcRadii(count: number): number[] {
  const core=.2;
  return Array.from({length:count},(_,index)=>core+((1-core)*(index+1))/count);
}
