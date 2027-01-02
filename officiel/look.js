// Physique personnalisable : couleurs peintes sur les textures, formes sculptées sur le maillage.
import * as T from './three.js';
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const PEAUX=['#fbe0cf','#f3cdb4','#e8b797','#dba57f','#cb8f66','#b57a50','#98623d','#7c4d30','#5f3a26','#452a1d'];
// mêmes teintes, telles qu'elles sont peintes (l'éclairage du jeu les éclaircit)
const PT=['#e6b196','#dea689','#d89a78','#cb8a63','#b87850','#a0663f','#845232','#6b4229','#543321','#41281b'];
export const CHEVEUX=[['#17130f','Noir'],['#3a2517','Brun foncé'],['#63402a','Brun'],['#8d5f3b','Châtain'],['#b88a52','Blond foncé'],['#e3c27f','Blond'],['#f3e6c2','Platine'],['#a3431d','Roux'],['#6e1420','Acajou'],['#9a9ca1','Gris'],['#f0f0ee','Blanc'],['#2456c8','Bleu'],['#e0559b','Rose'],['#7a3fc0','Violet'],['#1f9a68','Vert']];
export const YEUX=[['#5a3418','Marron'],['#2c1a10','Noir'],['#94632a','Noisette'],['#c08a2c','Ambre'],['#55803f','Vert'],['#3f78b8','Bleu'],['#8fc0e6','Bleu clair'],['#7f8d99','Gris'],['#7a55b8','Violet']];
// Curseurs : [clé, nom, côté -, côté +], valeurs de -1 à 1
export const CURS={
  yeux:[['et','Taille','Petits','Grands'],['ef','Forme','En amande','Ronds'],['ei','Inclinaison','Tombants','Relevés'],['ee','Écart','Rapprochés','Écartés']],
  traits:[['fl','Visage','Fin','Large'],['fj','Joues','Creuses','Rondes'],['fm','Mâchoire','Fine','Carrée'],['fc','Menton','Court','Long'],['nl','Nez, largeur','Fin','Large'],['nh','Nez, longueur','Court','Long'],['bl','Bouche','Petite','Grande'],['bv','Lèvres','Fines','Pulpeuses']],
  corps:[['ct','Taille','Petite','Grande'],['cc','Silhouette','Mince','Forte'],['cm','Muscles','Légers','Puissants']]};
export const FACES={f:[0,1,2,3,4,5,6,7],m:[8,9,10,11,12,13,14,15]};
export const LOOK0={f:{pays:'fr',gauche:false,first:'Alice',hair:0,face:2,skin:2,hc:3,ec:4,bd:0},m:{pays:'fr',gauche:false,first:'Léo',hair:8,face:13,skin:3,hc:1,ec:5,bd:0}};
export const taille=l=>1+.06*(l.ct||0);
// teinte moyenne de la peau (r,v,b) et clarté moyenne des cheveux de chaque modèle
const MO=[[216,151,118,29],[209,143,112,111],[207,147,111,20],[220,145,99,27],[214,150,111,31],[197,126,97,27],[214,150,100,20],[210,135,104,83],[202,145,116,30],[218,157,126,145],[210,152,118,37],[221,154,126,29],[215,151,118,44],[243,164,131,68],[125,80,57,19],[228,157,103,17]];
const ic={},im=u=>ic[u]??=new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=u});
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const W=mk(1024,1024),wx=W.getContext('2d',{willReadFrequently:true});
const px=(i,w=1024,h=1024)=>{if(W.width!==w||W.height!==h){W.width=w;W.height=h}wx.clearRect(0,0,w,h);wx.drawImage(i,0,0,w,h);return wx.getImageData(0,0,w,h)};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),lin=v=>Math.pow(v/255,2.2);
const LI=(()=>{const a=new Float32Array(256);for(let i=0;i<256;i++)a[i]=i;return a})();
function teinte(L,m,c,o,j,w,d){let n=L/m;n=n>1?1+(n-1)*.55:n;const g=.34+.66*n,lum=(c[0]+c[1]+c[2])/765,a=(n-1)*26*(1-lum);for(let q=0;q<3;q++)d[j+q]=o[j+q]*(1-w)+(c[q]*g+a)*w}
// peau foncée éclaircie : on adoucit le grain
const eclair=r=>{r=Math.pow(r,.62);return r>1?1+(r-1)*.35:r};
// Peint tête et mèches ; renvoie la teinte à appliquer au corps
export async function peindre(l,cv){
  const K=l.hair,F=l.face,[ih,iff,mh,mf,io,ib]=await Promise.all([im(`d/h${K}.jpg`),im(`d/h${F}.jpg`),im(`d/hm${K}.png`),im(`d/hm${F}.png`),im(`d/o${K}.webp`),l.bd?im('d/bd.png'):null]);
  const H=px(iff),h=H.data,f=F===K?h.slice():px(ih).data,m=px(mh).data,n=F===K?m:px(mf).data,b=ib&&px(ib).data;
  const sk=hex(PT[l.skin]),hc=hex(CHEVEUX[l.hc][0]),ec=hex(YEUX[l.ec][0]),a=MO[K],e=MO[F],ga=sk.map((v,i)=>v/a[i]),gf=sk.map((v,i)=>v/e[i]),bc=(l.hc>10?[40,28,20]:hc.map(v=>v*.55)),S=[0,0,0];
  for(let y=0;y<1024;y++)for(let x=0;x<1024;x++){const j=(y*1024+x)*4;
    if(y>=895){const r=Math.hypot(x-270,y-954.6);if(r<17.5){const L=(h[j]*.3+h[j+1]*.59+h[j+2]*.11),w=ss(17.5,15,r)*ss(5,7.5,r),g=L/70,hi=cl((L-150)/60);for(let q=0;q<3;q++)h[j+q]=h[j+q]*(1-w)+w*((1-hi)*Math.min(255,ec[q]*Math.min(1.15,.22+.72*g))+hi*h[j+q])}continue}
    if(x<62&&y>620)continue;
    const mw=y<640?m[j]/255:0,w=n[j+1]/255,li=gf[0]>1.2?g2(Math.hypot((x-512)/60,(y-424)/23)):0;
    // w : zone couverte par les cheveux du visage d'origine, remplacée par la peau de l'autre modèle
    for(let q=0;q<3;q++){let d=gf[q]>1.2?eclair(h[j+q]/e[q])*sk[q]:h[j+q]*gf[q];if(li)d=d*(1-li*.85)+li*.85*sk[q]*[.86,.62,.62][q]*Math.min(1.1,.45+.6*h[j]/e[0]);S[q]=d}
    if(w&&F!==K)for(let q=0;q<3;q++){let c=ga[q]>1.2?eclair(f[j+q]/a[q])*sk[q]:f[j+q]*ga[q];c=sk[q]+(c-sk[q])*(c>sk[q]?.45:1);S[q]=S[q]*(1-w)+c*w}
    for(let q=0;q<3;q++){let c=S[q];if(b&&b[j]){const k=b[j]/255*l.bd*.5;c=c*(1-k)+bc[q]*k}h[j+q]=c>255?255:c}
    if(mw>.01)teinte(f[j]*.3+f[j+1]*.59+f[j+2]*.11,a[3],hc,h,j,mw,h);
  }
  cv.head.getContext('2d').putImageData(H,0,0);
  const ow=Math.max(1,io.width),oh=Math.max(1,io.height),O=px(io,ow,oh),o=O.data;if(K===3&&ow>99)for(let y=290;y<352;y++)for(let x=450;x<512;x++)o[(y*ow+x)*4+3]=0;let os=0,on=0;for(let j=0;j<o.length;j+=4)if(o[j+3]>120){os+=o[j]*.3+o[j+1]*.59+o[j+2]*.11;on++}const om=Math.max(6,os/(on||1));for(let j=0;j<o.length;j+=4)if(o[j+3])teinte(o[j]*.3+o[j+1]*.59+o[j+2]*.11,om,hc,o,j,1,o);
  if(cv.hair.width!==ow||cv.hair.height!==oh){cv.hair.width=ow;cv.hair.height=oh}cv.hair.getContext('2d').putImageData(O,0,0);
  return sk.map((v,i)=>lin(v)/lin(e[i]));
}
export const toiles=()=>({head:mk(1024,1024),hair:mk(4,4)});

/* ---------- Formes ---------- */
// Repères du visage, trouvés grâce au plan des textures (identique pour tous les modèles)
export function reperes(g){
  const p=g.attributes.position.array,u=g.attributes.uv.array,n=p.length/3,eye=[],R={};
  for(let i=0;i<n;i++)if(u[i*2]>.19&&u[i*2]<.33&&u[i*2+1]<.13)eye.push(i);
  const ball=new Uint8Array(n);
  for(const s of[1,-1]){let l=eye.filter(i=>p[i*3]*s>0),c;for(let t=0;t<3;t++){c=[0,0,0];for(const i of l)for(let q=0;q<3;q++)c[q]+=p[i*3+q]/l.length;l=l.filter(i=>Math.hypot(p[i*3]-c[0],p[i*3+1]-c[1],p[i*3+2]-c[2])<(t?.017:.03))}l.forEach(i=>ball[i]=1);R[s>0?'L':'R']=c}
  const at=(v,d)=>{let b=null;for(let i=0;i<n;i++)if(Math.abs(u[i*2]-.5)<.02&&Math.abs(u[i*2+1]-v)<d&&(!b||p[i*3+2]>b[2]))b=[0,p[i*3+1],p[i*3+2]];return b};
  R.nez=at(.657,.02);R.bou=at(.594,.014);R.men=at(.525,.014);R.ball=ball;return R;
}
//            bassin dos  buste                épaules/bras…
const CO={0:.024,1:.026,2:.015,15:.014,19:.014,16:.007,20:.007,5:.008,10:.008,25:.007,26:.007,6:.004,11:.004,23:.006,24:.006};
const MU={1:.003,2:.013,23:.013,24:.013,5:.012,10:.012,25:.011,26:.011,6:.006,11:.006,15:.007,19:.007,16:.005,20:.005};
const g2=r=>r<.45?1:r>=1?0:ss(1,.45,r);
// genre : 'head' (tout), 'haut' (cheveux et accessoires : formes générales seulement), 'corps'
export function sculpter(g,l,R,genre){
  const P=g.attributes.position,p=P.array,b=g.userData.b??=p.slice(),n=p.length/3,N=g.attributes.normal.array,si=g.attributes.skinIndex.array,sw=g.attributes.skinWeight.array,ball=genre==='head'?R.ball:null;
  const v=k=>l[k]||0,cc=v('cc'),cm=v('cm'),kc=cc<0?cc*.5:cc,km=cm<0?cm*.45:cm;
  for(let i=0;i<n;i++){const j=i*3;let x=b[j],y=b[j+1],z=b[j+2];
    if(genre!=='haut'&&(cc||cm)){let d=0,e=0;for(let q=0;q<4;q++){const B=si[i*4+q],w=sw[i*4+q]/255;if(w){d+=w*(CO[B]||0);e+=w*(MU[B]||0)}}const nx=N[i*4]/127,ny=N[i*4+1]/127,nz=N[i*4+2]/127,s=d*kc*(1+.35*nz)+e*km;x+=nx*s;y+=ny*s*.4;z+=nz*s}
    if(genre!=='corps'){
      if(ball)for(const [E,s] of[[R.L,1],[R.R,-1]]){let dx=x-E[0],dy=y-E[1],dz=z-E[2];const r=Math.hypot(dx/.031,dy/.027,dz/.036),w=g2(r);if(!w)continue;
        const t=1+.22*v('et')*w;dx*=t;dy*=t;dz*=1+(t-1)*.5;
        if(!ball[i]){dy*=1+(v('ef')>0?.34:.3)*v('ef')*w;dy+=s*dx*.26*v('ei')*w}
        x=E[0]+dx+s*.0045*v('ee')*w;y=E[1]+dy;z=E[2]+dz;break}
      if(ball){let w=g2(Math.hypot(x/.03,(y-R.nez[1]-.004)/.03,(z-R.nez[2]+.008)/.034));if(w){x*=1+.34*v('nl')*w;y-=.0065*v('nh')*w;z+=.003*v('nh')*w}
        w=g2(Math.hypot(x/.05,(y-R.bou[1])/.021,(z-R.bou[2])/.045));if(w){x*=1+.22*v('bl')*w;const t=g2(Math.hypot(x/.042,(y-R.bou[1])/.017,(z-R.bou[2])/.03));y=R.bou[1]+(y-R.bou[1])*(1+.42*v('bv')*t);z+=.0028*v('bv')*t}
        w=g2(Math.hypot(x/.055,(y-R.men[1]+.004)/.03,(z-R.men[2])/.055));if(w){y-=.011*v('fc')*w;z+=.004*v('fc')*w}}
      const ez=R.L[2],av=ss(ez-.12,ez-.05,z);
      x*=1+.1*v('fl')*ss(R.men[1]-.05,R.men[1]+.02,y)+.085*v('fj')*av*g2(Math.abs(y-R.nez[1]+.008)/.05)+.13*v('fm')*av*g2(Math.abs(y-R.men[1]-.014)/.045);
    }
    p[j]=x;p[j+1]=y;p[j+2]=z}
  P.needsUpdate=true;
}

/* ---------- Greffe de la coiffure ---------- */
// Le visage, le cou et le corps viennent du modèle « face » ; volume du crâne, mèches et accessoires viennent du modèle « hair ».
const MC={};async function masque(k){if(MC[k])return MC[k];const i=await im(`d/hm${k}.png`),c=mk(256,256),x=c.getContext('2d');x.drawImage(i,0,0,256,256);const d=x.getImageData(0,0,256,256).data,m=new Float32Array(65536),t=new Float32Array(65536);
  for(let y=0;y<256;y++)for(let q=0;q<256;q++)m[y*256+q]=y>158?0:d[(y*256+q)*4]/255;const net=m.slice();
  for(let n=0;n<3;n++){for(const [a,b] of[[1,256],[256,1]]){t.set(m);for(let u=0;u<256;u++)for(let v=0;v<256;v++){let s=0;for(let r=-4;r<=4;r++)s+=t[u*b+cl(v+r,0,255)*a];m[u*b+v*a]=s/9}}}
  return MC[k]={net,doux:m}}
const lire=(m,u,v)=>m[cl(Math.round((1-v)*255),0,255)*256+cl(Math.round(u*255),0,255)];
// Morceaux séparés du maillage : tête, yeux, bouche, mèches…
function morceaux(g){const n=g.attributes.position.count,u=g.attributes.uv.array,ix=g.index.array,p=new Int32Array(n).map((_,i)=>i),f=i=>{while(p[i]!==i)i=p[i]=p[p[i]];return i},H={};
  for(let i=0;i<n;i++){const k=Math.round(u[i*2]*3000)+'_'+Math.round(u[i*2+1]*3000);if(H[k]===undefined)H[k]=i;else p[f(i)]=f(H[k])}
  for(let i=0;i<ix.length;i+=3){p[f(ix[i+1])]=f(ix[i]);p[f(ix[i+2])]=f(ix[i])}
  const C={};for(let i=0;i<n;i++)(C[f(i)]??=[]).push(i);return Object.values(C)}
// Une mèche est un morceau rangé dans le bas de la texture et marqué « cheveux »
const BM={};async function brut(k){if(BM[k])return BM[k];const i=await im(`d/hm${k}.png`),c=mk(256,256),x=c.getContext('2d');x.drawImage(i,0,0,256,256);const d=x.getImageData(0,0,256,256).data;return BM[k]=(u,v)=>d[(cl(Math.round((1-v)*255),0,255)*256+cl(Math.round(u*255),0,255))*4]/255}
function tri(g,br){const u=g.attributes.uv.array,base=[],mec=[];for(const c of morceaux(g)){let y=0,h=0;for(const i of c){y+=1-u[i*2+1];h+=br(u[i*2],u[i*2+1])}y/=c.length;h/=c.length;(y>.6&&h>.6?mec:base).push(c)}
  const bijou=c=>c.length===102||c.length===280;return{base:base.filter(c=>!bijou(c)||c.length>400),mec:mec.filter(c=>!bijou(c))}}
// Point du maillage g situé au même endroit de la texture
function sonde(g,garde){const G=48,u=g.attributes.uv.array,ix=g.index.array,cell=Array.from({length:G*G},()=>[]);
  for(let t=0;t<ix.length;t+=3){const a=ix[t],b=ix[t+1],c=ix[t+2];if(!garde[a])continue;const x0=Math.min(u[a*2],u[b*2],u[c*2]),x1=Math.max(u[a*2],u[b*2],u[c*2]),y0=Math.min(u[a*2+1],u[b*2+1],u[c*2+1]),y1=Math.max(u[a*2+1],u[b*2+1],u[c*2+1]);if(x1-x0>.3)continue;
    for(let y=cl(Math.floor(y0*G),0,G-1);y<=cl(Math.floor(y1*G),0,G-1);y++)for(let x=cl(Math.floor(x0*G),0,G-1);x<=cl(Math.floor(x1*G),0,G-1);x++)cell[y*G+x].push(t)}
  return(x,y)=>{const X=cl(Math.floor(x*G),0,G-1),Y=cl(Math.floor(y*G),0,G-1);let best=null,bd=9;for(let r=0;r<7;r++){for(let j=Math.max(0,Y-r);j<=Math.min(G-1,Y+r);j++)for(let i=Math.max(0,X-r);i<=Math.min(G-1,X+r);i++){if(Math.max(Math.abs(i-X),Math.abs(j-Y))!==r)continue;
      for(const t of cell[j*G+i]){const a=ix[t],b=ix[t+1],c=ix[t+2],ax=u[a*2],ay=u[a*2+1],bx=u[b*2]-ax,by=u[b*2+1]-ay,cx=u[c*2]-ax,cy=u[c*2+1]-ay,D=bx*cy-by*cx;if(Math.abs(D)<1e-10)continue;let v=((x-ax)*cy-(y-ay)*cx)/D,w=(bx*(y-ay)-by*(x-ax))/D,q=1-v-w;v=Math.max(0,v);w=Math.max(0,w);q=Math.max(0,q);const s=v+w+q;v/=s;w/=s;q/=s;const d=Math.hypot(ax+bx*v+cx*w-x,ay+by*v+cy*w-y);if(d<bd){bd=d;best=[a,b,c,q,v,w]}}}
      if(best&&(bd<1e-4||r>0))break}return bd<.06?best:null}}
const mel=(A,n,b,o,k)=>A[b[0]*n+k]*b[3]+A[b[1]*n+k]*b[4]+A[b[2]*n+k]*b[5];
// gF : tête du visage ; gK : tête de la coiffure ; autres : { hair, cap, … } du modèle de la coiffure
export async function greffer(gF,gK,F,K,autres){
  const [mF,mK,bF,bK]=await Promise.all([masque(F),masque(K),brut(F),brut(K)]),tF=tri(gF,bF),tK=tri(gK,bK),a=gF.attributes,k=gK.attributes,nF=a.position.count,nK=k.position.count;
  const gardeK=new Uint8Array(nK);for(const c of tK.base)for(const i of c)gardeK[i]=1;const so=sonde(gK,gardeK),uF=a.uv.array,pF=a.position.array,pK=k.position.array,grand=tF.base.reduce((x,y)=>y.length>x.length?y:x);
  // alignement : échelle et position de la tête, mesurées sur le visage
  const S=[];for(const i of grand){const x=uF[i*2],y=1-uF[i*2+1];if(Math.abs(x-.5)<.2&&y>.2&&y<.48&&lire(mF.doux,x,1-y)<.05&&lire(mK.doux,x,1-y)<.05){const b=so(x,1-y);if(b)S.push([i,b])}}
  const e=[1,1,1],o=[0,0,0];for(let q=0;q<3;q++){let f=0,g=0;for(const [i,b] of S){f+=pF[i*3+q];g+=mel(pK,3,b,0,q)}f/=S.length;g/=S.length;let c=0,d=0;for(const [i,b] of S){const h=mel(pK,3,b,0,q)-g;c+=h*(pF[i*3+q]-f);d+=h*h}e[q]=cl(c/d,.88,1.14);o[q]=[f,g]}
  e[2]=(e[0]+e[1])/2;const al=(v,q)=>o[q][0]+(v-o[q][1])*e[q];
  // tête : le crâne prend le volume de la coiffure
  const P=pF.slice(),N=a.normal.array.slice(),C=a.color.array.slice(),ref=[];
  for(const i of grand){const x=uF[i*2],y=uF[i*2+1],w=ss(.08,.75,Math.max(lire(mF.doux,x,y),lire(mK.doux,x,y))),b=so(x,y);if(!b)continue;const A=[0,1,2].map(q=>al(mel(pK,3,b,0,q),q));if(1-y<.6)ref.push([A,[0,1,2].map(q=>(1-w)*(pF[i*3+q]-A[q]))]);
    if(w>0){for(let q=0;q<3;q++){P[i*3+q]+=(A[q]-P[i*3+q])*w;N[i*4+q]+=(mel(k.normal.array,4,b,0,q)-N[i*4+q])*w;C[i*4+q]+=(mel(k.color.array,4,b,0,q)-C[i*4+q])*w}}}
  {const H={};for(const i of grand){(H[pF[i*3].toFixed(4)+'_'+pF[i*3+1].toFixed(4)+'_'+pF[i*3+2].toFixed(4)]??=[]).push(i)}for(const l of Object.values(H))if(l.length>1)for(let q=0;q<3;q++){let m=0;for(const i of l)m+=P[i*3+q];m/=l.length;for(const i of l)P[i*3+q]=m}}
  const suite=p=>{const r=[0,0,0];for(let q=0;q<3;q++)r[q]=al(p[q],q);let s=0,d=[0,0,0];for(let i=0;i<ref.length;i+=2){const [A,D]=ref[i],x=r[0]-A[0],y=r[1]-A[1],z=r[2]-A[2],w=1/((x*x+y*y+z*z)**2+1e-8);s+=w;for(let q=0;q<3;q++)d[q]+=D[q]*w}for(let q=0;q<3;q++)r[q]+=d[q]/s;return r};
  const bouge=(g,l)=>{const p=g.attributes.position.array,m={};for(const i of l){const c=p[i*3]+'_'+p[i*3+1]+'_'+p[i*3+2],r=m[c]??=suite([p[i*3],p[i*3+1],p[i*3+2]]);p[i*3]=r[0];p[i*3+1]=r[1];p[i*3+2]=r[2]}};
  // on retire les mèches du visage d'origine et on ajoute celles de la coiffure
  const gi=new Uint8Array(nF);for(const c of tF.base)for(const i of c)gi[i]=1;const ids=[],re=new Int32Array(nK).fill(-1),add=tK.mec.flat();add.forEach((i,j)=>re[i]=nF+j);
  for(let t=0;t<gF.index.count;t+=3)if(gi[gF.index.array[t]])ids.push(gF.index.array[t],gF.index.array[t+1],gF.index.array[t+2]);for(let t=0;t<gK.index.count;t+=3)if(re[gK.index.array[t]]>=0)ids.push(re[gK.index.array[t]],re[gK.index.array[t+1]],re[gK.index.array[t+2]]);
  if(add.length)bouge(gK,add);
  const uK=k.uv.array.slice();for(const c of tK.mec){let x0=9,x1=-9,y0=9,y1=-9;for(const i of c){x0=Math.min(x0,uK[i*2]);x1=Math.max(x1,uK[i*2]);y0=Math.min(y0,uK[i*2+1]);y1=Math.max(y1,uK[i*2+1])}for(const i of c){uK[i*2]=.1+.11*(uK[i*2]-x0)/(x1-x0||1);uK[i*2+1]=1-.06-.13*(uK[i*2+1]-y0)/(y1-y0||1)}}
  const g=new T.BufferGeometry(),joint=(A,B,n,norm,X)=>{const r=new X((nF+add.length)*n);r.set(A);add.forEach((i,j)=>{for(let q=0;q<n;q++)r[(nF+j)*n+q]=B[i*n+q]});return new T.BufferAttribute(r,n,norm)};
  g.setAttribute('position',joint(P,pK,3,false,Float32Array));g.setAttribute('normal',joint(N,k.normal.array,4,true,Int8Array));g.setAttribute('uv',joint(uF,uK,2,false,Float32Array));g.setAttribute('color',joint(C,k.color.array,4,true,Uint8Array));g.setAttribute('skinIndex',joint(a.skinIndex.array,k.skinIndex.array,4,false,Uint8Array));g.setAttribute('skinWeight',joint(a.skinWeight.array,k.skinWeight.array,4,true,Uint8Array));g.setIndex(ids);
  for(const n in autres){const q=autres[n];bouge(q,Array.from({length:q.attributes.position.count},(_,i)=>i))}
  return g}
