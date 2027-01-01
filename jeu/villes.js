// Ciel, lumière et décor de chaque étape du circuit.
import * as T from './three.js';
const day={t:'#3f8fdc',m:'#9bcdf2',h:'#dcecf6',hs:'#dcecff',hg:'#4a5a80',hi:1.7,sc:'#fff1da',si:3.1,sp:[9,16,7]};
export const SKY={9:day,0:{...day,t:'#5a8fc8',m:'#b9d2e6',h:'#e9eef2',sc:'#fff4e2'},1:{...day,t:'#2f93e6',m:'#8fd0f5',h:'#d9f0f8',si:3.4},
  2:{t:'#3a2a80',m:'#e8639c',h:'#ffc08a',hs:'#ffb6d6',hg:'#5a2f78',hi:1.75,sc:'#ffb070',si:3,sp:[-11,9,-6],fog:55,far:190},5:{...day,t:'#3a86d8',m:'#a8d3ef',h:'#f2ecdb',sc:'#ffeac4'},
  4:{t:'#4a90cf',m:'#c9dbe0',h:'#f6dfbd',hs:'#ffeed2',hg:'#9a5a36',hi:1.6,sc:'#ffdca6',si:3.4,sp:[10,13,6]},3:{...day,t:'#3a9ad0',m:'#a9dbe2',h:'#e6f4ea'},
  6:{t:'#050812',m:'#101b3c',h:'#2a3a66',hs:'#a9bcff',hg:'#26304c',hi:1.25,sc:'#f2f5ff',si:3.3,sp:[7,16,5],night:1,fog:60,far:260,ex:1.15},7:{...day,t:'#2c86dc',m:'#8ccaf2',h:'#dbeff6'}};
export function decor(g,th,{L,box,rnd}){
  const o=new T.Object3D(),q=(a,b)=>a+(b-a)*rnd(),add=(geo,m,x,y,z)=>{const k=new T.Mesh(geo,m);k.position.set(x,y,z);g.add(k);return k};
  const sol=(c,y=-.06)=>{const m=new T.Mesh(new T.PlaneGeometry(420,420),L(c));m.rotation.x=-Math.PI/2;m.position.y=y;g.add(m)};
  const mer=(c,z)=>{const m=add(new T.PlaneGeometry(420,130),new T.MeshLambertMaterial({color:c}),0,.05,z-65);m.rotation.x=-Math.PI/2};
  // façades à fenêtres, instanciées
  const tours=(list,wall,win,lit=0)=>{const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d');x.fillStyle=wall;x.fillRect(0,0,128,256);for(let j=0;j<16;j++)for(let i=0;i<8;i++){x.fillStyle=lit&&rnd()<lit?(rnd()<.7?'#ffdf9a':'#cfe4ff'):win;x.fillRect(i*16+4,j*16+4,8,9)}
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const M=lit?new T.MeshBasicMaterial({map:t}):new T.MeshLambertMaterial({map:t}),I=new T.InstancedMesh(new T.BoxGeometry(1,1,1),M,list.length),col=new T.Color();
    list.forEach(([x,z,w,h,d,k],i)=>{o.position.set(x,h/2,z);o.rotation.set(0,0,0);o.scale.set(w,h,d);o.updateMatrix();I.setMatrixAt(i,o.matrix);I.setColorAt(i,col.set(k||'#ffffff'))});I.frustumCulled=false;g.add(I)};
  const palmiers=n=>{const P=[];for(let i=0;i<n;i++){const s=i%2?1:-1;P.push(i<n*.4?[-22+i*(44/(n*.4))+q(-1,1),-22-q(0,4),q(7,10)]:[s*q(19,30),q(-22,10),q(7,11)])}
    const tr=new T.InstancedMesh(new T.CylinderGeometry(.14,.24,1,6),L('#8a6a48'),n),f=new T.BufferGeometry(),v=[],id=[];for(let i=0;i<6;i++){const u=i/5,w=.34*Math.sin(Math.PI*(.12+u*.86)),y=.55*Math.sin(u*2.1)-u*u*1.35;v.push(u*2.7,y,-w,u*2.7,y+.12,0,u*2.7,y,w);if(i){const a=(i-1)*3;id.push(a,a+3,a+1,a+1,a+3,a+4,a+1,a+4,a+2,a+2,a+4,a+5)}}
    f.setAttribute('position',new T.Float32BufferAttribute(v,3));f.setIndex(id);f.computeVertexNormals();const fe=new T.InstancedMesh(f,L('#3f8a3c',{side:T.DoubleSide}),n*9);let k=0;
    P.forEach(([x,z,h],i)=>{o.position.set(x,h/2,z);o.rotation.set(0,0,q(-.04,.04));o.scale.set(1,h,1);o.updateMatrix();tr.setMatrixAt(i,o.matrix);for(let j=0;j<9;j++){o.position.set(x,h,z);o.rotation.set(0,j*.7+i,q(-.15,.25));const s=q(.85,1.15);o.scale.set(s,s,s);o.updateMatrix();fe.setMatrixAt(k++,o.matrix)}});for(const m of[tr,fe]){m.frustumCulled=false;g.add(m)}};
  const monts=(c,n,z,h,neige)=>{for(let i=0;i<n;i++){const x=-95+i*(190/(n-1))+q(-6,6),r=q(18,28),k=q(h*.65,h);add(new T.ConeGeometry(r,k,7),L(c),x,k/2-1,z+q(-8,8)).rotation.y=q(0,6);if(neige)add(new T.ConeGeometry(r*.42,k*.42,7),L('#f6f8fb'),x,k*.79-.8,g.children.at(-1).position.z)}};
  const barre=(a,b,r,m)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),k=add(new T.BoxGeometry(r,A.distanceTo(B),r),m,...A.clone().add(B).multiplyScalar(.5).toArray());k.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());return k};
  const C=th.id;
  if(C===9){sol('#5f8f5a');return}
  if(C===0){sol('#7f9a72');const B=[];for(let i=0;i<22;i++)B.push([-60+i*5.7,-44-q(0,6),5.5,q(11,14),7,'#efe6d3']);for(const s of[-1,1])for(let i=0;i<8;i++)B.push([s*q(34,40),-30+i*8,8,q(11,14),7.6,'#ece2cd']);tours(B,'#efe7d6','#6b7a8c');const rf=L('#56606e');for(const b of B)box(b[2],1.3,b[4]*.9,rf,b[0],b[3]+.6,b[1],g);
    // grande tour de fer
    const fe=L('#7b5f49'),bx=-9,bz=-62,w=y=>7.6*Math.exp(-y/15.5)+.35;for(const sx of[-1,1])for(const sz of[-1,1])for(let y=0;y<46;y+=3.3)barre([bx+sx*w(y),y,bz+sz*w(y)],[bx+sx*w(y+3.3),y+3.3,bz+sz*w(y+3.3)],Math.max(.35,1.15-y*.02),fe);
    for(let y=3.3;y<46;y+=3.3){const a=w(y),b=w(y+3.3);for(const s of[-1,1]){barre([bx-a,y,bz+s*a],[bx+b,y+3.3,bz+s*b],.22,fe);barre([bx+a,y,bz+s*a],[bx-b,y+3.3,bz+s*b],.22,fe)}}
    for(const [y,k] of[[9.5,1.25],[19,1.2],[43,1.9]])box(w(y)*2*k,.9,w(y)*2*k,fe,bx,y,bz,g);barre([bx,46,bz],[bx,54,bz],.4,fe);return}
  if(C===1){sol('#6fae62');mer('#3fb2cf',-60);palmiers(34);const B=[];for(let i=0;i<14;i++)B.push([-52+i*8+q(-1,1),-40-q(0,8),6.5,q(4,7),6,['#fff6e6','#ffe3cf','#fdf1d2'][i%3]]);tours(B,'#ffffff','#7fb4c9');const r=L('#d4714e');for(const b of B){const k=add(new T.ConeGeometry(5.4,2,4),r,b[0],b[3]+1,b[1]);k.rotation.y=Math.PI/4}return}
  if(C===2){sol('#c98a7c');mer('#c85f9a',-70);palmiers(36);const B=[];for(let i=0;i<22;i++)B.push([-66+i*6.2+q(-1,1),-48-q(0,14),q(4.5,6.5),q(14,36),6,['#ffb3c9','#ffd0b5','#d8a8e8','#9fdce6'][i%4]]);tours(B,'#ffffff','#5c4a86',0);add(new T.CircleGeometry(13,40),new T.MeshBasicMaterial({color:'#ffe08a',fog:false}),18,16,-130);
    const ne=['#4de0f2','#ff4fa0','#ffe14d'].map(c=>new T.MeshBasicMaterial({color:c}));B.forEach((b,i)=>{if(i%2)box(b[2]+.1,.35,b[4]+.1,ne[i%3],b[0],b[3]*.86,b[1],g)});return}
  if(C===5){sol('#cdb98c');mer('#3d9ac8',-95);palmiers(26);monts('#b5a279',6,-120,30);const hill=add(new T.ConeGeometry(34,17,18),L('#9b9a5e'),-20,7,-66),st=L('#d8b57e');for(const [x,y,w,h] of[[-30,13,7,7],[-22,15.5,9,6],[-13,14,7,7],[-5,11,8,5]]){box(w,h,5,st,x,y,-55,g);for(let i=0;i<w;i+=1.4)box(.7,.8,5.1,st,x-w/2+.5+i,y+h/2+.35,-55,g)}
    const B=[];for(let i=0;i<20;i++)B.push([-60+i*6.4+q(-1,1),-38-q(0,7),5.4,q(5,10),6,['#ffffff','#fff3df','#f7dcc4'][i%3]]);tours(B,'#ffffff','#7a8fa6');return}
  if(C===4){sol('#d9a06a');monts('#9b8a86',11,-130,38,1);palmiers(38);const o1=L('#c9744a'),o2=L('#b5623b');box(110,6.5,2,o1,0,3.2,-37,g);for(let x=-54;x<=54;x+=2.2)box(1.1,1,2.1,o1,x,7,-37,g);for(let x=-48;x<=48;x+=16)box(4,9,3.4,o2,x,4.5,-37,g);
    box(5,24,5,o2,-14,12,-46,g);box(6,.7,6,o1,-14,24,-46,g);box(2.8,5,2.8,o2,-14,27,-46,g);add(new T.SphereGeometry(1.4,12,8),L('#d9b25a'),-14,30.2,-46);const ze=L('#1f8a84');box(5.1,1.4,5.1,ze,-14,21.5,-46,g);for(const y of[8,14])box(1.4,2.6,5.1,ze,-14,y,-46,g);
    box(13,12,4,o1,16,6,-38,g);const ar=add(new T.CircleGeometry(3,20,0,Math.PI),new T.MeshBasicMaterial({color:'#5a2c1c'}),16,5.5,-35.9);box(6,5.5,.1,new T.MeshBasicMaterial({color:'#5a2c1c'}),16,2.75,-35.9,g);return}
  if(C===3){sol('#c7c08e');mer('#3ba7a8',-34);monts('#3f8a5c',9,-135,30);palmiers(32);const B=[];for(let i=0;i<14;i++)B.push([-62+i*9.4,-92-q(0,10),6,q(10,26),6,['#e8f4f2','#cfe6ea'][i%2]]);tours(B,'#ffffff','#5f8b9a');
    // pont du dragon
    const or=L('#f0b429'),pts=[];for(let i=0;i<=60;i++){const x=-52+i*1.7;pts.push(new T.Vector3(x,9+Math.sin(i*.33)*5.5,-52))}const cv=new T.CatmullRomCurve3(pts);add(new T.TubeGeometry(cv,120,1.15,8),or,0,0,0);for(let i=2;i<58;i++){const p=pts[i],k=add(new T.ConeGeometry(.5,1.6,4),L('#e2562b'),p.x,p.y+1.7,p.z);k.rotation.y=.8}
    const h=pts[60];add(new T.SphereGeometry(2.1,10,8),or,h.x+1,h.y+.6,-52).scale.set(1.5,1,1);box(3.4,.9,1.8,or,h.x+4.2,h.y+.2,-52,g);for(const s of[-1,1]){barre([h.x,h.y+2,-52+s],[h.x-3,h.y+5,-52+s*1.8],.4,or);add(new T.SphereGeometry(.45,8,6),L('#ffffff'),h.x+2,h.y+1.6,-52+s*1.3)}
    box(130,.9,6,L('#dfe6e8'),0,4.4,-52,g);for(let x=-56;x<=56;x+=14)box(1.6,4.4,5,L('#c4cdd0'),x,2.2,-52,g);return}
  if(C===6){sol('#151a26');const B=[];for(let i=0;i<30;i++)B.push([-78+i*5.4+q(-1,1),-46-(i%3)*12-q(0,6),q(5,7.5),q(22,62),7]);for(const s of[-1,1])for(let i=0;i<9;i++)B.push([s*q(36,46),-32+i*8,8,q(18,44),7]);tours(B,'#1b2338','#0e1424',.42);const ge=new T.MeshBasicMaterial({color:'#aebfe8'});box(6,70,6,ge.clone(),9,35,-80,g).material.color.set('#36456e');box(4,9,4,ge,9,74,-80,g);barre([9,78,-80],[9,92,-80],.6,ge);
    const ad=['#ff3f6e','#39b6ff','#ffd23a','#6cf0a8'].map(c=>{const m=new T.MeshBasicMaterial({color:c});m.userData.keep=1;return m});for(let i=0;i<12;i++)box(q(2,4),q(3,7),.3,ad[i%4],-44+i*8,q(9,20),-39.4,g);return t=>{ad.forEach((m,i)=>{m.color.setHSL([.96,.55,.13,.42][i],1,.3+.1*Math.sin(t*2.2+i*1.7))})}}
  if(C===7){sol('#6f9f63');mer('#2f86b8',-34);const ac=L('#6c7680');const N=34,X=i=>-46+i*(92/N),u=i=>20*(1-((i-N/2)/(N/2))**2)+4,lo=i=>15*(1-((i-N/2)/(N/2))**2)+1;for(let i=0;i<N;i++)for(const z of[-74,-79]){barre([X(i),u(i),z],[X(i+1),u(i+1),z],.7,ac);barre([X(i),lo(i),z],[X(i+1),lo(i+1),z],.7,ac);barre([X(i),lo(i),z],[X(i),u(i),z],.3,ac);if(lo(i)>6.5)barre([X(i),6,z],[X(i),lo(i),z],.2,ac)}
    box(150,1,7,ac,0,6,-76.5,g);const py=L('#d2bf9c');for(const s of[-1,1])for(const z of[-72,-81])box(5,19,3,py,s*48,9.5,z,g);
    const vo=L('#f7f5ee',{side:T.DoubleSide});for(const [x,s,d] of[[24,8,1],[30,6.6,1],[36,5,1],[17,5.6,-1],[43,4,-1]]){const k=add(new T.SphereGeometry(s,16,12,0,Math.PI,0,Math.PI/2),vo,x,2,-56);k.scale.set(.75,1.25,.8);k.rotation.set(0,d*Math.PI/2+.25,0)}box(36,2,13,L('#c9b291'),29,1,-56,g);return}
}
