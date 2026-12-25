"use strict";
const fs=require("fs"),path=require("path");
const status=JSON.parse(fs.readFileSync("release-status.json","utf8"));
const slugs={"e2Atlas":"e2atlas","AppAtlas":"appatlas","FileAtlas":"fileatlas","CodexVault":"codexvault","BudgetAtlas":"budgetatlas","CalcBoy":"calcboy","Skybreak-Protocol":"skybreak-protocol","UroBilanz":"urobilanz","HealthAtlas":"healthatlas","ThermalAtlas":"thermalatlas","chatgpt-pets":"chatgpt-pets","Shortcuts":"shortcuts","NZBPort":"nzbport","NZBPort-Downloader":"nzbport-downloader","TunerAtlas":"tuneratlas","TaktAtlas":"taktatlas","agent-restore":"agent-restore"};
function escape(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
// Keep project badges current; versioned downloads are rendered only by client-side code.
let count=0;
for(const [repo,slug] of Object.entries(slugs)){
  const data=status[repo];if(!data)continue;
  for(const locale of ["","de/"]){
    const file=locale+"apps/"+slug+"/index.html";if(!fs.existsSync(file))continue;
    let html=fs.readFileSync(file,"utf8"),next=html,de=!!locale;
    // Preserve the static link to all releases and avoid reintroducing direct links.
    next=next.replace(/(<div class="status-pill">)[\s\S]*?(<\/div>)/,(m,a,b)=>a+escape((de&&data.stage==="Development"?"Entwicklung":data.stage)+(data.release?" "+data.release:""))+b);
    if(next!==html){fs.writeFileSync(file,next);count++;}
  }
}
// Keep homepage badges consistent with the same release-status source.
for(const locale of ["","de/"]){
 const file=locale+"index.html";if(!fs.existsSync(file))continue;
 const original=fs.readFileSync(file,"utf8");
 let html=original;
 for(const [repo,slug] of Object.entries(slugs)){
  const info=status[repo];if(!info)continue;
  const re=new RegExp('(<a href="/Portfolio/'+locale+'apps/'+slug+'/index\\.html" class="app-card"[\\s\\S]*?<span class="release-badge">)[\\s\\S]*?(<\\/span>)');
  const label=info.stage==="Development"?(locale?"Entwicklung":"Development"):(info.stage==="Beta"?"Beta ":"")+String(info.release||"").replace(/^v/,"").replace(/-(final|beta.*)$/i,"");
  html=html.replace(re,(all,a,b)=>a+escape(label)+b);
 }
 if(html!==original){fs.writeFileSync(file,html);count++;}
}
console.log("Synchronized "+count+" static pages.");
