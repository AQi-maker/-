import { canvas, randomFrom } from './art.mjs';

function fingerprint(ctx,x,y,size,angle) {
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(angle);
  ctx.scale(size,size);
  ctx.lineWidth = .9;
  for (let ridge = 0; ridge < 15; ridge++) {
    ctx.strokeStyle = ridge % 3 ? '#52486113' : '#6e567615';
    ctx.beginPath();
    const radius = 7 + 2.45*ridge;
    const start = .58 + Math.sin(ridge*2.6)*.28;
    ctx.ellipse(Math.sin(ridge*.68)*1.3,-ridge*.32,radius,radius*1.44,.13,start,6.05 + Math.sin(ridge)*.2);
    ctx.stroke();
  }
  ctx.restore();
}

export function stationeryPrint(span) {
  return canvas(1536,1536,(ctx,w,h) => {
    const rng = randomFrom(913);
    ctx.fillStyle = '#b8bacb';
    ctx.fillRect(0,0,w,h);
    for (let i = 0; i < 125; i++) {
      const x = rng()*w, y = rng()*h, radius = 44+rng()*245;
      const ink = ['#4a4e7829','#e2dcf13a','#845b7a22','#98a1c246'][i%4];
      for (const dx of [-w,0,w]) for (const dy of [-h,0,h]) {
        const cx = x+dx, cy = y+dy;
        if (cx+radius<0 || cy+radius<0 || cx-radius>w || cy-radius>h) continue;
        const stain = ctx.createRadialGradient(cx,cy,2,cx,cy,radius);
        stain.addColorStop(0,ink);
        stain.addColorStop(1,'#877e9900');
        ctx.fillStyle = stain;
        ctx.fillRect(cx-radius,cy-radius,radius*2,radius*2);
      }
    }
    const fibres = ['#f3e8ee33','#56516b28','#a890ae49','#ecedf065'];
    ctx.lineWidth = .84;
    for (let i=0;i<42000;i++) {
      const x = rng()*w, y = rng()*h;
      ctx.strokeStyle = fibres[i%4];
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.lineTo(x+rng()*4.7-2,y+rng()*2.8-1);
      ctx.stroke();
    }
    const pixel = world => (.5+world/span)*w;
    for (const [x,z,size,angle] of [[-12.7,-5.8,1.14,-.46],[11.55,-7.8,.94,.37],[-13.9,5.85,.96,.98],[10.7,-8.9,1.15,-.62],[-5.5,-13,.91,.1],[7.4,13.1,1.12,.41]]) {
      fingerprint(ctx,pixel(x),pixel(z),size*.76,angle);
    }
  });
}

export const prologueLabel = { x:-21.35,z:2.65,width:26.5,depth:25.5 };

export function prologuePrint() {
  return canvas(1840,1770,(ctx,w,h) => {
    const px = x => ((x-prologueLabel.x)/prologueLabel.width+.5)*w;
    const py = z => ((z-prologueLabel.z)/prologueLabel.depth+.5)*h;
    ctx.save();
    ctx.translate(px(-22.3),h/2);
    ctx.scale(w*24.6/prologueLabel.width,h);
    const wash = ctx.createRadialGradient(0,0,0,0,0,.487);
    wash.addColorStop(0,'#f8ecd8d1');
    wash.addColorStop(.51,'#f1e4d09a');
    wash.addColorStop(1,'#f1e4d000');
    ctx.fillStyle = wash;
    ctx.fillRect(-.5,-.5,1,1);
    ctx.restore();

    ctx.font = 'italic 66px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#482f2b';
    ctx.fillText('Two Years, Unfolded',px(-23.2),py(2.4),px(-15.65)-px(-22.2));

    ctx.beginPath();
    ctx.moveTo(px(-17.1),py(2.65));
    ctx.bezierCurveTo(px(-15.4),py(3.35),px(-13.9),py(1.76),px(-12.1),py(1.52));
    ctx.strokeStyle = '#ac4848';
    ctx.lineCap = 'round';
    ctx.lineWidth = 6.4;
    ctx.setLineDash([22,15]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(px(-12.53),py(1.2));
    ctx.lineTo(px(-11.83),py(1.48));
    ctx.lineTo(px(-12.45),py(1.84));
    ctx.stroke();
  });
}

export function marginCard(kind) {
  return canvas(150,196,ctx => {
    ctx.strokeStyle = '#6c6475';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(77,196);
    ctx.quadraticCurveTo(73,138,82,85);
    ctx.stroke();
    const cut = new Path2D();
    const inks = {
      cloud: ['#e7e9ed','#a1aac1'],
      heart: ['#b96d86','#80495f'],
      star: ['#dabc69','#987844']
    };
    if (kind === 'cloud') {
      cut.moveTo(18,91);
      cut.bezierCurveTo(11,75,33,64,52,72);
      cut.bezierCurveTo(57,49,89,47,103,69);
      cut.bezierCurveTo(129,63,141,83,126,96);
      cut.bezierCurveTo(94,111,36,105,18,91);
    } else if (kind === 'heart') {
      cut.moveTo(78,110);
      cut.bezierCurveTo(62,92,32,79,38,60);
      cut.bezierCurveTo(43,44,67,44,78,62);
      cut.bezierCurveTo(96,42,120,47,121,66);
      cut.bezierCurveTo(124,83,92,99,78,110);
    } else {
      for (let i=0;i<10;i++) {
        const angle = -Math.PI*.54+i*Math.PI/5;
        const radius = i%2 ? 17 : 37;
        const x = 78+Math.cos(angle)*radius, y = 73+Math.sin(angle)*radius;
        if (i) cut.lineTo(x,y);
        else cut.moveTo(x,y);
      }
    }
    cut.closePath();
    ctx.fillStyle = inks[kind][0];
    ctx.strokeStyle = inks[kind][1];
    ctx.lineWidth = 2.4;
    ctx.fill(cut);
    ctx.stroke(cut);
    ctx.save();
    ctx.clip(cut);
    const rng = randomFrom(89);
    ctx.fillStyle = '#66547820';
    for(let i=0;i<1440;i++) ctx.fillRect(rng()*150,rng()*125,1+rng()*2,1);
    ctx.restore();
  });
}

export function routeArrow(length, depth) {
  const pixelsPerUnit = 70;
  return canvas(Math.ceil(length*pixelsPerUnit),Math.ceil(depth*pixelsPerUnit),(ctx,w,h) => {
    ctx.scale(w/length,h/depth);
    const end=length-.22, tipY=depth*.50;
    ctx.beginPath();
    ctx.moveTo(.24,depth*.62);
    ctx.bezierCurveTo(length*.33,depth*.91,length*.65,depth*.19,end,tipY);
    ctx.lineCap='round';
    ctx.lineJoin='round';
    ctx.setLineDash([.43,.30]);
    ctx.lineWidth=.097;
    ctx.strokeStyle='#a14545';
    ctx.stroke();
    ctx.lineWidth=.020;
    ctx.strokeStyle='#e7a891';
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(end-.65,tipY-.33);
    ctx.lineTo(end,tipY);
    ctx.lineTo(end-.70,tipY+.20);
    ctx.lineWidth=.112;
    ctx.strokeStyle='#a14545';
    ctx.stroke();
  });
}

export function marginLayout(centers,radii,reserved) {
  const pieces = [
    ['star',-28.7,-.90,.88,.28], ['cloud',-26.6,6.40,.77,.12],
    ['heart',-18.15,-.25,.90,-.18], ['star',-19.3,6.10,.72,.22],
    ['cloud',-11.62,-3.25,1.05,.20], ['heart',-11.29,5.45,.88,.36]
  ];
  const rng=randomFrom(889);
  const icons=['cloud','heart','star'];
  const add=(x,z,scale=1)=>{
    const overlapsDisk=centers.some((center,index)=>Math.hypot(x-center,z)<radii[index]+.42);
    const overTitle=x>-29.1 && x<-11.15 && z>-.40 && z<4.04;
    const nearArrow=z>-.65 && z<4.44 && centers.slice(1).some((right,i)=>
      x>centers[i]+radii[i]-.1 && x<right-radii[i+1]+.1);
    if(overlapsDisk||overTitle||nearArrow||reserved(x,z)||pieces.some(([,px,pz])=>Math.hypot(px-x,pz-z)<2.25)) return;
    const kind=icons[pieces.length%icons.length];
    pieces.push([kind,x,z,scale*(.73+rng()*.54),.42*(rng()-.48)]);
  };
  for (const [i,center] of centers.entries()) {
    for(let n=0;n<15;n++){
      const a=(n+rng()*.44+i*.47)*2*Math.PI/15;
      const r=radii[i]+1.40+rng()*2.28;
      add(center+Math.cos(a)*r,Math.sin(a)*r,1.08);
    }
  }
  const last=centers.at(-1);
  for (const [row,z] of [-23.6,-16.9,-9.4,-3.2,6.6,13.4,19.7,26.1].entries()) {
    for(let x=-36+row%2*3;x<=last+36;x+=7.1){
      add(x+(rng()-.5)*3.6,z+(rng()-.5)*2.8,1.15);
    }
  }
  for(const [row,z] of [-34.2,-47.9,-66.4,-89.7,-118.0].entries()){
    const width=39+row*5;
    const step=10.2+row*3.3;
    for(let x=-width+row%2*4;x<last+width;x+=step){
      add(x+(rng()-.5)*6.5,z+(rng()-.5)*(6+row*2),1.34+row*.10);
    }
  }
  return pieces;
}

export function goldenFoliage(tree) {
  return canvas(tree.width,tree.height,(ctx,width,height) => {
    ctx.drawImage(tree,0,0);
    const image = ctx.getImageData(0,0,width,height);
    const {data} = image;
    for(let y=0;y<height*.78;y++) {
      for(let x=0;x<width;x++) {
        const pos = (y*width+x)*4;
        const r=data[pos],g=data[pos+1],b=data[pos+2];
        if (data[pos+3]<20 || g<.69*r || g<b*1.18 || r<b+19) continue;
        const shade = .26*r+.66*g+.08*b;
        data[pos] = .18*r+.82*(.64*shade+105);
        data[pos+1] = .18*g+.82*(.66*shade+70);
        data[pos+2] = .18*b+.82*(.36*shade+19);
      }
    }
    ctx.putImageData(image,0,0);
  });
}
