(() => {
'use strict';
const $=id=>document.getElementById(id);
const {routes,paints,clamp}=Racing;
const menu=$('menu'),game=$('race'),panel=$('panel'),body=$('contents');
let settings={sound:true,auto:true,miles:false,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,route:0,paint:0,best:[0,0,0],plate:''};
try{
  const s=JSON.parse(localStorage.getItem('coastRush.1'));
  if(s && paints[s.paint] && routes[s.route] && Array.isArray(s.best))Object.assign(settings,s);
}catch{}
const cleanPlate=v=>String(v??'').toUpperCase().replace(/[^A-Z0-9 ]/g,'').trim().slice(0,8);
const plateText=()=>cleanPlate(settings.plate)||'KAGE';
function save(){try{localStorage.setItem('coastRush.1',JSON.stringify(settings))}catch{}}
function timer(t){
 if(!t)return '--:--.--';
 const c=Math.floor(t*100);
 return [Math.floor(c/6000),Math.floor(c/100)%60,c%100].map(n=>String(n).padStart(2,'0')).join(':').replace(/:(\d\d)$/,'.$1');
}
const dist=(m,d=1)=>(m/(settings.miles?1609.344:1000)).toFixed(d)+(settings.miles?' mi':' km');
const speed=v=>Math.round(v*(settings.miles?2.23694:3.6));
const unit=()=>settings.miles?'mph':'km/h';
function icon(id,symbol,text){
 const btn=$(id);btn.querySelector('use').setAttribute('href','#'+symbol);
 btn.setAttribute('aria-label',text);btn.title=text;
}
function updateMenu(){
 const route=routes[settings.route];
 $('course').textContent=route.name;$('length').textContent=dist(route.length);
 $('record').textContent=timer(settings.best[settings.route]);
 icon('soundBtn',settings.sound?'sound':'mute',settings.sound?'Mute sound':'Enable sound');
 $('wideBtn').hidden=!document.fullscreenEnabled&&!document.webkitFullscreenEnabled;
}
if(!settings.sound)fx.setEnabled(false);
updateMenu();
let state='menu',view='',race,preview=0,previous='',isRecord=false,frameId=0,last=0;
let pressed=new Set(),touches=new Map(),count=0,msgDuration=0;
const touchLayout=matchMedia('(pointer:coarse),(max-aspect-ratio:1/1)');
let accumulator=0;
const button=(action,label,primary=true)=>'<button class="bar '+(primary?'yellow':'')+'" data-do="'+action+'"><span>'+label+'</span></button>';
const data=(label,val)=>'<div class="data"><span>'+label+'</span><strong>'+val+'</strong></div>';
const keys=(action,html)=>'<div class="data"><span>'+action+'</span><div class="keys">'+html+'</div></div>';
function controls(){
 const map=touchLayout.matches
  ?keys('Steer','Left and right pads')+keys('Brake','Brake pad')+keys('Nitro','Hold the bolt')+keys('Pause','Pause icon')
  :keys('Steer','<kbd>A</kbd><kbd>D</kbd><span>or</span><kbd>←</kbd><kbd>→</kbd>')+
   keys('Accelerate','<kbd>W</kbd><span>or</span><kbd>↑</kbd>')+keys('Brake','<kbd>S</kbd><span>or</span><kbd>↓</kbd>')+
   keys('Nitro','<kbd>Space</kbd>')+keys('Pause','<kbd>Esc</kbd>');
 return '<p>Each checkpoint adds '+routes[settings.route].bonus+' seconds. Pass cars to refill nitro. Close passes earn double. Hitting a car costs 1.5 seconds.</p>'+
 map+'<p>'+(settings.auto?'Auto-accelerate is on. You only need to steer, brake and boost.':touchLayout.matches?'Hold Gas to accelerate.':'Hold W or ↑ to accelerate.')+'</p>'+button('back','Got it');
}
function showSettings(){
 return '<button class="line" data-open="plate"><span>Number plate</span><em>'+plateText()+'</em></button>'+
 [['sound','Sound effects'],['auto','Auto-accelerate'],['miles','Speed units'],['reduced','Reduce motion']].map(([k,label])=>
 '<button class="line" data-option="'+k+'" aria-pressed="'+settings[k]+'"><span>'+label+'</span>'+(k==='miles'?'<em>'+unit()+'</em>':'<span class="switch"></span>')+'</button>').join('')+button('back','Done');
}
function plateEditor(){
 const val=cleanPlate(settings.plate);
 return '<p>Enter the name for your car’s number plate. You can change it anytime in Settings.</p>'+
 '<form id="plateForm" class="plateForm"><input id="plateInput" class="plateInput" type="text" maxlength="8" autocomplete="nickname" spellcheck="false" placeholder="KAGE" value="'+val+'" aria-label="Number plate name">'+
 '<small class="plateHint">Up to 8 letters or numbers</small>'+
 '<button class="bar yellow" type="submit"><span>Save plate</span></button></form>';
}
function savePlate(value){
 settings.plate=cleanPlate(value)||'KAGE';
 save();
}
function garage(){
 return '<canvas id="preview" width="800" height="400" aria-label="Preview of your car"></canvas><div id="paintName" aria-live="polite"></div><div class="swatches">'+paints.map(([name,hex],i)=>
 '<button class="paint" title="'+name+'" aria-label="'+name+'" data-paint="'+i+'" style="--paint:'+hex+'"></button>').join('')+'</div>'+button('equip','Apply paint');
}
function paint(index){
 preview=index;
 const c=$('preview').getContext('2d');
 c.clearRect(0,0,800,400);drawCar(c,400,347,595,paints[index][1],0,false,false,false,plateText());
 $('paintName').textContent=paints[index][0];
 for(const b of panel.querySelectorAll('[data-paint]'))b.setAttribute('aria-pressed',+b.dataset.paint===preview);
}
function tracks(){
 return routes.map((r,i)=>'<button class="pick" data-route="'+i+'" aria-pressed="'+(settings.route===i)+'"><strong>'+r.name+'</strong><small>'+dist(r.length)+' &nbsp;·&nbsp; '+r.level+' &nbsp;·&nbsp; '+timer(settings.best[i])+'</small></button>').join('');
}
function open(type){
 const titles={garage:'Garage',tracks:'Select track',settings:'Settings',plate:'Number plate',controls:'How to play',pause:'Paused',results:race?.end==='timeout'?'Time’s up':isRecord?'New best!':'Race complete'};
 let html='';
 previous=view;view=type;
 switch(type){
 case 'garage':html=garage();break;
 case 'controls': html=controls();break;
 case 'tracks':html=tracks();break;
 case 'settings':html=showSettings();break;
 case 'plate':html=plateEditor();break;
 case 'pause':html=data('Track',race.config.name)+data('Time elapsed',timer(race.elapsed||.001))+button('resume','Resume')+button('race','Restart',false)+button('settings','Settings',false)+button('home','Main menu',false);break;
 case 'results':html=data(race.config.name,race.end==='finish'?timer(race.elapsed):dist(race.z,2)+' / '+dist(race.config.length))+data('Best time',timer(settings.best[race.route]))+data('Overtakes',race.passes)+data('Top speed',speed(race.max)+' '+unit())+button('race','Race again')+button('home','Main menu',false);break;
 }
 $('panelTitle').textContent=titles[type];body.innerHTML=html;
 if(type==='garage')paint(settings.paint);
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;
 $('dismiss').setAttribute('aria-label','Close');
 if(type==='plate'){
  const inp=$('plateInput');
  inp?.focus({preventScroll:true});
  inp?.select();
 }else if(type==='pause'||type==='results')body.querySelector('button').focus({preventScroll:true});
}
function close(){if(panel.open)panel.close();view='';body.replaceChildren()}
function back(){
 if(view==='plate'){
  if(!settings.plate)savePlate('KAGE');
  if(previous==='settings')open('settings');
  else close();
 }
 else if(view==='pause')resume();
 else if(view==='results')home();
 else if(state==='paused'&&previous==='pause')open('pause');
 else close();
}
function resetInput(){
 pressed.clear();touches.clear();
 document.querySelectorAll('#touch button').forEach(b=>b.classList.remove('pressed'));
}
function home(){
 state='menu';cancelAnimationFrame(frameId);resetInput();close();
 fx.update(0,false,false,false);
 menu.hidden=false;game.hidden=true;updateMenu();
}
function play(){
 cancelAnimationFrame(frameId);close();resetInput();document.activeElement?.blur();
 menu.hidden=true;game.hidden=false;state='countdown';msgDuration=0;count=2.55;
 race=Racing.start(settings.route);accumulator=0;Scenery.resize();
 $('message').textContent='';$('banner').textContent='3';
 $('hint').textContent=(settings.auto?'':'W / ↑  Gas     ')+'A D  /  ← →   Steer     ·     Space   Nitro';
 fx.play('tick');last=performance.now();draw();
 frameId=requestAnimationFrame(loop);
}
function pause(){
 if(state!=='countdown'&&state!=='racing')return;
 cancelAnimationFrame(frameId);state='paused';resetInput();
 fx.update(0,false,false,false);open('pause');
}
function resume(){
 close();resetInput();state=count>0?'countdown':'racing';
 document.activeElement?.blur();last=performance.now();
 frameId=requestAnimationFrame(loop);
}
function finish(){
 state='results';fx.update(0,false,false,false);resetInput();
 const best=settings.best[race.route];isRecord=race.end==='finish'&&(!best||race.elapsed<best);
 if(isRecord){settings.best[race.route]=race.elapsed;save()}
 fx.play(race.end==='finish'?'finish':'tick');open('results');
}
function event(name){
 fx.play(name==='close'?'pass':name==='wall'?'hit':name);
 const msgs={close:'Close pass   +21% nitro',checkpoint:'Checkpoint   +'+race.config.bonus+'s',hit:'Collision   −1.5s',wall:'Guardrail!'};
 if(msgs[name] && (name!=='close'||msgDuration<.2)){
   $('message').textContent=msgs[name];msgDuration=name==='checkpoint'?1.8:1;
 }
}
function draw(){
 Scenery.render(race,paints[settings.paint][1],settings.reduced,plateText());
 $('left').textContent=race.time.toFixed(1);
 $('left').style.color=race.time<6?'#ff7164':'white';
 $('travel').textContent=dist(race.z,2);
 $('checkpoint').textContent='Sector  '+race.sector+' / 3';
 $('path').style.transform='scaleX('+(race.z/race.config.length)+')';
 $('fuel').style.transform='scaleX('+race.turbo+')';
 $('fuel').style.background=race.boost?'#52ebff':'';
 $('velocity').firstElementChild.textContent=speed(race.v);
 $('velocity').lastElementChild.textContent=unit();
 game.querySelector('[data-key=gas]').hidden=settings.auto;
 if(count>0)$('banner').textContent=Math.ceil(count/.85);
 else {
   $('banner').textContent=race.elapsed<.75?'Go!':'';
   $('hint').textContent=(!settings.auto && !race.v && race.elapsed<6)?'Hold W or ↑ to accelerate':'';
 }
}
const held=(a,b,c)=>pressed.has(a)||pressed.has(b)||[...touches.values()].includes(c);
function loop(now){
 if(state!=='countdown'&&state!=='racing')return;
 let dt=clamp((now-last)/1000,0,.25);last=now;
 if(state==='countdown'){
   const n=Math.ceil(count/.85);count-=dt;
   if(count<=0){state='racing';fx.play('go');dt=-count;count=0}
   else if(n!==Math.ceil(count/.85))fx.play('tick');
 }
 if(state==='racing'){
   const input={left:held('KeyA','ArrowLeft','left'),right:held('KeyD','ArrowRight','right'),gas:settings.auto||held('KeyW','ArrowUp','gas'),brake:held('KeyS','ArrowDown','brake'),boost:held('Space','ShiftLeft','boost')};
   msgDuration-=dt;if(msgDuration<=0)$('message').textContent='';
   accumulator+=dt;
   while(accumulator>=1/120){Racing.step(race,input,1/120,event);accumulator-=1/120}
   fx.update(race.v/78,race.boost,(race.brake&&race.v>25)||Math.abs(race.x)>5.17,true);
 }
 draw();
 if(race.end)finish();else frameId=requestAnimationFrame(loop);
}
function toggle(option,b){
 settings[option]=!settings[option];save();updateMenu();
 if(option==='sound')fx.setEnabled(settings.sound);
 if(b){b.setAttribute('aria-pressed',settings[option]);if(option==='miles')b.querySelector('em').textContent=unit()}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.dataset.key)return;
 fx.init();
 const d=b.dataset;
 if(b.id==='soundBtn')toggle('sound');
 else if(b.id==='wideBtn'){
  try{
   const f=document.fullscreenElement||document.webkitFullscreenElement
      ?(document.exitFullscreen||document.webkitExitFullscreen).call(document)
      :(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen).call(document.documentElement);
   f?.catch(()=>{$('wideBtn').hidden=true});
  }catch{$('wideBtn').hidden=true}
 }
 else if(b.id==='pauseBtn')pause();
 else if(b.id==='dismiss')back();
 else if(d.open)open(d.open);
 else if(d.option)toggle(d.option,b);
 else if('paint'in d)paint(+d.paint);
 else if('route'in d){settings.route=+d.route;save();updateMenu();close()}
 else switch(d.do){
  case 'back':back();break;
  case 'race':play();return;
  case 'settings':open('settings');break;
  case 'resume':resume();break;
  case 'home':home();break;
  case 'equip':settings.paint=preview;save();close();break;
 }
 fx.play('click');
});
for(const name of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(name,()=>{
 const big=!!(document.fullscreenElement||document.webkitFullscreenElement);
 icon('wideBtn',big?'small':'full',big?'Exit full screen':'Full screen');
});
panel.addEventListener('cancel',e=>{e.preventDefault();back()});
panel.addEventListener('click',e=>{if(e.target===panel)back()});
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 if(panel.open){
  if(!e.repeat&&e.code==='KeyP'&&view==='pause'){e.preventDefault();resume()}
  return;
 }
 if(state==='menu'){
   if(e.code==='Enter'&&!e.repeat&&!e.target.closest('button')){e.preventDefault();fx.init();play()}
   return;
 }
 if(e.code==='Escape'||e.code==='KeyP'){
  e.preventDefault();if(!e.repeat)pause();return;
 }
 if(['KeyA','KeyD','KeyW','KeyS','ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Space','ShiftLeft'].includes(e.code)){
  e.preventDefault();pressed.add(e.code);
 }
});
addEventListener('keyup',e=>pressed.delete(e.code));
for(const b of document.querySelectorAll('[data-key]')){
 b.addEventListener('pointerdown',e=>{
  e.preventDefault();b.setPointerCapture(e.pointerId);touches.set(e.pointerId,b.dataset.key);b.classList.add('pressed');
 });
 for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,e=>{
  touches.delete(e.pointerId);
  if(![...touches.values()].includes(b.dataset.key))b.classList.remove('pressed');
 });
}
addEventListener('submit',e=>{
 if(e.target.id==='plateForm'){
  e.preventDefault();
  fx.init();
  savePlate($('plateInput')?.value);
  fx.play('click');
  if(previous==='settings')open('settings');
  else close();
 }
});
addEventListener('resize',()=>{if(!game.hidden){Scenery.resize();draw()}});
addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
if(!settings.plate)open('plate');
})();
