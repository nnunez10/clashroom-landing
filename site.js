"use strict";
// Authored examples, never automated verdicts. Only public source links are copied.
const stories = [
  {
    topic:"Music", art:"Illustration of headphones over an audio waveform",
    claim:"Spotify now translates every song.", hook:"every song",
    status:"Missing context", finding:"Worldwide doesn’t mean every song.",
    excerpt:"For tracks with translations available, tap the translate icon on the lyrics card…",
    detail:"For tracks with translations available",
    why:"Spotify rolled out the feature worldwide. Whether you can use it still depends on the song.",
    source:"Spotify", date:"Feb 4, 2026", url:"https://newsroom.spotify.com/2026-02-04/lyric-translations-offline-previews/",
    reply:"I checked Spotify’s announcement. The feature went worldwide, but the song still needs a translation."
  },
  {
    topic:"Space", art:"Illustration of Saturn and its rings",
    claim:"Saturn lost its rings in 2025.", hook:"lost",
    status:"Misleading", finding:"The rings were still there.",
    excerpt:"…the interplanetary edge-on perspective makes the thin but otherwise bright rings seem to disappear.",
    detail:"seem to disappear",
    why:"In March 2025 the rings lined up edge-on with Earth. Think about looking at a sheet of paper from the side.",
    source:"NASA", date:"Nov 22, 2025", url:"https://science.nasa.gov/image-article/apod-2025-november-22-dione-and-rhea-ring-transit/",
    reply:"I had to look twice. NASA says the rings were edge-on from Earth. They were still there."
  },
  {
    topic:"Gaming", art:"Illustration of a game controller",
    claim:"Mario Kart World Grand Prix races can have up to 24 drivers.", hook:"up to 24",
    status:"Supported", finding:"This post kept the important words.",
    excerpt:"Up to 24 Drivers in Grand Prix Races",
    detail:"Up to 24",
    why:"Nintendo gives a maximum of 24 drivers. The post keeps that limit and doesn’t promise a full grid every race.",
    source:"Nintendo", date:"Apr 17, 2025", url:"https://www.nintendo.com/us/whatsnew/mario-kart-world-direct-revs-up-new-details-on-the-biggest-mario-kart-ever-coming-to-nintendo-switch-2-at-launch/",
    reply:"Yep, Nintendo says up to 24 drivers in Grand Prix. That’s the maximum."
  }
];
const byId = id => document.getElementById(id);
const dots = [...document.querySelectorAll(".dots button")];
const card = byId("card");
let current = 0, revision = 0;
function highlight(el,text,phrase) {
  const at = text.indexOf(phrase);
  if (at < 0) { el.textContent=text; return; }
  const mark=document.createElement("mark");
  mark.textContent=phrase;
  el.replaceChildren(text.slice(0,at),mark,text.slice(at+phrase.length));
}
function showCard() {
  const box=card.getBoundingClientRect();
  if(box.top<0 || box.bottom>window.innerHeight-4) card.scrollIntoView({block:"start",behavior:"instant"});
}
function resetCopy() {
  revision++;
  byId("feedback").textContent="";
  byId("manual").hidden=true;
  byId("manual").value="";
}
function selectClaim(n) {
  resetCopy();
  current=(n+stories.length)%stories.length;
  const story=stories[current];
  card.classList.remove("revealed");
  card.dataset.topic=story.topic.toLowerCase();
  byId("vote").hidden=false;
  byId("result").hidden=true;
  byId("topic").textContent=story.topic;
  byId("category-icon").setAttribute("href","#"+card.dataset.topic);
  card.querySelector(".art").setAttribute("aria-label",story.art);
  byId("count").textContent=(current+1)+" / "+stories.length;
  dots.forEach((d,i)=>d.setAttribute("aria-pressed",String(i===current)));
  byId("claim").textContent="“"+story.claim+"”";
  byId("claim").focus({preventScroll:true});
  showCard();
}
function reveal(choice) {
  const item=stories[current];
  byId("vote").hidden=true;
  highlight(byId("claim"),"“"+item.claim+"”",item.hook);
  byId("status").textContent=item.status;
  byId("voted").textContent=({yes:"You’d share it",no:"You’d hold off",skip:""})[choice];
  byId("finding").textContent=item.finding;
  highlight(byId("excerpt"),"“"+item.excerpt+"”",item.detail);
  byId("why").textContent=item.why;
  byId("source").href=item.url;
  byId("source").querySelector("span").textContent=item.source+" · "+item.date;
  byId("source").setAttribute("aria-label","Open source from "+item.source+", "+item.date+" in a new tab");
  byId("again").textContent=current===stories.length-1?"Play again":"Next post";
  card.classList.add("revealed");
  byId("result").hidden=false;
  byId("result").classList.add("enter");
  byId("finding").setAttribute("aria-label",item.status+". "+item.finding);
  byId("finding").focus({preventScroll:true});
  showCard();
}
for(const b of document.querySelectorAll("[data-choice]")) b.addEventListener("click",()=>reveal(b.dataset.choice));
dots.forEach((d,i)=>d.addEventListener("click",()=>selectClaim(i)));
byId("prev").onclick=()=>selectClaim(current-1);
byId("next").onclick=byId("again").onclick=()=>selectClaim(current+1);
byId("copyReply").onclick=async()=>{
  const epoch=revision;
  const item=stories[current],value=item.reply+"\n"+item.url;
  try{
    await navigator.clipboard.writeText(value);
    if(epoch===revision)byId("feedback").textContent="Copied with source link. “"+item.reply+"”";
  }catch{
    if(epoch!==revision)return;
    byId("feedback").textContent="Select and copy the reply below.";
    const area=byId("manual");
    area.hidden=false;area.value=value;area.focus();area.select();
  }
};
const film=byId("film"),video=byId("walkthrough"),reel=byId("reel");
const toggle=byId("toggle"),sound=byId("sound"),progress=byId("elapsed");
// Times use the original recording clock, including the separately captured still.
const shots=[
  [0,"Group chat","“The Moon landing was fake.”","Check the exact words from the post."],
  [2.85,"ClashRoom","Does that hold up?","The app flags a contradiction using a built-in example."],
  [5.7,"Saved","Keep the link handy.","Save the result, then open the source behind it."],
  [8.8,"NASA · Apollo 11","Go straight to NASA.","The mission record documents the July 20, 1969 landing."],
  [12.55,"Back in the app","Someone asks for proof.","Open your saved check."],
  [15.1,"Saved screen","There’s the source.","You can revisit the original record without starting over."],
  [17.95,"Back in the chat","Your turn.","Tap the reply to read NASA’s mission record."]
];
let active=-1,audioCtx=null,enabled=false;
const poster=document.querySelector(".poster");
if("IntersectionObserver" in window){
  const observer=new IntersectionObserver(entries=>{
    if(entries.some(item=>item.isIntersecting)){poster.classList.add("seen");observer.disconnect()}
  },{threshold:.2});
  observer.observe(poster);
}
function chime(n){
  if(!enabled || !audioCtx || audioCtx.state!=="running" || !film.open)return;
  const base=[330,294,392,523,330,392,523][n];
  const notes=n===6?[1,1.25,1.5,2]:[1,1.5];
  notes.forEach((ratio,i)=>{
    const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();
    const t=audioCtx.currentTime+i*.085;
    osc.type="sine";
    osc.frequency.setValueAtTime(base*ratio*.88,t);
    osc.frequency.exponentialRampToValueAtTime(base*ratio,t+.035);
    gain.gain.setValueAtTime(.0001,t);
    gain.gain.exponentialRampToValueAtTime(.065,t+.018);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.23);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t);osc.stop(t+.24);
  });
}
const AudioEngine=window.AudioContext||window.webkitAudioContext;
if(!AudioEngine)sound.hidden=true;
sound.onclick=async()=>{
  try{
    if(!audioCtx)audioCtx=new AudioEngine();
    if(!enabled)await audioCtx.resume();
    enabled=!enabled;
    sound.setAttribute("aria-pressed",String(enabled));
    sound.textContent=enabled?"Sound on":"Sound off";
    chime(Math.max(0,active));
  }catch{sound.hidden=true}
};
function renderShot(){
  const t=video.currentTime;
  progress.value=t;
  let n=0;
  while(n+1<shots.length && shots[n+1][0]<=t)n++;
  if(active===n)return;
  active=n;
  reel.dataset.shot=String(n);
  const [,cue,line,caption]=shots[n];
  byId("cue").textContent=cue;
  byId("line").textContent=line;
  byId("caption").textContent=caption;
  reel.classList.remove("kick");
  void reel.offsetWidth;
  reel.classList.add("kick");
  if(!video.paused)chime(n);
}
function setTransport(){
  toggle.textContent=video.ended?"Replay":video.paused?"Play":"Pause";
}
function playFilm(restart=false){
  if(restart||video.ended){
    if(video.currentTime>0)video.currentTime=0;
    active=-1;
  }
  video.playbackRate=1.25;
  renderShot();
  video.play().catch(()=>{if(film.open)setTransport()});
}
video.addEventListener("timeupdate",renderShot);
for(const e of ["play","pause","ended"])video.addEventListener(e,setTransport);
video.addEventListener("error",()=>{
  byId("caption").textContent="Can’t load the recording here. Try Original video below.";
  toggle.disabled=true;
});
document.querySelectorAll("[data-watch]").forEach(b=>b.addEventListener("click",()=>{
  film.showModal();film.scrollTop=0;playFilm(true);
}));
toggle.onclick=()=>{if(video.paused)playFilm();else video.pause()};
byId("restart").onclick=()=>playFilm(true);
byId("dismiss").onclick=()=>film.close();
film.addEventListener("close",()=>video.pause());
film.addEventListener("click",ev=>{
  const b=film.getBoundingClientRect();
  if(ev.target===film&&(ev.clientX<b.left||ev.clientX>b.right||ev.clientY<b.top||ev.clientY>b.bottom))film.close();
});
document.addEventListener("visibilitychange",()=>{if(document.hidden)video.pause()});


const storyDialog=byId("story"), introFilm=byId("intro-film");
byId("intro-play").onclick=()=>{
  storyDialog.showModal();
  storyDialog.scrollTop=0;
  if(introFilm.ended) introFilm.currentTime=0;
  introFilm.play().catch(()=>{if(storyDialog.open)introFilm.focus()});
};
byId("stop-intro").onclick=()=>storyDialog.close();
storyDialog.addEventListener("close",()=>introFilm.pause());
storyDialog.addEventListener("click",event=>{
  const r=storyDialog.getBoundingClientRect();
  if(event.target===storyDialog&&(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom))storyDialog.close();
});
byId("see-demo").onclick=()=>{
  introFilm.pause();
  storyDialog.close();
  poster.click();
};
document.addEventListener("visibilitychange",()=>{if(document.hidden)introFilm.pause()});
// Preserve direct links shared before this redesign.
function followLegacyLink(){
  const destination = new Map([
    ["#interactive-story","demo"], ["#the-file","demo"], ["#the-check","demo"],
    ["#prototype-proof","how"], ["#watch","how"], ["#walkthrough-section","how"],
    ["#faq-title","faq"], ["#why-clashroom","faq"], ["#signup-title","waitlist"]
  ]).get(location.hash);
  if(destination) byId(destination).scrollIntoView({block:"start"});
}
addEventListener("hashchange",followLegacyLink);
followLegacyLink();
