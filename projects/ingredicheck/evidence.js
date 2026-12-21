"use strict";
// Editorial readings of the cited decisions. No dose is inferred from a package.
function applyEvidence(db,at,rule){
  const set=(keys,level,verdict,effects,long,who,adi,refs,swap="",origin="")=>{
    for(const key of keys.split("|")){
      const r=at(key);if(!r)throw Error("Missing profile "+key);
      Object.assign(r,{level,verdict,effects,long,who,adi,swap,origin});
      r.sources.push(...refs.split(" "));
    }
  };
  const common=(r,level,verdict,effects,long,who,refs,swap="")=>{
    Object.assign(r,{level,verdict,effects,long,who,swap,group:true});
    r.sources.push(...refs.split(" "));
  };
  for(const r of db){
    const k=r.name;
    if(["Fruit","Vegetable","Pulse","Grain","Nut or seed"].includes(r.role)||["Rice","Oats","Corn","Tomato","Onion","Garlic"].includes(k)){
      common(r,"low","This food group can be part of a varied diet. Preparation, added sugar and salt matter.","","","Check the complete label for allergies and cross-contact.","diet inFood");
    }
    if(["Sugar","Glucose","Fructose","Honey"].includes(k)||r.role==="Sugar or syrup"){
      common(r,"caution","Check total added or free sugars across foods and drinks. A label name gives no quantity.","","Frequent exposure to free sugars contributes to tooth decay. Excess intake can contribute to unhealthy weight gain.","","diet dental","Compare unsweetened versions and the sugars per serving.");
    }
    if(r.role==="Oil or fat"||k==="Vegetable oil"){
      common(r,"caution","Check saturated fat and serving size. The type of fat matters.","","Replacing saturated fats with unsaturated fats can reduce cardiovascular risk.","","diet fat","Compare saturated fat on similar products.");
    }
    if(r.allergy){
      common(r,"caution","This is an allergen term. Confirm the source and avoid your known allergens.","In people with an allergy, reactions can include hives, vomiting, swelling or trouble breathing. Severe reactions are an emergency.","An allergy can trigger anaphylaxis. A name on a package cannot predict who will react.","People with a relevant allergy should check the label and any cross-contact information. Follow your allergy plan.","all ukall");
      if(r.allergy==="Milk"){
        r.sources.push("milk");
        r.effects+=" Lactose intolerance is different. Lactose may cause gas, cramps or diarrhoea in people who cannot digest it well.";
        r.who="Check for milk proteins if you have a milk allergy. A lactose-free statement alone cannot rule them out.";
      }
      if(r.allergy==="Wheat / gluten"){
        r.sources.push("glut","celiac");
        r.long="Gluten can damage the small intestine in people with coeliac disease. Wheat allergy is a separate condition.";
        r.who="Check the specific grain, gluten-free statement and cross-contact warnings. A grain term alone cannot identify a wheat allergy risk.";
      }
    }
    if(r.isE&&r.rules.EU&&!r.verdict){
      r.sources.push("EUadd");
      r.verdict="The EU assesses additives for specific uses. Check this additive’s conditions for the food category. The label does not show whether those conditions are met.";
    }
    if(r.flavours){
      r.sources.push("EUfl","fla");
      r.assessment=r.flavours.map(({fl,authority,foot,limit,je,cas})=>{
        const refs=["FL "+fl,cas?"CAS "+cas:"",je?"JECFA "+je:"",authority].filter(Boolean).join(" · ");
        return refs+". "+(foot?"Evaluation footnote "+foot+" flags additional data or assessment. Check the latest decision.":"The February 2026 register identifies the evaluating body and shows no evaluation footnote for this entry.")+(limit?" Column 7 has specific restrictions.":"");
      }).join(" ");
      if(!r.verdict)r.verdict="This substance is listed in the EU for flavour use under specific conditions. An assessment for flavouring does not cover concentrated material or other uses.";
    }
    if((r.sources.includes("usfl")||r.sources.includes("usgr"))&&!r.code&&r.role==="Flavouring"){
      r.sources.push("fdas");
      r.verdict=r.sources.includes("usgr")?"US rules recognise the intended flavouring use as safe under good manufacturing practice. Other uses or doses need separate evidence.":"US rules allow this flavour ingredient at the minimum amount needed for its intended effect under good manufacturing practice. The rule covers only the specified use.";
    }
    if(r.sources.includes("ussp")&&!r.allergy) {
      r.sources.push("fdas");
      r.verdict="US rules recognise this seasoning as safe for the specified culinary use. Check the plant part and preparation. This finding cannot be extended to concentrated extracts.";
    }
  }
  set("102","caution",
    "JECFA found no health concern at estimated dietary exposures, including in children. A small group of people can still react.",
    "Rare reactions include itching and hives. Sensitive people may react even within the acceptable daily intake.",
    "EFSA found no evidence of cancer in the long-term studies it reviewed. Studies of colour mixtures cannot isolate tartrazine as the cause of a change in behaviour.",
    "Many UK and EU foods with this colour require a warning about possible effects on children’s activity and attention. People who have reacted to Yellow 5 should check for all its names.",
    "JECFA (2016) · 0–10 mg/kg body weight per day. EFSA (2009) · 7.5 mg/kg body weight per day. These are separate assessments.",
    "tar tarE tarF euWarn ukwarn yellow","Look for an equivalent product without added yellow colour.","Synthetic azo colour · CAS 1934-21-0");
  set("924","review","Check the exact flour treatment and where the food is sold. India and Canada prohibit this food additive.",
    "A label cannot predict symptoms or the residual amount after baking.",
    "IARC classed it as possibly carcinogenic to humans (Group 2B). Rats developed tumours, including kidney tumours. Human evidence was inadequate.",
    "If it appears on food sold in a market that prohibits it, verify the label with the seller or food authority before use.","","iarc brom canBr","Look for unbromated flour.","Oxidising flour treatment");
  set("171","review","EFSA could not establish a safe daily intake for food use. The EU withdrew authorisation as a food additive.",
    "The EFSA concern relates to possible damage to genetic material. It does not predict an immediate reaction.",
    "EFSA could not rule out DNA damage from the particles. This finding cannot establish individual cancer risk from a food.",
    "Check the rule where the product is sold. Food, medicine and cosmetic uses are regulated separately.",
    "EFSA could not establish an acceptable daily intake in its 2021 assessment.","ti tiLaw tiUS","Compare products without added white colour.","Inorganic pigment · TiO₂");
  set("443","review","The US revoked authorisation for BVO in food. Check the label and local rules.","","FDA concluded the intended use could no longer be considered safe after reassessing the available data.","","","bvo","Choose a drink that does not list brominated vegetable oil.");
  set("320","review","Some food uses have limits. The US FDA announced a reassessment in February 2026.","",
    "The US National Toxicology Program identified a potential cancer hazard based on animal studies. A hazard classification alone cannot establish a person’s risk from food.",
    "Check the food category and amount if you are monitoring intake.","EFSA (2011) · 1 mg/kg body weight per day.","bha bhaE","Compare products using tocopherols to slow oxidation.","Synthetic antioxidant");
  set("321","caution","EFSA established a daily intake limit for BHT. A label cannot measure total exposure.","","EFSA considered effects seen in animal studies when setting its limit. These studies do not establish symptoms at usual food exposures.","","EFSA (2012) · 0.25 mg/kg body weight per day.","bhtE");
  set("210|211|212|213","caution","Benzoates are used at regulated levels. The ingredient name alone cannot show whether a limit was exceeded.","",
    "In some drinks containing benzoates and vitamin C or erythorbic acid, heat and light can favour trace benzene formation. Finding both on a label cannot establish that benzene formed.",
    "The combination is relevant to certain drink formulations. It does not imply a need to avoid foods containing vitamin C.",
    "EFSA (2016) · 5 mg/kg body weight per day for the group, expressed as benzoic acid.","ben benE","If avoiding benzoates, check for codes 210 to 213.");
  set("200|202","low","EFSA evaluated sorbic acid and potassium sorbate together. The reference intake applies to their combined contribution.","","The group limit includes an uncertainty factor based on reproductive toxicity studies in animals.","","EFSA (2019) · 11 mg/kg body weight per day for the group, expressed as sorbic acid.","sorb");
  set("220|221|222|223|224|226|227|228","caution","Sulphites can trigger reactions in sensitive people. Check both the ingredient list and allergen declaration.",
    "Wheezing, difficulty breathing and other allergy-like symptoms can occur in sulphite-sensitive people.",
    "EFSA flagged uncertainty for people with high intakes. Animal evidence included effects on the nervous system, with limited human data.",
    "Particularly relevant for people with sulphite sensitivity, including some people with asthma.","EFSA withdrew its temporary group intake value in 2022 because the evidence was insufficient.","sul sulCa ukall","Check for both sulphite and sulfite spellings.");
  for(const x of ["220","221","222","223","224","226","227","228"])at(x).allergy="Sulphites";
  for(const type of ["nitrite","nitrate"]){
    const nit=type==="nitrite";
    set(nit?"249|250":"251|252","caution","Permitted uses and amounts depend on the food. Total exposure includes other dietary sources.",
      "High nitrite exposure can reduce the ability of blood to carry oxygen. Part of dietary nitrate converts to nitrite.",
      "Nitrite can contribute to formation of nitrosamines, some of which can cause cancer. This label cannot establish the amount formed.",
      "Exposure per kilogram can be higher in children. A total diet assessment would need quantities.",
      "EFSA (2017) · "+(nit?"0.07":"3.7")+" mg of "+type+" ion/kg body weight per day.","nit");
  }
  set("620|621|622|623|624|625","caution","EFSA set a combined limit for added glutamates. FDA recognises added MSG for food use.",
    "Some sensitive people reported brief headache, tingling or flushing after a large dose of MSG without food. These findings concern MSG specifically.",
    "EFSA found that high consumers could exceed its group reference level. An ingredient list cannot measure exposure.",
    "Check how much seasoning is used across the day if you have a known sensitivity.","EFSA (2017) · 30 mg/kg body weight per day for added glutamates, expressed as glutamic acid.","glu msg");
  set("951","caution","JECFA retained its daily limit in 2023. People with phenylketonuria (PKU) need to avoid or restrict phenylalanine.",
    "Aspartame supplies phenylalanine, which people with PKU have difficulty processing.",
    "IARC classified it as possibly carcinogenic on limited evidence. JECFA found no convincing reason to change its intake limit at the exposures assessed.",
    "PKU requires individual guidance, including during pregnancy. Check for the phenylalanine declaration.",
    "JECFA (2023) · 0–40 mg/kg body weight per day. US FDA · 50 mg/kg body weight per day.","aspart sweet","Compare unsweetened alternatives.");
  set("962","caution","Contains aspartame. Check the phenylalanine declaration.","People with PKU have difficulty processing phenylalanine.","","People with phenylketonuria must follow their prescribed restrictions.","","sweet");
  for(const [k,amount] of Object.entries({950:15,954:15,955:5,961:0.3,969:32.8})){
    set(k,"low","FDA considers the specified sweetener uses safe under their approved conditions.","",k==="954"?"The bladder cancer findings in rats were not supported by subsequent human studies reviewed by FDA.":"","The amount per serving is needed to estimate total daily intake.","US FDA · "+amount+" mg/kg body weight per day, expressed for the sweetener.","sweet");
  }
  set("952","review"," US food rules prohibit cyclamate. Other markets allow selected uses with conditions.".trim(),"","","Check local rules for this specific sweetener.","","189.135");
  set("420|420ii|421|953|965|965ii|966|967|968","caution","Sugar alcohols can cause digestive symptoms. Effects vary with the type, amount and individual.","Larger quantities can cause bloating, gas or diarrhoea.","","Consider the combined amount from different sugar-free products if you are sensitive.","","poly");
  set("104|110|122|124|129","caution","UK and EU labelling rules flag this colour on many foods. Exceptions apply.",
    "Mixtures of some colours have been associated with changes in activity and attention in some children.",
    "Studies of mixtures cannot establish the effect of an individual colour in a specific child.",
    "Check the colour warning and discuss persistent symptoms with a qualified clinician.","","ukwarn euWarn tarE","Compare products without added colour.");
  at("110").adi="EFSA (2014) · 4 mg/kg body weight per day.";at("110").sources.push("sunset");
  at("129").adi="JECFA · 0–7 mg/kg body weight per day.";at("129").sources.push("red40");
  set("100","low","JECFA established a reference intake for curcumin as a food colour.","","","A food-colour assessment does not cover concentrated supplements.","JECFA · 0–3 mg/kg body weight per day.","cur","","Yellow pigment from turmeric");
  set("133","low","JECFA set a daily reference intake for Brilliant Blue FCF.","","","","JECFA · 0–6 mg/kg body weight per day.","blue");
  set("127","review","FDA issued a withdrawal order for Red 3 in food with a reformulation deadline of 15 January 2027.","","FDA reports thyroid tumours in male rats at high doses through a mechanism that does not occur in humans.","Check where and when the product was made. Earlier stock can remain on shelves.","","red3");
  set("338|339|340|341|343|450|451|452","caution","Total phosphorus from food and additives matters. The intake value includes natural dietary sources.","","EFSA identified groups whose total phosphorus intake may exceed its reference level.","This reference value does not cover moderate to severe impairment of kidney function. Follow individual clinical guidance if relevant.","EFSA (2019) · 40 mg of phosphorus/kg body weight per day for the group from all sources.","phos");
  set("432|433|434|435|436","caution","EFSA assessed the five polysorbates as a group. Exposure depends on the combined amount.","","The group limit was based on studies with a margin for uncertainty.","","EFSA (2015) · 25 mg/kg body weight per day for the group.","poly80");
  set("407|407a","review","EFSA identified gaps in the evidence for food-grade carrageenan and processed Eucheuma seaweed.","","EFSA noted uncertainty in the available exposure and toxicology data. Food-grade carrageenan and degraded forms should be distinguished.","","EFSA described 75 mg/kg body weight per day as temporary in 2018. This guide has not confirmed a current value.","car","","Seaweed-derived ingredient");
  for(const [keys,source] of [["300|301|302","asc"],["322","lec"],["412","guar"],["414","gum"],["415","xan"],["440","pec"],["460|461|462|463|464|465|466|468|469","cell"],["1404|1410|1412|1413|1414|1420|1422|1440|1442|1450|1451|1452","mod"]]){
    set(keys,"low","EFSA found no safety concern for the general population at the uses and exposure levels it assessed.",
      source==="guar"?"Guar gum was generally well tolerated by adults in the studies EFSA reviewed.":"",
      "",source==="lec"?"The general assessment covered people over one year old. Lecithin can come from soy, egg or sunflower. Verify the source if allergic.":"Special infant formulas and medical foods may require separate assessment.",
      "EFSA did not require a numerical daily intake for these assessed uses.",source);
  }
  set("330","low","JECFA did not set a numerical limit for the assessed use as an additive.","","","The amount used and product formulation still matter.","JECFA · No numerical limit specified for this use.","cit");
  set("Vanillin","low","JECFA found no safety concern at estimated intake as a flavouring.","","","","JECFA · 0–10 mg/kg body weight per day.","van","Look for vanilla extract if you prefer that source.");
  set("Caffeine","caution","Total caffeine from all sources matters. Check the amount in the serving.","Can disrupt sleep, especially when consumed close to bedtime.","","EFSA treats pregnancy, children and adolescents separately. Its pregnancy assessment considered up to 200 mg daily from all sources.","","caf");
  at("Caffeine").use="A stimulant that also contributes a bitter taste to some beverages.";
  set("422","caution","UK guidance highlights high glycerol intake from slush ice drinks in young children.","High intake from slush drinks can cause headaches and nausea.","","The UK Food Standards Agency advises against glycerol-containing slush drinks for children under seven.","","uk ukwarn");
  set("Water","low","Safe drinking water is suitable as a food ingredient. A label cannot show water quality.","Contaminated water can cause diarrhoeal illness. The presence of water in a list does not imply contamination.","","","","water");
  set("Oats|Oat flour|Oat bran|Oat flakes","caution","Oats can be part of a varied diet. Check for gluten cross-contact if you have coeliac disease.","","Cross-contact with wheat, rye or barley can introduce gluten.","People with coeliac disease should check for a gluten-free label and ask their clinician about oats.","","diet celiac");
  set("Honey","caution","Keep honey out of the diet of babies under 12 months.","Infants can develop botulism after exposure to spores in honey.","Honey contributes free sugars. Repeated exposure can contribute to tooth decay.","Babies under one year.","","honey dental");
  set("Salt","caution","Check sodium on the nutrition panel. Include sodium from other ingredients and foods.","","High sodium intake can increase blood pressure and cardiovascular risk.","People advised to limit sodium should follow their clinician’s guidance.","","na diet","Compare sodium per 100 g across similar products.");
  at("Tartrazine").order=1;
}
if(typeof module!=="undefined")module.exports=applyEvidence;
