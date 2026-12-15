'use strict';
const $=id=>document.getElementById(id);
const field=$('words');
const installed=window.matchMedia('(display-mode: standalone)').matches;
let deferred=null,ready=false,note=null;
const incoming=document.body.dataset.incoming;
delete document.body.dataset.incoming;
const site=new URL('./',location.href);
if(incoming)history.replaceState(null,'',site.href);
function installInfo(){
  $('installBox').hidden=installed||!!incoming;
  $('install').hidden=!deferred||!ready;
  $('state').textContent=ready?'Offline notes ready':'Setting up…';
  if(ready)$('how').textContent=deferred?'Install to try Share → ClashRoom from YouTube.':'On Android, open this link in Chrome. Tap ⋮ → Add to Home screen → Install. A shortcut alone may not appear in Share.';
}
window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();deferred=event;installInfo();
});
$('install').onclick=async()=>{
  if (!deferred) return;
  const current=deferred;deferred=null;
  try{await current.prompt();await current.userChoice;}finally{installInfo();}
};
window.addEventListener('appinstalled',()=>{$('installBox').hidden=true;});
installInfo();
async function register(){
  try{
    await navigator.serviceWorker.register('./sw.js',{scope:'./'});
    await navigator.serviceWorker.ready;
    ready=true;installInfo();
  }catch{
    $('state').textContent='Paste mode';
    $('how').textContent='Share setup is unavailable. Reopen in Android Chrome or paste a line here.';
  }
}
register();
function parseShare(item){
  if(item.tooLong || item.invalid)return {lines:[],link:null,failed:true};
  // Android may send the URL in any of the three fields. A title is never treated as a quote.
  const body=(item.text||'').trim();
  let link=null;
  for(const str of [item.url,body,item.title]){
    const token=str?.match(/(?:^|\s)(https?:\/\/[^\s<>"']+)/i)?.[1];
    if(!token)continue;
    try{
      const candidate=new URL(token);
      if(!candidate.username&&!candidate.password&&['http:','https:'].includes(candidate.protocol)){
        link=candidate;break;
      }
    }catch{}
  }
  const lines=body.split(/\r\n?|\n/).map(line=>line.trim())
    .map(line=>line.replace(/(?:^|\s+)https?:\/\/\S+$/i,'').replace(/^https?:\/\/\S+\s+/i,'').trim())
    .filter(Boolean);
  return {link,lines};
}
function update(){
  const words=field.value.trim();
  const hasLink=/(?:https?:\/\/|www\.)\S+/i.test(words);
  const tooLong=words.length>600;
  note=null;
  $('check').disabled=!words||tooLong||hasLink;
  $('hint').textContent=hasLink?'Remove the link and keep just the words.':tooLong?'Choose a shorter line, up to 600 characters.':'Checks nine saved source notes on this device.';
  $('sample').hidden=!!words||!$('origin').hidden||!$('choices').hidden;
  $('clear').hidden=!field.value&&$('origin').hidden&&$('choices').hidden;
  $('result').hidden=true;
  $('copyText').hidden=true;$('copyText').value='';
  $('copied').textContent='';
  $('source').removeAttribute('href');
}
function reset(){
  field.value='';$('origin').hidden=true;$('open').removeAttribute('href');$('host').textContent='';
  $('choices').replaceChildren();$('choices').hidden=true;
  $('tip').textContent='Share text or a YouTube link here, or paste one line below.';
  update();
}
function openShare(data){
  reset();
  const {link,lines,failed}=parseShare(data);
  if(link){
    $('origin').hidden=false;
    $('open').href=link.href;
    $('host').textContent=link.hostname.replace(/^www\./,'');
  }
  if(failed)$('tip').textContent='Couldn’t use this share. Try a shorter selection.';
  else if(!lines.length)$('tip').textContent=link?'Only the link came through. Type the line you heard or use your keyboard mic.':'No text came through. Paste a sentence to try again.';
  else if(lines.length===1){
    field.value=lines[0];$('tip').textContent='Review the words before checking. Leave out private details.';
  }else{
    $('tip').textContent='Pick a line to review, or type your own.';
    const box=$('choices');box.hidden=false;
    let i=0;
    function more(){
      const end=Math.min(lines.length,i+3);
      for(;i<end;i++){
        const words=lines[i],button=document.createElement('button');
        button.textContent=words;button.className='pick';
        button.onclick=()=>{field.value=words;box.replaceChildren();box.hidden=true;$('tip').textContent='Review your selection.';update();field.focus();};
        box.append(button);
      }
      if(i<lines.length){
        const next=document.createElement('button');next.textContent='More lines ↓';
        next.onclick=()=>{next.remove();more()};box.append(next);
      }
    }
    more();
  }
  update();
}
field.oninput=update;
$('clear').onclick=()=>{reset();field.focus()};
$('sample').onclick=()=>{
  field.value='Does 10K views on a YouTube Short mean 10,000 people watched?';
  $('tip').textContent='Example · Edit the question or check it as written.';update();
};
$('check').onclick=()=>{
  if($('check').disabled)return;
  note=relatedNote(field.value,NOTES);
  $('result').hidden=false;
  $('tag').textContent=note?'RELATED SOURCE · NO VERDICT':'NO LOCAL MATCH';
  $('headline').textContent=note?note.question:'This line is still unchecked.';
  $('answer').textContent=note?note.answer:'No related note in this beta. You can search for the original source below.';
  $('source').hidden=$('copy').hidden=!note;
  $('share').hidden=!note||!navigator.share;
  if(note){
    $('source').textContent=note.publisher+' ↗';$('source').href=note.url;
  }
  $('headline').focus({preventScroll:true});$('result').scrollIntoView({block:'nearest'});
};
$('search').onclick=()=>{
  if($('result').hidden||$('check').disabled)return;
  window.open(lookupUrl(field.value),'_blank','noopener,noreferrer');
};
$('share').onclick=async()=>{
  if(!note)return;
  try{await navigator.share({text:note.answer,url:note.url})}
  catch(error){if(error.name!=='AbortError')$('copied').textContent='Use Copy reply instead.'}
};
$('copy').onclick=async()=>{
  if(!note)return;
  const body=note.answer+'\n'+note.publisher+' · '+note.url;
  try{await navigator.clipboard.writeText(body);$('copied').textContent='Copied with source.'}
  catch{const box=$('copyText');box.value=body;box.hidden=false;box.focus();box.select();$('copied').textContent='Select and copy the reply below.'}
};
if(incoming){
  try{openShare(JSON.parse(decodeURIComponent(incoming)))}catch{openShare({invalid:true})}
}else update();
