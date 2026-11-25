// TEXORA-AI Mini Skills catalog; RINGTEX is the ring-yarn calculation skill.
export const miniSkills=[
{id:"count",title:"Yarn Count",group:"Core",description:"Nm, Ne, Tex and dTex conversions",inputs:["count","unit"],outputs:["tex","nm","ne","dtex"]},
{id:"twist",title:"Twist",group:"Core",description:"TPI/TPM and twist-coefficient relationships",inputs:["count","twist","system"],outputs:["tpi","tpm","alpha"]},
{id:"draft",title:"Draft",group:"Ring",description:"Draft ratio relationships and component drafts",inputs:["drafts"],outputs:["totalDraft"]},
{id:"cop-weight",title:"Cop Weight",group:"Ring",description:"Gross, tare, net and total theoretical weight",inputs:["gross","tare","copCount"],outputs:["netCop","totalKg"]},
{id:"elastane",title:"Elastane / Lycra",group:"Ring",description:"Component weight and theoretical composition",inputs:["totalWeight","componentPercent"],outputs:["componentWeight","baseWeight"]},
{id:"production",title:"Production",group:"Ring",description:"Theory-based production and scenario comparisons",inputs:["spindleCount","rpm","countTex","twist","efficiency"],outputs:["theoreticalKgHour"]},
{id:"document-reader",title:"Document Intelligence",group:"Tools",description:"Candidate technical values extracted from images and documents; confirmation required",inputs:["imageOrDocument"],outputs:["candidateFields"]},
{id:"scenario",title:"Scenario Compare",group:"Tools",description:"Compare manually defined calculation scenarios",inputs:["scenarioInputs"],outputs:["comparison"]},
{id:"kh",title:"KH",group:"Ring",description:"Placeholder until the user's technical definition and verified formula are established",inputs:["confirmedKhInputs"],outputs:["kh"]},
];
export function getMiniSkill(id){return miniSkills.find(s=>s.id===id)??null;}
