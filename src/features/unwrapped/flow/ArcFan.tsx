"use client";

import { useId } from "react";
import { arcPairs, arcRadii, campaignColours } from "./arcs";

/** Decorative fan of arcs. Any meaning it carries must also be given in text. */
export function ArcFan({lit,flat=false,className=""}:Readonly<{lit:readonly boolean[];flat?:boolean;className?:string}>) {
  const id=useId().replace(/[^a-zA-Z0-9]/g,"");
  const radii=arcRadii(lit.length);
  const rings=radii.map((radius,index)=>({radius,index,inner:index?radii[index-1]:.2,on:lit[index]})).reverse();
  return <svg className={`arc-fan${flat?" arc-fan-flat":""} ${className}`.trim()} viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
    {!flat&&<defs>{rings.map(({radius,index,inner})=>{
      const [outer,middle]=arcPairs[index%arcPairs.length];
      const start=inner/radius;
      return <radialGradient key={index} id={`${id}-${index}`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r={radius*100}>
        <stop offset={start} stopColor={campaignColours.night}/><stop offset={start+(1-start)*.3} stopColor={middle}/><stop offset="1" stopColor={outer}/>
      </radialGradient>;
    })}</defs>}
    {rings.map(({radius,index,on})=><g key={index} className="arc" style={{transitionDelay:`${index*35}ms`}}>
      <circle className="arc-off" r={radius*100}/>
      <circle className="arc-on" data-on={on} data-alt={index%2===1} r={radius*100} fill={flat?undefined:`url(#${id}-${index})`}/>
    </g>)}
    <circle className="arc-core" r="20"/>
  </svg>;
}
