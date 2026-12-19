"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { Answer, Question } from "../domain";
import { buildJourneySteps, clearSession, createJourneyState, eventsForProfile, loadSession, questionsForProfile, reconcileStep, saveSession, sessionKeyFor } from ".";
import type { JourneyConfig, JourneyProfile, JourneyState, JourneyStep } from ".";

const labels: Record<Question["category"],string>={programmes:"Programme memories",themes:"Theme recall",identity:"SLC DNA",trivia:"Remember the moments",regular:"Beyond Sunday",community:"Community"};
const programmeOptions=[{id:"physical",label:"Joined physically"},{id:"online",label:"Joined live online"},{id:"replay",label:"Watched a replay"},{id:"highlights",label:"Saw highlights"},{id:"missed",label:"Missed it"},{id:"skip",label:"Prefer not to answer"}];

export function Journey({config}:Readonly<{config:JourneyConfig}>) {
  const [state,setState]=useState<JourneyState>(()=>createJourneyState(config.contentVersion));
  const [ready,setReady]=useState(false);
  const [storageNote,setStorageNote]=useState<string|null>(null);
  const storageKey=sessionKeyFor(config.mode);
  const panel=useRef<HTMLElement>(null);
  useEffect(()=>{ const loaded=loadSession(window.localStorage,config.contentVersion,storageKey); queueMicrotask(()=>{ setState(reconcileStep(loaded.state,config)); setStorageNote(loaded.reason??null); setReady(true); }); },[config,storageKey]);
  useEffect(()=>{ if(ready && !saveSession(window.localStorage,{...state,updatedAt:new Date().toISOString()},storageKey)) queueMicrotask(()=>setStorageNote("storage-unavailable")); },[ready,state,storageKey]);
  const steps=useMemo(()=>buildJourneySteps(config,state.profile),[config,state.profile]);
  const index=Math.max(0,steps.findIndex((step)=>step.id===state.stepId));
  const step=steps[index]??steps[0];
  useGSAP(()=>{ if(!panel.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; gsap.fromTo(panel.current,{autoAlpha:0,y:18},{autoAlpha:1,y:0,duration:.42,ease:"power2.out",clearProps:"all"}); },{scope:panel,dependencies:[state.stepId],revertOnUpdate:true});
  function update(recipe:(current:JourneyState)=>JourneyState){ setState((current)=>reconcileStep(recipe(current),config)); }
  function go(offset:number){ const target=steps[Math.min(steps.length-1,Math.max(0,index+offset))]; update((current)=>({...current,stepId:target.id,completed:target.kind==="complete"||current.completed})); window.scrollTo({top:0,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}); }
  function restart(){ if(!window.confirm("Restart and remove saved progress on this device?")) return; clearSession(window.localStorage,storageKey); setState(createJourneyState(config.contentVersion)); setStorageNote(null); }
  if(!ready) return <main className="journey-shell"><p role="status">Loading your saved journey…</p></main>;
  return <main className="journey-shell">
    <header className="journey-header">
      <span className={`mode-badge ${config.mode}`}>{config.mode==="preview"?"Internal preview":"Public experience"}</span>
      {step.kind!=="landing"&&<><div className="progress-copy"><span>Step {index} of {steps.length-1}</span><Button variant="text" onClick={restart}>Restart</Button></div><div className="progress-track" role="progressbar" aria-label="Journey progress" aria-valuemin={0} aria-valuemax={steps.length-1} aria-valuenow={index}><span style={{width:`${Math.max(0,index/(steps.length-1))*100}%`}} /></div></>}
    </header>
    {storageNote&&<p className="storage-note" role="status">{storageNote==="storage-unavailable"?"Progress cannot be saved in this browser. You can still continue.":"Your old or damaged saved session was not reused."}</p>}
    <section ref={panel} className="journey-panel" aria-live="polite">
      <StepContent step={step} config={config} state={state} update={update} go={go} restart={restart}/>
    </section>
    {step.kind!=="landing"&&step.kind!=="complete"&&step.kind!=="empty"&&<nav className="journey-nav" aria-label="Journey navigation"><Button variant="secondary" onClick={()=>go(-1)} disabled={index<=0}>Back</Button><div className="continue-group"><Button onClick={()=>go(1)} disabled={!canContinue(step,state,config)}>Continue</Button>{!canContinue(step,state,config)&&<span className="continue-hint">Complete the required items to continue.</span>}</div></nav>}
  </main>;
}

function canContinue(step:JourneyStep,state:JourneyState,config:JourneyConfig):boolean {
  if(step.kind==="onboarding") return state.profile.participationMode!=="";
  if(step.kind==="programmes") return eventsForProfile(config.events,state.profile).every((event)=>Boolean(state.programmeAnswers[event.id]));
  if(step.kind==="questions") return questionsForProfile(config.questions,state.profile).filter((q)=>q.category===step.category).every((q)=>state.answers[q.id]?.state==="answered"||state.answers[q.id]?.state==="skipped");
  return true;
}

function StepContent({step,config,state,update,go,restart}:{step:JourneyStep;config:JourneyConfig;state:JourneyState;update:(recipe:(current:JourneyState)=>JourneyState)=>void;go:(offset:number)=>void;restart:()=>void}) {
  if(step.kind==="landing") return <><p className="eyebrow">One Kingdom. Many stories.</p><h1>{config.title}</h1><p className="lede">The programmes. The themes. The memories. Let&apos;s find out what your year looked like.</p>{config.mode==="preview"&&<p className="preview-warning"><strong>Internal preview.</strong> Draft content may appear here and must not be treated as approved church information.</p>}<Button className="hero-action" onClick={()=>go(1)}>Unwrap my year</Button></>;
  if(step.kind==="empty") return <><p className="eyebrow">Content review in progress</p><h2>The public journey is not open yet.</h2><p className="lede">No questions have received the approvals required for public use. Please check back after editorial review.</p></>;
  if(step.kind==="onboarding") return <Onboarding profile={state.profile} expressions={config.expressions} onChange={(profile)=>update((s)=>({...s,profile}))}/>;
  if(step.kind==="programmes") return <Programmes config={config} state={state} update={update}/>;
  if(step.kind==="questions") return <Questions category={step.category!} questions={questionsForProfile(config.questions,state.profile).filter((q)=>q.category===step.category)} state={state} update={update}/>;
  if(step.kind==="reflection") return <Reflection state={state} update={update}/>;
  return <><p className="eyebrow">Journey saved</p><h2>{state.profile.joined==="guest"||state.profile.joined==="unknown"?"Your story is still unfolding":"Your answers are ready"}</h2><p className="lede">Milestone 2 ends here. Your accurate recap, personality and share card arrive in the results milestone.</p><p className="privacy-note">Your responses remain on this device. Private reflection text is not prepared for sharing.</p><Button variant="secondary" onClick={()=>go(-1)}>Review answers</Button><Button variant="text" className="finish-reset" onClick={restart}>Start again</Button></>;
}

function Onboarding({profile,expressions,onChange}:{profile:JourneyProfile;expressions:JourneyConfig["expressions"];onChange:(profile:JourneyProfile)=>void}) {
  const patch=(value:Partial<JourneyProfile>)=>onChange({...profile,...value});
  return <><p className="eyebrow">Let&apos;s get to know you</p><h2>Your year, your context</h2><div className="form-stack"><label>What should we call you? <span>Optional</span><input value={profile.nickname} maxLength={30} aria-describedby="nickname-limit" autoComplete="nickname" onChange={(e)=>patch({nickname:e.target.value})}/><small id="nickname-limit" className="field-meta">{profile.nickname.length}/30 characters</small></label><fieldset><legend>Where did you experience SLC this year? <span>Choose any</span></legend><div className="choice-grid">{expressions.map((item)=><label className="check-choice" key={item.id}><input type="checkbox" checked={profile.expressionIds.includes(item.id)} onChange={(e)=>patch({expressionIds:e.target.checked?[...profile.expressionIds,item.id]:profile.expressionIds.filter((id)=>id!==item.id)})}/><span>{item.label}</span></label>)}</div></fieldset><label>When did you first join or start participating?<select value={profile.joined} onChange={(e)=>patch({joined:e.target.value as JourneyProfile["joined"]})}><option value="unknown">Prefer not to say</option><option value="before-2026">Before 2026</option>{Array.from({length:12},(_,i)=><option key={i+1} value={`2026-${i+1}`}>Month {i+1} of 2026</option>)}<option value="guest">Guest or not a member</option></select></label><fieldset><legend>How did you join most often? <span>Required</span></legend><div className="choice-grid">{[["physical","Physically"],["online","Online"],["both","Both"],["visitor","Occasional visitor"]].map(([id,label])=><label className="radio-choice" key={id}><input type="radio" name="mode" checked={profile.participationMode===id} onChange={()=>patch({participationMode:id as JourneyProfile["participationMode"]})}/><span>{label}</span></label>)}</div></fieldset></div></>;
}

function Programmes({config,state,update}:{config:JourneyConfig;state:JourneyState;update:(recipe:(s:JourneyState)=>JourneyState)=>void}) { const events=eventsForProfile(config.events,state.profile); return <><p className="eyebrow">You had to be there</p><h2>Which moments did you experience?</h2><p className="helper">Live physical and live online participation are treated equally. Choose one answer for each item.</p><div className="question-list">{events.map((event)=><fieldset className="question-card" key={event.id}><legend>{event.label}{event.month&&<small>Month {event.month}</small>}</legend><select aria-label={`Your experience of ${event.label}`} value={state.programmeAnswers[event.id]??""} onChange={(e)=>update((s)=>({...s,programmeAnswers:{...s.programmeAnswers,[event.id]:e.target.value}}))}><option value="">Choose an answer</option>{programmeOptions.map((option)=><option key={option.id} value={option.id}>{option.label}</option>)}</select></fieldset>)}</div></> }

function Questions({category,questions,state,update}:{category:Question["category"];questions:Question[];state:JourneyState;update:(recipe:(s:JourneyState)=>JourneyState)=>void}) { function answer(q:Question,value:string){const current=state.answers[q.id]; const next:Answer=q.format==="fill_in"?{questionId:q.id,state:"answered",text:value,firstAttemptText:current?.firstAttemptText??value}:{questionId:q.id,state:"answered",selectedOptionId:value,firstAttemptOptionId:current?.firstAttemptOptionId??value}; update((s)=>({...s,answers:{...s.answers,[q.id]:next}}));} return <><p className="eyebrow">{labels[category]}</p><h2>{labels[category]}</h2><div className="question-list">{questions.map((q)=><fieldset className="question-card" key={q.id}><legend>{q.prompt??"This question is waiting for approved wording."}</legend>{q.format==="fill_in"?<input aria-label={q.prompt??q.id} value={state.answers[q.id]?.text??""} onChange={(e)=>answer(q,e.target.value)} disabled={!q.prompt}/>:<div className="option-stack">{q.options.map((option)=><label className="radio-choice" key={option.id}><input type="radio" name={q.id} checked={state.answers[q.id]?.selectedOptionId===option.id} onChange={()=>answer(q,option.id)}/><span>{option.label}</span></label>)}</div>}<Button variant="text" className="skip" onClick={()=>update((s)=>({...s,answers:{...s.answers,[q.id]:{questionId:q.id,state:"skipped"}}}))}>Prefer not to answer</Button></fieldset>)}</div></> }

function Reflection({state,update}:{state:JourneyState;update:(recipe:(s:JourneyState)=>JourneyState)=>void}) { return <><p className="eyebrow">Look what the Lord has done</p><h2>A quiet moment for you</h2><p className="helper">Both answers are optional and stay on this device.</p><div className="form-stack"><label>Describe your 2026 in one word<input maxLength={24} aria-describedby="one-word-limit" value={state.reflection.oneWord} onChange={(e)=>update((s)=>({...s,reflection:{...s.reflection,oneWord:e.target.value}}))}/><small id="one-word-limit" className="field-meta">{state.reflection.oneWord.length}/24 characters</small></label><label>What are you most grateful to God for?<textarea maxLength={500} aria-describedby="gratitude-limit" rows={5} value={state.reflection.gratitude} onChange={(e)=>update((s)=>({...s,reflection:{...s.reflection,gratitude:e.target.value}}))}/><small id="gratitude-limit" className="field-meta">{state.reflection.gratitude.length}/500 characters</small></label></div></> }
