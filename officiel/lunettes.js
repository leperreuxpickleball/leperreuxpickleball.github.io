// Lunettes de sport : écran panoramique, monture et branches ajourées, construites autour du visage du joueur.
import * as T from './three.js';
// g0 = bande d'origine du modèle, posée sur le visage : elle donne le tour de tête à suivre
export function lunettes(g0,{verre='#10131a',monture='#14171e',clair=1}){
  const p=g0.attributes.position.array,n=p.length/3,Z0=.02;let y0=9,y1=-9;for(let i=0;i<n;i++){y0=Math.min(y0,p[i*3+1]);y1=Math.max(y1,p[i*3+1])}
  const Y=(y0+y1)/2-.001,K=33,tour=new Float32Array(K);for(let i=0;i<n;i++){const x=Math.abs(p[i*3]),z=p[i*3+2]-Z0,a=Math.atan2(x,z),k=Math.round(a/2*(K-1));if(k<K)tour[k]=Math.max(tour[k],Math.hypot(x,z))}
  for(let k=1;k<K;k++)if(!tour[k])tour[k]=tour[k-1];if(!tour[0])tour[0]=.119;
  const tete=a=>{const f=Math.min(K-1.001,Math.max(0,a/2*(K-1))),i=f|0;return tour[i]+(tour[i+1]-tour[i])*(f-i)};
  // rayon de l'écran : courbe régulière, jamais dans la peau
  const E=Math.max(.87,Math.min(1,tour[0]/.119)),A=1.02,ray=a=>{const e=1/Math.hypot(Math.sin(a)/(.094*E),Math.cos(a)/(.1265*E));return Math.max(e,tete(a)+.0035)},lisse=a=>{let s=0;for(let i=-2;i<=2;i++)s+=ray(Math.abs(a+i*.05));return s/5};
  const pt=(a,y,d=0)=>{const r=lisse(a)+d;return[Math.sin(a)*r,y,Z0+Math.cos(a)*r]},pas=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
  const haut=u=>Y+E*(.0265-.003*pas(u,.5,.62)-.007*pas(u,.62,1)),bas=u=>Y+E*(-.004-.031*pas(u,.13,.3)+.008*pas(u,.34,.8)+.0155*pas(u,.82,1));
  const sk=(pos,uv,idx)=>{const g=new T.BufferGeometry(),m=pos.length/3,si=g0.attributes.skinIndex,sw=g0.attributes.skinWeight,I=new si.array.constructor(m*4),W=new sw.array.constructor(m*4);for(let i=0;i<m*4;i++){I[i]=si.array[i&3];W[i]=sw.array[i&3]}
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));if(uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));g.setAttribute('skinIndex',new T.BufferAttribute(I,4,si.normalized));g.setAttribute('skinWeight',new T.BufferAttribute(W,4,sw.normalized));g.setIndex(idx);g.computeVertexNormals();return g};
  // écran
  const N=64,H=7,P=[],U=[],X=[];for(let i=0;i<=N;i++){const a=(i/N*2-1)*A,u=Math.abs(a)/A,h=haut(u),b=bas(u);for(let j=0;j<=H;j++){const t=j/H;P.push(...pt(a,h+(b-h)*t,.0015*Math.sin(t*3.14)-.004*t));U.push(i/N,1-(Y+.028-(h+(b-h)*t))/.066)}}
  for(let i=0;i<N;i++)for(let j=0;j<H;j++){const q=i*(H+1)+j;X.push(q,q+1,q+H+1,q+1,q+H+2,q+H+1)}
  // monture : baguettes à section carrée le long d'un tracé [angle, hauteur, demi-hauteur, demi-épaisseur]
  const MP=[],MX=[],bag=l=>{const s=MP.length/3;l.forEach(([a,y,h,e,d=0])=>{for(const [dy,de] of[[h,e],[h,-e],[-h,-e],[-h,e]])MP.push(...pt(a,y+dy,de+d))});for(let i=0;i<l.length-1;i++)for(let k=0;k<4;k++){const q=s+i*4+k,r=s+i*4+(k+1)%4;MX.push(q,r,q+4,r,r+4,q+4)}const f=s+(l.length-1)*4;MX.push(s,s+2,s+1,s,s+3,s+2,f,f+1,f+2,f,f+2,f+3)};
  const tr=(f,h,e,d)=>Array.from({length:N+1},(_,i)=>{const a=(i/N*2-1)*A,u=Math.abs(a)/A;return[a,f(u),typeof h==='function'?h(u):h,e,d]});
  bag(tr(haut,u=>.0026+.0016*pas(u,.6,1),.0024,.0006));bag(tr(bas,u=>.0017+.0016*(1-pas(u,.16,.3)),.0022,-.003));
  for(const s of[-1,1]){const L=(a,b,f)=>Array.from({length:13},(_,i)=>{const t=i/12;return f(s*(a+(b-a)*t),t)});
    bag(L(A-.012,A+.012,a=>[a,(haut(1)+bas(1))/2,(haut(1)-bas(1))/2+.002,.0028]));          // charnière
    bag(L(A,A+.34,(a,t)=>[a,Y+.0115-.002*t,.0085-.0015*t,.0022,.001]));                          // branche pleine
    bag(L(A+.3,1.9,(a,t)=>[a,Y+.0145-.0085*t,.0021,.0018,.001]));bag(L(A+.3,1.9,(a,t)=>[a,Y+.0045-.0035*t+.003*t*t,.0021,.0018,.001])); // branche ajourée
    bag(L(1.86,1.99,(a,t)=>[a,Y+.0035-.004*t,.0042,.002,.001]))}
  // reflets
  const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'#ffffff');g.addColorStop(.5,'#c9c9c9');g.addColorStop(1,'#8b8b8b');x.fillStyle=g;x.fillRect(0,0,256,64);x.fillStyle='rgba(255,255,255,.75)';for(const [q,w] of[[52,20],[80,7],[168,26],[202,8]]){x.beginPath();x.moveTo(q+14,0);x.lineTo(q+w+14,0);x.lineTo(q+w-10,64);x.lineTo(q-10,64);x.fill()}
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const lens=new T.MeshStandardMaterial({color:verre,map,roughness:.12,metalness:.25,emissive:verre,emissiveMap:map,emissiveIntensity:verre==='#10131a'?.1:.42,side:T.DoubleSide,transparent:true,opacity:clair<1?clair:.93,depthWrite:clair>=1});
  return{verre:sk(P,U,X),monture:sk(MP,null,MX),mats:{lens,mont:new T.MeshStandardMaterial({color:monture,roughness:.45,metalness:.15,side:T.DoubleSide})}}}
