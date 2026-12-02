const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const dir=process.env.CW_DATA_DIR||path.join(__dirname,'..','data'),file=path.join(dir,'accounts.json');fs.mkdirSync(dir,{recursive:true});let accounts=Object.assign(Object.create(null),fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{});
function username(v){if(typeof v!=='string'||! /^[a-zA-Z0-9_]{3,24}$/.test(v))throw Error('Username must contain 3–24 letters, numbers or underscores');return v.toLowerCase()}
function password(v){if(typeof v!=='string'||v.length<10||v.length>128)throw Error('Password must contain 10–128 characters');return v}
function digest(p,s){return crypto.scryptSync(p,s,64).toString('hex')}
function register(token,a){let name=username(a.username),pw=password(a.password);if(Object.hasOwn(accounts,name))throw Error('Username unavailable');if(Object.values(accounts).some(x=>x.token===token))throw Error('This profile already has an account');let salt=crypto.randomBytes(16).toString('hex');accounts[name]={token,salt,hash:digest(pw,salt)};let tmp=file+'.tmp';fs.writeFileSync(tmp,JSON.stringify(accounts),{mode:0o600});fs.renameSync(tmp,file);return {username:name}}
function login(a){let name=username(a.username),pw=password(a.password),x=Object.hasOwn(accounts,name)?accounts[name]:null,hash=digest(pw,x?.salt||'00000000000000000000000000000000');if(!x||!crypto.timingSafeEqual(Buffer.from(hash,'hex'),Buffer.from(x.hash,'hex')))throw Error('Invalid username or password');return x.token}
function accountName(token){return Object.keys(accounts).find(name=>accounts[name].token===token)||null}
module.exports={register,login,accountName};
