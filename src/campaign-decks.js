// Campaign-only themed opponents. Existing player collections remain unchanged.
const E=require('./engine'),audit=require('../public/js/deck-audit'),{recipes,always}=require('./effects');
const themed={
  frieza:{name:'Frieza — Imperial forces',main:[2021,2021,1046,1046,2026,2026,2025,2025,2023,1049,1052,1048,1047,1107,1109,1053,1110,1111,2029,2096,2096,3027,3027,1281,1109],sp:[1170,1139,1140,3036,3037]},
  friezaSaga:{name:'Frieza — Ginyu Force assault',main:[2021,2021,1046,1046,2026,2026,2025,2025,2023,2023,1049,1052,1048,1047,1107,1109,1053,1110,1111,2029,2096,2096,3027,3027,1281],sp:[1170,1139,3035,3036,3037]},
  eight:{name:'Android 8 — Early prototypes',main:[1114,1114,1059,1059,1060,1060,1115,1115,1083,1083,1085,1090,1035,1087,1078,1078,1034,1081,1226,1260,2096,2094,2095,2076,3073],sp:[1146,3039,1164,1138,2055]},
  eighteen:{name:'Android 18 — Sibling alliance',main:[2032,2032,2033,2033,3015,3016,1062,1064,1064,1063,1063,1117,1061,3014,1114,1059,2031,1085,1226,1260,2096,2094,2092,2076,3073],sp:[1199,1147,2061,2043,2062]},
  seventeen:{name:'Android 17 — Rebel androids',main:[2032,2032,2033,3015,3015,3016,1062,1062,1064,1063,1117,1117,1061,3014,1114,2031,1060,1226,1260,2096,2094,2092,2095,2076,3073],sp:[1199,1147,2061,2043,2062]},
  cell:{name:'Cell — Perfect evolution',main:[2032,2032,2033,2033,3015,3016,1114,1114,2031,1062,1064,1063,1061,3014,1065,1066,2034,3018,3017,2094,2092,1226,1260,2096,1272],sp:[2060,2061,2043,3041,1177]},
  cellSaga:{name:'Cell — Cell Games',main:[2032,2032,2033,2033,3015,3016,1114,1114,2031,1062,1064,1063,1061,3014,1065,1118,1067,2034,3018,3017,2094,1226,1260,2096,1272],sp:[2060,2061,3041,1177,1203]}
};
function install(campaign,decks){const assignments={1:'eight',6:'eighteen',8:'frieza',9:'cell',16:'friezaSaga',17:'seventeen',18:'eighteen',19:'cellSaga'};let indices={};for(let [id,key] of Object.entries(assignments)){let d=themed[key];E.deck(d);let warnings=audit(d,E.by,recipes,always);if(warnings.length)throw Error(d.name+': '+JSON.stringify(warnings));if(indices[key]===undefined){indices[key]=decks.length;decks.push(d)}campaign[id].deck=indices[key];campaign[id].deckTheme=d.name}// Give every opponent a distinct list. Do not modify the starter or player presets.
const variants=[
 [0,null,'Mercenary Tao — Crane assassin',[[1046,2042],[1046,2042]]],
 [2,'starter','King Kai — Other World training',[[1043,1084],[1043,1084],[1046,1001],[1046,1001],[1016,1097],[1040,1038],[1120,1112]]],
 [3,'starter','Chiaotzu — Crane School',[[1043,1101],[1043,1101],[1046,1037],[1046,2017],[1016,1101],[1040,1037],[1120,2017]]],
 [14,null,'Vegeta — Saiyan invasion',[[1017,1020],[1018,1104],[1019,1103]]],
 [18,null,'Android 18 — Twin synergy',[[1114,3016],[1059,2033],[1061,1064]]],
 [10,null,'Vegito — Potara fusion',[[2003,2013],[1022,1018],[1022,1016],[1027,1001],[2014,3007]]],
 [22,null,'Gotenks — Super Saiyan fusion',[[2003,1028],[1022,1027],[1001,1122],[1022,1122]]],
 [24,null,'Goku — Ultimate Saiyan',[[1001,3002],[2002,1112],[1002,1124],[1097,1125]]],
];
for(const [id,base,name,changes] of variants){let d=structuredClone(base==='starter'?require('../public/data/custom-starter.json'):decks[campaign[id].deck]);d.name=name;for(const [from,to] of changes){const i=d.main.indexOf(from);if(i<0)throw Error(name+': missing source card '+from);d.main[i]=to}E.deck(d);const warnings=audit(d,E.by,recipes,always);if(warnings.length)throw Error(name+': '+JSON.stringify(warnings));campaign[id].deck=decks.length;campaign[id].deckTheme=name;decks.push(d)}
const signature=d=>JSON.stringify([d.main.slice().sort((a,b)=>a-b),d.sp.slice().sort((a,b)=>a-b)]);const seen=new Set([signature(E.starters())]);for(const s of campaign){const sig=signature(decks[s.deck]);if(seen.has(sig))throw Error('Duplicate campaign deck: '+s.name+' #'+s.id);seen.add(sig)}return campaign}
module.exports={install,themed};
