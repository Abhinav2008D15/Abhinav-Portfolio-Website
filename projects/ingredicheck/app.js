"use strict";
const $=id=>document.getElementById(id);
const selectAll=selector=>[...document.querySelectorAll(selector)];
function make(tag,cls,text) {
  const e=document.createElement(tag);
  if(cls)e.className=cls;
  if(text!=null)e.textContent=text;
  return e;
}
const tabs=selectAll('[role="tab"]');
function choose(pane,focus=false) {
  for(const tab of tabs) {
    const on=tab.id==="tab-"+pane;
    tab.setAttribute("aria-selected",on);
    tab.tabIndex=on?0:-1;
    $(tab.getAttribute("aria-controls")).hidden=!on;
    if(on&&focus)tab.focus();
  }
  $("feedback").hidden=true;
}
tabs.forEach((t,i)=>{
  t.onclick=()=>choose(t.id.slice(4));
  t.onkeydown=e=>{
    const index={ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[e.key];
    if(index===undefined)return;
    e.preventDefault();choose(tabs[index].id.slice(4),true);
  };
});
function menu(open) {
  $("navigation").classList.toggle("open",open);
  $("menu").setAttribute("aria-expanded",open);
  $("menu").setAttribute("aria-label",open?"Hide navigation":"Show navigation");
}
$("menu").onclick=()=>menu(!$("navigation").classList.contains("open"));
document.addEventListener("click",e=>{if(!e.target.closest("#menu"))menu(false)});
document.addEventListener("keydown",e=>{if(e.key==="Escape")menu(false)});
selectAll("[data-close]").forEach(b=>b.onclick=()=>b.closest("dialog").close());
selectAll("dialog").forEach(d=>d.addEventListener("click",e=>{
  if(e.target!==d)return;
  const box=d.getBoundingClientRect();
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)d.close();
}));
let selected=new Set(),draft=new Set(),state=null;
function setPrefs(){
  const list=$("pref-list");list.replaceChildren();
  for(const name of Guide.allergens){
    const btn=make("button","chip",name);
    btn.setAttribute("aria-pressed",draft.has(name));
    btn.onclick=()=>{
      if(draft.has(name))draft.delete(name);else draft.add(name);
      btn.setAttribute("aria-pressed",draft.has(name));
    };
    list.append(btn);
  }
}
selectAll("[data-allergens]").forEach(b=>b.onclick=()=>{
  draft=new Set(selected);setPrefs();$("prefs").showModal();
});
$("reset-prefs").onclick=()=>{draft.clear();setPrefs()};
$("save-prefs").onclick=()=>{
  selected=new Set(draft);
  selectAll(".count").forEach(el=>{el.hidden=!selected.size;el.textContent=selected.size});
  $("prefs").close();
  if(state)showResults(false);
};
const demo="Wheat flour, sugar, vegetable oil, milk powder, soy lecithin (E322), salt, tartrazine (E102), sodium benzoate (INS 211)";
const original=$("original"),markets=Guide.markets,levels=Guide.levels;
const number=n=>n.toLocaleString("en-IN");
const plur=(n,word)=>number(n)+" "+word+(n===1?"":"s");
const active=()=>!$("results").hidden;
let market="IN";
try{const saved=localStorage.getItem("ingredicheck-region");if(Object.hasOwn(markets,saved))market=saved}catch{}
function option(s,v,t){const o=make("option","",t);o.value=v;s.append(o)}
for(const el of selectAll("[data-market]")){
  for(const [v,t] of Object.entries(markets))option(el,v,t);
  el.value=market;
  el.onchange=()=>{
    market=el.value;try{localStorage.setItem("ingredicheck-region",market)}catch{}
    for(const s of selectAll("[data-market]"))s.value=market;
    if(state)showResults(false);
    if($("guide").open)renderGuide();
  }
}
function link(name,url){
  const a=make("a","",name);a.href=url;a.target="_blank";a.rel="noopener noreferrer";return a;
}
function source(key){return link(...Guide.sources[key])}
function button(label,fn,cls="chip"){
  const b=make("button",cls,label);b.type="button";b.onclick=fn;return b;
}
function badge(l,text=levels[l]){
  return make("span","tag "+l,text);
}
const level=r=>Guide.level(r,market);
function field(root,label,body){
  if(!body)return;
  const box=make("div","fact");
  box.append(make("h4","",label),typeof body==="string"?make("p","",body):body);
  root.append(box);
}
function lookup(s){
  if($("guide").open)$("guide").close();
  choose("search");$("query").value=s;refreshSuggestions();checkLabel(s,"search");
}
function more(label,cls="fold"){
  const d=make("details",cls);d.append(make("summary","",label));return d;
}
function checkSource(name){
  const t=name.trim(),box=make("div","external");
  box.append(make("p","sub","Chemical lookup sends only “"+t+"” to the US National Library of Medicine. It can identify a compound but cannot confirm food safety."));
  const output=make("div","sub");output.setAttribute("role","status");
  const go=button("Check PubChem",async()=>{
    go.disabled=true;output.textContent="Searching for the chemical name…";
    const ctl=new AbortController();const timer=setTimeout(()=>ctl.abort(),9500);
    try{
      const response=await fetch("https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/"+encodeURIComponent(t)+"/property/MolecularFormula,IUPACName/JSON",{signal:ctl.signal,credentials:"omit",referrerPolicy:"no-referrer"});
      if(!response.ok)throw Error("lookup");
      const props=(await response.json()).PropertyTable.Properties;
      if(!props?.length)throw Error("missing");
      output.replaceChildren(make("strong","",props.length>1?"Possible compounds":"Possible chemical match"));
      for(const x of props.slice(0,3)){
        if(!Number.isSafeInteger(x.CID))continue;
        const p=make("p","",[(x.IUPACName||"").slice(0,240),x.MolecularFormula].filter(Boolean).join(" · ")+"  ");
        p.append(link("PubChem CID "+x.CID,"https://pubchem.ncbi.nlm.nih.gov/compound/"+x.CID));output.append(p);
      }
    }catch{
      output.replaceChildren(make("span","","No result available here. "),link("Search PubChem directly","https://pubchem.ncbi.nlm.nih.gov/#query="+encodeURIComponent(t)));
    }finally{clearTimeout(timer);go.disabled=false}
  },"link");
  box.append(go,output);return box;
}
function renderRules(r,body){
  const rule=r.rules[market],bans=Object.keys(r.rules).filter(k=>r.rules[k].kind==="ban").map(k=>markets[k]+(k==="NI"?" (manufacture)":""));
  const local=make("div","local-rule "+(rule?.kind||""));
  local.append(make("strong","",markets[market]+" · "+(rule?.title||"Status unverified")));
  const p=make("p","",rule?rule.info+" ":"No local rule for this use has been verified in the guide.");
  if(rule)p.append(source(rule.source));local.append(p);
  body.append(local);
  field(body,"Bans and prohibitions",bans.length?bans.join(", ")+". See the scope of each rule below.":"No blanket food-use ban verified in the markets checked. Coverage is incomplete.");
  const comparison=more("Compare food rules · "+Object.keys(r.rules).length+" of "+Object.keys(markets).length+" markets");
  for(const k of Object.keys(markets)){
    const status=r.rules[k],row=make("div","market-row");
    row.append(make("strong","",markets[k]));
    const detail=make("div");
    detail.append(make("b",status?.kind==="ban"?"red":"",status?.title||"Unverified"));
    if(status){const p=make("p","",status.info+" ");p.append(source(status.source));detail.append(p)}
    row.append(detail);comparison.append(row);
  }
  body.append(comparison);
}
function detailsBody(r,hits){
  const body=make("div","profile-body");
  const aliases=[...new Map(r.names.filter(n=>n.toLowerCase()!==r.name.toLowerCase()&&!/^(?:(?:e|ins)[ -]?\d|cas |fl |jecfa |\d\d\.\d{3}$)/i.test(n)).map(n=>[n.toLowerCase(),n])).values()];
  const ids=[r.isE&&r.code?"E"+r.code:"",r.code&&(!r.isE||r.rules.IN||r.code==="102")?"INS "+r.code:"",...(r.flavours||[]).map(f=>"FL "+f.fl),r.cas&&r.flavours?.length===1?"CAS "+r.cas:"",r.je&&r.flavours?.length===1?"JECFA "+r.je:""].filter(Boolean);
  if(r.code==="102")aliases.splice(0,aliases.length,"Yellow 5","FD&C Yellow No. 5","Acid Yellow 23","CI 19140","Food Yellow No. 4 (Japan)");
  if(r.code==="924")ids.splice(0,ids.length,"INS 924a","also found as E924 or E924a");
  const intro=make("div","facts");
  field(intro,"Purpose",r.use+(r.origin?" "+r.origin+".":""));
  if(ids.length||aliases.length)field(intro,"Names and identifiers",[...ids,...aliases.slice(0,12)].join(" · "));
  if(hits.length&&hits[0].toLowerCase()!==r.name.toLowerCase())field(intro,"Matched on the label",hits.join(", "));
  body.append(intro);
  if(r.rules[market]?.kind==="ban"){
    const warning=make("div","ban-note");
    warning.append(make("strong","",markets[market]+" · "+r.rules[market].title),make("p","",r.rules[market].info));
    body.append(warning);
  }
  const science=make("section","science");
  science.append(make("h4","eyebrow",r.group?"Food group guidance":"Food safety"));
  science.append(make("p","takeaway",r.verdict));
  field(science,"Flavour evaluation",r.assessment);
  if(r.effects||r.long||r.who||r.adi){
    field(science,"Possible side effects",r.effects||"No specific short-term effect verified here for typical food use.");
    field(science,"Longer-term health issues",r.long||"No ingredient-specific long-term finding verified in this guide.");
    field(science,"Who should take care",r.who);
    field(science,"Acceptable daily intake",r.adi);
    if(r.adi)science.append(make("small","","An ADI is a lifetime daily reference. The label alone cannot measure exposure."));
    field(science,"If you prefer an alternative",r.swap);
  }else{
    field(science,"Side effects and health issues","Specific short- and long-term effects, an acceptable daily intake and advice for sensitive groups have not been verified here. A regulatory listing alone cannot answer those questions.");
  }
  body.append(science);
  if(r.code||r.fl||Object.keys(r.rules).length||r.role==="Flavouring")renderRules(r,body);
  else field(body,"Country restrictions","Food-use bans and local limits have not been checked for this ordinary ingredient.");
  const refs=more("Sources and review date");
  const sources=make("div","refs");
  for(const k of r.sources)if(Guide.sources[k])sources.append(source(k));
  refs.append(sources,make("p","sub","Guide reviewed 18 December 2026. Assessments and registers may be older. Check the original decision for current conditions."));
  body.append(refs);
  return body;
}
function card(r,hits=[],open=false){
  const mark=selected.has(r.allergy);
  const d=make("details","record ic-card"+(mark?" selected":""));
  const head=make("summary","rec-head"),name=make("div","rec-title");
  name.append(make("strong","",r.name));
  const m=make("span","meta",[r.display,r.role,mark?"Selected allergen":r.allergy].filter(Boolean).join(" · "));
  name.append(m);head.append(name,badge(level(r)));d.append(head);
  const draw=()=>{if(d.open&&d.children.length===1)d.append(detailsBody(r,hits))};
  d.ontoggle=draw;d.open=open;draw();return d;
}
const sampleNames=["Tartrazine","E211","MSG","BHA","E171"];
function refreshSuggestions(){
  const s=$("query").value.trim(),list=$("suggestions");
  list.replaceChildren();list.classList.toggle("search-list",Boolean(s));
  if(!s){
    list.append(make("span","sub","Try"));
    for(const n of sampleNames)list.append(button(n,()=>lookup(n)));
    return;
  }
  const top=Guide.search(s,true).slice(0,5),rows=top.length?top:Guide.suggest(s);
  if(!top.length)list.append(make("p","sub",rows.length?"Did you mean…":"No guide match. Search to check a chemical name online."));
  for(const r of rows){
    const b=button(r.name,()=>lookup(r.name),"suggestion");
    b.append(make("span","sub",r.display||r.role));list.append(b);
  }
}
$("query").oninput=refreshSuggestions;
$("query").onkeydown=e=>{if(e.key==="ArrowDown"&&$("suggestions").querySelector("button")){e.preventDefault();$("suggestions").querySelector("button").focus()}};
refreshSuggestions();
$("explore").textContent="Browse "+number(Guide.db.length)+" entries";
option($("group"),"","All categories");
for(const t of [...new Set(Guide.db.map(r=>r.role))].sort())option($("group"),t,t);
option($("risk"),"","All warning levels");for(const [v,t] of Object.entries(levels))option($("risk"),v,t);
function paged(list,rows,format,step=20){
  let pos=0;
  const moreBtn=button("Show more",()=>{moreBtn.remove();next()},"btn more-btn");
  function next(){
    for(const entry of rows.slice(pos,pos+step))list.append(format(entry,pos++));
    if(pos<rows.length){moreBtn.textContent="Show "+Math.min(step,rows.length-pos)+" more";list.append(moreBtn)}
  }
  next();
}
function renderGuide(){
  const q=$("guide-input").value.trim(),filter=$("group").value,risk=$("risk").value;
  const rows=Guide.search(q,true).filter(r=>(!filter||r.role===filter)&&(!risk||level(r)===risk));
  if(!q&&!filter&&!risk){
    const lead=["102","211","621","171","320","951","924","322","330","250","Vanillin","Sugar","Wheat","Milk","Salt"].map(k=>Guide.at(k));
    const rank=r=>lead.includes(r)?lead.indexOf(r):(r.level==="unknown"?30:20);
    rows.sort((a,b)=>rank(a)-rank(b));
  }
  $("guide-total").textContent=number(rows.length)+" of "+number(Guide.db.length)+" entries";
  const list=$("guide-items");list.replaceChildren();
  if(rows.length)paged(list,rows,r=>card(r,[],rows.length===1));
  else{
    list.append(make("p","","No matching entries. Try a different name or clear the filters."));
    for(const r of Guide.suggest(q))list.append(button(r.name,()=>lookup(r.name)));
  }
  list.scrollTop=0;
}
selectAll("[data-library]").forEach(b=>b.onclick=()=>{
  for(const id of ["guide-input","group","risk"])$(id).value="";
  renderGuide();$("guide").showModal();$("guide-input").focus();
});
$("guide-input").oninput=renderGuide;$("group").onchange=renderGuide;$("risk").onchange=renderGuide;
const legends={low:"Evidence supports the assessed food uses or general dietary guidance for this group.",caution:"Read the sensitivity, labelling or intake note.",review:"Check the evidence or a significant restriction before relying on the label.",ban:"A prohibition applies to the stated use in your selected market.",unknown:"The guide has insufficient health information for a rating."};
for(const k of Object.keys(legends)){
  const d=make("div","legend-row");d.append(badge(k),make("span","",legends[k]));$("legend").append(d);
}
$("scope").textContent="The guide has "+number(Guide.db.length)+" entries. "+number(Guide.db.filter(r=>r.level!=="unknown").length)+" include an ingredient or food-group assessment. Other records mainly identify names, uses and regulatory listings. The database is a reviewed snapshot and cannot cover every ingredient or market.";
for(const s of ["ind","eu","fl","uk","usfl","canNow","anz","jpn","who","tar","tarE","all","inFood"])$("authorities").append(source(s));
function reveal(){
  $("results").hidden=false;$("summary").focus({preventScroll:true});
  $("results").scrollIntoView({block:"start"});
}
function breakdown(entries,unknown){
  const div=make("div","breakdown"),count={},roles={},allergies=new Set();
  for(const {item:r} of entries){
    const k=level(r);count[k]=(count[k]||0)+1;roles[r.role]=(roles[r.role]||0)+1;
    if(r.allergy)allergies.add(r.allergy);
  }
  const heading=count.ban?"Check prohibited uses in "+markets[market]:count.review?"Some ingredients need a closer look":count.caution?"Check the highlighted cautions":unknown.length||count.unknown?"Some evidence is missing":"Review the matched ingredients";
  div.append(make("h3","",heading));
  const tags=make("div","tags");
  for(const k of Object.keys(levels))if(count[k])tags.append(badge(k,count[k]+" "+levels[k].toLowerCase()));
  if(unknown.length)tags.append(badge("unknown",unknown.length+" unmatched"));div.append(tags);
  if(allergies.size)field(div,"Potential allergen or sensitivity terms",[...allergies].join(", "));
  const detail=more("Ingredient groups");
  detail.append(make("p","sub",Object.entries(roles).map(([k,n])=>k+" ("+n+")").join(" · ")));
  div.append(detail);div.append(make("p","sub","This checks names only. It cannot measure exposure or confirm that a product is safe to eat."));return div;
}
function unknownBox(raw,context){
  const el=make("div","unknown-item");
  el.append(make("b","",raw));
  const similar=Guide.suggest(raw);
  if(similar.length){
    el.append(make("span","sub","Possible spelling"));
    for(const r of similar)el.append(button(r.name,()=>{
      if(context==="search")lookup(r.name);
      else{
        const val=original.value,loc=val.toLowerCase().indexOf(raw.toLowerCase());
        if(loc<0){original.focus();return}
        original.setRangeText(r.name,loc,loc+raw.length,"select");original.oninput();original.focus();
      }
    }));
  }
  if(raw.length<=90&&!/[@\n;]|https?:|[<>]/i.test(raw)&&!raw.includes(",")){
    const action=more("Look up this term online");
    action.append(checkSource(raw));el.append(action);
  }
  return el;
}
function showResults(scroll=true){
  if(!state)return;
  const {text,kind,image,confidence}=state,search=kind==="search",scan=kind==="scan";
  const rows=search?Guide.search(text):null;
  const {entries,unknown}=search?{entries:rows.map(item=>({item,hits:[]})),unknown:rows.length?[]:[text]}:Guide.analyse(text);
  const n=entries.length;
  $("summary").textContent=search?(n===1?"Ingredient profile":"Ingredient search"):kind==="example"?"Sample label":"Label review";
  $("stats").textContent=search?number(n)+(n===1?" match":" matches")+" for “"+text+"”":plur(n,"matched ingredient")+(unknown.length?" · "+unknown.length+" unmatched":"");
  $("review").hidden=search;
  if(scroll){original.value=text;$("recheck").disabled=false}
  $("review-title").textContent=scan?"Text read from your photo":"Label text";
  $("verify").textContent=scan?(confidence<70?"Low confidence. Check each word and code.":"Compare the text with the photo and correct any errors."):"Edit the list to update the matches.";
  const photo=$("thumbnail");photo.hidden=!image;
  if(image)photo.src=image;else photo.removeAttribute("src");
  const alerts=$("alerts"),list=$("matches"),miss=$("unmatched"),overview=$("overview");
  for(const e of [alerts,list,miss,overview])e.replaceChildren();
  const flags=[...new Set(entries.map(({item})=>item.allergy).filter(a=>selected.has(a)))];
  if(flags.length)alerts.append(make("p","","Your selected terms include "+flags.join(", ")+". Check the full package, including any qualifiers."));
  if(!flags.length&&selected.size&&!search)alerts.append(make("p","neutral","No selected terms matched. This cannot confirm the product is allergen-free."));
  if(!search&&n)overview.append(breakdown(entries,unknown));
  miss.hidden=!unknown.length;
  if(unknown.length){
    miss.append(make("strong","",search?"No verified match":"Unrecognised terms"),make("p","sub","Check the spelling or code. Safety, side effects and local rules are unverified for these terms."));
    paged(miss,unknown,s=>unknownBox(s,kind),6);
  }else if(!n)alerts.append(make("p","neutral","No ingredients recognised. Check the words and try again."));
  if(!search){
    const order={ban:0,review:1,caution:2,low:3,unknown:4};
    entries.sort((a,b)=>Number(selected.has(b.item.allergy))-Number(selected.has(a.item.allergy))||order[level(a.item)]-order[level(b.item)]);
  }
  paged(list,entries,({item,hits},i)=>card(item,hits,n===1||(!search&&i===0&&["ban","review"].includes(level(item)))));
  if(scroll)reveal();
}

function checkLabel(text,kind="text",image="",confidence=100){
  const trimmed=text.trim().slice(0,12000);
  if(!trimmed)return;
  state={text:trimmed,kind,image,confidence};
  showResults();
}
$("pane-text").onsubmit=e=>{
  e.preventDefault();
  if(!$("label").value.trim()){$("label").value="";$("label").reportValidity();return}
  checkLabel($("label").value);
};
$("example").onclick=()=>{$("label").value=demo;$("label").focus()};
$("demo").onclick=()=>{choose("text");$("label").value=demo;checkLabel(demo,"example")};
$("clear").onclick=()=>{$("label").value="";$("label").focus()};
$("pane-search").onsubmit=e=>{
  e.preventDefault();const q=$("query").value.trim();
  if(q)checkLabel(q,"search");else{$("query").value="";$("query").reportValidity()}
};
original.oninput=()=>{
  $("recheck").disabled=!original.value.trim();
  $("verify").textContent="Text changed. Select Recheck to update the matches.";
};
$("recheck").onclick=()=>{
  if(!original.value.trim())return;
  if(state.kind!=="scan")$("label").value=original.value;
  state.text=original.value.trim();showResults();
};
$("again").onclick=()=>{
  state=null;
  for(const id of ["query","label","original","file","native"])$(id).value="";
  $("thumbnail").removeAttribute("src");
  refreshSuggestions();
  for(const id of ["overview","alerts","matches","unmatched","stats","summary"])$(id).replaceChildren();
  $("recheck").disabled=false;$("results").hidden=true;choose("search");
  $("scanner").scrollIntoView({block:"start"});$("query").focus({preventScroll:true});
};
let installer;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installer=e;$("install").hidden=false});
$("install").onclick=async()=>{if(installer){await installer.prompt();installer=null;$("install").hidden=true}};
if("serviceWorker" in navigator&&window.isSecureContext&&location.protocol!=="file:"){
  window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
}

