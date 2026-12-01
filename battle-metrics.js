// All counters are attached to the authoritative cloned room, so failed actions do not count.
function init(p){return p.retailStats??={played:{},symbols:{},consumed:{},bank:0,damage:0}}
function inc(o,k,n=1){o[k]=(o[k]||0)+n}
function played(p,b,abilities=[]){if(b.type==='Support')return;let s=init(p).played;inc(s,'rarity_'+['','Normal','Rare','Super Rare','Legendary'][b.rarity]);inc(s,'type_'+({Character:'Normal Character',Special:'SP Character',Event:'Event'}[b.type]));let symbol={Blue:'Ki',Purple:'Tai',Green:'Gi',Yellow:'Cho'}[b.icon];if(symbol)inc(s,'symbol_'+symbol);if(abilities.includes('Guard'))inc(s,'skill_Guard');if(abilities.includes('Swift'))inc(s,'skill_Swift Attack')}
function symbol(p,color,n){if(n>0)inc(init(p).symbols,color,n);else if(n<0)inc(init(p).consumed,color,-n)}
module.exports={init,played,symbol};
