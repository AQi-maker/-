import * as THREE from './vendor/three/three.module.js';
import { paperMaterial, makeCard } from './papercraft/lib/paperkit-3d.js';
import { curtain, dramaScreen, floorboards, tabletopToy, windowLaundry, windowView } from './home-art.mjs';

export const roomWidth = 11.50;
export const roomDepth = 6.65;

function colored(color,options={}) {
  return paperMaterial({color,...options});
}

function put(parent,geometry,material,x,y,z) {
  const part=new THREE.Mesh(geometry,material);
  part.position.set(x,y,z);
  part.castShadow=true;
  part.receiveShadow=true;
  parent.add(part);
  return part;
}

function box(parent,material,x,y,z,w,h,d) {
  return put(parent,new THREE.BoxGeometry(w,h,d),material,x,y,z);
}

function round(parent,material,x,y,z,r,h,base=r) {
  return put(parent,new THREE.CylinderGeometry(r,base,h,22),material,x,y,z);
}

function panel(parent,source,x,y,z,w,h,unlit=false) {
  const map=new THREE.CanvasTexture(source);
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  const material=unlit ? new THREE.MeshBasicMaterial({map}) : paperMaterial({map});
  const print=put(parent,new THREE.PlaneGeometry(w,h),material,x,y,z);
  print.castShadow=false;
  return print;
}

export function roomStock(paper,printCard) {
  const plaster=colored('#eee4d5'), ivory=colored('#f6eee1'), trim=colored('#c8b6a2');
  const wood=colored('#ac7757'), lightWood=colored('#c9946e'), darkWood=colored('#7f5a4f');
  const blue=colored('#587487'), blueEdge=colored('#415e6d'), slate=colored('#657071');
  const steel=colored('#adb2b1'), metalEdge=colored('#8b9292'), dark=colored('#39393a');
  const grey=colored('#a6aaad'), paleGrey=colored('#ccd1cc'), oat=colored('#d3b997');
  const pink=colored('#c98680'), rose=colored('#a76261'), moss=colored('#79926b');
  const light=colored('#f0cc9a',{emissive:'#f6c28c',emissiveIntensity:.55});
  const cloth=colored('#dfd8ce'), porcelain=colored('#f3e8d1');
  const spices=['#a86b54','#6c8867','#c49c62','#b7877e'].map(color=>colored(color));

  const floor=new THREE.Group();
  floor.name='木纹地板';
  box(floor,darkWood,0,.069,0,roomWidth,.14,roomDepth);
  box(floor,lightWood,0,.144,0,roomWidth-.07,.023,roomDepth-.06);
  const floorPrint=panel(floor,floorboards(),0,.158,0,roomWidth-.085,roomDepth-.08);
  floorPrint.rotation.x=-Math.PI/2;

  const back=new THREE.Group();
  back.name='后墙和蓝门';
  const wallHeight=3.54;
  box(back,plaster,-1.45,wallHeight/2,0,8.55,wallHeight,.12);
  box(back,plaster,4.27,.42,0,2.90,.84,.12);
  box(back,plaster,4.27,3.24,0,2.90,.60,.12);
  box(back,plaster,2.93,1.88,0,.22,2.43,.12);
  box(back,plaster,5.58,1.88,0,.35,2.43,.12);
  box(back,ivory,0,.11,.085,11.44,.22,.085);
  box(back,trim,-5.01,1.39,.085,1.34,2.79,.075);
  box(back,blue,-5.01,1.36,.142,1.19,2.63,.095);
  for(const y of [.24,2.29]) box(back,blueEdge,-5.01,y,.197,1.09,.025,.016);
  box(back,steel,-4.57,1.23,.222,.067,.237,.060);
  box(back,steel,-4.50,1.26,.243,.19,.044,.062);

  const returns=[-1,1].map(side=>{
    const wall=new THREE.Group();
    wall.name=side<0?'左侧墙':'右侧墙';
    box(wall,plaster,0,1.65,0,roomDepth-.10,3.30,.105);
    box(wall,ivory,0,.096,side*.080,roomDepth-.11,.19,.062);
    box(wall,trim,0,3.25,0,roomDepth-.12,.054,.145);
    if(side<0){
      box(wall,ivory,-1.45,1.38,.085,.26,.18,.032);
      box(wall,trim,-1.46,1.38,.108,.038,.097,.014);
    }
    return wall;
  });
  const front=makeCard([[-5.75,0],[5.75,0],[5.75,1.56],[3.87,3.08],[-3.87,3.08],[-5.75,1.56]],{
    paper,seed:434,thickness:.081,edgeWidth:.036,pxPerUnit:51,back:P=>P.fill('#c7a88a'),folds:['bottom'],
    paint:P=>{
      P.fill('#eadfca');
      P.draw(ctx=>{
        ctx.fillStyle='#e4d5bd';
        ctx.fillRect(-5.82,.07,11.64,.49);
        ctx.fillStyle='#c9b69e';
        ctx.fillRect(-5.82,.52,11.64,.035);
        ctx.fillStyle='#f7eddb';
        ctx.fillRect(-5.82,.11,11.64,.074);
      });
    }
  });
  front.name='向外折下的长边墙';

  const window=new THREE.Group();
  window.name='飘窗和窗帘';
  panel(window,windowView(),0,1.80,-.031,2.68,2.25);
  for(const x of [-1.29,-.43,.43,1.29]) box(window,dark,x,1.83,.014,.070,2.27,.058);
  for(const y of [.72,1.59,2.96]) box(window,dark,0,y,.020,2.65,.066,.071);
  box(window,wood,0,.397,.15,2.77,.79,.83);
  box(window,paleGrey,0,.811,.151,2.67,.100,.83);
  box(window,ivory,0,3.13,.18,1.79,.325,.295);
  box(window,trim,0,3.062,.338,1.58,.046,.026);
  box(window,ivory,0,2.99,.206,1.78,.041,.32);
  for(const side of [-1,1]){
    const drape=printCard(curtain(side<0),2.24,.039);
    drape.position.set(side*1.18,.77,.145);
    drape.rotation.y=side*.06;
    window.add(drape);
  }

  const laundry=new THREE.Group();
  laundry.name='夏天的衣服';
  box(laundry,steel,0,2.72,0,2.28,.042,.042);
  const hanging=[];
  for(const [i,kind] of ['shirt','camisole','shorts','towel'].entries()){
    const hanger=new THREE.Group();
    hanger.position.set((i-1.5)*.53,2.72,.026);
    const clothCard=printCard(windowLaundry(kind),.68,.032);
    clothCard.position.y=-.66;
    hanger.add(clothCard);
    laundry.add(hanger);
    hanging.push(hanger);
  }

  const fridge=new THREE.Group();
  fridge.name='银灰冰箱';
  box(fridge,metalEdge,0,1.22,0,1.04,2.44,.95);
  for(const [y,h] of [[.48,.89],[1.683,1.43]]){
    box(fridge,steel,0,y,.488,1.03,h,.077);
    box(fridge,slate,-.35,y+.12,.539,.069,.26,.027);
  }
  box(fridge,blue,-.284,2.107,.538,.14,.15,.026);
  box(fridge,pink,.20,1.95,.539,.14,.081,.025);
  box(fridge,ivory,.24,1.78,.538,.139,.106,.022);

  const washer=new THREE.Group();
  washer.name='滚筒洗衣机';
  box(washer,steel,0,.63,0,.97,1.26,.93);
  box(washer,paleGrey,0,1.086,.477,.93,.19,.055);
  box(washer,dark,-.22,1.095,.514,.20,.073,.021);
  for(const [r,z,ink] of [[.326,.507,metalEdge],[.275,.552,dark],[.201,.576,blueEdge],[.150,.591,slate]]){
    const ring=round(washer,ink,0,.522,z,r,.058);
    ring.rotation.x=Math.PI/2;
  }
  const dial=round(washer,ivory,.315,1.087,.521,.055,.039);
  dial.rotation.x=Math.PI/2;

  const counters=new THREE.Group();
  counters.name='灶台和调料';
  box(counters,ivory,0,.585,0,2.71,1.18,.94);
  box(counters,darkWood,0,.060,.432,2.72,.13,.12);
  for(const x of [-.88,0,.88]){
    box(counters,plaster,x,.575,.488,.85,1.04,.061);
    box(counters,steel,x,.98,.529,.231,.027,.034);
  }
  box(counters,porcelain,0,1.228,.015,2.77,.118,1.04);
  box(counters,paleGrey,-.58,1.30,.047,.94,.027,.615);
  box(counters,metalEdge,-.58,1.320,.050,.80,.018,.480);
  box(counters,steel,-.58,1.329,.062,.72,.024,.426);
  round(counters,steel,-.61,1.416,-.268,.045,.226);
  box(counters,steel,-.61,1.533,-.178,.061,.041,.233);
  box(counters,dark,.59,1.304,.044,.82,.055,.66);
  round(counters,metalEdge,.59,1.339,.044,.267,.038);
  round(counters,slate,.59,1.363,.044,.198,.016);
  box(counters,wood,-.038,1.322,.289,.48,.043,.32);
  for(const [i,material] of spices.entries()){
    const x=.23+i*.218;
    round(counters,material,x,1.414,-.394,.079,.245);
    round(counters,ivory,x,1.539,-.394,.081,.057);
    box(counters,oat,x,1.419,-.319,.083,.055,.010);
  }
  box(counters,ivory,-1.09,1.431,-.185,.61,.301,.46);
  box(counters,dark,-1.126,1.421,.052,.42,.19,.019);
  box(counters,steel,-.865,1.421,.062,.066,.155,.019);

  const cupboards=new THREE.Group();
  cupboards.name='吊柜';
  box(cupboards,wood,0,2.86,0,3.94,1.03,.59);
  for(let i=0;i<5;i++){
    const x=(i-2)*.78;
    box(cupboards,lightWood,x,2.85,.316,.766,.973,.048);
    box(cupboards,darkWood,x,2.52,.347,.226,.033,.036);
    box(cupboards,wood,x,2.84,.349,.756,.026,.012);
  }
  box(cupboards,light,0,2.324,.289,3.57,.048,.072);

  const storage=new THREE.Group();
  storage.name='白色窄柜';
  box(storage,ivory,0,1.23,0,1.11,2.46,.57);
  for(const y of [.34,1.51]){
    box(storage,plaster,0,y,.303,1.067,y<1?.61:1.64,.045);
    box(storage,steel,.372,y+.13,.338,.038,.163,.026);
  }

  const bed=new THREE.Group();
  bed.name='灰床头和床';
  box(bed,wood,0,.317,0,3.10,.60,1.67);
  box(bed,grey,1.46,.782,0,.17,1.48,1.73);
  box(bed,cloth,-.034,.67,0,2.94,.173,1.60);
  box(bed,ivory,.93,.79,-.38,.62,.145,.52);
  box(bed,ivory,.945,.79,.35,.62,.145,.52);
  box(bed,paleGrey,-.542,.77,.017,1.96,.084,1.59);
  for(let i=0;i<6;i++) box(bed,grey,-1.41+i*.33,.817,.02,.018,.013,1.58);
  box(bed,oat,-1.35,.78,0,.283,.098,1.62);
  box(bed,darkWood,-.46,.325,.843,1.10,.29,.047);
  box(bed,metalEdge,-.46,.363,.873,.32,.029,.027);

  const shelf=new THREE.Group();
  shelf.name='木格书架和书桌';
  box(shelf,lightWood,0,1.07,.17,2.89,.105,.83);
  for(const x of [-1.16,1.16]) box(shelf,ivory,x,.533,.094,.48,1.065,.62);
  for(const y of [1.31,1.88,2.47,3.10]) box(shelf,wood,0,y,0,2.81,.068,.28);
  for(const x of [-1.37,1.36]) box(shelf,wood,x,2.200,0,.067,1.82,.26);
  for(const [x,y,h] of [[-.72,1.59,.55],[.55,1.59,.55],[-.36,2.16,.57],[.70,2.77,.58]]){
    box(shelf,wood,x,y,0,.058,h,.27);
  }
  for(const [i,[x,y]] of [[-.94,1.53],[-1.04,1.54],[-1.14,1.52],[.85,2.04],[.97,2.03],[.08,2.64],[.18,2.60]].entries()){
    const color=[slate,pink,moss,lightWood][i%4];
    box(shelf,color,x,y,.053,.075,.27,.19);
  }
  const photo=box(shelf,oat,.26,1.553,.107,.31,.355,.056);
  photo.rotation.z=-.07;
  box(shelf,blue,.26,1.55,.143,.23,.249,.019);
  round(shelf,moss,1.10,2.57,.028,.086,.22);
  round(shelf,porcelain,1.10,2.514,.022,.095,.089);

  function chair(x) {
    const seat=new THREE.Group();
    seat.name=x ? '工学椅' : '小板凳';
    if(!x){
      round(seat,lightWood,0,.504,0,.292,.075);
      for(const [a,b] of [[-.154,-.13],[-.154,.13],[.154,-.13],[.154,.13]]) box(seat,darkWood,a,.250,b,.069,.47,.070);
      box(seat,wood,0,.202,.133,.35,.035,.038);
      return seat;
    }
    round(seat,dark,0,.269,0,.055,.43);
    box(seat,dark,0,.523,.015,.647,.119,.524);
    box(seat,slate,0,.823,-.229,.555,.616,.119);
    box(seat,dark,0,1.174,-.252,.404,.151,.112);
    for(const x of [-.312,.312]){
      box(seat,dark,x,.55,-.044,.046,.205,.048);
      box(seat,dark,x,.665,.018,.081,.052,.28);
    }
    for(let i=0;i<5;i++){
      const a=i*Math.PI*2/5;
      const leg=box(seat,dark,Math.cos(a)*.184,.089,Math.sin(a)*.184,.367,.052,.053);
      leg.rotation.y=-a;
      round(seat,slate,Math.cos(a)*.349,.051,Math.sin(a)*.349,.068,.08);
    }
    return seat;
  }

  const table=new THREE.Group();
  table.name='晚饭桌';
  box(table,wood,0,.964,0,2.27,.13,1.25);
  box(table,lightWood,0,1.017,0,2.25,.048,1.24);
  for(const x of [-.978,.978]) for(const z of [-.485,.485]) box(table,darkWood,x,.490,z,.075,.95,.076);
  box(table,wood,0,.874,.506,1.94,.103,.072);
  const mat=box(table,oat,0,1.046,.125,1.51,.020,.71);
  mat.rotation.y=-.047;
  for(const [x,z,material] of [[-.715,.31,porcelain],[.715,.32,pink]]){
    round(table,material,x,1.106,z,.106,.11,.076);
    round(table,wood,x,1.164,z,.083,.010);
  }
  const deskToys=new THREE.Group();
  deskToys.name='小兔和小熊玩偶';
  for(const [i,x,z] of [[0,-.74,-.36],[1,.86,-.35]]){
    const toy=printCard(tabletopToy(i===0),.349,.043);
    toy.position.set(x,1.041,z);
    toy.rotation.y=i ? -.22 : .21;
    deskToys.add(toy);
  }

  const laptop=new THREE.Group();
  laptop.name='电脑';
  box(laptop,slate,0,1.056,.107,.925,.057,.524);
  box(laptop,dark,0,1.086,.105,.824,.017,.254);
  for(let i=0;i<4;i++) box(laptop,metalEdge,0,1.095,.035+i*.056,.76,.009,.013);
  const lid=new THREE.Group();
  lid.position.set(0,1.079,-.145);
  box(lid,dark,0,.295,0,.938,.584,.061);
  box(lid,blueEdge,0,.297,.038,.843,.490,.016);
  const show=panel(lid,dramaScreen(),0,.297,.049,.833,.487,true);
  laptop.add(lid);

  function cookedPlate(size=.255) {
    const dish=new THREE.Group();
    round(dish,porcelain,0,.042,0,size,.067,size*.71);
    round(dish,oat,0,.080,0,size*.79,.018);
    const meal=new THREE.Group();
    for(let i=0;i<9;i++){
      const a=i*Math.PI*2/9, n=i%3===0?.47:.62;
      const color=[moss,spices[0],spices[2],rose][i%4];
      const square=box(meal,color,Math.cos(a)*size*n,.100+i%2*.025,Math.sin(a)*size*n,.076,.041,.055);
      square.rotation.y=a;
    }
    dish.add(meal);
    return {dish,meal};
  }

  const wok=new THREE.Group();
  round(wok,dark,0,.05,0,.265,.094,.171);
  round(wok,slate,0,.109,0,.235,.029);
  box(wok,metalEdge,-.297,.096,.019,.20,.052,.074);
  box(wok,darkWood,-.435,.097,.020,.227,.061,.085);

  return {floor,back,returns,front,window,laundry,hanging,fridge,washer,counters,cupboards,storage,bed,shelf,
    table,deskToys,laptop,lid,show,chair,cookedPlate,wok};
}
