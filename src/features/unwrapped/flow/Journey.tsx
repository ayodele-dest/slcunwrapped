"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import type { Answer, Question } from "../domain";
import { ArcFan } from "./ArcFan";
import { activities, favourites } from "./highlights";
import { ResultExperience } from "./Results";
import { buildJourneyPersonality, buildJourneyRecap, buildJourneyResult, buildJourneySteps, clearSession, createJourneyState, loadSession, lockFirstAttempt, questionsForProfile, reconcileStep, saveSession, sessionKeyFor, slcianRating, themeArcs } from ".";
import type { JourneyConfig, JourneyProfile, JourneyState, JourneyStep } from ".";

const months=["January","February","March","April","May","June","July","August","September","October","November","December"];
const modeReactions: Partial<Record<JourneyProfile["participationMode"], string>> = {both:"Best of both worlds."};
const advanceDelay = 350;
const openFan = Array.from({length:9},()=>true);

/** Screen colour. Neighbouring questions change colour because the bank interleaves categories. */
function surfaceFor(step:JourneyStep):string{
  if(step.kind==="questions")return ({themes:"lilac",identity:"yellow",trivia:"sky",regular:"yellow",community:"sky",programmes:"lilac"} as const)[step.category??"themes"];
  if(step.kind==="onboarding")return "lilac";
  if(step.kind==="slcian-group")return "yellow";
  if(step.kind==="highlights")return step.id==="year-favourite"?"lilac":"yellow";
  return "night";
}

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
      const settled=offset>0&&step.questionId?lockFirstAttempt(current,step.questionId):current;
      return {...settled,stepId:target.id,completed:target.kind==="complete"||current.completed};
    });
  }
  function scheduleAdvance(){cancelAdvance();pending.current=setTimeout(()=>go(1),advanceDelay);}
  function restart(){cancelAdvance();if(!window.confirm("Start again and remove saved progress on this device?"))return;clearSession(window.localStorage,storageKey);setState(createJourneyState(config.contentVersion));setStorageNote(null);}
  if(!ready)return <main className="loading-screen"><p role="status">Bringing your year back into view…</p></main>;
  const recapIndex=steps.findIndex((item)=>item.kind==="complete");
  const progress=Math.min(100,Math.round(index*100/Math.max(1,recapIndex===-1?steps.length-1:recapIndex)));
  const auto=usesAutoAdvance(step,config);
  const backEnabled=index>0&&step.kind!=="complete";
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
    }else if(canContinue(step,state)){event.preventDefault();go(1);}
  }
  const surface=surfaceFor(step);
  const arcs=themeArcs(state,config);
  const answeredArcs=arcs.length?arcs.map((arc)=>arc.answered):openFan.map(()=>false);
  const stageArcs=surface==="night"?openFan:answeredArcs;
  return <main className="journey" data-surface={surface} data-kind={step.kind} onKeyDown={handleKeys}>
    {step.kind!=="complete"&&<aside className="journey-stage" aria-hidden="true"><ArcFan lit={stageArcs}/><span>2026</span></aside>}
    <div className="journey-column">
      {step.kind!=="complete"&&<ArcFan className="corner-fan" lit={stageArcs} flat={surface!=="night"}/>}
      {step.kind!=="landing"&&step.kind!=="complete"&&<header className="journey-header">
        <div className="progress-track" role="progressbar" aria-label="Journey progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><span style={{width:`${progress}%`}}/></div>
        <div className="journey-meta"><span>{progress}% unwrapped</span><Button variant="text" onClick={restart}>Start over</Button></div>
      </header>}
      <div className="journey-content" onTouchStart={(e)=>{const p=e.touches[0];touch.current=e.touches.length===1?{x:p.clientX,y:p.clientY}:null;}} onTouchCancel={()=>{touch.current=null;}} onTouchEnd={(e)=>{const start=touch.current;touch.current=null;const end=e.changedTouches[0];if(start&&end&&backEnabled&&end.clientX-start.x>85&&Math.abs(end.clientY-start.y)<45)go(-1);}}>
        {storageNote&&<p className="storage-note" role="status">{storageNote==="storage-unavailable"?"This browser cannot save progress, but you can still continue.":"We could not reuse the earlier saved journey, so this one starts fresh."}</p>}
        <section key={step.id} ref={panel} className="journey-panel" data-direction={direction} tabIndex={-1} aria-label="Current story step" onClick={(e)=>{const target=e.target as HTMLElement;if(auto&&target.matches('.choice-list input[type="radio"]'))scheduleAdvance();}}><StepContent step={step} config={config} state={state} update={update} advance={scheduleAdvance} restart={restart}/></section>
      </div>
      <JourneyNavigation step={step} state={state} index={index} go={go} auto={auto} update={update} advance={scheduleAdvance}/>
    </div>
  </main>;
}

type UpdateState=(recipe:(current:JourneyState)=>JourneyState)=>void;

function hasNavigation(step:JourneyStep){return !["landing","complete","slcian-intro","slcian-group","empty"].includes(step.kind);}
function usesAutoAdvance(step:JourneyStep,config:JourneyConfig){
  return ["onboarding-year","onboarding-month","onboarding-mode","year-favourite"].includes(step.id)||config.questions.some((q)=>q.id===step.questionId&&q.format==="single_choice");
}

function JourneyNavigation({step,state,index,go,auto,update,advance}:{step:JourneyStep;state:JourneyState;index:number;go:(offset:number)=>void;auto:boolean;update:UpdateState;advance:()=>void}){
  if(!hasNavigation(step))return null;
  const allowed=canContinue(step,state);
  const questionId=step.kind==="questions"?step.questionId:undefined;
  const skip=questionId?()=>{update((s)=>({...s,answers:{...s.answers,[questionId]:{questionId,state:"skipped"}}}));advance();}:null;
  return <nav className="journey-nav" aria-label="Journey navigation">
    <Button variant="text" onClick={()=>go(-1)} disabled={index<=0}>Back</Button>
    {skip&&<Button variant="text" aria-pressed={state.answers[questionId!]?.state==="skipped"} onClick={skip}>Prefer not to answer</Button>}
    {!auto&&<Button className={skip?"nav-full":""} onClick={()=>go(1)} disabled={!allowed} aria-describedby={allowed?undefined:"continue-hint"}>{step.kind==="intermission"?"Let’s go":"Continue"}</Button>}
    {!auto&&!allowed&&<p id="continue-hint" className="continue-hint">{questionId?"Type an answer to continue.":"Choose at least one to continue."}</p>}
  </nav>;
}

function canContinue(step:JourneyStep,state:JourneyState):boolean{
  if(step.id==="onboarding-expressions")return state.profile.expressionIds.length>0;
  if(step.id==="onboarding-mode")return state.profile.participationMode!=="";
  if(step.kind==="questions"&&step.questionId){const answer=state.answers[step.questionId];return answer?.state==="answered"||answer?.state==="skipped";}
  return true;
}

function StepContent({step,config,state,update,advance,restart}:{step:JourneyStep;config:JourneyConfig;state:JourneyState;update:UpdateState;advance:()=>void;restart:()=>void}){
  const slcian=state.slcian??{selectedIds:[],completed:false,skipped:false};
  if(step.kind==="landing")return <div className="opening-copy"><StoryLogo className="opening-logo" src="/brand/kingdom-logo.svg" alt="Kingdom" width={123} height={42}/><h1>You lived it. Now unwrap it.</h1><p className="lede">The programmes, themes, praise and memories that made your SLC story this year.</p><Button wide onClick={()=>update((s)=>({...s,stepId:"onboarding-name"}))}>Unwrap my year</Button></div>;
  if(step.kind==="empty")return <><h2>Your journey is being prepared.</h2><p className="lede">The memories are still being reviewed. Please return soon.</p></>;
  if(step.kind==="intermission")return <Intermission id={step.id}/>;
  if(step.kind==="onboarding")return <Onboarding step={step} profile={state.profile} expressions={config.expressions} skipName={()=>{update((s)=>({...s,profile:{...s.profile,nickname:""}}));advance();}} onChange={(profile)=>update((s)=>{const answers={...s.answers};if(profile.participationMode==="none")answers["service-frequency"]={questionId:"service-frequency",state:"answered",selectedOptionId:"o5",firstAttemptOptionId:"o5"};else if(s.profile.participationMode==="none"&&answers["service-frequency"]?.selectedOptionId==="o5")delete answers["service-frequency"];return {...s,profile,answers}})}/>;
  if(step.kind==="questions"){const question=questionsForProfile(config.questions,state.profile).find((item)=>item.id===step.questionId);return question?<QuestionScreen question={question} state={state} update={update}/>:null;}
  if(step.kind==="highlights")return <Highlights step={step} state={state} update={update}/>;
  if(step.kind==="reflection")return <Reflection state={state} update={update}/>;
  if(step.kind==="slcian-intro")return <div className="slcian-intro"><h2>Ready for the SLCian Challenge?</h2><p className="lede">Remember this from our seventh anniversary? Tick off your SLC memories to get your SLCian rating.</p><p className="question-support">Think about your whole SLC journey, not only 2026. This playful checklist is not a measure of faith.</p><div className="intro-actions"><Button onClick={()=>update((s)=>({...s,stepId:"slcian-services",slcian:{...s.slcian,skipped:false}}))}>Start the challenge</Button><Button variant="text" onClick={()=>update((s)=>({...s,stepId:"complete",completed:true,slcian:{...s.slcian,skipped:true}}))}>{slcian.completed?"Back to my results":"Skip to my results"}</Button></div></div>;
  if(step.kind==="slcian-group"&&step.group)return <SLCianGroup group={step.group} config={config} state={state} update={update}/>;
  const recap=buildJourneyRecap(state);
  const personality=buildJourneyPersonality(state,config);
  const result=buildJourneyResult(state,config);
  const completedSLCian=slcian.completed?slcianRating(slcian.selectedIds,config):null;
  return <ResultExperience recap={recap} personality={personality} result={result} slcianResult={completedSLCian} arcs={themeArcs(state,config)} state={state} update={update} restart={restart}/>;
}

function SLCianGroup({group,config,state,update}:{group:NonNullable<JourneyStep["group"]>;config:JourneyConfig;state:JourneyState;update:(recipe:(s:JourneyState)=>JourneyState)=>void}){const groups=["services","community","fun","growth","history"] as const;const items=config.slcian.items.filter((item)=>item.group===group);const index=groups.indexOf(group);const challenge=state.slcian??{selectedIds:[],completed:false,skipped:false};const selected=new Set(challenge.selectedIds);const toggle=(id:string,checked:boolean)=>update((s)=>{const current=s.slcian??{selectedIds:[],completed:false,skipped:false};return {...s,slcian:{...current,selectedIds:checked?[...new Set([...current.selectedIds,id])]:current.selectedIds.filter((item)=>item!==id)}}});const last=index===groups.length-1;const next=last?"complete":`slcian-${groups[index+1]}`;return <div className="slcian-group"><p className="step-label">SLCian Challenge, part {index+1} of 5</p><h2>{group==="services"?"Services and prayer":group==="community"?"Community memories":group==="fun"?"Fun moments":group==="growth"?"Growth and service":"SLC history"}</h2><p className="question-support">Select all that apply since you first started participating at SLC. Private items are always optional.</p><p className="selection-count" aria-live="polite">{challenge.selectedIds.length} of 28 selected</p><div className="challenge-grid">{items.map((item)=><label className="challenge-choice" key={item.id}><input type="checkbox" checked={selected.has(item.id)} onChange={(e)=>toggle(item.id,e.target.checked)}/><span>{item.label}</span><i aria-hidden="true">✓</i></label>)}</div>{items.some((item)=>selected.has(item.id))&&<Button variant="text" className="skip" onClick={()=>update((s)=>{const current=s.slcian??challenge;return {...s,slcian:{...current,selectedIds:current.selectedIds.filter((id)=>!items.some((item)=>item.id===id))}}})}>Clear this list</Button>}<nav className="journey-nav" aria-label="Challenge navigation"><Button variant="text" onClick={()=>update((s)=>({...s,stepId:index===0?"slcian-intro":`slcian-${groups[index-1]}`}))}>Back</Button><Button onClick={()=>update((s)=>{const current=s.slcian??challenge;return {...s,stepId:next,slcian:{...current,completed:current.completed||last},completed:s.completed||last}})}>{last?"See my results":"Next"}</Button></nav></div>}

function StoryLogo({className,src,alt,width,height}:{className:string;src:string;alt:string;width:number;height:number}){
  const [unavailable,setUnavailable]=useState(false);
  return unavailable
    ? <span className={`${className} story-logo-fallback`}>{alt}</span>
    : <Image className={className} src={src} alt={alt} width={width} height={height} loading="eager" onError={()=>setUnavailable(true)}/>;
}

function StoryTitle({children,helper,long=false}:{children:ReactNode;helper?:string;long?:boolean}){
  return <div className="story-title"><h2 id="step-title" data-long={long||undefined}>{children}</h2>{helper&&<p className="question-support">{helper}</p>}</div>;
}

function ChoiceCard({name,type="radio",checked,quiet=false,onChange,children}:{name?:string;type?:"radio"|"checkbox";checked:boolean;quiet?:boolean;onChange:(checked:boolean)=>void;children:ReactNode}){
  return <label className={`choice-row${quiet?" wide quiet-choice":""}`}><input type={type} name={name} checked={checked} onChange={(e)=>onChange(e.target.checked)}/><span>{children}</span><i aria-hidden="true">✓</i></label>;
}

function Highlights({step,state,update}:{step:JourneyStep;state:JourneyState;update:UpdateState}){
  const {favourite,activityIds}=state.highlights;
  const patch=(value:Partial<JourneyState["highlights"]>)=>update((s)=>({...s,highlights:{...s.highlights,...value}}));
  if(step.id==="year-favourite")return <><StoryTitle helper="This shapes your personality. It never affects your score.">What did you enjoy most about SLC this year?</StoryTitle><div className="choice-list" role="radiogroup" aria-labelledby="step-title">{favourites.map((item)=><ChoiceCard name="favourite" key={item.id} checked={favourite===item.id} onChange={()=>patch({favourite:item.id})}>{item.label}</ChoiceCard>)}<ChoiceCard name="favourite" quiet checked={favourite==="none"} onChange={()=>patch({favourite:"none"})}>Not sure / prefer not to say</ChoiceCard></div></>;
  return <><StoryTitle helper="Optional. Tick any that apply. Some unlock a badge, and none affect your score.">Which of these were part of your 2026?</StoryTitle><div className="choice-list" role="group" aria-labelledby="step-title">{activities.map((item)=><ChoiceCard type="checkbox" key={item.id} checked={activityIds.includes(item.id)} onChange={(checked)=>patch({activityIds:checked?[...activityIds,item.id]:activityIds.filter((id)=>id!==item.id)})}>{item.label}</ChoiceCard>)}</div></>;
}

function Intermission({id}:{id:string}){
  const [title,helper]=id==="intermission-memory"?["Every story has a beginning","A few memories from the journey that brought us here."]:id==="intermission-beyond"?["Beyond Sunday","A year of showing up, growing and sharing life together."]:["You had to be there","In person or online, every remembered moment belongs to your story."];
  return <StoryTitle helper={helper}>{title}</StoryTitle>;
}

function Onboarding({step,profile,expressions,onChange,skipName}:{step:JourneyStep;profile:JourneyProfile;expressions:JourneyConfig["expressions"];onChange:(profile:JourneyProfile)=>void;skipName:()=>void}){
  const patch=(value:Partial<JourneyProfile>)=>onChange({...profile,...value});
  if(step.id==="onboarding-name")return <><StoryTitle helper="Optional. A nickname works beautifully.">What should we call you?</StoryTitle><label className="solo-field nickname-field"><span>Your nickname</span><input autoFocus value={profile.nickname} maxLength={30} aria-describedby={profile.nickname?"nickname-limit":undefined} autoComplete="nickname" onChange={(e)=>patch({nickname:e.target.value})}/></label><div className="nickname-meta"><p aria-live="polite">{profile.nickname.trim()&&`Hello, ${profile.nickname.trim()}.`}</p>{profile.nickname&&<small id="nickname-limit">{profile.nickname.length}/30</small>}</div><Button variant="text" className="skip" onClick={skipName}>Skip for now</Button></>;
  if(step.id==="onboarding-expressions")return <><StoryTitle helper="Choose every expression that was part of your year.">Where did you experience SLC?</StoryTitle><div className="choice-list" role="group" aria-labelledby="step-title">{expressions.map((item)=><ChoiceCard type="checkbox" key={item.id} checked={profile.expressionIds.includes(item.id)} onChange={(checked)=>patch({expressionIds:checked?[...profile.expressionIds,item.id]:profile.expressionIds.filter((id)=>id!==item.id)})}>{item.label}</ChoiceCard>)}</div></>;
  if(step.id==="onboarding-year")return <><StoryTitle helper="Choose the year you first joined or started participating.">When did your SLC story begin?</StoryTitle><div className="choice-list year-grid" role="radiogroup" aria-labelledby="step-title">{[2019,2020,2021,2022,2023,2024,2025,2026].map((year)=><ChoiceCard name="join-year" key={year} checked={profile.joinedYear===year} onChange={()=>patch({joinedYear:year,joinedMonth:year===2026?profile.joinedMonth:null})}>{year}</ChoiceCard>)}<ChoiceCard name="join-year" quiet checked={profile.joinedYear==="guest"} onChange={()=>patch({joinedYear:"guest",joinedMonth:null})}>Guest or visitor</ChoiceCard><ChoiceCard name="join-year" quiet checked={profile.joinedYear==="unknown"} onChange={()=>patch({joinedYear:"unknown",joinedMonth:null})}>I’m not sure / prefer not to say</ChoiceCard></div></>;
  if(step.id==="onboarding-month")return <><StoryTitle helper="Optional. This helps us avoid asking about moments before you arrived.">About which month did you join?</StoryTitle><div className="choice-list month-grid" role="radiogroup" aria-labelledby="step-title">{months.map((month,index)=><ChoiceCard name="join-month" key={month} checked={profile.joinedMonth===index+1} onChange={()=>patch({joinedMonth:index+1})}>{month}</ChoiceCard>)}<ChoiceCard name="join-month" quiet checked={profile.joinedMonth===null} onChange={()=>patch({joinedMonth:null})}>Not sure</ChoiceCard></div></>;
  return <><StoryTitle helper="Choose the option that best describes your experience. Online and in-person attendance count equally.">How did you usually attend SLC Sunday services in 2026?</StoryTitle><div className="choice-list" role="radiogroup" aria-labelledby="step-title">{([["physical","Mostly in person"],["online","Mostly online"],["both","A fairly even mix of in-person and online services"],["none","I did not attend Sunday services this year"]] as const).map(([id,label])=><ChoiceCard name="mode" key={id} checked={profile.participationMode===id} onChange={()=>patch({participationMode:id})}>{label}</ChoiceCard>)}</div><p className="reaction" role="status">{modeReactions[profile.participationMode]}</p></>;
}

function QuestionScreen({question,state,update}:{question:Question;state:JourneyState;update:UpdateState}){
  function answer(value:string){const current=state.answers[question.id];const next:Answer=question.format==="fill_in"?{questionId:question.id,state:value.trim()?"answered":"unanswered",text:value,...(current?.firstAttemptText!==undefined&&{firstAttemptText:current.firstAttemptText})}:{questionId:question.id,state:"answered",selectedOptionId:value,firstAttemptOptionId:current?.firstAttemptOptionId??value};update((s)=>({...s,answers:{...s.answers,[question.id]:next}}));}
  const prompt=(question.prompt??"").replace(/"([^"]*)"/g,"“$1”").replace(/'/g,"’");
  return <>
    <StoryTitle helper={question.helper} long={prompt.length>90}>{prompt}</StoryTitle>
    {question.format==="fill_in"
      ?<label className="solo-field"><span>The missing words</span><input autoFocus value={state.answers[question.id]?.text??""} autoComplete="off" onChange={(e)=>answer(e.target.value)}/></label>
      :<div className="choice-list" role="radiogroup" aria-labelledby="step-title">{question.options.map((option)=><ChoiceCard key={option.id} name={question.id} checked={state.answers[question.id]?.selectedOptionId===option.id} onChange={()=>answer(option.id)}>{option.label}{option.description&&<small>{option.description}</small>}</ChoiceCard>)}</div>}
  </>;
}

function Reflection({state,update}:{state:JourneyState;update:UpdateState}){
  return <>
    <StoryTitle helper="Optional. Keep it short, honest and yours.">What word holds your 2026?</StoryTitle>
    <label className="solo-field"><span>Your year in one word</span><input autoFocus maxLength={24} value={state.reflection.oneWord} aria-describedby="word-limit" onChange={(e)=>update((s)=>({...s,reflection:{...s.reflection,oneWord:e.target.value}}))}/><small id="word-limit">{state.reflection.oneWord.length} of 24 characters</small></label>
    <label className="solo-field"><span>What are you most grateful to God for?</span><textarea maxLength={500} rows={4} value={state.reflection.gratitude} aria-describedby="gratitude-note" onChange={(e)=>update((s)=>({...s,reflection:{...s.reflection,gratitude:e.target.value}}))}/><small id="gratitude-note">Private and optional. This stays on your device.</small></label>
  </>;
}
