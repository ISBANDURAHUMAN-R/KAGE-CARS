// Perspective road renderer. All roadside objects and traffic share the same bend and depth model.
(() => {
'use strict';
const {bend,clamp}=Racing;
const canvas=document.getElementById('world'),ctx=canvas.getContext('2d',{alpha:false});
const sky=document.getElementById('sky');
const sprites=new Map();
let w,h,dpr;
function resize(){
 const cap=Math.sqrt(2600000/(innerWidth*innerHeight));
 dpr=Math.min(2,devicePixelRatio||1,cap);
 w=canvas.width=Math.round(innerWidth*dpr);h=canvas.height=Math.round(innerHeight*dpr);
 ctx.imageSmoothingEnabled=true;
}
function polygon(p,color,c=ctx){
 c.beginPath();c.moveTo(p[0],p[1]);
 for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
 c.closePath();c.fillStyle=color;c.fill();
}
function rect(x,y,a,b,color,c=ctx){c.fillStyle=color;c.fillRect(x,y,a,b)}
function sprite(name,width,height,draw){
 if(!sprites.has(name)){
  const img=document.createElement('canvas');img.width=width;img.height=height;
  draw(img.getContext('2d'));sprites.set(name,img);
 }
 return sprites.get(name);
}
function palm(n){
 return sprite('p'+n,450,680,c=>{
  let seed=n+74;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const shade=['#170e2c','#211033','#311737'][n],edge='#a33d52';
  c.translate(225,180);
  c.beginPath();c.moveTo(-23,502);c.quadraticCurveTo(24,194,-7,-2);c.lineTo(5,-1);c.quadraticCurveTo(36,245,10,502);c.fillStyle=shade;c.fill();
  c.beginPath();c.moveTo(-23,499);c.quadraticCurveTo(24,194,-7,-2);c.strokeStyle='#cf5665';c.lineWidth=3;c.stroke();
  for(let i=0;i<30;i++){
   const b=i*16,t=b/500,x=41*t-50*t*t;
   polygon([x-8-t*7,b,x+7+t*7,b-5,x-9-t*7,b+3],i%3===0?'#6a2d49':'#351736',c);
  }
  for(let side of [-1,1])for(let i=0;i<7;i++){
   c.save();c.scale(side,1);c.rotate(-1.12+i*.36+rand()*.16);
   const length=116+rand()*80,curve=40+rand()*66;
   const y=t=>curve*(1.6*t*t-.98*t);
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(length*.5,-.49*curve,length,y(1));c.strokeStyle=shade;c.lineWidth=5;c.stroke();
   for(let j=0;j<32;j++){
    const a=j/32,x=length*a,b=y(a);
    const l=(8+Math.sin(Math.PI*a)*32)*(rand()*.5+.52);
    polygon([x,b-1,x+length/19,b+2,x+20,l+b,x+4,b+9],shade,c);
    polygon([x,b+1,x+6,b,x+21,b-l*.4,x+9,b-2],i%3===0?'#321538':shade,c);
    if(j%7===2)polygon([x,b,x+2,b,x+20,l+b],edge,c);
   }
   c.restore();
  }
 });
}
function lamp(){
 return sprite('light',250,520,c=>{
   polygon([184,520,195,520,195,93,186,80,110,54,62,54,62,61,110,61,185,90],'#1f1734',c);
   rect(184,96,2,424,'#fb8c75',c);
   rect(181,476,17,44,'#2a1e3e',c);
   const glow=c.createRadialGradient(64,60,4,64,60,62);
   glow.addColorStop(0,'#ffdf81ee');glow.addColorStop(.3,'#ff762a77');glow.addColorStop(1,'#ff5c0000');
   rect(0,0,130,130,glow,c);
   polygon([39,60,48,49,86,49,93,60],'#392039',c);rect(39,60,54,6,'#fff6a8',c);
 });
}
function chevron(){
 return sprite('chevron',140,210,c=>{
  rect(64,78,12,135,'#281c3e',c);rect(2,4,136,94,'#23162d',c);
  rect(5,7,130,88,'#ffde39',c);
  for(let x of [16,71])polygon([x,13,x+27,13,x+51,51,x+27,89,x,89,x+24,51],'#17122d',c);
 });
}
function vehicle(color){
 return sprite(color,360,210,c=>drawCar(c,180,168,292,color,0,false,false,true));
}
function skyLayer(r,H,heading){
 const width=Math.max(w*1.16,H*2.95);
 const height=width/2.7;
 const drift=Math.sin(heading)*.13*w;
 if(sky.naturalWidth){
   const sx=clamp((w-width)*.5-drift,w-width,0);
   ctx.drawImage(sky,sx,H-height*.92,width,height);
 }else{
   const g=ctx.createLinearGradient(0,0,0,H);
   g.addColorStop(0,'#352478');g.addColorStop(.55,'#f6516b');g.addColorStop(1,'#ffbd46');
   rect(0,0,w,H*1.1,g);
 }
 const sea=ctx.createLinearGradient(0,H,0,H+.25*h);
 sea.addColorStop(0,'#dd5c69');sea.addColorStop(.13,'#922f69');sea.addColorStop(.47,'#41265b');sea.addColorStop(1,'#181435');
 rect(0,H,w,h-H,sea);
 for(let i=0;i<80;i++){
  const y=H+(i/80)**2*.3*h;
  const x=((i*17.37%1)*w-.08*w+Math.sin(i+r.elapsed*.75)*w*.018);
  rect(x,y,(.02+i%9*.023)*w,.0012*h,i%3?'#ffa57a55':'#ffdf9577');
 }
}
function render(r,color,reduced,plate){
 if(!w)resize();
 const portrait=h>w,boost=r.boost && !reduced;
 const horizon=h*(portrait?.395:.431),bottom=h*(portrait?.756:.843);
 const cw=Math.min(w*.222,h*.369,portrait?w*.4:w);
 const carW=portrait?Math.min(w*.398,h*.284):cw;
 const f=(portrait?w*.98:Math.min(w*.78,h*1.43))*(boost?.92:1);
 const scale=carW/2.34,z0=f/scale,eye=(bottom-horizon)/scale;
 const cameraX=r.x*(portrait?.874:.775),center=w*.5;
 const k=r.route===0?1:r.route===1?.8:1.2;
 const heading=(-.66*Math.cos(k*r.z/103)-.22*Math.cos(k*r.z/64)-.34*Math.cos(k*r.z/189)+.8)*.85;
 ctx.save();
 if(r.shake && !reduced){
  ctx.translate((Math.random()-.5)*.018*w*r.shake,(Math.random()-.5)*.02*h*r.shake);
  ctx.translate(w*.5,h*.5);ctx.scale(1.026,1.026);ctx.translate(-w*.5,-h*.5);
 }
 skyLayer(r,horizon,heading);
 const dx=[],dz=2;
 let off=0,slope=0;
 for(let z=0;z<=482;z+=dz){
  dx.push(off);let a=bend(r.z+z,r.route)*dz;
  off+=(slope+.5*a)*dz;slope+=a;
 }
 function project(z){
  const u=Math.max(z/dz,0),i=Math.min(239,Math.floor(u)),s=f/(z+z0);
  const curve=dx[i]+(dx[i+1]-dx[i])*(u-i);
  return {s,x:center+s*(curve-cameraX),y:horizon+s*eye};
 }
 const near=-z0*(h-bottom)/(h-horizon)-.1;
 const objects=[];
 const base=Math.floor(r.z/4)*4;
 const far=420;
 const at=z=>project(z-r.z);
 const road=ctx.createLinearGradient(0,horizon,0,h);
 road.addColorStop(0,'#ae5a6c');road.addColorStop(.16,'#594364');road.addColorStop(.53,'#342f4b');road.addColorStop(1,'#211e35');
 const vertex=[];
 const left=[],right=[];
 for(let a=base+far;a>r.z+near;a-=4)vertex.push(at(a));
 vertex.push(project(near));
 for(const p of vertex){left.push(p.x-6.72*p.s,p.y);right.push(p.x+6.72*p.s,p.y)}
 const reversed=[];
 for(let a=right.length-2;a>=0;a-=2)reversed.push(right[a],right[a+1]);
 polygon(left.concat(reversed),road);
 function strip(p,q,x1,x2,col){
  const l=p.x+p.s*x1,rt=p.x+p.s*x2,l2=q.x+q.s*x1,r2=q.x+q.s*x2;
  if(Math.max(rt,r2)<0||Math.min(l,l2)>w)return;
  polygon([l,p.y-.28,rt,p.y-.28,r2,q.y+.28,l2,q.y+.28],col);
 }
 function rail(p,q,x,low,high,col){
  const px=p.x+x*p.s,qx=q.x+x*q.s;
  if((px<0&&qx<0)||(px>w&&qx>w))return;
  polygon([px,p.y-p.s*high,qx,q.y-q.s*high,qx,q.y-q.s*low,px,p.y-p.s*low],col);
 }
 // Project the rocky shoreline as a continuous strip. The expert route runs
 // between much taller walls that open to a view of the bay at intervals.
 for(let i=1;i<vertex.length;i++){
   const a=base+far-i*4,p=vertex[i-1],q=vertex[i];
   for(const side of [-1,1]){
    const bank=r.route===1?12:13;
    strip(p,q,side<0?-bank:6.7,side<0?-6.7:bank,
      r.route===1?(a%8?'#bd645d':'#c76b60'):(a%8?'#482342':'#40213e'));
    const t=a+side*162;
    const cliffs=r.route===2;
    const rise=z=>Math.max(.06,(cliffs?3.8:-.85)+Math.sin(z/102)*(cliffs?6:1.2)+Math.sin(z/58)*1.18+Math.sin(z/5.4)*.29);
    const height0=rise(t+4),height1=rise(t);
    const x1=p.x+side*p.s*bank,x2=q.x+side*q.s*bank;
    const y1=p.y-p.s*height0,y2=q.y-q.s*height1;
    const x3=x2-side*1.95*q.s,x4=x1-side*1.95*p.s;
    const tint=(Math.sin(t*2.25)+Math.sin(t/5.2))*.5;
    polygon([x1,y1,x2,y2,x3,q.y+1,x4,p.y+1],tint>.34?'#6a3353':tint<-.1?'#391b3d':'#522545');
    polygon([x1,y1,x2,y2,x3,q.y+1],tint>.2?'#793b53':'#321b3c');
    polygon([x1,y1,x2,y2,x2-side*.28*q.s,y2+.28*q.s],cliffs?'#ea765e':'#aa5661');
    strip(p,q,side<0?-7.4:6.7,side<0?-6.7:7.4,'#251834');
   }
 }
 for(let i=1;i<vertex.length;i++){
   const start=base+far-i*4,p=vertex[i-1],q=vertex[i],a=start/4;
   if(a%2)strip(p,q,-6.72,6.72,'#fcbbbb06');
   for(const lane of [-3.94,0,3.94])for(const side of [-1,1]){
    const x=lane+side*.84;
    strip(p,q,x-.21,x+.21,'#150f2a13');
    strip(p,q,x+.065,x+.106,'#140c2612');
   }
   for(const sign of [-1,1]){
    const x=sign*5.95;
    strip(p,q,x-.086,x+.086,'#ffe7ac');
    strip(p,q,sign*6.38-.29,sign*6.38+.29,a%2?'#fc624f':'#ffe3c7');
    if(a%3===0)strip(p,q,sign*1.97-.089,sign*1.97+.089,'#ffe9d4ed');
    const edge=6.68*sign;
    if(Math.abs(q.x+q.s*edge-center)<w*.57)rect(q.x+q.s*(edge-.08),q.y-q.s*.79,q.s*.16,q.s*.79,'#1c142f');
    rail(p,q,edge,.25,.76,'#342039');
    rail(p,q,edge,.6,.72,'#8e5b71');
    rail(p,q,edge,.71,.78,'#ffb181');
    rail(p,q,edge,.3,.35,'#75516a');
    if(a%2===0)rect(p.x+p.s*(edge-.12),p.y-.69*p.s,.24*p.s,.135*p.s,'#ffdf65');
   }
 }
 // Asphalt glints and linear scuff marks move in world space.
 for(let i=0;i<180;i++){
  let z=((i*17.474-r.z)%44+44)%44+near;
  const p=project(z),q=project(z+.4+i%6*.14),x=(i*7.139%11.7)-5.85;
  strip(q,p,x,x+(i%4+1)*.009,i%3?'#ffd2b00c':'#130b2a2b');
 }
 const seed=Math.floor((r.z+near)/12);
 for(let i=seed;i<=seed+35;i++){
  for(const side of [-1,1]){
   const a=i*12+(side===1?4:0);
   if(a-r.z<near)continue;
   const p=at(a),type=(i+(side===1?1:0)+300)%4;
   const cv=bend(a+42,r.route);
   const arrow=Math.abs(cv)>.0011 && Math.sign(cv)!==side && type%2;
   const isLamp=type===0;
   const x=p.x+side*p.s*(isLamp?7.32:arrow?7.51:9.15+1.04*Math.sin(i*.53));
   const height=p.s*(isLamp?8.7:arrow?3.2:9.7+2.1*Math.sin(i+side));
   if(x<-height*.46||x>w+height*.46)continue;
   if(r.route===2 && isLamp===false && !arrow && i%2===0)continue;
   objects.push({z:a,type:'sprite',x,y:p.y,height,flip:arrow?Math.sign(cv):side,lamp:isLamp,img:arrow?chevron():isLamp?lamp():palm(Math.abs(i+side)%3)});
  }
 }
 for(let i=1;i<=3;i++){
  const z=i*r.config.length/3;
  if(z-r.z>near&&z-r.z<far)objects.push({type:'gate',z,last:i===3});
 }
 for(const car of r.cars)if(car.z-r.z>near && car.z-r.z<far && !car.done)objects.push({type:'car',z:car.z,car});
 objects.sort((a,b)=>b.z-a.z);
 for(const o of objects){
   if(o.type==='sprite'){
     let width=o.height*o.img.width/o.img.height;
     ctx.save();
     ctx.translate(o.x,o.y);ctx.scale(o.flip,1);
     ctx.drawImage(o.img,-width*(o.lamp?.76:.5),-o.height,width,o.height);ctx.restore();
   }else if(o.type==='gate'){
     const p=at(o.z);
     ctx.save();ctx.translate(p.x,p.y);ctx.scale(p.s,p.s);
     for(const side of [-1,1])rect(side*6.4-.13,-6.4,.26,6.4,'#19142a');
     rect(-6.68,-7,13.36,1.56,'#151028');rect(-6.68,-5.48,13.36,.09,'#ffda26');
     for(let i=0;i<24;i++){
       rect(-6.55+(i%6)*.27,-6.88+Math.floor(i/6)*.34,.27,.34,(i+Math.floor(i/6))%2?'white':'#151028');
       rect(4.93+(i%6)*.27,-6.88+Math.floor(i/6)*.34,.27,.34,(i+Math.floor(i/6))%2?'white':'#151028');
     }
     ctx.font='italic 900 1.09px Barlow,Arial';ctx.textAlign='center';ctx.fillStyle='#ffe023';
     ctx.fillText(o.last?'FINISH':'CHECKPOINT',0,-5.86,9.5);ctx.restore();
     const p1=at(o.z+1),p2=at(o.z+.5),p3=at(o.z);
     for(let j=-12;j<12;j++){strip(p1,p2,j*.5,(j+1)*.5,j%2?'#e8e4ff':'#1b152e');strip(p2,p3,j*.5,(j+1)*.5,j%2?'#1b152e':'#e8e4ff')}
   }else{
     let p=at(o.z),width=p.s*2.24*360/292;
     if(o.car.hit)ctx.globalAlpha=clamp((o.z-r.z)/5,0,.67);
     ctx.drawImage(vehicle(o.car.color),p.x+p.s*o.car.x-width*.5,p.y-width*168/360,width,width*210/360);
     ctx.globalAlpha=1;
   }
 }
 if(boost){
  const t=r.elapsed;
  for(let i=0;i<40;i++){
   let x=((i*39.351%1)-.5)*w*1.9,y=(((i*7.397)%1)-.37)*h*1.9,m=((t*3+i*.13)%1)+.23;
   if(Math.abs(x)<w*.43)continue;
   polygon([center+x*m,horizon+y*m,center+x*(m+.3),horizon+y*(m+.3),center+x*m,horizon+y*m+3*dpr],'#ffeece65');
  }
 }
 const y=bottom+(reduced?0:Math.sin(r.z*.37)*r.v*.00003*h);
 drawCar(ctx,center+(r.x-cameraX)*scale,y,carW,color,r.turn,r.brake,r.boost,false,plate);
 if(r.flash)rect(0,0,w,h,'rgba(255,69,28,'+r.flash*(reduced?.08:.29)+')');
 ctx.restore();
}
window.Scenery={render,resize};
})();
