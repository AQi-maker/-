import * as THREE from './vendor/three/three.module.js';
import { hinge, paperMaterial } from './papercraft/lib/paperkit-3d.js';
import { canvas, cutout, randomFrom } from './art.mjs';
import { riverBoat } from './travel-art.mjs';

const tau=Math.PI*2;
const smooth=(t,a,b)=>THREE.MathUtils.smoothstep(t,a,b);
const cities=[
  {name:'上海',longitude:121.4737,latitude:31.2304,label:[10.66,-1.82],building:[10.32,-3.77]},
  {name:'杭州',longitude:120.1530,latitude:30.2670,label:[2.51,2.85],building:[3.25,.44]},
  {name:'苏州',longitude:120.6194,latitude:31.3000,label:[5.47,-2.03],building:[5.53,-4.23]},
  {name:'重庆',longitude:106.5515,latitude:29.5630,label:[-8.41,5.81],building:[-8.76,3.28]},
  {name:'嘉兴',longitude:120.7560,latitude:30.7470,label:[9.02,1.06],building:[8.03,-.74]}
];
const pins=cities.map(({longitude,latitude})=>[
  longitude<119.35 ? -8.55+(longitude-106.5515)*.668 : (longitude-119.35)*4.88,
  (30.54-latitude)*4.35
]);
const arcs=[[8.85,.45],[3.64,-3.19],[-3.75,-6.00],[-.86,7.35]];
const flightLengths=[1.71,1.57,2.27,2.14];
const ink='#b14740';
let travelMapTexture;
let terrainPrints;
const ranges=[[-9.1,-4.9,3.05],[-4.6,-7.5,2.7],[.5,-8.6,2.8],[-2.7,-3.0,2.6],[-10.9,.9,2.58],
  [-10.6,6.55,2.45],[-4.8,8.4,3.22],[1.1,8.0,3.12],[5.15,4.55,2.34],[8.6,-7.02,2.46]];
const riverKnots=[[-13.2,5.30],[-11.03,5.55],[-8.62,5.12],[-7.01,2.27],[-4.93,2.14],[-2.91,2.00],
  [-1.86,.77],[.23,.33],[3.42,-.73],[4.90,-1.83],[6.03,-2.42],[8.11,-2.54],[10.19,-3.32],[12.02,-4.22]];
const riverPoints=new THREE.CatmullRomCurve3(riverKnots.map(([x,z])=>new THREE.Vector3(x,0,z)))
  .getSpacedPoints(45).map(({x,z})=>[x,z]);

function paperTexture(image) {
  const tex=new THREE.CanvasTexture(image);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=8;
  return tex;
}

function mountain(ctx,x,z,width,height,colors,phase) {
  ctx.save();ctx.translate(x,z);ctx.scale(width,height);
  ctx.fillStyle='#6c76542b';ctx.beginPath();ctx.ellipse(0,.12,.72,.24,0,0,tau);ctx.fill();
  ctx.fillStyle=colors[0];
  ctx.beginPath();ctx.moveTo(-.64,.02);ctx.lineTo(-.39,-.44);ctx.lineTo(-.25,-.37);
  ctx.lineTo(-.05,-1.03);ctx.lineTo(.20,-.52);ctx.lineTo(.32,-.68);ctx.lineTo(.67,.04);ctx.closePath();ctx.fill();
  ctx.fillStyle=colors[1];
  ctx.beginPath();ctx.moveTo(-.05,-1.03);ctx.lineTo(-.12,-.31);ctx.lineTo(.06,.04);
  ctx.lineTo(.62,.04);ctx.lineTo(.32,-.68);ctx.lineTo(.19,-.51);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#74785166';ctx.lineWidth=.028;
  for(let i=0;i<4;i++) {
    ctx.beginPath();ctx.moveTo(-.42+i*.085,.03);ctx.lineTo(-.36+i*.081,-.29+Math.cos(i+phase)*.067);ctx.stroke();
  }
  ctx.restore();
}

function littleTree(ctx,x,z,s) {
  ctx.save();ctx.translate(x,z);ctx.scale(s,s);
  ctx.strokeStyle='#736651';ctx.lineWidth=.066;ctx.beginPath();ctx.moveTo(0,.18);ctx.lineTo(-.02,-.28);ctx.stroke();
  for(const [x,y,r,col] of [[0,-.23,.17,'#5d7b57'],[-.075,-.26,.12,'#819357'],[.035,-.35,.102,'#9aaa69']]) {
    ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
  }
  ctx.restore();
}

function relief() {
  const make=(paint,w=480,h=180)=>cutout(canvas(w,h,paint),undefined,null);
  const ranges=[0,1,2].map(variant=>make((ctx,w,h)=>{
    const colors=[['#8c9865','#64784f'],['#a69d72','#7b8660'],['#889a72','#667d60']][variant];
    for(const [i,[x,y,wide,high]] of [[.21,.92,134,82],[.45,.85,170,124],[.69,.92,150,94],[.83,.97,109,69]].entries()) {
      mountain(ctx,w*x,h*y,wide,high,colors,i*.8+variant);
    }
  }));
  const grove=make((ctx)=>{
    for(const [x,y,s] of [[47,144,85],[77,110,124],[126,134,112],[165,156,92],[196,129,111]]) littleTree(ctx,x,y,s);
  },235,179);
  const flowers=make((ctx)=>{
    const rng=randomFrom(108);
    for(let i=0;i<18;i++) {
      const x=9+i*8,y=53+rng()*38;
      ctx.lineWidth=2;ctx.strokeStyle='#727e57';ctx.beginPath();ctx.moveTo(x+4,104);ctx.lineTo(x,y);ctx.stroke();
      ctx.fillStyle=i%2?'#ae7b76':'#d8aa75';
      ctx.beginPath();ctx.arc(x,y,4+rng()*2,0,tau);ctx.fill();
      ctx.fillStyle='#efd3a6';ctx.beginPath();ctx.arc(x+1,y,1.7,0,tau);ctx.fill();
    }
  },165,110);
  const compass=make((ctx)=>{
    ctx.fillStyle='#edd4a8';ctx.beginPath();ctx.arc(51,50,46,0,tau);ctx.fill();
    ctx.strokeStyle='#8e674c';ctx.lineWidth=3;ctx.stroke();
    ctx.fillStyle='#a84743';ctx.beginPath();ctx.moveTo(51,14);ctx.lineTo(63,78);ctx.lineTo(51,68);ctx.lineTo(40,78);ctx.fill();
    ctx.fillStyle='#78584a';ctx.textAlign='center';ctx.font='700 21px "Microsoft YaHei",sans-serif';ctx.fillText('北',51,94);
  },104,105);
  const labels=cities.map(city=>make((ctx,w,h)=>{
    ctx.fillStyle='#a27258';ctx.beginPath();ctx.roundRect(1,1,w-2,h-2,20);ctx.fill();
    ctx.fillStyle='#f2deb5';ctx.beginPath();ctx.roundRect(7,7,w-14,h-14,15);ctx.fill();
    ctx.fillStyle='#694437';ctx.font='700 71px "Microsoft YaHei",sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(city.name,w/2,h*.52);
  },274,110));
  return {ranges,grove,flowers,compass,boat:make(ctx=>ctx.drawImage(riverBoat(),0,0,210,103),210,103),labels};
}

function mapArt(radius) {
  return canvas(1780,1780,(ctx,size)=>{
    const random=randomFrom(7812), unit=size/(2*radius);
    ctx.translate(size/2,size/2);ctx.scale(unit,unit);
    const wash=ctx.createRadialGradient(-5,-3,2,1,3,20);
    wash.addColorStop(0,'#f0e1b8');wash.addColorStop(.67,'#e2d9ae');wash.addColorStop(1,'#caad82');
    ctx.fillStyle=wash;ctx.fillRect(-radius,-radius,2*radius,2*radius);
    for(let i=0;i<900;i++) {
      const x=(random()-.5)*30,z=(random()-.5)*30;
      ctx.fillStyle=i%2?'#929d6a':'#fff0c5';ctx.globalAlpha=.022+random()*.055;
      ctx.beginPath();ctx.ellipse(x,z,.22+random()*1.8,.16+random()*1.04,random()*Math.PI,0,tau);ctx.fill();
    }
    ctx.globalAlpha=1;
    const coast=new Path2D('M 13 -17 C 12.42 -12.3 10.38 -8.35 12.02 -5.2 C 12.36 -2.68 8.83 -.34 10.88 .83 C 12.85 2.28 10.86 4.2 9.13 5.81 C 8.02 7.27 7.71 10.3 4.02 12.81 L 3 17 L 17 17 L 17 -17 Z');
    ctx.lineWidth=.44;ctx.strokeStyle='#d1d7aa';ctx.stroke(coast);
    ctx.fillStyle='#9ab9ac';ctx.fill(coast);
    ctx.save();ctx.clip(coast);
    ctx.strokeStyle='#d1d5b6';ctx.lineWidth=.032;
    for(let i=0;i<13;i++) {
      const off=i*.36;
      ctx.beginPath();ctx.moveTo(15+off,-14);ctx.bezierCurveTo(16+off,-3,11+off,5,5.53+off*.39,15.22);ctx.stroke();
    }
    ctx.restore();
    const river=new Path2D();
    river.moveTo(-15.0,5.08);
    for(const [x,z] of riverPoints) river.lineTo(x,z);
    river.lineTo(13.77,-4.15);
    ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=.27;ctx.strokeStyle='#e0dec0';ctx.stroke(river);
    ctx.lineWidth=.168;ctx.strokeStyle='#83aeb2';ctx.stroke(river);
    for(const [x,z,a,b] of [[4.88,-4.21,.53,.31],[4.48,-2.88,.32,.14],[6.95,-.45,.30,.16],[3.25,1.60,.40,.19]]) {
      ctx.fillStyle='#8fb3b0';ctx.beginPath();ctx.ellipse(x,z,a,b,-.34,0,tau);ctx.fill();
    }
    ctx.strokeStyle='#93986a38';ctx.lineWidth=.042;
    for(const [x,z,spread] of ranges) for(let i=1;i<=4;i++) {
      ctx.beginPath();ctx.ellipse(x,z,spread*(.41+i*.14),.17+i*.24,-.12,0,tau);ctx.stroke();
    }
    for(let i=0;i<16000;i++) {
      ctx.fillStyle=i%2?'#fff4cf':'#66564a';ctx.globalAlpha=.03+random()*.14;
      ctx.fillRect((random()-.5)*size/unit,(random()-.5)*size/unit,.018+random()*.032,.012+random()*.018);
    }
    ctx.globalAlpha=1;
    ctx.lineWidth=.09;ctx.strokeStyle='#d9b783';ctx.beginPath();ctx.arc(0,0,radius-.14,0,tau);ctx.stroke();
    ctx.strokeStyle='#9b7e61';ctx.lineWidth=.056;ctx.setLineDash([.22,.11]);
    ctx.beginPath();ctx.arc(0,0,radius-.43,0,tau);ctx.stroke();ctx.setLineDash([]);
    // The seams under the ink give the four pieces one continuous paper print.
    ctx.strokeStyle='#9b7c5b4d';ctx.lineWidth=.035;
    ctx.beginPath();ctx.moveTo(-radius,0);ctx.lineTo(radius,0);ctx.moveTo(0,-radius);ctx.lineTo(0,radius);ctx.stroke();
    for(const [i,city] of cities.entries()) {
      const [x,z]=pins[i],[lx,lz]=city.label;
      ctx.strokeStyle='#9a5c53';ctx.lineWidth=.041;
      ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(lx,lz);ctx.stroke();
      ctx.fillStyle='#f5e8c6';ctx.beginPath();ctx.arc(x,z,.242,0,tau);ctx.fill();
      ctx.fillStyle=ink;ctx.beginPath();ctx.arc(x,z,.157,0,tau);ctx.fill();
    }
    ctx.save();ctx.translate(-9.72,-6.5);
    ctx.fillStyle='#ede0b8';ctx.beginPath();ctx.arc(0,0,.93,0,tau);ctx.fill();
    ctx.strokeStyle='#957553';ctx.lineWidth=.037;ctx.beginPath();ctx.arc(0,0,.91,0,tau);ctx.stroke();
    ctx.restore();
  });
}

function sheet(radius,map,angle) {
  const points=[[0,0]];
  for(let i=0;i<=32;i++) {
    const a=angle+i*(Math.PI/2)/32;
    points.push([radius*Math.cos(a),radius*Math.sin(a)]);
  }
  const shape=new THREE.Shape(points.map(([x,z])=>new THREE.Vector2(x,z)));
  const geo=new THREE.ShapeGeometry(shape);
  const positions=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++) uv.setXY(i,(positions.getX(i)+radius)/(2*radius),1-(positions.getY(i)+radius)/(2*radius));
  geo.rotateX(Math.PI/2);
  const tile=new THREE.Mesh(geo,paperMaterial({map,side:THREE.DoubleSide}));
  tile.receiveShadow=true;
  const front=angle<Math.PI;
  return hinge(tile,{at:new THREE.Vector3(0,.052,0),flat:front ? -1.50 : 1.50,open:0,rest:0});
}

function paperPlane() {
  const plane=new THREE.Group();
  function wing(points,color) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(points.flat(),3));g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,paperMaterial({color,side:THREE.DoubleSide}));mesh.castShadow=true;
    plane.add(mesh);
  }
  const tip=[1.04,.025,0], spine=[-.63,.18,0], left=[-.76,.045,-.55], right=[-.76,.045,.55];
  wing([tip,left,spine],'#c6d7d9');
  wing([tip,spine,right],'#fff3d2');
  wing([tip,[-.63,-.085,0],spine],'#b97866');
  for(const edge of [left,right,spine]) {
    const seam=new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(...tip),new THREE.Vector3(...edge)),1,.015,5,false);
    plane.add(new THREE.Mesh(seam,paperMaterial({color:'#9d6e5a'})));
  }
  plane.name='沿虚线航路飞行的小纸飞机';
  return plane;
}

function dashedArcs(parent) {
  return arcs.map((bend,index)=>{
    const [x,z]=pins[index], [ex,ez]=pins[index+1];
    const curve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(x,0,z),new THREE.Vector3(bend[0],0,bend[1]),new THREE.Vector3(ex,0,ez));
    const steps=Math.ceil(curve.getLength()/.37);
    const inkMaterial=paperMaterial({color:ink});
    const dashes=Array.from({length:steps},(_,i)=>{
      const u=(i+.37)/steps;
      const p=curve.getPointAt(u),v=curve.getTangentAt(u);
      const dash=new THREE.Mesh(new THREE.BoxGeometry(.215,.009,.064),inkMaterial);
      dash.position.set(p.x,.072,p.z);dash.rotation.y=-Math.atan2(v.z,v.x);
      dash.visible=false;parent.add(dash);
      return [dash,u];
    });
    return {curve,dashes};
  });
}

export function buildTravelMap(parent,{radius,printCard,icons}) {
  const map=travelMapTexture ??= paperTexture(mapArt(radius));
  const group=new THREE.Group();
  group.name='折页旅行地图';
  parent.add(group);
  const panels=[0,1,2,3].map(i=>sheet(radius,map,i*Math.PI/2));
  group.add(...panels.map(fold=>fold.group));
  const landscape=terrainPrints ??= relief();
  const decorations=[];
  const rising=(image,x,z,height,yaw=0,rest=0)=>{
    const f=hinge(printCard(image,height,.043),{at:new THREE.Vector3(x,.063,z),open:0,flat:1.50,rest,yaw});
    f.group.name='地图纸雕装饰';
    group.add(f.group);
    return f;
  };
  for(const [i,[x,z,width]] of ranges.entries()) decorations.push(rising(landscape.ranges[i%3],x,z,width*.53,(i%3-1)*.08));
  for(const [i,[x,z]] of [[-10.40,-8.2],[-7.1,-6.8],[-6.3,-1.6],[-9.25,-.5],[-11.9,3.54],[-5.02,5.45],[-6.54,7.08],[-3.32,5.78],
    [-2.37,-5.5],[2.3,-6.44],[2.19,-4.51],[.72,-2.31],[-.99,2.96],[1.03,4.96],[4.05,6.01],[7.30,1.65],[8.41,3.50],[-2.75,9.70]].entries()) {
    decorations.push(rising(landscape.grove,x,z,.45+(i%4)*.094,(i%5-2)*.09));
  }
  for(const [x,z] of [[-9.7,-2.5],[-6.12,1.07],[-8.59,7.20],[-3,7.0],[-.71,5.94],[3.63,4.02],[5.26,-5.77],[7.23,-6.35],[9.2,2.72],[10.14,-.27]]) {
    decorations.push(rising(landscape.flowers,x,z,.43,.08));
  }
  decorations.push(rising(landscape.compass,-9.72,-6.5,.63),rising(landscape.boat,9.9,4.8,.38,.20),rising(landscape.boat,11.34,2.7,.31,-.19));
  for(const [i,city] of cities.entries()) decorations.push(rising(landscape.labels[i],...city.label,.80,0,-.51));
  const river=[];
  for(let i=0;i<riverPoints.length-1;i++) {
    const [x,z]=riverPoints[i],[a,b]=riverPoints[i+1];
    const length=Math.hypot(a-x,b-z);
    const strip=new THREE.Mesh(new THREE.BoxGeometry(length+.075,.058,.154),paperMaterial({color:'#92bebe'}));
    strip.position.x=(length+.02)/2;
    const fold=hinge(strip,{at:new THREE.Vector3(x,.083,z),yaw:-Math.atan2(b-z,a-x),flat:-.73,open:0,rest:0});
    fold.group.name='地图河道纸带';
    group.add(fold.group);river.push(fold);
  }
  const pieces=cities.map(({building:[x,z]},i)=>{
    const card=printCard(icons[i],[2.95,2.56,1.83,2.30,1.98][i],.057);
    const piece=hinge(card,{at:new THREE.Vector3(x,.065,z),open:0,flat:1.52,rest:0,yaw:i===0 ? -.19 : .07});
    piece.group.name=cities[i].name+'地图地标'; group.add(piece.group);
    return piece;
  });
  const tracks=dashedArcs(group);
  const plane=paperPlane(); group.add(plane);
  const arrival=new THREE.Mesh(new THREE.RingGeometry(.23,.29,32),paperMaterial({color:'#cf7263',side:THREE.DoubleSide}));
  arrival.rotation.x=-Math.PI/2;arrival.name='纸飞机到站印记';group.add(arrival);
  const v=new THREE.Vector3(),end=new THREE.Vector3();
  return {
    group,
    label(index) { return cities[index].name+' → '+cities[index+1].name; },
    show(index,t) {
      group.visible=t<4.06;
      if(!group.visible) return;
      for(const [i,fold] of panels.entries()) fold.reset(smooth(t,.06+i*.105,.55+i*.095)*(1-smooth(t,3.57+i*.055,4.01+i*.016)));
      for(const [i,fold] of [...river,...decorations].entries()) {
        const delay=(i%9)*.031;
        const pop=smooth(t,.28+delay,.73+delay)*(1-smooth(t,3.30+delay*.24,3.69+delay*.24));
        fold.reset(pop);fold.group.visible=pop>.029;
      }
      for(const [i,fold] of pieces.entries()) {
        const pop=smooth(t,.24+i*.06,.75+i*.06)*(1-smooth(t,3.29,3.67));
        fold.reset(pop); fold.group.visible=pop>.025;
      }
      const u=smooth(t,.84,.84+flightLengths[index]);
      for(const [leg,track] of tracks.entries()) {
        for(const [dash,at] of track.dashes) dash.visible=t>.69 && t<3.56 && (leg<index || leg===index && at<u);
      }
      const curve=tracks[index].curve;
      curve.getPointAt(u,v);curve.getTangentAt(u,end);
      plane.visible=t>.69 && t<3.55;
      plane.position.set(v.x,.43+Math.sin(u*Math.PI)*1.02,v.z);
      plane.rotation.set(.19*Math.sin(u*tau),-Math.atan2(end.z,end.x),.09*Math.sin(u*tau));
      plane.scale.setScalar(Math.max(.006,1.14*smooth(t,.69,.86)*(1-smooth(t,3.23,3.55))));
      const at=.84+flightLengths[index];
      arrival.visible=t>=at && t<3.54;
      arrival.position.set(pins[index+1][0],.077,pins[index+1][1]);
      const pulse=1+Math.sin((t-at)*8)*.32;
      arrival.scale.setScalar(pulse);
    }
  };
}
