global.window=global;
const assert=require('node:assert/strict'),fs=require('fs');
const base=__dirname+'/coast-rush/dist/';
for(const file of fs.readdirSync(base).filter(f=>f.endsWith('.js')))new Function(fs.readFileSync(base+file,'utf8'));
require(base+'engine.js');
for(let i=0;i<3;i++){
 for(const mode of ['idle','handsOff','boostOnly','avoid','avoidBoost']){
  const r=Racing.start(i),events={};
  let goal=0;
  for(let n=0;n<18000&&!r.end;n++){
    if(mode.startsWith('avoid')&&n%12===0){
      const ahead=r.cars.filter(c=>!c.done && c.z-r.z<46 && c.z-r.z>-1);
      const lanes=[0,-3.94,3.94].filter(l=>ahead.every(c=>Math.abs(c.x-l)>2));
      if(!lanes.includes(goal)&&lanes.length)goal=lanes.sort((a,b)=>Math.abs(r.x-a)-Math.abs(r.x-b))[0];
    }
    const ctrl={gas:mode!=='idle',boost:mode==='avoidBoost'||mode==='boostOnly',right:mode.startsWith('avoid')&&goal>r.x+.45,left:mode.startsWith('avoid')&&goal<r.x-.45};
    Racing.step(r,ctrl,1/120,name=>events[name]=(events[name]||0)+1);
    assert.ok(Number.isFinite(r.v+r.x+r.z+r.time)&&r.v>=0&&Math.abs(r.x)<=5.231&&r.turbo>=0&&r.turbo<=1);
  }
  console.log(r.config.name,mode,r.end,r.z.toFixed(0),r.elapsed.toFixed(2),events);
  if(mode==='avoidBoost'){assert.equal(r.end,'finish');assert.equal(events.checkpoint,2)}
  if(mode==='idle')assert.equal(r.end,'timeout');
 }
}
