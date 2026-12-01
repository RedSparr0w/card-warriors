// Packaging regression: the production-only tree must start without tools/docs/tests.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'cw-layout-'));
let child;const base='http://127.0.0.1:18932';
(async()=>{
 for(const f of ['src','public','package.json','server.js'])fs.cpSync(path.join(root,f),path.join(dir,f),{recursive:true});
 child=spawn(process.execPath,['server.js'],{cwd:dir,env:{...process.env,PORT:'18932',CW_DATA_DIR:path.join(dir,'data')},stdio:['ignore','pipe','inherit']});
 await new Promise((resolve,reject)=>{let timer=setTimeout(()=>reject(Error('Server startup timed out')),10000);child.stdout.on('data',b=>{if(String(b).includes('Card Warriors listening')){clearTimeout(timer);resolve()}});child.once('error',e=>{clearTimeout(timer);reject(e)});child.once('exit',code=>{clearTimeout(timer);reject(Error('Server exited '+code))})});
 async function get(p){let r=await fetch(base+p);assert.equal(r.status,200,p);return r;}
 let html=await (await get('/')).text();
 const urls=[...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map(m=>m[1]);
 for(let url of urls)await get('/'+url);
 let manifest=await (await get('/manifest.webmanifest')).json();for(let icon of manifest.icons)await get('/'+icon.src);
 let worker=await (await get('/sw.js')).text(),assets=JSON.parse(worker.match(/const ASSETS=(\[[\s\S]*?\]);/)[1]);
 for(let asset of assets)await get('/'+encodeURI(asset));
 for(let [a,b] of [['/app.js','/js/app.js'],['/style.css','/css/style.css'],['/cards.json','/data/cards.json'],['/app-icon.png','/icons/app-icon.png']])assert.deepEqual(Buffer.from(await (await get(a)).arrayBuffer()),Buffer.from(await (await get(b)).arrayBuffer()),a);
 let starter=await (await get('/api/starter')).json();assert.equal(starter.main.length,25);assert.equal(starter.sp.length,5);
 for(let p of ['/retail-source.json','/retail-abilities.json','/docs/reference/retail-source.json','/src/server.js','/data/retail-runtime.json','/tests/test.js'])assert.equal((await fetch(base+p)).status,404,p);
 // Ensure all local stylesheet image references still resolve after the CSS move.
 for(let f of fs.readdirSync(path.join(dir,'public/css'))){let css=fs.readFileSync(path.join(dir,'public/css',f),'utf8');for(let m of css.matchAll(/url\(['"]?([^)'"\s]+)['"]?\)/g)){if(m[1].startsWith('../images/'))await get('/'+encodeURI(m[1].slice(3)));}}
 console.log('Production-only startup, asset URLs, PWA precache, static compatibility aliases and private data isolation passed');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{if(child&&child.exitCode===null){child.kill();await new Promise(resolve=>child.once('exit',resolve));}fs.rmSync(dir,{recursive:true,force:true});});
