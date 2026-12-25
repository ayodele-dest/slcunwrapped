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
  /** Every badge earned, most distinctive first. The card names up to three. */
  badges?: readonly string[];
  includeName: boolean;
  /** Covers the score, the rank and which themes were remembered. */
  includeScore: boolean;
  includeSlcian?: boolean;
  includeBadges?: boolean;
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
interface CardFact { label?:string; value:string; strong:boolean }
/** Results in bold, supporting detail lighter, so the eye reads the answers first. */
function cardFacts(input:ShareCardInput):CardFact[] {
  const themes=visibleThemes(input);
  const facts:(CardFact|false)[]=[
    input.includeScore&&input.score!==null&&input.score!==undefined&&Boolean(input.rank)&&{value:input.rank!,strong:true},
    themes.length>0&&{value:`${themes.filter(Boolean).length} of ${themes.length} themes remembered`,strong:false},
    input.memories>0&&{value:`${input.memories} programme ${input.memories===1?"memory":"memories"}`,strong:false},
    Boolean(input.includeSlcian&&input.slcianRating)&&{label:"SLCian rating:",value:input.slcianRating!,strong:true},
  ];
  return facts.filter((fact):fact is CardFact=>fact!==false);
}

const namedBadges=3;
/** A label followed by badge names, or nothing when badges are hidden or none were earned. */
function cardBadges(input:ShareCardInput):{label:string;names:readonly string[]}|null {
  const badges=input.includeBadges?input.badges??[]:[];
  if(!badges.length)return null;
  return {label:badges.length>namedBadges?`${badges.length} badges, including`:badges.length===1?"My badge:":"My badges:",names:badges.slice(0,namedBadges)};
}

/** Everything the card says, as text. Used to describe the preview to screen readers. */
export function shareCardText(input:ShareCardInput):string {
  const lines=["SLC Unwrapped 2026"];
  if(input.includeName&&input.nickname?.trim())lines.push(`${input.nickname.trim()}, this was your story`);
  lines.push(`Your 2026 personality: ${input.personality}`);
  if(input.includeScore&&input.score!==null&&input.score!==undefined)lines.push(`${input.score} out of 100`);
  const badges=cardBadges(input);
  return [...lines,...cardFacts(input).map((fact)=>fact.label?`${fact.label} ${fact.value}`:fact.value),...(badges?[`${badges.label} ${badges.names.join(", ")}`]:[])].join("\n");
}

const headerHeight=150;
const margin=80;
const contentWidth=1080-2*margin;

// Letter widths of Anybody at 85% width and weight 850, in hundredths of the type size, from space to "~".
// Measured in the browser so that lines can be fitted without a page to measure in.
const letterWidths="21 27 30 74 59 70 74 18 35 35 30 30 30 41 24 46 57 53 58 57 58 57 57 51 57 57 24 29 39 30 39 59 85 65 61 61 61 49 46 63 62 29 61 59 46 86 73 62 59 62 61 61 56 63 63 94 63 64 51 37 48 37 37 58 30 61 60 58 61 61 46 61 60 28 29 59 28 88 60 61 60 61 60 60 47 60 59 90 61 59 48 38 21 38 43".split(" ").map(Number);
const textWidth=(value:string,size:number)=>[...value].reduce((sum,letter)=>sum+(letterWidths[letter.charCodeAt(0)-32]??80),0)*size/100;
/** The largest size up to `size` at which every line fits `width`. */
const fitSize=(lines:readonly string[],size:number,width:number)=>Math.min(size,Math.floor(width/Math.max(...lines.map((line)=>textWidth(line,1)))));
/** Height of a capital or a digit, as a share of the type size. */
const capHeight=.688;

/** Two lines of the most even length, so every personality keeps the same shape. */
function titleLines(value:string):string[] {
  const words=value.split(/\s+/);
  if(words.length<2)return words;
  const splits=words.slice(1).map((_,index)=>[words.slice(0,index+1).join(" "),words.slice(index+1).join(" ")]);
  const longest=(lines:string[])=>Math.max(...lines.map((line)=>textWidth(line,1)));
  return splits.reduce((best,lines)=>longest(lines)<longest(best)?lines:best);
}
/** Digit widths grow narrower as the score grows longer, so 7, 84 and 100 all stand equally tall. */
function scoreShape(score:string,roomy:boolean):{stretch:number;width:number} {
  if(score.length<3)return {stretch:100,width:score.length*.69};
  return roomy?{stretch:100,width:1.98}:{stretch:75,width:1.53};
}

export function buildShareCardSvg(input:ShareCardInput,style:ShareCardStyle=defaultStyle,font:ShareCardFont=defaultFont):string {
  const id=style.id??"card";
  const palette:CardColour=cardColours[style.colour];
  const text=(x:number,y:number,size:number,weight:number,stretch:number,value:string,fill:string=palette.ink,anchor="start")=>`<text x="${x}" y="${y}" fill="${fill}" text-anchor="${anchor}" style="font-family:${font.family};font-size:${size}px;font-weight:${weight};font-stretch:${stretch}%">${escapeXml(value)}</text>`;
  const badges=cardBadges(input);
  const facts=cardFacts(input);
  const score=input.includeScore&&input.score!==null&&input.score!==undefined?String(input.score):null;
  // Every y below is the top of a capital letter, so gaps measure what the eye sees.
  const line=(x:number,top:number,size:number,value:string,strong=false,anchor="start",stretch=85)=>text(x,top+size*capHeight,size,strong?850:600,stretch,value,palette.ink,anchor);
  const hairline=(x:number,y:number,width:number,height:number)=>`<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${palette.ink}" fill-opacity=".45"/>`;

  const nickname=input.includeName?input.nickname?.trim():"";
  const greeting=nickname?`${nickname}, this was your story.`:"This was your story.";
  const heading=titleLines(input.personality);
  /** Greeting and personality. Returns the baseline of the last line. */
  const headingBlock=(top:number,size:number,greetingWidth=contentWidth,stretch=85,gap=30)=>{
    // A long nickname stands alone rather than shrinking the whole sentence.
    const intro=fitSize([greeting],40,greetingWidth)>=34?greeting:nickname!;
    const introSize=fitSize([intro],40,greetingWidth);
    const titleSize=fitSize(heading,size,contentWidth);
    const titleTop=top+introSize*capHeight+gap;
    return {svg:line(margin,top,introSize,intro,false,"start",stretch)+heading.map((value,index)=>line(margin-titleSize*.02,titleTop+index*titleSize*.92,titleSize,value,true)).join(""),bottom:titleTop+(heading.length-1)*titleSize*.92+titleSize*capHeight};
  };
  /** Score with its facts alongside, matched to the height of the digits. */
  const scoreRow=(top:number,height:number)=>{
    if(score===null)return hiddenScoreRow(top,contentWidth);
    const size=height/capHeight;
    const {stretch,width}=scoreShape(score,false);
    const divider=margin+width*size+34;
    const x=divider+38;
    const items:CardFact[]=[{value:"out of 100",strong:false},...facts];
    const groups=items.map((fact)=>fact.label?[{value:fact.label,strong:false},{value:fact.value,strong:fact.strong}]:[fact]);
    const lines=groups.flat();
    const factSize=fitSize(lines.map((item)=>item.value),lines.length>5?28:32,1080-margin-x);
    const inner=factSize*1.1;
    const gaps=groups.length-1,innerGaps=lines.length-groups.length;
    const outer=gaps?Math.min(factSize*1.75,(height-factSize*capHeight-innerGaps*inner)/gaps):0;
    let y=top+(height-(factSize*capHeight+innerGaps*inner+gaps*outer))/2;
    const svg=groups.map((group)=>{const drawn=group.map((item,index)=>line(x,y+index*inner,factSize,item.value,item.strong)).join("");y+=(group.length-1)*inner+outer;return drawn;}).join("");
    return {svg:text(margin-size*.02,top+height,size,900,stretch,score)+hairline(divider,top,3,height)+svg,bottom:top+height};
  };
  /** Without a score, the SLCian rating becomes the second thing to read. */
  const hiddenScoreRow=(top:number,width:number,stretch=85)=>{
    let y=top,svg="",bottom=top;
    for(const fact of [...facts].sort((a,b)=>Number(b.strong)-Number(a.strong))){
      if(fact.label){svg+=line(margin,y,34,fact.label,false,"start",stretch);y+=48;}
      const size=fitSize([fact.value],fact.strong?68:34,width);
      svg+=line(margin,y,size,fact.value,fact.strong,"start",fact.strong?85:stretch);
      bottom=y+size*capHeight;y=bottom+34;
    }
    return {svg,bottom};
  };
  const badgeStack=(top:number,size:number,stretch=85)=>badges?[badges.label,...badges.names].map((value,index)=>line(margin,top+index*size*1.22,size,value,index>0,"start",stretch)).join(""):"";

  let cx=1080,cy=1350,reach=560,copy="",spot={x:840,y:535,size:160};
  if(style.design==="corner"){
    // Corner has room for full-width letters. They run up to a fifth wider than the measured ones.
    const wide=(top:number,size:number,value:string,strong=false)=>line(margin,top,size,value,strong,"start",100);
    const title=headingBlock(200,118,contentWidth/1.2,100,40);
    copy=title.svg;
    let y=title.bottom+62;
    if(score===null){const row=hiddenScoreRow(y,720,100);copy+=row.svg;y=row.bottom+(facts.length?48:0);}
    else{
      const size=300;
      const {stretch}=scoreShape(score,true);
      const caption=y+size*capHeight+24;
      copy+=text(margin-size*.02,y+size*capHeight,size,900,stretch,score);
      copy+=wide(caption,42,"out of 100",true);
      spot={...spot,y:y+(size*capHeight-spot.size)/2};
      y=caption+42*capHeight+56;
      const gap=facts.length>3?54:62;
      for(const fact of facts){
        if(fact.label){copy+=wide(y,32,fact.label);y+=40;}
        copy+=wide(y,fact.strong&&!fact.label?38:32,fact.value,fact.strong);y+=gap;
      }
    }
    copy+=badgeStack(y,32,100);
  }else if(style.design==="sunrise"){
    const title=headingBlock(200,112);
    copy=title.svg;
    let bottom=title.bottom+26;
    if(score!==null||facts.length){
      copy+=hairline(margin,bottom+28,contentWidth,2);
      const row=scoreRow(bottom+62,202);
      copy+=row.svg;bottom=row.bottom;
    }
    if(badges){
      const names=badges.names.join(", ");
      copy+=hairline(margin,bottom+32,contentWidth,2)+line(margin,bottom+64,34,badges.label)+line(margin,bottom+106,fitSize([names],34,contentWidth),names,true);
      bottom+=106+34*capHeight;
    }
    // The sun rises into whatever room the copy leaves, and the logo rests on its shoulder.
    cx=540;cy=1300;
    reach=Math.min(540,cy-(bottom+30));
    const size=140,centre=margin+size/2;
    spot={x:margin,y:cy-Math.sqrt((reach+size/2+12)**2-(cx-centre)**2)-size/2,size};
  }else{
    cy=headerHeight;reach=570;
    spot={x:margin,y:192,size:200};
    // Built upwards from the foot, so the score always sits on the same line.
    const foot=1242,height=205;
    const rowHeight=score!==null?height:hiddenScoreRow(0,contentWidth).bottom;
    const measured=headingBlock(0,138,760);
    const rowTop=foot-rowHeight;
    const top=(rowHeight?rowTop-72:foot)-measured.bottom;
    copy=headingBlock(top,138,760).svg+(rowHeight?scoreRow(rowTop,height).svg:"");
    if(badges)copy+=badgeStack(434,36)+`<rect x="${margin}" y="${top-48}" width="540" height="8" fill="url(#${id}-rule)"/>`;
  }
  const themes=visibleThemes(input);
  const arcs=themes.length?themes:Array.from({length:9},()=>true);
  const radii=arcRadii(arcs.length);
  const gradients=radii.map((radius,index)=>{
    const [outer,middle]=palette.pairs[index%palette.pairs.length];
    const start=(index?radii[index-1]:.2)/radius;
    return `<radialGradient id="${id}-arc-${index}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${radius*reach}"><stop offset="${start}" stop-color="${palette.shade}"/><stop offset="${start+(1-start)*.3}" stop-color="${middle}"/><stop offset="1" stop-color="${outer}"/></radialGradient>`;
  }).join("");
  const [first,second=first]=palette.pairs;
  const rule=`<linearGradient id="${id}-rule"><stop stop-color="${first[1]}"/><stop offset=".45" stop-color="${first[0]}"/><stop offset=".8" stop-color="${second[1]}"/><stop offset="1" stop-color="${second[1]}" stop-opacity="0"/></linearGradient>`;
  const rings=radii.map((radius,index)=>`<circle cx="${cx}" cy="${cy}" r="${radius*reach}" fill="${arcs[index]?`url(#${id}-arc-${index})`:palette.dim}" stroke="${palette.background}" stroke-width="${arcs[index]?0:6}"/>`).reverse().join("");

  const logo=style.logo?style.logo.replace(/clip0_772_23/g,`${id}-logo`).replace(/^\s*<svg[^>]*>/,'<svg x="72" y="34" width="264" height="82" viewBox="0 0 666 207" fill="none">'):text(80,92,34,800,110,"SLC Experience",white);
  const churchLogo=style.churchLogo?style.churchLogo.replace(/^\s*<svg[^>]*>/,`<svg data-logo="slc" x="${spot.x}" y="${spot.y}" width="${spot.size}" height="${spot.size}" viewBox="0 0 686 683" fill="none">`).replace(/fill="white"/g,`fill="${palette.ink===white?white:"#000000"}"`):"";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
  <defs>${font.css?`<style>${font.css}</style>`:""}${gradients}${style.design==="poster"&&badges?rule:""}</defs>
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
