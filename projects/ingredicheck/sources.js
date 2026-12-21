"use strict";
const Sources={
  "uk": [
    "UK FSA · Approved additives",
    "https://www.gov.uk/government/publications/approved-additives-and-e-numbers/approved-additives-and-e-numbers"
  ],
  "ukwarn": [
    "UK FSA · Colour warnings",
    "https://www.food.gov.uk/print/pdf/node/279#page=2"
  ],
  "eu": [
    "EU · Additives, Annex II",
    "https://eur-lex.europa.eu/eli/reg/2008/1333/2026-08-18/eng/pdf#page=27"
  ],
  "fl": [
    "EU · Flavourings, Annex I",
    "https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=CELEX%3A02008R1334-20260216"
  ],
  "usfl": [
    "US · 21 CFR 172.515",
    "https://www.law.cornell.edu/cfr/text/21/172.515"
  ],
  "usgr": [
    "US · 21 CFR 182.60",
    "https://www.law.cornell.edu/cfr/text/21/182.60"
  ],
  "ussp": [
    "US · 21 CFR 182.10",
    "https://www.law.cornell.edu/cfr/text/21/182.10"
  ],
  "ind": [
    "FSSAI · Appendix A",
    "https://www.fssai.gov.in/upload/uploadfiles/files/Appendix%20A%284%29.pdf"
  ],
  "jpn": [
    "Japan · Designated list via FFCR",
    "https://ffcr.or.jp/en/tenka/lists-of-additives/list-of-designated-additives.html"
  ],
  "anz": [
    "FSANZ · Schedule 16",
    "https://www.legislation.gov.au/F2015L00442/2026-07-01/2026-07-01/text/original/pdf"
  ],
  "canNow": [
    "Health Canada · Colours",
    "https://www.canada.ca/en/health-canada/services/food-nutrition/food-safety/food-additives/lists-permitted/3-colouring-agents.html"
  ],
  "caPres": [
    "Health Canada · Preservatives",
    "https://www.canada.ca/en/health-canada/services/food-nutrition/food-safety/food-additives/lists-permitted/11-preservatives.html"
  ],
  "caSweet": [
    "Health Canada · Sweeteners",
    "https://www.canada.ca/en/health-canada/services/food-nutrition/food-safety/food-additives/lists-permitted/9-sweeteners.html"
  ],
  "caEmuls": [
    "Health Canada · Texture agents",
    "https://www.canada.ca/en/health-canada/services/food-nutrition/food-safety/food-additives/lists-permitted/4-emulsifying-gelling-stabilizing-thickening-agents.html"
  ],
  "caReg": [
    "Health Canada · Acidity regulators",
    "https://www.canada.ca/en/health-canada/services/food-nutrition/food-safety/food-additives/lists-permitted/10-adjusting-agents.html"
  ],
  "caStarch": [
    "Health Canada · Starch treatments",
    "https://www.canada.ca/en/health-canada/services/food-nutrition/food-safety/food-additives/lists-permitted/13-starch-modifying-agents.html"
  ],
  "br": [
    "ANVISA · Colour labels",
    "https://www.gov.br/anvisa/pt-br/centraisdeconteudo/publicacoes/alimentos/perguntas-e-respostas-arquivos/perguntas-frequentes-aditivos.pdf/%40%40download/file#page=34"
  ],
  "cn": [
    "China · GB 2760 guidance",
    "https://www.zhalute.gov.cn/xwzx/bmdt/202505/t20250527_948962.html"
  ],
  "who": [
    "WHO · Food additives",
    "https://www.who.int/news-room/fact-sheets/detail/food-additives"
  ],
  "types": [
    "FDA · Ingredient functions",
    "https://www.fda.gov/food/food-additives-and-gras-ingredients-information-consumers/types-food-ingredients"
  ],
  "diet": [
    "WHO · Healthy diet",
    "https://www.who.int/news-room/fact-sheets/detail/healthy-diet"
  ],
  "inFood": [
    "ICMR–NIN · Food groups",
    "https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf#page=22"
  ],
  "dental": [
    "WHO · Sugar and dental health",
    "https://www.who.int/news-room/fact-sheets/detail/sugars-and-dental-caries/"
  ],
  "hfcs": [
    "FDA · Corn syrup",
    "https://www.fda.gov/food/food-additives-petitions/high-fructose-corn-syrup-questions-and-answers"
  ],
  "all": [
    "FDA · Food allergies",
    "https://www.fda.gov/food/buy-store-serve-safe-food/food-allergies-what-you-need-know"
  ],
  "fsaAll": [
    "FSA · Allergens",
    "https://www.food.gov.uk/business-guidance/allergen-guidance-for-food-businesses"
  ],
  "celiac": [
    "NIDDK · Coeliac disease",
    "https://www.niddk.nih.gov/health-information/digestive-diseases/celiac-disease/eating-diet-nutrition"
  ],
  "milk": [
    "NIDDK · Lactose intolerance",
    "https://www.niddk.nih.gov/health-information/digestive-diseases/lactose-intolerance/symptoms-causes"
  ],
  "honey": [
    "CDC · Infant feeding",
    "https://www.cdc.gov/infant-toddler-nutrition/foods-and-drinks/foods-and-drinks-to-avoid-or-limit.html"
  ],
  "tar": [
    "JECFA · Tartrazine",
    "https://apps.who.int/food-additives-contaminants-jecfa-database/Home/Chemical/3885"
  ],
  "tarE": [
    "EFSA · Tartrazine",
    "https://www.efsa.europa.eu/en/efsajournal/pub/1331"
  ],
  "tarF": [
    "FDA · Colour reactions",
    "https://www.fda.gov/consumers/consumer-updates/how-safe-are-color-additives"
  ],
  "yellow": [
    "US · 21 CFR 74.705",
    "https://www.law.cornell.edu/cfr/text/21/74.705"
  ],
  "red3": [
    "FDA · Red 3 transition",
    "https://www.fda.gov/industry/color-additives/fdc-red-no-3"
  ],
  "red40": [
    "JECFA · Allura Red",
    "https://apps.who.int/food-additives-contaminants-jecfa-database/Home/Chemical/2361"
  ],
  "sunset": [
    "EFSA · Sunset Yellow",
    "https://www.efsa.europa.eu/en/press/news/140715"
  ],
  "cur": [
    "JECFA · Curcumin",
    "https://apps.who.int/food-additives-contaminants-jecfa-database/Home/Chemical/1883"
  ],
  "blue": [
    "JECFA · Brilliant Blue",
    "https://apps.who.int/food-additives-contaminants-jecfa-database/Home/Chemical/3309"
  ],
  "ti": [
    "EFSA · Titanium dioxide",
    "https://www.efsa.europa.eu/en/news/titanium-dioxide-e171-no-longer-considered-safe-when-used-food-additive"
  ],
  "tiUS": [
    "FDA · Titanium dioxide",
    "https://www.fda.gov/industry/color-additives/titanium-dioxide-color-additive-foods"
  ],
  "brom": [
    "FSSAI · Prohibition",
    "https://www.fssai.gov.in/upload/advisories/2018/07/5b52d8d24e4b3Reg-53.pdf"
  ],
  "canBr": [
    "Health Canada · Bromate",
    "https://www.canada.ca/en/environment-climate-change/services/evaluating-existing-substances/proposed-risk-management-approach-for6.html"
  ],
  "iarc": [
    "IARC · Bromate",
    "https://www.inchem.org/documents/iarc/vol73/73-17.html"
  ],
  "bvo": [
    "FDA · BVO withdrawal",
    "https://www.fda.gov/food/food-additives-petitions/brominated-vegetable-oil-bvo"
  ],
  "bha": [
    "FDA · BHA review",
    "https://www.fda.gov/news-events/press-announcements/fda-launches-assessment-bha-common-food-chemical-preservative"
  ],
  "ben": [
    "FDA · Benzoates in drinks",
    "https://www.fda.gov/food/environmental-contaminants-food/questions-and-answers-occurrence-benzene-soft-drinks-and-other-beverages"
  ],
  "benE": [
    "EFSA · Benzoates",
    "https://www.efsa.europa.eu/en/efsajournal/pub/4433"
  ],
  "sorb": [
    "EFSA · Sorbates",
    "https://www.efsa.europa.eu/en/efsajournal/pub/5625"
  ],
  "sul": [
    "EFSA · Sulphites",
    "https://www.efsa.europa.eu/en/news/sulfites-safety-concern-high-consumers-data-lacking"
  ],
  "sulCa": [
    "Health Canada · Sensitivity",
    "https://www.canada.ca/en/health-canada/services/food-nutrition/reports-publications/food-safety/sulphites-priority-allergens.html"
  ],
  "nit": [
    "EFSA · Nitrites and nitrates",
    "https://www.efsa.europa.eu/en/press/news/170615"
  ],
  "glu": [
    "EFSA · Glutamates",
    "https://www.efsa.europa.eu/en/press/news/170712"
  ],
  "msg": [
    "FDA · MSG",
    "https://www.fda.gov/food/food-additives-petitions/questions-and-answers-monosodium-glutamate-msg"
  ],
  "aspart": [
    "WHO · Aspartame",
    "https://www.who.int/news/item/14-07-2023-aspartame-hazard-and-risk-assessment-results-released/"
  ],
  "sweet": [
    "FDA · Sweeteners",
    "https://www.fda.gov/food/food-additives-petitions/aspartame-and-other-sweeteners-food"
  ],
  "poly": [
    "FDA · Sugar alcohols",
    "https://www.accessdata.fda.gov/scripts/InteractiveNutritionFactsLabel/assets/InteractiveNFL_SugarAlcohols_October2021.pdf"
  ],
  "lec": [
    "EFSA · Lecithins",
    "https://www.efsa.europa.eu/en/efsajournal/pub/4742"
  ],
  "xan": [
    "EFSA · Xanthan",
    "https://www.efsa.europa.eu/en/efsajournal/pub/4909"
  ],
  "gum": [
    "EFSA · Acacia",
    "https://www.efsa.europa.eu/en/efsajournal/pub/4741"
  ],
  "guar": [
    "EFSA · Guar gum",
    "https://efsa.onlinelibrary.wiley.com/doi/pdfdirect/10.2903/j.efsa.2017.4669#page=1"
  ],
  "mod": [
    "EFSA · Modified starches",
    "https://efsa.onlinelibrary.wiley.com/doi/10.2903/j.efsa.2017.4911"
  ],
  "poly80": [
    "EFSA · Polysorbates",
    "https://efsa.onlinelibrary.wiley.com/doi/10.2903/j.efsa.2015.4152"
  ],
  "car": [
    "EFSA · Carrageenan",
    "https://efsa.onlinelibrary.wiley.com/doi/full/10.2903/j.efsa.2018.5238"
  ],
  "asc": [
    "EFSA · Ascorbates",
    "https://efsa.onlinelibrary.wiley.com/doi/10.2903/j.efsa.2015.4087"
  ],
  "phos": [
    "EFSA · Phosphates",
    "https://www.efsa.europa.eu/sites/default/files/2024-03/09-specificities-food-supplements-relation-to-exposure-assessment.pdf#page=5"
  ],
  "cit": [
    "JECFA · Citric acid",
    "https://apps.who.int/food-additives-contaminants-jecfa-database/Home/Chemical/3594"
  ],
  "van": [
    "JECFA · Vanillin",
    "https://apps.who.int/food-additives-contaminants-jecfa-database/Home/Chemical/2599"
  ],
  "caf": [
    "EFSA · Caffeine",
    "https://www.efsa.europa.eu/en/topics/topic/caffeine"
  ],
  "euWarn": [
    "EU · Warning labels, Annex V",
    "https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=CELEX%3A02008R1333-20241216#page=360"
  ],
  "fat": [
    "WHO · Dietary fats",
    "https://www.who.int/news-room/questions-and-answers/item/healthy-diet-keys-to-eating-well"
  ],
  "na": [
    "WHO · Sodium",
    "https://www.who.int/tools/elena/interventions/sodium-cvd-adults"
  ],
  "glut": [
    "NIDDK · Coeliac disease",
    "https://www.niddk.nih.gov/health-information/digestive-diseases/celiac-disease/treatment"
  ],
  "cell": [
    "EFSA · Celluloses",
    "https://pubmed.ncbi.nlm.nih.gov/32625652/"
  ],
  "pec": [
    "EFSA · Pectins",
    "https://pubmed.ncbi.nlm.nih.gov/32625540/"
  ],
  "ukall": [
    "UK · Allergens",
    "https://www.gov.uk/understanding-food-labelling/allergen-labelling"
  ],
  "usdy": [
    "FDA · Voluntary dye pledges",
    "https://www.fda.gov/food/color-additives-information-consumers/tracking-food-industry-pledges-remove-petroleum-based-food-dyes"
  ],
  "74.101": [
    "US · 21 CFR 74.101",
    "https://www.law.cornell.edu/cfr/text/21/74.101"
  ],
  "74.102": [
    "US · 21 CFR 74.102",
    "https://www.law.cornell.edu/cfr/text/21/74.102"
  ],
  "74.203": [
    "US · 21 CFR 74.203",
    "https://www.law.cornell.edu/cfr/text/21/74.203"
  ],
  "74.340": [
    "US · 21 CFR 74.340",
    "https://www.law.cornell.edu/cfr/text/21/74.340"
  ],
  "74.706": [
    "US · 21 CFR 74.706",
    "https://www.law.cornell.edu/cfr/text/21/74.706"
  ],
  "172.110": [
    "US · 21 CFR 172.110",
    "https://www.law.cornell.edu/cfr/text/21/172.110"
  ],
  "184.1733": [
    "US · 21 CFR 184.1733",
    "https://www.law.cornell.edu/cfr/text/21/184.1733"
  ],
  "184.1033": [
    "US · 21 CFR 184.1033",
    "https://www.law.cornell.edu/cfr/text/21/184.1033"
  ],
  "189.135": [
    "US · 21 CFR 189.135",
    "https://www.law.cornell.edu/cfr/text/21/189.135"
  ],
  "182.3640": [
    "US · 21 CFR 182.3640",
    "https://www.law.cornell.edu/cfr/text/21/182.3640"
  ],
  "bhaE": [
    "EFSA · BHA",
    "https://www.efsa.europa.eu/en/efsajournal/pub/2392"
  ],
  "bhtE": [
    "EFSA · BHT",
    "https://www.efsa.europa.eu/en/efsajournal/pub/2588"
  ],
  "tiLaw": [
    "EU · Regulation 2022/63",
    "https://eur-lex.europa.eu/eli/reg/2022/63/oj"
  ],
  "EUfl": [
    "Commission · EU flavouring list",
    "https://food.ec.europa.eu/food-safety/food-improvement-agents/flavourings/eu-lists-flavourings_en"
  ],
  "EUadd": [
    "Commission · EU additives",
    "https://food.ec.europa.eu/food-safety/food-improvement-agents/additives_en"
  ],
  "fla": [
    "EFSA · Flavour assessments",
    "https://www.efsa.europa.eu/en/topics/topic/flavourings"
  ],
  "fdas": [
    "FDA · Food chemical safety",
    "https://www.fda.gov/food/food-ingredients-packaging/food-chemical-safety"
  ],
  "water": [
    "WHO · Drinking water",
    "https://www.who.int/news-room/fact-sheets/detail/drinking-water"
  ]
};
if(typeof module!=="undefined")module.exports=Sources;
