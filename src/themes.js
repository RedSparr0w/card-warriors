// Stable theme IDs. Existing earned background rewards and legacy cosmetic unlocks remain valuable.
const R=require('./retail-progress'),J=require('./journey');
const themes=[
 ['midnight','Midnight Dojo','dark','#101a2a','#20334a','#ffb44e',null,[1001]],
 ['daylight','Cloud Palace','light','#f3f6fa','#e1eaf2','#195d9b',null],
 ['dragon','Dragon Ball','light','#fff1d7','#ffe0b0','#c65a0b',1,[1008,2001,1009]],
 ['goku','Goku · Kamehameha','dark','#10233a','#23415e','#ff9b35',31,[1021,2003,2005,2008,2009,2014,2015,1002]],
 ['vegeta','Vegeta · Royal Blue','dark','#151d40','#263963','#e6c05c',32,[1022,1042,2004,2010,2016,1043,1044]],
 ['android','Red Ribbon Lab','dark','#211820','#382331','#f05a68',38,[1054,1011,1006]],
 ['neon','Capsule Neon','dark','#101426','#242341','#48e5d1',11,[1035,1010,1046]],
 ['future','Future Trunks','dark','#211f36','#3c3852','#c4a2ff',34,[1024,1016,1049]],
 ['frieza','Frieza · Imperial','light','#f6effa','#e9d9f2','#8236aa',41,[1038,1005,2012]],
 ['piccolo','Piccolo · Namek','dark','#102a24','#21443c','#b4dc78',35,[1025,1027,1003,1033,1034]],
 ['cell','Cell Games','dark','#18251a','#2d422b','#c8ed49',42,[1030,1045]],
 ['buu','Majin Buu','light','#fff0f5','#f7dbea','#a93070',43,[1051,1052,1004,1050,1053]],
 ['kame','Kame House','light','#e9f6fb','#cce9f2','#087a87',12,[1036,1007,1037,1039,1040,1041,2013]],
 ['divine','Divine Realm','dark','#201d31','#38304a','#f4cb87',47,[1031,1032,1015,2007,1029]],
 ['saiyan','Super Saiyan','dark','#2c2315','#483921','#ffd76a',44,[1026,1028,1018,1023,1047,1048,2002,2006]],
 ['stone','Mountain Temple','light','#f2f0e9','#dedbd0','#68573c',4,[1012,1013,1014,1017,1019,1020]],
];
const legacy={saiyan:14,android:19,frieza:16,buu:21};
function options(p){let cleared=p.practiceCleared||[],items=R.state(p).items||{},old=p.cleared||[];return themes.map(([id,name,mode,bg,surface,accent,stage,rewards=[]])=>({id,name,mode,bg,surface,accent,unlocked:stage===null||id==='piccolo'&&p.mat==='namek'||id==='dragon'&&p.mat==='sunset'||cleared.includes(stage)||rewards.some(r=>items['3:'+r]>0)||old.includes(legacy[id]??-1)||id==='divine'&&J.level(p).level>=10,requirement:stage===null?'Available from the start':'Defeat '+require('./data/retail-practice.json').find(s=>s.retailNo===stage).name+' or earn a matching theme reward'}))}
function selected(p){const list=options(p),preferred=p.theme||({namek:'piccolo',sunset:'dragon',space:'midnight',saiyan:'saiyan',android:'android',divine:'divine'})[p.mat];return list.some(t=>t.id===preferred&&t.unlocked)?preferred:'midnight'}
function rewardTheme(id){return themes.find(t=>(t[7]||[]).includes(id))}
module.exports={options,selected,themes,rewardTheme};
