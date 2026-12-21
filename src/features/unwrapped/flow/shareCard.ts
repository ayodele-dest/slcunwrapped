export interface ShareCardInput {
  nickname?: string | null;
  personality: string;
  memories: number;
  score?: number | null;
  rank?: string | null;
  includeName: boolean;
  includeScore: boolean;
}

const escapeXml=(value:string)=>value.replace(/[<>&'\"]/g,(character)=>({"<":"&lt;",">":"&gt;","&":"&amp;","'":"&apos;",'"':"&quot;"})[character]!);

export function shareCardText(input:ShareCardInput):string {
  const lines=["SLC Unwrapped 2026"];
  if(input.includeName&&input.nickname?.trim())lines.push(`${input.nickname.trim()}, this was your story.`);
  lines.push(`Your 2026 personality: ${input.personality}`);
  if(input.includeScore&&input.score!==null&&input.score!==undefined)lines.push(`${input.score}/100${input.rank?` · ${input.rank}`:""}`);
  lines.push(`${input.memories} programme ${input.memories===1?"memory":"memories"} recorded.`);
  return lines.join("\n");
}

export function buildShareCardSvg(input:ShareCardInput):string {
  const name=input.includeName&&input.nickname?.trim()?escapeXml(`${input.nickname.trim()}, this was your story.`):"THIS WAS YOUR STORY.";
  const personality=escapeXml(input.personality);
  const score=input.includeScore&&input.score!==null&&input.score!==undefined?input.score:null;
  const rank=score!==null&&input.rank?escapeXml(input.rank):"";
  const memoryLabel=`${input.memories} programme ${input.memories===1?"memory":"memories"}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0f1226"/><stop offset=".52" stop-color="#18234f"/><stop offset="1" stop-color="#245f63"/></linearGradient>
    <linearGradient id="wash" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#f2bd3f"/><stop offset="1" stop-color="#f2765c"/></linearGradient>
    <pattern id="grain" width="40" height="40" patternUnits="userSpaceOnUse"><circle cx="5" cy="8" r="1" fill="#fff6df" opacity=".10"/><circle cx="30" cy="25" r="1.5" fill="#fff6df" opacity=".08"/></pattern>
  </defs>
  <rect width="1080" height="1350" fill="url(#bg)"/><rect width="1080" height="1350" fill="url(#grain)"/>
  <circle cx="920" cy="260" r="250" fill="#4be8a0" opacity=".11"/><circle cx="150" cy="1190" r="300" fill="#e86c52" opacity=".12"/>
  <text x="80" y="105" fill="#f2bd3f" font-family="Arial,sans-serif" font-size="26" font-weight="800" letter-spacing="5">SLC UNWRAPPED</text>
  <text x="80" y="160" fill="#fff6df" font-family="Arial,sans-serif" font-size="22" font-weight="700" letter-spacing="3">ONE KINGDOM. MANY STORIES.</text>
  <rect x="80" y="205" width="920" height="8" rx="4" fill="url(#wash)"/>
  <text x="80" y="320" fill="#f2bd3f" font-family="Arial,sans-serif" font-size="24" font-weight="800" letter-spacing="4">${name}</text>
  <text x="80" y="430" fill="#fff6df" font-family="Arial,sans-serif" font-size="62" font-weight="800">${personality}</text>
  <text x="80" y="485" fill="#c6c8d7" font-family="Arial,sans-serif" font-size="27">Your 2026 personality</text>
  ${score===null?"":`<rect x="80" y="565" width="920" height="330" rx="36" fill="#f2bd3f"/><text x="135" y="755" fill="#101426" font-family="Arial,sans-serif" font-size="190" font-weight="900">${score}</text><text x="390" y="680" fill="#101426" font-family="Arial,sans-serif" font-size="28" font-weight="800">OUT OF 100</text><text x="390" y="750" fill="#101426" font-family="Arial,sans-serif" font-size="42" font-weight="800">${rank}</text><text x="390" y="805" fill="#101426" font-family="Arial,sans-serif" font-size="24">For fun, based on your responses.</text>`}
  <g transform="translate(80 ${score===null?580:970})"><rect width="920" height="190" rx="30" fill="#252c4b" stroke="#fff6df" stroke-opacity=".18"/><text x="45" y="85" fill="#f2bd3f" font-family="Arial,sans-serif" font-size="70" font-weight="900">${input.memories}</text><text x="45" y="135" fill="#fff6df" font-family="Arial,sans-serif" font-size="28" font-weight="700">${escapeXml(memoryLabel)}</text></g>
  <text x="80" y="1270" fill="#fff6df" font-family="Arial,sans-serif" font-size="28" font-weight="800">SLC UNWRAPPED 2026</text>
  <text x="1000" y="1270" text-anchor="end" fill="#f2bd3f" font-family="Arial,sans-serif" font-size="24" font-weight="700">YOUR YEAR, UNWRAPPED</text>
  </svg>`;
}

export async function downloadShareCard(input:ShareCardInput):Promise<void> {
  const svg=buildShareCardSvg(input);
  const url=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml;charset=utf-8"}));
  try{
    const image=new Image();
    image.decoding="async";
    await new Promise<void>((resolve,reject)=>{image.onload=()=>resolve();image.onerror=()=>reject(new Error("card-image-failed"));image.src=url;});
    const canvas=document.createElement("canvas");canvas.width=1080;canvas.height=1350;
    const context=canvas.getContext("2d");if(!context)throw new Error("card-canvas-unavailable");
    context.drawImage(image,0,0,1080,1350);
    const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob((value)=>value?resolve(value):reject(new Error("card-export-failed")),"image/png"));
    const downloadUrl=URL.createObjectURL(blob);
    try{const link=document.createElement("a");link.href=downloadUrl;link.download="slc-unwrapped-2026.png";link.click();}finally{URL.revokeObjectURL(downloadUrl);}
  }finally{URL.revokeObjectURL(url);}
}
