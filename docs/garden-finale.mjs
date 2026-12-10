import * as THREE from './vendor/three/three.module.js';
import { createLife } from './papercraft/lib/paper-life.js';
import { hinge } from './papercraft/lib/paperkit-3d.js';
import { actor, turn } from './performance.mjs';
import { canvas, cutout, loadArt, randomFrom } from './art.mjs';
import { forwardSign, messagePaper, sunsetSky } from './closing-art.mjs';

export const gardenRadius=15.75;
export const gardenBeat={
  title:'和你，永恒的爱',line:'',print:'garden-finale',dark:false,
  light:['#ffe4d5',1.72,'#eee6f9',1.10],skyLight:.73,
  pageColor:'#f0e3dc',skyColor:'#e2cbd5',ao:'#887282',leak:'#dbafba',
  close:[.17,2.15,11.12],aim:[.02,2.37,-5.0],portraitScale:1.02,
  closeFov:{landscape:34,portrait:40},push:[1.56,1.93],wideZ:3.35,wideBlur:2.6,
  blur:3.2,focusBand:.72,depthWeight:.55
};

const smooth=(t,a,b)=>THREE.MathUtils.smoothstep(t,a,b);
const tau=Math.PI*2;
const crop=image=>cutout(image,undefined,null);
const letters=['有你在身边，是我一生的幸运','永远爱你，我最心爱的钰婷❤️'];
const walkingStart=2.36,walkingEnd=9.22;
const startZ=2.12;
const boardY=-15,boardZ=-18.6;

function texture(image) {
  const map=new THREE.CanvasTexture(image);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;
  return map;
}

function flowerInk(image) {
  return canvas(image.width,image.height,(ctx,w,h)=>{
    ctx.drawImage(image,0,0);
    const frame=ctx.getImageData(0,0,w,h);
    const paper=[244,224,224];
    for(let i=0;i<frame.data.length;i+=4) {
      const alpha=frame.data[i+3];
      const light=frame.data[i]*.24+frame.data[i+1]*.66+frame.data[i+2]*.10;
      for(let channel=0;channel<3;channel++) {
        frame.data[i+channel]=frame.data[i+channel]*.62+light*.18+paper[channel]*.20;
      }
      frame.data[i+3]=alpha<107 ? 0 : 255*smooth(alpha,86,244);
    }
    ctx.putImageData(frame,0,0);
  });
}

function backdrop(scene) {
  const skyMat=new THREE.MeshBasicMaterial({map:texture(sunsetSky()),transparent:true,opacity:0,depthWrite:false});
  const sky=new THREE.Mesh(new THREE.PlaneGeometry(100,43),skyMat);
  sky.position.set(0,9.24,-29.4);sky.renderOrder=-25;sky.name='夕阳远景纸板';scene.group.add(sky);
  return strength=>{
    sky.visible=strength>.005;
    skyMat.opacity=strength;
  };
}

function letterBoard(art,flowers,camera) {
  const surround=new THREE.Group();
  const paper=new THREE.Mesh(new THREE.PlaneGeometry(104,48),new THREE.MeshBasicMaterial({
    map:texture(messagePaper()),side:THREE.DoubleSide,toneMapped:false
  }));
  paper.position.y=24;paper.name='铺满画面的纸面';surround.add(paper);

  const decoration=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({
    map:texture(pressedFlowers(flowers)),transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false
  }));
  surround.add(decoration);
  decoration.frustumCulled=false;

  const writing=canvas(art.width,art.height,()=>{});
  const map=texture(writing);
  const textPlate=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({
    map,transparent:true,depthWrite:false,alphaTest:.007,side:THREE.DoubleSide,toneMapped:false
  }));
  textPlate.name='逐字出现的两行情书';
  textPlate.frustumCulled=false;
  surround.add(textPlate);
  let layoutAspect=0;
  paper.onBeforeRender=()=>{
    if(layoutAspect===camera.aspect) return;
    layoutAspect=camera.aspect;
    const portrait=camera.aspect<1;
    const cameraScale=portrait ? gardenBeat.portraitScale*1.18*THREE.MathUtils.clamp(.64/camera.aspect,1,1.3) : 1;
    const fov=portrait ? gardenBeat.closeFov.portrait : gardenBeat.closeFov.landscape;
    const height=2*(gardenBeat.close[2]*cameraScale-boardZ)*Math.tan(THREE.MathUtils.degToRad(fov/2));
    const width=height*camera.aspect;
    decoration.scale.set(width*1.15,Math.min(width*.86,height*1.15),1);
    decoration.position.set(0,(portrait ? 7.7 : 2.45)-boardY,.027);
    const textWidth=Math.min(21.2,width*(portrait ? .93 : .65));
    textPlate.scale.set(textWidth,textWidth*art.height/art.width,1);
    textPlate.position.set(0,(portrait ? 7.2 : 5.7)-boardY,.054);
    decoration.updateMatrixWorld();
    textPlate.updateMatrixWorld();
  };
  const groupings=typeof Intl.Segmenter==='function' ? new Intl.Segmenter('zh-CN',{granularity:'grapheme'}) : null;
  const lines=letters.map(line=>groupings ? Array.from(groupings.segment(line),x=>x.segment) : Array.from(line.replace('\uFE0F','')));
  const count=lines.reduce((sum,line)=>sum+line.length,0);
  let last=-1;
  return {surround,count,write(n){
    const shown=Math.max(0,Math.min(count,Math.floor(n)));
    if(shown===last) return;
    last=shown;
    const ctx=writing.getContext('2d');ctx.clearRect(0,0,writing.width,writing.height);
    for(const [i,line] of lines.entries()) {
      const visible=Math.min(line.length,i===0 ? shown : shown-lines[0].length);
      if(visible>0) {
        const rowHeight=art.height/2;
        const edge=visible===line.length ? art.width : (art.width-line.length*128)/2+visible*128;
        ctx.drawImage(art,0,i*rowHeight,edge,rowHeight,0,i*rowHeight,edge,rowHeight);
      }
    }
    map.needsUpdate=true;
    textPlate.userData.glyphs=shown;
  }};
}

function pressedFlowers(flowers) {
  return canvas(1560,960,(ctx,w,h)=>{
    const rng=randomFrom(4419);
    for(const side of [-1,1]) {
      for(const top of [true,false]) {
        if(side<0 && !top) continue;
        ctx.save();
        ctx.translate(side<0 ? w*.045 : w*.955,top ? h*.13 : h*.67);
        ctx.scale(-side*.92,top ? .92 : -.92);
        for(let branch=0;branch<4;branch++) {
          const x=90+branch*35,y=65+branch*39;
          ctx.globalAlpha=.25;ctx.strokeStyle=branch%2 ? '#846e81' : '#728872';ctx.lineWidth=1.6;
          ctx.beginPath();ctx.moveTo(-75,55);ctx.quadraticCurveTo(13,110-branch*35,x,y);ctx.stroke();
          for(let leaf=0;leaf<5;leaf++) {
            const t=(leaf+1)/6,dir=leaf%2 ? -1 : 1;
            ctx.fillStyle=branch%2 ? '#aa94aa' : '#91a390';
            ctx.beginPath();ctx.ellipse(-62+(x+64)*t,70+(y-70)*t+dir*8,13+rng()*5,4+rng()*5,dir*.7,0,tau);ctx.fill();
          }
          const bloom=flowers[(branch*2+(top ? 0 : 3))%flowers.length];
          const height=74+rng()*54,width=height*bloom.width/bloom.height;
          ctx.globalAlpha=.25+branch%2*.08;
          ctx.drawImage(bloom,x-width*.37,y-height*.88,width,height);
        }
        ctx.restore();
      }
    }
  });
}

function flowerLife(parent,camera) {
  const fx=createLife({scene:parent,camera,seed:2622,heroHeight:1.60,wind:[.25,.12]});
  fx.group.name='花丛闪光和蝴蝶';
  fx.flyers({count:12,colors:['#fff0bc','#f7af85','#e9b7b8','#e3c5e4','#fff0d4'],size:.097,roam:.72,
    height:[.56,1.28],flap:6.18,anchors:[[-3.0,5.45],[2.70,5.26],[-2.87,2.8],[3.55,2.0],[-4.12,.59],[3.21,-.38],
      [-2.65,-2.55],[2.58,-2.21],[-4.51,-4.55],[2.83,-5.04],[-2.76,-6.47],[3.57,-7.83]]});
  const glow=texture(canvas(64,64,(ctx,w)=>{
    const g=ctx.createRadialGradient(32,32,0,32,32,w*.50);
    g.addColorStop(0,'#fff6dd');g.addColorStop(.22,'#ffeabfb8');g.addColorStop(.53,'#ffcb793b');g.addColorStop(1,'#ffbc6500');
    ctx.fillStyle=g;ctx.fillRect(0,0,w,w);
  }));
  const rng=randomFrom(182263), motes=[];
  for(let i=0;i<83;i++) {
    const z=6.95-rng()*17.7, side=i%2===0 ? -1 : 1;
    const x=side*(2.03+rng()*(2.4+rng()*4.2)),y=.58+rng()*1.15;
    const dot=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,color:i%6===0?'#ffc2ae':'#ffe5b8',opacity:.5,
      transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
    dot.position.set(x,y,z);fx.group.add(dot);
    motes.push({dot,x,y,z,phase:rng()*tau,speed:.95+rng()*1.30,radius:.071+rng()*.20});
  }
  let time=0;
  const update=(dt)=>{
    time+=dt;fx.update(dt);
    for(const {dot,x,y,z,phase,speed,radius} of motes) {
      const breath=.23+.77*(.5+.5*Math.sin(time*speed+phase))**3;
      dot.material.opacity=breath*.86;
      dot.scale.setScalar(radius*(.79+breath*.37));
      dot.position.set(x+Math.sin(time*.34+phase)*.087,y+Math.sin(time*.74+phase)*.11,z+Math.sin(time*.23-phase)*.074);
    }
  };
  return {group:fx.group,update,reset(){time=0;fx.reset();update(0);}};
}

export async function buildGardenFinale(scene,{printCard,mount,camera}) {
  const names=['rose','daisy','peach','lavender','poppy','cosmos','face-approach','face-smile','back-a','back-b','lettering'];
  const packs=await Promise.all(names.map(name=>loadArt('garden-finale/'+name+'.png')));
  const flowers=packs.slice(0,6).map(flowerInk), pair=actor(packs.slice(6,10),printCard,1.77);
  const backdropAt=backdrop(scene);
  const rng=randomFrom(1861);
  const field=new THREE.Group();field.name='填满圆台两侧的花丛';scene.group.add(field);
  const plant=(image,height,x,z,yaw,delay)=>{
    const card=printCard(image,1,.042);
    card.scale.setScalar(height);
    mount(scene,card,{parent:field,x,z,delay,yaw});
  };
  for(const side of [-1,1]) {
    for(let row=0;row<15;row++) for(let col=0;col<5;col++) {
      const z=11.23-row*1.69+(rng()-.5)*.72;
      const x=side*(2.07+col*1.66+rng()*(col===0?.33:1.21));
      if(Math.hypot(x,z)>gardenRadius-.56) continue;
      const h=(col===0?.50:col>2?.53:.66)+rng()*(col===0?.64:.82);
      const artwork=flowers[(row*3+col+(side===1 ? 2 : 0)+Math.floor(rng()*3))%flowers.length];
      plant(artwork,h,x,z,(rng()-.5)*1.28,.11+rng()*1.12);
    }
    for(let i=0;i<7;i++) {
      const x=side*(1.97+rng()*.40),z=8.9-i*2.8;
      plant(flowers[i%flowers.length],.34+rng()*.30,x,z,side*.13,.51+rng()*.51);
    }
  }

  const display=letterBoard(packs[10],flowers,camera);
  const panelFold=mount(scene,display.surround,{x:0,y:boardY,z:boardZ,yaw:0,delay:0,actorCard:true});
  panelFold.group.name='花边背景板';
  const duo=mount(scene,pair.node,{x:0,z:startZ,yaw:0,delay:0,actorCard:true});
  duo.group.name='背朝镜头牵手走进花海的两人';
  const sign=hinge(printCard(crop(forwardSign()),1.48,.045),{
    at:new THREE.Vector3(1.81,.020,-5.11),open:0,flat:1.50,rest:0,yaw:-.13
  });
  sign.group.name='去往：forver';scene.group.add(sign.group);
  scene.life=flowerLife(scene.group,camera);
  scene.actorEntrance=3.73;
  scene.openingDuration=4.89;
  scene.duration=13.28;
  scene.replay='重播结尾';
  scene.focus.set(0,1.56,.0);
  let last=0;
  scene.present=(mode,t)=>{
    if(mode==='opening') backdropAt(smooth(t,2.44,3.51));
    else {
      const remains=1-smooth(t,.09,.69);
      backdropAt(remains);
      sign.reset(smooth(last,9.29,10.12)*remains);
    }
  };
  scene.performance={
    update(t) {
      last=t;
      backdropAt(1);
      if(t<1.83) turn(pair,0,1,smooth(t,.21,.86));
      else if(t<walkingStart) turn(pair,1,2,smooth(t,1.83,walkingStart),-1);
      else if(t<walkingEnd) pair.show(2+Math.floor((t-walkingStart)/.39)%2,.053*Math.sin(t*7.08));
      else pair.show(2);
      const step=smooth(t,walkingStart,walkingEnd);
      const heartbeat=smooth(t,walkingStart,walkingStart+.59)*(1-smooth(t,walkingEnd-.60,walkingEnd));
      const z=THREE.MathUtils.lerp(startZ,-4.36,step);
      duo.group.position.set(.065*Math.sin(t*5.37)*heartbeat,.025+.064*Math.abs(Math.sin(t*8.05))*heartbeat,z);
      duo.group.rotation.z=.024*Math.cos(t*6.15)*heartbeat;
      display.write(Math.floor((t-.33)*3.05));
      const raised=smooth(t,9.42,10.02);
      sign.reset(raised);sign.group.visible=raised>.014;
      scene.focus.set(.16,1.66,THREE.MathUtils.lerp(z,-5.7,smooth(t,5,10.35)*.68));
    }
  };
}
