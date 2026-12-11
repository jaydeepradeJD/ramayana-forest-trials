import * as T from './vendor/three.module.min.js';

import { camps, createEncounter } from './encounter.js';

const $ = id => document.getElementById(id);
const book = $('book'), canvas = $('world'), keys = new Set();
$('guide').onclick = () => { keys.clear(); book.showModal(); };
$('close').onclick = () => { book.close(); canvas.focus(); };
const stops = [
  {name:'Leaf cottage', x:-8, z:-7, verse:'3.15.21–23', note:'Lakshmana’s thatched dwelling'},
  {name:'Lotus lake', x:-14, z:-22, verse:'3.15.11', note:'Lotuses bright as the sun'},
  {name:'Godavari bank', x:17, z:-12, verse:'3.15.12', note:'The river beside Panchavati'}
];
for(const stop of stops){
  stop.row=document.createElement('li'); stop.row.append(stop.name);
  stop.caption=document.createElement('span');stop.row.append(stop.caption);$('stops').append(stop.row);
}
let renderer;
try { renderer = new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'}); }
catch { $('error').hidden=false; }
if(renderer) explore();

function explore(){
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(53,1,.1,180);
  scene.background=new T.Color(0xf0d99a);scene.fog=new T.FogExp2(0xe4d49a,.014);
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  scene.add(new T.HemisphereLight(0xfff3cb,0x809567,2));
  const sun=new T.DirectionalLight(0xffe4a3,2.1);sun.position.set(-28,48,-31);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-42,right:42,top:42,bottom:-42,far:130});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.035;scene.add(sun);
  const geometries={box:new T.BoxGeometry(),round:new T.IcosahedronGeometry(1,1),rock:new T.DodecahedronGeometry(1,0),cyl:new T.CylinderGeometry(1,1,1,10),point:new T.ConeGeometry(1,1,7),leaf:new T.OctahedronGeometry(),roof:new T.ConeGeometry(1,1,4)};
  const batches=new Map(), dummy=new T.Object3D(),mat=new T.MeshStandardMaterial({flatShading:true,roughness:1});
  let seed=424242;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const pick=arr=>arr[Math.floor(rand()*arr.length)];
  function add(shape,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();
    if(!batches.has(shape))batches.set(shape,[]);
    batches.get(shape).push([dummy.matrix.clone(),new T.Color(c)]);
  }
  const circle=(c,x,z,w,d,y=.035)=>add('cyl',c,x,y,z,w,.035,d);
  const bank=z=>21+2*Math.sin(z*.09);
  const pond=(x,z)=>((x+18)/5.4)**2+((z+24)/4.3)**2<1;
  add('box',0x86954c,0,-.3,0,170,.6,170);
  for(let z=-65;z<66;z+=.75){
    const x=bank(z);
    add('box',0xcaac72,x+5,.03,z,11,.05,1.05);
    add('box',0x589e8b,x+5.5,.08,z,10,.05,1.05);
    for(let j=0;j<2;j++)add('leaf',0x9ccbb1,x+2+rand()*7,.12,z+rand(),.25+rand(),.012,.055);
  }
  circle(0xb9ac68,-18,-24,6,4.9);circle(0x5a9e7f,-18,-24,5.4,4.3,.09);
  for(let i=0;i<45;i++){
    const a=rand()*6.28,r=Math.sqrt(rand()),x=-18+5*r*Math.cos(a),z=-24+3.9*r*Math.sin(a);
    circle(0x577a42,x,z,.26,.24,.14);
    if(i%3===0)for(let j=0;j<5;j++)add('leaf',0xefb5a2,x+.11*Math.sin(j*1.26),.23,z+.11*Math.cos(j*1.26),.1,.16,.1,.3,j*1.26);
  }
  const hills=[0x73846a,0x7d8e73,0x647c61];
  for(let i=0;i<48;i++){const a=i*2.4,r=63+rand()*16;add('rock',pick(hills),Math.cos(a)*r,-2,Math.sin(a)*r,10+rand()*14,8+rand()*16,10+rand()*10,0,a)}
  for(let i=0;i<90;i++){
    const z=18-i*.52,x=-2+3*Math.sin(z*.13);circle(0xb3a469,x,z,2.5+rand()*.4,1.2,.024);
  }
  // An earthen shelter, bamboo posts and a layered grass roof.
  add('box',0xb89463,-10,1.25,-10,4.4,2.5,3.4);
  add('box',0x4d3a27,-10,1,-8.28,1.05,2,.09);
  for(let i=0;i<3;i++) add('roof',[0x8c713c,0xa38649,0xb79d54][i],-10,2.9+i*.32,-10,4.4-i*.72,1.6-i*.23,3.8-i*.62,0,Math.PI/4);
  for(const x of [-12,-8])add('cyl',0x8b7847,x,1.3,-8.15,.12,2.6,.12);
  const blocks=[], greens=[0x346943,0x527e40,0x708b43,0x3f764a,0x829647];
  function tree(x,z){
    const h=4+rand()*4, r=.24+rand()*.38, palm=rand()<.26;
    blocks.push([x,z,r+.32]);add('cyl',palm?0x8b8056:0x635b3c,x,h/2,z,r,h,r);
    if(palm){
      for(let j=0;j<10;j++){const a=j*.628;add('leaf',pick(greens),x+Math.sin(a)*1.65,h+.12,z+Math.cos(a)*1.65,.53,.28,2.1,.12,a)}
    }else{
      for(let j=0;j<6;j++){
        const a=j*2.4,len=1+rand()*1.6;
        add('cyl',0x615a3c,x+Math.sin(a)*.55,h-.7,z+Math.cos(a)*.55,.16,2,.18,.62*Math.cos(a),0,-.62*Math.sin(a));
        add('rock',pick(greens),x+Math.sin(a)*len,h+rand()*1.7,z+Math.cos(a)*len,2+rand(),1.5+rand(),2+rand(),0,a);
      }
    }
  }
  for(let i=0;i<900;i++){
    const x=(rand()-.5)*112,z=(rand()-.5)*106;
    if(camps.some(([cx,cz])=>Math.hypot(x-cx,z-cz)<2.6))continue;
    if(Math.abs(x-bank(z)-5)<7||pond(x,z)||Math.hypot(x+10,z+10)<6||stops.some(s=>Math.hypot(x-s.x,z-s.z)<4))continue;
    if(Math.abs(x)<7&&z<16&&z>-28||Math.abs(x)<24&&z<15&&z>-28&&rand()<.83)continue;
    tree(x,z);
  }
  for(let i=0;i<7600;i++){
    const x=rand()*85-46,z=rand()*85-46;
    if(pond(x,z)||Math.abs(x-bank(z)-5)<6||Math.abs(x+2-3*Math.sin(z*.13))<2)continue;
    const a=rand()*6.28,h=.2+rand()*.5;
    for(let j=0;j<3;j++)add('leaf',pick(greens),x+j*.07,h*.45,z,.12,h,.08,.35,a+j*2);
    if(i%19===0)add('round',pick([0xf7c651,0xe1a282,0xf6d996]),x,h,z,.12,.1,.12);
  }
  for(const [shape,instances] of batches){
    const mesh=new T.InstancedMesh(geometries[shape],mat,instances.length);
    instances.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)});
    mesh.receiveShadow=true;mesh.castShadow=['rock','cyl','roof','box'].includes(shape);scene.add(mesh);
  }
  // Rama faces local -Z. Pivoted limbs animate independently of world heading.
  const rama=new T.Group();scene.add(rama);rama.position.set(0,0,8);
  const body=new T.Group();rama.add(body);
  function part(parent,shape,color,x,y,z,w,h,d){
    const m=new T.Mesh(geometries[shape],new T.MeshStandardMaterial({color,flatShading:true}));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;parent.add(m);return m;
  }
  const skin=0x438bac,hair=0x232b2b,cloth=0xd77b29,gold=0xe2af52;
  part(body,'round',skin,0,1.48,0,.41,.51,.24);
  part(body,'round',skin,0,2.13,0,.265,.31,.245);
  part(body,'round',hair,0,2.26,.035,.28,.24,.25);
  part(body,'round',hair,0,2.53,.09,.17,.15,.16);
  part(body,'cyl',gold,0,2.43,.08,.13,.06,.13);
  for(const side of [-1,1])part(body,'round',hair,side*.104,2.14,-.221,.029,.018,.018);
  part(body,'round',skin,0,2.08,-.232,.048,.065,.045);
  part(body,'cyl',gold,0,1.17,0,.31,.1,.22);
  part(body,'round',cloth,0,.98,0,.34,.32,.29);
  const sash=part(body,'box',cloth,0,1.48,0,.12,.87,.49);sash.rotation.z=-.5;
  const legs=[],arms=[];
  for(const side of [-1,1]){
    const leg=new T.Group();leg.position.set(side*.17,.99,0);body.add(leg);legs.push(leg);
    part(leg,'round',cloth,0,-.24,0,.18,.36,.19);part(leg,'round',skin,0,-.69,0,.117,.26,.12);part(leg,'round',skin,0,-.9,-.06,.13,.09,.19);
    const arm=new T.Group();arm.position.set(side*.35,1.73,0);body.add(arm);arms.push(arm);
    part(arm,'round',skin,side*.035,-.30,-.02,.13,.35,.14);part(arm,'cyl',gold,side*.035,-.24,-.02,.137,.072,.145);
  }
  const bowCurve=new T.QuadraticBezierCurve3(new T.Vector3(-.1,.27,-.12),new T.Vector3(-.38,-.47,-.55),new T.Vector3(-.1,-1.14,-.12));
  const bow=new T.Mesh(new T.TubeGeometry(bowCurve,16,.033,6,false),new T.MeshStandardMaterial({color:0x9f6232}));arms[0].add(bow);
  part(arms[0],'cyl',0xf2dbac,-.10,-.435,-.12,.009,1.41,.009);
  const quiver=part(body,'cyl',0x855333,.11,1.55,.27,.12,.85,.12);quiver.rotation.z=-.48;
  for(let i=0;i<3;i++)part(quiver,'cyl',gold,i*.42-.4,.62,0,.09,.32,.09);
  for(const s of stops){
    const ring=new T.Mesh(new T.TorusGeometry(.52,.055,8,36),new T.MeshBasicMaterial({color:0xffcd62}));
    ring.position.set(s.x,1.45,s.z);scene.add(ring);s.ring=ring;
  }
  let yaw=0,drag=null,last=performance.now(),phase=0;
  const result=$('result');
  const encounter=createEncounter({scene,rama,part,allowed,heading:()=>yaw,onChange({hearts,defeated,total,message}){
    $('vitality').textContent=hearts+' / 3 hearts';
    $('progress').textContent='Asuras defeated · '+defeated+' / '+total;
    if(message)$('announce').textContent=message+' '+$('progress').textContent;
    if(hearts===0 || defeated===total){
      const won=defeated===total;
      $('objective').textContent=won?'Panchavati defended':'Rama has fallen';
      $('track').textContent='';$('shoot').hidden=true;keys.clear();
      $('resultTitle').textContent=won?'The forest is safe':'Rama has fallen';
      $('resultText').textContent=won?'All five asuras have been defeated. Your forest journal is still open.':'You defeated '+defeated+' of '+total+' asuras. Begin again at the forest path.';
      $('continueJourney').hidden=!won;result.showModal();
    }
  }});
  $('retry').onclick=()=>location.reload();
  $('continueJourney').onclick=()=>{result.close();canvas.focus();};
  result.oncancel=e=>{if($('continueJourney').hidden)e.preventDefault();};
  $('shoot').hidden=false;
  $('shoot').onclick=()=>{if(!book.open&&!result.open){encounter.shoot();canvas.focus();}};
  function clear(){keys.clear();drag=null}
  window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);
  const movement=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift','q','e'];
  window.addEventListener('keydown',e=>{if(book.open||result.open||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();if(k===" " && e.target?.tagName!=="BUTTON" && e.target?.tagName!=="A"){e.preventDefault();if(!e.repeat)encounter.shoot();return;}if(movement.includes(k)){e.preventDefault();keys.add(k)}});
  window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
  for(const b of document.querySelectorAll('[data-key]')){
    b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)};
    b.onlostpointercapture=()=>keys.delete(b.dataset.key);
  }
  canvas.onpointerdown=e=>{canvas.focus();canvas.setPointerCapture(e.pointerId);drag=e.clientX};
  canvas.onpointermove=e=>{if(drag!==null){yaw-=(e.clientX-drag)*.006;drag=e.clientX}};
  canvas.onlostpointercapture=()=>drag=null;
  const pressed=(a,b)=>Number(keys.has(a)||keys.has(b));
  function allowed(x,z){
    return Math.abs(x)<35&&Math.abs(z)<35&&x<bank(z)-.48&&!pond(x,z)&&!(Math.abs(x+10)<2.5&&Math.abs(z+10)<2.1)&&!blocks.some(([tx,tz,r])=>(x-tx)**2+(z-tz)**2<r*r);
  }
  function updateJournal(){

    for(const s of stops){
      const distance=Math.hypot(rama.position.x-s.x,rama.position.z-s.z);
      if(!s.found&&distance<2.8){s.found=true;s.ring.visible=false;s.row.classList.add('found');$('announce').textContent='Discovered '+s.name+'. '+s.note;}

      s.caption.textContent=s.found?'Recorded · '+s.verse:Math.round(distance)+' paces away';
    }
    if(encounter.active())$('track').textContent=encounter.nearest();
  }
  const resize=new ResizeObserver(()=>{const w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()});resize.observe(canvas);
  let journalTime=0;
  renderer.setAnimationLoop(now=>{
    const dt=Math.min(.05,(now-last)/1000);last=now;
    if(!book.open&&!result.open){
      yaw+=(pressed('q')-pressed('e'))*dt*1.8;
      const f=pressed('w','arrowup')-pressed('s','arrowdown'),r=pressed('d','arrowright')-pressed('a','arrowleft');
      if(f||r){
        encounter.engage();
        const stride=(keys.has('shift')?7:4)*dt/Math.hypot(f,r),dx=(Math.cos(yaw)*r-Math.sin(yaw)*f)*stride,dz=(-Math.cos(yaw)*f-Math.sin(yaw)*r)*stride;
        const p=rama.position;if(allowed(p.x+dx,p.z))p.x+=dx;if(allowed(p.x,p.z+dz))p.z+=dz;
        rama.rotation.y=Math.atan2(-dx,-dz);phase+=dt*(keys.has('shift')?12:8);
      }
      const swing=f||r?Math.sin(phase)*.48:0;
      legs[0].rotation.x=swing;legs[1].rotation.x=-swing;arms[0].rotation.x=-swing*.62;arms[1].rotation.x=swing*.62;
      body.position.y=Math.abs(swing)*.08;
      if(encounter.active())encounter.step(dt);
    }
    const p=rama.position;camera.position.set(p.x+Math.sin(yaw)*5.5,3.25,p.z+Math.cos(yaw)*5.5);camera.lookAt(p.x-Math.sin(yaw)*2,1.42,p.z-Math.cos(yaw)*2);
    $('needle').style.transform='rotate('+yaw+'rad)';
    for(const s of stops){s.ring.position.y=1.4+.15*Math.sin(now*.002);s.ring.quaternion.copy(camera.quaternion)}
    if(now>=journalTime){updateJournal();journalTime=now+180}
    renderer.render(scene,camera);
  });
}
