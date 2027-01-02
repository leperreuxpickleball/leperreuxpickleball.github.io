// Tournoi GLOW : le stade de nuit en lumière noire, lignes fluo et lampes UV.
import * as T from './three.js';
const toile=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]},tx=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
export const FLUO={vert:'#b8ff2e',orange:'#ff5a2a',rose:'#ff3fb4',bleu:'#25e6ff'};
// Ce qui brille sur le sol : lignes, inscriptions et reflets des lampes. HW, HL, KZ = dimensions du court
export function solFluo(W,H,HW,HL,KZ,nom){
  const S=62,[c,x]=toile(W*S,H*S),X=v=>(v+W/2)*S,Z=v=>(v+H/2)*S;x.fillStyle='#05020f';x.fillRect(0,0,c.width,c.height);
  // reflets violets, étirés comme sur un parquet verni
  for(const [u,v,r] of[[-5.6,-9,1],[-2.8,-9.4,1.1],[0,-9.6,1.2],[2.8,-9.4,1.1],[5.6,-9,1],[-6.2,-3,.9],[6.2,-3,.9],[-6.2,4,.9],[6.2,4,.9]]){x.save();x.translate(X(u),Z(v+1.6));x.scale(.5*r,2.6*r);const g=x.createRadialGradient(0,0,0,0,0,S);g.addColorStop(0,'rgba(112,48,255,.55)');g.addColorStop(.5,'rgba(90,30,230,.2)');g.addColorStop(1,'rgba(60,10,200,0)');x.fillStyle=g;x.fillRect(-S,-S,2*S,2*S);x.restore()}
  const li=(col,l)=>{for(const [lw,a,b] of[[9,.25,26],[5.2,1,10]]){x.globalAlpha=a;x.strokeStyle=col;x.lineWidth=lw;x.shadowColor=col;x.shadowBlur=b;for(const q of l){x.beginPath();x.moveTo(X(q[0]),Z(q[1]));x.lineTo(X(q[2]),Z(q[3]));x.stroke()}}x.globalAlpha=1;x.shadowBlur=0};
  const w=HW-.03,h=HL-.03;li(FLUO.vert,[[-w,-h,w,-h],[-w,h,w,h],[-w,-h,-w,h],[w,-h,w,h],[0,-h,0,-KZ],[0,KZ,0,h]]);li(FLUO.orange,[[-w,-KZ,w,-KZ],[-w,KZ,w,KZ]]);
  x.textAlign='center';x.shadowBlur=14;x.shadowColor=FLUO.rose;x.fillStyle='#ff6cc6';for(const s of[1,-1]){x.font=`${.6*S}px Titre,sans-serif`;x.fillText('PICKLEBALL',X(0),Z(s*1.08)-2);x.font=`${.52*S}px Titre,sans-serif`;x.fillText('WORLD TOUR',X(0),Z(s*1.08)+.5*S)}
  x.shadowColor=x.fillStyle=FLUO.bleu;x.font=`${.95*S}px Titre,sans-serif`;x.fillText(nom,X(0),Z(-7.25));x.fillText(nom,X(0),Z(8.35));x.shadowBlur=0;return tx(c)}
// Le stade la nuit : projecteurs UV, halos violets et grande enseigne lumineuse au-dessus de la tribune du fond
export function nuit(g,{L,box}){
  const sol=new T.Mesh(new T.PlaneGeometry(420,420),new T.MeshBasicMaterial({color:'#0a0424'}));sol.rotation.x=-Math.PI/2;sol.position.y=-.06;g.add(sol);
  const [hc,hq]=toile(128,128),hg=hq.createRadialGradient(64,64,0,64,64,64);hg.addColorStop(0,'rgba(236,214,255,1)');hg.addColorStop(.16,'rgba(176,96,255,.85)');hg.addColorStop(.5,'rgba(110,40,255,.25)');hg.addColorStop(1,'rgba(90,20,255,0)');hq.fillStyle=hg;hq.fillRect(0,0,128,128);
  const hm=new T.MeshBasicMaterial({map:tx(hc),transparent:true,depthWrite:false,blending:2,fog:false}),pied=L('#2a1c5c'),lampe=(x,y,z,r,k=3.4)=>{const m=new T.Mesh(new T.PlaneGeometry(k,k),hm);m.position.set(x,y,z);m.rotation.y=r;g.add(m);box(.1,y,.1,pied,x-.12*Math.sin(r),y/2,z-.12*Math.cos(r),g)};
  for(const x of[-7,-3.5,3.5,7])lampe(x,6.5,-20,0);for(const s of[-1,1]){lampe(s*10.5,10.2,-10,0,5.5);for(const z of[-8,-2,4,11])lampe(s*17,6.6,z,-s*Math.PI/2)}
  // enseigne GLOW
  const [c,q]=toile(1024,384);q.lineJoin='round';q.textAlign='center';q.font='300px Titre,sans-serif';for(const [lw,a,b,k] of[[20,.4,60,'#9a4dff'],[10,1,30,FLUO.vert],[4,1,6,'#f4ffd0']]){q.globalAlpha=a;q.lineWidth=lw;q.strokeStyle=q.shadowColor=k;q.shadowBlur=b;q.strokeText('GLOW',512,295)}
  const e=new T.Mesh(new T.PlaneGeometry(9.6,3.6),new T.MeshBasicMaterial({map:tx(c),transparent:true,depthWrite:false,fog:false}));e.position.set(0,8.6,-20.4);g.add(e);for(const s of[-1,1])box(.14,8,.14,pied,s*3.6,4,-20.6,g);
  // cônes fluo derrière les lignes
  const cone=new T.InstancedMesh(new T.CylinderGeometry(.09,.2,.34,8),new T.MeshBasicMaterial({color:'#c6ff2a'}),14),o=new T.Object3D();for(let i=0;i<14;i++){o.position.set(-5.4+i*.83+(i%3)*.12,.17,-9.9+(i%2)*.16);o.updateMatrix();cone.setMatrixAt(i,o.matrix)}cone.frustumCulled=false;g.add(cone)}
