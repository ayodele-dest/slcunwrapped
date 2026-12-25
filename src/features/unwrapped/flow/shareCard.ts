import { arcPairs, arcRadii, campaignColours } from "./arcs";

export interface ShareCardInput {
  nickname?: string | null;
  personality: string;
  memories: number;
  score?: number | null;
  rank?: string | null;
  /** Whether each eligible theme was remembered, earliest month first. */
  themes?: readonly boolean[];
  slcianRating?: string | null;
  includeName: boolean;
  /** Covers the score, the rank and which themes were remembered. */
  includeScore: boolean;
  includeSlcian?: boolean;
}
export interface ShareCardFont { family: string; css?: string }

const { night, plum, pink, orange, yellow, violet, white } = campaignColours;
const lilac="#f6c8ff",blue="#0b57d0",purple="#8b14c4";

interface CardColour { label:string; background:string; ink:string; dim:string; core:string; shade:string; pairs:readonly (readonly [string,string])[] }
/** `dim` marks a theme that was not remembered, so it must stay clearly quieter than `pairs`. */
export const cardColours={
  night:{label:"Night",background:night,ink:white,dim:plum,core:yellow,shade:night,pairs:arcPairs},
  lilac:{label:"Lilac",background:lilac,ink:night,dim:"#e3b0ee",core:night,shade:night,pairs:[["#6aa6ff",blue],[pink,purple]]},
  yellow:{label:"Yellow",background:yellow,ink:night,dim:"#ecbd00",core:night,shade:night,pairs:[[orange,pink],[pink,purple]]},
  orange:{label:"Orange",background:orange,ink:night,dim:"#e25500",core:night,shade:night,pairs:[["#fff0a8",yellow],[lilac,pink]]},
  blue:{label:"Blue",background:blue,ink:white,dim:"#2a6fdf",core:yellow,shade:night,pairs:[[yellow,orange],[lilac,violet]]},
} satisfies Record<string,CardColour>;
export type CardColourId=keyof typeof cardColours;

export const cardDesigns=[
  {id:"corner",label:"Corner"},
  {id:"sunrise",label:"Sunrise"},
  {id:"poster",label:"Poster"},
] as const;
export type CardDesignId=(typeof cardDesigns)[number]["id"];

export interface ShareCardStyle { design:CardDesignId; colour:CardColourId; /** SVG markup of the SLC Experience logo. */ logo:string; /** SVG markup of the round SLC logo, recoloured to suit the background. */ churchLogo?:string; /** Prefix for SVG ids, needed when several cards share a page. */ id?:string }

const defaultFont:ShareCardFont={family:"Anybody,Arial,sans-serif"};
const defaultStyle:ShareCardStyle={design:"corner",colour:"night",logo:""};
const escapeXml=(value:string)=>value.replace(/[<>&'\"]/g,(character)=>({"<":"&lt;",">":"&gt;","&":"&amp;","'":"&apos;",'"':"&quot;"})[character]!);

function visibleThemes(input:ShareCardInput):readonly boolean[] {
  return input.includeScore&&input.themes?.some(Boolean)?input.themes:[];
}
function wrapWords(value:string,limit:number):string[] {
  const lines:string[]=[];
  for(const word of value.split(/\s+/)){
    const last=lines.at(-1);
    if(last!==undefined&&`${last} ${word}`.length<=limit)lines[lines.length-1]=`${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}
/** Breaks after a label such as "SLCian rating:" before breaking inside its value. */
function wrapFact(value:string,limit:number):string[] {
  const split=value.indexOf(": ");
  return value.length>limit&&split>0?[value.slice(0,split+1),...wrapWords(value.slice(split+2),limit)]:wrapWords(value,limit);
}
function cardFacts(input:ShareCardInput):string[] {
  const themes=visibleThemes(input);
  return [
    input.includeScore&&input.score!==null&&input.score!==undefined&&input.rank?input.rank:"",
    themes.length?`${themes.filter(Boolean).length} of ${themes.length} themes remembered`:"",
    input.memories>0?`${input.memories} programme ${input.memories===1?"memory":"memories"}`:"",
    input.includeSlcian&&input.slcianRating?`SLCian rating: ${input.slcianRating}`:"",
  ].filter(Boolean);
}

/** Everything the card says, as text. Used to describe the preview to screen readers. */
export function shareCardText(input:ShareCardInput):string {
  const lines=["SLC Unwrapped 2026"];
  if(input.includeName&&input.nickname?.trim())lines.push(`${input.nickname.trim()}, this was your story`);
  lines.push(`Your 2026 personality: ${input.personality}`);
  if(input.includeScore&&input.score!==null&&input.score!==undefined)lines.push(`${input.score} out of 100`);
  return [...lines,...cardFacts(input)].join("\n");
}

const headerHeight=150;
/** Fan centre and reach for each design. Copy positions below are set to clear these. */
const fans:Record<CardDesignId,{cx:number;cy:number;reach:number}>={
  corner:{cx:1080,cy:1350,reach:600},
  sunrise:{cx:540,cy:1350,reach:540},
  poster:{cx:1080,cy:headerHeight,reach:570},
};

/** Clear space for the round SLC logo in each design, away from the copy and the fan. */
const churchLogoSpots:Record<CardDesignId,{x:number;y:number;size:number}>={
  corner:{x:850,y:535,size:150},
  sunrise:{x:70,y:785,size:125},
  poster:{x:80,y:205,size:200},
};

export function buildShareCardSvg(input:ShareCardInput,style:ShareCardStyle=defaultStyle,font:ShareCardFont=defaultFont):string {
  const id=style.id??"card";
  const palette:CardColour=cardColours[style.colour];
  const {cx,cy,reach}=fans[style.design];
  const themes=visibleThemes(input);
  const arcs=themes.length?themes:Array.from({length:9},()=>true);
  const radii=arcRadii(arcs.length);
  const gradients=radii.map((radius,index)=>{
    const [outer,middle]=palette.pairs[index%palette.pairs.length];
    const start=(index?radii[index-1]:.2)/radius;
    return `<radialGradient id="${id}-arc-${index}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${radius*reach}"><stop offset="${start}" stop-color="${palette.shade}"/><stop offset="${start+(1-start)*.3}" stop-color="${middle}"/><stop offset="1" stop-color="${outer}"/></radialGradient>`;
  }).join("");
  const rings=radii.map((radius,index)=>`<circle cx="${cx}" cy="${cy}" r="${radius*reach}" fill="${arcs[index]?`url(#${id}-arc-${index})`:palette.dim}" stroke="${palette.background}" stroke-width="${arcs[index]?0:6}"/>`).reverse().join("");
  const text=(x:number,y:number,size:number,weight:number,stretch:number,value:string,fill:string=palette.ink,anchor="start")=>`<text x="${x}" y="${y}" fill="${fill}" text-anchor="${anchor}" style="font-family:${font.family};font-size:${size}px;font-weight:${weight};font-stretch:${stretch}%">${escapeXml(value)}</text>`;

  const name=input.includeName&&input.nickname?.trim()?`${input.nickname.trim()}, this was your story.`:"This was your story.";
  const score=input.includeScore&&input.score!==null&&input.score!==undefined?String(input.score):null;
  const facts=cardFacts(input);
  const titleLines=wrapWords(input.personality,16);
  const titleSize=Math.min(124,Math.floor(920/(Math.max(...titleLines.map((line)=>line.length))*.5)));
  const lead=titleSize*.94;
  const intro=(top:number)=>text(80,top,Math.min(36,Math.floor(920/(name.length*.58))),650,100,name)+titleLines.map((line,index)=>text(80,top+30+titleSize*.8+index*lead,titleSize,850,75,line)).join("");
  const introHeight=30+titleSize*.8+(titleLines.length-1)*lead;
  const factLines=(x:number,top:number,limit:number,size:number,items:readonly string[])=>items.flatMap((fact,group)=>wrapFact(fact,limit).map((line)=>({line,group}))).map(({line,group},index)=>text(x,top+index*size*1.16+group*size*.55,size,750,100,line)).join("");

  let copy:string;
  if(style.design==="corner"){
    const top=235,end=top+introHeight;
    copy=intro(top)+(score===null?factLines(80,end+90,14,38,facts):text(68,end+262,270,900,125,score)+text(80,end+312,32,750,100,"out of 100")+factLines(80,end+385,14,38,facts));
  }else{
    // The score and facts share a row: below the title for Sunrise, at the foot for Poster.
    const top=style.design==="sunrise"?230:score===null&&!facts.length?1000:760;
    const row=top+introHeight+62;
    const scoreWidth=score===null?0:score.length*160+36;
    const items=score===null?facts:["Out of 100",...facts];
    const size=30;
    const limit=Math.floor((1000-80-scoreWidth)/(size*.58));
    copy=intro(top)+(score===null?"":text(70,row+128,186,900,125,score))+factLines(80+scoreWidth,row+20,limit,size,items);
  }
  const logo=style.logo?style.logo.replace(/clip0_772_23/g,`${id}-logo`).replace(/^\s*<svg[^>]*>/,'<svg x="72" y="34" width="264" height="82" viewBox="0 0 666 207" fill="none">'):text(80,92,34,800,110,"SLC Experience",white);
  const spot=churchLogoSpots[style.design];
  const churchLogo=style.churchLogo?style.churchLogo.replace(/^\s*<svg[^>]*>/,`<svg data-logo="slc" x="${spot.x}" y="${spot.y}" width="${spot.size}" height="${spot.size}" viewBox="0 0 686 683" fill="none">`).replace(/fill="white"/g,`fill="${palette.ink===white?white:"#000000"}"`):"";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
  <defs>${font.css?`<style>${font.css}</style>`:""}${gradients}</defs>
  <rect width="1080" height="1350" fill="${palette.background}"/>
  ${rings}<circle cx="${cx}" cy="${cy}" r="${reach*.2}" fill="${palette.core}"/>
  <rect width="1080" height="${headerHeight}" fill="${night}"/>${logo}${text(1000,88,34,800,110,"SLC Unwrapped 2026",white,"end")}
  ${churchLogo}${copy}
  </svg>`;
}

async function loadLogo(path:string):Promise<string> {
  const response=await fetch(path);
  if(!response.ok)throw new Error("card-logo-unavailable");
  const markup=(await response.text()).trim();
  if(!markup.startsWith("<svg"))throw new Error("card-logo-invalid");
  return markup;
}
export interface CardLogos { logo:string; churchLogo:string }
export async function loadCardLogos():Promise<CardLogos> {
  const [logo,churchLogo]=await Promise.all([loadLogo("/brand/slc-experience-logo.svg"),loadLogo("/brand/slc-logo.svg")]);
  return {logo,churchLogo};
}

/** Copies the page's own web font into the card, because an SVG image cannot load external fonts. */
async function embeddedFont(family:string):Promise<ShareCardFont> {
  const wanted=family.split(",")[0].replace(/["']/g,"").trim();
  try{
    const faces=[...document.styleSheets].flatMap((sheet)=>{try{return [...sheet.cssRules].map((rule)=>({rule,base:sheet.href??document.baseURI}));}catch{return [];}})
      .filter((item):item is {rule:CSSFontFaceRule;base:string}=>item.rule instanceof CSSFontFaceRule&&item.rule.style.getPropertyValue("font-family").replace(/["']/g,"").trim()===wanted);
    const latin=faces.find(({rule})=>/U\+0+-0*FF/i.test(rule.style.getPropertyValue("unicode-range")))??faces[0];
    const source=latin?.rule.style.getPropertyValue("src").match(/url\(["']?([^"')]+)["']?\)/)?.[1];
    if(!source)return defaultFont;
    const blob=await (await fetch(new URL(source,latin.base))).blob();
    const data=await new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(reader.error);reader.readAsDataURL(blob);});
    return {family:"CardFont,Arial,sans-serif",css:`@font-face{font-family:CardFont;src:url(${data});font-weight:100 900;font-stretch:50% 150%}`};
  }catch{return defaultFont;}
}

export async function renderShareCard(input:ShareCardInput,style:ShareCardStyle,family:string):Promise<Blob> {
  const svg=buildShareCardSvg(input,style,await embeddedFont(family));
  const url=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml;charset=utf-8"}));
  try{
    const image=new Image();
    image.src=url;
    await image.decode();
    const canvas=document.createElement("canvas");canvas.width=1080;canvas.height=1350;
    const context=canvas.getContext("2d");if(!context)throw new Error("card-canvas-unavailable");
    // Some browsers paint the first frame before an embedded font is ready.
    context.drawImage(image,0,0,1080,1350);
    await new Promise((resolve)=>setTimeout(resolve,120));
    context.drawImage(image,0,0,1080,1350);
    return await new Promise<Blob>((resolve,reject)=>canvas.toBlob((value)=>value?resolve(value):reject(new Error("card-export-failed")),"image/png"));
  }finally{URL.revokeObjectURL(url);}
}

export function downloadShareCard(file:File):void {
  const url=URL.createObjectURL(file);
  const link=document.createElement("a");link.href=url;link.download=file.name;link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
