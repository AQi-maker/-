import * as THREE from './vendor/three/three.module.js';
import { hinge } from './papercraft/lib/paperkit-3d.js';
import { canvas, randomFrom } from './art.mjs';

export const duskStart = 10.65;
export const nightfall = 13.1;
const skyOpen = 14.43;
const finale = 20.78;
const afterglow = 3.85;
export const fireworksEnd = 25.65;
export const fireworksStill = finale + 1.34;
const smooth=(t,a,b)=>THREE.MathUtils.smoothstep(t,a,b);
const tau=Math.PI*2;

function star(ctx,x,y,s) {
  ctx.beginPath();
  for(let i=0;i<8;i++) {
    const r=i%2 ? s*.27 : s;
    ctx.lineTo(x+r*Math.sin(i*Math.PI/4),y+r*Math.cos(i*Math.PI/4));
  }
  ctx.fill();
}

function heart(ctx,x,y,s,lean) {
  ctx.save();
  ctx.translate(x,y); ctx.rotate(lean); ctx.scale(s,s);
  ctx.beginPath();
  ctx.moveTo(0,1);
  ctx.bezierCurveTo(-.31,.71,-1.1,.23,-1.02,-.31);
  ctx.bezierCurveTo(-.95,-.88,-.33,-1.03,0,-.48);
  ctx.bezierCurveTo(.39,-1.04,.96,-.89,1.02,-.35);
  ctx.bezierCurveTo(1.08,.19,.37,.72,0,1);
  ctx.fill(); ctx.restore();
}

function skyPaper(night) {
  return canvas(2048,896,(ctx,w,h)=>{
    const random=randomFrom(night ? 6274 : 227);
    const wash=ctx.createLinearGradient(0,0,0,h);
    wash.addColorStop(0,night ? '#101545' : '#87b9d3');
    wash.addColorStop(.62,night ? '#171e53' : '#8abdd9');
    wash.addColorStop(1,night ? '#3a366c' : '#e0decf');
    ctx.fillStyle=wash; ctx.fillRect(0,0,w,h);
    if (night) {
      const halo=ctx.createRadialGradient(w*.53,h*.98,10,w*.53,h*.98,w*.27);
      halo.addColorStop(0,'#885f9c77'); halo.addColorStop(1,'#49357400');
      ctx.fillStyle=halo; ctx.fillRect(0,0,w,h);
      for (let i=0;i<385;i++) {
        const x=24+random()*(w-48), y=18+random()*(h-38);
        const size=.7+random()*2.85;
        ctx.fillStyle=['#ffda9c','#c4d7ff','#f4dfd1'][i%3];
        ctx.globalAlpha=.23+random()*.62;
        if(i%11===0) star(ctx,x,y,size+1.65);
        else {ctx.beginPath(); ctx.arc(x,y,size*.63,0,tau); ctx.fill();}
      }
      const hearts=[[.27,.86,-.2],[.34,.73,.29],[.41,.88,-.22],[.53,.62,.19],[.60,.78,-.31],[.68,.91,.17],[.74,.70,-.19],[.56,.91,.21]];
      for (const [i,[x,y,a]] of hearts.entries()) {
        ctx.globalAlpha=.38+random()*.24;
        ctx.fillStyle=i%2 ? '#ef9dac' : '#e9b1bc';
        heart(ctx,w*x,h*y,4.65+random()*3,a);
      }
    } else {
      // A few flecks of white printed cloud along the daylight horizon.
      for(const [u,v,s] of [[.26,.86,56],[.37,.76,38],[.48,.93,77],[.57,.69,55],[.68,.85,72],[.75,.75,52]]) {
        ctx.globalAlpha=.66; ctx.fillStyle='#f7f1df';
        ctx.beginPath();
        ctx.ellipse(w*u,h*v,s,s*.17,-.015,0,tau);
        ctx.ellipse(w*u-s*.18,h*v-s*.12,s*.49,s*.22,-.18,0,tau);
        ctx.ellipse(w*u+s*.27,h*v-s*.07,s*.27,s*.17,.14,0,tau);
        ctx.fill();
      }
    }
    for (let i=0;i<28000;i++) {
      ctx.fillStyle=i%2 ? '#fff1d8' : '#302541';
      ctx.globalAlpha=.04+random()*.20;
      ctx.fillRect(random()*w,random()*h,.4+random()*2.5,.40+random()*.74);
    }
  });
}

function treeLine() {
  return canvas(1920,186,(ctx,w,h)=>{
    const rnd=randomFrom(296);
    for (const [base,colors] of [[106,['#a3ad83','#b3b68e','#94a380','#8b9f7c']],[139,['#78865b','#8e9a64','#879664','#a4a46e']]]) {
      const shade=ctx.createLinearGradient(0,base-50,0,h);
      shade.addColorStop(0,colors[1]); shade.addColorStop(1,colors[0]);
      ctx.fillStyle=shade;
      ctx.beginPath(); ctx.moveTo(0,h); ctx.lineTo(0,base);
      for (let x=0;x<=w+45;x+=45) ctx.lineTo(x,base+Math.sin(x*.013)*8-rnd()*34);
      ctx.lineTo(w,h); ctx.fill();
      for (let i=0;i<760;i++) {
        const x=rnd()*w,y=base+8+Math.sin(x*.013)*8-rnd()*56;
        const r=4+rnd()*13;
        ctx.fillStyle=colors[i%colors.length];
        ctx.globalAlpha=.23+rnd()*.60;
        ctx.beginPath(); ctx.ellipse(x,y,1.23*r,r,(rnd()-.5)*1.1,0,tau); ctx.fill();
      }
      ctx.globalAlpha=1;
    }
  });
}

function board(art,w,h) {
  const map=new THREE.CanvasTexture(art);
  map.colorSpace=THREE.SRGBColorSpace;
  const material=new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:THREE.DoubleSide});
  return new THREE.Mesh(new THREE.PlaneGeometry(w,h).translate(0,h/2,0),material);
}

function practical(parent,color,range,at) {
  const light=new THREE.PointLight(color,0,range,2);
  light.position.set(...at);
  parent.add(light);
  return light;
}

export function buildFairytaleBackdrop(parent,printCard,lamps) {
  const daytime=board(skyPaper(false),76,29);
  daytime.position.set(0,-2.10,-31.5);
  daytime.renderOrder=-20;
  const stars=board(skyPaper(true),76,27);
  stars.position.y=-1.80;
  stars.material.transparent=false;
  stars.material.depthWrite=true;
  const fold=hinge(stars,{at:new THREE.Vector3(0,-.42,-26),open:0,flat:-1.56,rest:0,size:2.1});
  fold.group.name='童话镇夜空星星爱心背景板';
  parent.add(daytime,fold.group);
  const trees=printCard(treeLine(),2.82,.063);
  trees.scale.x=2.10;
  trees.position.set(0,-.10,-11.50);
  trees.name='城堡后树林纸板';
  parent.add(trees);

  const warm=new THREE.Color('#fff0b6');
  const glass=new THREE.MeshBasicMaterial({color:warm});
  const soft=new THREE.SpriteMaterial({
    map:new THREE.CanvasTexture(canvas(72,72,(ctx,w)=>{
      const g=ctx.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);
      g.addColorStop(0,'#ffe2a7dd');g.addColorStop(.19,'#ffcf741b');g.addColorStop(1,'#ffc37700');
      ctx.fillStyle=g;ctx.fillRect(0,0,w,w);
    })),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending
  });
  const points=new THREE.Group();
  const bead=new THREE.SphereGeometry(.039,10,6);
  for (const [x,z,h] of lamps) {
    for(const [dx,dy] of [[0,0],[-.12,-.15],[.13,-.15]]) {
      const bulb=new THREE.Mesh(bead,glass); bulb.scale.y=1.26;
      bulb.position.set(x+dx,h*.92+dy,z+.043); points.add(bulb);
      const glow=new THREE.Sprite(soft); glow.position.copy(bulb.position); glow.position.z+=.037;
      glow.scale.set(.58,.58,1); points.add(glow);
    }
  }
  parent.add(points);
  const violet=practical(parent,'#b18bff',11,[.3,2.42,-5.71]);
  const rose=practical(parent,'#ff84d6',8,[-3.3,2.05,-6.30]);
  const gold=practical(parent,'#ffc879',8,[2.8,2.68,2.01]);
  const fill=practical(parent,'#ffc694',7,[-2.38,2.83,3.17]);
  const flash=practical(parent,'#ffd6a9',14,[0,6.34,-6.54]);
  const fireworks=makeFireworks(parent,stars.material);

  return {
    lights(t,night,shot=1) {
      const showing=shot>.002;
      daytime.visible=showing && night<.985;
      daytime.material.opacity=shot*(1-night);
      trees.visible=showing;
      trees.scale.y=Math.max(.001,shot);
      const opening=showing ? smooth(t,nightfall,skyOpen)*shot : 0;
      fold.group.visible=opening>.015;
      fold.reset(opening);

      points.visible=night>.50;
      soft.opacity=.89*smooth(night,.50,1);
      violet.intensity=18*night;
      rose.intensity=12*night;
      gold.intensity=12.8*night;
      fill.intensity=10.6*night;
      const burstLight=fireworks(t);
      flash.color.copy(burstLight.color);
      flash.position.x=burstLight.x*.78;
      flash.intensity=burstLight.energy*38;
    }
  };
}

const launchRows=[
  [14.52,-.90,-4.12,5.46,-9.8,.84,'#ffbd35',1.33],
  [14.91, 1.12,3.60,6.40,-9.6,.94,'#ff438c',1.15],
  [15.26,-1.74,-6.35,5.16,-11.7,.85,'#469fff',1.11],
  [15.63, 1.41,5.83,5.79,-12.5,.90,'#8af67d',.97],
  [15.98,-.56,-2.35,7.12,-11.9,.89,'#bd68ff',1.15],
  [16.35, 1.23,6.45,5.20,-12.5,.89,'#ff8a40',1.03],
  [16.71,-1.78,-5.82,6.51,-11.2,.93,'#38debb',1.09],
  [17.07, .70,2.30,6.86,-11.8,.86,'#54b9ff',1.26],
  [17.43,-1.68,-5.01,5.02,-11.1,.84,'#ff547f',1.10],
  [17.80, 1.04,4.45,5.80,-12.6,.92,'#b06dff',1.13],
  [18.16,-.98,-3.87,6.69,-11.5,.91,'#ffe044',1.22],
  [18.53, 1.52,4.67,6.76,-12.2,.86,'#ff7b40',1.14],
  [18.90,-1.40,-3.33,5.36,-11.4,.91,'#44c6ff',1.14],
  [19.27, .48,1.43,7.17,-12.4,.94,'#eb5bd4',1.17],
  [19.63,-1.71,-6.45,5.70,-12.9,.88,'#68e886',1.08],
  [20.00, 1.43,5.65,5.95,-13.5,.86,'#ffc23f',1.11]
];
const endColors=['#ff4c8b','#459fff','#f89444','#b961ff','#76ed76','#fa70cb','#ffd447','#39bcff','#ff7d7c','#66eaa3','#ff804b','#2bdcc5','#d578ff'];
const endHeights=[5.20,6.44,5.77,7.13,5.65,6.24,6.94,5.81,7.14,6.11,5.53,6.48,5.26];
const endRow=endColors.map((color,i)=>{
  const side=Math.abs(i-6);
  const x=(i-6)*1.56;
  return [finale,x*.68,x,endHeights[i],-13.7,.79+.018*side,color,side===0 ? 1.51 : 1.26];
});
const fanColors=['#ffcc45','#f05d9f','#46caeb','#69e792','#9d75ff','#68e696','#ffab49','#ff7eaa'];
const lowFan=fanColors.map((color,i)=>{
  const side=i<4 ? -1 : 1;
  const span=i<4 ? 3-i : i-4;
  return [finale+.11,side*(1.52+span*.25),side*(3.97+span*1.37),4.24+span*.23,-12.4,.76+span*.033,color,.71+span*.06];
});
const spokesPerBurst=60;
const trailSections=3;

function skyLighting(material,capacity) {
  const lights=Array.from({length:capacity},()=>new THREE.Vector4());
  const inks=Array.from({length:capacity},()=>new THREE.Color('#ffffff'));
  const strength=new Float32Array(capacity);
  const count={value:0};
  material.onBeforeCompile=shader=>{
    shader.uniforms.paperBursts={value:lights};
    shader.uniforms.paperInks={value:inks};
    shader.uniforms.paperStrength={value:strength};
    shader.uniforms.paperCount=count;
    shader.vertexShader=`varying vec3 skyWorld;\n`+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      skyWorld = (modelMatrix * vec4(transformed,1.0)).xyz;
    `);
    shader.fragmentShader=`
      varying vec3 skyWorld;
      uniform vec4 paperBursts[${capacity}];
      uniform vec3 paperInks[${capacity}];
      uniform float paperStrength[${capacity}];
      uniform int paperCount;
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 fireworksWash = vec3(0.0);
      for (int i=0; i<${capacity}; i++) {
        if (i >= paperCount) break;
        vec4 burst = paperBursts[i];
        float scale = (skyWorld.z - cameraPosition.z) / (burst.z - cameraPosition.z);
        vec2 center = mix(cameraPosition.xy,burst.xy,scale);
        vec2 d = (skyWorld.xy - center) / (burst.w*max(1.0,scale));
        float radial = dot(d,d);
        float spill = exp(-1.25*radial) + .26*exp(-.40*radial);
        fireworksWash += spill * paperInks[i] * paperStrength[i];
      }
      vec3 bloom = 1.0 - exp(-fireworksWash);
      float coverage = dot(bloom,vec3(.2126,.7152,.0722));
      outgoingLight += bloom * mix(.55,.30,smoothstep(.26,.76,coverage));
      #include <opaque_fragment>
    `);
  };
  return {lights,inks,strength,count};
}

function fireworkTrails(parent,capacity) {
  const blade=new THREE.PlaneGeometry(1,1);
  const geometry=new THREE.InstancedBufferGeometry().copy(blade);
  blade.dispose();
  const head=new Float32Array(capacity*3), tail=new Float32Array(capacity*3);
  const ink=new Float32Array(capacity*3), size=new Float32Array(capacity*3);
  for (const [name,buffer] of [['head',head],['tail',tail],['ink',ink],['size',size]]) {
    geometry.setAttribute(name,new THREE.InstancedBufferAttribute(buffer,3).setUsage(THREE.DynamicDrawUsage));
  }
  geometry.instanceCount=0;
  const ribbons=new THREE.Mesh(geometry,new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
    vertexShader:`
      attribute vec3 head; attribute vec3 tail; attribute vec3 ink; attribute vec3 size;
      varying vec2 vTrail; varying vec4 vInk;
      void main() {
        vec4 a = modelViewMatrix * vec4(tail,1.0);
        vec4 b = modelViewMatrix * vec4(head,1.0);
        vec4 p = mix(a,b,uv.x);
        vec2 direction = b.xy / -b.z - a.xy / -a.z;
        vec2 across = vec2(-direction.y,direction.x) / max(length(direction),.0001);
        p.xy += across * position.y * mix(size.x,size.y,uv.x);
        vTrail = uv;
        vInk = vec4(ink,size.z);
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader:`
      varying vec2 vTrail; varying vec4 vInk;
      void main() {
        float across = abs(vTrail.y*2.0 - 1.0);
        float edge = 1.0 - smoothstep(.46,1.0,across);
        float core = 1.0 - smoothstep(.04,.43,across);
        vec3 hot = min(vec3(1.0),vInk.rgb*(1.0+.24*core));
        gl_FragColor = vec4(hot,vInk.a*edge*(.62+.38*core));
      }`
  }));
  ribbons.name='烟花拖尾';
  ribbons.frustumCulled=false;
  ribbons.renderOrder=4;
  parent.add(ribbons);
  const buffers=Object.values(geometry.attributes).filter(attribute=>attribute.isInstancedBufferAttribute);
  let used=0;
  return {
    clear() { used=0; },
    add(a,b,widthA,widthB,alpha,color) {
      if(alpha<=.008) return;
      const offset=used++*3;
      head.set(b,offset);tail.set(a,offset);
      ink[offset]=color.r;ink[offset+1]=color.g;ink[offset+2]=color.b;
      size[offset]=widthA;size[offset+1]=widthB;size[offset+2]=alpha;
    },
    flush() {
      geometry.instanceCount=used;
      ribbons.visible=used>0;
      if(used) for (const attr of buffers) attr.needsUpdate=true;
    }
  };
}

function makeFireworks(parent,skyMaterial) {
  const rnd=randomFrom(893);
  const golden=new THREE.Color('#ffe1a4');
  const bursts=[...launchRows,...endRow,...lowFan].map(([at,from,x,y,z,ascent,color,r],i)=>{
    const bloom=new THREE.Color(color);
    const core=bloom.clone().lerp(golden,.19);
    const shape=i%3;
    const spreads=[.60,.86,1.12,1.28];
    const spokes=Array.from({length:spokesPerBurst},(_,n)=>{
      const ring=Math.floor(n/15);
      const a=(n%15)/15*tau+.16*ring+rnd()*.075+.17*i;
      const radial=r*(spreads[ring]+rnd()*.16);
      const yRatio=shape===1 ? .79 : 1;
      const gravity=shape===2 ? .36 : .23;
      return {vx:Math.cos(a)*radial,vy:Math.sin(a)*radial*yRatio,vz:(rnd()-.5)*r*.91,
        power:.73+rnd()*.32,gravity,phase:rnd()*tau,color:ring===0 ? core : bloom};
    });
    return {at,from,x,y,z,ascent,r,color:bloom,spokes};
  });
  const sky=skyLighting(skyMaterial,bursts.length);
  const trails=fireworkTrails(parent,bursts.length*spokesPerBurst*trailSections);
  const spill={energy:0,x:0,color:new THREE.Color()};
  const max=bursts.length*(spokesPerBurst+2);
  const geometry=new THREE.BufferGeometry();
  const pos=new Float32Array(max*3),colors=new Float32Array(max*3),shape=new Float32Array(max*2);
  for (const [key,buffer,size] of [['position',pos,3],['ink',colors,3],['shape',shape,2]]) {
    geometry.setAttribute(key,new THREE.BufferAttribute(buffer,size).setUsage(THREE.DynamicDrawUsage));
  }
  const sparks=new THREE.Points(geometry,new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`
      attribute vec3 ink; attribute vec2 shape;
      varying vec4 vInk;
      void main() {
        vec4 at = modelViewMatrix * vec4(position,1.0);
        vInk = vec4(ink,shape.y);
        gl_Position = projectionMatrix * at;
        gl_PointSize = clamp(shape.x * 25.0 / -at.z,1.0,132.0);
      }`,
    fragmentShader:`
      varying vec4 vInk;
      void main() {
        float d = length(gl_PointCoord - .5) * 2.;
        float glow = exp(-6.0*d*d)*(1.-smoothstep(.75,1.,d));
        float core = exp(-24.*d*d);
        vec3 hot = min(vec3(1.0),vInk.rgb*(1.0+.32*core));
        gl_FragColor = vec4(hot,vInk.a*(.82*glow+.42*core));
      }`
  }));
  sparks.name='城堡烟花';
  sparks.frustumCulled=false;
  sparks.renderOrder=5;
  parent.add(sparks);

  const pathA=new Float32Array(3),pathB=new Float32Array(3);
  return t=>{
    let count=0,pulse=0,lightX=0,lightingCount=0;
    trails.clear();
    spill.color.setRGB(0,0,0);
    function dot(x,y,z,size,alpha,color) {
      if(alpha<=.001) return;
      const offset=count*3;
      pos[offset]=x;pos[offset+1]=y;pos[offset+2]=z;
      colors[offset]=color.r;colors[offset+1]=color.g;colors[offset+2]=color.b;
      shape[count*2]=size;shape[count*2+1]=alpha;
      count++;
    }
    function sample(out,b,vx,vy,vz,gravity,a) {
      const spread=(1-Math.exp(-a*1.44))*2.23;
      out[0]=b.x+vx*spread;
      out[1]=b.y+vy*spread-gravity*a*a*.86;
      out[2]=b.z+vz*spread;
    }
    for (const b of bursts) {
      const age=t-b.at;
      if(age<0 || age>b.ascent+afterglow) continue;
      if(age<b.ascent) {
        for(let j=0;j<21;j++) {
          const u=(age-j*.023)/b.ascent;
          if(u<=0) break;
          const y=.68+(b.y-.68)*(1-Math.pow(1-u,1.48));
          const x=THREE.MathUtils.lerp(b.from,b.x,u)+.13*Math.sin(u*Math.PI*1.34);
          dot(x,y,b.z,j===0 ? 38 : 15-j*.41,1-j*.038,golden);
        }
        continue;
      }
      const blast=age-b.ascent;
      const flash=Math.exp(-blast*3.55);
      const ember=1-smooth(blast,1.10,afterglow);
      const glow=b.r*(.82*flash+.32*ember);
      pulse+=glow;
      lightX+=b.x*glow;
      spill.color.r+=b.color.r*glow;spill.color.g+=b.color.g*glow;spill.color.b+=b.color.b*glow;
      sky.lights[lightingCount].set(parent.position.x+b.x,b.y,b.z,1.50+b.r*1.52+blast*.23);
      sky.inks[lightingCount].copy(b.color).lerp(golden,.06);
      sky.strength[lightingCount++]=glow*.51;
      dot(b.x,b.y,b.z,119*b.r*(1+blast*.24),.76*flash,b.color);
      dot(b.x,b.y,b.z,35*b.r,.98*flash,b.color);
      for (const {vx,vy,vz,power,gravity,phase,color} of b.spokes) {
        const flicker=.83+.17*Math.cos(phase+blast*11.2);
        const brightness=ember*power*flicker;
        const width=(.127*power+.021*b.r)*(1-.62*smooth(blast,1.08,afterglow));
        const span=.28+.29*smooth(blast,.33,2.52);
        sample(pathB,b,vx,vy,vz,gravity,blast);
        dot(...pathB,17.9*power*(1-.57*smooth(blast,1,afterglow)),brightness,color);
        for(let segment=0;segment<trailSections;segment++) {
          const from=Math.max(0,blast-span*(segment+1)/trailSections);
          sample(pathA,b,vx,vy,vz,gravity,from);
          const taper=1-segment*.29;
          trails.add(pathA,pathB,width*(taper-.28),width*taper,brightness*taper*.73,color);
          pathB.set(pathA);
          if(from===0) break;
        }
      }
    }
    geometry.setDrawRange(0,count);
    sparks.visible=count>0;
    if(count) for (const attr of Object.values(geometry.attributes)) attr.needsUpdate=true;
    trails.flush();
    sky.count.value=lightingCount;
    spill.x=pulse>0 ? lightX/pulse : 0;
    if(pulse>0) spill.color.multiplyScalar(1/pulse).lerp(golden,.31);
    spill.energy=Math.min(2.85,pulse*.52);
    return spill;
  };
}
