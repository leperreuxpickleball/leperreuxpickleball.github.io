// Écrans, commandes tactiles, son, caméra et boucle de jeu.
import * as T from './three.js';
import {Player,padIcon,photosShoes,cbin,loadAnim,clamp,lerp} from './player.js';
import {PADS,MARQUES,KITS,SHOES,TOPS,BOTS,ACCS,LENS,CAST,CITIES,CENTRE,CATS,SPONSORS,CONTACT,INSCRIPTION,LOGO_SCORE,PUB_RALENTI,PRIX,CADEAU,OBJECTIFS,ACHATS} from './data.js';
import {priveHTML} from './prive.js';
import {PEAUX,CHEVEUX,YEUX,CURS,FACES,LOOK0} from './look.js';
import {PAYS,nomPays,fl as drapeau} from './pays.js';
import {stadium} from './stadium.js';
import {drapeaux,langue,choisir,manque} from './langue.js';
import {Match} from './match.js';
import {SERIES,motif} from './secrets.js';
import {coffre} from './coffre.js';
const $=i=>document.getElementById(i),img=u=>new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=u});
const auto=location.hash==='#demo';

/* ---------- Profil et sauvegarde ---------- */
const DEF={v:3,mine:LOOK0,me:101,mate:100,top:'tee',bot:0,haut:0,bas:0,chau:0,shoe:0,pad:0,acc:'',lens:-1,pts:5,aide:2,vue:2,mus:true,fx:true,tips:0,coins:200,xp:0,lvl:1,sp:0,att:{v:0,p:0,c:0},
  jour:null,own:{villes:[],pads:[0],hauts:[0,1],bass:[0,1],chaus:[0,1],shoes:SHOES.flatMap((s,i)=>s.prix?[]:[i]),accs:[''],luns:[],cast:[0,3,8,14]},cups:{},stats:{},claim:{},cup:null,trained:false,pieces:1,eco:1,quick:{city:0,cat:0,mode:'s'},mode:'s'};
let S=structuredClone(DEF);try{const q=JSON.parse(localStorage.getItem('pwt-3')||'{}');S={...S,...q,own:{...S.own,...q.own},att:{...S.att,...q.att},aide:q.aide||(q.assist===false?3:2),mine:{f:{...LOOK0.f,...q.mine?.f},m:{...LOOK0.m,...q.mine?.m}}}}catch{}
if(S.sound===false)S.mus=S.fx=false;delete S.sound;
PADS.forEach((p,i)=>{if(p.libre&&!S.own.pads.includes(i))S.own.pads.push(i)});
// Anciennes parties. Villes : celles ouvertes par une victoire le restent. Tenues complètes : chacune devient un haut, un bas et des chaussettes
{let q0={};try{q0=JSON.parse(localStorage.getItem('pwt-3')||'{}')||{}}catch{}
if(q0.own)for(const q of[S,S.avant]){if(!q?.own)continue;
  if(!q0.eco&&q.cups&&q.own.villes){const o=[0,2,3,6,10,11,12,13,14,15];for(const k in q.cups){const [v,c]=k.split('-').map(Number),n=o[o.indexOf(v)+1];for(const x of[v,c===0&&v!==16?n:undefined])if(x&&!q.own.villes.includes(x))q.own.villes.push(x)}}
  if(!q.own.luns||typeof q.lens==='boolean'){q.own.luns??=[];if(q.own.lens===true&&!q.own.luns.includes(0))q.own.luns.push(0);delete q.own.lens;if(typeof q.lens==='boolean')q.lens=q.lens?0:-1}
  if(q===S&&q0.own.lens===true&&!q.own.luns.includes(0))q.own.luns.push(0);
  if(!q0.pieces){const l=q.own.kits||[0,1];for(const k of['hauts','bass','chaus'])q.own[k]=[...l];q.haut=q.bas=q.chau=q.kit||0;delete q.own.kits;delete q.kit}}}
const toutAvoir=()=>({villes:CITIES.map(c=>c.id),pads:PADS.map((_,i)=>i),hauts:KITS.map((_,i)=>i),bass:KITS.map((_,i)=>i),chaus:KITS.map((_,i)=>i),shoes:SHOES.map((_,i)=>i),accs:ACCS.map(q=>q.id),luns:LENS.map((_,i)=>i),cast:CAST.map(p=>p.id)});
if(S.tout)S.own=toutAvoir();
const verres=i=>LENS[i]&&{verre:LENS[i].c,monture:LENS[i].m,clair:LENS[i].o||1};
// Accessoire porté : type de modèle, et couleur pour ceux des coffres
const accO=id=>{const q=ACCS.find(q=>q.id===id);return q?.t?{acc:q.t,accC:q.c}:{acc:id}};
// Tenue portée : q remplace une pièce, ou toutes avec q.kit
const tenue=(q={})=>{const h=KITS[q.kit??q.haut??S.haut],b=KITS[q.kit??q.bas??S.bas];return{a:h.a,b:h.b,c:h.c,t:h.t,m:h.m,bm:b.m,d:b.d,e:b.b,f:b.c,s:KITS[q.kit??q.chau??S.chau].s}};
SHOES.forEach((s,i)=>{if(!s.prix&&!S.own.shoes.includes(i))S.own.shoes.push(i)});if(!SHOES[S.shoe])S.shoe=0;
const save=()=>{S.vu=Date.now();try{localStorage.setItem('pwt-3',JSON.stringify(S))}catch{}};
// Joueurs créés par l'utilisateur : 100 = joueuse, 101 = joueur
const MINE=[['f',100,'Ma joueuse','skirt'],['m',101,'Mon joueur','short']].map(([sex,id,first,bot])=>({id,sex,first,top:'tee',bot,c:'#2a63d8',d:'Votre création.',get name(){return S.mine[sex].first},get pays(){return S.mine[sex].pays},get gauche(){return!!S.mine[sex].gauche},get look(){return S.mine[sex]}}));
let MP={};try{MP=JSON.parse(localStorage.getItem('pwt-faces')||'{}')}catch{}
const who=id=>MINE.find(p=>p.id===id)||CAST.find(p=>p.id===id),me=()=>who(S.me),city=id=>id===CENTRE.id?CENTRE:CITIES.find(c=>c.id===id),open=c=>S.tout||!!c.libre||S.own.villes.includes(c.id);
// Petit drapeau d'un joueur
const fl=c=>drapeau(c,langue()==='en');
const drap=c=>!c.p?'':`<img class="dr" src="d/drap_${c.p}.png" alt="${c.pays}">`,lieu=c=>`${c.n} ${drap(c)}`;
const need=()=>100+S.lvl*50,MODES=[['s','Simple'],['d','Double'],['x','Mixte']],ROUNDS=['1/8','1/4','1/2','Finale'];
function mates(mode){const m=me();return[...MINE,...CAST].filter(p=>p!==m&&(p.look||S.own.cast.includes(p.id))&&(mode==='x'?p.sex!==m.sex:p.sex===m.sex))}
const mate=mode=>mates(mode).find(p=>p.id===S.mate)||mates(mode)[0];
// Tableau : toujours le même pour une ville et un format donnés
const LOCAL={f:['Lambert','Moreau'],m:['Petit','Garnier']};
function bracket(cid,mode){
  const M=me(),T2=mode==='s'?null:mate(mode);let r=cid*97+mode.charCodeAt(0)*13+5;const rn=()=>(r=(r*16807)%2147483647)/2147483647,sh=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rn()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const P=s=>sh(CAST.filter(p=>p.sex===s&&p!==M&&p!==T2)),str=(a,b)=>(a.price||0)-(b.price||0);
  if(mode==='s')return P(M.sex).slice(0,4).sort(str).map(p=>({ids:[p.id],names:[p.name]}));
  if(mode==='x'){const a=P('f').slice(0,4).sort(str),b=P('m').slice(0,4).sort(str);return a.map((p,i)=>({ids:[p.id,b[i].id],names:[p.name,b[i].name]}))}
  const a=P(M.sex).slice(0,6).sort(str),pr=[[0,1],[2,3],[4,5]].map(([i,j])=>({ids:[a[i].id,a[j].id],names:[a[i].name,a[j].name]}));return[{ids:[a[4].id,a[1].id],names:LOCAL[M.sex],club:true},...pr];
}
// Open (premier niveau) : adversaires nettement plus accessibles ; Pro et Élite inchangés
const level=(c,cat,mode,r)=>cat?Math.min(1.2,c.lvl+CATS[cat].add+(mode==='s'?.2:0)+r*(.11+cat*.02)):c.lvl*.5+(mode==='s'?.06:0)+r*.07;

/* ---------- Rendu ---------- */
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
let dpr=Math.min(devicePixelRatio||1,2);const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.25,320);
// iPhone, jeu installé : la hauteur annoncée oublie parfois la barre d'état et laisse une bande vide en bas. On dessine jusqu'au bord.
const bas=()=>{const d=navigator.standalone&&innerHeight>innerWidth?self.screen.height-innerHeight:0;return d>0&&d<90?d:0},HT=()=>innerHeight+bas();
function size(){const w=innerWidth,h=HT();$('c').style.height=h+'px';R.setPixelRatio(dpr);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}addEventListener('resize',size);size();for(const d of[300,1200])setTimeout(size,d);
let crest,stad,stadId=-1,ballM,ballS,trail,ring,mark;
function props(){
  const c=document.createElement('canvas');c.width=128;c.height=64;const x=c.getContext('2d');x.fillStyle='#e6f23a';x.fillRect(0,0,128,64);x.fillStyle='#5d6a10';for(let j=0;j<4;j++)for(let i=0;i<8;i++){x.beginPath();x.ellipse(i*16+(j%2)*8+4,10+j*15,3.2,3.2,0,0,7);x.fill()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;ballM=new T.Mesh(new T.SphereGeometry(.07,20,14),new T.MeshStandardMaterial({map:t,roughness:.5,emissive:'#7c8a10',emissiveIntensity:.5}));ballM.castShadow=true;scene.add(ballM);
  ballS=new T.Mesh(new T.CircleGeometry(.1,20),new T.MeshBasicMaterial({color:'#04102c',transparent:true,opacity:.45,depthWrite:false}));ballS.rotation.x=-Math.PI/2;scene.add(ballS);
  trail=new T.InstancedMesh(new T.SphereGeometry(.05,8,6),new T.MeshBasicMaterial({color:'#f3ff7a',transparent:true,opacity:.35,depthWrite:false}),9);trail.frustumCulled=false;scene.add(trail);trail.h=[];
  ring=new T.Group();const mk=(a,b,c,o,th)=>{const m=new T.Mesh(new T.RingGeometry(a,b,40,1,0,th??Math.PI*2),new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;return m};
  ring.base=mk(.42,.5,'#ffffff',.75);ring.ch=mk(.52,.64,'#ffd23a',.95,.01);ring.add(ring.base,ring.ch);ring.position.y=.012;scene.add(ring);
  mark=mk(.16,.24,'#ffd23a',.9);mark.position.y=.014;scene.add(mark);show(false)}
function show(v){for(const o of[ballM,ballS,trail,ring,mark])o.visible=v}

/* ---------- Son ---------- */
let AC,bufs={},mus=null,musN,amb;const SFX=['bounce','cheer1','cheer2','cheer3','fanfare','hit_hard','hit_mid','hit_soft','nav','net','ok','ooh','whoosh','back'];
async function dec(n){if(bufs[n])return bufs[n];const b=await(await fetch(`d/${n}.mp3`)).arrayBuffer();return bufs[n]=await AC.decodeAudioData(b)}
function volumes(){if(AC){AC.m.gain.value=S.mus?1:0;AC.g.gain.value=S.fx?1:0}}
function unlock(){if(!AC){const C=self.AudioContext||self.webkitAudioContext;if(!C)return;AC=new C();AC.m=AC.createGain();AC.g=AC.createGain();AC.m.connect(AC.destination);AC.g.connect(AC.destination);volumes();SFX.forEach(n=>dec(n).catch(()=>{}));music(musN||'m_menu')}if(AC.state!=='running')AC.resume?.()}
function snd(n,v=1){if(/cheer|ooh/.test(n)&&city(stadId)?.salle)return;if(!AC||!bufs[n]||AC.state!=='running')return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=bufs[n];if(/hit|bounce/.test(n))s.playbackRate.value=.94+Math.random()*.12;g.gain.value=v;s.connect(g).connect(AC.g);s.start()}
async function loop(n,v){const b=await dec(n),s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.loop=true;g.gain.value=v;s.connect(g).connect(/^m_/.test(n)?AC.m:AC.g);s.start();return{stop(){g.gain.setTargetAtTime(0,AC.currentTime,.3);s.stop(AC.currentTime+1.5)}}}
async function music(n){musN=n;if(!AC)return;mus?.stop();mus=null;amb?.stop();amb=null;try{const m=await loop(n,n==='m_match'?.16:.4);if(musN!==n)return m.stop();mus=m;if(n==='m_match'&&!amb&&!city(stadId)?.salle)amb=await loop('l_crowd',.35)}catch{}}
addEventListener('pointerdown',unlock,true);addEventListener('pointerup',unlock,true);

/* ---------- Stades ---------- */
function sponsorLed(ct){const l=[...(ct.marque?[{n:ct.t},{n:ct.marque.n}]:[]),...SPONSORS.filter(s=>s.led)];if(!l.length)return null;const c=document.createElement('canvas'),W=1024;c.width=W;c.height=128;const x=c.getContext('2d');x.fillStyle='#0b2350';x.fillRect(0,0,W,128);x.fillStyle='#fff';x.font='74px Titre';x.textBaseline='middle';const t=l.map(s=>s.n.toUpperCase()).join('   •   ')+'   •   ',w=x.measureText(t).width,n=Math.max(1,Math.round(W/w));x.save();x.scale(W/(w*n),1);for(let i=0;i<n;i++)x.fillText(t,i*w,70);x.restore();return c}
// Panneaux des ralentis : la marque deux fois par longueur de panneau, pour qu'elle tienne entière à l'écran
let pubArt=null,pubDe=null;async function prepPub(c){const p={...PUB_RALENTI,...c.pub};pubDe=p;const e=document.createElement('canvas');e.width=1024;e.height=128;const x=e.getContext('2d');x.fillStyle=p.fond;x.fillRect(0,0,1024,128);let im=null;if(p.img)try{im=await img(p.img)}catch{}
  const t=(p.n||(im?'':p.vide)).toUpperCase();x.font='92px Titre';x.textBaseline='middle';const ih=100,iw=im?Math.min(300,im.width/im.height*ih):0,tw=t?x.measureText(t).width:0,g=iw&&tw?22:0,k=Math.min(1,460/(iw+g+tw));for(const cx of[256,768]){x.save();x.translate(cx-(iw+g+tw)*k/2,64);x.scale(k,1);if(im){const h=Math.min(ih,iw*im.height/im.width);x.drawImage(im,0,-h/2,iw,h)}x.fillStyle=p.texte;x.fillText(t,iw+g,6);x.restore()}
  pubArt=im||t?e:null;const d=$('rpub');d.replaceChildren();d.hidden=!pubArt;if(pubArt){d.append(el('small','','Ralenti présenté par'));if(im){const i=new Image();i.src=p.img;i.alt=p.n;d.append(i)}if(!im||p.n)d.append(el('b','',''));const b=d.querySelector('b');if(b)b.textContent=p.n||p.vide}}
// Position exacte dans l'enregistrement, entre deux images
const vue=(r,q)=>{if(!q.i)return 0;const a=r[q.i-1].t,b=r[q.i].t;return q.i-1+clamp((q.t-a)/Math.max(1e-4,b-a))};
function finRP(){RP=null;stad.bout(false);stad.pub(null);$('rep').hidden=true;$('hud').classList.remove('rp')}
let goT=0;async function setCity(id){if(stadId===id)return;const k=++goT,s=await stadium(scene,city(id),sponsorLed(city(id)));if(k!==goT){s.dispose();return}stad?.dispose();stad=s;stadId=id;R.toneMappingExposure=s.expo}

/* ---------- Aperçu du joueur ---------- */
const F0={age:'',pseudo:'',mail:'',news:false,offres:false,code:''};let F={...F0};
let pv=[],pvTok=0,pvYaw=.25,drag=null;
const spec=p=>({id:p.look?p.look.face:p.id,look:p.look&&{...p.look},who:p.id,pays:p.pays,gauche:!!p.gauche,sex:p.sex,top:S.top,bot:BOTS[p.sex][S.bot].slice(0,2),kit:tenue(),shoe:S.shoe,pad:p.id===S.me?S.pad:0,name:p.name,...accO(S.acc),lens:S.lens>=0&&p.id===S.me,lensC:verres(S.lens)});
let pvWant='';async function preview(list){const k=++pvTok,at=page==='look';pvWant=list.map(p=>p.id)+(at?'a':'');const n=await Promise.all(list.map(p=>Player.load(at?{...spec(p),acc:'',lens:false}:spec(p),crest)));if(k!==pvTok){n.forEach(p=>p.dispose());return}pv.forEach(p=>p.dispose());pv=n;n.forEach((p,i)=>{scene.add(p.root);p.x=n.length>1?(i?.52:-.52):0;p.z=3.2;p.yaw=n.length>1?(i?-.22:.22):pvYaw;p.emote('idle',true);p.ew=1;p.update(.016);if(p.o.look&&!MP[p.o.who])portrait(p)})}
// Photo du visage pour les listes
function portrait(p){const hid=[],bg=scene.background,env=scene.fog,c2=new T.PerspectiveCamera(20,R.domElement.width/R.domElement.height,.1,50),y0=p.yaw;p.yaw=.2;p.emote('idle',true);p.update(0);p.root.updateMatrixWorld(true);
  const mien=new Set();p.root.traverse(o=>mien.add(o));scene.traverse(o=>{if((o.isMesh||o.isPoints||o.isSprite)&&o.visible&&!mien.has(o)){hid.push(o);o.visible=false}});
  const e=yeux(p),H=R.domElement.height,W=R.domElement.width,cw=Math.min(W,H)*.8,ch=cw;scene.background=new T.Color('#bfe0f7');scene.fog=null;c2.position.set(e.x,e.y-.02,e.z+2.2*Math.max(1,H/W));c2.lookAt(e.x,e.y-.045,e.z);c2.updateMatrixWorld();
  R.render(scene,c2);const c=document.createElement('canvas');c.width=148;c.height=164;const span=2*Math.tan(10*Math.PI/180)*2.2*Math.max(1,H/W),k=H/span,sh=.37*k,sw=sh*148/164;c.getContext('2d').drawImage(R.domElement,(W-sw)/2,(H-sh)/2,sw,sh,0,0,148,164);{const x=c.getContext('2d'),D=x.getImageData(0,0,148,164),d=D.data,b=[d[0],d[1],d[2]];for(let i=0;i<d.length;i+=4)if(Math.abs(d[i]-b[0])+Math.abs(d[i+1]-b[1])+Math.abs(d[i+2]-b[2])<14)d[i+3]=0;x.putImageData(D,0,0)}
  MP[p.o.who]=c.toDataURL('image/webp',.85);try{localStorage.setItem('pwt-faces',JSON.stringify(MP))}catch{}
  for(const o of hid)o.visible=true;scene.background=bg;scene.fog=env;p.yaw=y0}
function yeux(p){const r=p.rep,v=r?new T.Vector3(0,(r.L[1]+r.R[1])/2,(r.L[2]+r.R[2])/2):new T.Vector3(0,p.J[4].y+.1,p.J[4].z+.06);v.sub(p.J[4]).applyQuaternion(p.G[4]).add(p.P[4]).multiplyScalar(p.ech).applyAxisAngle(new T.Vector3(0,1,0),p.yaw);v.x+=p.x;v.y+=p.y;v.z+=p.z;return v}
$('c').addEventListener('pointerdown',e=>{if(screen==='setup'&&pv.length===1)drag=[e.pointerId,e.clientX,pv[0].yaw]});addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag[0]&&pv.length===1)pv[0].yaw=pvYaw=drag[2]+(e.clientX-drag[1])*.012});for(const q of['pointerup','pointercancel'])addEventListener(q,e=>{if(drag?.[0]===e.pointerId)drag=null})
function clearPv(){pvWant='';pvTok++;pv.forEach(p=>p.dispose());pv=[]}

/* ---------- Écrans ---------- */
let screen='title',M=null,paused=false,tipT=0,page='hub',arg=null,tab=0,ltab=0,brand=null,RP=null;
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e};
const btn=(on,html,f,c='')=>{const b=el('button','k '+c,html);b.setAttribute('aria-pressed',on);b.onclick=()=>{snd('nav',.6);f()};return b};
const grid=(c,...k)=>{const d=el('div','cards '+c);d.append(...k);return d},lab=t=>el('div','lab',t);
const seg=(list,cur,f)=>grid(list.length>2?'s3':'two',...list.map(([i,n])=>btn(cur===i,n,()=>{f(i);save();go(page,arg)})));
const face=id=>`<img src="${MP[id]||`d/face${who(id).look?who(id).look.face:id}.webp`}" alt="">`,coins=n=>`<span class="co">${n}</span>`;
function buy(price,f){if(S.coins<price){snd('back');dialog(`<h2>Il manque ${price-S.coins} pièces</h2><p>Prenez le cadeau du jour et relevez les défis.</p>`,[['Obtenir des pièces',()=>go('pieces')],['Fermer',()=>{},1]]);return}S.coins-=price;f();save();snd('fanfare',.6);go(page,arg)}
// Objet à gagner : on rappelle comment, ou on le débloque avec des pièces
// Fiche d'une raquette : grand visuel, caractéristiques, prix
const barres=q=>`<div class="bar">Vitesse<i style="--v:${q.pow*100}%"></i>Contrôle<i style="--v:${q.ctl*100}%"></i>Tolérance<i style="--v:${q.rea*100}%"></i></div>`;
const visuel=(i,k=3)=>{const c=el('div','rq');padIcon(i,crest,k).then(v=>{v.setAttribute('role','img');v.setAttribute('aria-label','Raquette '+PADS[i].n);c.append(v)});return c};
function fiche(i){const q=PADS[i],mq=MARQUES.find(b=>b.id===q.m).n;dialog(`<h2>${mq} ${q.n}</h2><p>${q.d.split('. ')[0].replace(/\.$/,'')}.</p>${barres(q)}<p>À gagner : ${city(q.win).t} ${drap(city(q.win))}</p>`,[[`Débloquer : ${q.prix} pièces`,()=>buy(q.prix,()=>{S.own.pads.push(i);S.pad=i})],['Je vais la gagner',()=>{},1]]);$('db').firstElementChild.after(visuel(i))}
// Photo d'un vêtement ou d'un accessoire, prise par le jeu sur le modèle du joueur, puis gardée en mémoire
const PH={};let fileP=Promise.resolve();
function cliche(p,mats,yaw,tete){const c2=new T.PerspectiveCamera(20,R.domElement.width/R.domElement.height,.1,50),W=R.domElement.width,H=R.domElement.height,bg=scene.background,fo=scene.fog,hid=[],mien=new Set();p.yaw=yaw;p.emote('idle',true);p.ew=1;p.update(.001);p.root.updateMatrixWorld(true);
  p.root.traverse(o=>{if(o.isMesh&&mats.some(n=>p.mats[n]===o.material))mien.add(o)});scene.traverse(o=>{if((o.isMesh||o.isPoints||o.isSprite)&&o.visible&&!mien.has(o)){hid.push(o);o.visible=false}});
  const e=yeux(p),d=(tete?1.9:4.6)*Math.max(1,H/W),y=tete?e.y+.03:1.02;scene.background=new T.Color('#bfe0f7');scene.fog=null;c2.position.set(p.x,y+(tete?.08:0),p.z+d);c2.lookAt(p.x,y,p.z);c2.updateMatrixWorld();R.render(scene,c2);
  const S0=Math.min(W,H),n=Math.min(700,S0),c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(R.domElement,(W-S0)/2,(H-S0)/2,S0,S0,0,0,n,n);for(const o of hid)o.visible=true;scene.background=bg;scene.fog=fo;
  const D=x.getImageData(0,0,n,n),q=D.data,k=[q[0],q[1],q[2]];let a=n,b=n,u=0,v=0;for(let i=0;i<n*n;i++){const j=i*4;if(Math.abs(q[j]-k[0])+Math.abs(q[j+1]-k[1])+Math.abs(q[j+2]-k[2])<12){q[j+3]=0;continue}const X=i%n,Y=i/n|0;if(X<a)a=X;if(X>u)u=X;if(Y<b)b=Y;if(Y>v)v=Y}x.putImageData(D,0,0);
  const r=document.createElement('canvas');r.width=Math.max(1,u-a+1);r.height=Math.max(1,v-b+1);if(u>a)r.getContext('2d').drawImage(c,-a,-b);return r}
// quoi : {kit:i} (face et dos) ou {acc:'cap'} ou {lens:1}
function photo(quoi){const p=me(),k=JSON.stringify([quoi,p.id,p.name,S.top,S.bot,S.haut,S.bas,S.chau,p.look?.face]);return PH[k]??=fileP=fileP.catch(()=>{}).then(async()=>{const tete=quoi.acc||quoi.lens!==undefined,o=spec(p);delete o.look;o.id=p.look?p.look.face:p.id;o.kit=tenue(quoi);delete o.accC;Object.assign(o,accO(quoi.acc||''));o.lens=quoi.lens!==undefined;o.lensC=verres(quoi.lens);const q=await Player.load(o,crest);scene.add(q.root);q.x=0;q.z=3.2;const r=tete?[cliche(q,o.lens?['lens','mont']:[o.acc],.5,true)]:(l=>[cliche(q,l,.35),cliche(q,l,Math.PI-.25)])(quoi.kit!==undefined?['top','bot']:quoi.haut!==undefined?['top']:['bot','under']);q.dispose();return r})}
// Chaussettes : dessinées entières, car le modèle n'en a que la partie qui dépasse de la chaussure
function paire(kk){const col=kk.s;const c=document.createElement('canvas');c.width=640;c.height=500;const x=c.getContext('2d'),P=new Path2D('M64 10C84 6 108 6 128 10C128 58 121 92 126 122C130 143 158 153 192 166C226 179 240 190 238 206C236 222 218 226 190 226C150 227 104 228 80 218C55 207 52 184 57 158C65 112 66 62 64 10Z');
  const une=(dx,dy,k)=>{x.save();x.translate(dx,dy);x.scale(k,k);x.save();x.shadowColor='#0b235055';x.shadowBlur=22;x.shadowOffsetY=10;x.fillStyle=col;x.fill(P);x.restore();x.clip(P);
    if(kk.m){x.save();x.beginPath();x.rect(0,126,300,140);x.clip();x.fillStyle=kk.a;x.fillRect(0,126,300,140);motif(x,300,260,kk.m,kk.b,kk.c,.42);x.restore()}
    let g=x.createLinearGradient(50,0,140,0);g.addColorStop(0,'#0b143a70');g.addColorStop(.28,'#0b143a10');g.addColorStop(.55,'#ffffff40');g.addColorStop(.8,'#0b143a08');g.addColorStop(1,'#0b143a50');x.fillStyle=g;x.fillRect(40,0,91,135);
    g=x.createLinearGradient(0,130,0,236);g.addColorStop(0,'#ffffff00');g.addColorStop(.35,'#ffffff38');g.addColorStop(.7,'#0b143a10');g.addColorStop(1,'#0b143a78');x.fillStyle=g;x.fillRect(40,130,210,110);
    x.lineWidth=1.1;x.strokeStyle='#0b143a1c';for(let i=0;i<30;i++){x.beginPath();x.moveTo(58+i*2.9,54);x.bezierCurveTo(56+i*2.9,110,58+i*3.2,140,66+i*6.5,236);x.stroke()}
    x.lineWidth=2;for(let i=0;i<14;i++){x.strokeStyle='#0b143a30';x.beginPath();x.moveTo(64+i*5,8);x.lineTo(64+i*5,50);x.stroke();x.strokeStyle='#ffffff40';x.beginPath();x.moveTo(66+i*5,8);x.lineTo(66+i*5,50);x.stroke()}
    x.strokeStyle='#0b143a48';x.beginPath();x.moveTo(58,51);x.quadraticCurveTo(96,57,134,51);x.stroke();
    // talon et pointe renforcés
    x.fillStyle='#0b143a1f';x.strokeStyle='#0b143a40';for(const q of['M44 160C76 158 102 184 104 240L40 240Z','M206 150C188 178 188 206 198 240L250 240L250 150Z']){const p=new Path2D(q);x.fill(p);x.stroke(p)}
    x.restore();x.save();x.translate(dx,dy);x.scale(k,k);x.lineWidth=1.6;x.strokeStyle='#0b143a55';x.stroke(P);x.restore()};
  une(-88,8,1.9);une(150,42,1.9);return c}
const visuelV=(quoi,n=2)=>{const c=el('div','rq ph'+(quoi.chau!==undefined?' un':''));if(quoi.chau!==undefined){const v=paire(KITS[quoi.chau]);v.setAttribute('role','img');v.setAttribute('aria-label','Chaussettes');c.append(v);return c}photo(quoi).then(l=>{for(const s of l.slice(0,n)){const v=document.createElement('canvas');v.width=s.width;v.height=s.height;v.getContext('2d').drawImage(s,0,0);c.append(v)}}).catch(e=>console.error(e));return c};
// Chaussures : photos prises une fois par tenue
const SP={},photosS=()=>SP[me().sex+S.haut]??=photosShoes(R,`d/s${me().sex}.json`,tenue(),()=>R.render(scene,cam)),visuelS=i=>{const c=el('div','rq sho');photosS().then(l=>{const v=document.createElement('canvas');v.width=360;v.height=240;v.getContext('2d').drawImage(l[i],0,0);v.setAttribute('role','img');v.setAttribute('aria-label','Chaussures '+SHOES[i].n);c.append(v)}).catch(e=>console.error(e));return c};
const ficheShoe=i=>{const q=SHOES[i];dialog(`<h2>Chaussures ${q.n}</h2><p>${q.d}</p>`,[[`Débloquer : ${q.prix} pièces`,()=>buy(q.prix,()=>{S.own.shoes.push(i);S.shoe=i})],['Fermer',()=>{},1]]);$('db').firstElementChild.after(visuelS(i))};
const aVendre=(nom,d,quoi,prix,f,w)=>{dialog(`<h2>${nom}</h2><p>${d}</p>${w===undefined?'':`<p>À gagner : ${city(w).t} ${drap(city(w))}</p>`}`,[[`Débloquer : ${prix} pièces`,()=>buy(prix,f)],[w===undefined?'Fermer':quoi.chau!==undefined?'Je vais les gagner':'Je vais le gagner',()=>{},1]]);$('db').firstElementChild.after(visuelV(quoi))};
const PIECES={haut:['hauts','Haut'],bas:['bass','Bas'],chau:['chaus','Chaussettes']},court=k=>k.n.replace('Maillot ','');
const ficheKit=(p,i)=>aVendre(PIECES[p][1]+' '+court(KITS[i]),p==='haut'?'Face et dos, avec votre prénom.':'À mélanger avec le reste de votre tenue.',{[p]:i},PRIX[p],()=>{S.own[PIECES[p][0]].push(i);S[p]=i},KITS[i].win),ficheAcc=q=>aVendre(q.n,'Assorti à votre tenue.',{acc:q.id},q.price,()=>{S.own.accs.push(q.id);S.acc=q.id}),ficheLens=i=>aVendre('Lunettes '+LENS[i].n,'Portées avec ou sans casquette.',{lens:i},LENS[i].price,()=>{S.own.luns.push(i);S.lens=i});
// Cadeau et objectifs du jour
const jourN=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function jour(){const n=new Date,t=jourN(n);if(S.jour?.d===t)return S.jour;n.setDate(n.getDate()-1);const J=S.jour,suite=J&&J.d===jourN(n)&&J.pris;S.jour={d:t,serie:suite?J.serie%7+1:1,pris:false,base:{...S.stats},faits:[],bonus:false};save();return S.jour}
function objectifs(){const J=jour(),[a,b,c]=J.d.split('-').map(Number),n=Math.round(Date.UTC(a,b-1,c)/864e5),L=OBJECTIFS.length;
  return[0,1,2].map(j=>{const [st,v]=OBJECTIFS[(n*3+j)%L],[q,t,g]=v[(n+j*2)%v.length],x=Math.min(q,(S.stats[st]||0)-(J.base[st]||0));return{j,t,n:q,c:g,v:x,pris:J.faits.includes(j),ok:x>=q&&!J.faits.includes(j)}})}
const aPrendre=()=>!jour().pris||objectifs().some(q=>q.ok);
const gagne=n=>{S.coins+=n;save();snd('fanfare',.5)};
function go(pg,a=null,keep){
  const same=page===pg&&screen==='setup';page=pg;arg=a;screen='setup';for(const i of['title','hud'])$(i).hidden=true;$('setup').hidden=false;show(false);const o=$('opts'),y=same?o.scrollTop:0;o.replaceChildren();$('tabs').hidden=true;$('sback').hidden=pg==='hub';$('sback').textContent='Retour';const nx=$('snext');nx.hidden=true;nx.disabled=false;$('setup').classList.toggle('plein',['compte','code','prive','moncompte'].includes(pg));$('purse').hidden=['compte','code','prive'].includes(pg);
  const next=(t,f)=>{nx.hidden=false;nx.firstChild.textContent=t;nx.onclick=()=>{snd('ok');f()}},T1=t=>$('sh').textContent=t;
  $('purse').innerHTML=`<b>Niv. ${S.lvl}</b><button class="co" aria-label="${S.coins} pièces, en obtenir">${S.coins}</button>`;$('purse').lastChild.onclick=()=>{snd('nav',.6);go('pieces')};music('m_menu');
  const P={
  hub(){
    pvYaw=.25;T1(me().look?me().name:me().first+' '+me().name);preview([me()]);const c=S.cup&&city(S.cup.city),h=el('div','hub'),card=(cls,t,d,f,bg)=>{const b=el('button','h '+cls,cls.includes('wide')?`<span><b>${t}</b>${d}</span>`:`<b>${t}</b>${d}`);if(bg)b.style.backgroundImage=`url(d/city${bg.id}.jpg)`;b.onclick=()=>{snd('nav',.6);f()};return b};
    if(c)h.append(card('wide','Reprendre : '+ROUNDS[S.cup.round],`${lieu(c)}, ${CATS[S.cup.cat].n}`,()=>go('cup'),c));
    h.append(card(c?'':'wide','Circuit mondial',c?'Changer de tournoi':`${CITIES.length} tournois, ${Object.keys(S.cups).length} trophée${Object.keys(S.cups).length>1?'s':''} gagné${Object.keys(S.cups).length>1?'s':''}`,()=>go('tour'),c?null:CITIES[0]),
      card('','Mon joueur',S.sp?`${S.sp} point${S.sp>1?'s':''} à utiliser`:'Physique, tenue, équipement',()=>{tab=S.sp?3:0;if(!tab)pvYaw=.25;go('me')}),card('','Match rapide','Une partie, tout de suite',()=>go('quick')),
      card(S.trained?'':'red','Entraînement',S.trained?'Revoir les coups':'Apprendre en 2 minutes, 50 pièces',train),card('','Boutique','Joueurs, raquettes, tenues',()=>go('shop')),card(aPrendre()?'red':'','Défis',!jour().pris?'Cadeau du jour à prendre':aPrendre()?'Récompense à prendre':'Gagner des pièces',()=>go('quest')));
    if(canInstall())h.append(card('','Installer le jeu','Avec son icône, mises à jour comprises',install));
    const mc=el('button','lien','Mon compte');mc.onclick=()=>{snd('nav',.6);go('moncompte')};const rg=el('button','lien','Réglages et son');rg.onclick=()=>{snd('nav',.6);reglages()};h.append(rg);
    o.append(el('div','','<div id="xp"><i style="width:'+Math.min(100,S.xp/need()*100)+'%"></i></div>'),h,...(INSCRIPTION.active?[mc]:[]))},
  tour(){T1('Circuit mondial');clearPv();
    for(const c of CITIES){const ok=open(c),b=el('button','city'+(ok?'':' lock'),`<img src="d/city${c.id}.jpg" alt="" loading="lazy"><span><b>${lieu(c)}</b>${c.t}</span>${ok?`<span class="tr" aria-label="Trophées">${CATS.map((_,i)=>`<i class="${S.cups[c.id+'-'+i]?'on':''}"></i>`).join('')}</span>`:`<span class="co">${PRIX.ville}</span>`}`);b.onclick=()=>{snd('nav',.6);ok?go('city',c.id):dialog(`<h2>${lieu(c)}</h2><p>${c.d}</p><p>Chaque finale gagnée ouvre un coffre : objet secret ou pièces.</p>`,[[`Débloquer : ${PRIX.ville} pièces`,()=>buy(PRIX.ville,()=>S.own.villes.push(c.id))],['Fermer',()=>{},1]])};o.append(b)}o.append(el('div','','D’autres villes arrivent bientôt.'))},
  city(){const c=city(a),won=i=>S.cups[c.id+'-'+i];T1('');$('sh').innerHTML=lieu(c);S.cat??=0;if(S.cat&&!S.tout&&!won(S.cat-1))S.cat=0;setCity(c.id);preview(S.mode==='s'?[me()]:[me(),mate(S.mode)]);
    if(c.marque){const r=el('div','row2',`<span><small>Tournoi présenté par</small><b>${c.marque.n}</b></span>`);if(c.marque.url){const l=el('a','mini alt','Découvrir');l.href=c.marque.url;l.target='_blank';l.rel='noopener sponsored';r.append(l)}o.append(r)}
    o.append(el('div','',`<b class="tt" style="font-size:22px">${c.t}</b><div>${c.d}</div>`),lab('Catégorie'),grid('s3',...CATS.map((q,i)=>{const ok=S.tout||!i||won(i-1);return btn(S.cat===i,`<b>${q.n}</b><small>${`<em style="white-space:nowrap;letter-spacing:-.01em">Coût : ${q.prix} pièces</em>`+(ok?won(i)?' <em>Gagné</em>':'':` <em>Gagnez ${CATS[i-1].n}</em>`)}</small>`,()=>{if(ok){S.cat=i;save();go('city',a)}},ok?'':'no')})),lab('Format'),seg(MODES,S.mode,v=>S.mode=v));
    if(S.mode!=='s'){const l=mates(S.mode);o.append(lab('Partenaire'),grid('two',...l.map(p=>btn(mate(S.mode)===p,`${face(p.id)}<span>${p.first}<b>${p.name} ${fl(p.pays)}</b></span>`,()=>{S.mate=p.id;save();go('city',a)},'pic'))))}
    o.append(lab('Longueur des matchs'),seg([[5,'5 points'],[7,'7 points'],[11,'11 points']],S.pts,v=>S.pts=v));
    const tr=[...PADS,...KITS].filter(x=>x.win===c.id).map(x=>x.n);if(!won(0))o.append(el('div','row2',`<span><small>À gagner</small><b>${tr.join(' et ')}</b></span>`));
    const px=S.tout?0:CATS[S.cat].prix,entre=()=>{if(S.coins<px)return buy(px);S.coins-=px;S.cup={city:c.id,cat:S.cat,mode:S.mode,round:0};save();go('cup')};
    o.append(el('div','','Match perdu : vous le rejouez sans repayer. Si vous quittez le jeu plus de 10 minutes, le tournoi s’arrête et la participation est à repayer.'),el('div','',CATS[S.cat].chance),el('div','','Un objet déjà gagné n’est plus dans le coffre.'));
    next(px?`Participer : ${px} pièces`:'Commencer le tournoi',()=>S.cup&&S.coins>=px?dialog('<h2>Tournoi en cours</h2><p>En commencer un autre abandonne votre tournoi.</p>',[['Commencer l’autre',entre],['Garder le tournoi',()=>go('cup'),1]]):entre())},
  cup(){const k=S.cup,c=city(k.city);T1('');$('sh').innerHTML=lieu(c);o.append(lab(`${c.t}, catégorie ${CATS[k.cat].n}, ${MODES.find(m=>m[0]===k.mode)[1].toLowerCase()}, matchs en ${S.pts} points`));setCity(c.id);preview(k.mode==='s'?[me()]:[me(),mate(k.mode)]);
    bracket(k.city,k.mode).forEach((e,i)=>o.append(el('div','rd '+(i<k.round?'ok':i===k.round?'now':''),`<b>${ROUNDS[i]}</b><span class="f">${e.ids.map(face).join('')}<span>${e.names.map((n,j)=>`<span class="nm">${fl(e.club?'fr':who(e.ids[j]).pays)}${n}</span>`).join(' ')}</span></span><span>${i<k.round?'Gagné':i===k.round?'À jouer':''}</span>`)));
    next('Jouer le match',()=>start({city:k.city,cat:k.cat,mode:k.mode,round:k.round,cup:true}))},
  quick(){const q=S.quick;T1('Match rapide');if(!open(city(q.city)))q.city=0;setCity(q.city);preview(q.mode==='s'?[me()]:[me(),mate(q.mode)]);
    o.append(lab('Format'),seg(MODES,q.mode,v=>q.mode=v),lab('Difficulté'),seg(CATS.map((c,i)=>[i,['Facile','Moyen','Difficile'][i]]),q.cat,v=>q.cat=v),lab('Longueur'),seg([[5,'5 points'],[7,'7 points'],[11,'11 points']],S.pts,v=>S.pts=v),lab('Stade'),grid('s3',...CITIES.filter(open).map(c=>btn(q.city===c.id,lieu(c),()=>{q.city=c.id;save();go('quick')}))));
    next('Jouer',()=>start({city:q.city,cat:q.cat,mode:q.mode,round:Math.floor(Math.random()*4),quick:true}))},
  me(){T1('Mon joueur');preview([me()]);const tb=$('tabs');tb.hidden=false;tb.replaceChildren(...[['Joueur',0],['Tenue',1],['Chaussures',4],['Raquette',2],['Progrès',3]].map(([n,i])=>{const b=el('button','',n);b.setAttribute('role','tab');b.setAttribute('aria-selected',tab===i);b.onclick=()=>{snd('nav',.6);if(pv[0]&&(i===4)!==(tab===4))pv[0].yaw=pvYaw=i===4?.75:.25;tab=i;brand=null;go('me')};return b}));
    const re=()=>{save();go('me')};
    const pick=id=>{if(S.me===id)return;const f=()=>{S.cup=null;S.me=id;re()};S.cup?dialog('<h2>Tournoi en cours</h2><p>Changer de joueur abandonne votre tournoi. Il faudra repayer la participation.</p>',[['Changer',f],['Garder le tournoi',()=>{},1]]):f()};
    if(tab===0){const nom=p=>btn(S.me===p.id,`${face(p.id)}<span>${p.first}<b>${p.name} ${fl(p.pays)}</b></span>`,()=>pick(p.id),'pic');
      o.append(lab('Mes créations'),grid('two',...MINE.map(nom)));const ed=el('div','two cards');for(const p of MINE){const b=el('button','mini','Modifier '+(p.sex==='f'?'la joueuse':'le joueur'));b.style.whiteSpace='normal';b.onclick=()=>{snd('nav',.6);ltab=0;pvYaw=.1;go('look',p.sex)};ed.append(b)}o.append(ed,
      lab('Ou jouer avec un champion'),grid('two',...CAST.map(p=>{const w=S.own.cast.includes(p.id);return btn(S.me===p.id,`${face(p.id)}<span>${p.first}<b>${p.name} ${fl(p.pays)}</b>${w?'':`<small class="co">${p.price}</small>`}</span>`,()=>{if(w)pick(p.id);else dialog(`<h2>${p.first} ${p.name}</h2><p>${p.d}</p><p class="co">${p.price} pièces</p>`,[['Recruter',()=>buy(p.price,()=>S.own.cast.push(p.id))],['Fermer',()=>{},1]])},'pic'+(w?'':' no'))})))}
    if(tab===1){const own=(l,i)=>S.own[l].includes(i);const coul=p=>grid('s3 tn',...KITS.map((k,i)=>{const w=own(PIECES[p][0],i);if(k.sec&&!w)return'';const [x,y]=p==='haut'?[k.a,k.b]:p==='bas'?[k.d,S.bot?k.b:k.d]:[k.s,k.s];return btn(S[p]===i,`<i style="background:linear-gradient(90deg,${x} 60%,${y} 60%)"></i><span>${court(k)}${w?'':`<span class="pr co">${PRIX[p]}</span>`}</span>`,()=>{if(w){S[p]=i;re()}else ficheKit(p,i)},w?'':'no')}));
      o.append(lab('Haut'),grid('s3',...TOPS.map(([i,n])=>btn(S.top===i,n,()=>{S.top=i;re()}))),coul('haut'),lab('Bas'),grid('s3',...BOTS[me().sex].map((b,i)=>btn(S.bot===i,b[2],()=>{S.bot=i;re()}))),coul('bas'),lab('Chaussettes'),coul('chau'),
      lab('Accessoires'),grid('two',...ACCS.map(q=>{const w=own('accs',q.id);if(q.sec&&!w)return'';return btn(S.acc===q.id,q.n+(w?'':`<span class="pr co">${q.price}</span>`),()=>w?(S.acc=q.id,re()):ficheAcc(q),w?'':'no')})),lab('Lunettes'),grid('s3 tn',btn(S.lens<0,'<span>Sans</span>',()=>{S.lens=-1;re()}),...LENS.map((q,i)=>{const w=S.own.luns.includes(i);return btn(S.lens===i,`<i style="background:${q.c};border-radius:50%"></i><span>${q.n}${w?'':`<span class="pr co">${q.price}</span>`}</span>`,()=>{if(w){S.lens=i;re()}else ficheLens(i)},w?'':'no')})))}
    if(tab===4){const q=SHOES[S.shoe],gr=grid('s3',...SHOES.map((s,i)=>{const w=S.own.shoes.includes(i),b=btn(S.shoe===i,`<span>${s.n}</span>${w?'':`<span class="pr co">${s.prix}</span>`}`,()=>{if(w){S.shoe=i;re()}else ficheShoe(i)},w?'':'no');b.prepend(visuelS(i));return b}));o.append(gr,el('div','',q.d));
      if(q.marque){const r=el('div','row2',`<span><small>Partenariat</small><b>${q.marque.n}</b></span>`);if(q.marque.url){const l=el('a','mini','Voir chez la marque');l.href=q.marque.url;l.target='_blank';l.rel='noopener sponsored';r.append(l)}o.append(r)}}
    if(tab===2&&!brand){const cur=PADS[S.pad];o.append(el('div','',`Votre raquette : ${MARQUES.find(b=>b.id===cur.m).n} ${cur.n}`),lab('Choisissez une marque'));
      for(const q of MARQUES){const l=PADS.map((p,i)=>[p,i]).filter(([p,i])=>p.m===q.id&&(!p.sec||S.own.pads.includes(i)));if(!l.length)continue;const b=el('button','city',`<canvas width="230" height="230" style="width:76px;height:76px;margin-left:14px"></canvas><span><b style="font-size:28px">${q.n}</b>${l.length} raquette${l.length>1?'s':''}</span><span>Voir</span>`);padIcon(l[0][1],crest).then(c=>b.querySelector('canvas').getContext('2d').drawImage(c,0,0));b.onclick=()=>{snd('nav',.6);brand=q.id;go('me')};o.append(b)}}
    if(tab===2&&brand){const mq=MARQUES.find(b=>b.id===brand),back=el('button','row2',`<b>${mq.n}</b><span>Toutes les marques</span>`);back.onclick=()=>{snd('back');brand=null;go('me')};o.append(back);const q=PADS[S.pad].m===brand?PADS[S.pad]:PADS.find((p,i)=>p.m===brand&&(!p.sec||S.own.pads.includes(i))),d=el('div','',`<b class="tt" style="font-size:22px">${q.n}</b><div>${q.d}</div><div class="bar">Vitesse<i style="--v:${q.pow*100}%"></i>Contrôle<i style="--v:${q.ctl*100}%"></i>Tolérance<i style="--v:${q.rea*100}%"></i></div>`);
      if(q.marque){const r=el('div','row2',`<span><small>Partenariat</small><b>${q.marque.n}</b></span>`),l=el('a','mini','Voir chez la marque');l.href=q.marque.url;l.target='_blank';l.rel='noopener sponsored';r.append(l);d.append(r)}
      const gr=grid('s3',...PADS.map((p,i)=>{const w=S.own.pads.includes(i);if(p.m!==brand||p.sec&&!w)return'';const b=btn(S.pad===i,`<canvas width="230" height="230"></canvas><span>${p.n}</span><span class="pr ${!w&&p.price?'co':''}">${w?p.st||p.mm+' mm':p.price||'À gagner : '+city(p.win).n}</span>`,()=>{if(w){S.pad=i;re()}else fiche(i)},w?'':'no');padIcon(i,crest).then(c=>b.querySelector('canvas').getContext('2d').drawImage(c,0,0));return b}));o.append(gr,d)}
    if(tab===3){o.append(el('div','row2',`<span><b>Niveau ${S.lvl}</b><small>Encore ${need()-S.xp} points d'expérience</small></span><span class="tt" style="font-size:22px">${S.sp} point${S.sp>1?'s':''}</span>`));
      for(const [k,n,dd] of[['v','Jambes','Court plus vite'],['p','Puissance','Frappe plus fort'],['c','Toucher','Moins de fautes, amortis plus courts']]){const v=S.att[k],r=el('div','row2',`<span><b>${n}</b><small>${dd}</small><div class="dots">${Array.from({length:10},(_,i)=>`<i class="${i<v?'on':''}"></i>`).join('')}</div></span>`),b=el('button','mini','+1');b.disabled=!S.sp||v>=10;b.setAttribute('aria-label','Améliorer '+n);b.onclick=()=>{S.att[k]++;S.sp--;snd('ok');re()};r.append(b);o.append(r)}}},
  // Atelier : physique du joueur créé (a = 'f' ou 'm')
  look(){const L=S.mine[a],p=MINE.find(q=>q.sex===a);T1(a==='f'?'Ma joueuse':'Mon joueur');$('sback').hidden=true;if(pvWant!==p.id+'a')preview([p]);
    const tb=$('tabs');tb.hidden=false;tb.replaceChildren(...['Visage','Yeux','Traits','Cheveux','Corps'].map((n,i)=>{const b=el('button','',n);b.setAttribute('role','tab');b.setAttribute('aria-selected',ltab===i);b.onclick=()=>{snd('nav',.6);ltab=i;go('look',a)};return b}));
    const re=()=>{save();go('look',a)},pv0=()=>pv[0]?.o.who===p.id?pv[0]:null,col=()=>{re();pv0()?.couleurs({...L})},load=()=>{re();preview([p])};
    const past=(list,k)=>{const d=el('div','past');list.forEach((c,i)=>{const [h,n]=Array.isArray(c)?c:[c,'Teinte '+(i+1)],b=el('button');b.style.background=h;b.setAttribute('aria-label',n);b.setAttribute('aria-pressed',L[k]===i);b.onclick=()=>{snd('nav',.6);L[k]=i;col()};d.append(b)});return d};
    const cur=l=>l.map(([k,n,x,y])=>{const d=el('label','cur',`<b>${n}</b><span>${x}</span><span>${y}</span>`),i=el('input');i.type='range';i.min=-1;i.max=1;i.step=.05;i.value=L[k]||0;i.setAttribute('aria-label',n);i.oninput=()=>{const v=+i.value;L[k]=Math.abs(v)<.08?0:v;pv0()?.forme(L)};i.onchange=save;d.append(i);return d});
    const tetes=(k,f)=>grid('s4',...FACES[a].map(i=>btn(L[k]===i,`<img src="d/${k==='hair'?'coupe':'trait'}${i}.webp" class="${k==='hair'?'cp':''}" alt="${k==='hair'?'Coupe':'Visage'} ${i%8+1}">`,()=>{L[k]=i;f()},'tete')));
    const act=(t,f)=>{const b=el('button','mini alt',t);b.onclick=()=>{snd('ok');f()};return b};
    if(ltab===0){const nm=el('label','row2 code','<b>Prénom</b>'),i=el('input');i.maxLength=12;i.value=L.first;i.autocomplete='off';i.onchange=()=>{L.first=i.value.replace(/[^\p{L} '’-]/gu,'').trim()||LOOK0[a].first;i.value=L.first;save()};i.onkeydown=e=>{if(e.key==='Enter')i.blur()};nm.append(i);
      const np=el('button','pays',`${fl(L.pays)}<span></span><b>Changer</b>`);np.querySelector('span').textContent=nomPays(L.pays,langue()==='en');np.onclick=()=>{snd('nav',.6);go('pays',a)};
      o.append(nm,lab('Nationalité'),np,lab('Main'),grid('two',...[[false,a==='f'?'Droitière':'Droitier'],[true,a==='f'?'Gauchère':'Gaucher']].map(([v,n])=>btn(!!L.gauche===v,n,()=>{if(!!L.gauche!==v){L.gauche=v;load()}}))),lab('Couleur de peau'),past(PEAUX,'skin'),lab('Forme du visage'),tetes('face',load));if(a==='m')o.append(lab('Barbe'),grid('s3',...['Sans','De trois jours','Fournie'].map((n,i)=>btn(L.bd===i,n,()=>{L.bd=i;col()}))));
      const q=n=>Math.floor(Math.random()*n),al=el('div','two cards');al.append(act('Au hasard',()=>{Object.assign(L,{hair:FACES[a][q(8)],face:FACES[a][q(8)],skin:q(10),hc:q(11),ec:q(8),bd:a==='m'?q(3):0});for(const g in CURS)for(const c of CURS[g])L[c[0]]=Math.round((Math.random()+Math.random()-1)*16)/20;load()}),act('Recommencer',()=>{const {first,pays,gauche}=L;for(const k in L)delete L[k];Object.assign(L,LOOK0[a],{first,pays,gauche});load()}));o.append(al)}
    if(ltab===1)o.append(lab('Couleur des yeux'),past(YEUX,'ec'),...cur(CURS.yeux));
    if(ltab===2)o.append(...cur(CURS.traits));
    if(ltab===3)o.append(lab('Couleur'),past(CHEVEUX,'hc'),lab('Coiffure'),tetes('hair',load));
    if(ltab===4)o.append(...cur(CURS.corps));
    next('Terminé',()=>{const q=pv0();delete MP[p.id];if(q)portrait(q);save();tab=0;const f=()=>go('me');S.me===p.id||S.cup?f():(S.me=p.id,save(),f())})},
  // Nationalité : tous les pays, par ordre alphabétique de la langue choisie
  pays(){const L=S.mine[a],en=langue()==='en',sans=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/['’-]/g,' '),q=el('input','rch'),li=el('div','lp');T1('Nationalité');li.style.cssText='display:flex;flex-direction:column;gap:6px';q.type='search';q.placeholder=en?'Search for a country':'Rechercher un pays';q.setAttribute('aria-label','Rechercher un pays');q.autocomplete='off';
    const l=PAYS.map(([c,f,e])=>[c,en?e:f]).sort((x,y)=>x[1].localeCompare(y[1],en?'en':'fr')).map(([c,n])=>{const b=el('button','pays',fl(c)+'<span></span>');b.children[1].textContent=n;b.cle=sans(n);b.setAttribute('aria-pressed',L.pays===c);b.onclick=()=>{snd('ok');L.pays=c;save();ltab=0;go('look',a)};return b}),rien=el('div','','Aucun pays trouvé');rien.hidden=true;
    li.append(...l,rien);q.oninput=()=>{const k=sans(q.value.trim());let n=0;for(const b of l)n+=!(b.hidden=!(b.cle.startsWith(k)||b.cle.includes(' '+k)));rien.hidden=n>0};o.append(q,li);setTimeout(()=>{const b=l.find(b=>b.getAttribute('aria-pressed')==='true');if(b&&page==='pays')o.scrollTop=b.offsetTop-o.offsetTop-70},0)},
  // Inscription : e-mail, pseudo, tranche d'âge, accords séparés et jamais cochés d'avance
  compte(){T1('Créer mon compte');const ch=(k,n,type,ac,aide)=>{const d=el('label','champ',`<b>${n}</b>`),i=el('input');i.type=type;i.value=F[k];i.autocomplete=ac;i.autocapitalize='off';i.spellcheck=false;i.maxLength=k==='pseudo'?16:120;if(type==='email')i.inputMode='email';i.oninput=()=>{F[k]=i.value;e.hidden=true;i.removeAttribute('aria-invalid')};const e=el('small','err');e.id='e-'+k;e.hidden=true;i.setAttribute('aria-describedby',e.id);d.append(i);if(aide)d.append(el('small','',aide));d.append(e);d.faux=t=>{e.textContent=t;e.hidden=false;i.setAttribute('aria-invalid',true);i.focus()};return d};
    const jeune=F.age==='-15',Ps=ch('pseudo','Pseudo','text','nickname','3 à 16 caractères. N’utilisez pas votre nom de famille.'),E=ch('mail',jeune?'E-mail d’un parent':'E-mail','email','email',jeune?'Votre parent recevra un code et donnera son accord.':'Vous recevrez un code pour confirmer. Pas de mot de passe à retenir.');
    const age=()=>grid('two',...[['15+','15 ans ou plus'],['-15','Moins de 15 ans']].map(([k,n])=>btn(F.age===k,n,()=>{if(F.age!==k)F.mail='';F.age=k;go('compte')}))),coche=(k,t)=>{const d=el('label','coche'),i=el('input');i.type='checkbox';i.checked=F[k];i.onchange=()=>F[k]=i.checked;d.append(i,el('span','',t));return d},ea=el('small','err');ea.hidden=true;
    o.append(el('div','','Gratuit. Votre compte gardera votre progression et servira pour jouer en ligne quand ce sera prêt.'),lab('Votre âge'),age(),ea,Ps,E);
    if(!jeune)o.append(coche('news','Je veux recevoir les nouvelles du jeu et du club par e-mail.'),coche('offres','Je veux aussi recevoir des offres de marques partenaires, envoyées par le club.'));
    const pr=el('button','lien','Confidentialité : ce que nous gardons et pourquoi');pr.onclick=()=>{snd('nav',.6);go('prive','compte')};o.append(pr);
    next('Recevoir mon code',()=>{const ps=F.pseudo.trim(),ml=F.mail.trim();if(!F.age){ea.textContent='Choisissez votre tranche d’âge.';ea.hidden=false;ea.scrollIntoView({block:'center'});return}if(!/^[\p{L}\d _.-]{3,16}$/u.test(ps))return Ps.faux('De 3 à 16 lettres ou chiffres.');if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(ml))return E.faux('Vérifiez l’adresse, par exemple nom@exemple.fr.');F.pseudo=ps;F.mail=ml;F.code='';go('code')})},
  code(){if(!F.mail)return go('compte');T1('Confirmer');const ap=!INSCRIPTION.service,jeune=F.age==='-15',t=el('div');t.textContent=ap?'Aperçu : l’inscription n’est pas encore ouverte, aucun e-mail n’est parti. Tapez 6 chiffres au choix pour voir la suite.':`Nous avons envoyé un code à 6 chiffres à ${F.mail}.`;
    const d=el('label','champ','<b>Code</b>'),i=el('input','codein'),e=el('small','err');i.inputMode='numeric';i.autocomplete='one-time-code';i.maxLength=6;i.value=F.code;i.oninput=()=>{i.value=F.code=i.value.replace(/\D/g,'');e.hidden=true};e.hidden=true;d.append(i,e);o.append(t,d);let ac=null;
    if(jeune){const l=el('label','coche');ac=el('input');ac.type='checkbox';const s=el('span');s.textContent=`Je suis le parent de ${F.pseudo} et j’accepte la création de ce compte.`;l.append(ac,s);o.append(l)}
    next('Créer le compte',()=>{const ko=m=>{e.textContent=m;e.hidden=false};if(F.code.length<6)return ko('Le code contient 6 chiffres.');if(ac&&!ac.checked)return ko('L’accord d’un parent est nécessaire.');
      S.compte={pseudo:F.pseudo,age:F.age,news:!jeune&&F.news,offres:!jeune&&F.offres,le:new Date().toISOString(),apercu:ap};F={...F0};save();snd('fanfare',.6);full();go('hub')})},
  prive(){T1('Confidentialité');const d=el('div','prive',priveHTML());o.append(d)},
  moncompte(){const c=S.compte;T1('Mon compte');if(!c){o.append(el('div','','Vous jouez sans compte.'));return next('Créer mon compte',()=>go('compte'))}
    const r=el('div','row2','<span><small>Pseudo</small><b></b></span>');r.querySelector('b').textContent=c.pseudo;o.append(r);if(c.apercu)o.append(el('div','','Compte d’aperçu, gardé seulement sur ce téléphone.'));
    if(c.age!=='-15'){o.append(lab('E-mails'));for(const [k,n] of[['news','Nouvelles du jeu et du club'],['offres','Offres de marques partenaires']]){const d=el('label','coche'),i=el('input');i.type='checkbox';i.checked=c[k];i.onchange=()=>{c[k]=i.checked;c.maj=new Date().toISOString();save()};d.append(i,el('span','',n));o.append(d)}}
    const a=el('button','lien','Confidentialité');a.onclick=()=>go('prive','moncompte');const x=el('button','lien','Supprimer mon compte');x.onclick=()=>dialog('<h2>Supprimer le compte ?</h2><p>Votre pseudo, vos trophées, vos pièces et vos joueurs seront effacés. C’est définitif.</p>',[['Garder mon compte',()=>{}],['Supprimer',()=>{for(const k in S)delete S[k];Object.assign(S,structuredClone(DEF));MP={};F={...F0};try{localStorage.removeItem('pwt-3');localStorage.removeItem('pwt-faces')}catch{}home()},1]]);o.append(a,x)},
  pieces(){T1('Pièces');preview([me()]);const l=(t,d,b,f)=>{const r=el('div','row2',`<span><b>${t}</b><small>${d}</small></span>`),k=el('button','mini',b);k.onclick=()=>{snd('nav',.6);f()};r.append(k);return r};
    o.append(el('div','','Tout le jeu se gagne gratuitement, en jouant régulièrement.'),lab('Gagner des pièces'),l('Cadeau et défis du jour',jour().pris?(r=>r?`Jusqu’à ${r} pièces encore aujourd’hui`:'Tout est pris pour aujourd’hui')(objectifs().reduce((a,q)=>a+(q.pris?0:q.c),0)):'Le cadeau du jour vous attend','Voir',()=>go('quest')),l('Tournois','Un coffre à ouvrir après chaque finale gagnée','Jouer',()=>go('tour')));
    if(ACHATS.montrer){o.append(lab('Aller plus vite'));for(const p of ACHATS.packs){const r=el('div','row2',`<span><b class="co">${p.n.toLocaleString('fr-FR')} pièces</b><small>${p.prix}</small></span>`);if(p.url){const k=el('a','mini',p.prix);k.href=p.url;k.target='_blank';k.rel='noopener';r.append(k)}else{const k=el('button','mini','Bientôt');k.disabled=true;r.append(k)}o.append(r)}}},
  shop(){T1('Boutique');preview([me()]);const row=(t,d,pr,w,f,im='')=>{const r=el('div','row2',`<span class="f" style="display:flex;gap:10px;align-items:center">${im}<span><b>${t}</b><small>${d}</small></span></span>`),b=el('button','mini'+(w?'':' co'),w?'Acquis':pr);b.disabled=w;if(!w){b.setAttribute('aria-label',`Acheter ${t}, ${pr} pièces`);b.onclick=()=>buy(pr,f)}r.append(b);o.append(r)};
    const ob=el('button','row2','<span><b>Obtenir des pièces</b><small>Cadeau du jour, objectifs, tournois</small></span><span>Voir</span>');ob.style.width='100%';ob.style.textAlign='left';ob.onclick=()=>{snd('nav',.6);go('pieces')};o.append(ob);
    if(S.tout){const sb=el('button','row2','<span><b>Objets secrets</b><small>Visible seulement en version développeur</small></span><span>Voir</span>');sb.style.width='100%';sb.style.textAlign='left';sb.onclick=()=>{snd('nav',.6);go('secrets')};o.append(sb)}
    const rv=(t,d,pr,quoi,f,w)=>{const r=el('button','row2 rl',`<span><b>${t}</b><small>${d}</small></span><span class="mini${w?'':' co'}">${w?'Acquis':pr}</span>`);r.prepend(visuelV(quoi,1));r.disabled=!!w;r.onclick=()=>{snd('nav',.6);f()};o.append(r)};
    PADS.some((q,i)=>!q.sec&&!S.own.pads.includes(i))&&o.append(lab('Raquettes'));PADS.forEach((q,i)=>{if(!q.sec&&!S.own.pads.includes(i)){const r=el('button','row2 rl',`<span><b>${MARQUES.find(b=>b.id===q.m).n} ${q.n}</b><small>${q.st}</small><small>Ou à gagner à ${city(q.win).n}</small></span><span class="mini co">${q.prix}</span>`);r.prepend(visuel(i,1.5));r.onclick=()=>{snd('nav',.6);fiche(i)};o.append(r)}});
    const aV=p=>KITS.findIndex((q,i)=>!q.sec&&!S.own[PIECES[p][0]].includes(i));if(Object.keys(PIECES).some(p=>aV(p)>=0)){o.append(lab('Tenues'));for(const [p,t] of[['haut','Hauts'],['bas','Bas'],['chau','Chaussettes']])if(aV(p)>=0)rv(t,`Dix modèles à choisir, ou à gagner en tournoi`,PRIX[p],{[p]:aV(p)},()=>{tab=1;go('me');requestAnimationFrame(()=>[...document.querySelectorAll('#opts .lab')][['haut','bas','chau'].indexOf(p)]?.scrollIntoView())})}
    SHOES.some((q,i)=>!S.own.shoes.includes(i))&&o.append(lab('Chaussures'));SHOES.forEach((q,i)=>{if(S.own.shoes.includes(i))return;const r=el('button','row2 rl',`<span><b>${q.n}</b><small>${q.d}</small></span><span class="mini co">${q.prix}</span>`);r.prepend(visuelS(i));r.onclick=()=>{snd('nav',.6);ficheShoe(i)};o.append(r)});o.append(lab('Accessoires'));
    for(const q of ACCS)if(q.price)rv(q.n,'Assorti à votre tenue',q.price,{acc:q.id},()=>ficheAcc(q),S.own.accs.includes(q.id));{const i=LENS.findIndex((_,i)=>!S.own.luns.includes(i));if(i>=0)rv('Lunettes','Neuf couleurs de verres',LENS[i].price,{lens:i},()=>{tab=1;go('me');requestAnimationFrame(()=>[...document.querySelectorAll('#opts .lab')].find(e=>/Lunettes|glasses/i.test(e.textContent))?.scrollIntoView())})};
    o.append(lab('Joueurs'));for(const q of CAST)if(q.price)row(q.first+' '+q.name,q.d,q.price,S.own.cast.includes(q.id),()=>S.own.cast.push(q.id),`<img src="d/face${q.id}.webp" alt="" width="44" height="52" style="object-fit:cover;object-position:50% 0;background:#bfe0f7">`)},
  // Version développeur : toute la collection des coffres, et le coffre à l'essai
  secrets(){if(!S.tout)return go('shop');T1('Objets secrets');preview([me()]);o.append(lab('Essayer le coffre'),grid('s3',...CATS.map((q,i)=>btn(false,q.n,()=>{const v=CITIES[Math.floor(Math.random()*CITIES.length)];ouvreCoffre(tirer(v.id,i),v.id,()=>go('secrets'))}))));
    const vus=new IntersectionObserver(l=>{for(const e of l)if(e.isIntersecting){vus.unobserve(e.target);e.target.f()}},{root:o,rootMargin:'150px'});
    for(const c of CITIES){o.append(lab(lieu(c)));const gr=grid('s3 sec');for(const l of lots(c.id)){const b=btn(false,`<div class="vi"></div><span>${nomLot(l)}</span>`,()=>{dialog(`<h2>${nomLot(l)}</h2><p>${{open:'Coffre Open',pro:'Coffre Pro',elite:'Coffre Élite'}[l.cat]}</p>`,[['Porter',()=>{porter(l);go('secrets')}],['Fermer',()=>{},1]]);$('db').firstElementChild.after(vueLot(l))}),v=b.firstElementChild;v.f=()=>v.append(vueLot(l,1));vus.observe(v);gr.append(b)}o.append(gr)}},
  quest(){T1('Défis');preview([me()]);const J=jour(),O=objectifs(),pr=(t,d,v,n,c,ok,fait,f)=>{const r=el('div','row2',`<span style="flex:1"><b>${t}</b><small>${d}</small>${n?`<div id="xp"><i style="width:${v/n*100}%"></i></div>`:''}</span>`),b=el('button','mini'+(fait?'':' co'),fait?'Pris':c);b.disabled=!ok;if(ok)b.setAttribute('aria-label','Prendre '+c+' pièces');b.onclick=()=>{f();go('quest')};r.append(b);return r};
    o.append(lab('Cadeau du jour'),pr('Cadeau',J.pris?'Revenez demain pour le prochain.':'À prendre aujourd’hui, sinon il est perdu.',0,0,CADEAU,!J.pris,J.pris,()=>{J.pris=true;gagne(CADEAU)}),
      lab('Défis du jour'),...O.map(q=>pr(q.t,`${q.v} sur ${q.n}`,q.v,q.n,q.c,q.ok,q.pris,()=>{J.faits.push(q.j);gagne(q.c)})),el('div','','Trois nouveaux défis chaque jour.'))}};
  P[pg]();o.scrollTop=y}
// Installation : bouton direct sur Android, marche à suivre sur iPhone
let inst=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();inst=e;if(screen==='setup'&&page==='hub')go('hub');if(screen==='title'&&!$('bplay').hidden)$('binst').hidden=false});addEventListener('appinstalled',()=>{inst=null;$('binst').hidden=true});
const droid=/Android/.test(navigator.userAgent),ios=/iPhone|iPad|iPod/.test(navigator.userAgent),hosted=!/claude/.test(location.hostname+document.referrer),canInstall=()=>hosted&&!matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches&&!navigator.standalone&&(inst||ios||droid);
function install(){if(inst){inst.prompt();return}if(!ios)return dialog('<h2>Installer sur Android</h2><p>1. Dans Chrome, touchez les trois points en haut à droite.</p><p>2. Choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».</p>',[['Compris',()=>{}]]);dialog('<h2>Installer sur iPhone</h2><p>1. Dans Safari, touchez Partager (le carré avec une flèche). S’il est caché, touchez d’abord « … ».</p><p>2. Choisissez « Sur l’écran d’accueil ».</p><p>3. Touchez « Ajouter ».</p>',[['Compris',()=>{}]])}
const BACK={city:'tour',cup:'hub',code:'compte',secrets:'shop'};$('sback').onclick=()=>{snd('back');if(page==='pays')return go('look',arg);if(page==='compte')return home();if(page==='prive')return go(arg||'compte');if(page==='me'&&tab===2&&brand){brand=null;return go('me')}go(BACK[page]||'hub')};
/* Cadeau du jour : à prendre en ouvrant le jeu, jamais cumulé. Tournoi : arrêté si le jeu est resté fermé plus de 10 minutes. */
let arrete=!1;
function absence(){if(S.cup&&!S.tout&&S.vu&&Date.now()-S.vu>6e5){S.cup=null;arrete=!0;save();return!0}return!1}
function accueil(){const k=()=>{const J=jour();if(!J.pris)dialog(`<h2>Cadeau du jour</h2><div class="gain"><span class="co">+${CADEAU}</span></div><p>Revenez chaque jour : un cadeau non pris est perdu.</p>`,[[`Prendre ${CADEAU} pièces`,()=>{J.pris=true;gagne(CADEAU);go('hub')}]])};
  if(arrete){arrete=!1;dialog('<h2>Tournoi arrêté</h2><p>Vous avez quitté le jeu pendant votre tournoi. Pour le refaire, une nouvelle participation est nécessaire.</p>',[['Continuer',k]])}else k()}
absence();setInterval(()=>{if(!document.hidden&&S.cup)save()},6e4);
function home(){screen='title';clearPv();show(false);$('setup').hidden=$('hud').hidden=$('dlg').hidden=true;$('title').hidden=false;$('load').hidden=true;$('bplay').hidden=false;$('binst').hidden=!canInstall();music('m_menu')}
$('bplay').onclick=()=>{unlock();snd('ok');if(INSCRIPTION.active&&!S.compte)return go('compte');full();go('hub');accueil()};
function full(){if(matchMedia('(pointer:coarse)').matches)document.documentElement.requestFullscreen?.({navigationUI:'hide'}).catch(()=>{})}

/* ---------- Match ---------- */
let msgT=0,wake;
const ui={
  score(m){const s=$('sc');s.hidden=!!m.train;s.replaceChildren();for(const t of[0,1]){const a=el('div','d'),b=el('div'),c=el('div','n');if(m.serveTeam===t){const q=m.dbl?m.srvNum:1;for(let i=0;i<q;i++)a.append(el('i'))}m.teams[t].forEach((p,i)=>{if(i)b.append('\u2002');if(p.o.pays)b.insertAdjacentHTML('beforeend',fl(p.o.pays));b.append(p.o.name)});c.textContent=m.score[t];s.append(a,b,c)}},
  msg(a,b,c=''){const m=$('msg');m.className='on '+c;m.children[0].textContent=a;m.children[1].textContent=b||'';msgT=c?1.9:1.05},
  rally(n){$('info').textContent=n>4?n+' frappes':''},
  serve(s){$('sv').hidden=!s;$('bsv').textContent=s==='run'?'Frapper':'Servir';$('btns').hidden=!!s;if(M?.train)return;},
  over(win,sc){const g=M.game;$('hud').hidden=true;for(const k in M.stats)S.stats[k]=(S.stats[k]||0)+M.stats[k];
    const mul=CATS[g.cat].mul*(g.quick?.6:1);let c=0,x=Math.round((win?60+20*g.round:20)*(1+g.cat*.25)),gifts=[],gp=-1,gk=-1,final=g.cup&&win&&g.round===3,first=false;
    S.stats.play=(S.stats.play||0)+1;if(win)S.stats.win=(S.stats.win||0)+1;
    if(g.cup&&win){if(final){const k=g.city+'-'+g.cat;S.stats.cup=(S.stats.cup||0)+1;first=!S.cups[k];S.cups[k]=(S.cups[k]||0)+1;S.cup=null;PADS.forEach((p,i)=>{if(p.win===g.city&&!S.own.pads.includes(i)){S.own.pads.push(i);gp=i;gifts.push('Raquette '+MARQUES.find(b=>b.id===p.m).n+' '+p.n)}});KITS.forEach((p,i)=>{if(p.win===g.city){let n=0;for(const k of['hauts','bass','chaus'])if(!S.own[k].includes(i)){S.own[k].push(i);n=1}if(n){gk=i;gifts.push(p.n)}}})}else S.cup.round++}const lot=final?tirer(g.city,g.cat):null;if(lot)recevoir(lot);
    S.coins+=c;S.xp+=x;let up=0;while(S.xp>=need()){S.xp-=need();S.lvl++;S.sp++;up++}save();snd(win?'fanfare':'back');
    const sp=SPONSORS.length?SPONSORS[Math.floor(Math.random()*SPONSORS.length)]:null,ci=city(g.city);
    const h=`<h2>${final?'Vainqueur : '+ci.t+' '+drap(ci):win?'Match gagné':'Match perdu'}</h2><div class="big">${sc[0]} - ${sc[1]}</div><div class="gain">${c?`<span class="co">+${c}</span>`:''}<span>+${x} XP</span>${up?`<span>Niveau ${S.lvl}</span>`:''}</div>${gifts.length?`<p>Vous gagnez : ${gifts.join(' et ')}.</p>`:''}${final&&S.coins>=PRIX.ville&&CITIES.some(q=>!open(q))?'<p>Vous avez assez de pièces pour débloquer un nouveau tournoi !</p>':''}${final&&first&&g.cat<2?`<p>Catégorie ${CATS[g.cat+1].n} débloquée.</p>`:''}${up?'<p>Un point à utiliser dans Mon joueur, Progrès.</p>':''}${!win&&g.cup?'<p>Vous restez dans le tableau : rejouez ce match quand vous voulez.</p>':''}${sp?`<div class="spo"><small>Partenaire du jeu</small>${sp.img?`<img src="${sp.img}" alt="">`:''}<b class="tt" style="font-size:20px">${sp.n}</b><div>${sp.t||''}</div>${sp.url?`<a href="${sp.url}" target="_blank" rel="noopener sponsored">Découvrir</a>`:''}</div>`:''}`;
    dialog(h,[[final?'Ouvrir le coffre':win&&g.cup&&!final?'Match suivant':win||!g.cup?'Continuer':'Rejouer',()=>{if(lot)return ouvreCoffre(lot,g.city,()=>{endMatch();go('tour')});endMatch();if(g.cup&&!final)win?go('cup'):start(g);else go(final?'tour':g.quick?'quick':'hub')}],...(final?[]:[['Menu',()=>{endMatch();go('hub')},1]])]);if(gp>=0){const e=[...$('db').querySelectorAll('p')].find(q=>/gagnez/.test(q.textContent));e?.after(visuel(gp))}if(gk>=0){const e=[...$('db').querySelectorAll('p')].find(q=>/gagnez/.test(q.textContent));e?.after(visuelV({kit:gk}))}}};
/* ---------- Coffre des finales ---------- */
// Un lot : {cat, k:'chau|acc|haut|bas|tenue|pad', i} ou {k:'co',n} (pièces). Chaque sorte de lot a la même chance :
// Open : accessoire, chaussettes ou pièces. Pro : haut, bas ou pièces (une fois sur deux). Élite : tenue complète, raquette ou pièces.
const TEN=['haut','bas','chau'],RANGS=['open','pro','elite'];
const lots=v=>[...KITS.flatMap((q,i)=>q.sec&&q.sp===v?[{cat:'open',k:'chau',i},{cat:'pro',k:'haut',i},{cat:'pro',k:'bas',i},{cat:'elite',k:'tenue',i}]:[]),...ACCS.flatMap((q,i)=>q.sec&&q.sp===v?[{cat:'open',k:'acc',i}]:[]),...PADS.flatMap((q,i)=>q.sec&&q.sp===v?[{cat:'elite',k:'pad',i}]:[])].sort((a,b)=>RANGS.indexOf(a.cat)-RANGS.indexOf(b.cat));
const aLot=l=>l.k==='pad'?S.own.pads.includes(l.i):l.k==='acc'?S.own.accs.includes(ACCS[l.i].id):l.k==='tenue'?TEN.every(k=>S.own[PIECES[k][0]].includes(l.i)):S.own[PIECES[l.k][0]].includes(l.i);
function tirer(v,c){const L=lots(v).filter(l=>l.cat===RANGS[c]&&(S.tout||!aLot(l))),pris=a=>a[Math.floor(Math.random()*a.length)],co={k:'co',n:CATS[c].coffre};
  const sortes=(c===0?[['acc'],['chau']]:c===1?[['haut','bas']]:[['tenue'],['pad']]).map(t=>L.filter(l=>t.includes(l.k))).filter(a=>a.length);return pris([co,...sortes.map(pris)])}
function recevoir(l){if(l.k==='co')S.coins+=l.n;else for(const k of l.k==='tenue'?TEN:[l.k]){const o=k==='pad'?S.own.pads:k==='acc'?S.own.accs:S.own[PIECES[k][0]],x=k==='acc'?ACCS[l.i].id:l.i;if(!o.includes(x))o.push(x)}}
function porter(l){if(l.k==='acc')S.acc=ACCS[l.i].id;else for(const k of l.k==='tenue'?TEN:[l.k])S[k]=l.i;save()}
const nomLot=l=>l.k==='co'?`${l.n} pièces`:l.k==='pad'?'Raquette '+PADS[l.i].n:l.k==='acc'?ACCS[l.i].n:l.k==='tenue'?'Tenue complète '+KITS[l.i].n:PIECES[l.k][1]+' '+KITS[l.i].n;
const vueLot=(l,n=2)=>{if(l.k==='tenue'){const d=visuelV({kit:l.i},1);d.append(paire(KITS[l.i]));return d}return l.k==='pad'?visuel(l.i,n>1?3:1.5):l.k==='acc'?visuelV({acc:ACCS[l.i].id},n):l.k==='co'?el('div','rq plus','<span class="co"></span>'):visuelV({[l.k]:l.i},n)};
let CO=null;
function ouvreCoffre(l,v,suite){const q=SERIES.find(q=>q.sp===v)||SERIES[0],c=$('cof'),vue=vueLot(l),fin=()=>{snd('ok');c.hidden=true;CO?.dispose();CO=null;suite()};$('dlg').hidden=true;$('setup').hidden=true;c.className='';c.replaceChildren(el('div','t',`<h2>Coffre du vainqueur</h2><div>${lieu(city(v))}</div>`),el('div','m','Touchez le coffre pour l’ouvrir'));c.hidden=false;
  CO=coffre({crest,col:[q.d,q.b],son:snd,fini(){const d=el('div','lot'),b=el('div','bt'),B=(n,f,a)=>{const e=el('button','go'+(a?' alt':''),`<span>${n}</span>`);e.onclick=ev=>{ev.stopPropagation();f()};b.append(e)};d.append(el('small','',l.k==='co'?'Récompense':'Objet secret'),vue,el('h2','',nomLot(l)));if(l.k!=='co')B('Porter maintenant',()=>{porter(l);fin()});B('Continuer',fin,l.k!=='co');c.className='ouvert';c.replaceChildren(d,b)}});
  c.onclick=()=>{if(!CO||CO.parti)return;CO.ouvrir();c.className='va'}}
function tip(t,d=6){$('tip').textContent=t;$('tip').hidden=false;tipT=d}
function dialog(h,bs){const d=$('db');d.innerHTML=h;for(const[n,f,a]of bs){const b=el('button','go'+(a?' alt':''),`<span>${n}</span>`);b.onclick=()=>{snd('ok');$('dlg').hidden=true;f()};d.append(b)}$('dlg').hidden=false;$('dlg').firstElementChild.scrollTop=0}
function logo(c){const m=c.marque?.logo?{n:c.marque.n,img:c.marque.logo}:LOGO_SCORE,b=$('lg');b.replaceChildren();b.hidden=!m.img&&!m.vide;if(m.img){const i=new Image();i.alt=m.n;i.onerror=()=>b.hidden=true;i.src=m.img;b.append(i)}else b.textContent=m.vide||''}
async function start(g){
  if(screen==='load')return;screen='load';$('setup').hidden=true;$('dlg').hidden=true;$('title').hidden=false;$('bplay').hidden=$('binst').hidden=true;$('load').hidden=false;const bar=$('load').firstChild;bar.style.width='5%';
  const e=g.train?{ids:[S.me===8?14:8],names:['Coach']}:bracket(g.city,g.mode)[g.round],A=g.mode==='s'?[me()]:[me(),mate(g.mode)];let n=0;const tot=A.length+e.ids.length+1,tick=p=>{bar.style.width=5+95*++n/tot+'%';return p};
  try{
    const mk=(i,k)=>{const q=who(i),c=e.club?'#0f6f6a':q.c,kit=city(g.city).glow?{a:['#ff3fb4','#ff7a1a','#25e6ff','#b8ff2e'][(i+k)%4],b:'#17123a',c:'#ffffff',d:'#17123a',s:'#ffffff'}:{a:c,b:'#f4f6fa',c:e.club?'#ffd23a':'#12182a',d:e.club?'#f4f6fa':'#1b2233',s:'#ffffff'};return Player.load({id:i,pays:g.train?'':e.club?'fr':q.pays,sex:q.sex,top:q.top,bot:[q.bot,q.bot==='short'?'bande':'uni'],kit,pad:(i*5+g.city)%PADS.filter(p=>p.m==='weili').length,name:e.names[k],acc:e.club?'cap':['','band','','visor'][i%4],lens:!!e.club},crest).then(tick)};
    const [a,b]=await Promise.all([Promise.all(A.map(p=>Player.load(spec(p),crest).then(tick))),Promise.all(e.ids.map(mk)),setCity(g.city).then(tick)]);
    clearPv();a[0].padS=PADS[S.pad];[...a,...b].forEach(p=>scene.add(p.root));RP=null;
    M=new Match({teams:[a,b],level:g.train?.05:level(city(g.city),g.cat,g.mode,g.round),target:S.pts,ui,snd,stad,aide:S.aide,auto,att:S.att,game:g,train:null});
    M.intro=2.6;M.hold=true;$('title').hidden=true;$('hud').hidden=false;$('tip').hidden=true;show(true);screen='match';paused=false;if(g.train)g.train(M);logo(city(g.city));if(g.train)$('lg').hidden=true;prepPub(city(g.city));ui.score(M);
    ui.msg(g.train?'Entraînement':g.quick?'Match rapide':ROUNDS[g.round]==='Finale'?'Finale':ROUNDS[g.round]+' de finale',g.train?'':A.map(p=>p.name).join(' / ')+' contre '+e.names.join(' / '));msgT=2.4;S.tips++;save();music('m_match');stad.cheer(.8);snd('cheer2',.7);
    try{wake=await navigator.wakeLock?.request('screen')}catch{}
  }catch(x){console.error(x);screen='title';dialog('<h2>Chargement interrompu</h2><p>Vérifiez votre connexion, puis réessayez.</p>',[['Réessayer',()=>start(g)],['Menu',()=>go('hub'),1]])}
}
// Leçons : texte, type de balle envoyée, réussite attendue, répétitions
const LES=[['Placez-vous avec le joystick. Touchez Servir, puis touchez encore dans le vert. Évitez le blanc et le rouge.','',null,1],['Touchez Drive tôt, avant que la balle arrive.','',(k,ch)=>k==='drive'&&ch>.35,2],['Poussez le joystick à gauche ou à droite pendant un drive pour viser.','',(k,ch,s)=>k==='drive'&&Math.abs(s.ax)>.5,2],['Amorti : la balle retombe juste derrière le filet.','',k=>k==='dink',2],['Lob : passez par-dessus le joueur au filet.','court',k=>k==='lob',1],['Balle haute : touchez Smash !','haut',k=>k==='smash',2],['Jauge pleine ! Touchez l’étoile pour le coup signature.','',(k,c,s,star)=>star,1]];
function train(){start({city:CENTRE.id,cat:0,mode:'s',round:0,train(m){let i=0,n=0;const say=()=>tip(`${i+1}/${LES.length}  ${LES[i][0]}${LES[i][3]>1?` (${n}/${LES[i][3]})`:''}`,999),serve=()=>{m.serveTeam=i?1:0;m.srvIdx=0;m.srvNum=1};
  const ok=()=>{if(++n>=LES[i][3]){n=0;i++;snd('ok');if(i>=LES.length){t.end=true;return}t.feed=LES[i][1];if(i===6)m.gaugeS=1;ui.msg('Bien joué !','')}say()};
  const t=m.train={feed:'',end:false,next(){if(t.end){t.fin();return true}if(i===6)m.gaugeS=1;serve();return false},fin(){if(t.f)return;t.f=1;const f=!S.trained;S.trained=true;if(f)S.coins+=50;save();snd('fanfare');$('hud').hidden=true;m.state='over';dialog(`<h2>Vous êtes prêt</h2><p>${f?'Vous gagnez 50 pièces. ':''}Direction l’Open de Paris !</p>`,[['Jouer le tournoi',()=>{endMatch();S.cat=0;go('city',0)}],['Menu',()=>{endMatch();go('hub')},1]])}};
  m.onStrike=(p,k,ch,s,star)=>{if(p.human){if(i&&LES[i]?.[2]?.(k,ch,s,star))ok()}else if(i===0&&m.hits===1)ok()};serve();m.setup(true);say()}})}
function endMatch(){if(RP)finRP();M?.pl.forEach(p=>p.dispose());M=null;RP=null;$('hud').classList.remove('rp');$('rep').hidden=true;$('tip').hidden=true;show(false);$('hud').hidden=true;wake?.release?.().catch?.(()=>{});wake=null;rel()}
function pause(){if(!M||M.state==='over'||paused)return;paused=true;rel();menuPause()}
function menuPause(){
  dialog(`<h2>Pause</h2><dl><dt>Drive</dt><dd>frappe tendue</dd><dt>Amorti</dt><dd>balle courte dans la cuisine</dd><dt>Lob</dt><dd>par-dessus l'adversaire</dd><dt>Smash</dt><dd>sur une balle haute</dd><dt>Cuisine</dt><dd>zone près du filet : volée interdite</dd><dt>Service</dt><dd>placez-vous avec le joystick, un toucher lance la jauge, le second frappe dans le vert ou l’orange</dd><dt>Étoile</dt><dd>coup signature, jauge pleine</dd></dl>`,[['Reprendre',()=>{paused=false}],['Réglages',reglages,1],['Quitter le match',()=>{endMatch();go('hub')},1]]);
}
// Réglages pendant le match : le court reste visible au-dessus pour juger la caméra
const AIDES=[[1,'Forte','Le joueur va seul à la balle. Le joystick sert à viser.'],[2,'Moyenne','Le joueur vous aide, mais le joystick prend la main.'],[3,'Aucune','Le joueur ne bouge que si vous touchez le joystick.']],VUES=[[1,'Éloignée'],[2,'Moyenne'],[3,'Proche']];
function reglages(){dialog('<h2>Réglages</h2>',M?[['Reprendre',()=>{fin();paused=false}],['Retour',()=>{fin();menuPause()},1]]:[['Fermer',()=>{}]]);const D=$('dlg'),h=$('db').firstElementChild,fin=()=>D.classList.remove('clair');if(M)D.classList.add('clair');const bs=[...D.querySelectorAll('.go')],li=el('div','cards two');if(M){li.append(bs[1],bs[0]);$('db').append(li)}
  const choix=(l,k,f)=>{const g=grid('s3',...l.map(([i,n])=>{const b=btn(S[k]===i,n,()=>{S[k]=i;f?.();save();[...g.children].forEach((c,j)=>c.setAttribute('aria-pressed',l[j][0]===i))});return b}));return g},ex=el('div','',AIDES[S.aide-1][2]);
  h.after(lab('Aide au déplacement'),choix(AIDES,'aide',()=>{if(M)M.aide=S.aide;ex.textContent=AIDES[S.aide-1][2]}),ex,lab('Caméra'),choix(VUES,'vue'),lab('Langue'),drapeaux(snd),lab('Musique'),choix([[true,'Avec'],[false,'Sans']],'mus',volumes),lab('Bruitages : balle, public'),choix([[true,'Avec'],[false,'Sans']],'fx',volumes))}
$('bp').onclick=pause;document.addEventListener('visibilitychange',()=>{if(document.hidden){save();pause();AC?.suspend?.()}else{AC?.resume?.();if(screen==='setup'){if(absence()||page==='hub'&&!jour().pris){go('hub');if($('dlg').hidden)accueil()}}}});
$('rep').addEventListener('pointerdown',()=>{if(RP)RP.t=1e9});

/* ---------- Commandes ---------- */
const joy=$('joy'),kn=joy.firstElementChild;let jid=null,jx=0,jy=0;const inp=(x,y)=>{if(M){M.input.x=x;M.input.y=y}};
function rel(){jid=null;joy.style.cssText='';kn.style.transform='';inp(0,0);document.querySelectorAll('.sb.on').forEach(b=>b.classList.remove('on'))}
$('c').addEventListener('pointerdown',e=>{if(screen!=='match'||jid!==null||e.clientX>innerWidth*.56)return;jid=e.pointerId;jx=clamp(e.clientX,70,innerWidth);jy=clamp(e.clientY,70,innerHeight-66);joy.style.left=jx-62+'px';joy.style.top=jy-62+'px';joy.style.bottom='auto'});
addEventListener('pointermove',e=>{if(e.pointerId!==jid)return;let x=(e.clientX-jx)/50,y=(e.clientY-jy)/50;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}kn.style.transform=`translate(${x*42}px,${y*42}px)`;inp(x,y)});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerId===jid)rel();document.querySelectorAll('.sb.on').forEach(b=>b.classList.remove('on'))});
document.querySelectorAll('.sb').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('on');M?.press(b.dataset.k)}));
$('bsv').addEventListener('pointerdown',e=>{e.preventDefault();M?.press('drive')});
addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(!e.target.closest?.('#opts,#db'))e.preventDefault()},{passive:false});document.addEventListener('gesturestart',e=>e.preventDefault());
const KEY={KeyJ:'drive',KeyL:'dink',KeyK:'lob',KeyI:'smash'},kd={};
addEventListener('keydown',e=>{if(!M||e.repeat)return;kd[e.code]=1;if(KEY[e.code])M.press(KEY[e.code]);if(e.code==='Escape')pause();keys()});addEventListener('keyup',e=>{if(!M)return;delete kd[e.code];keys()});
function keys(){if(jid!==null)return;const x=(kd.ArrowRight?1:0)-(kd.ArrowLeft?1:0),y=(kd.ArrowDown?1:0)-(kd.ArrowUp?1:0),l=Math.hypot(x,y)||1;inp(x/l,y/l)}
const gpB=[];function pad(){const g=navigator.getGamepads?.()[0];if(!g||!M||jid!==null)return;const x=g.axes[0],y=g.axes[1];if(Math.hypot(x,y)>.2){inp(x,y);gpB.m=1}else if(gpB.m){inp(0,0);gpB.m=0}['lob','dink','drive','smash'].forEach((k,i)=>{const d=g.buttons[i]?.pressed;if(d&&!gpB[i])M.press(k);if(!d&&gpB[i])M.release();gpB[i]=d})}

/* ---------- Caméra et boucle ---------- */
const cp=new T.Vector3(0,9,22),ct=new T.Vector3(0,1,0),tp=new T.Vector3(),tt=new T.Vector3(),mo=new T.Object3D();let lastT=0,t=0,fs=0,fn=0,slow=0;
const fete=()=>!!(M&&!RP&&M.done&&(M.state==='point'||M.state==='over')&&M.stT>1); // toujours vrai ou faux : toggle(x,undefined) ferait clignoter
function camera(dt){$('hud').classList.toggle('fete',fete());
  const w=innerWidth,h=HT(),a=w/h,port=a<1;let fov=36,k=Math.min(1,dt*4);cam.clearViewOffset();
  if(screen==='match'&&M){
    if(RP){const b=M.ball,h=M.vif.p,s=h.s,ph=h.root.position,p2=RP.t>M.vif.t+.16,ch=RP.p!==p2;RP.p=p2;
      // plan 1 : de côté, au ras du sol, le panneau derrière le frappeur ; plan 2 : la caméra longe le panneau avec la balle
      if(!p2){tp.set(Math.min(5.7,ph.x+(port?4.6:4.1)),port?.95:.85,ph.z-s*1.5);tt.set(ph.x-.4,port?1.12:1.08,ph.z-s*.1);fov=port?52:42}
      else{const z=-s*clamp(-s*b.z,-4,8.8);tp.set(5.6,1,z);tt.set(clamp(b.x,-3,1.6),clamp(b.y*.65,.75,2.2),z);fov=port?56:42}
      k=ch?1:1-Math.exp(-dt*(p2?16:14));if(ch)cam.fov=fov}
    else if(M.intro>0){const u=1-M.intro/2.6,an=lerp(-.9,-.1,u);tp.set(Math.sin(an)*9,lerp(2.2,4,u),9+lerp(-1,4,u));tt.set(0,1,port?2:0);fov=port?56:38;k=1}
    else if(fete()){const q=M.teams[M.won],x=q.reduce((a,p)=>a+p.x,0)/q.length,z=q.reduce((a,p)=>a+p.z,0)/q.length,cz=z+(q.length>1?(port?6:4.6):(port?5:3.8));tp.set(x+1.2,z<0&&cz>0?2.7:1.7,cz);tt.set(x,1.05,z);fov=port?46:34;k=M.fe?Math.min(1,dt*3):1;if(!M.fe){M.fe=1;cam.fov=fov;if(q.length>1){const g=q[0].x<q[1].x?-1:1;q[0].x=x+g*.5;q[1].x=x-g*.5;q[0].z=q[1].z=z}}}
    else{const mx=M.me.x,bx=M.ball.x,v=S.vue-1;if(port){fov=52;const d=clamp(.62/a,1,1.5)*[1.22,1,.76][v],su=[.14,.22,.62][v];tp.set(mx*su+bx*.05,7.1*d,14.3+(d-1)*[9,9,15][v]);tt.set(mx*su*.8,0,[-.6,-.2,.9][v])}else{fov=clamp(32+(1.9-a)*9,30,42)*[1.16,1,.9][v];const su=[.2,.26,.5][v];tp.set(mx*su+bx*.06,[9.6,8.6,7][v],[17,15.5,14][v]);tt.set(mx*su*.8,0,[1,1.5,2][v])}const q=Math.max(0,M.me.z-7.2);tp.z+=q*1.1;tt.z+=q*.8}
  }else if(screen==='setup'&&pv.length){const two=pv.length>1;fov=30;if(page==='look'&&ltab<4&&!two){const e=yeux(pv[0]),d=(ltab===1?1.15:ltab===3?1.9:1.6)*(port?1.12:1);tp.set(0,e.y,3.2+d);tt.set(0,e.y-(ltab===1?0:.03),3.2);port?cam.setViewOffset(w,h,0,h*.255,w,h):cam.setViewOffset(w,h,w*.27,0,w,h);k=Math.min(1,dt*6)}else if(page==='me'&&tab===4&&!two){if(port){tp.set(0,.62,3.2+3.1);tt.set(0,.13,3.2);cam.setViewOffset(w,h,0,h*.255,w,h)}else{tp.set(0,.5,3.2+2.1);tt.set(0,.16,3.2);cam.setViewOffset(w,h,w*.27,0,w,h)}k=Math.min(1,dt*6)}else{if(port){tp.set(0,1.5,3.2+(two?10:9.2));tt.set(0,.93,3.2);cam.setViewOffset(w,h,0,h*.255,w,h)}else{tp.set(0,1.3,3.2+(two?5.2:4.4));tt.set(0,.98,3.2);cam.setViewOffset(w,h,w*.27,0,w,h)}k=Math.min(1,dt*5)}}
  else{const an=Math.sin(t*.07)*.5;tp.set(Math.sin(an)*13,5.4+Math.sin(t*.11),Math.cos(an)*15);tt.set(0,2.2,-3);fov=port?58:42;k=Math.min(1,dt*2.5)}
  cp.lerp(tp,k);ct.lerp(tt,k);cam.position.copy(cp);if(M?.shake>0){M.shake-=dt;cam.position.x+=(Math.random()-.5)*.06;cam.position.y+=(Math.random()-.5)*.06}
  cam.fov+=(fov-cam.fov)*k;cam.lookAt(ct);cam.updateProjectionMatrix()}
function tick(dt){
  {const gl=!!city(stadId)?.glow;for(const p of M?M.pl:pv)if(!!p.fl!==gl)p.fluo(gl);if(ballM.gl!==gl){ballM.gl=gl;ballM.material.emissive.set(gl?'#a8ff00':'#7c8a10');ballM.material.emissiveIntensity=gl?1:.5;trail.material.color.set(gl?'#d8ff3a':'#f3ff7a')}}
  t+=RP&&!paused?dt*.42:dt;stad.update(dt,t);for(const p of pv)p.update(dt);
  if(RP&&M&&!paused){RP.t+=dt*.42;const r=M.rec;while(RP.i<r.length-1&&r[RP.i].t<RP.t)RP.i++;M.show(vue(r,RP));if(RP.i>=r.length-1||M.state==='point'&&RP.t>M.vif.t+.16&&Math.abs(M.ball.z)>10.4){finRP();M.stT=Math.max(M.stT,M.done?2.2:2)}}
  else if(M&&M.replay&&M.state==='point'&&M.stT>.95&&M.rec.length>40&&!paused){M.replay=false;const r=M.rec;RP={t:Math.max(r[0].t,M.vif.t-.95),i:0};stad.pub(pubArt);while(r[RP.i].t<RP.t)RP.i++;M.show(vue(r,RP));stad.bout(true);RP.side=M.ball.x>0?-1:1;$('rep').hidden=false;$('hud').classList.add('rp')}
  if(M&&M.slow>0&&!paused&&!RP){M.slow-=dt;dt*=.38}
  if(M&&!paused&&M.state!=='over'){if(RP){}else if(M.intro>0){M.intro-=dt;if(M.intro<=0){M.hold=false;M.stT=0}for(const p of M.pl)p.update(dt);M.ball.copy(M.hand(M.server()))}else{pad();M.update(dt)}
    if(!M)return;{const s=$('btns').lastElementChild,v=Math.round(M.gaugeS*100);if(s.v!==v){s.v=v;s.style.setProperty('--g',v);s.classList.toggle('full',v>=100)}}{const g=$('sv').firstElementChild;if(M.gauge)g.firstElementChild.style.bottom=`calc(${M.gaugeV()*100}% - 3px)`;g.style.setProperty('--h',M.gaugeH()*100+'%')}
    const b=M.ball;ballM.position.copy(b);ballM.rotation.x+=dt*9;ballM.rotation.y+=dt*4;ballS.position.set(b.x,.013,b.z);ballS.scale.setScalar(1+b.y*.18);ballS.material.opacity=.5/(1+b.y*.5);ballS.visible=trail.visible=!RP; // au ralenti, seule l'ombre réelle

    const H=trail.h;H.unshift(b.clone());H.length=Math.min(H.length,18);const fast=M.live&&M.incoming>10||M.live&&M.hits>1;for(let i=0;i<9;i++){const q=H[i*2];mo.position.copy(q||b);mo.scale.setScalar(fast&&q?1-i*.1:0);mo.updateMatrix();trail.setMatrixAt(i,mo.matrix)}trail.instanceMatrix.needsUpdate=true;
    const me=M.me;ring.position.x=me.x;ring.position.z=me.z;ring.visible=!RP&&!(M.state==='point'&&M.done);const c=M.shot?clamp((M.time-M.shot.t)/.75):0;if(Math.abs((ring.c||0)-c)>.03){ring.c=c;ring.ch.geometry.dispose();ring.ch.geometry=new T.RingGeometry(.52,.64,40,1,Math.PI/2,Math.max(.01,c*Math.PI*2))}ring.ch.visible=c>0;
    const P=me.plan;mark.visible=!!(P&&me.human&&M.state==='rally');if(mark.visible){mark.position.x=P.c.x;mark.position.z=P.c.z}}
  if(fete()&&M.state==='over')for(const p of M.pl)p.update(dt);
  if(msgT>0&&(msgT-=dt)<=0)$('msg').className='';if(tipT>0&&(tipT-=dt)<=0)$('tip').hidden=true}
function frame(n){requestAnimationFrame(frame);const dt=Math.min(.05,(n-lastT)/1000||.016);lastT=n;if(!stad)return;if(CO){CO.update(dt,innerWidth,HT());const x=R.toneMappingExposure;R.toneMappingExposure=1.05;R.render(CO.scene,CO.cam);R.toneMappingExposure=x;return}tick(dt);camera(dt);R.render(scene,cam);
  // qualité adaptée au téléphone
  fs+=dt;if(RP){fs=fn=0}else if(++fn===90){const f=90/fs;if(f<44&&dpr>1){slow++;if(slow>1){dpr=Math.max(1,dpr-.25);size();R.render(scene,cam);slow=0}}else slow=0;fs=fn=0}}
requestAnimationFrame(frame);

// Mode « tout débloqué », pour essayer et montrer le jeu : 5 touchers rapides sur le logo de l'écran d'accueil. La vraie progression est mise de côté et se retrouve de la même façon.
// À retirer avant l'ouverture au public : effacer ce bloc.
{const CLES=['own','cups','coins','sp','lvl','xp','att','stats','claim','jour','cup','top','bot','haut','bas','chau','shoe','pad','acc','lens','me','mate','cat'];let n=0,t0=0;const g=$('title').querySelector('img');
 g.addEventListener('pointerdown',()=>{const t=performance.now();n=t-t0<700?n+1:1;t0=t;if(n<5||$('bplay').hidden)return;n=0;
  if(S.tout)return dialog('<h2>Tout est débloqué</h2><p>Revenir à votre vraie progression ?</p>',[['Revenir à ma progression',()=>{const a=S.avant||{};for(const k of CLES)if(k in a)S[k]=a[k];else delete S[k];for(const k of CLES)if(S[k]===undefined)S[k]=structuredClone(DEF[k]);S.tout=false;delete S.avant;save();home()}],['Garder tout débloqué',()=>{},1]]);
  dialog('<h2>Tout débloquer ?</h2><p>Tournois, catégories, champions, raquettes, tenues, chaussures et accessoires. Votre progression est mise de côté : refaites le même geste pour la retrouver.</p>',[['Tout débloquer',()=>{S.avant=structuredClone(Object.fromEntries(CLES.map(k=>[k,S[k]])));S.tout=true;
   S.own=toutAvoir();S.coins=99999;S.sp+=30;save();snd('fanfare',.6);home()}],['Annuler',()=>{},1]])})}
$('binst').onclick=()=>{unlock();snd('ok');install()};
/* ---------- Démarrage ---------- */
(async()=>{const bar=$('load').firstChild;let n=0;const s=p=>p.then(v=>{bar.style.width=++n/5*100+'%';return v});
  try{
    await s(Promise.all([document.fonts.load('20px Titre'),document.fonts.load('20px Texte')]));crest=await s(img('d/crest.webp'));await s(loadAnim());
    await s(setCity(S.cup?.city??0));props();await s(Promise.all([cbin(`d/p${me().look?.face??S.me}.json`),cbin(`d/s${me().sex}.json`)]));home();
    if('serviceWorker'in navigator&&isSecureContext&&!/claude/.test(location.hostname+document.referrer)){const h=$('hors'),sw=navigator.serviceWorker,dit=t=>{h.hidden=false;h.textContent=t};
      sw.addEventListener('message',e=>{const {n,sur}=e.data||{};if(sur)dit(n<sur?`Enregistrement du jeu sur le téléphone : ${Math.floor(n/sur*100)} %`:'Prêt à jouer sans connexion')});
      sw.register('sw.js',{updateViaCache:'none'}).then(r=>{if(r.active&&!r.installing)dit('Prêt à jouer sans connexion')}).catch(()=>{});}
  }catch(e){console.error(e);$('load').hidden=true;dialog('<h2>Chargement impossible</h2><p>Vérifiez votre connexion, puis rechargez la page.</p>',[['Recharger',()=>location.reload()]])}})();
$('title').append(drapeaux(snd));
self.__pwt={tirer,ouvreCoffre,lots,nomLot,get CO(){return CO},manque,choisir,T,scene,R,yeux,ville:setCity,photo(){stad.update(.01,1);const c=new T.PerspectiveCamera(52,innerWidth/innerHeight,.1,400);c.position.set(0,7.5,15);c.lookAt(-1,9.5,-30);c.updateMatrixWorld();R.render(scene,c)},get M(){return M},get S(){return S},start,tick,camera,go,home,train,bracket,logo,render:()=>R.render(scene,cam),info:()=>R.info.render,set tab(v){tab=v},set ltab(v){ltab=v},get pv(){return pv},MP,set brand(v){brand=v},get RP(){return RP},prepPub};
