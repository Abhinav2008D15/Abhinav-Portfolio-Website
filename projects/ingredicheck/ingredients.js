"use strict";
const Guide=(()=>{
  const node=typeof module!=="undefined"&&module.exports;
  const data=node?require("./registers.js"):Registers, sources=node?require("./sources.js"):Sources;
  const initial=node?require("./seed.js"):Seed, pantry=node?require("./foods.js"):addFoods, evidence=node?require("./evidence.js"):applyEvidence;
  const markets={IN:"India",US:"United States",EU:"European Union",GB:"UK · England & Wales",NI:"UK · Northern Ireland",CA:"Canada",AU:"Australia",NZ:"New Zealand",JP:"Japan",CN:"China",BR:"Brazil"};
  const levels={ban:"Prohibited use",review:"Review closely",caution:"Caution",low:"Low concern",unknown:"Limited evidence"};
  const db=[],byCode=new Map(),byName=new Map();
  const plain=s=>s.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/g,"").replace(/α/g,"alpha ").replace(/β/g,"beta ").replace(/γ/g,"gamma ").replace(/δ/g,"delta ").replace(/sulph/g,"sulf").replace(/aluminium/g,"aluminum").replace(/flavour/g,"flavor").replace(/colour/g,"color").replace(/hydrolysed/g,"hydrolyzed").replace(/oxidised/g,"oxidized").replace(/&/g," and ").replace(/[^a-z0-9]+/g," ").trim();
  const norm=s=>plain(s.replace(/\b(?:e|i\s*\.?\s*n\s*\.?\s*s)\s*\.?\s*[-:#(]?\s*(\d{3,4})(?:\s*([a-h])?\s*\(\s*([ivx]+)\s*\)|([a-z]{1,5})\b)?/gi,(_,n,a,b,c)=>" e"+n+(a||"")+(b||c||"")+" ").replace(/\bfd\s*(?:&|and)?\s*c\s*(yellow|red|blue|green)\s*(?:no\.?\s*)?(?:#\s*)?(\d+)/gi,"$1 $2").replace(/\b(yellow|red|blue|green)\s*(?:no\.?\s*)?#?\s*(\d+)/gi,"$1 $2"));
  const at=k=>byCode.get(String(k))||byName.get(plain(String(k)));
  const tokens=s=>s.split(" ").filter(Boolean);
  function add(name,code="",role="Food additive",use="",other=[],allergy="",refs="types"){
    let r=(code?byCode.get(code):null)||byName.get(plain(name));
    if(!r){
      r={name,code,role,use,names:[name],allergy,sources:[],rules:{},level:"unknown"};
      db.push(r);byName.set(plain(name),r);
    }
    if(code){byCode.set(code,r);r.names.push("E"+code,"INS "+code);if(!r.code)r.code=code}
    r.names.push(...other.filter(Boolean));r.sources.push(...tokens(refs));return r;
  }
  const rule=(r,market,title,info,source,kind="listed")=>{
    if(!r)throw Error("Missing entry for "+market+" "+source);
    r.rules[market]={title,info,source,kind};r.sources.push(source);
  };
  const use={
    "Colour":"Changes or restores a food’s colour. Its permitted uses depend on the product.",
    "Preservative":"Helps prevent spoilage or other unwanted changes during storage.",
    "Antioxidant":"Slows oxidation that can change flavour, colour or the quality of fats.",
    "Emulsifier":"Helps ingredients such as water and oil stay mixed.",
    "Acidity regulator":"Helps control acidity, which can affect flavour and stability.",
    "Flavour enhancer":"Strengthens or rounds out an existing taste in foods such as sauces and seasonings.",
    "Sweetener":"Provides sweetness in foods such as confectionery, drinks or desserts.",
    "Texture agent":"Can help thicken, gel or stabilise a mixture, depending on the recipe.",
    "Modified starch":"A starch modified for properties such as thickening and stability during processing.",
    "Glazing agent":"Provides a surface coating or shine.",
    "Packaging gas":"Used during packaging or dispensing. Its exact role depends on the product.",
    "Anti-caking agent":"Helps dry ingredients stay free-flowing.",
    "Flavouring":"Used in a flavour system to create, modify or carry taste or aroma.",
    "Spice":"Used as a seasoning for taste and aroma.",
    "Food additive":"Listed for a technological use in food. The precise purpose depends on the formulation."
  };
  function role(code){
    const x=parseInt(code,10);
    if(x<200)return "Colour";
    if([420,421].includes(x)||x>=950&&x<=969)return "Sweetener";
    if(x>=1400&&x<=1452)return "Modified starch";
    if(x>=620&&x<=635)return "Flavour enhancer";
    if([422,900,920,927,1103].includes(x))return "Food additive";
    if(x>=938&&x<=949)return "Packaging gas";
    if(x>=901&&x<=914)return "Glazing agent";
    if(x>=535&&x<=559)return "Anti-caking agent";
    if(x===322||x>=432&&x<=436||x>=470&&x<=495)return "Emulsifier";
    if(x>=400&&x<=469)return "Texture agent";
    if(x>=300&&x<=321||[392,586].includes(x))return "Antioxidant";
    if(x>=200&&x<=252||x>=280&&x<=285||x===1105)return "Preservative";
    if([260,261,262,263,264,270,296,297].includes(x)||x>=325&&x<=357||x>=500&&x<=504)return "Acidity regulator";
    return "Food additive";
  }
  function additive(k,name,src){
    const [label,...other]=name.split(/;\s*/);
    const u=role(k),r=add(label.replace(/\s+\((BHA|BHT|TBHQ)\)$/,""),k,u,use[u],[label,...other],"",src+" types");return r;
  }
  for(const row of initial){
    const [name,k,fn,desc,alias,allergy]=row;
    add(name,k,fn,desc,alias.filter(x=>!["vanillin","glucose syrup","liquid glucose","high fructose corn syrup","hfcs","soybean oil"].includes(x)),allergy,allergy?"all ukall":k?"types":"types inFood");
  }
  for(const [k,name] of data.uk){
    const r=additive(k,name,"uk");r.isE=true;
    rule(r,"GB","Listed with conditions","The UK list covers England and Wales. Check the food category and limits.","uk");
  }
  for(const k of data.e){
    const r=at(k);if(!r)continue;
    r.isE=true;
    rule(r,"EU","Listed in Annex II","Check the specific food category and conditions of use in the EU list.","eu");
  }
  for(const k of ["160bi","160bii","101ii","420ii","965ii","553aii"])rule(at(k),"EU","Listed under a group","See the parent entry and food-specific conditions in Annex II.","eu");
  rule(at("161g"),"EU","Special restriction","Excluded from the food categories in Parts D and E of Annex II. See the specific footnote.","eu","restriction");
  const india=(r,group)=>rule(r,"IN",group?"Listed in an additive group":"Listed for specific uses",group?"FSSAI lists this substance within a group. Combined limits, notes and eligible foods matter.":"FSSAI Appendix A gives food-specific conditions and limits. Check the exact category and notes.","ind");
  for(const [k,name] of Object.entries(data.i)){
    const r=at(k)||additive(k,name,"ind");india(r,false);
  }
  for(const k of data.grIndia.concat(["249","250"]))india(at(k),true);
  for(const [k,name] of data.an){
    const r=at(k)||additive(k,name,"anz");
    for(const place of ["AU","NZ"])rule(r,place,"Listed with conditions","Schedule 16 groups this additive. Schedule 15 and the food standard determine where and how much can be used.","anz");
  }
  pantry(add,at);
  for(const s of data.sp){
    const n=s.replace(/\s*\([^)]*\)/g,"").replace(/^([^,]+), (black|white|red|cayenne|star|sweet|common|bush)$/i,"$2 $1").trim();
    if(/^(mustard|celery|almond|wheat|soy)/i.test(n))continue;
    const label=n.charAt(0).toUpperCase()+n.slice(1).replace(/\bPepper$/,"pepper");
    const r=add(label,"","Spice",use.Spice,[s],"","ussp");
    rule(r,"US","Seasoning use","Recognised for the specified spice or seasoning use. The plant part and preparation matter.","ussp");
  }
  const nameIndex=new Map();
  function index(r){for(const n of r.names){const key=plain(n);if(!nameIndex.has(key)||n===r.name)nameIndex.set(key,r)}}
  db.forEach(index);
  for(const [fl,n,cas,je,limit,foot,authority] of data.ef){
    const r=byName.get(plain(n))||add(n,"","Flavouring",use.Flavouring,[],"","fl");
    if(!r.fl)r.fl=fl;r.names.push("FL "+fl,fl);
    (r.flavours??=[]).push({fl,cas,je,limit,foot,authority});
    if(cas){r.cas=cas;r.names.push(cas,"CAS "+cas)}
    if(je){r.je=je;r.names.push("JECFA "+je)}
    if(!r.rules.EU)rule(r,"EU",limit?"Specific restrictions":"Listed for flavouring","FL "+fl+" in the EU flavouring list dated 16 February 2026. "+(limit?"Check column 7 for conditions. ":"Specifications and general use rules apply. ")+(foot?"This entry has an evaluation footnote.":""),"fl",limit?"restriction":"listed");
    else r.sources.push("fl");
    index(r);
  }
  for(const [n,...other] of data.us){
    if(!n||n.length<3)continue;
    const r=nameIndex.get(plain(n))||add(n,"","Flavouring",use.Flavouring,[],"","usfl");
    r.names.push(...other);
    rule(r,"US","Specified flavour use","Listed for flavouring or use as an adjuvant at the minimum amount needed under good manufacturing practice. Specific conditions may apply.","usfl");index(r);
  }
  for(const n of data.gu){
    const r=nameIndex.get(plain(n))||add(n,"","Flavouring",use.Flavouring,[],"","usgr");
    rule(r,"US","Specified flavour use","Recognised for intended flavour use under good manufacturing practice.","usgr");index(r);
  }
  for(const [src,list] of Object.entries(data.ca)){
    for(const n of list){
      const r=nameIndex.get(plain(n));
      if(!r||!r.code&&!r.fl)continue;
      rule(r,"CA","Permitted for listed uses","The Canadian list specifies eligible foods, uses and conditions.",""+src);
    }
  }
  for(const n of data.jp){
    const r=nameIndex.get(plain(n));
    if(!r||!r.code&&!r.fl)continue;
    rule(r,"JP","Designated additive","Listed in the March 2024 English register. Check newer standards and use limits.","jpn");
  }
  for(const k of ["102","110","129","132","133","127","143","621"])rule(at(k),"JP","Designated additive","March 2024 register. "+(k==="102"?"In Japan the name is Food Yellow No. 4. ":"")+"National numbering and use limits differ.","jpn");
  for(const k of ["102","104","110","122","124","129"]){
    for(const m of ["GB","EU","NI"])rule(at(k),m,"Warning label","Permitted for certain uses. Many foods require a warning about possible effects on activity and attention in children. Exceptions apply.",m==="GB"?"ukwarn":"euWarn","warning");
  }
  for(const [k,s] of Object.entries({102:"yellow",110:"74.706",129:"74.340",132:"74.102",133:"74.101",143:"74.203"})){
    rule(at(k),"US","Certified colour","Federal rules specify certification, use and labelling requirements. Voluntary phase-out pledges are separate. Check state rules as well.",s);at(k).sources.push("usdy");
  }
  rule(at("102"),"BR","Name required","ANVISA requires the full colour name on the ingredient list. Check the category for use limits.","br","warning");
  rule(at("102"),"CN","Food-specific restriction","GB 2760 guidance excludes this colour from wheat flour products such as steamed buns.","cn","restriction");
  rule(at("127"),"US","Withdrawal ordered","US food manufacturers have until 15 January 2027 to reformulate. Earlier stock may remain on shelves.","red3","restriction");
  rule(at("924"),"IN","Prohibited","FSSAI prohibits potassium bromate as an additive in food.","brom","ban");
  rule(at("924"),"CA","Prohibited","Canada removed potassium bromate from its permitted food additives in 1994.","canBr","ban");
  rule(at("171"),"EU","Prohibited","EU authorisation for use as a food additive was withdrawn in 2022.","tiLaw","ban");
  rule(at("171"),"NI","Prohibited in manufacture","Use in food manufacture is prohibited. Specific arrangements apply to goods moved from Great Britain.","uk","ban");
  rule(at("171"),"US","Permitted with limits","FDA food colour specifications include a 1% limit by food weight.","tiUS");
  rule(at("443"),"US","Prohibited","FDA revoked food authorisation. The compliance deadline passed in August 2025.","bvo","ban");
  rule(at("952"),"US","Prohibited","Federal rules treat food containing cyclamate as adulterated.","189.135","ban");
  rule(at("320"),"US","Permitted with limits","Selected uses and maximum amounts are specified. FDA announced a reassessment in 2026.","172.110");
  rule(at("211"),"US","Permitted with limits","Good manufacturing practice applies. The rule describes current use up to 0.1% in food.","184.1733");
  rule(at("202"),"US","Specified uses","Recognised under good manufacturing practice for the intended use.","182.3640");
  rule(at("330"),"US","Specified uses","Manufacturing specifications and good manufacturing practice apply.","184.1033");
  rule(at("621"),"US","Recognised for food use","FDA considers added MSG generally recognised as safe and requires it to be named on the label.","msg");
  for(const k of ["950","951","954","955","961","969"])rule(at(k),"US",k==="951"?"PKU statement required":"Approved uses","FDA specifies approved uses. "+(k==="951"?"The label must alert people with PKU to phenylalanine.":"Check the conditions for each food."),"sweet",k==="951"?"warning":"listed");
  evidence(db,at,rule);
  const extras={Cumin:"Jeera",Coriander:"Dhania",Ginger:"Adrak",Fenugreek:"Methi",Cardamom:"Elaichi",Turmeric:"Haldi",Saffron:"Kesar",Peanuts:"Peanut butter|groundnut paste",Lecithins:"Soya lecithin|Soy lecithin|Sunflower lecithin|Egg lecithin",Water:"Drinking water|Packaged drinking water",Flavouring:"Added flavour|nature identical flavouring substances|natural flavouring substances|artificial flavouring substances"};
  for(const [k,v] of Object.entries(extras))if(at(k))at(k).names.push(...v.split("|"));
  for(const r of db){
    r.names=[...new Set(r.names.filter(x=>x&&x.length<290))];
    r.sources=[...new Set(r.sources.filter(Boolean))];
    for(const src of r.sources)if(!sources[src])throw Error(r.name+" missing source "+src);
    if(!r.verdict)r.verdict="No verified safety assessment in this guide for this use. The amount, food type and personal sensitivities matter.";
    r.keys=[...new Set(r.names.map(norm).filter(Boolean))];
    r.display=r.code==="924"?"INS 924a":r.code?(r.isE?"E":"INS ")+r.code:r.fl?"FL "+r.fl:"";
  }
  const dictionary=new Map(),byFirst=new Map();
  function put(key,row,force){
    if(!key||(!force&&dictionary.has(key)))return;
    dictionary.set(key,row);
  }
  for(const r of db)for(const k of r.keys)put(k,r,false);
  for(const r of db)put(norm(r.name),r,true);
  for(const [key,row] of byCode)put("e"+key,row,true);
  for(const [k,r] of dictionary){
    let first=k.split(" ")[0];if(!byFirst.has(first))byFirst.set(first,[]);
    byFirst.get(first).push([k,r,k.split(" ").length]);
  }
  for(const terms of byFirst.values())terms.sort((a,b)=>b[2]-a[2]);
  const alphabetical=db.slice().sort((a,b)=>a.name.localeCompare(b.name,"en",{numeric:true}));
  const codeKey=s=>/^\d{3,4}[a-z]*$/.test(s)?"e"+s:s;
  function search(q="",partial=false){
    const s=codeKey(norm(q).replace(/^e(\d{3,4}[a-h]?) ([ivx]+)$/,"e$1$2"));if(!s)return q.trim()?[]:alphabetical;
    const exact=dictionary.get(s);if(exact&&!partial)return [exact];
    if(!partial&&/^e\d{3,4}/.test(s)&&!exact)return [];
    const start=[],within=[],role=[];
    for(const r of alphabetical){
      if(r===exact)continue;
      if(r.keys.some(k=>k.startsWith(s)))start.push(r);
      else if(s.length>2&&!/^e\d/.test(s)&&r.keys.some(k=>k.includes(s)))within.push(r);
      else if(s.length>2&&plain(r.role).includes(s))role.push(r);
    }
    return [...(exact?[exact]:[]),...start,...within,...role];
  }
  function edits(a,b){
    let prev=Array.from({length:b.length+1},(_,i)=>i),last;
    for(let i=1;i<=a.length;i++){
      const row=[i];
      for(let j=1;j<=b.length;j++){
        row[j]=Math.min(prev[j]+1,row[j-1]+1,prev[j-1]+Number(a[i-1]!==b[j-1]));
        if(i>1&&j>1&&a[i-2]===b[j-1]&&a[i-1]===b[j-2])row[j]=Math.min(row[j],last[j-2]+1);
      }
      last=prev;prev=row;
    }
    return prev[b.length];
  }
  function suggest(raw){
    const q=norm(raw);if(q.length<4||q.length>48||/\d/.test(q))return [];
    const best=new Map(),n=q.length<7?1:2;
    for(const [s,r] of dictionary){
      if(s[0]!==q[0]||Math.abs(s.length-q.length)>n||/\d/.test(s))continue;
      const d=edits(q,s);if(d&&d<=n)best.set(r,Math.min(d,best.get(r)||3));
    }
    return [...best].sort((a,b)=>a[1]-b[1]).slice(0,3).map(x=>x[0]);
  }
  function analyse(raw){
    const entries=new Map(),unknown=new Set();
    const push=(r,match)=>{if(!r)return;if(!entries.has(r))entries.set(r,new Set());entries.get(r).add(match)};
    let clean=raw.replace(/^[\s]*ingredients?\s*(?:list)?\s*[:–-]?\s*/i,"").replace(/([A-Za-z])-\r?\n([a-z])/g,"$1$2").replace(/\b(?:contains?|may contain)\s*:/ig,",").replace(/\d+(?:[.,]\d+)?\s*%/g," ").replace(/\b(?:colou?rs?|preservatives?|flavou?r enhancers?|acidity regulators?|emulsifiers?|stabili[sz]ers?|sweeteners?|thickeners?|antioxidants?|raising agents?|additives?|e|ins)\s*[:(\[]*\s*(\d{3,4}[a-z]?(?:\([ivx]+\))?(?:\s*[,/ &+]+\s*\d{3,4}[a-z]?(?:\([ivx]+\))?)*)\b(?![.%]\d)/gi,(m,nums)=>m.slice(0,-nums.length).replace(/^(e|ins)\b/i,"")+nums.replace(/\d{3,4}/g,x=>" E"+x));
    clean=clean.replace(/\bflavou?r enhancers?\b/gi," ");
    if(!clean.includes(","))clean=clean.replace(/\n+/g,",");else clean=clean.replace(/\s*\n\s*/g," ");
    for(const rawItem of clean.split(/(?<!\d),|,(?!\d)|[;•|]+/).flatMap(x=>/\d,\d/.test(x)&&!dictionary.has(norm(x))?x.split(","):[x])){
      const direct=dictionary.get(codeKey(norm(rawItem)));
      let words=norm(rawItem).split(" ").filter(Boolean);if(!words.length)continue;
      if(direct){push(direct,rawItem.trim())}
      if(/\b(soy|soya|soybean|egg)\s+lecithins?\b/i.test(rawItem))push(at(/egg/i.test(rawItem)?"Egg":"Soy"),rawItem.trim());
      if(direct)continue;
      let unused=[],found=false;
      for(let i=0;i<words.length;){
        const w=words[i];let hit;
        if(w==="milk"&&i&&["hemp","almond","oat","coconut","rice","pea","soy","soya","cashew","hazelnut"].includes(words[i-1])){i++;continue}
        for(const t of byFirst.get(w)||[]){
          if(t[2]+i>words.length)continue;
          if(words.slice(i,i+t[2]).join(" ")===t[0]){hit=t;break}
        }
        if(hit){
          push(hit[1],hit[0]);found=true;i+=hit[2];continue;
        }
        if(/^e\d{3,4}[a-z]*$/.test(w))unknown.add(w.toUpperCase());
        else if(!/^(?:and|or|with|the|of|may|contain|contains|traces|less|than|ingredients?|list|added|permitted|processed|includes?|also|natural|artificial|identical|class|ii|additives?|colors?|colou?ring|agents?|preservatives?|stabili[sz]ers?|flavou?rings?|enhancers?|acidity|regulators?|emulsifiers?|antioxidants?|raising|thickeners?|sweeteners?|g|mg|ml|kg|percent|\d+)$/.test(w))unused.push(w);
        i++;
      }
      if(unused.length||(!found&&!words.some(w=>/^e[0-9]/.test(w))&&!/^(?:may contain|contains|and|of|emulsifiers?|preservatives?|colors?|acidity regulators?|stabili[sz]ers?|flavor enhancers?|ingredients?)$/.test(words.join(" "))))unknown.add(found?unused.join(" "):rawItem.trim().slice(0,170));
    }
    return {entries:[...entries].map(([item,hits])=>({item,hits:[...hits]})),unknown:[...unknown].filter(Boolean)};
  }
  const level=(r,m)=>r.rules[m]?.kind==="ban"?"ban":r.level;
  return {db,markets,levels,level,analyse,search,suggest,at,sources,allergens:[...new Set(db.map(x=>x.allergy).filter(Boolean))].sort()};
})();
if(typeof module!=="undefined")module.exports=Guide;
