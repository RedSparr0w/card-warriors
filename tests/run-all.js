// Run suites serially: the HTTP tests use fixed localhost ports.
// Give every suite an isolated save directory, even when launched outside Docker.
const {spawnSync}=require('node:child_process');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const suites=[
 'test.js','ai-test.js','preset-test.js','revision-test.js','progression-test.js',
 'journey-test.js','intel-test.js','campaign-decks-test.js','starter-test.js',
 'challenges-test.js','tutorials-test.js','retail-test.js','retail-progression-test.js',
 'pwa-test.js','deck-drafts-test.js','integration.js','solo-integration.js',
 'restart-test.js','tutorial-integration.js','themes-test.js','layout-test.js','missions-test.js'
];
if(process.argv.includes('--pacing'))suites.push('pacing-test.js');
let passed=0,failed=[];
for(const suite of suites){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cw-suite-'));
 console.log(`\n--- ${suite} ---`);
 try{
  const result=spawnSync(process.execPath,[path.join(__dirname,suite)],{cwd:root,env:{...process.env,CW_DATA_DIR:dir},stdio:'inherit'});
  if(result.status===0)passed++;else failed.push(suite+(result.error?': '+result.error.message:''));
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
}
console.log(`\n${passed}/${suites.length} suites passed.`);
if(!process.argv.includes('--pacing'))console.log('Timing-sensitive pacing suite excluded; use npm run test:pacing or npm run test:all -- --pacing.');
if(failed.length){console.error('Failed:',failed.join(', '));process.exitCode=1;}
