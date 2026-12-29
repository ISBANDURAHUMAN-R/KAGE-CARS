// Distances are in metres, speed is in m/s and time is in seconds.
(() => {
'use strict';
const routes=[
  {name:'Sunset Highway',length:4200,level:'Normal',start:31,bonus:22,curve:.0019,density:116},
  {name:'Palm Bay',length:3000,level:'Easy',start:26,bonus:19,curve:.0013,density:154},
  {name:'Canyon Run',length:5400,level:'Expert',start:33,bonus:26,curve:.0026,density:95}
];
const paints=[['Rally Red','#f03229'],['Solar Gold','#ffc321'],['Lagoon','#17e3c3'],['Electric Blue','#2b84ff'],['Wild Orchid','#bf66ff'],['Pearl White','#f1f4ff']];
const trafficPaint=['#ffc21d','#38aaec','#faf5ea','#d278ff','#43c9ac','#fb6451','#b1bdce'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const speed=66, maxBoost=88, lane=3.94;
function start(route){
  let seed=73+route*10;
  function random(){seed=seed*16807%2147483647;return seed/2147483647}
  const config=routes[route];
  const cars=[];
  let prev=0;
  // Same traffic on each attempt, no three-car walls.
  for(let s=94;s<config.length+100;s+=config.density*(.84+random()*.4)){
    let pick=s===94?0:Math.floor(random()*3)-1;
    if(prev===pick && s>94)pick=(pick+2)%3-1;
    prev=pick;
    const v=24.5+random()*2.2;
    const add=(l,z)=>cars.push({x:l*lane,z,v,color:trafficPaint[Math.floor(random()*7)],done:false,hit:false});
    add(pick,s);
    if(route!==1 && s>300 && random()<(route===2?.46:.25))add((pick+2)%3-1,s+9);
  }
  return {config,route,cars,x:0,z:0,v:0,turn:0,time:config.start,elapsed:0,sector:1,passes:0,
    turbo:1,boost:false,brake:false,lock:false,bump:0,shake:0,flash:0,end:'',max:0};
}
function bend(s,route){
  const k=route===0?1:route===1?.8:1.2;
  return routes[route].curve*(.7*Math.sin(s*k/103)+.51*Math.sin(s*k/64)+.36*Math.sin(s*k/189))*clamp((s-90)/170,0,1);
}
function step(r,key,dt,event){
  if(r.end)return;
  const was=r.boost;
  r.brake=!!key.brake;
  if(!key.boost || r.turbo>.12)r.lock=false;
  r.boost=!!key.boost && !r.brake && r.turbo>0 && !r.lock;
  if(!was && r.boost)event('boost');
  r.turbo=clamp(r.turbo+dt*(r.boost?-.225:.009),0,1);
  if(!r.turbo)r.lock=true;
  r.v=clamp(r.v+dt*(r.brake?-33:r.boost?28:r.v>speed?-17:key.gas?16.2:-8),0,maxBoost);
  if(!r.boost && key.gas && !r.brake && Math.abs(r.v-speed)<17*dt)r.v=speed;
  const side=(key.right?1:0)-(key.left?1:0);
  r.turn+=(side-r.turn)*(1-Math.exp(-dt*(side?9.2:13)));
  r.x+=dt*(r.turn*(6.6+r.v*.060)*Math.min(1,r.v/9)-bend(r.z,r.route)*r.v*r.v*.27);
  r.bump=Math.max(0,r.bump-dt);
  r.shake=Math.max(0,r.shake-2.4*dt);
  r.flash=Math.max(0,r.flash-3.9*dt);
  if(Math.abs(r.x)>5.23){
    if(r.v>26 && !r.bump){r.v*=.77;r.bump=.95;r.shake=.56;r.flash=.7;event('wall')}
    r.x=Math.sign(r.x)*5.23;
    const wallMin=(key.gas||r.boost)&&!r.brake?Math.min(r.v,16):0;
    r.v=Math.max(wallMin,r.v-dt*24);
  }
  r.z+=r.v*dt;
  r.time-=dt;
  r.elapsed+=dt;
  r.max=Math.max(r.v,r.max);
  for(const c of r.cars){
    c.z+=dt*c.v;
    const gap=c.z-r.z;
    if(gap>7||c.done)continue;
    const dx=Math.abs(c.x-r.x);
    if(!c.hit && gap<3.8 && gap>-2 && dx<1.98 && r.v>c.v){
      c.hit=true;
      if(!r.bump){
        r.v=Math.max(c.v+2,r.v*.47);r.bump=1.1;r.shake=1;r.flash=1;r.time-=1.5;
        r.x=clamp(r.x+(r.x>=c.x?.65:-.65),-5.22,5.22);
        event('hit');
      }
    }
    if(gap<-2){
      c.done=true;
      if(!c.hit){
        r.passes++;
        const close=dx<2.95;
        r.turbo=clamp(r.turbo+(close?.21:.105),0,1);
        event(close?'close':'pass');
      }
    }
  }
  if(r.z>=r.config.length*r.sector/3){
    if(r.sector<3){r.sector++;r.time+=r.config.bonus;event('checkpoint')}
    else {r.end='finish';r.z=r.config.length}
  }
  if(r.time<=0&&!r.end){r.end='timeout';r.time=0}
}
window.Racing={routes,paints,start,bend,step,clamp};
})();
