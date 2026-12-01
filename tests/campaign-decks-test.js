const assert=require('node:assert/strict'),E=require('../src/engine'),P=require('../src/progression'),audit=require('../public/js/deck-audit'),{recipes,always}=require('../src/effects');
const cards=s=>[...P.decks[P.campaign[s].deck].main,...P.decks[P.campaign[s].deck].sp].map(id=>E.by[id]);
for(let s of [1,6,9,17,18,19]){let d=P.decks[P.campaign[s].deck];E.deck(d);assert.deepEqual(audit(d,E.by,recipes,always),[],s);assert.equal(P.campaign[s].id,s);}
assert.ok(cards(1).every(c=>!/(?:Androids? (?:16|17|18)|\bCell\b)/i.test(c.name)));assert.ok(cards(1).some(c=>c.name==='Android 19'));assert.ok(cards(1).some(c=>c.name==='Android 20'));
for(let s of [6,17,18]){assert.ok(cards(s).every(c=>!/^Cell\b/.test(c.name)));for(let n of [16,17,18])assert.ok(cards(s).some(c=>c.name==='Android '+n));}
for(let s of [9,19]){assert.ok(cards(s).some(c=>/^Cell\b/.test(c.name)));assert.ok(cards(s).some(c=>c.name==='Android 17'));assert.ok(cards(s).some(c=>c.name==='Android 18'));}
assert.equal(new Set([1,6,9,17,19].map(s=>P.campaign[s].deck)).size,5);assert.deepEqual(P.decks[3],require('../public/data/presets.json')[2]);
console.log('Five distinct Android campaign variants, legal decks, zero static warnings, unchanged player preset and stable campaign IDs verified.');

const signature=d=>JSON.stringify([d.main.slice().sort((a,b)=>a-b),d.sp.slice().sort((a,b)=>a-b)]);let seen=new Set([signature(E.starters())]);for(const s of P.campaign){const d=P.decks[s.deck];E.deck(d);assert.deepEqual(audit(d,E.by,recipes,always),[],s.name);assert.ok(!seen.has(signature(d)),`Duplicate deck ${s.name} ${s.id}`);seen.add(signature(d));}assert.equal(seen.size,26);console.log('All 25 campaign decks are unique, including compared with the player starter.');
