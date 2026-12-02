/* Accessible in-game confirmation, input and recovery-key dialogs. */
let gameDialogResolve=null,gameDialogKind='confirm';
function openGameDialog(kind,title,message,label='',value='',action='Continue'){
 if(gameDialogResolve)return Promise.resolve(null);
 let dialog=$('gameDialog'),input=$('gameDialogInput');gameDialogKind=kind;
 $('gameDialogTitle').textContent=title;$('gameDialogText').textContent=message;$('gameDialogLabel').textContent=label;$('gameDialogInputWrap').hidden=kind==='confirm';input.value=value;input.readOnly=kind==='secret';input.type='text';$('gameDialogCopy').hidden=kind!=='secret';$('gameDialogCancel').hidden=kind==='secret';$('gameDialogAccept').textContent=kind==='secret'?'Done':action;$('gameDialogFeedback').hidden=true;
 return new Promise(resolve=>{gameDialogResolve=resolve;try{dialog.showModal();if(kind==='input')input.focus();else if(kind==='secret')input.select();else $('gameDialogCancel').focus()}catch{gameDialogResolve=null;resolve(null)}})
}
function finishGameDialog(value=null){if(!gameDialogResolve)return;let resolve=gameDialogResolve;gameDialogResolve=null;$('gameDialog').close();$('gameDialogInput').value='';resolve(value)}
function gameConfirm(title,message,action='Confirm'){return openGameDialog('confirm',title,message,'','',action).then(Boolean)}
function gameInput(title,message,label,action){return openGameDialog('input',title,message,label,'',action)}
function gameSecret(title,message,key){return openGameDialog('secret',title,message,'Private recovery key',key)}
document.getElementById('gameDialogForm').addEventListener('submit',e=>{e.preventDefault();finishGameDialog(gameDialogKind==='input'?$('gameDialogInput').value:true)});
document.getElementById('gameDialogClose').onclick=document.getElementById('gameDialogCancel').onclick=()=>finishGameDialog();
document.getElementById('gameDialog').addEventListener('cancel',e=>{e.preventDefault();finishGameDialog()});
document.getElementById('gameDialog').addEventListener('close',()=>{if(gameDialogResolve&&!$('gameDialog').open){let resolve=gameDialogResolve;gameDialogResolve=null;$('gameDialogInput').value='';resolve(null)}});
document.getElementById('gameDialogCopy').onclick=async()=>{let input=$('gameDialogInput'),feedback=$('gameDialogFeedback');input.select();try{await navigator.clipboard.writeText(input.value);feedback.textContent='Recovery key copied.'}catch{feedback.textContent='Key selected. Use your device’s Copy command.'}feedback.hidden=false};
async function concedeMatch(){let current=session;if(!current||state?.winner!=null)return;if(await gameConfirm('Concede battle','This battle will count as a defeat. Are you sure you want to concede?','Concede')&&session===current&&state?.winner==null)act({type:'concede'})}
