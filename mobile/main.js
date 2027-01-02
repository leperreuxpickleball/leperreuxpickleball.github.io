// Écrans, commandes tactiles, son, caméra et boucle de jeu.
import * as T from './three.js';
import {Player,KITS,SHOES,photosShoes,PADS,TOPS,BOTS,padTex,cbin,loadAnim,clamp,lerp} from './player.js';
import {stadium} from './stadium.js';
import {drapeaux,langue,choisir,manque} from './langue.js';
import {Match} from './match.js';
const $=i=>document.getElementById(i),img=u=>new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=u});
const auto=location.hash==='#demo';

/* ---------- Joueurs et tableau ---------- */
const ME=[{id:0,sex:'f',first:'Camille',name:'Duval',d:'Pose la balle où elle veut.'},{id:3,sex:'f',first:'Amina',name:'El Fassi',d:'Un coup droit qui claque.'},
  {id:8,sex:'m',first:'Hugo',name:'Marchand',d:'Un amorti sur mesure.'},{id:14,sex:'m',first:'Marcus',name:'Hill',d:'Remplit le court à lui seul.'}];
const ADV={1:['Reed','f','#e8609a'],2:['Tran','f','#c8202c'],4:['Romero','f','#6f5ae0'],5:['Mackenzie','f','#2f9e44'],6:['Brooks','f','#2aa4bf'],7:['Solberg','f','#33415e'],
  9:['Banks','m','#ff6f3a'],10:['Pham','m','#d9b21f'],11:['Amrani','m','#d06a14'],12:['Vargas','m','#c8264a'],13:['Turner','m','#1f8f4a'],15:['Mori','m','#33415e']};
const MESH={2:['tee','short'],5:['tee','skirt'],6:['tank','short'],10:['tee','short'],12:['tee','short'],13:['polo','short'],15:['tee','short']};
const ROUNDS=['1/8','1/4','1/2','Finale'],LVL=[.18,.42,.64,.86];
// En double messieurs et dames, les 1/8 se jouent contre une paire du club (visages repris, casquette et lunettes)
const DRAW={s:{f:[[5],[6],[4],[1]],m:[[11],[13],[12],[15]]},d:{f:[[2,5,'Lambert','Moreau'],[2,6],[4,5],[1,7]],m:[[10,13,'Petit','Garnier'],[11,13],[10,12],[9,15]]},x:{f:[[6,11],[2,10],[4,12],[1,9]],m:[[6,11],[2,10],[4,12],[1,9]]}};
const MODES=[['s','Simple','Un contre un'],['d','Double','Deux femmes ou deux hommes'],['x','Double mixte','Une femme et un homme']];

/* ---------- Sauvegarde ---------- */
const DEF={mode:'s',me:8,mate:0,top:'tee',bot:0,kit:'bleu',shoe:0,pad:1,round:0,pts:7,assist:true,mus:true,fx:true,run:false,tips:0};
let S={...DEF};try{S={...DEF,...JSON.parse(localStorage.getItem('pwt-demo')||'{}')}}catch{}
if(S.sound===false)S.mus=S.fx=false;delete S.sound;
const save=()=>{try{localStorage.setItem('pwt-demo',JSON.stringify(S))}catch{}};
const meDef=()=>ME.find(p=>p.id===S.me),mates=()=>{const m=meDef();return S.mode==='x'?ME.filter(p=>p.sex!==m.sex):ME.filter(p=>p.sex===m.sex&&p!==m)};
const mateDef=()=>mates().find(p=>p.id===S.mate)||mates()[0];
const draw=()=>DRAW[S.mode][meDef().sex],advNames=r=>{const e=draw()[r];return typeof e[2]==='string'?[e[2],e[3]]:e.map(i=>ADV[i][0])},advIds=r=>draw()[r].filter(i=>typeof i==='number');

/* ---------- Rendu ---------- */
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
let dpr=Math.min(devicePixelRatio||1,2);const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.25,320);
// iPhone, jeu installé : la hauteur annoncée oublie parfois la barre d'état et laisse une bande vide en bas. On dessine jusqu'au bord.
const bas=()=>{const d=navigator.standalone&&innerHeight>innerWidth?self.screen.height-innerHeight:0;return d>0&&d<90?d:0},HT=()=>innerHeight+bas();
function size(){const w=innerWidth,h=HT();$('c').style.height=h+'px';R.setPixelRatio(dpr);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}addEventListener('resize',size);size();for(const d of[300,1200])setTimeout(size,d);
let crest,crestW,stad,ballM,ballS,trail,ring,mark;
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
function snd(n,v=1){if(!AC||!bufs[n]||AC.state!=='running')return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=bufs[n];if(/hit|bounce/.test(n))s.playbackRate.value=.94+Math.random()*.12;g.gain.value=v;s.connect(g).connect(AC.g);s.start()}
async function loop(n,v){const b=await dec(n),s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.loop=true;g.gain.value=v;s.connect(g).connect(/^m_/.test(n)?AC.m:AC.g);s.start();return{stop(){g.gain.setTargetAtTime(0,AC.currentTime,.3);s.stop(AC.currentTime+1.5)}}}
async function music(n){musN=n;if(!AC)return;mus?.stop();mus=null;amb?.stop();amb=null;try{const m=await loop(n,n==='m_match'?.16:.4);if(musN!==n)return m.stop();mus=m;if(n==='m_match'&&!amb)amb=await loop('l_crowd',.35)}catch{}}
addEventListener('pointerdown',unlock,true);addEventListener('pointerup',unlock,true);

/* ---------- Aperçu du joueur ---------- */
let pv=[],pvTok=0;
const spec=(p,i)=>({id:p.id,sex:p.sex,top:S.top,bot:BOTS[p.sex][S.bot].slice(0,2),kit:KITS[S.kit],shoe:S.shoe,pad:S.pad,name:p.name});
async function preview(list){const k=++pvTok,n=await Promise.all(list.map(p=>Player.load(spec(p),crest)));if(k!==pvTok){n.forEach(p=>p.dispose());return}pv.forEach(p=>p.dispose());pv=n;n.forEach((p,i)=>{scene.add(p.root);p.x=n.length>1?(i?.52:-.52):0;p.z=3.2;p.yaw=n.length>1?(i?-.22:.22):STEPS()[step]==='shoe'?.75:.25;p.emote('idle',true);p.ew=1})}
function clearPv(){pvTok++;pv.forEach(p=>p.dispose());pv=[]}

/* ---------- Écrans ---------- */
let screen='title',step=0,M=null,paused=false,tipT=0,RP=null;
// Position exacte dans l'enregistrement, entre deux images
const vue=(r,q)=>{if(!q.i)return 0;const a=r[q.i-1].t,b=r[q.i].t;return q.i-1+clamp((q.t-a)/Math.max(1e-4,b-a))};
function finRP(){RP=null;stad.bout(false);$('rep').hidden=true;$('hud').classList.remove('rp')}
const STEPS=()=>['mode','me',...(S.mode==='x'?['mate']:[]),'kit','shoe','pad','draw'];
const btn=(on,html,f,c='')=>{const b=document.createElement('button');b.className='k '+c;b.setAttribute('aria-pressed',on);b.innerHTML=html;b.onclick=()=>{snd('nav',.6);f()};return b};
const grid=(c,...k)=>{const d=document.createElement('div');d.className='cards '+c;d.append(...k);return d},lab=t=>{const d=document.createElement('div');d.className='lab';d.textContent=t;return d};
const face=(p,on,f)=>btn(on,`<img src="d/face${p.id}.webp" alt=""><span>${p.first}<b>${p.name}</b></span>`,f,'pic');
const SP={};
function setup(){
  screen='setup';$('title').hidden=true;$('hud').hidden=true;$('setup').hidden=false;show(false);const k=STEPS()[step],o=$('opts');o.replaceChildren();o.scrollTop=0;$('snext').firstChild.textContent='Suivant';$('sback').textContent='Retour';
  const re=()=>{save();setup()};
  if(k==='mode'){$('sh').textContent='Choisissez votre tableau';o.append(grid('',...MODES.map(([i,n,d])=>btn(S.mode===i,`<b>${n}</b><small>${d}</small>`,()=>{S.mode=i;re()}))),lab('Longueur des matchs'),grid('',...[5,7,11].map(n=>btn(S.pts===n,`<b>${n} points</b><small>2 points d'écart</small>`,()=>{S.pts=n;re()}))));preview([ME[0],ME[2]])}
  if(k==='me'){$('sh').textContent='Choisissez votre joueur';o.append(grid('two',...ME.map(p=>face(p,S.me===p.id,()=>{S.me=p.id;if(S.bot>2)S.bot=0;re()}))));const p=document.createElement('div');p.textContent=meDef().d+(S.mode==='d'?` Partenaire : ${mateDef().first} ${mateDef().name}.`:'');o.append(p);preview([meDef()])}
  if(k==='mate'){$('sh').textContent='Choisissez votre partenaire';o.append(grid('two',...mates().map(p=>face(p,mateDef()===p,()=>{S.mate=p.id;re()}))));preview([meDef(),mateDef()])}
  if(k==='kit'){$('sh').textContent='Choisissez votre tenue';const K=KITS,sw=document.createElement('div');sw.className='sw';for(const i in K)sw.append(btn(S.kit===i,`<i style="background:linear-gradient(90deg,${K[i].a} 50%,${K[i].b} 50%)"></i>${K[i].n}`,()=>{S.kit=i;re()}));
    o.append(sw,lab('Haut'),grid('',...TOPS.map(([i,n])=>btn(S.top===i,n,()=>{S.top=i;re()}))),lab('Bas'),grid('',...BOTS[meDef().sex].map((b,i)=>btn(S.bot===i,b[2],()=>{S.bot=i;re()}))));preview([meDef()])}
  if(k==='shoe'){$('sh').textContent='Choisissez vos chaussures';const bs=SHOES.map((q,i)=>btn(S.shoe===i,q.n,()=>{S.shoe=i;re()})),d=document.createElement('div');bs.forEach(b=>{const v=document.createElement('canvas');v.className='sho';v.width=360;v.height=240;b.prepend(v)});d.textContent=SHOES[S.shoe].d;o.append(grid('s3',...bs),d);
    (SP[meDef().id+S.kit]??=photosShoes(R,`d/p${meDef().id}.json`,KITS[S.kit],()=>R.render(scene,cam))).then(l=>bs.forEach((b,i)=>b.firstChild.getContext('2d').drawImage(l[i],0,0))).catch(e=>console.error(e));preview([meDef()])}
  if(k==='pad'){$('sh').textContent='Choisissez votre raquette';o.append(grid('',...PADS.map((p,i)=>{const b=btn(S.pad===i,`<b>${p.n}</b>`,()=>{S.pad=i;re()}),c=padTex(i,crest).image,w=document.createElement('canvas');w.width=230;w.height=230;const x=w.getContext('2d'),pw=118*p.w;
      x.fillStyle='#20242c';x.fillRect(104,150,22,78);x.beginPath();x.roundRect(115-pw/2,4,pw,158*p.h,30);x.fill();x.save();x.beginPath();x.roundRect(115-pw/2+3,7,pw-6,158*p.h-6,28);x.clip();x.drawImage(c,115-pw/2+3,7,pw-6,158*p.h-6);x.restore();b.prepend(w);return b})));
    const q=PADS[S.pad],d=document.createElement('div');d.innerHTML=`${q.d}<div class="bar">Vitesse<i style="--v:${q.pow*100}%"></i>Contrôle<i style="--v:${q.ctl*100}%"></i>Tolérance<i style="--v:${q.rea*100}%"></i></div>`;o.append(d);preview([meDef()])}
  if(k==='draw'){$('sh').textContent='Tournoi de la Marne';$('snext').firstChild.textContent=S.round?'Jouer le match':'Entrer sur le court';const d=document.createElement('div');d.style.cssText='display:flex;flex-direction:column;gap:7px';
    ROUNDS.forEach((n,i)=>{const r=document.createElement('div');r.className='rd '+(i<S.round?'ok':i===S.round?'now':'');r.innerHTML=`<b>${n}</b><span class="f">${advIds(i).map(a=>`<img src="d/face${a}.webp" alt="">`).join('')}<span>${advNames(i).join(' / ')}</span></span><span>${i<S.round?'Gagné':i===S.round?'À jouer':''}</span>`;d.append(r)});o.append(d);preview(S.mode==='s'?[meDef()]:[meDef(),mateDef()])}
  music('m_menu');
}
$('snext').onclick=()=>{snd('ok');if(STEPS()[step]==='draw')return start();step++;if(STEPS()[step]==='draw'){S.run=true;save()}setup()};
$('sback').onclick=()=>{snd('back');if(!step||S.run&&S.round&&STEPS()[step]==='draw'){home()}else{step--;setup()}};
function home(){screen='title';clearPv();show(false);$('setup').hidden=$('hud').hidden=$('dlg').hidden=true;$('title').hidden=false;$('load').hidden=true;$('bplay').hidden=false;$('bplay').firstChild.textContent=S.run&&S.round?'Nouveau tournoi':'Jouer';$('bcont').hidden=!(S.run&&S.round);music('m_menu')}
$('bplay').onclick=()=>{unlock();snd('ok');full();S.round=0;S.run=false;save();step=0;setup()};
$('bcont').onclick=()=>{unlock();snd('ok');full();step=STEPS().length-1;setup()};
function full(){if(matchMedia('(pointer:coarse)').matches)document.documentElement.requestFullscreen?.({navigationUI:'hide'}).catch(()=>{})}

/* ---------- Match ---------- */
let msgT=0,wake;
const ui={
  score(m){const n=m.teams.map(t=>t.map(p=>p.o.name).join(' / ')),s=$('sc');s.replaceChildren();for(const t of[0,1]){const a=document.createElement('div'),b=document.createElement('div'),c=document.createElement('div');a.className='d';if(m.serveTeam===t){const q=m.dbl?m.srvNum:1;for(let i=0;i<q;i++)a.append(document.createElement('i'))}b.textContent=n[t];c.className='n';c.textContent=m.score[t];s.append(a,b,c)}},
  msg(a,b,c=''){const m=$('msg');m.className='on '+c;m.children[0].textContent=a;m.children[1].textContent=b||'';msgT=c?1.9:1.05},
  rally(n){$('info').textContent=n>4?n+' frappes':''},
  serve(s){$('sv').hidden=!s;$('bsv').textContent=s==='run'?'Frapper':'Servir';$('btns').hidden=!!s;},
  over(win,sc){snd(win?'fanfare':'back');const last=S.round===3,c=win&&last;let h;$('hud').hidden=true;
    if(win){if(!last){S.round++}else{S.round=0;S.run=false}save()}
    h=c?`<h2>Vainqueur du Tournoi de la Marne</h2><div class="big">${sc[0]} - ${sc[1]}</div><p>Vous avez gagné la finale au Perreux. Merci d'avoir joué à la démo de Pickleball World Tour.</p>`:win?`<h2>Match gagné</h2><div class="big">${sc[0]} - ${sc[1]}</div><p>Prochain tour : ${ROUNDS[S.round]==='Finale'?'la finale':ROUNDS[S.round]} contre ${advNames(S.round).join(' et ')}.</p>`:`<h2>Match perdu</h2><div class="big">${sc[0]} - ${sc[1]}</div><p>Vous restez en ${ROUNDS[S.round]==='Finale'?'finale':ROUNDS[S.round]} : rejouez ce match pour continuer.</p>`;
    dialog(h,[[c?'Retour au titre':win?'Voir le tableau':'Rejouer',()=>{if(c){endMatch();home()}else if(win){endMatch();step=STEPS().length-1;setup()}else{endMatch();start()}}],...(c?[]:[['Quitter',()=>{endMatch();home()},1]])])}};
function tip(t){$('tip').textContent=t;$('tip').hidden=false;tipT=6}
function dialog(h,bs){const d=$('db');d.innerHTML=h;for(const[n,f,a]of bs){const b=document.createElement('button');b.className='go'+(a?' alt':'');b.innerHTML=`<span>${n}</span>`;b.onclick=()=>{snd('ok');$('dlg').hidden=true;f()};d.append(b)}$('dlg').hidden=false}
// Case à côté du score : mettre le logo dans d/ et indiquer img:'d/logo.png'. Sans logo, le texte « vide » s'affiche.
const LOGO_SCORE={n:'Le Perreux Pickleball Club',img:'d/crest.webp',vide:''};
function logo(m=LOGO_SCORE){const b=$('lg');b.replaceChildren();b.hidden=!m.img&&!m.vide;if(m.img){const i=new Image();i.alt=m.n;i.onerror=()=>b.hidden=true;i.src=m.img;b.append(i)}else b.textContent=m.vide||''}
async function start(){
  screen='load';$('setup').hidden=true;$('dlg').hidden=true;$('title').hidden=false;$('bplay').hidden=$('bcont').hidden=true;$('load').hidden=false;const bar=$('load').firstChild;bar.style.width='5%';
  const r=S.round,names=advNames(r),club=typeof draw()[r][2]==='string',A=S.mode==='s'?[meDef()]:[meDef(),mateDef()];let n=0;const tot=A.length+names.length,tick=p=>{bar.style.width=5+95*++n/tot+'%';return p};
  try{
    const mk=(i,k)=>{const[,sex,c]=ADV[i],q=MESH[i]||['tank',sex==='f'?'skirt':'short'],kit={a:club?'#0f6f6a':c,b:'#f4f6fa',c:club?'#ffd23a':'#12182a',d:club?'#f4f6fa':'#1b2233',s:'#ffffff',t:'#fff'};return Player.load({id:i,sex,top:q[0],bot:[q[1],q[1]==='short'?'bande':'uni'],kit,pad:(i+1)%3,name:names[k],cap:club},crest).then(tick)};
    const [a,b]=await Promise.all([Promise.all(A.map(p=>Player.load(spec(p),crest).then(tick))),Promise.all(advIds(r).map(mk))]);
    clearPv();a.forEach((p,i)=>{if(!i)p.padS=PADS[S.pad]});[...a,...b].forEach(p=>scene.add(p.root));
    M=new Match({teams:[a,b],level:S.mode==='s'?[.36,.62,.86,1.04][r]:LVL[r],target:S.pts,ui,snd,stad,assist:S.assist,auto});
    M.intro=2.6;M.hold=true;$('title').hidden=true;$('hud').hidden=false;show(true);screen='match';paused=false;logo();ui.score(M);ui.msg(ROUNDS[r]==='Finale'?'Finale':ROUNDS[r]+' de finale',(S.mode==='s'?meDef().name:A.map(p=>p.name).join(' / '))+' contre '+names.join(' / '));msgT=2.4;S.tips++;save();music('m_match');stad.cheer(.8);snd('cheer2',.7);
    try{wake=await navigator.wakeLock?.request('screen')}catch{}
  }catch(e){console.error(e);dialog('<h2>Chargement interrompu</h2><p>Vérifiez votre connexion, puis réessayez.</p>',[['Réessayer',start],['Retour',home,1]])}
}
function endMatch(){if(RP)finRP();M?.pl.forEach(p=>p.dispose());M=null;show(false);$('hud').hidden=true;wake?.release?.().catch?.(()=>{});wake=null;rel()}
function pause(){if(!M||M.state==='over'||paused)return;paused=true;rel();const tg=(i,n,k)=>`<button class="tg" id="${i}">${n}<b>${S[k]?'Oui':'Non'}</b></button>`;
  dialog(`<h2>Pause</h2><dl><dt>Service</dt><dd>placez-vous avec le joystick, un toucher lance la jauge, le second frappe dans le vert ou l’orange</dd><dt>Drive</dt><dd>frappe tendue</dd><dt>Amorti</dt><dd>balle courte dans la cuisine</dd><dt>Cuisine</dt><dd>zone près du filet : volée interdite</dd><dt>Lob</dt><dd>par-dessus l'adversaire</dd><dt>Smash</dt><dd>sur une balle haute</dd></dl>${tg('ta','Déplacement assisté','assist')}${tg('ts','Musique','mus')}${tg('tf','Bruitages','fx')}`,[['Reprendre',()=>{paused=false}],['Quitter le match',()=>{endMatch();home()},1]]);
  $('db').querySelector('.go').before(drapeaux(snd));$('ta').onclick=e=>{S.assist=!S.assist;M.assist=S.assist;save();e.currentTarget.lastChild.textContent=S.assist?'Oui':'Non'};for(const [i,k] of[['ts','mus'],['tf','fx']])$(i).onclick=e=>{S[k]=!S[k];volumes();save();e.currentTarget.lastChild.textContent=S[k]?'Oui':'Non'}}
$('bp').onclick=pause;$('rep').addEventListener('pointerdown',()=>{if(RP)RP.t=1e9});document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();AC?.suspend?.()}else AC?.resume?.()});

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
const cp=new T.Vector3(0,9,22),ct=new T.Vector3(0,1,0),tp=new T.Vector3(),tt=new T.Vector3(),mo=new T.Object3D();let last=0,t=0,fs=0,fn=0,slow=0;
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
    else{const mx=M.me.x,bx=M.ball.x;if(port){fov=52;const d=clamp(.62/a,1,1.5);tp.set(mx*.22+bx*.05,7.1*d,14.3+(d-1)*9);tt.set(mx*.16,0,-.2)}else{fov=clamp(32+(1.9-a)*9,30,42);tp.set(mx*.26+bx*.06,8.6,15.5);tt.set(mx*.2,0,1.5)}const q=Math.max(0,M.me.z-7.2);tp.z+=q*1.1;tt.z+=q*.8}
  }else if(screen==='setup'&&pv.length){const two=pv.length>1;fov=30;if(STEPS()[step]==='shoe'){if(port){tp.set(0,.62,3.2+3.1);tt.set(0,.13,3.2);cam.setViewOffset(w,h,0,h*.255,w,h)}else{tp.set(0,.5,3.2+2.1);tt.set(0,.16,3.2);cam.setViewOffset(w,h,w*.27,0,w,h)}}else if(port){tp.set(0,1.5,3.2+(two?10:9.2));tt.set(0,.93,3.2);cam.setViewOffset(w,h,0,h*.255,w,h)}else{tp.set(0,1.3,3.2+(two?5.2:4.4));tt.set(0,.98,3.2);cam.setViewOffset(w,h,w*.27,0,w,h)}k=Math.min(1,dt*5)}
  else{const an=Math.sin(t*.07)*.5;tp.set(Math.sin(an)*13,5.4+Math.sin(t*.11),Math.cos(an)*15);tt.set(0,2.2,-3);fov=port?58:42;k=Math.min(1,dt*2.5)}
  cp.lerp(tp,k);ct.lerp(tt,k);cam.position.copy(cp);if(M?.shake>0){M.shake-=dt;cam.position.x+=(Math.random()-.5)*.06;cam.position.y+=(Math.random()-.5)*.06}
  cam.fov+=(fov-cam.fov)*k;cam.lookAt(ct);cam.updateProjectionMatrix()}
function tick(dt){
  t+=RP&&!paused?dt*.42:dt;stad.update(dt,t);for(const p of pv)p.update(dt);
  if(RP&&M&&!paused){RP.t+=dt*.42;const r=M.rec;while(RP.i<r.length-1&&r[RP.i].t<RP.t)RP.i++;M.show(vue(r,RP));if(RP.i>=r.length-1||M.state==='point'&&RP.t>M.vif.t+.16&&Math.abs(M.ball.z)>10.4){finRP();M.stT=Math.max(M.stT,M.done?2.2:2)}}
  else if(M&&M.replay&&M.state==='point'&&M.stT>.95&&M.rec.length>40&&!paused){M.replay=false;const r=M.rec;RP={t:Math.max(r[0].t,M.vif.t-.95),i:0};while(r[RP.i].t<RP.t)RP.i++;M.show(vue(r,RP));stad.bout(true);$('rep').hidden=false;$('hud').classList.add('rp')}
  if(M&&!paused&&M.state!=='over'){if(RP){}else if(M.intro>0){M.intro-=dt;if(M.intro<=0){M.hold=false;M.stT=0}for(const p of M.pl)p.update(dt);M.ball.copy(M.hand(M.server()))}else{pad();M.update(dt)}
    if(!M)return;{const g=$('sv').firstElementChild;if(M.gauge)g.firstElementChild.style.bottom=`calc(${M.gaugeV()*100}% - 3px)`;g.style.setProperty('--h',M.gaugeH()*100+'%')}
    const b=M.ball;ballM.position.copy(b);ballM.rotation.x+=dt*9;ballM.rotation.y+=dt*4;ballS.position.set(b.x,.013,b.z);ballS.scale.setScalar(1+b.y*.18);ballS.material.opacity=.5/(1+b.y*.5);ballS.visible=trail.visible=!RP; // au ralenti, seule l'ombre réelle

    const H=trail.h;H.unshift(b.clone());H.length=Math.min(H.length,18);const fast=M.live&&M.incoming>10||M.live&&M.hits>1;for(let i=0;i<9;i++){const q=H[i*2];mo.position.copy(q||b);mo.scale.setScalar(fast&&q?1-i*.1:0);mo.updateMatrix();trail.setMatrixAt(i,mo.matrix)}trail.instanceMatrix.needsUpdate=true;
    const me=M.me;ring.position.x=me.x;ring.position.z=me.z;ring.visible=!RP&&!(M.state==='point'&&M.done);const c=M.shot?clamp((M.time-M.shot.t)/.75):0;if(Math.abs((ring.c||0)-c)>.03){ring.c=c;ring.ch.geometry.dispose();ring.ch.geometry=new T.RingGeometry(.52,.64,40,1,Math.PI/2,Math.max(.01,c*Math.PI*2))}ring.ch.visible=c>0;
    const P=me.plan;mark.visible=!!(P&&me.human&&M.state==='rally');if(mark.visible){mark.position.x=P.c.x;mark.position.z=P.c.z}}
  if(fete()&&M.state==='over')for(const p of M.pl)p.update(dt);
  if(msgT>0&&(msgT-=dt)<=0)$('msg').className='';if(tipT>0&&(tipT-=dt)<=0)$('tip').hidden=true}
function frame(n){requestAnimationFrame(frame);const dt=Math.min(.05,(n-last)/1000||.016);last=n;if(!stad)return;tick(dt);camera(dt);R.render(scene,cam);
  // qualité adaptée au téléphone
  fs+=dt;if(RP){fs=fn=0}else if(++fn===90){const f=90/fs;if(f<44&&dpr>1){slow++;if(slow>1){dpr=Math.max(1,dpr-.25);size();R.render(scene,cam);slow=0}}else slow=0;fs=fn=0}}
requestAnimationFrame(frame);

/* ---------- Démarrage ---------- */
(async()=>{const bar=$('load').firstChild;let n=0;const s=p=>p.then(v=>{bar.style.width=++n/6*100+'%';return v});
  try{
    await s(Promise.all([document.fonts.load('20px Titre'),document.fonts.load('20px Texte')]));[crest,crestW]=await Promise.all([s(img('d/crest.webp')),s(img('d/clubw.webp'))]);await s(loadAnim());
    stad=await s(stadium(scene,crestW));props();await s(cbin(`d/p${S.me}.json`));home();
    if('serviceWorker'in navigator&&location.protocol==='https:'&&!/claude/.test(location.hostname+document.referrer))navigator.serviceWorker.register('sw.js').catch(()=>{});
  }catch(e){console.error(e);$('load').hidden=true;dialog('<h2>Chargement impossible</h2><p>Vérifiez votre connexion, puis rechargez la page.</p>',[['Recharger',()=>location.reload()]])}})();
$('title').append(drapeaux(snd));
self.__pwt={manque,choisir,get M(){return M},get RP(){return RP},S,start,tick,camera,render:()=>R.render(scene,cam),info:()=>R.info.render,set scr(v){screen=v},setup,set step(v){step=v},home};
