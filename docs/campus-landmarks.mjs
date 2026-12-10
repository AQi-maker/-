import * as THREE from './vendor/three/three.module.js';
import { canvas, randomFrom } from './art.mjs';
import { makeCard, paperMaterial, prismFold } from './papercraft/lib/paperkit-3d.js';

export function strip(parent,x,y,z,w,h,d,material) {
  const item=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
  item.position.set(x,y,z);
  item.castShadow=item.receiveShadow=true;
  parent.add(item);
  return item;
}

export function siyuanArch() {
  return canvas(800,325,ctx => {
    const arch = offset => {
      ctx.moveTo(20,282+offset);
      ctx.bezierCurveTo(117,224+offset,204,25+offset,328,37+offset);
      ctx.bezierCurveTo(355,41+offset,370,88+offset,400,91+offset);
      ctx.bezierCurveTo(430,88+offset,445,41+offset,472,37+offset);
      ctx.bezierCurveTo(596,25+offset,683,224+offset,780,282+offset);
    };
    ctx.lineCap='round';
    ctx.fillStyle='#b8a28a';
    ctx.fillRect(379,254,42,67);
    ctx.strokeStyle='#a15c55';
    ctx.lineWidth=4.7;
    for(let x=349;x<=453;x+=13){
      ctx.beginPath();
      ctx.moveTo(x,Math.max(48,94-Math.abs(x-400)*.87));
      ctx.lineTo(400+(x-400)*.12,263);
      ctx.stroke();
    }
    for(const [offset,color,width] of [[6,'#a59085',27],[0,'#e5dfcf',23],[-5,'#f8eddf',4]]){
      ctx.beginPath();
      arch(offset);
      ctx.strokeStyle=color;
      ctx.lineWidth=width;
      ctx.stroke();
    }
    ctx.fillStyle='#f1e6d0';
    ctx.beginPath();
    ctx.arc(400,90,32,0,2*Math.PI);
    ctx.fill();
    ctx.fillStyle='#a64d4b';
    ctx.beginPath();
    ctx.arc(400,90,27,0,2*Math.PI);
    ctx.fill();
    ctx.fillStyle='#fff0d2';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.font='bold 20px "Microsoft YaHei",sans-serif';
    ctx.fillText('交大',400,91);
    for(const x of [21,779]){
      ctx.fillStyle='#a89382';
      ctx.fillRect(x-13,277,26,34);
      ctx.fillStyle='#d9cab5';
      ctx.fillRect(x-14,277,28,6);
    }
  });
}

function brickwork(P,tone,seed) {
  P.fill(tone);
  const rng=randomFrom(seed);
  P.draw(ctx=>{
    const {x0,y0,w,h}=P.box;
    const course=.115, size=.238;
    for(let row=0;row*course<h;row++){
      const y=y0+row*course;
      ctx.fillStyle='#62434236';
      ctx.fillRect(x0,y,w,.012);
      for(let x=x0-(row%2)*size*.50;x<x0+w;x+=size){
        const n=rng();
        ctx.fillStyle=n>.66?'#edb79936':n<.27?'#62342b34':'#dc9a751c';
        ctx.fillRect(x+.020,y+.016,size-.025,course-.027);
        ctx.fillStyle='#6b41444c';
        ctx.fillRect(x,y,.010,course);
      }
    }
  });
}

function glazing(ctx,x,y,w,h,n,seed,warm) {
  const rng=randomFrom(seed);
  const step=w/n;
  ctx.fillStyle='#553b3c';
  ctx.fillRect(x-.031,y-.028,w+.062,h+.061);
  for(let i=0;i<n;i++){
    const pane=x+i*step+.014;
    const ink=rng();
    ctx.fillStyle=warm && ink>.66?'#c39a70':ink>.50?'#839a99':ink>.22?'#678384':'#4a6371';
    ctx.fillRect(pane,y,step-.025,h);
    ctx.fillStyle=warm && ink>.66?'#e0bc89':'#acc3b6';
    ctx.fillRect(pane,y+h*.73,step-.025,h*.22);
    ctx.fillStyle='#4c595b';
    ctx.fillRect(pane,y+h*.60,step-.025,.022);
  }
}

function printPlate(ctx,x,y,w,h,name,ink='#68483e',type='#eee0bf') {
  ctx.fillStyle=ink;
  ctx.fillRect(x,y,w,h);
  ctx.strokeStyle='#7c5e4c';
  ctx.lineWidth=.018;
  ctx.strokeRect(x,y,w,h);
  ctx.save();
  ctx.translate(x+w/2,y+h/2);
  ctx.scale(1,-1);
  ctx.fillStyle=type;
  ctx.font='bold '+h*.59+'px "Microsoft YaHei",sans-serif';
  ctx.textBaseline='middle';
  ctx.textAlign='center';
  ctx.fillText(name,0,0,w-.06);
  ctx.restore();
}

function terrace(P) {
  P.fill('#746e6c');
  P.draw(ctx => {
    const {x0,y0,w,h}=P.box;
    ctx.fillStyle='#a49a89';
    ctx.fillRect(x0,y0,w,h*.30);
    for(let y=y0+.10;y<y0+h;y+=.19){
      ctx.fillStyle='#494d537b';
      ctx.fillRect(x0,y,w,.013);
    }
    ctx.fillStyle='#c8ad92';
    ctx.fillRect(x0,y0,w,.040);
  });
}

function libraryFace(tier,front) {
  const tones=['#a86357','#af6c5e','#ab6d60'];
  return P=>{
    brickwork(P,tones[tier],51+tier*33);
    const {x0,y0,w,h}=P.box;
    P.draw(ctx=>{
      const inset=w*.075;
      const windowY=y0+h*(tier===0?.64:.30);
      glazing(ctx,x0+inset,windowY,w-2*inset,h*(tier===0?.21:.43),
        Math.max(2,Math.floor(w/.29)),42+tier*8,tier!==1);
      if(tier===0 && front){
        glazing(ctx,x0+w*.41,y0,w*.33,h*.50,Math.max(4,Math.floor(w*1.5)),381,true);
        ctx.fillStyle='#bf816a';
        for(const x of [.42,.57,.73]) ctx.fillRect(x0+w*x,y0,w*.017,h*.56);
        ctx.fillStyle='#794643';
        ctx.fillRect(x0+w*.37,y0+h*.54,w*.40,.064);
        printPlate(ctx,x0+w*.768,y0+h*.54,w*.204,.166,'包玉刚图书馆','#985e54','#f9d1a0');
      }
      ctx.fillStyle='#794c46';
      ctx.fillRect(x0,y0+h*.88,w,.044);
      ctx.fillStyle='#ce8b76';
      ctx.fillRect(x0,y0+h-.034,w,.034);
    });
  };
}

function roundedFootprint(w,d) {
  return [[-w*.40,0],[w*.40,0],[w*.50,-d*.20],[w*.50,-d*.78],
    [w*.39,-d],[-w*.39,-d],[-w*.50,-d*.78],[-w*.50,-d*.20]];
}

export function baoLibrary(paper) {
  const node=new THREE.Group();
  node.name='包玉刚图书馆';
  const steps=[
    [5.76,2.53,1.12,0,.23],
    [5.28,2.04,.81,1.12,-.19],
    [4.58,1.42,.77,1.93,-.59]
  ];
  const tiers=steps.map(([w,d,h,y,z],i)=>{
    const walls=Array.from({length:8},(_,n)=>libraryFace(i,n===0));
    const tier=prismFold(roundedFootprint(w,d),{
      h,paper,seed:741+23*i,thickness:.047,edgeWidth:.036,paints:{wall:walls,roof:terrace},
      print:{pxPerUnit:38,effects:.52}
    });
    tier.position.set(i*.18,y,z);
    node.add(tier);
    return tier;
  });
  const brick=paperMaterial({color:'#9d5c54'}), roof=paperMaterial({color:'#b77a73'});
  const stair=paperMaterial({color:'#cbb9a0'});
  for(const [x,z,w] of [[1.11,-1.37,.85],[-1.27,-1.54,.69]]){
    strip(node,x,2.82,z,w,.25,.55,brick);
    strip(node,x,2.958,z,w+.071,.057,.64,roof);
  }
  for(let i=0;i<3;i++){
    strip(node,.57,.041+i*.052,.76-i*.13,2.35-i*.15,.075,.46,stair);
  }
  node.userData.follow = p => tiers.forEach(tier=>tier.userData.follow(.40+.60*p));
  return node;
}

function classroomFace(name,front) {
  return P=>{
    const middle=name==='中院';
    brickwork(P,middle?'#ad8578':'#c87f58',middle?11:17);
    const {x0,y0,w,h}=P.box;
    P.draw(ctx=>{
      const rows=middle?3:4;
      for(let row=0;row<rows;row++){
        const y=y0+h*(.34+row*.54/rows);
        const bands=front?4:Math.max(2,Math.floor(w/.8));
        const span=(w-.25)/bands;
        ctx.fillStyle=middle?'#d2b5a3':'#deab80';
        ctx.fillRect(x0,y-.024,w,.032);
        if(front){
          ctx.fillStyle=middle?'#645d5b':'#5b4b48';
          ctx.fillRect(x0+.145,y+.004,w-.29,h*.126);
        }
        for(let k=0;k<bands;k++){
          const x=x0+.16+span*k;
          glazing(ctx,x,y+.034,span*(front ? .56 : .79),h*.091,3,112+row*23+k,false);
          if(front){
            ctx.fillStyle=middle?'#bc9a8b':'#d99b6d';
            ctx.fillRect(x+span*.69,y+.008,span*.103,h*.120);
          }
          if(!middle||!front) continue;
          ctx.fillStyle='#6b783f';
          ctx.fillRect(x-.012,y+.008,span*.81,.032);
          for(let i=0;i<4;i++){
            const stem=x+span*(.05+i*.18);
            ctx.strokeStyle=i%2?'#8e9050':'#6b7b49';
            ctx.lineWidth=.020;
            ctx.beginPath();
            ctx.moveTo(stem,y+.027);
            ctx.quadraticCurveTo(stem-.027,y-.03,stem+.042,y-.072-i%3*.011);
            ctx.stroke();
          }
        }
      }
      ctx.fillStyle='#d0a182';
      ctx.fillRect(x0,y0+h-.054,w,.055);
      if(front) printPlate(ctx,x0+w*.40,y0+h*.237,w*.20,h*.084,name,'#e3c6a0','#50473f');
    });
  };
}

export function teachingBlock(paper,{name,w,d,h}) {
  const node=new THREE.Group();
  node.name=name+'教学楼';
  const entry=[[w*.308,.027],[w*.694,.027],[w*.694,h*.225],[w*.308,h*.225]];
  const outline=[[-w/2,0],[w/2,0],[w/2,-d],[-w/2,-d]];
  const face=classroomFace(name,true), side=classroomFace(name,false);
  const building=prismFold(outline,{
    h,paper,seed:name==='中院'?264:281,thickness:.052,edgeWidth:.035,
    holes:{0:[entry],2:[entry]},paints:{wall:[face,side,face,side],roof:terrace},
    print:{pxPerUnit:44,effects:.57}
  });
  node.add(building);
  const stone=paperMaterial({color:name==='中院'?'#ae8e80':'#d19063'});
  const canopy=paperMaterial({color:'#cd9b7f'});
  const width=w*.38;
  strip(node,0,h*.23,.08,width+.16,.084,.38,canopy);
  for(const z of [.10,-d+.12]){
    for(const x of [-.42,-.14,.14,.42]){
      strip(node,x*width,h*.108,z,.076,h*.217,.076,stone);
    }
  }
  if(name==='下院'){
    const grille=paperMaterial({color:'#e7d6bc'});
    for(let row=1;row<=5;row++) strip(node,w*.358,row*h*.042,.013,w*.238,.023,.057,grille);
    for(let column=0;column<=6;column++){
      strip(node,w*(.242+column*.039),h*.107,.015,.031,h*.221,.058,grille);
    }
  }
  node.userData.follow=p=>building.userData.follow(.33+.67*p);
  return node;
}

export function lakeSails(paper) {
  const node=new THREE.Group();
  node.name='思源湖水面纸帆';
  for (const [i,[x,z,w,h]] of [[-.43,.05,.34,.32],[.03,-.12,.44,.47],[.49,-.29,.49,.64]].entries()){
    const sail=makeCard([[-w/2,0],[w/2,0],[-w*.043,h*.94],[-w*.16,h]],{
      paper,seed:105+i,thickness:.050,edgeWidth:.028,pxPerUnit:65,
      paint:P=>{
        P.fill('#e1d8c7');
        P.draw(ctx=>{
          ctx.fillStyle='#a5a7a5';
          for(let r=1;r<=3;r++) ctx.fillRect(-w/2,r*h*.20-.010,w,.024);
        });
      }
    });
    sail.position.set(x,.006,z);
    sail.rotation.y=.18+i*.115;
    node.add(sail);
  }
  return node;
}

function tilePrint(P,shade) {
  P.fill(shade);
  const {x0,y0,w,h}=P.box;
  P.draw(ctx=>{
    ctx.fillStyle='#deb089';
    ctx.fillRect(x0,y0,w,.045);
    for(let row=1;row<10;row++){
      const y=y0+row*h/10;
      ctx.fillStyle='#efd19c7b';
      ctx.fillRect(x0,y,w,.024);
      ctx.fillStyle='#703c46a0';
      ctx.fillRect(x0,y-.023,w,.019);
      for(let i=1;i<17;i++) ctx.fillRect(x0+i*w/17,y,.014,h*.102);
    }
  });
}

function eaveTier(node,paper,w,d,height,rise,seed) {
  for(let side=0;side<4;side++){
    const width=side%2?d:w, depth=side%2?w:d;
    const angle=Math.atan2(depth*.50,rise);
    const length=Math.hypot(depth*.50,rise);
    const outline=[[-width*.50,.143],[-width*.39,.005],[-width*.24,.023],[width*.24,.023],
      [width*.39,.005],[width*.50,.143],[width*.21,length*.66],[0,length],[-width*.21,length*.66]];
    const panel=makeCard(outline,{
      paper,seed:seed+side,thickness:.048,edgeWidth:.035,pxPerUnit:64,back:'mirror',
      paint:P=>tilePrint(P,side%2?'#a86451':'#ba7053')
    });
    const pivot=new THREE.Group();
    pivot.rotation.y=side*Math.PI/2;
    panel.position.set(0,height,depth/2);
    panel.rotation.x=-angle;
    pivot.add(panel);
    node.add(pivot);
  }
}

export function yanyunPavilion(paper,printCard) {
  const node=new THREE.Group();
  node.name='燕云亭';
  const foundation=paperMaterial({color:'#8e9274'});
  const slate=paperMaterial({color:'#baa998'});
  const plaster=paperMaterial({color:'#d8cbb3'});
  const timber=paperMaterial({color:'#9a7660'});
  strip(node,0,.067,0,2.26,.13,1.87,foundation);
  strip(node,0,.159,0,1.88,.075,1.50,slate);
  for(const x of [-.70,.70]){
    for(const z of [-.55,.55]) strip(node,x,.81,z,.127,1.23,.126,plaster);
  }
  for(const z of [-.548,.548]){
    strip(node,0,1.32,z,1.50,.086,.09,timber);
    strip(node,0,.55,z,1.48,.076,.082,timber);
    for(const x of [-.52,-.26,0,.26,.52]) strip(node,x,.40,z,.052,.284,.052,timber);
  }
  strip(node,0,1.43,0,1.65,.115,1.34,plaster);
  strip(node,0,1.77,0,1.05,.47,.85,plaster);
  eaveTier(node,paper,2.18,1.85,1.47,.52,117);
  eaveTier(node,paper,1.72,1.45,2.01,.50,177);
  const sign=canvas(285,97,ctx=>{
    ctx.fillStyle='#63453e';
    ctx.fillRect(1,1,283,95);
    ctx.strokeStyle='#c18a64';
    ctx.lineWidth=4;
    ctx.strokeRect(7,7,271,83);
    ctx.fillStyle='#efc784';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.font='bold 55px "Microsoft YaHei",sans-serif';
    ctx.fillText('燕云亭',142,48);
  });
  for(const side of [-1,1]){
    const plaque=printCard(sign,.21,.047);
    plaque.position.set(0,1.81,side*.444);
    if(side<0) plaque.rotation.y=Math.PI;
    node.add(plaque);
  }
  return node;
}
