// ROS 2 trajectory data. Rows are ordered by timestep, then by zero-based agent ID.
// World axes use the conventions of the source file. The grid is z = 0.
// With orthographic projection the orbit, top and side views have a common scale.
const walls=[[4.5,3.5,3,3,1,6],[3.5,10,3,1,12,6],[4.5,16.5,3,3,1,6],[10,7.5,3,4,1,6],[10,12.5,3,4,1,6],[11.5,5.5,3,1,5,6],[11.5,14.5,3,1,5,6],[13.5,3.5,3,7,1,6],[13.5,16.5,3,7,1,6],[15,10,3,2,2,6],[16.5,10,3,1,6,6]];
const byId=id=>document.getElementById(id);
const canvas=byId('world'), ctx=canvas.getContext('2d'), bar=byId('timeline');
const run=byId('run'), focus=byId('focus'), box=byId('simbox'), full=byId('full');
const views=[...box.querySelectorAll('[data-view]')];
const color=['#5be4fa','#ffbd63','#b697ff','#69efb9','#78aaff','#ff8e99'];
const PI=Math.PI, count=32, steps=440;
let xyz, angle=-.52, pitch=.72, mag=1, playing=false, last, speed=1, choice=-1, hover=-1, drag=null;
let W=0,H=0, points=[], clock=Number(bar.value), req=0, view='iso';
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
function loc(t,k){
 const a=4*(Math.floor(t)*count+k),b=Math.min(a+4*count,xyz.length-4*(count-k)),f=t-Math.floor(t);
 return [0,1,2,3].map(j=>xyz[a+j]*(1-f)+xyz[b+j]*f);
}
function path(vertices,stroke,width=1,fill='',closed=false){
 ctx.beginPath();ctx.moveTo(...vertices[0].slice(0,2));
 for(let i=1;i<vertices.length;i++)ctx.lineTo(vertices[i][0],vertices[i][1]);
 if(closed)ctx.closePath();
 if(fill){ctx.fillStyle=fill;ctx.fill()}
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
}
function dot(p,r,fill){
 ctx.beginPath();ctx.arc(p[0],p[1],r,0,2*PI);ctx.fillStyle=fill;ctx.fill();
}
function resize(){
 const r=canvas.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);
 W=r.width;H=r.height;canvas.width=Math.round(W*d);canvas.height=Math.round(H*d);
 ctx.setTransform(d,0,0,d,0,0);draw();
}
function draw(){
 if(!xyz||!W||!H)return;
 ctx.clearRect(0,0,W,H);ctx.lineCap='round';ctx.lineJoin='round';
 const ca=Math.cos(angle),sa=Math.sin(angle),cp=Math.cos(pitch),sp=Math.sin(pitch);
 // Project the horizontal and elevation components, retaining camera depth for sorting.
 function basis(x,y,z){
  x-=10;y-=10;
  const u=x*ca-y*sa, v=x*sa+y*ca;
  return [u,-v*sp-z*cp,z*sp-v*cp];
 }
 const half=10*(Math.abs(ca)+Math.abs(sa));
 const dw=2*half,dh=2*half*Math.abs(sp)+6*cp;
 const scale=Math.min((W-30)/(dw+1.7),(H-25)/(dh+2.8))*mag;
 const cx=W*.49,cy=H*.5+scale*3*cp;
 function project(x,y,z){
  const [u,v,d]=basis(x,y,z);
  return [cx+scale*u,cy+scale*v,d];
 }
 const outline=[[0,0,0],[20,0,0],[20,20,0],[0,20,0]].map(v=>project(...v));
 path(outline,'#5985a9a6',1,'#18304960',true);
 for(let j=1;j<20;j++){
  const line=j%5?'#37527077':'#6185a58c';
  path([project(j,0,0),project(j,20,0)],line,.8);
  path([project(0,j,0),project(20,j,0)],line,.8);
 }
 for(const p of outline)dot(p,2,'#75a3c6');
 // Translucent extrusions let paths remain visible behind and below obstacles.
 const faces=[];
 for(const [x,y,z,w,l,h] of walls){
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
  const level=sign=>corners.map(([dx,dy])=>project(x+dx*w/2,y+dy*l/2,z+sign*h/2));
  const bottom=level(-1),top=level(1);
  const face=(pts,c,edge)=>faces.push({pts,c,edge,depth:pts.reduce((s,p)=>s+p[2],0)/4});
  for(let i=0;i<4;i++){
   const j=(i+1)%4;
   face([bottom[i],bottom[j],top[j],top[i]],i%2?'#22558152':'#3779a34a','#6dadcf63');
  }
  face(top,'#60acd980','#a0defba1');
 }
 faces.sort((a,b)=>a.depth-b.depth);
 for(const f of faces)path(f.pts,f.edge,.9,f.c,true);
 const selected=choice>=0?choice:hover;
 points=[];
 for(let k=0;k<count;k++){
  const p=loc(clock,k);
  points[k]={id:k,pos:p,at:project(...p),c:color[k%color.length]};
 }
 // Render fading history, or the entire recorded path for a selected drone.
 for(let k=0;k<count;k++){
  const {at,c}=points[k],solo=k===selected;
  if(choice>=0&&!solo)continue;
  if(solo){
   ctx.setLineDash([3,4]);
   const future=[at];
   for(let t=Math.ceil(clock);t<steps;t+=2)future.push(project(...loc(t,k)));
   future.push(project(...loc(steps-1,k)));
   path(future,c+'a3',1.7);ctx.setLineDash([]);
   const start=project(...loc(0,k)),end=future.at(-1);
   dot(start,3.8,c);dot(start,2,'#0d1629');
   path([[end[0]-4,end[1]-4],[end[0]+4,end[1]+4]],c,2);
   path([[end[0]+4,end[1]-4],[end[0]-4,end[1]+4]],c,2);
  }
  const n=solo?Math.floor(clock):Math.min(96,Math.floor(clock)),from=Math.floor(clock)-n;
  const alpha=selected>=0&&!solo?.2:1;
  let track=[project(...loc(from,k))];
  const len=Math.max(1,Math.ceil(n/7));
  for(let t=from+1;t<=Math.floor(clock);t++){
   track.push(project(...loc(t,k)));
   if((t-from)%len===0||t===Math.floor(clock)){
    ctx.globalAlpha=alpha*(solo?.94:.1+.85*(t-from)/n);
    path(track,c,solo?2.4:1.65);track=[track.at(-1)];
   }
  }
  path([track[0],at],c,solo?2.4:1.65);ctx.globalAlpha=1;
 }
 for(const pt of points.slice().sort((a,b)=>a.at[2]-b.at[2])){
  const {id,at,c,pos:[x,y,z,yaw]}=pt;
  const solo=selected===id;
  if(choice>=0&&!solo)continue;
  ctx.globalAlpha=selected>=0&&!solo?.3:1;
  if(solo){
   ctx.setLineDash([3,4]);path([at,project(x,y,0)],'#e3f4ffaf',1.2);ctx.setLineDash([]);
   dot(at,16,c+'36');dot(at,12,c+'32');
  }
  const radius=clamp(scale*.41,4.25,9)*(solo?1.25:1);
  const arms=[];
  for(let j=0;j<4;j++){
   const a=angle+yaw+PI/4+j*PI/2;
   arms.push([at[0]+radius*Math.cos(a),at[1]-Math.max(.45,Math.abs(sp))*radius*Math.sin(a)]);
  }
  ctx.shadowColor=c;ctx.shadowBlur=solo?12:5;
  for(let j=0;j<2;j++)path([arms[j],arms[j+2]],c,1.6);
  for(const a of arms)dot(a,Math.max(1.1,radius*.25),c);
  ctx.shadowBlur=0;dot(at,radius*.46,'#001225');dot(at,radius*.34,'#f6fdff');
  ctx.globalAlpha=1;
 }
 const inspect=points[selected];
 byId('coords').textContent=inspect?'Drone '+selected+'   ·   '+inspect.pos.slice(0,3).map((n,i)=>'xyz'[i]+' '+n.toFixed(1)).join('   '):'Drag to rotate';
 const f=Math.floor(clock);
 bar.value=f;bar.style.setProperty('--t',(f/(steps-1)*100)+'%');
 byId('step').textContent=f+' / 439';
}
function changeView(v){
 view=v;angle=v==='iso'?-.52:0;pitch=v==='top'?PI/2:v==='side'?0:.72;mag=1;
 update();draw();
}
function update(){
 views.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
 byId('zin').disabled=mag>=2.7;byId('zout').disabled=mag<=.45;
}
function rotate(a,b){angle=a;pitch=clamp(b,-1.53,PI/2);view='iso';update();draw()}
function zoom(factor){mag=clamp(mag*factor,.45,2.7);update();draw()}
function toggle(value){
 if(!xyz)return;
 playing=value;
 if(playing&&clock>=steps-1)clock=0;
 cancelAnimationFrame(req);last=null;
 run.querySelector('use').setAttribute('href',playing?'#i-pause':'#i-play');
 run.setAttribute('aria-label',playing?'Pause replay':'Play replay');run.title=run.getAttribute('aria-label');
 if(playing)req=requestAnimationFrame(tick);
}
function tick(now){
 if(!playing)return;
 clock=Math.min(steps-1,clock+Math.min(now-(last||now),100)*.021*speed);last=now;draw();
 if(clock>=steps-1)toggle(false);else req=requestAnimationFrame(tick);
}
function nearest(e){
 const b=canvas.getBoundingClientRect();
 let low=16,found=-1;
 for(const p of points){
  const d=Math.hypot(e.clientX-b.left-p.at[0],e.clientY-b.top-p.at[1]);
  if(d<low){low=d;found=p.id}
 }
 return found;
}
canvas.onpointerdown=e=>{
 if(!e.isPrimary)return;
 canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,a:angle,b:pitch,moved:false};hover=-1;
};
canvas.onpointermove=e=>{
 if(!e.isPrimary)return;
 if(drag){
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(drag.moved||Math.abs(dx)+Math.abs(dy)>4){drag.moved=true;rotate(drag.a-dx*.009,drag.b+dy*.008)}
 }else if(choice<0&&e.pointerType==='mouse'){
  const k=nearest(e);if(k!==hover){hover=k;draw()}
 }
};
canvas.onpointerup=e=>{
 if(!e.isPrimary)return;
 if(drag&&!drag.moved){
  const k=nearest(e);choice=choice>=0?-1:k;focus.value=String(choice);hover=-1;draw()
 }
 drag=null;
};
canvas.onpointerleave=()=>{hover=-1;draw()};
canvas.onpointercancel=()=>{drag=null};
canvas.onkeydown=e=>{
 const key=e.key;
 if(key.startsWith('Arrow')){
  e.preventDefault();rotate(angle+(key==='ArrowLeft'?.13:key==='ArrowRight'?-.13:0),pitch+(key==='ArrowUp'?.1:key==='ArrowDown'?-.1:0));
 }else if(key===' '){e.preventDefault();toggle(!playing)}
 else if(key==='+'||key==='=')zoom(1.25);else if(key==='-')zoom(.8);
};
function expand(enabled){
 box.classList.toggle('large',enabled);document.body.classList.toggle('frozen',enabled);
 full.querySelector('use').setAttribute('href',enabled?'#i-close':'#i-expand');
 full.setAttribute('aria-label',enabled?'Exit expanded replay':'Expand replay');full.title=full.getAttribute('aria-label');
 document.querySelectorAll('main>section:not(#simulation),.simtext,header,footer,.skip').forEach(el=>el.inert=enabled);
 full.focus({preventScroll:true});if(!enabled)box.scrollIntoView({block:'center',behavior:'instant'});
}
full.onclick=()=>expand(!box.classList.contains('large'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&box.classList.contains('large'))expand(false)});
views.forEach(b=>b.onclick=()=>changeView(b.dataset.view));
byId('zin').onclick=()=>zoom(1.25);byId('zout').onclick=()=>zoom(.8);
byId('restore').onclick=()=>{hover=choice=-1;focus.value='-1';changeView('iso')};
focus.onchange=()=>{hover=-1;choice=Number(focus.value);draw()};
run.onclick=()=>toggle(!playing);
bar.oninput=()=>{toggle(false);clock=Number(bar.value);draw()};
byId('speed').onclick=e=>{
 speed=speed===1?2:speed===2?.5:1;
 e.currentTarget.textContent=speed+'×';e.currentTarget.setAttribute('aria-label','Playback speed, '+speed+' times');
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)toggle(false)});
new ResizeObserver(resize).observe(canvas);
new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)toggle(false)}).observe(box);
try{
 const res=await fetch('assets/replay.json');
 if(!res.ok)throw Error();
 const data=await res.json();
 if(data.length!==count*4*steps||!data.every(Number.isFinite))throw Error();
 xyz=new Float32Array(data);byId('loading').hidden=true;resize();
}catch{
 byId('loading').innerHTML='Replay unavailable. <a href="#videos">See the videos</a>';
 byId('loading').style.pointerEvents='auto';
}

