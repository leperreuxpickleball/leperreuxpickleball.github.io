// Coffre-fort des finales : il s'ouvre quand on le touche et révèle la récompense.
import * as T from './three.js';
const V2=T.Vector2,tore=(r,e,m,a=40)=>{const p=[];for(let i=0;i<=12;i++){const t=i/12*Math.PI*2;p.push(new V2(r+Math.cos(t)*e,Math.sin(t)*e))}const q=new T.Mesh(new T.LatheGeometry(p,a),m);q.rotation.x=Math.PI/2;return q};
const aller=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
// o : {crest, col:[fond, accent], son(nom,volume), fini()}
export function coffre(o){
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.1,60);scene.background=new T.Color('#081632');
  const M=(c,m=.35,r=.42,e)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,...(e?{emissive:e,emissiveIntensity:1}:{})}),acier=M('#51658f'),fonce=M('#22304f'),chrome=M('#dfe6f2',.45,.25),or=M('#f2b632',.45,.3),inter=new T.MeshBasicMaterial({color:'#3a2506'});
  const cyl=(a,b,h,m,x,y,z,p,n=28)=>{const c=new T.Mesh(new T.CylinderGeometry(a,b,h,n),m);c.rotation.x=Math.PI/2;c.position.set(x,y,z);p.add(c);return c},box=(w,h,d,m,x,y,z,p)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);p.add(b);return b};
  const g=new T.Group();scene.add(g);
  // caisse creuse et cadre
  for(const s of[-1,1]){box(.24,2.9,2,acier,s*1.38,0,-1,g);box(3,.24,2,acier,0,s*1.33,-1,g);box(.34,.22,.5,fonce,s*1.1,-1.55,-.5,g)}box(2.6,2.6,.1,inter,0,0,-1.9,g);for(const s of[-1,1]){const a=box(.04,2.42,1.8,inter,s*1.24,0,-1,g);box(2.5,.04,1.8,inter,0,s*1.19,-1,g)}
  for(const x of[-1.38,1.38])for(const y of[-1.33,1.33])cyl(.06,.06,.06,chrome,x,y,.02,g,14);
  for(const s of[-1,1]){box(.08,2.5,.06,or,s*1.27,0,.01,g);box(2.6,.08,.06,or,0,s*1.22,.01,g)}
  // porte, sur ses gonds à gauche
  const porte=new T.Group();porte.position.set(-1.2,0,.04);g.add(porte);const P=new T.Group();P.position.x=1.2;porte.add(P);
  box(2.38,2.3,.26,acier,0,0,0,P);box(2.1,2.02,.06,fonce,0,0,.14,P);box(1.94,1.86,.05,acier,0,0,.17,P);for(const y of[-.75,.75])cyl(.1,.1,.42,chrome,-1.24,y,.02,P).rotation.x=0;
  const verrous=[-.7,0,.7].map(y=>{const v=cyl(.09,.09,.34,chrome,1.2,y,-.03,P,18);v.rotation.set(0,0,Math.PI/2);return v});
  // écusson, molette graduée, volant
  if(o.crest){const c=document.createElement('canvas');c.width=c.height=256;c.getContext('2d').drawImage(o.crest,0,0,256,256);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(.62,.62),new T.MeshBasicMaterial({map:t,transparent:true}));m.position.set(-.5,.48,.205);P.add(m)}
  const dial=new T.Group();dial.position.set(.45,.48,.2);P.add(dial);cyl(.34,.36,.1,chrome,0,0,.02,dial,40);{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#10192f';x.fillRect(0,0,256,256);x.translate(128,128);x.strokeStyle='#fff';x.fillStyle='#fff';x.font='26px Titre,sans-serif';x.textAlign='center';for(let i=0;i<40;i++){x.lineWidth=i%5?2:5;x.beginPath();x.moveTo(0,-122);x.lineTo(0,i%5?-108:-100);x.stroke();if(i%5===0)x.fillText(i,0,-74);x.rotate(Math.PI/20)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const d=new T.Mesh(new T.CircleGeometry(.32,40),new T.MeshBasicMaterial({map:t}));d.position.z=.075;dial.add(d)}cyl(.12,.14,.14,or,0,0,.1,dial);box(.03,.12,.02,M('#d3142a'),.45,.88,.21,P);
  const vol=new T.Group();vol.position.set(0,-.36,.34);P.add(vol);cyl(.1,.12,.3,chrome,0,-.36,.28,P);vol.add(tore(.42,.045,or));cyl(.13,.13,.1,chrome,0,0,0,vol);for(let i=0;i<5;i++){const a=i/5*Math.PI*2,b=box(.05,.42,.05,chrome,Math.sin(a)*.21,Math.cos(a)*.21,0,vol);b.rotation.z=-a;const s=new T.Mesh(new T.SphereGeometry(.075,16,12),or);s.position.set(Math.sin(a)*.5,Math.cos(a)*.5,0);vol.add(s)}
  // sol, lumières
  const sol=new T.Mesh(new T.CircleGeometry(7,48),M(o.col[0],.1,.6));sol.rotation.x=-Math.PI/2;sol.position.y=-1.66;scene.add(sol);const an=new T.Mesh(new T.RingGeometry(2.5,2.62,60),new T.MeshBasicMaterial({color:o.col[1]}));an.rotation.x=-Math.PI/2;an.position.y=-1.65;scene.add(an);
  scene.add(new T.HemisphereLight('#dfe9ff','#1a2440',2.1));const l1=new T.DirectionalLight('#ffffff',3);l1.position.set(3,4,6);const l2=new T.DirectionalLight(o.col[1],1.6);l2.position.set(-5,2,3);const l3=new T.DirectionalLight('#ffcf5a',0);l3.position.set(0,0,3);scene.add(l1,l2,l3);
  // lumière dorée et rayons
  const hc=document.createElement('canvas');hc.width=hc.height=256;{const x=hc.getContext('2d'),q=x.createRadialGradient(128,128,0,128,128,128);q.addColorStop(0,'rgba(255,244,205,1)');q.addColorStop(.3,'rgba(255,205,90,.6)');q.addColorStop(1,'rgba(255,170,30,0)');x.fillStyle=q;x.fillRect(0,0,256,256)}
  const ht=new T.CanvasTexture(hc),add=(c,op)=>new T.MeshBasicMaterial({map:ht,color:c,transparent:true,opacity:op,blending:2,depthWrite:false}),halo=new T.Mesh(new T.PlaneGeometry(5.4,5.4),add('#ffffff',0));halo.position.set(0,0,-.4);g.add(halo);
  const ray=new T.Group();ray.position.set(0,0,.25);g.add(ray);const rm=new T.MeshBasicMaterial({color:'#ffcf5a',transparent:true,opacity:0,blending:2,depthWrite:false,side:T.DoubleSide});for(let i=0;i<12;i++){const s=new T.Shape(),a=i/12*Math.PI*2,w=.07+(i%3)*.03;s.moveTo(0,0);s.lineTo(Math.cos(a-w)*5,Math.sin(a-w)*5);s.lineTo(Math.cos(a+w)*5,Math.sin(a+w)*5);const e=new T.ExtrudeGeometry(s,{depth:.001,bevelEnabled:false});ray.add(new T.Mesh(e,rm))}
  // éclats projetés
  const N=90,ec=new T.InstancedMesh(new T.PlaneGeometry(.07,.11),new T.MeshBasicMaterial({side:T.DoubleSide}),N),q=new T.Object3D(),co=new T.Color(),pt=[];for(let i=0;i<N;i++){const a=Math.random()*6.28,v=1.2+Math.random()*3;pt.push([Math.cos(a)*v,1.5+Math.random()*3.4,1.5+Math.random()*2.5,Math.random()*6]);ec.setColorAt(i,co.set(['#ffd23a',o.col[1],'#ffffff','#f2b632'][i%4]))}ec.frustumCulled=false;ec.visible=false;scene.add(ec);
  let t=0,d=-1,s=0;const son=[[.02,'nav',1],[.35,'nav',1],[.7,'nav',1],[1.05,'hit_mid',.7],[1.75,'hit_hard',.5],[1.85,'whoosh',.9],[2.5,'fanfare',1],[2.6,'cheer3',.8]];
  return{scene,cam,get parti(){return d>=0},ouvrir(){if(d<0)d=0},update(dt,w,h){
    t+=dt;if(d>=0){d+=dt;while(s<son.length&&d>=son[s][0]){o.son(son[s][1],son[s][2]);s++}if(d>2.55&&o.fini){const f=o.fini;o.fini=null;f()}}const e=Math.max(0,d);
    dial.rotation.z=-aller(e,0,.33)*3.2+aller(e,.36,.68)*4.6-aller(e,.71,1.02)*2.4;vol.rotation.z=-aller(e,1.05,1.75)*Math.PI*1.6;for(const v of verrous)v.position.x=1.2-aller(e,1.45,1.78)*.2;
    const k=aller(e,1.85,2.9);porte.rotation.y=-k*2.05;const lu=aller(e,1.85,2.6);inter.color.set('#3a2506').lerp(co.set('#ffc94a'),lu);halo.material.opacity=lu*.95;halo.scale.setScalar(.8+lu*.3+Math.sin(t*3)*.03);rm.opacity=lu*.2;ray.rotation.z=t*.16;l3.intensity=lu*1.6;
    g.rotation.y=d<0?Math.sin(t*.8)*.13:g.rotation.y*Math.exp(-dt*6);g.position.x=d<0&&t%3.2<.35?Math.sin(t*70)*.012:0;
    ec.visible=e>1.95;if(ec.visible){const a=e-1.95;for(let i=0;i<N;i++){const [x,y,z,r]=pt[i];q.position.set(x*a*.8,Math.max(-1.64,y*a-2.3*a*a),z*a*.55);q.rotation.set(r+a*5,r*2+a*4,r);if(q.position.y<=-1.64)q.rotation.set(-1.57,0,r);q.updateMatrix();ec.setMatrixAt(i,q.matrix)}ec.instanceMatrix.needsUpdate=true}
    const a=w/h,z=(a<1?Math.max(6.4,4.35/a):6.3)-aller(e,0,1.1)*.5;cam.aspect=a;cam.position.set(0,a<1?.55:.35,z);cam.lookAt(0,a<1?.05:-.1,-.4);cam.updateProjectionMatrix()},
    dispose(){scene.traverse(m=>{if(m.isMesh){m.geometry.dispose();for(const x of[].concat(m.material)){x.map?.dispose();x.dispose()}}})}}}
