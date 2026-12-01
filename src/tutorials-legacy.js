// Guided tutorial scenarios. All plays, attacks, choices and turns use E.apply.
const E=require('./engine');
const info=[['Character cards','Learn opening hands, energy, summoning, turns and combat.'],['Events and abilities','Learn event targeting, Guard and Swift Attack.'],['SP decks, bank and symbols','Learn saving energy, collecting/consuming symbols and SP summons.'],['Free battle','Put the lessons together in a normal battle.']];
const steps=[[
 {kind:'play',id:1083,title:'Play your first character',text:'You start with three cards and 0 banked energy when going first, or four cards and 2 banked energy when going second. You have 1 energy. Play Mr. Popo for 1 energy.'},
 {kind:'end',title:'End your turn',text:'A regular character cannot attack on the turn it appears. End your turn to let the instructor play.'},
 {kind:'wait',title:'Opponent’s turn',text:'The opponent also spends energy to play cards. Watch their turn.'},
 {kind:'attack',id:1083,target:1043,title:'Attack an enemy character',text:'Your next turn draws a card and increases maximum energy by 1, up to 10. Select Mr. Popo, then attack Planetary Warrior A. Attack damage reduces HP; in character combat the defender also deals damage back.'}
 ],[
 {kind:'play',id:1281,choiceId:1009,title:'Remove Guard with an event',text:'Guard forces ordinary attackers to target the guarding fighter. Play Golden Fighter and select the enemy Gohan (Kid) to deal 7,000 damage. Event cards go to the graveyard after use.'},
 {kind:'play',id:1041,title:'Swift Attack',text:'Play Saibaman with your remaining energy. Swift lets it attack an enemy character immediately, unlike regular fighters.'},
 {kind:'attack',id:1041,target:1043,title:'Attack immediately',text:'Select Saibaman and attack Planetary Warrior A. Swift does not allow a fresh fighter to attack the leader.'}
 ],[
 {kind:'end',title:'Store unused energy',text:'You have 3 energy and 1 already in the bank. End your turn without spending it to store the unused energy. The bank can be unlocked once per battle.'},
 {kind:'wait',title:'Collect a symbol',text:'Watch the enemy KO Goten. A KO awards the defeated fighter’s symbol to its owner; Goten has a Blue symbol.'},
 {kind:'unlock',title:'Unlock your energy bank',text:'Your Blue symbol is now available. Unlock the bank to add its stored energy to your current energy.'},
 {kind:'play',id:1097,choiceId:1043,title:'Consume a symbol',text:'Play Goku (KameHameHa). His appearance effect consumes one Blue symbol and deals 4,000 damage to an enemy. Choose Planetary Warrior A.'},
 {kind:'play',id:1211,choiceId:1145,title:'Summon from the SP deck',text:'Play Emergency Contact. Choose Krillin, Yamcha & Tien from the SP reserve. The event summons it and grants Swift; the SP fighter’s own cost is not paid again.'}
 ],[]];
function makeMain(prefix){const main=[...prefix];for(let id of require('../public/data/custom-starter.json').main){if(main.length>=25)break;if(main.filter(x=>x===id).length<3)main.push(id)}for(let c of E.cards){if(main.length>=25)break;if(c.type==='Character'&&c.set==='BS'&&main.filter(x=>x===c.id).length<3)main.push(c.id)}return main}
const sp=[1145,1153,1180,1202,1145];
function deckFor(n,enemy=false){if(n===3)return enemy?require('../public/data/custom-starter.json'):E.starters();let prefix=enemy?[1043,1043,1041,1083,1092,1013]:n===0?[1083,1008,1031,1112]:n===1?[1281,1041,1083,1008,1031]:[1097,1211,1026,1083,1008,1031];return E.deck({main:makeMain(prefix),sp})}
function removeOne(p,id){let i=p.deck.indexOf(id);if(i<0)throw Error('Tutorial setup card missing: '+id);p.deck.splice(i,1)}
function hand(p,ids){for(let id of ids)removeOne(p,id);p.hand=ids}
function field(r,i,id){let p=r.players[i];removeOne(p,id);let u=E.summon(E.ctx(r,i),id,i,false);u.fresh=false;return u}
function setup(r){let n=r.tutorial;if(n===3){E.start(r);r.guide={step:0,version:1};return}let [p,q]=r.players;r.guide={step:0,version:1};r.first=0;r.turn=0;r.phase='battle';r.round=n===0?1:n===1?7:5;p.mulligan=q.mulligan=true;p.turns=n===0?1:n===1?4:3;q.turns=p.turns-1;p.max=p.energy=p.turns;q.max=q.energy=q.turns;q.energy=0;q.bank=n===0?2:1;q.life=n===0?10000:12000;p.deck=E.shuffle(r,p.deck);q.deck=E.shuffle(r,q.deck);
 if(n===0){hand(p,[1083,1008,1031]);removeOne(p,1112);p.deck.push(1112);hand(q,[1043,1041,1083,1092]);}
 if(n===1){hand(p,[1281,1041,1008,1031]);field(r,0,1083); // Two enemy targets demonstrate targeting and Guard.
  // Enemy reserve contains Gohan from the scenario list.
  field(r,1,1009);field(r,1,1043);hand(q,[1041,1083,1092]);}
 if(n===2){hand(p,[1097,1211,1083,1008]);p.bank=1;field(r,0,1026);field(r,1,1043);hand(q,[1041,1083,1092]);}
 r.log.push('Guided tutorial: '+info[n][0]);
}
// Ensure the second scenario's Guard is a real card in the instructor's deck.
const originalDeckFor=deckFor;
function tutorialDeck(n,enemy=false){if(n===1&&enemy)return E.deck({main:makeMain([1009,1043,1041,1083,1092,1013]),sp});return originalDeckFor(n,enemy)}
function current(r){return r.guide&&steps[r.tutorial]?.[r.guide.step]}
function view(r){if(!r.guide)return null;let list=steps[r.tutorial],s=current(r);return {step:r.guide.step,total:list.length,title:s?.title|| (r.tutorial===3?'Free battle':'Finish the battle'),text:s?.text||(r.tutorial===3?'Use your original starter deck and everything you have learnt. Win the battle to finish the tutorials.':'Use what you have learnt to defeat the instructor. You can now play any legal move.'),kind:s?.kind||'free',id:s?.id,target:s?.target,choiceId:s?.choiceId,lesson:r.tutorial}}
function validate(r,i,a,pending){let s=current(r);if(i!==0||!s||a.type==='concede')return;if(pending&&a.type==='choose'){let o=pending.options.find(o=>o.key===a.key);if(s.choiceId&&o?.cardId!==s.choiceId)throw Error('Tutorial: choose the highlighted card.');if(s.kind==='play'&&s.id===1281&&o?.uid&&!r.players[1].field.some(u=>u.uid===o.uid))throw Error('Tutorial: choose the enemy Guard.');return}let p=r.players[i],q=r.players[1-i];if(a.type!==s.kind||s.kind==='play'&&p.hand[a.index]!==s.id||s.kind==='attack'&&(p.field.find(u=>u.uid===a.uid)?.id!==s.id||q.field.find(u=>u.uid===a.target)?.id!==s.target))throw Error('Tutorial: '+s.title+'. Follow the highlighted instruction.');}
function advance(before,after,i,a){let s=current(before);if(!s)return;if(i===0&&a.type!=='concede'){after.guide.step++;}else if(i===1&&s.kind==='wait'&&a.type==='end')after.guide.step++;}
function bot(r){let s=current(r);if(s?.kind!=='wait')return null;let p=r.players[1],q=r.players[0];if(r.tutorial===0&&!p.field.some(u=>u.id===1043)){let index=p.hand.indexOf(1043);if(index>=0)return {type:'play',index}}if(r.tutorial===2){let u=p.field.find(u=>u.id===1043&&u.attacks===0),v=q.field.find(u=>u.id===1026);if(u&&v)return {type:'attack',uid:u.uid,target:v.uid}}return {type:'end'}}
module.exports={deckFor:tutorialDeck,setup,view,validate,advance,bot,info};
