/* Public-state condition display. Never infer hidden opponent cards. */
(function(root){
const descriptions={Guard:'Enemies must attack a unit with Guard before attacking other units or your leader, unless they have Piercing Strike.',Swift:'Can attack enemy units immediately after appearing. Cannot attack the leader on the turn it appears.',Rush:'After KOing an enemy with an attack, this character can attack again. Can repeat as long as it KOs the target.',Overpower:'Cannot be individually targeted by an opposing effect from a card with a lower printed cost. Random and all-target effects can still affect it.', 'Natural Recovery':'Fully restores this character’s HP at the end of either player’s turn.', 'Piercing Strike':'Can bypass Guard to attack other characters or the leader. Normal readiness rules still apply.','Negate Damage':'Prevents damage to this unit. KO, destruction and non-damage effects can still affect it.',Surge:'Activates upon appearance on or after the required personal turn. Some cards reduce this threshold based on Saiyans in your graveyard. Energy and bank totals do not count.','Unable to Attack':'This unit cannot attack while this restriction applies.','Unable to Attack Leader':'This unit may attack eligible enemy units but cannot attack the enemy leader.'};
function parts(req,p,ctx={}){let rest=String(req||'').trim(),out=[];if(!rest||/^none$/i.test(rest))return out;const add=(label,ok=null,kind='meta',color=null)=>out.push({label,ok,kind,color});const take=(re,fn)=>{let m=rest.match(re);if(m){fn(m);rest=rest.replace(m[0],'').replace(/^[\s,;]+|[\s,;]+$/g,'').trim()}};
 take(/\b(?:(?:Blue|Green|Yellow|Purple)(?:\s+(?:and\s+)?(?:Blue|Green|Yellow|Purple))*)\s+(owned|consumed)\b/i,m=>{let counts={};for(let raw of m[0].match(/Blue|Green|Yellow|Purple/gi)){let color=raw[0].toUpperCase()+raw.slice(1).toLowerCase();counts[color]=(counts[color]||0)+1}for(let [color,n] of Object.entries(counts)){let have=p?Number(p.symbols?.[color]||0):null;add(`${color} ${have===null?n:have+'/'+n} ${m[1].toLowerCase()}`,have===null?null:have>=n,'symbol',color)}});
 take(/(\d+)\s+bank(?:ed)? energy owned/i,m=>add(`Bank ${p?p.bank+'/':''}${m[1]} owned`,p?p.bank>=+m[1]:null,'bank'));
 take(/(?:consumes?\s+(\d+)\s+bank(?:ed)? energy|(\d+)\s+bank(?:ed)? energy consumed)/i,m=>{let n=+(m[1]||m[2]);add(`Bank ${p?p.bank+'/':''}${n} consumed`,p?p.bank>=n:null,'bank')});
 take(/energy limit(?: is| of)?\s*(\d+)\s+or\s+higher/i,m=>add(`Energy limit ${p?p.max+'/':''}${m[1]}+`,p?p.max>=+m[1]:null,'limit'));
 take(/energy limit at 10/i,()=>add('Energy limit exactly 10',p?p.max===10:null,'limit'));
 take(/\byour turn\b/i,()=>add('Your turn',p&&ctx.turn!=null?ctx.turn===ctx.ownerIndex:null));
 take(/\bsurge (\d+)\b/i,m=>{let spec=ctx.effect?.surge||{turn:+m[1],reduction:/surge decreases/i.test(ctx.description||'')?1:0,group:'Saiyan'};let reduction=spec.reduction*(p?.grave||[]).filter(id=>ctx.by?.[id]?.groups?.includes(spec.group)).length,threshold=Math.max(1,spec.turn-reduction);add(`Surge ${threshold}${reduction?' (base '+spec.turn+' − '+reduction+')':''}${p?.turns!=null?' · turn '+p.turns+'/'+threshold:''}`,p?.turns!=null?p.turns>=threshold:null,'limit')});
 let groups=(arr,g)=>Array.isArray(arr)?arr.some(x=>{let c=ctx.by?.[typeof x==='number'?x:x.id];return c&&(c.name.toLowerCase()===g.toLowerCase()||c.groups?.some(y=>y.toLowerCase()===g.toLowerCase()))}):null;
 // Explicitly handle common public field and grave conditions. Unrecognised or hidden conditions stay neutral.
 let source=ctx.unit,other=ctx.other, own=p?.field, both=p&&other?[...own,...other.field]:null;
 take(/^5 units on your side of the field$/i,()=>add('5 friendly units',p?own.length>=5:null));
 take(/^units on both sides of the field$/i,()=>add('Units on both sides',p&&other?!!(own.length&&other.field.length):null));
 take(/^opponent on field with guard$/i,()=>add('Enemy has Guard',other?other.field.some(x=>x.abilities?.includes('Guard')):null));
 take(/^taken damage$/i,()=>add('Taken damage',source?source.hp<source.maxHp:null));
 take(/^no (other characters|Goku) on your side of the field$/i,m=>add(m[0],p?(m[1].toLowerCase()==='goku'?!groups(own,'Goku'):!own.some(x=>x.uid!==source?.uid)):null));
 take(/^only character on your side of field$/i,m=>add(m[0],p&&source?own.length===1:null));
 take(/^friendly unit$/i,m=>add(m[0],p?own.some(x=>x.uid!==source?.uid):null));
 take(/^energy in bank$/i,m=>add(m[0],p?p.bank>0:null));
 take(/^friendly (.+)$/i,m=>add(m[0],groups(own,m[1])));
 take(/^(?:1 )?(.+?)(?: cards?)? on (your side of the field|your opponents side of the field|the field)$/i,m=>{let name=m[1],arr=m[2].startsWith('your side')?own:m[2].startsWith('your opponents')?other?.field:both;if(/other than|another/i.test(name)){arr=arr?.filter(x=>x.uid!==source?.uid);name=name.replace(/ card other than this one|^another /gi,'')}let names=name.split(/,\s*|\s+and\s+|\s+or\s+/i).filter(Boolean),values=names.map(g=>groups(arr,g));add(m[0],values.some(x=>x===null)?null:/\band\b/i.test(name)&&!/\bor\b/i.test(name)?values.every(Boolean):values.some(Boolean))});
 take(/^Goku in hand, Vegito in SP deck$/i,()=>{add('Goku in hand',groups(p?.hand,'Goku'));add('Vegito in SP deck',groups(p?.sp,'Vegito'))});
 take(/^(.+?)(?: cards?)? in (?:your )?(hand|graveyard|sp deck)$/i,m=>{let arr=m[2].toLowerCase()==='hand'?p?.hand:m[2].toLowerCase()==='graveyard'?p?.grave:p?.sp;let names=m[1].split(/,\s*|\s+and\s+|\s+or\s+/i).filter(Boolean),values=names.map(g=>groups(arr,g));add(m[0],values.some(x=>x===null)?null:/\band\b/i.test(m[1])&&!/\bor\b/i.test(m[1])?values.every(Boolean):values.some(Boolean))});
 
 if(rest)add(rest);return out;
}
const api={descriptions,parts};if(typeof module==='object')module.exports=api;else root.CardIntel=api;
})(typeof globalThis!=='undefined'?globalThis:this);
