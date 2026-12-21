"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import type { Answer, Question } from "../domain";
import { buildJourneyPersonality, buildJourneyRecap, buildJourneyResult, buildJourneySteps, clearSession, createJourneyState, downloadShareCard, eventsForProfile, loadSession, questionsForProfile, reconcileStep, saveSession, sessionKeyFor, shareCardText, slcianRating } from ".";
import type { JourneyConfig, JourneyProfile, JourneyState, JourneyStep } from ".";

const months=["January","February","March","April","May","June","July","August","September","October","November","December"];
const labels:Record<Question["category"],string>={programmes:"Programme memories",themes:"The themes",identity:"The SLC DNA Challenge",trivia:"Remember the moments",regular:"Beyond Sunday",community:"Life together"};
const programmeOptions=[{id:"physical",label:"Attended in person"},{id:"online",label:"Joined live online"},{id:"watch-centre",label:"Joined at a watch centre"},{id:"replay",label:"Watched a replay"},{id:"highlights",label:"Saw highlights only"},{id:"missed",label:"Missed it"},{id:"skip",label:"Prefer not to answer"}];
const modeReactions: Partial<Record<JourneyProfile["participationMode"], string>> = {both:"Best of both worlds."};
const advanceDelay = 350;
const storyChapters = [
  ["landing", "Your story", "opening"],
  ["intermission-memory", "Where it began", "memory"],
  ["intermission-beyond", "Beyond Sunday", "beyond"],
  ["intermission-moments", "Moments", "moments"],
  ["reflection", "Reflection", "reflection"],
] as const;

export function Journey({config}:Readonly<{config:JourneyConfig}>) {
  const [state,setState]=useState<JourneyState>(()=>createJourneyState(config.contentVersion));
  const [ready,setReady]=useState(false);
  const [storageNote,setStorageNote]=useState<string|null>(null);
  const storageKey=sessionKeyFor(config.mode);
  const panel=useRef<HTMLElement>(null);
  const pending=useRef<ReturnType<typeof setTimeout> | null>(null);
  const [direction,setDirection]=useState<"next"|"back">("next");
  const touch=useRef<{x:number;y:number}|null>(null);
  useEffect(()=>{const loaded=loadSession(window.localStorage,config.contentVersion,storageKey);queueMicrotask(()=>{setState(reconcileStep(loaded.state,config));setStorageNote(loaded.reason??null);setReady(true)});},[config,storageKey]);
  useEffect(()=>{if(ready&&!saveSession(window.localStorage,{...state,updatedAt:new Date().toISOString()},storageKey))queueMicrotask(()=>setStorageNote("storage-unavailable"));},[ready,state,storageKey]);
  const steps=useMemo(()=>buildJourneySteps(config,state.profile),[config,state.profile]);
  const index=Math.max(0,steps.findIndex((item)=>item.id===state.stepId));
  const step=steps[index]??steps[0];
  useEffect(()=>{
    if(!ready)return;
    window.scrollTo({top:0,behavior:"instant"});
    const active=document.activeElement;
    if(active instanceof HTMLInputElement&&panel.current?.contains(active)){active.scrollIntoView({block:"nearest"});}
    else panel.current?.focus({preventScroll:true});
    return ()=>{if(pending.current!==null){clearTimeout(pending.current);pending.current=null;}};
  },[ready,step.id]);
  useEffect(()=>{
    const viewport=window.visualViewport;
    if(!ready||!viewport)return;
    function fitKeyboard(){
      const active=document.activeElement;
      if(active instanceof HTMLElement&&panel.current?.contains(active)&&active.matches('input:not([type="radio"]):not([type="checkbox"]), textarea')){
        active.scrollIntoView({block:"nearest"});
      }
    }
    viewport.addEventListener("resize",fitKeyboard);
    return ()=>viewport.removeEventListener("resize",fitKeyboard);
  },[ready,step.id]);
  function update(recipe:(current:JourneyState)=>JourneyState){setState((current)=>reconcileStep(recipe(current),config));if(storageNote&&storageNote!=="storage-unavailable")setStorageNote(null);}
  function cancelAdvance(){if(pending.current!==null){clearTimeout(pending.current);pending.current=null;}}
  function go(offset:number){
    cancelAdvance();
    setDirection(offset<0?"back":"next");
    update((current)=>{
      if(current.stepId!==step.id)return current;
      const latest=buildJourneySteps(config,current.profile);
      const currentIndex=latest.findIndex((item)=>item.id===current.stepId);
      const target=latest[Math.min(latest.length-1,Math.max(0,currentIndex+offset))];
      return {...current,stepId:target.id,completed:target.kind==="complete"||current.completed};
    });
  }
  function scheduleAdvance(){cancelAdvance();pending.current=setTimeout(()=>go(1),advanceDelay);}
  function restart(){cancelAdvance();if(!window.confirm("Start again and remove saved progress on this device?"))return;clearSession(window.localStorage,storageKey);setState(createJourneyState(config.contentVersion));setStorageNote(null);}
  if(!ready)return <main className="loading-screen"><p role="status">Bringing your year back into view…</p></main>;
  const recapIndex=steps.findIndex((item)=>item.kind==="complete");
  const progress=Math.min(100,Math.round(index*100/Math.max(1,recapIndex===-1?steps.length-1:recapIndex)));
  const tone=step.kind==="intermission"?"chapter":step.kind==="landing"?"opening":step.category??step.kind;
  const auto=usesAutoAdvance(step,config);
  const backEnabled=index>0&&step.kind!=="complete";
  const chapters=storyChapters.flatMap(([id,label,light])=>{
    const start=steps.findIndex((item)=>item.id===id);
    return start<0?[]:[{label,light,start}];
  });
  const currentChapter=chapters.reduce((active,{start},i)=>start<=index?i:active,0);
  function handleKeys(event:KeyboardEvent<HTMLElement>){
    if(event.defaultPrevented||event.repeat||event.altKey||event.ctrlKey||event.metaKey||event.nativeEvent.isComposing)return;
    const target=event.target as HTMLElement;
    const editing=target.matches('input:not([type="radio"]):not([type="checkbox"]),textarea,select,[contenteditable="true"]');
    if(!editing&&backEnabled&&["Escape","Backspace"].includes(event.key)){event.preventDefault();go(-1);return;}
    if(!editing&&panel.current?.contains(target)&&/^[1-9]$/.test(event.key)){
      const option=panel.current?.querySelectorAll<HTMLInputElement>(".choice-list input")[Number(event.key)-1];
      if(option){event.preventDefault();option.focus();option.click();}
    }
    if(event.key!=="Enter"||target.closest("button, summary, a, textarea, select")||!hasNavigation(step))return;
    if(auto){
      const checked=panel.current?.querySelector<HTMLInputElement>(".choice-list input:checked");
      const option=target.matches(".choice-list input")?target:checked;
      if(option){event.preventDefault();option.click();}
    }else if(canContinue(step,state,config)){event.preventDefault();go(1);}
  }
  return <main className="journey-shell story-experience" data-tone={tone} data-light={chapters[currentChapter]?.light} onKeyDown={handleKeys}>
    <div className="story-mesh" aria-hidden="true"/><div className="story-watermark" aria-hidden="true">2026</div>
    <header className="story-top">
      <div className="journey-header">
        <div className="campaign-meta"><div className="story-brand"><StoryLogo className="story-mobile-logo" src="/brand/slc-experience-logo.svg" alt="SLC Experience" width={666} height={207}/><span>SLC Unwrapped</span></div>{step.kind!=="landing"&&<Button variant="text" onClick={restart}>Start over</Button>}</div>
        <div className="progress-copy"><span>{progress}% unwrapped</span></div>
        <div className="progress-track" role="progressbar" aria-label="Journey progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><span style={{width:`${progress}%`}}/><i key={Math.min(3,Math.floor(progress/25))} className={progress>=25?"milestone-shimmer":undefined} aria-hidden="true"/></div>
        <div className="story-segments" aria-hidden="true">{chapters.map(({label,start},i)=>{
          const end=chapters[i+1]?.start??(recapIndex===-1?steps.length-1:recapIndex);
          const fill=Math.max(0,Math.min(100,(index-start)*100/Math.max(1,end-start)));
          return <div key={label} data-current={i===currentChapter}><div><i style={{width:`${fill}%`}}/></div><span>{label}</span></div>;
        })}</div>
      </div>
    </header>
    {step.kind!=="complete"&&<div key={chapters[currentChapter]?.light} className="story-stage">
      <StoryLogo className="story-stage-logo" src="/brand/slc-experience-logo.svg" alt="SLC Experience" width={666} height={207}/>
      <div className="story-stage-year" aria-hidden="true">2026</div>
      <p className="story-stage-caption">{chapters[currentChapter]?.label}</p>
    </div>}
    <div className="story-column">
      <div className="story-content" onTouchStart={(e)=>{const p=e.touches[0];touch.current=e.touches.length===1?{x:p.clientX,y:p.clientY}:null;}} onTouchCancel={()=>{touch.current=null;}} onTouchEnd={(e)=>{const start=touch.current;touch.current=null;const end=e.changedTouches[0];if(start&&end&&backEnabled&&end.clientX-start.x>85&&Math.abs(end.clientY-start.y)<45)go(-1);}}>
        {storageNote&&<p className="storage-note" role="status">{storageNote==="storage-unavailable"?"This browser cannot save progress, but you can still continue.":"We could not reuse the earlier saved journey, so this one starts fresh."}</p>}
        <section key={step.id} ref={panel} className="journey-panel" data-direction={direction} tabIndex={-1} aria-label="Current story step" onClick={(e)=>{const target=e.target as HTMLElement;if(auto&&target.matches('.choice-list input[type="radio"]'))scheduleAdvance();}}><StepContent step={step} config={config} state={state} update={update} advance={scheduleAdvance}/></section>
      </div>
      <JourneyNavigation step={step} state={state} config={config} index={index} go={go} auto={auto}/>
    </div>
  </main>;
}

function hasNavigation(step:JourneyStep){return !["landing","complete","slcian-intro","slcian-result","empty"].includes(step.kind);}
function usesAutoAdvance(step:JourneyStep,config:JourneyConfig){
  return ["onboarding-year","onboarding-month","onboarding-mode"].includes(step.id)||config.questions.some((q)=>q.id===step.questionId&&q.format==="single_choice");
}

function JourneyNavigation({step,state,config,index,go,auto}:{step:JourneyStep;state:JourneyState;config:JourneyConfig;index:number;go:(offset:number)=>void;auto:boolean}){
  if(!hasNavigation(step))return null;
  const allowed=canContinue(step,state,config);
  return <nav className="journey-nav" aria-label="Journey navigation"><Button variant="secondary" onClick={()=>go(-1)} disabled={index<=0}><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 5-7 7 7 7M5 12h14"/></svg>Back</Button>{auto?<span className="continue-hint">Tap an answer to continue</span>:<div className="continue-group"><div className="continue-action"><Button onClick={()=>go(1)} disabled={!allowed}>{step.kind==="intermission"?"Let’s go":"Continue"}</Button>{allowed&&<kbd className="story-keycap" aria-hidden="true">Enter</kbd>}</div>{!allowed&&<span className="continue-hint">Choose an answer to continue.</span>}</div>}</nav>;
}

function canContinue(step:JourneyStep,state:JourneyState,config:JourneyConfig):boolean{
  if(step.id==="onboarding-expressions")return state.profile.expressionIds.length>0;
  if(step.id==="onboarding-mode")return state.profile.participationMode!=="";
  if(step.kind==="programmes")return eventsForProfile(config.events,state.profile).every((event)=>Boolean(state.programmeAnswers[event.id]));
  if(step.kind==="questions"&&step.questionId){const answer=state.answers[step.questionId];return answer?.state==="answered"||answer?.state==="skipped";}
  return true;
}

function StepContent({step,config,state,update,advance}:{step:JourneyStep;config:JourneyConfig;state:JourneyState;update:(recipe:(current:JourneyState)=>JourneyState)=>void;advance:()=>void}){
  const slcian=state.slcian??{selectedIds:[],completed:false,skipped:false};
  if(step.kind==="landing")return <div className="opening-copy"><StoryLogo className="opening-logo" src="/brand/kingdom-logo.svg" alt="Kingdom" width={123} height={42}/><p className="chapter-kicker">Your Kingdom year</p><h1>You lived it.<br/> Now <Accent>unwrap it.</Accent></h1><p className="lede">The programmes, themes, praise and memories that made your SLC story this year.</p><Button className="start-button" onClick={()=>update((s)=>({...s,stepId:"onboarding-name"}))}>Unwrap my year</Button></div>;
  if(step.kind==="empty")return <><p className="chapter-kicker">Coming together</p><h2>Your journey is being prepared.</h2><p className="lede">The memories are still being reviewed. Please return soon.</p></>;
  if(step.kind==="intermission")return <Intermission id={step.id}/>;
  if(step.kind==="onboarding")return <Onboarding step={step} profile={state.profile} expressions={config.expressions} skipName={()=>{update((s)=>({...s,profile:{...s.profile,nickname:""}}));advance();}} onChange={(profile)=>update((s)=>{const answers={...s.answers};if(profile.participationMode==="none")answers["service-frequency"]={questionId:"service-frequency",state:"answered",selectedOptionId:"o5",firstAttemptOptionId:"o5"};else if(s.profile.participationMode==="none"&&answers["service-frequency"]?.selectedOptionId==="o5")delete answers["service-frequency"];return {...s,profile,answers}})}/>;
  if(step.kind==="programmes")return <Programmes config={config} state={state} update={update}/>;
  if(step.kind==="questions"){const question=questionsForProfile(config.questions,state.profile).find((item)=>item.id===step.questionId);return question?<QuestionScreen category={step.category!} question={question} state={state} update={update} advance={advance}/>:null;}
  if(step.kind==="reflection")return <Reflection state={state} update={update}/>;
  if(step.kind==="slcian-intro")return <div className="slcian-intro"><p className="chapter-kicker">One more thing</p><h2>Ready for the SLCian Challenge?</h2><p className="lede">Remember this from our seventh anniversary? Let’s see how many of these SLC memories you can tick off.</p><p className="question-support">Think about your whole SLC journey, not only 2026. This playful checklist is not a measure of faith.</p><div className="intro-actions"><Button onClick={()=>update((s)=>({...s,stepId:"slcian-services",slcian:{...s.slcian,skipped:false}}))}>Start the challenge</Button><Button variant="text" onClick={()=>update((s)=>({...s,stepId:"complete",slcian:{...s.slcian,skipped:true}}))}>Not now</Button></div></div>;
  if(step.kind==="slcian-group"&&step.group)return <SLCianGroup group={step.group} config={config} state={state} update={update}/>;
  if(step.kind==="slcian-result"){const result=slcianRating(slcian.selectedIds,config);return <div className="slcian-result"><Image className="challenge-logo" src="/brand/slc-logo.svg" alt="Supernatural Life Church" width={686} height={683}/><p className="chapter-kicker">Your SLCian rating</p><div className="challenge-count"><strong>{result.count}</strong><span>of 28 memories</span></div><h2>{result.label}</h2><p className="lede">One Kingdom. Many stories.</p><Button onClick={()=>update((s)=>({...s,stepId:"complete"}))}>Back to my recap</Button></div>}
  const recap=buildJourneyRecap(state);
  const personality=buildJourneyPersonality(state,config);
  const result=buildJourneyResult(state,config);
  return <ResultExperience recap={recap} personality={personality} result={result} state={state} update={update}/>;
}

type ResultData=ReturnType<typeof buildJourneyResult>;
type PersonalityData=ReturnType<typeof buildJourneyPersonality>;
type RecapData=ReturnType<typeof buildJourneyRecap>;

function ResultExperience({recap,personality,result,state,update}:{recap:RecapData;personality:PersonalityData;result:ResultData;state:JourneyState;update:(recipe:(current:JourneyState)=>JourneyState)=>void}){
  const [revealComplete,setRevealComplete]=useState(false);
  const reduceMotion=useReducedMotion();
  useEffect(()=>{if(revealComplete)requestAnimationFrame(()=>window.scrollTo({top:0,behavior:"instant"}));},[revealComplete]);
  const cards=[
    {id:"personality",eyebrow:"Your 2026 personality",value:personality.label,sentence:personality.copy,tone:"coral"},
    ...(result.score.rankable&&result.score.displayScore!==null?[{id:"score",eyebrow:"Your year score",value:String(result.score.displayScore),suffix:"out of 100",sentence:result.score.rank??"Your SLC year",tone:"blue"}]:[]),
    {id:"programmes",eyebrow:"The moments you remembered",value:String(recap.programmeMemories),suffix:"programme memories",sentence:"The moments that became part of your 2026 story.",tone:"yellow"},
    ...(recap.oneWord?[{id:"word",eyebrow:"Your word for 2026",value:recap.oneWord,sentence:"One word to carry the feeling of your year.",tone:"coral"}]:[]),
    ...(result.badges.length?[{id:"badges",eyebrow:"Badges from your year",value:result.badges[0].label,sentence:result.badges[0].description,tone:"blue"}]:[]),
  ];
  if(!revealComplete)return <ResultReveal cards={cards} reduceMotion={reduceMotion} onComplete={()=>setRevealComplete(true)}/>;
  return <div className="closing-copy story-recap">
    <div className="recap-bento">
      <section className="recap-tile recap-hero" aria-labelledby="recap-title">
        <StoryLogo className="result-logo" src="/brand/slc-experience-logo.svg" alt="SLC Experience" width={666} height={207}/>
        <div className="recap-hero-copy"><p className="chapter-kicker">Your 2026 personality</p><h2 id="recap-title">{personality.label}</h2><p className="personality-copy">{personality.copy}</p>
        {personality.secondaryLabel&&<p className="secondary-personality">With a little {personality.secondaryLabel} energy too.</p>}
        </div>{result.score.rankable&&result.score.displayScore!==null?<div className="hero-score" aria-label={`Your year score is ${result.score.displayScore} out of 100`}><CountUp value={result.score.displayScore} reduceMotion={reduceMotion}/><span>out of 100</span><b>{result.score.rank}</b><small>For fun, based on your eligible 2026 responses.</small></div>:<p className="context-note">{result.unrankedMessage}</p>}
      </section>
      <RecapStat name="recap-programmes" value={recap.programmeMemories}>programme memories recorded</RecapStat>
      <RecapStat name="recap-answered" value={recap.questionsAnswered}>memories and questions answered</RecapStat>
      {recap.oneWord&&<RecapStat name="recap-word" value={recap.oneWord}>your word for 2026</RecapStat>}
      {result.score.categories.length>0&&<details className="score-breakdown"><summary><span aria-hidden="true">›</span>See category breakdown</summary><div>{result.score.categories.map((category)=><p key={category.category}><span>{labels[category.category]}</span><strong>{Math.round(category.ratio*100)}%</strong></p>)}</div></details>}
      {result.badges.length>0&&<section className="badge-section" aria-labelledby="badge-title"><p id="badge-title" className="step-label">Badges from your year</p><div className="badge-grid">{result.badges.slice(0,3).map((badge)=><article key={badge.id}><span aria-hidden="true">✦</span><div><strong>{badge.label}</strong><p>{badge.description}</p></div></article>)}</div></section>}
    </div>
    <ShareRecap nickname={state.profile.nickname} personality={personality.label} memories={recap.programmeMemories} score={result.score.rankable?result.score.displayScore:null} rank={result.score.rank} bonusLabel="See my SLCian rating" onBonus={()=>update((s)=>({...s,stepId:"slcian-intro"}))}/>
    <p className="privacy-note">Your answers stay on this device. Private reflection text is never shared by default.</p>
  </div>;
}

function ResultReveal({cards,reduceMotion,onComplete}:{cards:Array<{id:string;eyebrow:string;value:string;suffix?:string;sentence:string;tone:string}>;reduceMotion:boolean;onComplete:()=>void}){
  const [index,setIndex]=useState(0);
  const card=cards[index];
  const advance=()=>index>=cards.length-1?onComplete():setIndex((value)=>value+1);
  useEffect(()=>{if(reduceMotion||index>=cards.length-1)return;const timer=window.setTimeout(()=>setIndex((value)=>value+1),3200);return()=>window.clearTimeout(timer);},[index,reduceMotion,cards.length]);
  return <section className="result-reveal" data-tone={card.tone} tabIndex={0} aria-label={`${card.eyebrow}. ${card.value}`} onClick={advance} onKeyDown={(event)=>{if(["ArrowRight"," ","Enter"].includes(event.key)){event.preventDefault();advance();}else if(event.key==="ArrowLeft"&&index>0){event.preventDefault();setIndex((value)=>value-1);}}}>
    <div className="reveal-progress" aria-label={`Story ${index+1} of ${cards.length}`}>{cards.map((item,i)=><i key={item.id} data-active={i<=index}/>)}</div>
    <button className="reveal-skip" type="button" onClick={(event)=>{event.stopPropagation();onComplete();}}>Skip</button>
    <div className="reveal-card" key={card.id}><p>{card.eyebrow}</p>{card.id==="score"?<CountUp value={Number(card.value)} reduceMotion={reduceMotion}/>:<strong>{card.value}</strong>}{card.suffix&&<span>{card.suffix}</span>}<small>{card.sentence}</small></div>
    <p className="reveal-hint">Tap or press an arrow to continue</p>
  </section>;
}

function CountUp({value,reduceMotion}:{value:number;reduceMotion:boolean}){
  const [display,setDisplay]=useState(0);
  useEffect(()=>{if(reduceMotion)return;const start=performance.now();let frame=0;const tick=(now:number)=>{const progress=Math.min(1,(now-start)/900);setDisplay(Math.round(value*(1-Math.pow(1-progress,3))));if(progress<1)frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);},[value,reduceMotion]);
  return <strong>{reduceMotion?value:display}</strong>;
}

function useReducedMotion(){
  const [reduced,setReduced]=useState(false);
  useEffect(()=>{const media=window.matchMedia("(prefers-reduced-motion: reduce)");const sync=()=>setReduced(media.matches);sync();media.addEventListener("change",sync);return()=>media.removeEventListener("change",sync);},[]);
  return reduced;
}

function RecapStat({name,value,children}:{name:string;value:string|number;children:ReactNode}){
  return <div className={`recap-tile recap-stat ${name}`}><strong>{value}</strong><span>{children}</span></div>;
}

function ShareRecap({nickname,personality,memories,score,rank,bonusLabel,onBonus}:{nickname:string;personality:string;memories:number;score:number|null;rank:string|null;bonusLabel:string;onBonus:()=>void}){
  const [status,setStatus]=useState<"idle"|"copied"|"manual"|"downloading"|"downloaded"|"error">("idle");
  const [includeName,setIncludeName]=useState(Boolean(nickname.trim()));
  const [includeScore,setIncludeScore]=useState(score!==null);
  const card={nickname,personality,memories,score,rank,includeName,includeScore};
  const text=shareCardText(card);
  async function copy(){
    try{await navigator.clipboard.writeText(text);setStatus("copied");}
    catch{setStatus("manual");}
  }
  async function download(){try{setStatus("downloading");await downloadShareCard(card);setStatus("downloaded");}catch{setStatus("error");}}
  return <section className="recap-tile recap-share" aria-labelledby="share-title">
    <div><p className="step-label">SLC Unwrapped 2026</p><h3 id="share-title">Share your recap</h3><p>Make a card from your year, or copy a text recap.</p></div>
    <fieldset className="share-options"><legend>Card details</legend>{nickname.trim()&&<label><input type="checkbox" checked={includeName} onChange={(event)=>setIncludeName(event.target.checked)}/><span>Include my nickname</span></label>}{score!==null&&<label><input type="checkbox" checked={includeScore} onChange={(event)=>setIncludeScore(event.target.checked)}/><span>Include my score</span></label>}</fieldset>
    <div className="share-actions"><Button onClick={download} disabled={status==="downloading"}>{status==="downloading"?"Preparing card…":"Download card"}</Button><Button className="desktop-copy" variant="secondary" onClick={copy}>Copy recap</Button></div>
    <div className="result-action-bar"><Button onClick={onBonus}>{bonusLabel}</Button><Button variant="secondary" onClick={copy}>Copy recap</Button></div>
    {status==="manual"&&<label className="reflection-field"><span>Select and copy your recap</span><textarea readOnly value={text} rows={3}/></label>}
    <p role="status" className={["copied","downloaded","error"].includes(status)?"share-status":"sr-only"}>{status==="copied"?"Recap copied.":status==="downloaded"?"Your 1080 × 1350 card was downloaded.":status==="error"?"We could not create the card. You can still copy your recap.":status==="manual"?"Automatic copying is unavailable.":""}</p>
  </section>;
}

function SLCianGroup({group,config,state,update}:{group:NonNullable<JourneyStep["group"]>;config:JourneyConfig;state:JourneyState;update:(recipe:(s:JourneyState)=>JourneyState)=>void}){const groups=["services","community","fun","growth","history"] as const;const items=config.slcian.items.filter((item)=>item.group===group);const index=groups.indexOf(group);const challenge=state.slcian??{selectedIds:[],completed:false,skipped:false};const selected=new Set(challenge.selectedIds);const toggle=(id:string,checked:boolean)=>update((s)=>{const current=s.slcian??{selectedIds:[],completed:false,skipped:false};return {...s,slcian:{...current,selectedIds:checked?[...new Set([...current.selectedIds,id])]:current.selectedIds.filter((item)=>item!==id)}}});const next=index===groups.length-1?"slcian-result":`slcian-${groups[index+1]}`;return <div className="slcian-group"><p className="chapter-kicker">SLCian Challenge · {index+1} of 5</p><h2>{group==="services"?"Services and prayer":group==="community"?"Community memories":group==="fun"?"Fun moments":group==="growth"?"Growth and service":"SLC history"}</h2><p className="question-support">Select all that apply since you first started participating at SLC. Private items are always optional.</p><p className="selection-count" aria-live="polite">{challenge.selectedIds.length} of 28 selected</p><div className="challenge-grid">{items.map((item)=><label className="challenge-choice" key={item.id}><input type="checkbox" checked={selected.has(item.id)} onChange={(e)=>toggle(item.id,e.target.checked)}/><span>{item.label}</span><i aria-hidden="true">✓</i></label>)}</div><div className="challenge-actions"><Button variant="text" onClick={()=>update((s)=>{const current=s.slcian??challenge;return {...s,slcian:{...current,selectedIds:current.selectedIds.filter((id)=>!items.some((item)=>item.id===id))}}})}>None of these</Button><Button onClick={()=>update((s)=>{const current=s.slcian??challenge;return {...s,stepId:next,slcian:{...current,completed:index===groups.length-1}}})}>{index===groups.length-1?"Finish challenge":"Next"}</Button></div></div>}

function StoryLogo({className,src,alt,width,height}:{className:string;src:string;alt:string;width:number;height:number}){
  const [unavailable,setUnavailable]=useState(false);
  return unavailable
    ? <span className={`${className} story-logo-fallback`}>{alt}</span>
    : <Image className={className} src={src} alt={alt} width={width} height={height} loading="eager" onError={()=>setUnavailable(true)}/>;
}

function Accent({children}:{children:ReactNode}){return <em className="story-accent">{children}</em>;}

function StoryTitle({eyebrow,children,helper}:{eyebrow?:string;children:ReactNode;helper?:string}){
  return <div className="story-title">{eyebrow&&<p className="step-label">{eyebrow}</p>}<h2 id="step-title">{children}</h2>{helper&&<p className="question-support">{helper}</p>}</div>;
}

function ChoiceCard({name,type="radio",checked,quiet=false,onChange,children}:{name?:string;type?:"radio"|"checkbox";checked:boolean;quiet?:boolean;onChange:(checked:boolean)=>void;children:ReactNode}){
  return <label className={`choice-row${quiet?" wide quiet-choice":""}`}><input type={type} name={name} checked={checked} onChange={(e)=>onChange(e.target.checked)}/><kbd className="story-keycap option-key" aria-hidden="true"/><span>{children}</span><i aria-hidden="true">✓</i></label>;
}

function Intermission({id}:{id:string}){
  const content=id==="intermission-memory"?["Where it all began","Every story has","a beginning","A few memories from the journey that brought us here.","01"]:id==="intermission-beyond"?["Life together","Beyond","Sunday","A year of showing up, growing and sharing life together.","02"]:["Moments that stayed","You had to","be there","In person or online, every remembered moment belongs to your story.","03"];
  return <div className="intermission"><StoryTitle eyebrow={content[0]} helper={content[3]}>{content[1]} <Accent>{content[2]}</Accent></StoryTitle><div className="chapter-mark" aria-hidden="true">{content[4]}</div></div>;
}

function Onboarding({step,profile,expressions,onChange,skipName}:{step:JourneyStep;profile:JourneyProfile;expressions:JourneyConfig["expressions"];onChange:(profile:JourneyProfile)=>void;skipName:()=>void}){
  const patch=(value:Partial<JourneyProfile>)=>onChange({...profile,...value});
  if(step.id==="onboarding-name")return <><StoryTitle eyebrow="First things first" helper="Optional. A nickname works beautifully.">What should we <Accent>call you?</Accent></StoryTitle><label className="solo-field nickname-field"><span>Your nickname</span><input autoFocus value={profile.nickname} maxLength={30} aria-describedby={profile.nickname?"nickname-limit":undefined} autoComplete="nickname" onChange={(e)=>patch({nickname:e.target.value})}/></label><div className="nickname-meta"><p className="story-accent" aria-live="polite">{profile.nickname.trim()&&`Hello, ${profile.nickname.trim()}.`}</p>{profile.nickname&&<small id="nickname-limit">{profile.nickname.length}/30</small>}</div><Button variant="text" className="skip" onClick={skipName}>Skip for now</Button></>;
  if(step.id==="onboarding-expressions")return <><StoryTitle eyebrow="Your SLC map" helper="Choose every expression that was part of your year.">Where did you <Accent>experience SLC?</Accent></StoryTitle><div className="choice-list" role="group" aria-labelledby="step-title">{expressions.map((item)=><ChoiceCard type="checkbox" key={item.id} checked={profile.expressionIds.includes(item.id)} onChange={(checked)=>patch({expressionIds:checked?[...profile.expressionIds,item.id]:profile.expressionIds.filter((id)=>id!==item.id)})}>{item.label}</ChoiceCard>)}</div></>;
  if(step.id==="onboarding-year")return <><StoryTitle eyebrow="Your beginning" helper="Choose the year you first joined or started participating.">When did your <Accent>SLC story</Accent> begin?</StoryTitle><div className="choice-list year-grid" role="radiogroup" aria-labelledby="step-title">{[2019,2020,2021,2022,2023,2024,2025,2026].map((year)=><ChoiceCard name="join-year" key={year} checked={profile.joinedYear===year} onChange={()=>patch({joinedYear:year,joinedMonth:year===2026?profile.joinedMonth:null})}>{year}</ChoiceCard>)}<ChoiceCard name="join-year" quiet checked={profile.joinedYear==="guest"} onChange={()=>patch({joinedYear:"guest",joinedMonth:null})}>Guest or visitor</ChoiceCard><ChoiceCard name="join-year" quiet checked={profile.joinedYear==="unknown"} onChange={()=>patch({joinedYear:"unknown",joinedMonth:null})}>I’m not sure / prefer not to say</ChoiceCard></div></>;
  if(step.id==="onboarding-month")return <><StoryTitle eyebrow="A little more context" helper="Optional. This helps us avoid asking about moments before you arrived.">About which <Accent>month</Accent> did you join?</StoryTitle><div className="choice-list month-grid" role="radiogroup" aria-labelledby="step-title">{months.map((month,index)=><ChoiceCard name="join-month" key={month} checked={profile.joinedMonth===index+1} onChange={()=>patch({joinedMonth:index+1})}>{month}</ChoiceCard>)}<ChoiceCard name="join-month" quiet checked={profile.joinedMonth===null} onChange={()=>patch({joinedMonth:null})}>Not sure</ChoiceCard></div></>;
  return <><StoryTitle helper="Choose the option that best describes your experience. Online and in-person attendance count equally.">How did you usually attend <Accent>SLC Sunday services</Accent> in 2026?</StoryTitle><div className="choice-list" role="radiogroup" aria-labelledby="step-title">{([["physical","Mostly in person"],["online","Mostly online"],["both","A fairly even mix of in-person and online services"],["none","I did not attend Sunday services this year"]] as const).map(([id,label])=><ChoiceCard name="mode" key={id} checked={profile.participationMode===id} onChange={()=>patch({participationMode:id})}>{label}</ChoiceCard>)}</div><p className="reaction story-accent" role="status">{modeReactions[profile.participationMode]}</p></>;
}

function Programmes({config,state,update}:{config:JourneyConfig;state:JourneyState;update:(recipe:(s:JourneyState)=>JourneyState)=>void}){const events=eventsForProfile(config.events,state.profile);return <><StoryTitle eyebrow="Your programme memories" helper="Choose one response for each confirmed programme. Live online, watch-centre and in-person participation belong equally in the story.">How did these moments become part of <Accent>your year?</Accent></StoryTitle><div className="programme-list">{events.map((event,index)=><fieldset className={`programme-card artwork-${index%4}`} key={event.id}><legend><span className="programme-art">{event.artworkUrl?<Image src={event.artworkUrl} alt={event.artworkAlt??""} width={400} height={300}/>:<b aria-hidden="true">{String(index+1).padStart(2,"0")}</b>}</span><span><strong>{event.label}</strong>{event.month&&<small>{months[event.month-1]}</small>}</span></legend><div className="attendance-grid">{programmeOptions.map((option)=><label className="attendance-choice" key={option.id}><input type="radio" name={`programme-${event.id}`} value={option.id} checked={state.programmeAnswers[event.id]===option.id} onChange={()=>update((s)=>({...s,programmeAnswers:{...s.programmeAnswers,[event.id]:option.id}}))}/><span>{option.label}</span></label>)}</div></fieldset>)}</div></>}

function QuestionScreen({category,question,state,update,advance}:{category:Question["category"];question:Question;state:JourneyState;update:(recipe:(s:JourneyState)=>JourneyState)=>void;advance:()=>void}){
  function answer(value:string){const current=state.answers[question.id];const next:Answer=question.format==="fill_in"?{questionId:question.id,state:"answered",text:value,firstAttemptText:current?.firstAttemptText??value}:{questionId:question.id,state:"answered",selectedOptionId:value,firstAttemptOptionId:current?.firstAttemptOptionId??value};update((s)=>({...s,answers:{...s.answers,[question.id]:next}}));}
  const match=question.prompt?.match(/^([\s\S]*?\s)(\S+(?:\s+\S+){0,1})$/);
  return <><StoryTitle eyebrow={labels[category]} helper={question.helper}>{match?<>{match[1]}<Accent>{match[2]}</Accent></>:question.prompt}</StoryTitle>{question.format==="fill_in"?<label className="solo-field"><span>Your answer</span><input autoFocus value={state.answers[question.id]?.text??""} placeholder="Type the missing words" onChange={(e)=>answer(e.target.value)}/></label>:<div className="choice-list" role="radiogroup" aria-labelledby="step-title">{question.options.map((option)=><ChoiceCard key={option.id} name={question.id} checked={state.answers[question.id]?.selectedOptionId===option.id} onChange={()=>answer(option.id)}>{option.label}{option.description&&<small>{option.description}</small>}</ChoiceCard>)}</div>}<Button variant="text" className="skip" aria-pressed={state.answers[question.id]?.state==="skipped"} onClick={()=>{update((s)=>({...s,answers:{...s.answers,[question.id]:{questionId:question.id,state:"skipped"}}}));if(question.format==="single_choice")advance();}}>Prefer not to answer</Button></>;
}

function Reflection({state,update}:{state:JourneyState;update:(recipe:(s:JourneyState)=>JourneyState)=>void}){return <><p className="step-label">One last pause</p><h2>What word holds your 2026?</h2><p className="question-support">Optional. Keep it short, honest and yours.</p><label className="solo-field"><span className="sr-only">Your year in one word</span><input autoFocus maxLength={24} value={state.reflection.oneWord} placeholder="One word" onChange={(e)=>update((s)=>({...s,reflection:{...s.reflection,oneWord:e.target.value}}))}/><small>{state.reflection.oneWord.length}/24</small></label><label className="reflection-field"><span>What are you most grateful to God for? <small>Private and optional</small></span><textarea maxLength={500} rows={4} value={state.reflection.gratitude} onChange={(e)=>update((s)=>({...s,reflection:{...s.reflection,gratitude:e.target.value}}))}/></label></>}
