import * as THREE from './vendor/three/three.module.js';
import { randomFrom } from './art.mjs';

const kinds = [
  {count:39, speed:.98, wind:.50, sway:.47, opacity:.90, colors:['#f8cad0','#eaa4bc','#f5b5c1','#f4d9d8']},
  {count:148,speed:12.8,wind:2.14,sway:0,opacity:.64,colors:['#e7edf3','#b6d1e7','#b9d4e6']},
  {count:38,speed:1.50,wind:.66,sway:.64,opacity:.93,colors:['#f5c568','#dda553','#ca7846','#ecab50']},
  {count:67,speed:.67,wind:.29,sway:.33,opacity:.89,colors:['#fcf4e9','#d9e9f3','#e5ecf7']}
];
const tau = Math.PI*2;
const dummy = new THREE.Object3D();

function flakeGeometry(season) {
  if(season===1) return new THREE.PlaneGeometry(.024,1);
  const shape = new THREE.Shape();
  if(season===0){
    shape.moveTo(0,-1);
    shape.bezierCurveTo(-.87,-.28,-.92,.68,-.24,.97);
    shape.quadraticCurveTo(0,.58,.30,.98);
    shape.bezierCurveTo(1,.60,.65,-.43,0,-1);
  } else if(season===2){
    shape.moveTo(0,-1);
    shape.quadraticCurveTo(-.31,-.35,-.94,.19);
    shape.quadraticCurveTo(-1.01,.66,-.63,.75);
    shape.quadraticCurveTo(-.38,1.04,-.12,.87);
    shape.quadraticCurveTo(.43,1.09,.71,.64);
    shape.quadraticCurveTo(1.02,.48,.89,.17);
    shape.quadraticCurveTo(.36,-.22,0,-1);
  } else {
    for(let i=0;i<18;i++){
      const radius=i%3===0 ? 1 : i%3===1 ? .37 : .49;
      const a=i*tau/18;
      shape[i===0?'moveTo':'lineTo'](radius*Math.cos(a),radius*Math.sin(a));
    }
  }
  return new THREE.ShapeGeometry(shape);
}

function fallDistance(age,speed) {
  const relax = speed/9.8;
  return speed*(age-.64*relax*(1-Math.exp(-age/relax)));
}

function fallTime(height,speed) {
  let low=0, high=height/speed + speed/9.8;
  for(let i=0;i<16;i++){
    const middle=(low+high)/2;
    if(fallDistance(middle,speed)<height) low=middle;
    else high=middle;
  }
  return high;
}

function setInstance(mesh,id,x,y,z,sx,sy,orientation) {
  dummy.position.set(x,y,z);
  dummy.rotation.set(...orientation);
  dummy.scale.set(sx,sy,sx);
  dummy.updateMatrix();
  mesh.setMatrixAt(id,dummy.matrix);
}

export function campusWeather(parent) {
  const fields = kinds.map((kind,season) => {
    const rng=randomFrom(1772+133*season);
    const rain=season===1;
    const paperLeaves=season===0||season===2;
    const material=new THREE.MeshBasicMaterial({
      side:THREE.DoubleSide,transparent:true,opacity:kind.opacity,depthWrite:false
    });
    const mesh=new THREE.InstancedMesh(flakeGeometry(season),material,kind.count);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled=false;
    mesh.visible=false;
    parent.add(mesh);
    const ripples=rain ? new THREE.InstancedMesh(new THREE.RingGeometry(.83,1,18),
      new THREE.MeshBasicMaterial({color:'#c6dce4',transparent:true,opacity:.34,side:THREE.DoubleSide,depthWrite:false}),
      kind.count) : null;
    if(ripples){
      ripples.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      ripples.frustumCulled=false;
      ripples.visible=false;
      parent.add(ripples);
    }
    const particles=Array.from({length:kind.count},(_,i)=>{
      const y=5.5+rng()*5.3, speed=kind.speed*(.76+rng()*.52);
      const hit=fallTime(y,speed);
      const duration=hit+(rain ? .23 : .41+rng()*.65);
      mesh.setColorAt(i,new THREE.Color(kind.colors[i%kind.colors.length]));
      const x=(rng()-.5)*23-1.65;
      // Petals and leaves fall in front of the riders, clear of the trees and the buildings.
      const z=paperLeaves ? 11.33+rng()*3.8 : 1.0+rng()*12.1;
      return {
        x,z,y,speed,hit,duration,
        start:rng()*duration, drift:kind.wind*(.70+rng()*.55), phase:rng()*tau,
        size:rain ? .25+rng()*.45 : .050+rng()*(season===3 ? .068 : .133)
      };
    });
    return {kind,particles,mesh,ripples,rain};
  });

  return (time,weights) => {
    for(const [k,field] of fields.entries()){
      const {kind,mesh,ripples,particles,rain}=field;
      const strength=weights[k];
      mesh.visible=strength>.012;
      if(ripples) ripples.visible=mesh.visible;
      if(!mesh.visible) continue;
      mesh.material.opacity=kind.opacity*strength;
      if(ripples) ripples.material.opacity=.40*strength;
      for(const [i,p] of particles.entries()){
        const age=(p.start+time)%p.duration;
        const air=Math.min(age,p.hit);
        const phase=p.phase+air*(k===2 ? 3.3 : 1.73);
        const x=p.x+p.drift*air+kind.sway*(Math.sin(phase)-Math.sin(p.phase));
        const z=p.z+kind.sway*.57*(Math.sin(phase*.72)-Math.sin(p.phase*.72));
        const y=Math.max(.033,p.y-fallDistance(air,p.speed));
        const landed=age>=p.hit;
        const inside=x*x+z*z<129;
        const size=landed && (rain || !inside) ? 0 : p.size * (landed ? Math.max(0,1-(age-p.hit)/(p.duration-p.hit)) : 1);
        if(rain){
          const speed=p.speed*(1-.64*Math.exp(-air*9.8/p.speed));
          setInstance(mesh,i,x,y+.25,z,size*.99,size*(.73+speed*.029),
            [-.34,.23,Math.atan2(p.drift,speed)]);
          const splash=landed && inside ? .046 + (age-p.hit)*.88 : 0;
          setInstance(ripples,i,x,.047,z,splash,splash*.74,[-Math.PI/2,0,0]);
        } else {
          setInstance(mesh,i,x,y,z,size,size,
            landed ? [-1.47,0,p.phase] : [.28*Math.sin(phase),phase*.77,p.phase+.42*air]);
        }
      }
      mesh.instanceMatrix.needsUpdate=true;
      if(ripples) ripples.instanceMatrix.needsUpdate=true;
    }
  };
}
