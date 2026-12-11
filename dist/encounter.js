import * as T from './vendor/three.module.min.js';

// Encounters occupy clearings along the path, at the bank, and by the lake.
export const camps = [[1,-3],[-6,-14],[13,-11],[-12,-24],[4,-29]];

export function createEncounter({ scene, rama, part, allowed, heading, onChange }) {
  const enemies = camps.map(([x,z], index) => {
    const model = new T.Group();
    model.position.set(x,0,z);
    scene.add(model);
    const hide = [0x823c50,0x674164,0x913e3c][index % 3];
    const torso = part(model,'rock',hide,0,1.52,0,.57,.77,.36);
    part(model,'round',hide,0,2.43,0,.4,.43,.34);
    part(model,'cyl',0x69422d,0,1.05,0,.45,.32,.35);
    part(model,'rock',0xcc9354,0,1.82,-.31,.16,.17,.08);
    for (const side of [-1,1]) {
      part(model,'point',0xd4ba89,side*.31,2.92,.02,.13,.66,.13).rotation.z=-side*.45;
      part(model,'round',0xffb24c,side*.15,2.46,-.29,.083,.047,.06);
      part(model,'rock',0x433c4a,side*.5,1.94,0,.32,.27,.34);
      part(model,'round',hide,side*.6,1.51,0,.19,.43,.22);
      part(model,'round',0x513645,side*.25,.55,0,.22,.54,.24);
      part(model,'rock',0x463338,side*.25,.15,-.07,.22,.16,.32);
    }
    return {model,torso,x,z,hp:2,flash:0,readyAt:1.5+index*.7,releaseAt:0,aim:0};
  });
  function makeArrow(hostile){
    const model=new T.Group();
    const shaft=part(model,'cyl',hostile?0xe83c25:0xffdf72,0,0,0,.045,1,.045);
    shaft.rotation.x=Math.PI/2;
    part(model,'point',hostile?0xff7947:0xffeaa3,0,0,-.55,.10,.27,.10).rotation.x=-Math.PI/2;
    if(hostile){
      shaft.scale.set(.085,1.4,.085);
      shaft.material.emissive.setHex(0xb72b17);
    }
    model.visible=false;scene.add(model);
    return {model,dx:0,dz:0,remaining:0,hostile};
  }
  const shots=Array.from({length:4},()=>makeArrow(false));
  const enemyShots=enemies.map(()=>makeArrow(true));
  const allShots=[...shots,...enemyShots];
  function launch(shot,origin,angle,range){
    shot.remaining=range;shot.dx=-Math.sin(angle);shot.dz=-Math.cos(angle);
    shot.model.position.copy(origin);shot.model.position.y=1.55;
    shot.model.rotation.y=angle;shot.model.visible=true;
  }
  let hearts=3, defeated=0, cooldown=0, grace=0, clock=0, started=false;
  const active=()=>hearts>0 && defeated<enemies.length;
  function notify(message='') {
    if(!active())for(const shot of allShots){shot.remaining=0;shot.model.visible=false;}
    onChange({hearts,defeated,total:enemies.length,message});
  }
  function shoot(){
    if(!active() || cooldown>0)return;
    const shot=shots.find(s=>s.remaining<=0);
    if(!shot)return;
    started=true;
    let angle=heading(),best=0.96;
    for(const e of enemies){
      if(!e.hp)continue;
      const dx=e.model.position.x-rama.position.x,dz=e.model.position.z-rama.position.z;
      const distance=Math.hypot(dx,dz);
      const alignment=(-Math.sin(heading())*dx-Math.cos(heading())*dz)/Math.max(.01,distance);
      if(distance<=19 && alignment>best){best=alignment;angle=Math.atan2(-dx,-dz);}
    }
    cooldown=.36;launch(shot,rama.position,angle,19);rama.rotation.y=angle;
  }
  function hurt(message){
    if(grace>0 || !active())return;
    hearts--;grace=2;notify(message);
  }
  function step(dt){
    if(!active())return;
    clock+=dt;cooldown=Math.max(0,cooldown-dt);grace=Math.max(0,grace-dt);
    for(const shot of allShots){
      // Small path segments keep a fast arrow from skipping a trunk or target.
      let travel=Math.min(shot.remaining,(shot.hostile?8:27)*dt);
      while(shot.remaining>0 && travel>.00001){
        const d=Math.min(.25,travel),p=shot.model.position;
        p.x+=shot.dx*d;p.z+=shot.dz*d;travel-=d;shot.remaining-=d;
        if(!allowed(p.x,p.z)){shot.remaining=0;break;}
        if(shot.hostile){
          if(Math.hypot(rama.position.x-p.x,rama.position.z-p.z)<.48){
            shot.remaining=0;hurt('An asura arrow hit Rama.');
          }
          continue;
        }
        const enemy=enemies.find(e=>e.hp && Math.hypot(e.model.position.x-p.x,e.model.position.z-p.z)<.76);
        if(enemy){
          enemy.hp--;enemy.flash=.25;shot.remaining=0;
          if(enemy.hp===0){enemy.model.visible=false;defeated++;notify('Asura defeated.');}
          break;
        }
      }
      if(shot.remaining<.00001)shot.remaining=0;
      shot.model.visible=shot.remaining>0;
    }
    if(!active())return;
    for(const [index,e] of enemies.entries()){
      if(!e.hp)continue;
      const p=e.model.position,dx=rama.position.x-p.x,dz=rama.position.z-p.z;
      const distance=Math.hypot(dx,dz);
      if(started && !e.releaseAt && clock>=e.readyAt && distance>=3 && distance<=16){
        e.aim=Math.atan2(-dx,-dz);
        e.releaseAt=clock+.85;
      }
      if(e.releaseAt && clock>=e.releaseAt){
        launch(enemyShots[index],p,e.aim,19);
        e.releaseAt=0;e.readyAt=clock+3.5+index*.15;
      }
      const chasing=started && distance<8 && Math.hypot(p.x-e.x,p.z-e.z)<12;
      const tx=chasing?rama.position.x:e.x+Math.sin(clock*.65+index)*1.3;
      const tz=chasing?rama.position.z:e.z+Math.cos(clock*.65+index)*.8;
      const mx=tx-p.x,mz=tz-p.z,len=Math.hypot(mx,mz),speed=Math.min(len,dt*(chasing?1.65:1));
      if(!e.releaseAt && len>.02){
        const x=p.x+mx/len*speed,z=p.z+mz/len*speed;
        if(allowed(x,p.z))p.x=x;if(allowed(p.x,z))p.z=z;
      }
      e.model.rotation.y=e.releaseAt?e.aim:Math.atan2(-dx,-dz);p.y=.035*Math.sin(clock*6+index);
      e.flash=Math.max(0,e.flash-dt);e.torso.material.emissive.setHex(e.releaseAt?0xff3c14:e.flash>0?0xcb753a:0);
      if(distance<1.35 && grace===0 && active()){
        e.model.position.set(e.x,0,e.z);hurt('Rama took a hit.');
        if(!active())return;
      }
    }
  }
  function nearest(){
    if(enemies.some(e=>e.hp && e.releaseAt))return 'Asura taking aim · Sidestep!';
    if(enemyShots.some(s=>s.remaining>0))return 'Incoming arrow · Keep moving!';
    let best=Infinity, angle=0;
    for(const e of enemies){
      if(!e.hp)continue;
      const dx=e.model.position.x-rama.position.x,dz=e.model.position.z-rama.position.z;
      const distance=Math.hypot(dx,dz);
      if(distance<best){best=distance;angle=Math.atan2(-dx,-dz)-heading();}
    }
    const directions=['ahead','to the left','behind','to the right'];
    return 'Nearest asura '+directions[((Math.round(angle/(Math.PI/2))%4)+4)%4]+' · '+Math.round(best)+' paces';
  }
  notify();
  return {shoot,step,nearest,active,engage(){started=true;}};
}
