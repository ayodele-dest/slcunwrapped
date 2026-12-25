"use client";

import { useEffect, useMemo, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import type { Question } from "../domain";
import { ArcFan } from "./ArcFan";
import type { ThemeArc } from "./arcs";
import type { JourneyResult, buildJourneyRecap } from "./model";
import { buildShareCardSvg, cardColours, cardDesigns, downloadShareCard, loadCardLogos, renderShareCard, shareCardText, type CardColourId, type CardDesignId, type CardLogos, type ShareCardInput } from "./shareCard";
import type { JourneyPersonality, JourneyState } from "./types";

const categoryLabels:Record<Question["category"],string>={programmes:"Programme memories",themes:"The themes",identity:"SLC DNA",trivia:"The moments",regular:"Beyond Sunday",community:"Life together"};
const fullFan=Array.from({length:9},()=>true);

interface ResultProps {
  recap: ReturnType<typeof buildJourneyRecap>;
  personality: JourneyPersonality;
  result: JourneyResult;
  slcianResult: { count:number; label:string } | null;
  arcs: readonly ThemeArc[];
  state: JourneyState;
  update: (recipe:(current:JourneyState)=>JourneyState)=>void;
  restart: () => void;
}
interface RevealCard { id:string; label:string; value:string; detail:string; fan:readonly boolean[] }

/** Longest word drives the type size, so names never break in the middle. */
function fitStyle(value:string):CSSProperties {
  return {"--longest":Math.max(...value.split(/\s+/).map((word)=>word.length))} as CSSProperties;
}

export function ResultExperience({recap,personality,result,slcianResult,arcs,state,update,restart}:Readonly<ResultProps>) {
  const [revealed,setRevealed]=useState(false);
  const reduceMotion=useReducedMotion();
  useEffect(()=>{if(revealed)window.scrollTo({top:0,behavior:"instant"});},[revealed]);
  const score=result.score.rankable?result.score.displayScore:null;
  const remembered=arcs.map((arc)=>arc.remembered);
  const rememberedCount=remembered.filter(Boolean).length;
  const themeFan=rememberedCount>0?remembered:null;
  const themeText=`You remembered ${rememberedCount} of ${arcs.length} monthly themes. Each bright arc is one of them.`;
  const cards:RevealCard[]=[
    {id:"personality",label:"Your 2026 personality",value:personality.label,detail:personality.copy,fan:fullFan},
    ...(themeFan?[{id:"themes",label:"Your year in arcs",value:`${rememberedCount} of ${arcs.length}`,detail:themeText,fan:themeFan}]:[]),
    ...(score!==null?[{id:"score",label:"Your year score, out of 100",value:String(score),detail:result.score.rank??"Your SLC year",fan:themeFan??fullFan}]:[]),
    ...(slcianResult?[{id:"slcian",label:"Your SLCian rating",value:slcianResult.label,detail:`${slcianResult.count} of 28 SLC memories. One Kingdom, many stories.`,fan:fullFan}]:[]),
    ...(recap.oneWord?[{id:"word",label:"Your word for 2026",value:recap.oneWord,detail:"One word to carry the feeling of your year.",fan:fullFan}]:[]),
    ...(result.badges.length===1?[{id:"badge",label:"You earned a badge",value:result.badges[0].label,detail:`${result.badges[0].description}.`,fan:fullFan}]:result.badges.length?[{id:"badge",label:"Your badges",value:`${result.badges.length} badges`,detail:`${listNames(result.badges.map((badge)=>badge.label))}.`,fan:fullFan}]:[]),
  ];
  if(!revealed)return <ResultReveal cards={cards} reduceMotion={reduceMotion} onComplete={()=>setRevealed(true)}/>;
  return <div className="recap">
    <section className="recap-hero" aria-labelledby="recap-title">
      <ArcFan className="recap-fan" lit={themeFan??fullFan}/>
      <div className="recap-bar"><Image src="/brand/slc-experience-logo.svg" alt="SLC Experience" width={666} height={207}/><Button variant="text" onClick={restart}>Start over</Button></div>
      <p className="reveal-label">{state.profile.nickname.trim()?`${state.profile.nickname.trim()}, you are`:"You are"}</p>
      <h2 id="recap-title" className="fit-title" style={fitStyle(personality.label)}>{personality.label}</h2>
      <p className="lede">{personality.copy}{personality.secondaryLabel&&` With a little ${personality.secondaryLabel.replace(/^The /,"")} energy too.`}</p>
      {score!==null
        ?<div className="recap-score"><strong>{score}</strong><p><b>{result.score.rank}</b><span>Out of 100. For fun, based on your eligible 2026 responses.</span></p></div>
        :<p className="recap-note">{result.unrankedMessage}</p>}
    </section>
    <ShareRecap card={{nickname:state.profile.nickname,personality:personality.label,memories:recap.programmeMemories,score,rank:score===null?null:result.score.rank,themes:remembered,slcianRating:slcianResult?.label??null,badges:result.badges.map((badge)=>badge.label)}}/>
    <dl className="recap-facts">
      {themeFan&&<Fact term="Themes remembered">{rememberedCount} of {arcs.length}</Fact>}
      {recap.programmeMemories>0&&<Fact term="Programme memories">{recap.programmeMemories}</Fact>}
      <Fact term="Questions answered">{recap.questionsAnswered}</Fact>
      {recap.oneWord&&<Fact term="Your word for 2026">{recap.oneWord}</Fact>}
      {slcianResult&&<Fact term={`SLCian rating, ${slcianResult.count} of 28`}>{slcianResult.label}</Fact>}
    </dl>
    {result.badges.length>0&&<section className="recap-badges" aria-labelledby="badges-title"><h3 id="badges-title">{result.badges.length===1?"Your badge":`Your ${result.badges.length} badges`}</h3><ul>{result.badges.map((badge)=><li key={badge.id}><strong>{badge.label}</strong><span>{badge.description}</span></li>)}</ul></section>}
    {result.score.categories.length>0&&<details className="score-breakdown"><summary>Category breakdown</summary><dl>{result.score.categories.map((category)=><Fact key={category.category} term={categoryLabels[category.category]}>{Math.round(category.ratio*100)}%</Fact>)}</dl></details>}
    <section className="recap-more"><h3>{slcianResult?"Change your SLCian answers":"Get your SLCian rating"}</h3><p>{slcianResult?"Missed a memory? Go back and tick it off.":"You skipped the SLCian Challenge. Take it now to add your rating to your card."}</p><Button variant="secondary" onClick={()=>update((s)=>({...s,stepId:slcianResult?"slcian-services":"slcian-intro"}))}>{slcianResult?"Edit my answers":"Take the challenge"}</Button></section>
    <p className="privacy-note">Your answers stay on this device. Private reflection text is never shared by default.</p>
  </div>;
}

function listNames(names:readonly string[]):string {
  return names.length<2?names.join(""):`${names.slice(0,-1).join(", ")} and ${names.at(-1)}`;
}

function Fact({term,children}:Readonly<{term:string;children:ReactNode}>) {
  return <div><dt>{term}</dt><dd>{children}</dd></div>;
}

function ResultReveal({cards,reduceMotion,onComplete}:Readonly<{cards:RevealCard[];reduceMotion:boolean;onComplete:()=>void}>) {
  const [index,setIndex]=useState(0);
  const card=cards[index];
  const last=index>=cards.length-1;
  const next=()=>last?onComplete():setIndex(index+1);
  const back=()=>setIndex(Math.max(0,index-1));
  useEffect(()=>{
    const onKey=(event:globalThis.KeyboardEvent)=>{if(event.key==="ArrowRight")next();else if(event.key==="ArrowLeft")back();};
    window.addEventListener("keydown",onKey);
    return ()=>window.removeEventListener("keydown",onKey);
  });
  return <section className="reveal" data-card={card.id} aria-label="Your results">
    <ArcFan key={`fan-${card.id}`} className="reveal-fan" lit={card.fan}/>
    <div className="reveal-top"><div className="reveal-progress" role="img" aria-label={`Result ${index+1} of ${cards.length}`}>{cards.map((item,position)=><i key={item.id} data-active={position<=index}/>)}</div><Button variant="text" onClick={onComplete}>See summary</Button></div>
    <div className="reveal-copy" key={card.id} aria-live="polite">
      <p className="reveal-label">{card.label}</p>
      <h2 className="fit-title" style={fitStyle(card.value)}>{card.id==="score"?<CountUp value={Number(card.value)} reduceMotion={reduceMotion}/>:card.value}</h2>
      <p className="lede">{card.detail}</p>
    </div>
    <div className="reveal-actions">{index>0&&<Button variant="text" onClick={back}>Back</Button>}<Button onClick={next}>{last?"See my recap":"Next"}</Button></div>
  </section>;
}

function CountUp({value,reduceMotion}:Readonly<{value:number;reduceMotion:boolean}>) {
  const [display,setDisplay]=useState(0);
  useEffect(()=>{
    if(reduceMotion)return;
    const start=performance.now();let frame=0;
    const tick=(now:number)=>{const progress=Math.min(1,(now-start)/900);setDisplay(Math.round(value*(1-Math.pow(1-progress,3))));if(progress<1)frame=requestAnimationFrame(tick);};
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[value,reduceMotion]);
  return <><span aria-hidden="true">{reduceMotion?value:display}</span><span className="sr-only">{value}</span></>;
}

const motionQuery="(prefers-reduced-motion: reduce)";
function useReducedMotion():boolean {
  return useSyncExternalStore((notify)=>{const media=window.matchMedia(motionQuery);media.addEventListener("change",notify);return ()=>media.removeEventListener("change",notify);},()=>window.matchMedia(motionQuery).matches,()=>false);
}

type ShareStatus="idle"|"shared"|"downloaded"|"share-failed"|"download-failed";
const shareMessages:Record<ShareStatus,string>={idle:"",shared:"Your card was shared.",downloaded:"Your card was downloaded.","share-failed":"Sharing did not work. Download your card and post it instead.","download-failed":"We could not download the card. Please try again."};

function ShareRecap({card:base}:Readonly<{card:Omit<ShareCardInput,"includeName"|"includeScore"|"includeSlcian"|"includeBadges">}>) {
  const hasName=Boolean(base.nickname?.trim());
  const hasResult=base.score!==null||Boolean(base.themes?.some(Boolean));
  const hasSlcian=Boolean(base.slcianRating);
  const badgeCount=base.badges?.length??0;
  const [includeName,setIncludeName]=useState(hasName);
  const [includeScore,setIncludeScore]=useState(hasResult);
  const [includeSlcian,setIncludeSlcian]=useState(hasSlcian);
  const [includeBadges,setIncludeBadges]=useState(badgeCount>0);
  const [design,setDesign]=useState<CardDesignId>("corner");
  const [colour,setColour]=useState<CardColourId>("night");
  const [logos,setLogos]=useState<CardLogos|null>(null);
  const [status,setStatus]=useState<ShareStatus>("idle");
  const [rendered,setRendered]=useState<{key:string;file:File|null}|null>(null);
  const [attempt,setAttempt]=useState(0);
  const canShare=useCanShareImages();
  useEffect(()=>{let live=true;loadCardLogos().then((loaded)=>{if(live)setLogos(loaded);}).catch(()=>{if(live)setLogos({logo:"",churchLogo:""});});return ()=>{live=false;};},[]);
  const key=JSON.stringify([base,includeName,includeScore,includeSlcian,includeBadges,design,colour,attempt]);
  const card=useMemo<ShareCardInput>(()=>{const [saved,name,result,slcian,badges]=JSON.parse(key);return {...saved,includeName:name,includeScore:result,includeSlcian:slcian,includeBadges:badges};},[key]);
  // The image is made ahead of time because phones only open the share sheet straight after a tap.
  useEffect(()=>{
    if(logos===null)return;
    let live=true;
    const timer=setTimeout(async()=>{
      try{
        const blob=await renderShareCard(card,{design,colour,...logos},getComputedStyle(document.body).fontFamily);
        if(live)setRendered({key,file:new File([blob],"slc-unwrapped-2026.png",{type:"image/png"})});
      }catch{if(live)setRendered({key,file:null});}
    },150);
    return ()=>{live=false;clearTimeout(timer);};
  },[card,design,colour,logos,key]);
  const current=rendered?.key===key?rendered:null;
  const file=current?.file??null;
  const failed=current!==null&&file===null;
  const preview=useMemo(()=>buildShareCardSvg(card,{design,colour,logo:"",...logos},{family:"inherit"}),[card,design,colour,logos]);
  const thumbnails=useMemo(()=>cardDesigns.map((item)=>({...item,svg:buildShareCardSvg(card,{design:item.id,colour,logo:"",churchLogo:logos?.churchLogo,id:`thumb-${item.id}`},{family:"inherit"})})),[card,colour,logos]);
  async function share(){
    if(!file)return;
    try{await navigator.share({files:[file]});setStatus("shared");}
    catch(error){if(!(error instanceof DOMException&&error.name==="AbortError"))setStatus("share-failed");}
  }
  function download(){if(!file)return;try{downloadShareCard(file);setStatus("downloaded");}catch{setStatus("download-failed");}}
  return <section className="recap-share" aria-labelledby="share-title">
    <div className="share-preview" role="img" aria-label={`Preview of your card. ${shareCardText(card).replace(/\n/g,". ")}`} dangerouslySetInnerHTML={{__html:preview}}/>
    <div className="share-controls">
      <h3 id="share-title">Share your year</h3>
      <p>Make the card yours, then post it.</p>
      <fieldset className="choice-set"><legend>Design</legend><div>{thumbnails.map((item)=><label className="design-option" key={item.id}><input type="radio" name="card-design" checked={design===item.id} onChange={()=>setDesign(item.id)}/><span aria-hidden="true" dangerouslySetInnerHTML={{__html:item.svg}}/><small>{item.label}</small></label>)}</div></fieldset>
      <fieldset className="choice-set"><legend>Colour: {cardColours[colour].label}</legend><div>{(Object.keys(cardColours) as CardColourId[]).map((id)=><label className="colour-option" key={id}><input type="radio" name="card-colour" aria-label={cardColours[id].label} checked={colour===id} onChange={()=>setColour(id)}/><span style={{background:cardColours[id].background}}/></label>)}</div></fieldset>
      {(hasName||hasResult||hasSlcian||badgeCount>0)&&<fieldset className="share-options"><legend className="sr-only">Show on my card</legend>
        {hasName&&<label><input type="checkbox" checked={includeName} onChange={(event)=>setIncludeName(event.target.checked)}/><span>My nickname</span></label>}
        {hasResult&&<label><input type="checkbox" checked={includeScore} onChange={(event)=>setIncludeScore(event.target.checked)}/><span>My score and themes</span></label>}
        {hasSlcian&&<label><input type="checkbox" checked={includeSlcian} onChange={(event)=>setIncludeSlcian(event.target.checked)}/><span>My SLCian rating</span></label>}
        {badgeCount>0&&<label><input type="checkbox" checked={includeBadges} onChange={(event)=>setIncludeBadges(event.target.checked)}/><span>{badgeCount===1?"My badge":"My badges"}</span></label>}
      </fieldset>}
      <div className="share-actions">
        {failed
          ?<Button onClick={()=>setAttempt((value)=>value+1)}>Try making the card again</Button>
          :<>{canShare&&<Button onClick={share} disabled={!file}>Share card</Button>}<Button variant={canShare?"secondary":"primary"} onClick={download} disabled={!file}>Download card</Button></>}
      </div>
      <p role="status" className="share-status">{failed?"We could not make your card image.":shareMessages[status]}</p>
      {!canShare&&<p className="share-help">This browser cannot share images directly. Download your card, then post it.</p>}
    </div>
  </section>;
}

function supportsImageSharing():boolean {
  try{return Boolean(navigator.canShare?.({files:[new File([""],"card.png",{type:"image/png"})]}));}catch{return false;}
}
const noSubscription=()=>()=>{};
function useCanShareImages():boolean {return useSyncExternalStore(noSubscription,supportsImageSharing,()=>false);}
