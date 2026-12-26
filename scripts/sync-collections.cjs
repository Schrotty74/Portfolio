/* Synchronizes folder-backed collections and generates localized static detail pages.
 * Uses only public GitHub repository content; GitHub Actions supplies GH_TOKEN.
 */
const fs=require("fs"),path=require("path");
const base="https://api.github.com/repos/Schrotty74/";
const configs=[
 {repo:"chatgpt-pets",slug:"chatgpt-pets",root:"",kind:"pets"},
 {repo:"Enigma-Plugins",slug:"enigma-plugins",root:"plugins",kind:"plugins"},
 {repo:"LG-G5-Apps",slug:"lg-g5-apps",root:"apps",kind:"apps"}
];
function safe(x){return String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
const nice=s=>s==="Biber"?"Biber mit Walnuss":s==="MischiefDuo"?"Whiskers & Squeak":s==="FinderGuy"?"Finder Guy":s==="BoxSystemInfo"?"Box Systeminfo":s==="system-monitor"?"G5 System Monitor":s==="g5-tv-launcher"?"G5 TV Launcher":s.replace(/[-_]/g," ");
const slug=s=>s.toLowerCase().replace(/[^a-z0-9-]/g,"-");
async function get(url){const r=await fetch(url,{headers:{Accept:"application/vnd.github+json",...(process.env.GH_TOKEN?{Authorization:"Bearer "+process.env.GH_TOKEN}:{})}});if(r.status===404)return null;if(!r.ok)throw new Error(url+": "+r.status);return r.json();}
async function read(repo,filename){const r=await get(base+repo+"/contents/"+filename);return r?.content?Buffer.from(r.content,"base64").toString("utf8"):"";}
function description(md){return md.split(/\r?\n/).map(x=>x.trim()).find(x=>x.length>40&&!/^(#|\||>|\[|!|[-*] |\d+\.|<|\x60)/.test(x))?.replace(/\[([^\]]+)\]\([^)]*\)/g,"$1").replace(/[\x60*_]/g,"")||"";}
function bullets(md,limit=14){return md.split(/\r?\n/).filter(x=>/^[-*] /.test(x)).map(x=>x.replace(/^[-*] /,"").replace(/\[([^\]]+)\]\([^)]*\)/g,"$1").replace(/[\x60*_]/g,"")).filter(x=>x.length>8).slice(0,limit);}
function template(cfg,item,de,readme,altReadme){
 const pre=de?"de/":"",lab=de?"Alle Projekte":"All projects",heading=de?"Projektbeschreibung":"Project description",technical=de?"Eigenschaften und Funktionen":"Features and details";
 const text=description(readme)||description(altReadme)||(de?"Projektdateien und Installationshinweise im Repository.":"Project files and installation instructions in the repository.");
 const allPoints=bullets(readme,30).length?bullets(readme,30):bullets(altReadme,30);
 const points=cfg.repo==="LG-G5-Apps"&&item.slug==="g5-tv-launcher"?[0,1,3,4,5,6,7,11,17,18].map(i=>allPoints[i]).filter(Boolean):allPoints.slice(0,14);
 const url="https://github.com/Schrotty74/"+cfg.repo+"/tree/main/"+item.folder;
 const downloadLabel=cfg.kind==="pets"?(de?"Sprite-Sheet herunterladen":"Download sprite sheet"):(de?"IPK":"Download IPK");
 const displayVersion=String(item.version??"").match(/(?:^|-)v?(\d+\.\d+(?:\.\d+)*(?:[-+][A-Za-z0-9.-]+)?)$/i)?.[1];
 const file=item.download?'<a href="'+safe(item.download)+'" target="_blank" rel="noreferrer">'+downloadLabel+(displayVersion?" v"+safe(displayVersion):"")+(de&&cfg.kind!=="pets"?" herunterladen":"")+' <span>↗</span></a>':"";
 const checksum=item.checksum?'<a href="'+safe(item.checksum)+'" target="_blank" rel="noreferrer">'+(de?"SHA-256-Prüfsumme":"SHA-256 checksum")+' <span>↗</span></a>':"";
 const highResPet=cfg.kind==="pets"&&item.preview?.endsWith("/preview-hd.webp");
 const video=cfg.kind==="pets"&&item.video?'<a href="'+safe(item.video)+'" target="_blank" rel="noreferrer">'+(de?"Vorschauvideo ansehen":"Watch the preview video")+' <span>↗</span></a>':"";
 const photo=item.preview?'<img src="'+safe(item.preview)+'" alt="'+safe(item.name)+'" loading="eager"'+(highResPet?' style="object-fit:contain;box-sizing:border-box;padding:clamp(16px,5%,36px)"':"")+'/>':"";
 const status=item.version?'<p class="detail-note">'+(de?"Release: ":"Release: ")+safe(item.version)+'</p>':"";
 const rows=points.map((x,i)=>'<div><b>'+String(i+1).padStart(2,"0")+'</b><span>'+safe(x)+'</span></div>').join("");
 const featureLink=cfg.repo==="Enigma-Plugins"&&item.slug==="boxsysteminfo"?'<p style="margin-top:1.2rem"><a class="back" href="https://github.com/Schrotty74/Enigma-Plugins/blob/main/plugins/BoxSystemInfo/'+(de?"FEATURES.de.md":"FEATURES.md")+'" target="_blank" rel="noreferrer">'+(de?"Alle 16 Funktionen ansehen":"View all 16 features")+' →</a></p>' :cfg.repo==="LG-G5-Apps"&&item.slug==="g5-tv-launcher"?'<p style="margin-top:1.2rem"><a class="back" href="/Portfolio/'+pre+'apps/lg-g5-apps/items/g5-tv-launcher/features/">'+(de?"Alle 21 Funktionen ansehen":"View all 21 features")+' →</a></p>':"";
 const gallery=cfg.repo==="LG-G5-Apps"&&item.slug==="g5-tv-launcher"?'<section class="detail-section"><p class="eyebrow">'+(de?"Screenshots":"Screenshots")+'</p><div class="feature-list expanded">'+["overview","favorites","inputs"].map((x,i)=>{const title=(de?["Übersicht","Favoriten","Eingänge"]:["Overview","Favorites","Inputs"])[i];const base="https://raw.githubusercontent.com/Schrotty74/LG-G5-Apps/main/apps/g5-tv-launcher/screenshots/";return '<div class="detail-art"><a href="'+base+x+'.jpg" target="_blank" rel="noreferrer" aria-label="'+title+'"><img src="'+base+x+'-thumb.jpg" alt="'+title+'" loading="lazy" style="object-fit:contain;width:100%;height:auto"/></a></div>';}).join("")+'</div></section>':"";
 const back="/Portfolio/"+pre+"apps/"+cfg.slug+"/";
 return '<!doctype html><html lang="'+(de?"de":"en")+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+safe(item.name)+' | Schrotty74 Apps</title><meta name="description" content="'+safe(text.slice(0,160))+'"><link rel="stylesheet" href="/Portfolio/assets/styles.css?v=47"><link rel="stylesheet" href="/Portfolio/assets/dark-theme.css?v=43"><link rel="stylesheet" href="/Portfolio/assets/light-theme.css?v=43"><link rel="stylesheet" href="/Portfolio/assets/color-theme.css?v=43"><link rel="stylesheet" href="/Portfolio/assets/section-dot-animation.css?v=48"><script>try{document.documentElement.dataset.theme=localStorage.getItem("portfolio-theme")||"dark"}catch{}</script></head><body><main class="detail-shell" lang="'+(de?"de":"en")+'"><div class="ambient-orb orb-one"></div><div class="ambient-orb orb-two"></div><a class="skip-link" href="#main-content">'+(de?"Zum Hauptinhalt":"Skip to content")+'</a><nav class="topbar"><a class="wordmark" href="/Portfolio/'+(de?"de":"")+'"><span>✦</span> Schrotty74 Apps</a><div class="nav-actions"><a class="nav-link" href="'+back+'">'+lab+'</a><span class="language-switch"><a href="/Portfolio/apps/'+cfg.slug+'/items/'+item.slug+'/"'+(de?"":' class="active"')+'>EN</a><a href="/Portfolio/de/apps/'+cfg.slug+'/items/'+item.slug+'/"'+(de?' class="active"':"")+'>DE</a></span><div class="theme-switcher"><button>Dunkel</button><button>Hell</button><button>Bunt</button></div></div></nav><article class="detail-page" id="main-content" tabindex="-1"><a class="back" href="'+back+'">← '+lab+'</a><div class="detail-grid"><section><p class="eyebrow">'+safe(cfg.repo)+'</p><h1>'+safe(item.name)+'</h1><p class="lead">'+safe(text.slice(0,300))+'</p><div class="action-row"><a href="'+safe(url)+'" target="_blank" rel="noreferrer">GitHub <span>↗</span></a></div></section><aside class="detail-art" aria-label="'+safe(item.name)+'">'+photo+'<div class="status-pill">'+(item.version?safe(item.version):de?"Projekt":"Project")+'</div></aside></div><section class="detail-section"><p class="eyebrow">'+heading+'</p><p>'+safe(text)+'</p></section><section class="ai-detail"><p class="eyebrow">'+(de?"KI-gestützte Entwicklung":"AI-assisted development")+'</p><p>'+ (de?"Schrotty74 entwickelt diese Projekte mit KI-Unterstützung. Prüfung und Verantwortung liegen bei Schrotty74.":"Schrotty74 develops these projects with AI assistance and retains final review and responsibility.") +'</p></section>'+gallery+(rows?'<section class="feature-section"><p class="eyebrow">'+technical+'</p><div class="feature-list expanded">'+rows+'</div>'+featureLink+'</section>':"")+'<section class="resource-section"><p class="eyebrow">'+(de?"Quellcode und Downloads":"Source and downloads")+'</p><div class="resource-links"><a href="'+safe(url)+'" target="_blank" rel="noreferrer">GitHub <span>↗</span></a>'+file+checksum+video+(item.releaseUrl?'<a href="'+safe(item.releaseUrl)+'" target="_blank" rel="noreferrer">Release <span>↗</span></a>':"")+'</div></section>'+status+'</article><footer class="site-footer"><span>© 2026 Schrotty74</span></footer></main><script src="/Portfolio/assets/static-app.js?v=48"></script></body></html>';
}
function updatePetCards(cfg,items){
 const start="<!-- pet-cards:start -->",end="<!-- pet-cards:end -->";
 for(const language of ["en","de"]){
  const prefix=language==="de"?"de/":"";
  const filename=prefix+"apps/"+cfg.slug+"/index.html";
  const html=fs.readFileSync(filename,"utf8");
  const a=html.indexOf(start),b=html.indexOf(end);
  if(a<0||b<a)throw Error("Missing pet-card markers: "+filename);
  const cards=items.map((item,i)=>{
   const href="/Portfolio/"+prefix+"apps/"+cfg.slug+"/items/"+item.slug+"/";
   const image=item.preview?'<img src="'+safe(item.preview)+'" width="104" height="104" alt="" decoding="async"'+(i<3?'':' loading="lazy"')+'>':"";
   const release=item.releaseUrl?'<a class="pet-card-release" href="'+safe(item.releaseUrl)+'">Release</a>':"";
   return '<div><a class="pet-card-link" href="'+safe(href)+'">'+image+'<span>'+safe(item.name)+'</span></a>'+release+'</div>';
  }).join("\n");
  put(filename,html.slice(0,a+start.length)+"\n"+cards+"\n"+html.slice(b));
 }
}
function put(filename,content){fs.mkdirSync(path.dirname(filename),{recursive:true});if(!fs.existsSync(filename)||fs.readFileSync(filename,"utf8")!==content)fs.writeFileSync(filename,content);}
(async()=>{
 for(const cfg of configs){
  const [tree,releases]=await Promise.all([get(base+cfg.repo+"/git/trees/main?recursive=1"),get(base+cfg.repo+"/releases?per_page=100")]);
  if(!tree||tree.truncated)throw Error("Missing or truncated tree: "+cfg.repo);
  const dirs=tree.tree.filter(x=>x.type==="tree"&&(cfg.root?x.path.startsWith(cfg.root+"/")&&x.path.slice(cfg.root.length+1).indexOf("/")===-1:!x.path.includes("/")));
  const items=[];
  for(const dir of dirs){
   const raw=dir.path.split("/").pop(),id=slug(raw),name=nice(raw);
   const prefix=(cfg.repo==="LG-G5-Apps"&&raw==="system-monitor"?"g5-system-monitor":raw).toLowerCase().replace(/[^a-z0-9]/g,"");
   const matching=(releases||[]).filter(r=>!r.draft&&r.tag_name.toLowerCase().replace(/[^a-z0-9]/g,"").startsWith(prefix)).sort((a,b)=>Date.parse(b.published_at||b.created_at)-Date.parse(a.published_at||a.created_at));
   const rel=matching[0];
   // LG releases may bundle several apps. Only use this app's installable IPK.
   const appPrefix=raw==="system-monitor"?"g5-system-monitor":raw.toLowerCase();
   const asset=cfg.repo==="LG-G5-Apps"
    ? rel?.assets?.find(a=>a.name.toLowerCase().startsWith(appPrefix+"_")&&/\.ipk$/i.test(a.name))
    : rel?.assets?.find(a=>/\.(ipk|zip|dmg|webp|png)$/i.test(a.name));
   const ipk=tree.tree.filter(x=>x.type==="blob"&&x.path.startsWith(dir.path+"/")&&/\.ipk$/i.test(x.path)).sort((a,b)=>b.path.localeCompare(a.path))[0];
   const petManifest=cfg.kind==="pets"?JSON.parse(await read(cfg.repo,dir.path+"/pet.json")):null;
   const spritePath=petManifest?.spritesheetPath;
   if(cfg.kind==="pets"&&(!spritePath||!/^[-a-z0-9_.]+\.(png|webp)$/i.test(spritePath)||!tree.tree.some(x=>x.type==="blob"&&x.path===dir.path+"/"+spritePath)))throw Error("Missing pet sprite sheet: "+dir.path);
   const sprite=spritePath?{path:dir.path+"/"+spritePath}:null;
   const petImage=tree.tree.some(x=>x.type==="blob"&&x.path===dir.path+"/preview-hd.webp")?"preview-hd.webp":"preview-transparent.png";
   const preview=cfg.kind==="pets"?"https://raw.githubusercontent.com/Schrotty74/"+cfg.repo+"/main/"+dir.path+"/"+petImage:cfg.kind==="plugins"?"https://raw.githubusercontent.com/Schrotty74/"+cfg.repo+"/main/"+dir.path+"/src/usr/lib/enigma2/python/Plugins/Extensions/"+raw+"/icon.png":cfg.kind==="apps"?"https://raw.githubusercontent.com/Schrotty74/"+cfg.repo+"/main/"+dir.path+(raw==="g5-tv-launcher"?"/app/icon.png":"/preview.png"):null;
   const versionFromIpk=ipk?.path.match(/_(\d+\.\d+(?:\.\d+)*(?:[-+.][A-Za-z0-9.-]+)?)_/i)?.[1]||null;
   const detectedVersion=rel?.tag_name||versionFromIpk;
   const download=cfg.kind==="pets"?"https://raw.githubusercontent.com/Schrotty74/"+cfg.repo+"/main/"+sprite.path:asset?.browser_download_url|| (ipk?"https://raw.githubusercontent.com/Schrotty74/"+cfg.repo+"/main/"+ipk.path:null);
   const item={name,slug:id,folder:dir.path,url:"https://github.com/Schrotty74/"+cfg.repo+"/tree/main/"+dir.path,version:detectedVersion,releaseUrl:rel?.html_url||null,download,preview};
   const checksum=cfg.kind==="plugins"?rel?.assets?.find(a=>/(\.sha256|sha256sums(\.txt)?)$/i.test(a.name)):null;
   if(checksum)item.checksum=checksum.browser_download_url;
   const videoPath="assets/pets/"+id+"-preview.mp4";
   if(cfg.kind==="pets"&&fs.existsSync(videoPath))item.video="/Portfolio/"+videoPath;
   items.push(item);
   const [english,german]=await Promise.all([read(cfg.repo,dir.path+"/README.en.md"),read(cfg.repo,dir.path+"/README.de.md")]);
   const standard=await read(cfg.repo,dir.path+"/README.md");
   const en=english||standard, de=german||standard;
   for(const language of ["en","de"]){const prefix=language==="de"?"de/":"";put(prefix+"apps/"+cfg.slug+"/items/"+id+"/index.html",template(cfg,item,language==="de",language==="de"?de:en,standard));}
  }
  items.sort((a,b)=>a.name.localeCompare(b.name));
  put("collections/"+cfg.slug+".json",JSON.stringify({repository:cfg.repo,items},null,2)+"\n");
  if(cfg.kind==="pets")updatePetCards(cfg,items);
 }
})().catch(e=>{console.error(e);process.exit(1)});
