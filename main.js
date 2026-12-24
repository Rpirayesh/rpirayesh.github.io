'use strict';
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const icon = key => '<svg class="icon" aria-hidden="true"><use href="#i-'+key+'"/></svg>';
const external = (url,title,type) => '<a class="text-action" href="'+url+'" target="_blank" rel="noopener">'+icon(type)+title+'</a>';
const gh = 'https://github.com/Rpirayesh/';
const repo = (name, title='Source code')=>external(gh+name, title,'github');
const paper = id => external('https://arxiv.org/abs/'+id, 'Read preprint','file');
const videoBtn = (key,title='Watch video') => '<button class="text-action" data-video="'+key+'">'+icon('youtube')+title+'</button>';
const go = (href,title,sym)=>'<a class="text-action" href="'+href+'">'+icon(sym)+title+'</a>';
const navigation = $('#nav');
function menu(open){
 navigation.classList.toggle('open',open);
 const b=$('#menu');
 b.setAttribute('aria-expanded',String(open));
 b.setAttribute('aria-label',open?'Close navigation':'Open navigation');
 b.innerHTML=icon(open?'close':'menu');
}
$('#menu').onclick=e=>{e.stopPropagation();menu(!navigation.classList.contains('open'))};
document.addEventListener('click',e=>{if(!e.composedPath().includes($('#menu'))&&navigation.classList.contains('open'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&navigation.classList.contains('open')){menu(false);$('#menu').focus()}});
const navLinks=$$('#nav a');
function onScroll(){
 const bottom = window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-3;
 const current=bottom?navLinks.at(-1):navLinks.filter(a=>$(a.hash).getBoundingClientRect().top<=160).pop();
 navLinks.forEach(a=>{a.classList.toggle('active',a===current);if(a===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
onScroll();
window.addEventListener('scroll',onScroll,{passive:true});
const slideBtns=$$('.switches button');
const slides=$$('.scene');
const topic=['space','air','sea'];
function showSlide(n){
 $('.hero').dataset.slide=n;
 slideBtns.forEach((b,k)=>{b.setAttribute('aria-pressed',String(k===n));slides[k].classList.toggle('current',k===n)});
 $('#hero-project').textContent=slideBtns[n].getAttribute('aria-label');
 $('#hero-project').dataset.project=topic[n];
}
slideBtns.forEach((b,k)=>b.onclick=()=>showSlide(k));
let swipe=null;
$('.hero').addEventListener('touchstart',e=>{swipe=e.touches[0]},{passive:true});
$('.hero').addEventListener('touchend',e=>{
 if(!swipe)return;
 const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY;
 if(Math.abs(dx)>65&&Math.abs(dy)<40)showSlide((Number($('.hero').dataset.slide)+(dx<0?1:2))%3);
 swipe=null;
},{passive:true});
const detail=$('#detail');
function show(content,mode=''){
 detail.className=mode;
 $('#detail-content').innerHTML=content;
 detail.showModal();detail.scrollTop=0;
}
detail.querySelector('.close').onclick=()=>detail.close();
detail.addEventListener('click',e=>{
 if(e.target===detail){
  const rect=detail.getBoundingClientRect();
  if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)detail.close()
 }else if(e.target.closest('a[href^="#"]'))detail.close()
});
const projects={
 air:{category:'Aerial robotics',name:'Multi-drone coordination',image:'air',
 copy:['A top-down view can make two paths look like a collision. A second viewpoint can reveal that the drones passed at different heights. I built two ways to inspect these paths, a ROS 2 and Gazebo replay and a Python visualization with changing camera angles.',
 'The interactive replay on this page plots 32 simulated drones from a recorded dataset. Each drone has a position and heading at each step. Select a single drone to see where its path begins and how it moves around the walls.'],
 links:[go('#simulation','Explore in 3D','cube'),videoBtn('drone'),repo('ros2_gz_multi_drone_replay_sim','Gazebo code'),repo('Trajectory-Visualization','Python code')]},
 space:{category:'Spacecraft guidance and control',name:'Spacecraft formation flying',image:'formation',
 copy:['Imagine separating the lens and detector of a telescope by one kilometer and mounting each on its own spacecraft. The Virtual Telescope for X-ray Observation (VTXO) concept relies on keeping them aligned as they orbit Earth.',
 'I use simulated missions to study how changes in pointing, disturbances, and controller settings affect that alignment. A learning model estimates the trade-off between energy use and tracking error so the control system can choose settings for each phase of flight.'],
 links:[paper('2509.13331'),videoBtn('gnc'),repo('VTXO-GNC','VTXO code'),repo('robust-gnc-vnv-pareto','Controller comparison')]},
 sea:{category:'Marine robotics',name:'Underwater robotics',image:'sea',
 copy:['How can one underwater vehicle follow another when currents push each of them off course? I study the separation between a leader and a follower, and how much control effort the follower needs to stay in formation.',
 'The model accounts for rotation, translation, buoyancy, and drag. In simulation, I use sliding-mode control to test how the vehicles handle changing currents. The same research examines how a supervisory controller makes decisions in spacecraft formations.'],
 links:[paper('2509.15491'),repo('Underwater-robots','Vehicle model')]},
 bicycle:{category:'Dynamics and control',name:'Balancing a stationary bicycle',
 copy:['Steering is less effective for balance as a bicycle slows down. My work explores how a motorized lateral pendulum can keep the bicycle upright at a standstill.',
 'I derived the equations of motion, checked the model against an ADAMS simulation, and compared several approaches to recovering from a lean. A digital linear quadratic regulator uses feedback to move the pendulum.'],
 links:[paper('2401.06441')]},
 evtol:{category:'Electric flight',name:'E8-200 electric aircraft',
 copy:['The E8-200 design separates vertical lift from forward flight. Eight rotors lift the aircraft. A high wing carries the load in cruise, and two pusher propellers provide forward thrust.',
 'This is a design study. The mass estimates, aerodynamic analyses, and structural checks are computational. The assembly viewer lets you isolate parts and inspect how components fit together.'],
 links:[external('https://rpirayesh.github.io/E8-200-eVTOL/','3D assembly','cube'),repo('E8-200-eVTOL','Design files'),repo('E8-eVTOL-Design-Explorer','Design explorer')]},
 learning:{category:'Reinforcement learning',name:'Learning to control a drone',
 copy:['What changes when a drone learns its dynamics from motion data? I compare a controller based on analytical equations with one based on a neural network trained in simulation.',
 'The PyBullet experiments also train a reinforcement learning agent to imitate a linear quadratic regulator. That gives the learned policy a reference for how to respond to position and velocity errors.'],
 links:[repo('Drone_DRL_GNC','Simulation code')]},
 cloud:{category:'Generative AI',name:'3D generation in the cloud',
 copy:['My demonstration follows two routes to a 3D model. One starts with a text description and the other with an image. Both use a cloud workflow to run the generation step.',
 'The accompanying code shows how a text-to-3D request can move from an application through Google Cloud Pub/Sub to a container running Shap-E.'],
 links:[videoBtn('cloud'),repo('MLOps-Generative-AI','Pipeline code')]}
};
function showProject(key){
 const p=projects[key];
 const frame=p.image?'<span class="cover '+key+'"><img alt="Concept illustration for '+p.name+'" src="assets/'+p.image+'.webp"></span>':'';
 show(frame+'<div class="dialogbody"><div class="eyebrow">'+p.category+'</div><h2 id="detail-name">'+p.name+'</h2>'+p.copy.map(t=>'<p>'+t+'</p>').join('')+'<div class="dialog-links">'+p.links.join('')+'</div></div>');
}
$$('[data-project]').forEach(b=>b.onclick=()=>showProject(b.dataset.project));
$('#all-projects').onclick=e=>{
 const b=e.currentTarget;
 const expanded=$('#extra').hidden;
 $('#extra').hidden=!expanded;
 b.setAttribute('aria-expanded',expanded);
 b.innerHTML=expanded?'<span>Featured only</span>'+icon('minus'):'<span>All projects</span>'+icon('grid');
 if(expanded){
  const extra=$('#extra');
  if(extra.getBoundingClientRect().top>window.innerHeight*.81)extra.scrollIntoView({block:'center'});
 }
};
$('#inspect').onclick=()=>{
 show('<div class="imagepan"><div class="photoframe"><span class="markers" aria-hidden="true"></span><img src="assets/indoor.png" alt="Two quadcopters in the test area, one left of center and the other near the net on the right."></div></div><div class="dialogbody"><h2 id="detail-name">Indoor flight test</h2><button id="marker-switch" aria-pressed="true" class="text-action">Hide drone markers</button></div>','photo');
 const swap=detail.querySelector("#marker-switch"); swap.onclick=()=>{const mark=detail.querySelector(".markers");mark.hidden=!mark.hidden;swap.setAttribute("aria-pressed",!mark.hidden);swap.textContent=mark.hidden?"Show drone markers":"Hide drone markers"};
 const pan=detail.querySelector(".imagepan");pan.scrollLeft=(pan.scrollWidth-pan.offsetWidth)*.53;
};
$('#credits').onclick=()=>show('<div class="dialogbody"><h2 id="detail-name">Image &amp; data credits</h2><p>The spacecraft, mountain flight, and underwater scenes are AI-generated concept illustrations. The indoor flight photograph is a frame from my own recording. The portrait is from my Texas A&amp;M research profile.</p><p>The 3D replay uses position and yaw samples from my ROS 2 dataset, rounded to four decimal places. I used the obstacle geometry from the corresponding Gazebo maze. The video library includes my YouTube uploads and three renders from my trajectory visualization repository.</p><div class="dialog-links">'+repo('ros2_gz_multi_drone_replay_sim','Replay data')+repo('Trajectory-Visualization','Original renders')+external('https://www.youtube.com/channel/UCJvmmXhP1VlOFuNgUAwyf2g/videos','Channel','youtube')+'</div></div>');
let copiedTimer;
$('#copy').onclick=async()=>{
 const label=$('#copied');
 try{
  await navigator.clipboard.writeText('rp1@ccsu.edu');
  label.textContent='Email copied';$('#copy').innerHTML=icon('check');
 }catch{
  const r=document.createRange();r.selectNodeContents($('.address a'));const s=getSelection();s.removeAllRanges();s.addRange(r);label.textContent='Email selected';
 }
 clearTimeout(copiedTimer);copiedTimer=setTimeout(()=>{label.textContent='';$('#copy').innerHTML=icon('copy')},2600);
};

const videos=[
 {key:'drone',title:'Multi-Agent Drone Trajectory Replay with ROS 2 and Gazebo Harmonic',short:'Multi-drone replay in ROS 2 and Gazebo',duration:'0:28',id:'NgBpuVio_kE',backup:'air'},
 {key:'gnc',title:'Artificial intelligence for GNC of spacecraft',short:'AI for spacecraft guidance, navigation, and control',duration:'10:21',id:'-a07Qvtsdwc',backup:'formation'},
 {key:'cloud',title:'My work on cloud-native Generative AI pipelines on GCP for text-to-3D and image-to-3D generation',short:'Text and images to 3D with Google Cloud',duration:'1:02',id:'Sg1OEvT5Svw'},
 {key:'colab',title:'Google Colab for ML!',short:'Google Colab for machine learning',duration:'1:38',id:'OctVbcEmJsE'},
 {key:'views',title:'Drone trajectories with camera transitions',short:'Maze replay with camera transitions',duration:'0:07',file:'drone_3view_transition.mp4'},
 {key:'three-views',title:'Three views of the drone maze',short:'Three views of the drone maze',duration:'0:44',file:'drone_3view.mp4'},
 {key:'maze',title:'Multi-drone simulation in a 3D maze',short:'Multi-drone simulation in a 3D maze',duration:'0:07',file:'drone_simulation.mp4'}
].map(v=>({...v,source:v.id?'YouTube':'GitHub',url:v.id?'https://www.youtube.com/watch?v='+v.id:gh+'Trajectory-Visualization/blob/main/'+v.file}));
let chosen=videos[0];
let source='all';
const playlist=$('#playlist'),screen=$('#player');
function thumb(v,large=false){
 const t=document.createElement('span');t.className='thumb';
 if(v.id&&v.backup)t.innerHTML='<img class="fallback '+(v.backup==='air'?'wide':'')+'" alt="" src="assets/'+v.backup+'.webp">';
 if(v.id&&!v.backup)t.innerHTML='<span class="posterlabel">'+(v.key==='cloud'?icon('cube')+' 3D':icon('layers')+' Colab')+'</span>';
 const img=new Image();img.alt='';
 if(v.id){
  img.loading=large?'eager':'lazy';
  let choices=large?['maxresdefault','hqdefault','mqdefault']:['mqdefault','hqdefault'];
  const next=()=>{if(!choices.length){img.remove();return}
  const choice=choices.shift();
  img.src='https://i.ytimg.com/vi/'+v.id+'/'+choice+'.jpg'};
  img.onload=()=>{if(img.naturalWidth<=120)next()};
  img.onerror=next;next();
 }else{img.className='gh';img.src='assets/'+v.key+'.jpg'}
 t.append(img);
 if(!large){const tag=document.createElement('span');tag.className='time';tag.textContent=v.duration;t.append(tag)}
 return t;
}
function play(v){
 const player=v.id?document.createElement('iframe'):document.createElement('video');
 if(v.id){
  player.title=v.title;
  player.allow='accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen';
  player.allowFullscreen=true;
  player.referrerPolicy='strict-origin-when-cross-origin';
  player.src='https://www.youtube.com/embed/'+v.id+'?autoplay=1&playsinline=1&rel=0&origin='+encodeURIComponent(location.origin);
 }else{
  player.controls=true;player.playsInline=true;player.muted=true;
  player.setAttribute('aria-label',v.title);
  player.src='assets/'+v.key+'.mp4';
  player.poster='assets/'+v.key+'.jpg';
 }
 screen.replaceChildren(player);
 if(!v.id)player.play().catch(()=>{});
}
function select(v,start=false){
 chosen=v;
 $('#now-title').textContent=v.title;
 $('#where').innerHTML=external(v.url,'Open on '+v.source,v.source.toLowerCase());
 if(start)play(v);
 else{
  const b=document.createElement('button');b.className='splash';b.setAttribute('aria-label','Play '+v.short);
  b.append(thumb(v,true));const s=document.createElement('span');s.className='bigplay';s.innerHTML=icon('play');b.append(s);
  b.onclick=()=>play(v);screen.replaceChildren(b);
 }
 [...playlist.children].forEach(b=>b.setAttribute('aria-current',String(b.dataset.key===v.key)));
}
function filter(value){
 source=value;
 $$('.filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.source===source)));
 const list=videos.filter(v=>v.source===source||source==='all');
 playlist.replaceChildren(...list.map(v=>{
  const b=document.createElement('button');b.dataset.key=v.key;b.append(thumb(v));b.title=v.title;
  b.setAttribute('aria-label','Play '+v.short+', '+v.source+', '+v.duration);
  b.setAttribute('aria-current',String(v.key===chosen.key));
  const info=document.createElement('span');
  info.innerHTML='<span class="itemname">'+v.short+'</span><span class="origin">'+icon(v.source.toLowerCase())+v.source+'</span>';
  b.append(info);
  b.onclick=()=>{select(v,true);if(screen.getBoundingClientRect().top<80||screen.getBoundingClientRect().bottom>innerHeight)screen.scrollIntoView({block:'center'})};
  return b;
 }));
 playlist.scrollTop=0;
 if(!list.includes(chosen))select(list[0]);
}
filter(source);select(chosen);
$$('.filters button').forEach(b=>b.onclick=()=>filter(b.dataset.source));
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-video]');
 if(!b)return;
 if(detail.open)detail.close();
 filter('all');select(videos.find(v=>v.key===b.dataset.video),true);
 $('#videos').scrollIntoView({block:'start'});
});

