const E=require('./engine'), audit=require('../public/js/deck-audit'), {recipes,always}=require('./effects');
// New saga path is separate from the legacy training path. IDs are stable for saved profiles.
const variants=[
 ['Raditz','Saiyan Saga','casual',1039,0,[1039,2018,1040,1041,1041,1018]],
 ['Nappa','Saiyan Saga','casual',1040,0,[1040,1040,1102,1041,1041,2018]],
 ['Vegeta','Saiyan Saga','standard',1018,2,[]],
 ['Ginyu Force','Namek Saga','standard',1053,0,[1052,2026,2025,1051,1049,1107,1109,1053,2023]],
 ['Frieza','Namek Saga','standard',1110,0,[2021,2021,1054,1055,1056,1110,1111,2029]],
 ['Android 17','Android Saga','standard',1062,3,[]],
 ['Android 18','Android Saga','standard',1064,3,[1064,1064,1063]],
 ['Cell','Android Saga','expert',1067,3,[1065,1066,1067]],
 ['Dabura','Majin Buu Saga','standard',2035,0,[2035,2035,1071,1120,1074,1119]],
 ['Majin Buu','Majin Buu Saga','expert',1074,0,[1074,1074,1119,1121,1075,3019,1123]],
 ['Gotenks','Ultimate Challenge','expert',1122,4,[]],
 ['Vegito','Ultimate Challenge','expert',2013,4,[2013,2013,3007]],
 ['Goku','Ultimate Challenge','expert',1001,1,[]],
];
function install(campaign,decks){for(let [name,saga,difficulty,portrait,base,additions] of variants){let d=structuredClone(decks[base]); // Keep summon enablers and SP reserve intact. Replace regular fighters only if compatibility stays clean.
 for(let id of additions){if(d.main.filter(x=>x===id).length>=3)continue;let candidates=d.main.map((x,i)=>({x,i})).filter(({x})=>!additions.includes(x)&&E.by[x].type==='Character'&& !/\b(?:sp|fusion|spbank|spall)\b/.test((E.by[x].effects||[]).map((_,j)=>recipes[x+'.'+j]||'').join(';'))); candidates.sort((a,b)=>Math.abs(E.by[a.x].energy_cost-E.by[id].energy_cost)-Math.abs(E.by[b.x].energy_cost-E.by[id].energy_cost));for(let {i} of candidates){let next=structuredClone(d);next.main[i]=id;if(!audit(next,E.by,recipes,always).length){d=next;break}}}
 if(name==='Vegito'){let next=structuredClone(decks[4]);next.main[0]=2013;next.main[1]=1018;if(!audit(next,E.by,recipes,always).length)d=next;}
 E.deck(d);let index=decks.length;decks.push(d);let id=campaign.length,previous=id===12?null:id-1;campaign.push({id,name,tier:difficulty==='casual'?'Beginner':difficulty==='standard'?'Intermediate':'Expert',saga,previous,deck:index,difficulty,portrait,reward:180+(id-12)*20});}return campaign;}
const Challenges=require('./challenges');
const day=()=>new Date().toISOString().slice(0,10);
function week(){let d=new Date();d.setUTCHours(0,0,0,0);d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));return d.toISOString().slice(0,10)}
function ensure(p){p.xp??=p.wins*100+p.losses*25;p.journey??={};let j=p.journey;let d=day(),w=week();if(j.day?.key!==d)j.day={key:d,wins:0,battles:0};if(j.week?.key!==w)j.week={key:w,wins:0,battles:0};return j;}
function award(p,won,r,i){let j=ensure(p);p.xp+=won?100:25;for(let k of ['day','week']){j[k].battles++;if(won)j[k].wins++}if(won&&r)Challenges.award(j,r,i)}
function missions(p,campaign){let j=ensure(p);let list=[{id:'daily-win:'+j.day.key,name:'First win today',scope:'Daily',value:j.day.wins,goal:1,coins:100},{id:'daily-play:'+j.day.key,name:'Complete three battles today',scope:'Daily',value:j.day.battles,goal:3,coins:90},{id:'weekly-win:'+j.week.key,name:'Win ten battles this week',scope:'Weekly',value:j.week.wins,goal:10,coins:400,tickets:1},{id:'weekly-play:'+j.week.key,name:'Complete fifteen battles this week',scope:'Weekly',value:j.week.battles,goal:15,coins:250}];for(let saga of [...new Set(campaign.filter(s=>s.saga).map(s=>s.saga))]){let ids=campaign.filter(s=>s.saga===saga).map(s=>s.id);list.push({id:'saga:'+ids[0],name:'Clear '+saga,scope:'Achievement',value:ids.filter(id=>p.cleared.includes(id)).length,goal:ids.length,coins:300,tickets:2})}for(let n of [10,25,50])list.push({id:'level:'+n,name:'Reach warrior level '+n,scope:'Achievement',value:level(p).level,goal:n,coins:n*15,tickets:1});return list.concat(Challenges.missions(j));}
function level(p){ensure(p);return {level:1+Math.floor(p.xp/500),xp:p.xp,progress:p.xp%500,next:500}}
module.exports={install,award,missions,level};
