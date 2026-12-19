"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { Answer, Question } from "../domain";
import { buildJourneyRecap, buildJourneySteps, clearSession, createJourneyState, eventsForProfile, loadSession, questionsForProfile, reconcileStep, saveSession, sessionKeyFor } from ".";
import type { JourneyConfig, JourneyProfile, JourneyState, JourneyStep } from ".";

const months=["January","February","March","April","May","June","July","August","September","October","November","December"];
const labels:Record<Question["category"],string>={programmes:"Programme memories",themes:"The themes",identity:"The SLC DNA Challenge",trivia:"Remember the moments",regular:"Beyond Sunday",community:"Life together"};
const programmeOptions=[{id:"physical",label:"I was there in person"},{id:"online",label:"I joined live online"},{id:"replay",label:"I watched a replay"},{id:"highlights",label:"I caught the highlights"},{id:"missed",label:"I missed this one"},{id:"skip",label:"Prefer not to answer"}];

export function Journey({config}:Readonly<{config:JourneyConfig}>) {
  const [state,setState]=useState<JourneyState>(()=>createJourneyState(config.contentVersion));
  const [ready,setReady]=useState(false);
  const [storageNote,setStorageNote]=useState<string|null>(null);
  const storageKey=sessionKeyFor(config.mode);
  const panel=useRef<HTMLElement>(null);
  useEffect(()=>{const loaded=loadSession(window.localStorage,config.contentVersion,storageKey);queueMicrotask(()=>{setState(reconcileStep(loaded.state,config));setStorageNote(loaded.reason??null);setReady(true)});},[config,storageKey]);
  useEffect(()=>{if(ready&&!saveSession(window.localStorage,{...state,updatedAt:new Date().toISOString()},storageKey))queueMicrotask(()=>setStorageNote("storage-unavailable"));},[ready,state,storageKey]);
  const steps=useMemo(()=>buildJourneySteps(config,state.profile),[config,state.profile]);
  const index=Math.max(0,steps.findIndex((item)=>item.id===state.stepId));
  const step=steps[index]??steps[0];
  useGSAP(()=>{if(!panel.current||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;gsap.fromTo(panel.current,{autoAlpha:0,y:24},{autoAlpha:1,y:0,duration:.32,ease:"power2.out",clearProps:"all"});},{scope:panel,dependencies:[state.stepId],revertOnUpdate:true});
  function update(recipe:(current:JourneyState)=>JourneyState){setState((current)=>reconcileStep(recipe(current),config));}
  function go(offset:number){const target=steps[Math.min(steps.length-1,Math.max(0,index+offset))];update((current)=>({...current,stepId:target.id,completed:target.kind==="complete"||current.completed}));window.scrollTo({top:0,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});}
  function restart(){if(!window.confirm("Start again and remove saved progress on this device?"))return;clearSession(window.localStorage,storageKey);setState(createJourneyState(config.contentVersion));setStorageNote(null);}
  if(!ready)return <main className="loading-screen"><p role="status">Bringing your year back into view…</p></main>;
  const progress=index/Math.max(1,steps.length-1);
  const tone=step.kind==="intermission"?"chapter":step.kind==="landing"?"opening":step.category??step.kind;
  return <main className="journey-shell" data-tone={tone}>
    <aside className="campaign-stage" aria-hidden="true"><div className="fold fold-one"/><div className="fold fold-two"/><p>One Kingdom</p><strong>20<br/>26</strong><span>Many stories</span></aside>
    <div className="story-column">
      <header className="journey-header">
        <div className="campaign-meta"><span>SLC Unwrapped</span><span>2026 preview</span></div>
        {step.kind!=="landing"&&<><div className="progress-copy"><span>{Math.round(progress*100)}% unwrapped</span><Button variant="text" onClick={restart}>Start again</Button></div><div className="progress-track" role="progressbar" aria-label="Journey progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress*100)}><span style={{width:`${progress*100}%`}}/></div></>}
      </header>
      {storageNote&&<p className="storage-note" role="status">{storageNote==="storage-unavailable"?"This browser cannot save progress, but you can still continue.":"We could not reuse the earlier saved journey, so this one starts fresh."}</p>}
      <section ref={panel} className="journey-panel" aria-live="polite"><StepContent step={step} config={config} state={state} update={update}/></section>
      <JourneyNavigation step={step} state={state} config={config} index={index} go={go}/>
    </div>
  </main>;
}

function JourneyNavigation({step,state,config,index,go}:{step:JourneyStep;state:JourneyState;config:JourneyConfig;index:number;go:(offset:number)=>void}){
  if(step.kind==="landing"||step.kind==="complete"||step.kind==="empty")return null;
  const allowed=canContinue(step,state,config);
  return <nav className="journey-nav" aria-label="Journey navigation"><Button variant="text" onClick={()=>go(-1)} disabled={index<=0}>Back</Button><div className="continue-group"><Button onClick={()=>go(1)} disabled={!allowed}>{step.kind==="intermission"?"Let’s go":"Continue"}</Button>{!allowed&&<span className="continue-hint">Choose an answer to continue.</span>}</div></nav>;
}

function canContinue(step:JourneyStep,state:JourneyState,config:JourneyConfig):boolean{
  if(step.id==="onboarding-expressions")return state.profile.expressionIds.length>0;
  if(step.id==="onboarding-mode")return state.profile.participationMode!=="";
  if(step.kind==="programmes")return eventsForProfile(config.events,state.profile).every((event)=>Boolean(state.programmeAnswers[event.id]));
  if(step.kind==="questions"&&step.questionId){const answer=state.answers[step.questionId];return answer?.state==="answered"||answer?.state==="skipped";}
  return true;
}

function StepContent({step,config,state,update}:{step:JourneyStep;config:JourneyConfig;state:JourneyState;update:(recipe:(current:JourneyState)=>JourneyState)=>void}){
  if(step.kind==="landing")return <div className="opening-copy"><p className="chapter-kicker">Your Kingdom year</p><h1>You lived it.<br/> Now unwrap it.</h1><p className="lede">The programmes, themes, praise and memories that made your SLC story this year.</p><p className="preview-note">Preview edition. Some church details are still being confirmed.</p><Button className="start-button" onClick={()=>update((s)=>({...s,stepId:"onboarding-name"}))}>Unwrap my year</Button></div>;
  if(step.kind==="empty")return <><p className="chapter-kicker">Coming together</p><h2>Your journey is being prepared.</h2><p className="lede">The memories are still being reviewed. Please return soon.</p></>;
  if(step.kind==="intermission")return <Intermission id={step.id}/>;
  if(step.kind==="onboarding")return <Onboarding step={step} profile={state.profile} expressions={config.expressions} onChange={(profile)=>update((s)=>({...s,profile}))}/>;
  if(step.kind==="programmes")return <Programmes config={config} state={state} update={update}/>;
  if(step.kind==="questions"){const question=questionsForProfile(config.questions,state.profile).find((item)=>item.id===step.questionId);return question?<QuestionScreen category={step.category!} question={question} state={state} update={update}/>:null;}
  if(step.kind==="reflection")return <Reflection state={state} update={update}/>;
  const recap=buildJourneyRecap(state);
  return <div className="closing-copy"><p className="chapter-kicker">Your 2026 recap</p><h2>{state.profile.nickname?`${state.profile.nickname}, this was your story.`:"This was your story."}</h2><div className="recap-number"><strong>{recap.programmeMemories}</strong><span>programme memories recorded</span></div><div className="recap-details"><p><strong>{recap.questionsAnswered}</strong><span>memories and questions answered</span></p>{recap.oneWord&&<p><strong>{recap.oneWord}</strong><span>your word for 2026</span></p>}</div>{!recap.rankingAvailable&&<p className="preview-note">Your joining period was left open, so we have not assumed a full year or shown a rank.</p>}<p className="lede">Your personalised personality, badges and share card are still being prepared.</p><p className="privacy-note">Your answers stay on this device. Private reflection text is never shared by default.</p></div>;
}

function Intermission({id}:{id:string}){const content=id==="intermission-moments"?["Chapter one","You had to be there","Physical or virtual, every remembered moment belongs to your story."]:id==="intermission-memory"?["Chapter two","It’s all coming back","Themes, names and the moments that stayed with you."]:["Chapter three","Beyond Sunday","The quiet rhythms and people that shaped the year."];return <div className="intermission"><p className="chapter-kicker">{content[0]}</p><h2>{content[1]}</h2><p>{content[2]}</p><div className="chapter-mark" aria-hidden="true">{id==="intermission-moments"?"01":id==="intermission-memory"?"02":"03"}</div></div>}

function Onboarding({step,profile,expressions,onChange}:{step:JourneyStep;profile:JourneyProfile;expressions:JourneyConfig["expressions"];onChange:(profile:JourneyProfile)=>void}){
  const patch=(value:Partial<JourneyProfile>)=>onChange({...profile,...value});
  if(step.id==="onboarding-name")return <><p className="step-label">First things first</p><h2>What should we call you?</h2><p className="question-support">Optional. A nickname works beautifully.</p><label className="solo-field"><span className="sr-only">Nickname</span><input autoFocus value={profile.nickname} maxLength={30} placeholder="Your nickname" aria-describedby="nickname-limit" autoComplete="nickname" onChange={(e)=>patch({nickname:e.target.value})}/><small id="nickname-limit">{profile.nickname.length}/30</small></label></>;
  if(step.id==="onboarding-expressions")return <><p className="step-label">Your SLC map</p><h2>Where did you experience SLC?</h2><p className="question-support">Choose every expression that was part of your year.</p><div className="choice-list two-column">{expressions.map((item)=><label className="choice-row" key={item.id}><input type="checkbox" checked={profile.expressionIds.includes(item.id)} onChange={(e)=>patch({expressionIds:e.target.checked?[...profile.expressionIds,item.id]:profile.expressionIds.filter((id)=>id!==item.id)})}/><span>{item.label}</span><i aria-hidden="true">✓</i></label>)}</div></>;
  if(step.id==="onboarding-year")return <><p className="step-label">Your beginning</p><h2>When did your SLC story begin?</h2><p className="question-support">Choose the year you first joined or started participating.</p><div className="choice-list year-grid">{[2019,2020,2021,2022,2023,2024,2025,2026].map((year)=><label className="choice-row" key={year}><input type="radio" name="join-year" checked={profile.joinedYear===year} onChange={()=>patch({joinedYear:year,joinedMonth:year===2026?profile.joinedMonth:null})}/><span>{year}</span><i aria-hidden="true">✓</i></label>)}<label className="choice-row wide"><input type="radio" name="join-year" checked={profile.joinedYear==="guest"} onChange={()=>patch({joinedYear:"guest",joinedMonth:null})}/><span>Guest or visitor</span><i aria-hidden="true">✓</i></label><label className="choice-row wide"><input type="radio" name="join-year" checked={profile.joinedYear==="unknown"} onChange={()=>patch({joinedYear:"unknown",joinedMonth:null})}/><span>I’m not sure / prefer not to say</span><i aria-hidden="true">✓</i></label></div></>;
  if(step.id==="onboarding-month")return <><p className="step-label">A little more context</p><h2>About which month did you join?</h2><p className="question-support">Optional. This helps us avoid asking about moments before you arrived.</p><div className="choice-list month-grid">{months.map((month,index)=><label className="choice-row" key={month}><input type="radio" name="join-month" checked={profile.joinedMonth===index+1} onChange={()=>patch({joinedMonth:index+1})}/><span>{month}</span><i aria-hidden="true">✓</i></label>)}<label className="choice-row wide"><input type="radio" name="join-month" checked={profile.joinedMonth===null} onChange={()=>patch({joinedMonth:null})}/><span>Not sure</span><i aria-hidden="true">✓</i></label></div></>;
  return <><p className="step-label">How you joined</p><h2>Where were you most Sundays?</h2><p className="question-support">Online and physical participation count equally.</p><div className="choice-list">{[["physical","Mostly in the room"],["online","Mostly online"],["both","A bit of both"],["visitor","I joined occasionally"]].map(([id,label])=><label className="choice-row" key={id}><input type="radio" name="mode" checked={profile.participationMode===id} onChange={()=>patch({participationMode:id as JourneyProfile["participationMode"]})}/><span>{label}</span><i aria-hidden="true">✓</i></label>)}</div></>;
}

function Programmes({config,state,update}:{config:JourneyConfig;state:JourneyState;update:(recipe:(s:JourneyState)=>JourneyState)=>void}){const events=eventsForProfile(config.events,state.profile);return <><p className="step-label">Programme memories</p><h2>Which moments did you experience?</h2><p className="question-support">Choose one response for each programme. Live online and physical attendance count equally.</p><div className="programme-list">{events.map((event)=><label className="programme-row" key={event.id}><span><strong>{event.label}</strong>{event.month&&<small>{months[event.month-1]}</small>}</span><select aria-label={`Your experience of ${event.label}`} value={state.programmeAnswers[event.id]??""} onChange={(e)=>update((s)=>({...s,programmeAnswers:{...s.programmeAnswers,[event.id]:e.target.value}}))}><option value="">Choose</option>{programmeOptions.map((option)=><option key={option.id} value={option.id}>{option.label}</option>)}</select></label>)}</div></>}

function QuestionScreen({category,question,state,update}:{category:Question["category"];question:Question;state:JourneyState;update:(recipe:(s:JourneyState)=>JourneyState)=>void}){function answer(value:string){const current=state.answers[question.id];const next:Answer=question.format==="fill_in"?{questionId:question.id,state:"answered",text:value,firstAttemptText:current?.firstAttemptText??value}:{questionId:question.id,state:"answered",selectedOptionId:value,firstAttemptOptionId:current?.firstAttemptOptionId??value};update((s)=>({...s,answers:{...s.answers,[question.id]:next}}));}return <><p className="step-label">{labels[category]}</p><h2>{question.prompt}</h2>{question.format==="fill_in"?<label className="solo-field"><span className="sr-only">Your answer</span><input autoFocus value={state.answers[question.id]?.text??""} placeholder="Type the missing words" onChange={(e)=>answer(e.target.value)}/></label>:<div className="choice-list">{question.options.map((option)=><label className="choice-row" key={option.id}><input type="radio" name={question.id} checked={state.answers[question.id]?.selectedOptionId===option.id} onChange={()=>answer(option.id)}/><span>{option.label}</span><i aria-hidden="true">✓</i></label>)}</div>}<Button variant="text" className="skip" onClick={()=>update((s)=>({...s,answers:{...s.answers,[question.id]:{questionId:question.id,state:"skipped"}}}))}>Prefer not to answer</Button></>}

function Reflection({state,update}:{state:JourneyState;update:(recipe:(s:JourneyState)=>JourneyState)=>void}){return <><p className="step-label">One last pause</p><h2>What word holds your 2026?</h2><p className="question-support">Optional. Keep it short, honest and yours.</p><label className="solo-field"><span className="sr-only">Your year in one word</span><input autoFocus maxLength={24} value={state.reflection.oneWord} placeholder="One word" onChange={(e)=>update((s)=>({...s,reflection:{...s.reflection,oneWord:e.target.value}}))}/><small>{state.reflection.oneWord.length}/24</small></label><label className="reflection-field"><span>What are you most grateful to God for? <small>Private and optional</small></span><textarea maxLength={500} rows={4} value={state.reflection.gratitude} onChange={(e)=>update((s)=>({...s,reflection:{...s.reflection,gratitude:e.target.value}}))}/></label></>}
