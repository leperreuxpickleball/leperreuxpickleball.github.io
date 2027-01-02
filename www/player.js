// Personnages : chargement des maillages, squelette, animations et gestes de frappe.
import * as T from './three.js';
const V3=T.Vector3,Q4=T.Quaternion;
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);

export async function bin(url){
  const r=await fetch(url);if(!r.ok)throw Error(url+' '+r.status);
  const s=atob((await r.json())[0]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
  const b=u.buffer,n=new DataView(b).getUint32(0,true);
  return{meta:JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),buf:b,base:4+n};
}
export function geo(B,m,skinned,mo){
  const g=new T.BufferGeometry(),o=B.base+m.off,n=m.nv,p16=new Int16Array(B.buf,o+m.at.p,n*4),p=new Float32Array(n*3);
  if(mo)for(let i=0;i<n*3;i++)p[i]=mo[i]/16000;else   for(let i=0;i<n;i++){p[i*3]=p16[i*4]/16000;p[i*3+1]=p16[i*4+1]/16000;p[i*3+2]=p16[i*4+2]/16000}
  g.setAttribute('position',new T.BufferAttribute(p,3));
  g.setAttribute('normal',new T.BufferAttribute(new Int8Array(B.buf,o+m.at.n,n*4),4,true));
  const uv=k=>{const s=new Int16Array(B.buf,o+m.at[k],n*2),f=new Float32Array(n*2);for(let i=0;i<n*2;i++)f[i]=s[i]/16000;return new T.BufferAttribute(f,2)};
  g.setAttribute('uv',uv('u'));if(m.at.u2!==undefined)g.setAttribute('uv1',uv('u2'));
  if(m.at.c!==undefined)g.setAttribute('color',new T.BufferAttribute(new Uint8Array(B.buf,o+m.at.c,n*4),4,true));
  if(skinned){g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(B.buf,o+m.at.si,n*4),4));
    g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(B.buf,o+m.at.sw,n*4),4,true))}
  g.setIndex(new T.BufferAttribute(new Uint16Array(B.buf,o+m.at.i,m.ni),1));return g;
}
const TL=new T.TextureLoader(),texCache={};
export function tex(u,srgb=true,flip=false){
  return texCache[u]??=new Promise((ok,ko)=>TL.load(u,t=>{t.flipY=flip;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=4;ok(t)},undefined,ko));
}
const binCache={};export const cbin=u=>binCache[u]??=bin(u);
let A;export async function loadAnim(){if(!A){A=await bin('d/anim.json');A.d=new Int16Array(A.buf,A.base)}return A}

/* ---------- Tenues ---------- */
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const ctex=(c,flip=false)=>{const t=new T.CanvasTexture(c);t.flipY=flip;t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=4;return t};
// u = -0,5..0,5 autour du corps (0 = devant) ; v = 0..1 du bas vers le haut
// gaucher = joueur vu dans un miroir : on retourne le tissu pour que le prénom et le logo restent lisibles
export function topTex(kind,k,name,crest,gauche){
  const c=canvas(1024,512),x=c.getContext('2d'),X=u=>(u+.5)*1024;
  x.fillStyle=k.a;x.fillRect(0,0,1024,512);
  if(k.m)motif(x,1024,512,k.m,k.b,k.c);
  else if(kind==='tee'){ // bande large et vague
    x.fillStyle=k.b;for(const s of[-1,1]){x.fillRect(X(.25*s)-34,0,68,512);x.fillStyle=k.c;x.fillRect(X(.25*s)-34+(s>0?-12:68),0,12,512);x.fillStyle=k.b}
  }else if(kind==='tank'){ // dégradé diagonal
    for(const s of[-.5,0,.5]){x.save();x.translate(X(s),0);x.fillStyle=k.b;x.beginPath();x.moveTo(-190,0);x.lineTo(190,0);x.lineTo(190,120);x.lineTo(-190,250);x.fill();x.fillStyle=k.c;x.beginPath();x.moveTo(-190,262);x.lineTo(190,132);x.lineTo(190,152);x.lineTo(-190,282);x.fill();x.restore()}
  }else{ // polo à rayures
    x.fillStyle=k.b;x.fillRect(0,250,1024,54);x.fillStyle=k.c;x.fillRect(0,316,1024,12);x.fillRect(0,226,1024,12);
  }
  x.textAlign='center';x.fillStyle=k.t||'#fff';x.font='84px Titre,sans-serif';
  // le tissu se lit de l'extérieur : dos centré sur u = ±0,5
  x.save();x.lineWidth=k.m?26:8;x.lineJoin='round';x.strokeStyle=k.a;for(const q of[0,1024]){x.save();x.translate(q,172);x.scale(Math.min(1.5,300/x.measureText(name.toUpperCase()).width),.8);x.strokeText(name.toUpperCase(),0,0);x.fillText(name.toUpperCase(),0,0);x.restore()}x.restore();
  if(crest)for(const q of[0,1024])x.drawImage(crest,q-82,190,164,112);
  if(crest)x.drawImage(crest,X(.075)-34,112,68,48);
  if(gauche){const m=canvas(1024,512),y=m.getContext('2d');y.translate(1024,0);y.scale(-1,1);y.drawImage(c,0,0);return ctex(m,true)}
  return ctex(c,true);
}
export function botTex(style,k){
  const c=canvas(512,256),x=c.getContext('2d');x.fillStyle=k.d;x.fillRect(0,0,512,256);
  if(k.bm)motif(x,512,256,k.bm,k.e,k.f,.5);
  else if(style==='bande'){for(const u of[.25,.75]){x.fillStyle=k.e||k.b;x.fillRect(u*512-20,0,40,256);x.fillStyle=k.f||k.c;x.fillRect(u*512-5,0,10,256)}}
  if(style==='bicolore'){const g=x.createLinearGradient(0,90,0,256);g.addColorStop(0,k.d);g.addColorStop(.35,k.f||k.c);g.addColorStop(1,k.e||k.b);x.fillStyle=g;x.fillRect(0,0,512,256)}
  return ctex(c,true);
}
import {KITS,PADS,SHOES} from './data.js';
import {motif} from './secrets.js';
import {lunettes} from './lunettes.js';
import {peindre,toiles,reperes,sculpter,taille,greffer} from './look.js';
const padC={};
// Silhouette en goutte : [hauteur depuis le haut, demi-largeur], de 0 à 1
const HYB=[[0.0,0.0],[0.0017,0.2043],[0.0035,0.2419],[0.0069,0.3188],[0.0104,0.3915],[0.0155,0.4835],[0.0225,0.573],[0.0311,0.6506],[0.0415,0.7189],[0.0535,0.7795],[0.0674,0.8321],[0.0829,0.8765],[0.1002,0.9126],[0.1209,0.9424],[0.1451,0.9635],[0.1727,0.9754],[0.2038,0.9796],[0.2383,0.9834],[0.285,0.9893],[0.3109,0.9898],[0.3368,0.9888],[0.3644,0.9868],[0.3903,0.9831],[0.4162,0.9792],[0.4439,0.9751],[0.4698,0.9707],[0.4957,0.9654],[0.5233,0.9599],[0.5492,0.9539],[0.5751,0.9471],[0.6028,0.9395],[0.6287,0.9312],[0.6546,0.9217],[0.6822,0.9102],[0.7081,0.896],[0.734,0.8768],[0.7617,0.85],[0.7876,0.8175],[0.8135,0.7741],[0.8411,0.7109],[0.867,0.6358],[0.8929,0.5434],[0.9206,0.4325],[0.9465,0.3271],[0.9724,0.2503],[1.0,0.2211]];
const HW=.0965,HH=.28,HY=.13;let hybG;
function hybride(mm){if(hybG)return hybG;const s=new T.Shape(),P=HYB.map(([y,w])=>[w*HW,HY+HH*(1-y)]);P.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));[...P].reverse().forEach(([x,y])=>s.lineTo(-x,y));
  const e=mm/1000,g=new T.ExtrudeGeometry(s,{depth:e,bevelEnabled:false});g.translate(0,0,-e/2);const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const a=p.getX(i)/HW*.5*(n.getZ(i)<0?-1:1)+.5;u.setXY(i,a,1-(p.getY(i)-HY)/HH)}return hybG=g}

// Dessin d'une raquette : image fournie (p.img) ou motif
export async function padArt(i,crest){
  if(padC[i])return padC[i];const p=PADS[i],hy=p.forme==='hybride',c=hy?canvas(400,580):canvas(256,352),x=c.getContext('2d');
  if(p.img){const im=await new Promise((ok,ko)=>{const q=new Image();q.onload=()=>ok(q);q.onerror=ko;q.src=p.img});x.drawImage(im,0,0,c.width,c.height);return padC[i]=c}
  if(p.motif==='sec'){ // collection secrète : motif de la ville, cadre, écusson et nom
    await document.fonts.load('40px Titre').catch(()=>{});const q=p.q;x.fillStyle=q.a;x.fillRect(0,0,256,352);motif(x,256,352,q.m,q.b,q.c,.8);x.strokeStyle=q.d;x.lineWidth=22;x.strokeRect(0,0,256,352);x.strokeStyle=q.c===q.d?q.b:q.c;x.lineWidth=4;x.beginPath();x.roundRect(14,14,228,324,26);x.stroke();
    x.fillStyle='#ffffff';x.beginPath();x.arc(128,140,62,0,7);x.fill();x.lineWidth=5;x.strokeStyle=q.d;x.stroke();if(crest)x.drawImage(crest,80,92,96,96);x.fillStyle=q.d;x.fillRect(0,250,256,50);x.fillStyle='#ffffff';x.textAlign='center';x.textBaseline='middle';const t=q.n.toUpperCase();x.font='34px Titre,sans-serif';const w=Math.min(1,212/x.measureText(t).width);x.translate(128,277);x.scale(w,1);x.fillText(t,0,0);return padC[i]=c}
  if(p.motif==='gen'){ // face noire texturée, contour de couleur, lettre et épaisseur
    await document.fonts.load('40px Titre').catch(()=>{});x.fillStyle=p.c;x.fillRect(0,0,256,352);const r=(m,q,f)=>{x.fillStyle=f;x.beginPath();x.roundRect(m,m,256-2*m,352-2*m,q);x.fill()};
    if(p.c==='#050607')r(13,40,'#6d737d');r(16,38,'#1d2026');x.save();x.clip();x.strokeStyle='#272b32';x.lineWidth=2;for(let j=-352;j<256;j+=11){x.beginPath();x.moveTo(j,352);x.lineTo(j+352,0);x.stroke()}x.restore();
    const l=p.c==='#050607'?'#aab0ba':p.c;x.textAlign='center';x.textBaseline='middle';x.fillStyle=l;x.font='170px Titre,sans-serif';x.fillText(p.n,126,158);x.fillRect(88,252,80,5);x.fillStyle='#e9ebef';x.font='34px Titre,sans-serif';x.fillText(p.mm+' mm',128,288);return padC[i]=c}
  x.fillStyle=p.k[0];x.fillRect(0,0,256,352);
  if(p.motif===0){x.fillStyle=p.k[2];x.beginPath();x.moveTo(0,250);x.lineTo(256,130);x.lineTo(256,352);x.lineTo(0,352);x.fill();x.strokeStyle=p.k[1];x.lineWidth=9;x.beginPath();x.moveTo(0,240);x.lineTo(256,120);x.stroke()}
  if(p.motif===1)for(let j=0;j<5;j++){x.strokeStyle=j%2?p.k[2]:p.k[1];x.lineWidth=7;x.beginPath();for(let a=0;a<=256;a+=8)x.lineTo(a,215+j*22+Math.sin(a/40+j*.5)*12);x.stroke()}
  if(p.motif===2)for(const [r,k] of[[190,1],[160,2],[145,0]]){x.fillStyle=p.k[k];x.beginPath();x.arc(128,352,r,0,7);x.fill()}
  if(crest)x.drawImage(crest,68,40,120,120);
  x.fillStyle='#fff';x.textAlign='center';x.font='40px Titre,sans-serif';x.lineWidth=7;x.strokeStyle=p.k[2]==='#ffffff'?'#0b2350':p.k[2];const t=p.mm+' mm';x.strokeText(t,128,322);x.fillText(t,128,322);
  return padC[i]=c;
}
export async function padIcon(i,crest,k=1){
  const p=PADS[i],c=await padArt(i,crest),w=canvas(230*k,230*k),x=w.getContext('2d'),_=x.scale(k,k),pw=118*(p.wide?1.13:1);
  if(p.forme==='hybride'){x.fillStyle=p.grip;x.beginPath();x.roundRect(104,160,22,66,5);x.fill();x.fillStyle=p.bord;x.fillRect(102,158,26,9);x.fillRect(103,219,24,8);x.beginPath();const f=(s,[y,q])=>x.lineTo(115+s*q*55,3+y*160);HYB.forEach(k=>f(1,k));[...HYB].reverse().forEach(k=>f(-1,k));x.closePath();x.clip();x.drawImage(c,60,3,110,160);return w}
  x.fillStyle=p.c?'#343943':'#20242c';x.fillRect(104,150,22,78);if(p.c){x.fillStyle=p.c==='#f47a1c'?p.c:'#7d838d'}x.beginPath();x.roundRect(115-pw/2,4,pw,158,30);x.fill();x.save();x.beginPath();x.roundRect(115-pw/2+3,7,pw-6,152,28);x.clip();x.drawImage(c,115-pw/2+3,7,pw-6,152);x.restore();return w;
}
// Chaussures : la texture bleue et blanche d'origine sert de patron, on repeint chaque zone
const rvb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),shoeC={};
export function shoeTex(i,kit){
  const s=SHOES[i]||SHOES[0],clair=h=>Math.min(...rvb(h))>200,b=s.b||(clair(kit.b)?clair(kit.a)?kit.c:kit.a:kit.b);if(s.img)return tex(s.img,true,true);
  return shoeC[i+b]??=(async()=>{const im=await new Promise((ok,ko)=>{const q=new Image();q.onload=()=>ok(q);q.onerror=ko;q.src='d/sh0.jpg'}),c=canvas(256,256),x=c.getContext('2d');x.drawImage(im,0,0);
    const D=x.getImageData(0,0,256,256),d=D.data,A=rvb(s.a),B=rvb(b),C=rvb(s.c);
    for(let j=0;j<d.length;j+=4){const mx=Math.max(d[j],d[j+1],d[j+2]),w=clamp((d[j+2]-d[j]-18)/80),L=clamp((mx-20)/215);for(let q=0;q<3;q++){const n=C[q]+(A[q]-C[q])*L,t=C[q]+(B[q]-C[q])*clamp(mx/205);d[j+q]=n+(t-n)*w}}
    x.putImageData(D,0,0);return ctex(c,true)})();
}
// Photo de profil de chaque modèle. bin = fichier qui contient la chaussure ; apres = remet l'écran de jeu
export async function photosShoes(R,bin,kit,apres){
  const B=await cbin(bin),g=geo(B,B.meta.parts.find(m=>m.name==='shoe'),false),p=g.attributes.position,ix=[...g.index.array],un=[];for(let t=0;t<ix.length;t+=3)if(p.getX(ix[t])>0)un.push(ix[t],ix[t+1],ix[t+2]);g.setIndex(un);
  const lo=[9,9,9],hi=[-9,-9,-9];for(const i of un)for(let q=0;q<3;q++){const v=p.array[i*3+q];lo[q]=Math.min(lo[q],v);hi[q]=Math.max(hi[q],v)}const m=new V3(...lo.map((v,q)=>(v+hi[q])/2)),maps=await Promise.all(SHOES.map((_,i)=>shoeTex(i,kit))),sc=new T.Scene(),M=new T.Mesh(g,new T.MeshStandardMaterial({roughness:.7,side:T.DoubleSide})),l=new T.DirectionalLight('#ffffff',2.6);
  l.position.set(2,3,1.5);sc.add(M,l,new T.HemisphereLight('#ffffff','#9fb4cc',2.2));sc.background=new T.Color('#9fd0f0');const c=new T.PerspectiveCamera(20,1.5,.01,10);c.position.set(m.x+.72,m.y+.2,m.z+.24);c.lookAt(m);
  const r=R.getPixelRatio(),sz={x:R.domElement.width/r,y:R.domElement.height/r},out=maps.map(t=>{M.material.map=t;M.material.needsUpdate=true;R.setViewport(0,sz.y-160,240,160);R.render(sc,c);const v=canvas(360,240),x=v.getContext('2d',{willReadFrequently:true});x.drawImage(R.domElement,0,0,240*r,160*r,0,0,360,240);
    const D=x.getImageData(0,0,360,240),d=D.data,k=[d[0],d[1],d[2]];for(let i=0;i<d.length;i+=4)if(Math.abs(d[i]-k[0])+Math.abs(d[i+1]-k[1])+Math.abs(d[i+2]-k[2])<12)d[i+3]=0;x.putImageData(D,0,0);return v});
  R.setViewport(0,0,sz.x,sz.y);apres?.();g.dispose();M.material.dispose();return out}
/* ---------- Squelette ---------- */
const PAR=[-1,0,1,2,3,23,5,6,7,8,24,10,11,12,13,0,15,16,17,0,19,20,21,2,2,5,10];
const NB=57,FING=[];for(const [h,s] of[[8,27],[13,42]])for(let f=0;f<5;f++)for(let q=0;q<3;q++){const b=s+f*3+q;PAR[b]=q?b-1:h;FING.push([b,PAR[b],h===13,f===0])}
const ORDER=[0,1,2,3,4,23,24,5,25,6,7,8,9,10,26,11,12,13,14,15,16,17,18,19,20,21,22];
const LEG=new Set([0,15,16,17,18,19,20,21,22]);
const Y=new V3(0,1,0),XA=new V3(1,0,0),ZA=new V3(0,0,1);
const _m=new T.Matrix4(),_a=new V3(),_b=new V3(),_c=new V3(),_d=new V3(),_e=new V3(),_f=new V3(),_q=new Q4(),_q2=new Q4(),_q3=new Q4(),_s=new V3();
const yaw=a=>new Q4().setFromAxisAngle(Y,a);
function frame(out,d,pole){_s.copy(pole).addScaledVector(d,-pole.dot(d)).normalize();_f.crossVectors(_s,d);_m.makeBasis(d,_f,_s);return out.setFromRotationMatrix(_m)}
// Deux segments : S->E->W. Renvoie les rotations globales et le coude.
function ik(S,W,l1,l2,pole,E){
  _d.subVectors(W,S);let L=_d.length();const mx=(l1+l2)*.998;if(L>mx){_d.multiplyScalar(mx/L);L=mx;W.copy(S).add(_d)}if(L<Math.abs(l1-l2)+.02)L=Math.abs(l1-l2)+.02;
  _d.normalize();const c=clamp((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1),s=Math.sqrt(1-c*c);
  _e.copy(pole).addScaledVector(_d,-pole.dot(_d)).normalize();
  E.copy(S).addScaledVector(_d,l1*c).addScaledVector(_e,l1*s);
}
// Gestes, côté coup droit : x vers la droite du joueur. [position raquette, direction raquette, rotation du buste]
const SW={
  fh:[[[.74,.98,-.34],[.85,.05,-.5],-.75],[null,[.95,.12,.28],-.05],[[-.38,1.42,.5],[-.6,.72,.3],.62]],
  bh:[[[-.5,1.0,.05],[-.85,.25,-.25],.75],[null,[-.95,.12,.28],.2],[[.66,1.32,.45],[.7,.62,.3],-.45]],
  sm:[[[.34,1.68,-.38],[.15,.1,-.95],-.6],[null,[.12,.97,.2],.1],[[-.28,.78,.62],[-.3,-.45,.8],.6]],
  lfh:[[[.55,.62,-.18],[.62,-.62,-.3],-.45],[null,[.72,-.5,.42],-.05],[[.12,1.2,.7],[.1,.62,.75],.25]],
  lbh:[[[-.45,.66,.02],[-.6,-.62,-.05],.5],[null,[-.72,-.5,.42],.15],[[.15,1.2,.7],[.1,.62,.75],-.2]],
  sv:[[[.34,.66,-.62],[.1,-.55,-.8],-.55],[null,[.35,-.72,.55],0],[[-.12,1.55,.58],[-.15,.85,.4],.45]]};
const rest={};

export class Player{
  // o : {id, sex, top, bot:[mesh,style], kit, pad, name, acc:'cap|visor|band', lens}
  static async load(o,crest){
    await loadAnim();const p=new Player();p.o=o;const i=o.id;
    const fem=o.sex==='f',gname=(fem?'f':'m')+(fem&&o.top==='polo'?'tee':o.top);
    const [B,C0,pa,h,s,hr,sh,nt,nb,pb,BK]=await Promise.all([cbin(`d/p${i}.json`),cbin(`d/s${o.sex}.json`),padArt(o.pad,crest),tex(`d/h${i}.jpg`,true,true),tex(fem?'d/bf.jpg':'d/bm.jpg',true,true),tex(`d/o${o.look?o.look.hair:i}.webp`,true,true),o.shoe===undefined?tex(`d/sh${i}.jpg`,true,true):shoeTex(o.shoe,o.kit),
      fem&&o.top==='polo'?null:tex(`d/n_${gname}.jpg`,false,true),o.bot[0]==='skirt'?null:tex(`d/n_${fem?'f':'m'}short.jpg`,false,true),cbin('d/paddle.json'),o.look?cbin(`d/p${o.look.hair}.json`):null]);
    p.J=A.meta.J[B.meta.g].map(a=>new V3(...a));p.g=B.meta.g;if(BK){const q=Object.fromEntries(BK.meta.parts.map(m=>[m.name,geo(BK,m,true,null)])),hK=q.head;delete q.head;p.greffe={...q,head:await greffer(geo(B,B.meta.parts.find(m=>m.name==='head'),true,null),hK,o.look.face,o.look.hair,q)}}p.build(B,C0,{h,s,hr,sh,nt,nb,pa},pb,crest);if(o.look){p.cv=toiles();const q=await peindre(o.look,p.cv);for(const k of['head','hair'])p.mats[k].map=ctex(p.cv[k],true);p.forme(o.look,q)}return p;
  }
  // Lumière noire (tournoi GLOW) : tissus, chaussures et raquette deviennent fluorescents
  fluo(v){this.fl=v;const t=(m,c,i,map)=>{if(!m)return;m.emissive.set(v?c:'#000000');m.emissiveIntensity=v?i:1;m.emissiveMap=v&&map?m.map:null;m.needsUpdate=true},m=this.mats;
    for(const k of['top','bot'])t(m[k],'#d9ccff',.62,true);t(m.shoe,'#cfc0ff',.7,true);for(const k of['sock','wrist','band','visor','cap'])t(m[k],'#'+m[k].color.getHexString(),.75);
    const c=this.s>0||this.s===undefined?'#b8ff2e':'#ff5a2a';this.paddle.traverse(o=>{if(!o.isMesh)return;for(const q of[].concat(o.material))q.map?t(q,'#ffffff',.55,true):q!==this.pm.grip&&q!==this.pm.rest&&t(q,c,1)})}
  // Physique personnalisé
  async couleurs(l){const n=this.cn=(this.cn||0)+1,q=await peindre(l,this.cv);if(n===this.cn&&this.sk){for(const k of['head','hair'])this.mats[k].map.needsUpdate=true;this.teint(q)}}
  teint(q){const t=this.tint;this.mats.skin.color.setRGB(2*t[0]*q[0],2*t[1]*q[1],2*t[2]*q[2])}
  forme(l,q){this.ech=taille(l);this.root.scale.set(this.ech*this.sens,this.ech,this.ech);for(const [g,k] of this.geos)sculpter(g,l,this.rep,k);if(q)this.teint(q)}
  build(B,C0,t,pb,crest){
    const o=this.o,root=this.root=new T.Group(),bones=Array.from({length:NB},()=>new T.Bone()),sk=this.sk=new T.Skeleton(bones,bones.map(()=>new T.Matrix4()));
    this.M=Array.from({length:NB},()=>new T.Matrix4());
    sk.update=()=>{for(let i=0;i<NB;i++)this.M[i].toArray(sk.boneMatrices,i*16);if(sk.boneTexture)sk.boneTexture.needsUpdate=true};
    const S=T.MeshStandardMaterial,k=o.kit,tint=m=>{m.color.setScalar(2);return m},flat=(c)=>new S({color:c,roughness:.8}),dbl=c=>new S({color:c,roughness:.8,side:T.DoubleSide});
    const mats={skin:tint(new S({map:t.s,roughness:.62,vertexColors:true})),head:tint(new S({map:t.h,roughness:.6,vertexColors:true})),
      hair:new S({map:t.hr,roughness:.75,alphaTest:.42,side:T.DoubleSide}),shoe:new S({map:t.sh,roughness:.7}),
      top:new S({map:topTex(o.top,k,o.name,crest,o.gauche),roughness:.85,side:T.DoubleSide}),bot:new S({map:botTex(o.bot[1],k),roughness:.85,side:T.DoubleSide}),
      sock:flat(k.s),wrist:flat(k.s),under:flat(k.d),cap:dbl(o.accC||k.a),visor:dbl(o.accC||k.b),band:flat(o.accC||k.c)};
    mats.skinS=mats.skin;mats.hair.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(vNormal);')};mats.top.map.offset.x=.5;mats.bot.map.offset.x=.5;
    if(t.nt){mats.top.normalMap=t.nt;t.nt.channel=1}if(t.nb&&o.bot[0]==='short'){mats.bot.normalMap=t.nb;t.nb.channel=1}
    this.mats=mats;
    for(const [X,m] of[...C0.meta.parts.map(m=>[C0,m]),...B.meta.parts.map(m=>[B,m])]){const n=m.name;
      if(m.top&&n!==o.top||m.bot&&n!==o.bot[0])continue;
      if(n==='skinS'&&o.top!=='tank'||n==='under'&&o.bot[0]!=='skirt'||n==='lens'&&!o.lens||(n==='cap'||n==='visor'||n==='band')&&o.acc!==n||n==='hair'&&o.acc==='cap')continue;
      const gm=X===B&&this.greffe?.[n]||geo(X,m,true,X===C0?new Int16Array(B.buf,B.base+B.meta.mor[n],m.nv*3):null);
      if(m.top){const q=gm.attributes.position.array,w=gm.attributes.normal.array;for(let i=0;i<m.nv;i++)for(let a=0;a<3;a++)q[i*3+a]+=w[i*4+a]/127*.005}
      let pieces=[[gm,n,mats[m.top?'top':m.bot?'bot':n]]];if(n==='lens'){const l=lunettes(gm,o.lensC||{});Object.assign(mats,l.mats);pieces=[[l.monture,'lens',mats.mont],[l.verre,'lens',mats.lens]]}
      for(const [gm,n,mt] of pieces){const M=new T.SkinnedMesh(gm,mt);M.bindMode=T.DetachedBindMode;M.bind(sk,new T.Matrix4());gm.computeBoundingSphere();M.boundingSphere=gm.boundingSphere;M.frustumCulled=false;M.castShadow=n!=='sock'&&n!=='wrist';root.add(M);if(o.look){if(n==='head')this.rep=reperes(gm);(this.geos??=[]).push([gm,n==='head'?'head':['hair','cap','visor','band','lens'].includes(n)?'haut':'corps'])}}
    }
    this.tint=B.meta.tint;this.ech=1;this.sens=o.gauche?-1:1;root.scale.x=this.sens;mats.skin.color.setRGB(2*B.meta.tint[0],2*B.meta.tint[1],2*B.meta.tint[2]);
    const pd=this.paddle=new T.Group(),P=PADS[o.pad],g=new T.Group();g.scale.set(P.wide?1.13:1,1,P.mm/14.4);pd.add(g);
    const pm={face:new S({map:ctex(t.pa,false),roughness:.55}),edge:flat(P.c||'#15181f'),grip:flat('#20242c'),rest:flat('#20242c')};
    if(P.forme==='hybride'){const face=pm.face,bord=flat(P.bord),grip=flat(P.grip),M=new T.Mesh(hybride(P.mm),[face,bord]);g.scale.set(1,1,1);M.castShadow=true;g.add(M);
      const cy=(r1,r2,h,y,m)=>{const q=new T.Mesh(new T.CylinderGeometry(r1,r2,h,8),m);q.position.y=y;q.scale.z=.82;q.castShadow=true;g.add(q)};cy(.0165,.0165,.165,.045,grip);cy(.021,.0185,.022,.133,bord);cy(.019,.0195,.014,-.043,bord)}
    else for(const m of pb.meta.parts){const M=new T.Mesh(geo(pb,m,false),pm[m.name]);M.castShadow=true;g.add(M)}
    root.add(pd);pd.scale.x=this.sens;this.pm=pm;
    // état
    this.x=0;this.z=0;this.y=0;this.vx=0;this.vz=0;this.yaw=0;this.t=Math.random()*5;this.runT=0;this.run=0;this.sw=null;this.emo=null;this.ew=0;this.cr=0;
    this.G=Array.from({length:NB},()=>new Q4());this.P=Array.from({length:NB},()=>new V3());this.Eq=Array.from({length:NB},()=>new Q4());this.Er=new V3();this.look=0;
    const r=rest[this.g]??={};const J=this.J;
    const seg=(a,b,pole)=>{const d=_a.subVectors(J[b],J[a]).normalize().clone();return frame(new Q4(),d,pole).invert()};
    if(!r.ok){const back=new V3(0,0,-1),fw=new V3(0,0,1);
      r.uR=seg(10,11,back);r.fR=seg(11,13,back);r.uL=seg(5,6,back);r.fL=seg(6,8,back);r.qtR=seg(19,20,fw);r.qcR=seg(20,21,fw);r.qtL=seg(15,16,fw);r.qcL=seg(16,17,fw);
      const L=(a,b)=>J[a].distanceTo(J[b]);r.l=[L(10,11),L(11,13),L(15,16),L(16,17)];
      
      for(const [k,h,m] of[['R',13,48],['L',8,33]]){const d=new V3().subVectors(J[m],J[h]).normalize(),q=frame(new Q4(),d,fw);r['h'+k]=q.clone().invert();r['d'+k]=d;
        const t=new V3(0,0,1).addScaledVector(d,-d.z).normalize(),n=new V3().crossVectors(t,d).multiplyScalar(k==='R'?1:-1);r['n'+k]=n;r['t'+k]=t;
        const ax=new V3().crossVectors(d,n).normalize();r['c'+k+'2']=[.95,.42].map((a,i)=>new Q4().setFromAxisAngle(ax,k==='R'?a:a*.38))}
      r.ok=1}
    this.r=r;
  }
  dispose(){this.root.removeFromParent();this.root.traverse(o=>o.geometry?.dispose?.());for(const k of['top','bot',...(this.cv?['head','hair']:[])])this.mats[k].map.dispose();this.sk.dispose();this.sk=null}
  sample(name,t,loop,out,root){
    const c=A.meta.clips[this.g+name],n=c[1],f=loop?((t*c[0])%n+n)%n:clamp(t*c[0],0,n-1.001),i=Math.floor(f),j=loop?(i+1)%n:Math.min(i+1,n-1),k=f-i,d=A.d,o=c[2];
    for(let b=0;b<27;b++){const a=o+(i*27+b)*4,e=o+(j*27+b)*4;_q.set(d[a],d[a+1],d[a+2],d[a+3]).normalize();_q2.set(d[e],d[e+1],d[e+2],d[e+3]).normalize();out[b].slerpQuaternions(_q,_q2,k)}
    const ro=o+n*108;root.set(lerp(d[ro+i*3],d[ro+j*3],k),lerp(d[ro+i*3+1],d[ro+j*3+1],k),lerp(d[ro+i*3+2],d[ro+j*3+2],k)).multiplyScalar(1/5000);
    _a.copy(this.J[0]).applyQuaternion(out[0]);root.add(_a);
  }
  dur(n){const c=A.meta.clips[this.g+n];return c[1]/c[0]}
  emote(n,loop=false){this.emo=n?{n,t:0,loop}:null}
  // type: fh bh sm lfh lbh sv ; lead : secondes avant la frappe ; c : point de contact monde
  swing(type,lead,c){this.sw={type,t:-lead,lead,c:c.clone(),done:false}}
  local(w,o){o.set(w.x-this.x,w.y-this.y,w.z-this.z);const s=Math.sin(-this.yaw),c=Math.cos(-this.yaw),x=o.x*c+o.z*s,z=-o.x*s+o.z*c;o.x=x*this.sens;o.z=z;return o.divideScalar(this.ech)}
  update(dt){
    this.t+=dt;const G=this.G,P=this.P,J=this.J,r=this.r,sp=Math.hypot(this.vx,this.vz);
    // vitesse locale
    const s=Math.sin(-this.yaw),c=Math.cos(-this.yaw),lx=(this.vx*c+this.vz*s)*this.sens,lz=-this.vx*s+this.vz*c;
    this.run+=(clamp(sp/2.2)-this.run)*Math.min(1,dt*10);const run=this.run;
    let ly=sp>.2?Math.atan2(lx,lz):0,dir=1;if(Math.abs(ly)>1.9){ly-=Math.sign(ly)*Math.PI;dir=-1}
    ly=clamp(ly,-1.25,1.25);this.ly=(this.ly||0)+(ly-(this.ly||0))*Math.min(1,dt*9);
    this.runT+=dt*dir*clamp(sp/4.3,.45,1.35);
    this.sample('run0',this.runT,true,G,P[0]);const root=P[0];
    root.x*=run;root.z*=run;
    const lq=yaw(this.ly*run);
    // accroupissement
    let low=0,tw=0,sw=this.sw,ph=null;
    if(sw){sw.t+=dt;const rec=.42;if(sw.t>rec+.22){this.sw=sw=null}else{
      const K=SW[sw.type];let a,b,k;
      if(sw.t<0){k=ease(clamp(1+sw.t/sw.lead));ph=k}else ph=1+sw.t;
      const back=clamp(k/.55),hit=clamp((k-.55)/.45);
      if(sw.t<0)tw=k<.55?lerp(0,K[0][2],ease(back)):lerp(K[0][2],K[1][2],hit*hit);
      else tw=sw.t<.26?lerp(K[1][2],K[2][2],1-(1-sw.t/.26)**2):lerp(K[2][2],0,ease(clamp((sw.t-.26)/(rec-.04))));
      const near=1-clamp(Math.abs(sw.t)/.34);low=near*clamp((1.0-sw.c.y)/.8)*.9;
      if(sw.type==='sm'&&sw.c.y>2.05)this.y=Math.max(0,(sw.c.y-2.05)*near);else this.y=0;
    }}else this.y=0;
    this.cr+=((.55+low)*(1-run*.55)-this.cr)*Math.min(1,dt*14);const cr=this.cr;
    root.y+=-.085*cr+(1-run)*(this.g==='f'?.0:.0)+Math.sin(this.t*2.3)*.006*(1-run);
    const lean=.20+.16*cr+.05*run,lq2=_q3.setFromAxisAngle(XA,lean*.55).clone(),upQ=new Q4().setFromAxisAngle(XA,lean);
    const hipQ=yaw(tw*.35),twQ=yaw(tw);
    for(let b=0;b<27;b++){
      _q.identity();
      if(LEG.has(b))G[b].slerp(_q,1-run).premultiply(lq).premultiply(hipQ);
      else if(b===1)G[b].slerp(_q,1-run*.5).premultiply(lq2).premultiply(twQ);
      else if(b===3||b===4)G[b].slerp(_q,1-run*.25).premultiply(_q2.setFromAxisAngle(XA,b===4?-.02:.06)).premultiply(_q2.setFromAxisAngle(Y,this.look*this.sens*(b===4?1:.6)));
      else G[b].slerp(_q,1-run*.5).premultiply(upQ).premultiply(twQ);
    }
    G[0].premultiply(_q2.setFromAxisAngle(XA,.12*cr));
    const fk=b=>{const p=PAR[b];P[b].subVectors(J[b],J[p]).applyQuaternion(G[p]).add(P[p])};
    for(const b of ORDER)if(b)fk(b);
    // jambes
    const wide=.24+.07*cr,pole=new V3();
    for(const [h,kn,a,to,sgn,qt,qc] of[[15,16,17,18,1,r.qtL,r.qcL],[19,20,21,22,-1,r.qtR,r.qcR]]){
      const F=_a.set(sgn*wide,J[17].y,sgn*-.05+(sw&&sw.t>-.3?(-sgn)*.10*Math.sign(tw||1):0)).applyQuaternion(hipQ).lerp(P[a],run).clone();if(F.y<J[17].y)F.y=J[17].y;
      pole.set(sgn*.28*(1-run),0,1).applyQuaternion(lq).applyQuaternion(hipQ).normalize();
      const E=new V3();ik(P[h],F,r.l[2],r.l[3],pole,E);
      const d=_b.subVectors(E,P[h]).normalize().clone();frame(_q,d,pole);G[h].copy(_q).multiply(qt);
      d.subVectors(F,E).normalize();frame(_q,d,pole);G[kn].copy(_q).multiply(qc);
      _q.setFromAxisAngle(Y,sgn*.22*(1-run)).premultiply(hipQ);G[a].slerp(_q,1-run);G[to].slerp(_q,1-run);
      fk(kn);fk(a);fk(to);
    }
    // raquette
    const pp=_c,pu=_d.clone(),R=(a,o)=>o.set(-a[0],a[1],a[2]);
    const sway=Math.sin(this.t*2.3)*.012,rdP=new V3(-.10,1.02-.1*cr+sway,.46),rdU=new V3(.42,.8,.42);
    const P0=new V3(),U0=new V3();let offw=1;
    if(!sw){P0.copy(rdP);U0.copy(rdU);if(run>.05){P0.lerp(_a.set(-.34,1.02+Math.sin(this.runT*8.5)*.06,.38),run*.8);U0.lerp(_a.set(-.25,.75,.6),run*.8)}}
    else{const K=SW[sw.type],c=this.local(sw.c,new V3());const q0=R(K[0][0],new V3()),u0=R(K[0][1],new V3()),u1=R(K[1][1],new V3()),q2=R(K[2][0],new V3()),u2=R(K[2][1],new V3());
      offw=0;
      if(sw.t<0){const k=ph;if(k<.55){const e=ease(k/.55);P0.lerpVectors(rdP,q0,e);U0.lerpVectors(rdU,u0,e);offw=1-e}
        else{const e=(k-.55)/.45,e2=e*e*(1.6-.6*e);P0.lerpVectors(q0,c,e2);P0.x+=(q0.x>c.x?-1:1)*-.0*Math.sin(e*3.14);U0.lerpVectors(u0,u1,e2)}}
      else if(sw.t<.26){const e=1-(1-sw.t/.26)**2;P0.lerpVectors(c,q2,e);P0.z+=Math.sin(e*3.14)*.22;U0.lerpVectors(u1,u2,e)}
      else{const e=ease(clamp((sw.t-.26)/.38));P0.lerpVectors(q2,rdP,e);U0.lerpVectors(u2,rdU,e);offw=e}
    }
    U0.normalize();const N=new V3(0,0,1).addScaledVector(U0,-U0.z);if(N.lengthSq()<.02)N.set(0,1,0).addScaledVector(U0,-U0.y);N.normalize();
    const grip=new V3().copy(P0).addScaledVector(U0,-.255),S0=P[10].clone();
    const E=new V3(),ep=new V3(-.55,-.8,-.35);if(sw?.type==='sm')ep.set(-.8,.1,-.5);if(sw&&/bh/.test(sw.type))ep.set(-.5,-.7,.25);ep.normalize();
    const arm=(u,f,h,fi,tw1,tw2,S,W,ep,qu,qf)=>{ik(S,W,r.l[0],r.l[1],ep,E);const d=_a.subVectors(E,S).normalize().clone();frame(_q,d,ep);G[u].copy(_q).multiply(qu);G[tw1].copy(G[u]);d.subVectors(W,E).normalize();frame(_q,d,ep);G[f].copy(_q).multiply(qf);for(const b of[tw2,h,fi])G[b].copy(G[f]);return d};
    // la main s'oriente pour tenir le manche : pouce vers la tête de raquette
    const hd=_b.subVectors(grip,S0).normalize().clone(),hq=new Q4(),W=new V3(),pn=new V3();let fd=hd;
    for(let i=0;i<2;i++){const d=fd.clone().addScaledVector(U0,-fd.dot(U0)*.75).normalize();frame(hq,d,U0);hq.multiply(r.hR);pn.copy(r.nR).applyQuaternion(hq);W.copy(grip).addScaledVector(d,-.088).addScaledVector(pn,-.022);fd=arm(10,11,13,14,26,12,S0,W,ep,r.uR,r.fR)}
    G[13].copy(hq);G[14].copy(hq);G[12].slerp(hq,.5);
    const gp=W.clone().add(_a.copy(r.dR).applyQuaternion(hq).multiplyScalar(.088)).addScaledVector(pn,.022);
    const Lw=new V3(.10,1.06-.1*cr+sway,.40).lerp(_a.set(.42,1.12,.28+tw*.15),1-offw);if(run>.05&&!sw)Lw.lerp(_a.set(.30,1.02-Math.sin(this.runT*8.5)*.1,.26),run*.8);
    const ep2=new V3(.6,-.75,-.35).normalize();arm(5,6,8,9,25,7,P[5].clone(),Lw,ep2,r.uL,r.fL);
    const px=new V3().crossVectors(U0,N);_m.makeBasis(px,U0,N);const pq=new Q4().setFromRotationMatrix(_m),pd=this.paddle;pd.position.copy(gp).addScaledVector(U0,-.02);pd.quaternion.copy(pq);
    // célébrations et attentes
    const em=this.emo;if(em){em.t+=dt;if(!em.loop&&em.t>this.dur(em.n)-.25){this.emo=null}this.lastE=em}
    this.ew=clamp(this.ew+(this.emo?dt*4:-dt*4));
    if(this.ew>0&&this.lastE){const e=this.lastE,w=ease(this.ew);this.sample(e.n,e.t,e.loop,this.Eq,this.Er);root.lerp(this.Er,w);for(let b=0;b<27;b++)G[b].slerp(this.Eq[b],w);for(const b of ORDER)if(b)fk(b);
      const h=G[13],u=_a.copy(r.tR).multiplyScalar(.95).addScaledVector(r.dR,.3).normalize().applyQuaternion(h).clone(),n=_b.copy(r.nR).applyQuaternion(h).clone();n.addScaledVector(u,-n.dot(u)).normalize();
      const p2=P[13].clone().addScaledVector(_c.copy(r.dR).applyQuaternion(h),.088).addScaledVector(n,.022).addScaledVector(u,-.02);
      _m.makeBasis(_c.crossVectors(u,n),u,n);_q.setFromRotationMatrix(_m);pd.position.lerp(p2,w);pd.quaternion.slerp(_q,w)}
    else for(const b of ORDER)if(b)fk(b);
    for(const [b,q,R,th] of FING){fk(b);G[b].copy(G[q]).multiply((R?r.cR2:r.cL2)[th?1:0])}
    for(let b=0;b<NB;b++){_a.copy(J[b]).applyQuaternion(G[b]);_a.subVectors(P[b],_a);this.M[b].makeRotationFromQuaternion(G[b]).setPosition(_a)}
    this.root.position.set(this.x,this.y,this.z);this.root.rotation.y=this.yaw;
  }
}
