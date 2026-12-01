// Server-authoritative challenge predicates. Deck restrictions use the submitted deck,
// including the five SP cards, not the remaining draw pile or current battlefield.
const E=require('./engine');
const has=(c,g)=>c?.groups?.some(x=>x.toLowerCase()===g.toLowerCase());
const all=(r,f)=>r.deck?.length>=25&&r.deck.length<=30&&r.deck.every(id=>f(E.by[id]));
const fighters=(r,g)=>all(r,c=>c.type==='Event'||has(c,g));
const contains=(r,g)=>r.deck?.length>=25&&r.deck.length<=30&&r.deck.some(id=>has(E.by[id],g));
const lethal=(r,g)=>r.finisher?.player===r.i&&has(E.by[r.finisher.cardId],g);
const definitions={
 goku:{name:'Son Goku',description:'Win with a Goku card anywhere in your starting deck, including SP.',test:r=>contains(r,'Goku')},
 gokuFinish:{name:'Kamehameha finish',description:'Win by dealing the final LP damage with a Goku attack.',test:r=>lethal(r,'Goku')},
 android:{name:'Red Ribbon army',description:'Win using only Android fighters in both main and SP decks. Events are unrestricted.',test:r=>fighters(r,'Android')},
 saiyan:{name:'Saiyan pride',description:'Win using only Saiyan fighters in both main and SP decks. Events are unrestricted.',test:r=>fighters(r,'Saiyan')},
 low:{name:'Small but mighty',description:'Win with every card in your starting deck, including events and SP, costing 4 energy or less (printed cost).',test:r=>all(r,c=>c.energy_cost<=4)},
 frieza:{name:'For Lord Frieza',description:'Win using only Frieza Force fighters in both main and SP decks. Events are unrestricted.',test:r=>fighters(r,'Frieza Force')},
 base:{name:'Back to basics',description:'Win using only Base series cards in both decks.',test:r=>all(r,c=>c.set==='BS')},
 normal:{name:'Common ground',description:'Win with at least 20 Normal cards in your starting deck (main and SP combined).',test:r=>r.deck?.filter(id=>E.by[id].rarity===1).length>=20},
 vegeta:{name:'Prince of Saiyans',description:'Win with a Vegeta card in your starting deck.',test:r=>contains(r,'Vegeta')},
 vegetaFinish:{name:'Royal finishing blow',description:'Win by dealing the final LP damage with a Vegeta attack.',test:r=>lethal(r,'Vegeta')},
 sp:{name:'Special delivery',description:'Win after summoning at least 2 SP fighters during the battle.',test:r=>r.stats?.spSummons>=2},
 event:{name:'Master tactician',description:'Win after playing at least 3 event cards, including instant events.',test:r=>r.stats?.events>=3},
 army:{name:'Full house',description:'Win with at least 5 friendly fighters still on the field.',test:r=>r.player.field.length>=5},
 close:{name:'Against the odds',description:'Win with 10,000 LP or less remaining.',test:r=>r.player.life<=10000&&r.player.life>0},
 clean:{name:'Untouchable',description:'Win with at least 25,000 LP remaining.',test:r=>r.player.life>=25000},
 fast:{name:'Speed run',description:'Win within your first 7 turns.',test:r=>r.player.turns<=7},
 bank:{name:'Energy saver',description:'Win with at least 10 energy remaining in your bank.',test:r=>r.player.bank>=10},
};
const dailyPool=['goku','base','normal','vegeta','sp','event','army','close','clean','fast','bank','gokuFinish','low','vegetaFinish'];
const weeklyPool=['frieza','vegetaFinish','sp','event','army','close','clean','fast','bank','base','normal'];
function rotate(pool,key,n,weekly=false){let epoch=Math.floor(Date.parse(key+'T00:00:00Z')/86400000);let start=((weekly?Math.floor(epoch/7):epoch)*n)%pool.length;return Array.from({length:n},(_,i)=>pool[(start+i)%pool.length]);}
function active(j,scope){let weekly=scope==='week',period=j[scope],keys=weekly?['goku','gokuFinish','android','saiyan','low',...rotate(weeklyPool,period.key,3,true)]:rotate(dailyPool,period.key,4);return keys.map(k=>{let def=definitions[k],hard=['android','saiyan','frieza','gokuFinish','vegetaFinish','low'].includes(k),goal=weekly?(hard?1:3):1;return {key:k,id:`challenge-${scope}-${k}:${period.key}`,name:def.name,description:def.description,scope:weekly?'Weekly':'Daily',value:period.challenges?.[k]||0,goal,coins:weekly?(hard?260:210):(hard?125:80),tickets:weekly&&hard?1:0}})}
function missions(j){return [...active(j,'day'),...active(j,'week')].map(({key,...m})=>m)}
function award(j,r,i){let player=r.players[i],deck=player.startingDeck,stats=player.challengeStats,finisher=r.players[1-i]?.lethalAttack;let result={i,player,deck:deck&&[...deck.main,...deck.sp],stats,finisher};for(let scope of ['day','week']){let period=j[scope];period.challenges??={};for(let m of active(j,scope)){if(definitions[m.key].test(result))period.challenges[m.key]=Math.min(m.goal,(period.challenges[m.key]||0)+1)}}}
module.exports={missions,award,definitions};
