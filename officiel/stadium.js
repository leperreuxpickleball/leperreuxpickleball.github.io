// Stade du Perreux, Tournoi de la Marne.
import {tr,langue} from './langue.js';
import * as T from './three.js';
import {cbin,geo,tex} from './player.js';
import {decor,SKY} from './villes.js';
import {FLUO,solFluo,nuit} from './glow.js';
import {salle} from './salle.js';
export const HW=3.048,HL=6.706,KZ=2.134,netH=x=>.864+.05*Math.min(1,(x/HW)**2);
const L=(c,o)=>new T.MeshLambertMaterial({color:c,...o});
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const box=(w,h,d,m,x,y,z,p)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);p.add(b);return b};
export async function stadium(scene,th,ledArt){
  seed=7;const home=th.id===9,glow=!!th.glow,ferme=!!th.salle,sky=SKY[th.id],C={navy:th.out,court:th.court,red:th.kit,deep:th.led,seat:th.seat};
  const nom=th.id===14&&langue()==='en'?'14en':th.id; // panneaux « London » en anglais
  const g=new T.Group();scene.add(g);const [led,cb,ct]=await Promise.all([ferme?null:tex(`d/led${nom}.jpg`,true,true),cbin('d/crowd.json'),tex('d/crowd.webp',true,true)]);
  scene.background=new T.Color(sky.h);scene.fog=new T.Fog(sky.h,sky.fog||48,sky.far||140);
  {const c=document.createElement('canvas');c.width=sky.night?1024:4;c.height=512;const x=c.getContext('2d'),q=x.createLinearGradient(0,0,0,512);q.addColorStop(0,sky.t);q.addColorStop(.4,sky.m);q.addColorStop(.5,sky.h);q.addColorStop(1,sky.h);x.fillStyle=q;x.fillRect(0,0,c.width,512);
   if(sky.night)for(let i=0;i<260;i++){x.fillStyle=`rgba(255,255,255,${.2+Math.random()*.6})`;x.fillRect(Math.random()*1024,Math.random()*215,1.5,1.5)}
   const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Mesh(new T.SphereGeometry(190,24,16),new T.MeshBasicMaterial({map:t,side:T.BackSide,fog:false}));g.add(s)}
  g.add(new T.HemisphereLight(sky.hs,sky.hg,sky.hi));
  const sun=new T.DirectionalLight(sky.sc,sky.si);sun.position.set(...sky.sp);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);const sc=sun.shadow.camera;sc.left=-8;sc.right=8;sc.top=10;sc.bottom=-10;sc.near=3;sc.far=40;sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;g.add(sun);
  // terrain peint : 14 x 22 m
  const W=14,H=22,S=93,c=document.createElement('canvas');c.width=W*S;c.height=H*S;const x=c.getContext('2d'),X=v=>(v+W/2)*S,Z=v=>(v+H/2)*S;
  x.fillStyle=C.navy;x.fillRect(0,0,c.width,c.height);x.fillStyle=C.court;x.fillRect(X(-HW),Z(-HL),2*HW*S,2*HL*S);x.fillStyle=C.red;x.fillRect(X(-HW),Z(-KZ),2*HW*S,2*KZ*S);
  {x.fillStyle='#fff';x.textAlign='center';for(const s of[1,-1]){x.globalAlpha=.92;x.font=`${.6*S}px Titre,sans-serif`;x.fillText('PICKLEBALL',X(0),Z(s*1.08)-2);x.font=`${.52*S}px Titre,sans-serif`;x.fillText('WORLD TOUR',X(0),Z(s*1.08)+.5*S)}x.globalAlpha=1}
  x.fillStyle='#fff';const ln=(a,b,w,h)=>x.fillRect(X(a),Z(b),w*S,h*S),lw=.055;
  ln(-HW,-HL,2*HW,lw);ln(-HW,HL-lw,2*HW,lw);ln(-HW,-HL,lw,2*HL);ln(HW-lw,-HL,lw,2*HL);ln(-HW,-KZ-lw,2*HW,lw);ln(-HW,KZ,2*HW,lw);ln(-lw/2,-HL,lw,HL-KZ);ln(-lw/2,KZ,lw,HL-KZ);
  x.font=`${.95*S}px Titre,sans-serif`;x.textAlign='center';x.fillStyle='rgba(255,255,255,.92)';x.fillText(home?'LA MARNE':tr(th.n).toUpperCase(),X(0),Z(-7.25));x.fillText(tr(th.n).toUpperCase(),X(0),Z(8.35));
  // grain de la résine
  for(let i=0;i<26000;i++){x.fillStyle=i%2?'rgba(255,255,255,.035)':'rgba(0,0,20,.05)';x.fillRect(Math.random()*c.width,Math.random()*c.height,3,3)}
  const ctx=new T.CanvasTexture(c);ctx.colorSpace=T.SRGBColorSpace;ctx.anisotropy=8;
  const court=new T.Mesh(new T.PlaneGeometry(W,H),new T.MeshStandardMaterial({map:ctx,roughness:.9,...(glow?{emissive:'#ffffff',emissiveIntensity:1,emissiveMap:solFluo(W,H,HW,HL,KZ,tr(th.n).toUpperCase())}:{})}));court.rotation.x=-Math.PI/2;court.receiveShadow=true;g.add(court);
  const fl=new T.Mesh(new T.PlaneGeometry(ferme?17.2:60,ferme?46:70),new T.MeshStandardMaterial({color:C.navy,roughness:.9}));fl.rotation.x=-Math.PI/2;fl.position.y=-.02;g.add(fl);
  // filet ; poteau = celui qui passerait devant la caméra des ralentis
  const poteau=[];
  {const n=document.createElement('canvas');n.width=n.height=64;const q=n.getContext('2d');q.strokeStyle=glow?'rgba(120,96,230,.75)':'rgba(10,14,30,.95)';q.lineWidth=7;q.strokeRect(0,0,64,64);const t=new T.CanvasTexture(n);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(150,20);t.anisotropy=8;
   const N=new T.Mesh(new T.PlaneGeometry(6.7,.86,12,1),new T.MeshBasicMaterial({map:t,transparent:true,side:T.DoubleSide,depthWrite:false}));const p=N.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)>0?netH(p.getX(i))-.43-.02:-.43);N.position.y=.43;g.add(N);
   const w=new T.Mesh(new T.BoxGeometry(6.7,glow?.075:.055,.03,12,1,1),glow?new T.MeshBasicMaterial({color:FLUO.vert}):L('#ffffff'));const a=w.geometry.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,a.getY(i)+netH(a.getX(i))-.0275);g.add(w);w.castShadow=true;
   box(.05,.84,.02,L('#ffffff'),0,.42,0,g);for(const s of[-1,1]){const b=box(.22,1.02,.3,L('#10182e'),s*3.5,.51,0,g);b.castShadow=true;const e=L('#eef3fa');e.userData.keep=true;const q=box(.15,.2,.01,e,s*3.5,.72,.156,g);if(s>0)poteau.push(b,q)}}
  // panneaux LED
  const leds=[],lm=(rep,sp)=>{const t=sp&&ledArt?new T.CanvasTexture(ledArt):led.clone();t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.repeat.set(rep,1);t.needsUpdate=true;leds.push(t);return new T.MeshBasicMaterial({map:t})};
  const wall=(w,x0,z0,r,sp)=>{const m=new T.Mesh(new T.PlaneGeometry(w,.78),lm(w/6.3,sp));m.position.set(x0,.5,z0);m.rotation.y=r;g.add(m);const b=box(w,.95,.2,L(C.deep),x0,.47,z0,g);b.rotation.y=r;b.position.x-=Math.sin(r)*.12;b.position.z-=Math.cos(r)*.12;const top=box(w,.05,.26,L('#ffffff'),b.position.x,.97,b.position.z,g);top.rotation.y=r};
  if(!ferme){wall(14.6,0,-10.6,0);wall(23,-7.3,.9,Math.PI/2,1);wall(23,7.3,.9,-Math.PI/2)}
  // gradins et public
  const seats=[],conc=L('#c9ced8'),seatM=L(C.seat);
  const stand=(n,w,ox,oz,r,y0)=>{if(ferme)return;const q=new T.Group();q.position.set(ox,0,oz);q.rotation.y=r;g.add(q);const gaps=w>12?[-w/6,w/6]:[0];
    for(let i=0;i<n;i++){const y=y0+i*.46,z=-i*.82;box(w,y+.02,.84,conc,0,(y+.02)/2-.22,z,q);const b=box(w-.3,.34,.1,seatM,0,y+.02,z-.34,q);
      for(let s=-w/2+.4;s<w/2-.3;s+=.56){if(gaps.some(a=>Math.abs(a-s)<.5))continue;if(rnd()<.86){const o=new T.Object3D();o.position.set(s+(rnd()-.5)*.1,y+.2,z-.05);q.updateMatrixWorld();o.rotation.y=(rnd()-.5)*.5;q.add(o);o.updateMatrixWorld();seats.push(o.matrixWorld.clone());q.remove(o)}}}
    for(const a of gaps)for(let i=0;i<n;i++)box(.9,.06,.84,L('#eef1f6'),a,y0+i*.46-.16,-i*.82,q);
    // garde-corps
    box(w,.04,.04,L('#eef3fa'),0,y0+.95,.55,q);for(let s=-w/2;s<=w/2;s+=1.6)box(.04,.9,.04,L('#eef3fa'),s,y0+.5,.55,q)};
  stand(9,15,0,-12.6,0,.95);stand(9,19,-9.4,-.5,Math.PI/2,.95);stand(9,19,9.4,-.5,-Math.PI/2,.95);
  // spectateurs instanciés
  const cm=new T.MeshLambertMaterial({map:ct}),U={uT:{value:0},uC:{value:0}};
  cm.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='uniform float uT,uC;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    float ph=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9,78.2)))*437.5);float j=abs(sin(uT*(6.+ph*4.)+ph*6.28));
    transformed.y+=uC*j*.16*step(ph,.85)+.008*sin(uT*1.6+ph*9.);transformed.x+=.02*sin(uT*.9+ph*20.)*max(position.y,0.);`)};
  const foule=(seats,vis=true)=>{const by={},l0=[];seats.forEach(m=>{const k=Math.floor(rnd()*16),st=rnd()<.06?1:0;(by[`w${k}p${st}`]??=[]).push(m)});
  const tints=glow?['#ffffff','#d6ff6a','#ff9ae0','#8ff6ff','#ffb27a','#ffffff']:['#ffffff','#ffd9d9','#d9e6ff','#fff3cf','#e9e2ff','#dff5e6'],dy=new T.Matrix4();
  for(const m of cb.meta.parts){const l=by[m.name];if(!l)continue;const I=new T.InstancedMesh(geo(cb,m,false),cm,l.length),st=m.name.endsWith('p1');l.forEach((a,i)=>{dy.makeTranslation(0,st?-.18:.24,st?.1:0);I.setMatrixAt(i,a.clone().multiply(dy));I.setColorAt(i,col.set(tints[Math.floor(rnd()*6)]))});I.frustumCulled=false;I.visible=vis;g.add(I);l0.push(I)}return l0};const col=new T.Color();foule(seats);
  // bouts de tribune côté caméra : invisibles en jeu, public affiché seulement pendant les ralentis
  const s1=seed,n0=seats.length;stand(9,9,-9.4,13.5,Math.PI/2,.95);stand(9,9,9.4,13.5,-Math.PI/2,.95);const fin=foule(seats.slice(n0),false);seed=s1;
  // bâtiments d'angle
  const dark=L('#20242f'),wood=L('#b98a56'),glass=L('#3a4b66'),whiteM=L('#eceff4');
  if(!ferme)for(const s of[-1,1]){const x0=s*10.4;box(5,5.2,4.5,dark,x0,2.6,-13.6,g);box(5.3,.3,4.9,whiteM,x0,5.3,-13.5,g);box(4.4,1.3,.1,glass,x0,4,-11.3,g);for(let i=0;i<4;i++)box(.06,1.3,.14,whiteM,x0-1.65+i*1.1,4,-11.28,g);box(1.1,2.6,.12,wood,x0-s*1.8,1.9,-11.3,g);box(1.2,2.6,.12,wood,x0+s*1.75,1.9,-11.3,g)}
  if(!ferme){const sg=await tex(`d/sign${nom}.jpg`,true,true),m=new T.Mesh(new T.PlaneGeometry(3.4,1.9),new T.MeshBasicMaterial({map:sg}));m.position.set(-10.4,6.6,-12.6);m.rotation.y=.25;g.add(m);const b=box(3.6,2.1,.16,dark,-10.43,6.6,-12.72,g);b.rotation.y=.25;const m2=m.clone();m2.position.x=10.4;m2.rotation.y=-.25;g.add(m2);const b2=box(3.6,2.1,.16,dark,10.43,6.6,-12.72,g);b2.rotation.y=-.25}
  const upd=glow?nuit(g,{L,box}):ferme?await salle(g,{L,box,rnd,nom:tr(th.t)}):decor(g,th,{L,box,rnd});
  if(home){
  // viaduc
  {const br=L('#c9795a'),br2=L('#e3a383'),s=new T.Shape();s.moveTo(-36,0);s.lineTo(36,0);s.lineTo(36,11.2);s.lineTo(-36,11.2);for(let i=-6;i<=6;i++){const h=new T.Path(),a=i*5.4;h.moveTo(a-2,0.01);h.lineTo(a-2,6.4);h.absarc(a,6.4,2,Math.PI,0,true);h.lineTo(a+2,.01);s.holes.push(h)}
   const v=new T.Mesh(new T.ExtrudeGeometry(s,{depth:3,bevelEnabled:false,curveSegments:10}),br);v.position.set(0,0,-30);g.add(v);box(73,.5,3.6,br2,0,11.3,-28.5,g);box(73,.9,.25,br2,0,12,-26.9,g);for(let i=-7;i<=6;i++)box(1.1,11,.3,br2,i*5.4+2.7,5.5,-26.9,g)}
  }
  // arbres
  const tree=[L('#3c7a38'),L('#568f46'),L('#2c6434')],trunk=L('#6b4a33');
  const leaf=new T.IcosahedronGeometry(1,1);{const p=leaf.attributes.position;for(let i=0;i<p.count;i++){const q=1+.22*Math.sin(p.getX(i)*9+p.getY(i)*13+p.getZ(i)*7);p.setXYZ(i,p.getX(i)*q,p.getY(i)*q,p.getZ(i)*q)}leaf.computeVertexNormals()}
  const nT=46,LI=tree.map(m=>{const I=new T.InstancedMesh(leaf,m,nT*3);I.count=0;I.frustumCulled=false;g.add(I);return I}),mx=new T.Object3D();
  for(let i=0;i<([9,0,7,16,17].includes(th.id)?nT:0);i++){let tx,tz,h=5+rnd()*3;if(i<20){tx=-24+i*2.5+rnd();tz=-22.5-rnd()*2.5;h=4.6+rnd()*2}else{const s=i%2?1:-1;tx=s*(20+rnd()*9);tz=-20+rnd()*34;h=7.5+rnd()*4}
    box(.35,h+.6,.35,trunk,tx,(h+.6)/2,tz,g);for(let j=0;j<6;j++){const I=LI[Math.floor(rnd()*3)];mx.position.set(tx+(rnd()-.5)*2.6,h+(rnd()-.4)*2,tz+(rnd()-.5)*2.4);mx.rotation.y=rnd()*6;mx.scale.setScalar(1.1+rnd()*.8);mx.updateMatrix();if(I.count<nT*3)I.setMatrixAt(I.count++,mx.matrix)}}
  // guirlandes de fanions
  if(!ferme){const f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute([-.3,0,0,.3,0,0,0,-.55,0],3));f.setAttribute('normal',new T.Float32BufferAttribute([0,0,1,0,0,1,0,0,1],3));const I=new T.InstancedMesh(f,new T.MeshBasicMaterial({side:T.DoubleSide}),60),cs=glow?Object.values(FLUO):['#ffffff',th.kit,th.court,th.led];for(let i=0;i<60;i++){const r=i<30?0:1,u=(i%30)/29;mx.position.set(-9.5+u*19,7.3+r*1.2-Math.sin(u*Math.PI)*.9,-15-r*4);mx.rotation.set(0,0,0);mx.scale.setScalar(1);mx.updateMatrix();I.setMatrixAt(i,mx.matrix);I.setColorAt(i,col.set(cs[i%4]))}I.frustumCulled=false;g.add(I)}
  // bord du court : chaise d'arbitre, bancs, jardinières
  {const wm=L('#f4f6fa'),bl=L('#2f86cf'),q=new T.Group();q.position.set(-4.7,0,0);if(!ferme)g.add(q);for(const [a,b] of[[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]])box(.06,1.7,.06,wm,a,.85,b,q);box(.7,.07,.7,bl,0,1.7,0,q);box(.07,.7,.7,bl,-.32,2.05,0,q);for(let i=0;i<4;i++)box(.05,.04,.6,wm,.33,.35+i*.35,0,q);
   for(const s of[-1,1]){box(.5,.08,2.2,wood,6.2,.48,s*3.2,g);box(.08,.5,2.2,wood,6.45,.8,s*3.2,g);for(const e of[-.9,.9])box(.45,.46,.07,dark,6.2,.23,s*3.2+e,g)}box(.7,1,.6,wm,6.3,.5,0,g);box(.72,.24,.62,bl,6.3,.8,0,g);
   if(!glow&&!ferme)for(let i=-2;i<=2;i++){box(1.3,.4,.4,wood,i*2.4,.2,-10.1,g);for(let j=0;j<4;j++){const I=LI[j%3];mx.position.set(i*2.4-.45+j*.3,.48,-10.1);mx.scale.setScalar(.2);mx.updateMatrix();if(I.count<nT*3)I.setMatrixAt(I.count++,mx.matrix)}}}
  g.traverse(o=>{if(o!==sun&&o.isMesh&&!o.isInstancedMesh){o.matrixAutoUpdate=false;o.updateMatrix()}});
  // Fusion des éléments fixes de même couleur : beaucoup moins de travail pour le téléphone
  {g.updateMatrixWorld(true);const B={};g.traverse(o=>{const m=o.material;if(!o.isMesh||o.isInstancedMesh||o.castShadow||o.receiveShadow||m.map||m.transparent||m.userData.keep||!o.geometry.index)return;(B[m.type+m.color.getHexString()+m.side+m.fog]??=[]).push(o)});
   for(const k in B){const l=B[k];if(l.length<2)continue;const P=[],N=[],I=[],v=new T.Vector3(),nm=new T.Matrix4();let n=0;for(const o of l){const q=o.geometry,p=q.attributes.position,r=q.attributes.normal,id=q.index;nm.extractRotation(o.matrixWorld);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);P.push(v.x,v.y,v.z);v.fromBufferAttribute(r,i).applyMatrix4(nm);N.push(v.x,v.y,v.z)}for(let i=0;i<id.count;i++)I.push(id.getX(i)+n);n+=p.count;o.removeFromParent();q.dispose()}
    const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('normal',new T.Float32BufferAttribute(N,3));q.setIndex(I);const M=new T.Mesh(q,l[0].material);M.matrixAutoUpdate=false;M.frustumCulled=false;g.add(M)}}
  let cheer=0;
  if(sky.night){const fm=L('#3a4152'),lp=new T.MeshBasicMaterial({color:glow?'#c79bff':'#fffbe8',fog:false});for(const [a,b] of[[-10.5,-9.8],[10.5,-9.8]]){const m=new T.Mesh(new T.BoxGeometry(2.6,1.3,.12),lp);m.position.set(a,9.6,b);m.rotation.set(.45,a>0?-.5:.5,0);g.add(m);box(.16,9,.16,fm,a,4.6,b-.3,g)}}
  const normal=leds.map(t=>({i:t.image,r:t.repeat.x}));let pubOn=false;
  // art = image 1024 x 128 affichée sur tous les panneaux, ou null pour revenir à la normale
  const pub=art=>{if(!art&&!pubOn)return;pubOn=!!art;leds.forEach((t,i)=>{t.dispose();t.image=art||normal[i].i;t.offset.x=0;t.needsUpdate=true})};
  return{group:g,sun,bout(v){for(const I of fin)I.visible=v;for(const o of poteau)o.visible=!v},pub,expo:sky.ex||1.05,dispose(){g.removeFromParent();g.traverse(o=>{if(!o.isMesh)return;o.geometry.dispose();for(const m of[].concat(o.material)){if(m.map&&m.map!==ct)m.map.dispose();m.dispose()}if(o.isInstancedMesh)o.dispose()});sun.shadow.map?.dispose?.()},cheer(v){cheer=Math.max(cheer,v)},update(dt,t){cheer=Math.max(0,cheer-dt*.35);U.uT.value=t;U.uC.value+=(Math.min(1,cheer)-U.uC.value)*Math.min(1,dt*6);for(const l of leds)l.offset.x=(t*.035)%1;upd?.(t)}};
}
