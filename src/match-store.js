const fs=require('node:fs'),path=require('node:path');const dir=process.env.CW_DATA_DIR||path.join(__dirname,'..','data'),file=path.join(dir,'matches.json');fs.mkdirSync(dir,{recursive:true});
function load(){if(!fs.existsSync(file))return [];const data=JSON.parse(fs.readFileSync(file,'utf8'));if(!Array.isArray(data))throw Error('Invalid match store');return data.filter(x=>x.room&&Date.now()-x.room.updated<=86400000)}
function save(rooms,pending,timelines){const data=[...rooms.values()].map(room=>({room,pending:pending.get(room.code),timeline:timelines.get(room.code)}));const tmp=file+'.tmp';fs.writeFileSync(tmp,JSON.stringify(data),{mode:0o600});fs.renameSync(tmp,file)}
module.exports={load,save};
