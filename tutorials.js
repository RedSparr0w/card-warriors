// Retail decks, operation constraints, and NPC actions supplied in retail-tcg.zip.
// Web action sequence combines original UI focus and select operations into game actions.
const E=require('./engine'),Legacy=require('./tutorials-legacy'),retail=require('./public/retail-tutorials.json');
const info=[1,2,3,4].map(n=>['Tutorial Battle '+n,retail.messages[`C_TutorialMenu_Tutorial${n}_Instruction`]]);
const step=(kind,title,msg,extra={})=>({actor:0,kind,title,msg,...extra});
const play=(id,title,msg,choiceId)=>step('play',title,msg,{id,choiceId});
const attack=(id,target,title,msg)=>step('attack',title,msg,{id,target});
const end=(msg)=>step('end','End your turn',msg);
const npc=(kind,extra={})=>({actor:1,kind,title:'Watch the instructor',msg:[],...extra});
const np=(id,choiceId)=>npc('play',{id,choiceId});const na=(id,target)=>npc('attack',{id,target});const ne=()=>npc('end');
const routes=[[
 play(1083,'Play Mr. Popo',[3,4,5]),end([6,7]),np(1043),ne(),
 attack(1083,1043,'Attack the opposing character',[9,10,11,13,14,15,16,17,18]),play(1008,'Play Gohan',[19,20,21]),end([22]),ne(),
 attack(1083,'leader','Attack the leader',[23,24,25,26]),attack(1008,'leader','Attack again',[27]),play(1031,'Prepare the finishing blow',[28]),end([29]),np(1044),ne(),
 attack(1083,'leader','Finish the battle',[30]),attack(1008,'leader','Win the battle',[30])
],[
 step('mulligan','Replace all four cards',[1,2,3,4]),np(1083),ne(),play(1043,'Play your 1-cost character',[5]),end([]),np(1035),ne(),
 play(1086,'Power up your character',[6,7,8,9,10],1043),attack(1043,1083,'Defeat Mr. Popo',[11,12]),end([13]),np(1070,1035),na(1035,'leader'),ne(),
 play(1253,'Use Special Beam Cannon',[14,15,16,17,18,19,20,21],1035),attack(1043,'leader','Attack the leader',[22]),attack(1086,'leader','Attack with Dende',[]),end([]),na(1070,1043),np(1049),ne(),
 play(1027,'Prepare to defeat Guard',[23,24,25,26]),end([]),np(1253,1027),ne(),play(1050,'Play Burter',[27,28,29]),attack(1050,1049,'Defeat the Guard',[30]),attack(1086,'leader','Guided finish: attack the leader',[]),end([]),ne(),attack(1050,'leader','Guided finish: win the battle',[])
],[
 step('mulligan','Replace all three cards',[1,2,3,4,5,6]),end([7,8,9]),npc('unlock'),np(1042),ne(),end([10]),np(1046),na(1042,'leader'),ne(),step('unlock','Unlock the energy bank',[11]),play(1211,'Use Emergency Contact',[12,13],1171),attack(1171,1046,'Defeat Cui',[14]),end([15,16,17]),np(1034,1171),ne(),
 play(1260,'Use The Battle for Earth',[18,19,20,21],1173),attack(1173,1034,'Use Swift Attack',[22,23,24,25]),end([]),ne(),play(1088,'Guided finish: summon Nail',[]),attack(1173,'leader','Attack the leader',[]),end([]),ne(),play(1124,'Guided finish: summon Super Saiyan 3 Goku',[]),attack(1173,'leader','Attack with Trunks',[]),attack(1088,'leader','Attack with Nail',[]),end([]),ne(),attack(1124,'leader','Win the battle',[])
],[]];
function deckFor(n,enemy=false){return structuredClone(retail.decks[`DT_${enemy?'NPC':'PC'}TutorialDeck00${n+1}`])}
function setup(r){let n=r.tutorial;const first=n===1?1:0;r.guide={step:0,version:2};r.first=r.turn=first;r.round=0;r.phase='mulligan';for(let i=0;i<2;i++){let p=r.players[i];p.deck.reverse();p.hand=p.deck.splice(i===first?-3:-4).reverse();p.bank=i===first?0:2;p.mulligan=false}r.players[1].life=[10000,15000,30000,30000][n];
 if(n===0){for(let p of r.players)p.mulligan=true;r.phase='battle';E.begin(r)}r.log.push('Tutorial Battle '+(n+1)+' — retail loan decks')}
function old(r){return r.guide&&r.guide.version!==2}
function current(r){return r.guide&&routes[r.tutorial]?.[r.guide.step]}
function view(r){if(!r.guide)return null;if(old(r))return Legacy.view(r);let s=current(r),n=r.tutorial;let text=s?.msg?.map(k=>retail.messages[`C_TutorialBattle_0${n+1}_Msg_${String(k).padStart(3,'0')}`]).filter(Boolean).join(' ')|| (s?.actor===1?'Watch the instructor perform the next scripted move.':s?.title||'Use your loaned tutorial deck to win the battle.');return {step:r.guide.step,total:routes[n].length,title:s?.title||'Free battle',text,kind:s?.actor===1?'wait':s?.kind||'free',id:s?.id,target:s?.target,choiceId:s?.choiceId,lesson:n,scripted:n!==3}}
function action(r,s){let p=r.players[s.actor],q=r.players[1-s.actor];if(s.kind==='play')return {type:'play',index:p.hand.indexOf(s.id)};if(s.kind==='attack')return {type:'attack',uid:p.field.find(u=>u.id===s.id)?.uid,target:s.target==='leader'?'leader':q.field.find(u=>u.id===s.target)?.uid};if(s.kind==='mulligan')return {type:'mulligan',indices:p.hand.map((_,i)=>i)};return {type:s.kind}}
function goodChoice(r,s,o){if(!o)return false;if(s.choiceId===undefined)return true;if(s.choiceId==='leader')return o.leader===1-s.actor;if(s.id===1260&&o.leader!==undefined)return o.leader===1-s.actor;return o.cardId===s.choiceId}
function validate(r,i,a,pending){if(old(r))return Legacy.validate(r,i,a,pending);let s=current(r);if(i!==0||!s||a.type==='concede')return;if(s.actor!==i)throw Error('Tutorial: wait for the instructor.');if(pending&&a.type==='choose'){if(!goodChoice(r,s,pending.options.find(o=>o.key===a.key)))throw Error('Tutorial: choose the highlighted card.');return}let expected=action(r,s);if(a.type!==expected.type||a.type==='play'&&a.index!==expected.index||a.type==='attack'&&(a.uid!==expected.uid||a.target!==expected.target)||a.type==='mulligan'&&(!Array.isArray(a.indices)||a.indices.length!==expected.indices.length||expected.indices.some(i=>!a.indices.includes(i))))throw Error('Tutorial: '+s.title+'. Follow the highlighted instruction.')}
function advance(before,after,i,a){if(old(before))return Legacy.advance(before,after,i,a);let s=current(before);if(s&&s.actor===i&&a.type===s.kind)after.guide.step++}
function bot(r){if(old(r))return Legacy.bot(r);if(!r.guide||r.tutorial===3)return null;if(r.phase==='mulligan')return {type:'mulligan',indices:[]};let s=current(r);if(!s)return null;if(s.actor!==1)throw Error('Scripted instructor route out of sync');return action(r,s)}
function resolveBot(r,a){if(old(r)||!r.guide||r.tutorial===3||!current(r))return null;let s=current(r),choices=[];for(let i=0;i<20;i++){let next=structuredClone(r);try{E.apply(next,1,a,choices);return {action:a,choices}}catch(e){if(!(e instanceof E.Choice))throw e;let o=e.options.find(o=>goodChoice(r,s,o));if(!o)throw Error('Scripted target missing');choices.push(o.key)
}}throw Error('Scripted choice limit')}
module.exports={deckFor,setup,view,validate,advance,bot,info,resolveBot,routes,action,current,goodChoice};
