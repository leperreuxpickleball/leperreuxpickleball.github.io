// Écrans, commandes tactiles, son, caméra et boucle de jeu.
import * as T from './three.js';
import {Player,padIcon,cbin,loadAnim,clamp,lerp} from './player.js';
import {PADS,MARQUES,KITS,TOPS,BOTS,ACCS,LENS,CAST,CITIES,CATS,SPONSORS,CONTACT,QUESTS} from './data.js';
import {stadium} from './stadium.js';
import {Match} from './match.js';
const $=i=>document.getElementById(i),img=u=>new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=u});
const auto=location.hash==='#demo';

/* ---------- Profil et sauvegarde ---------- */
const DEF={v:3,me:8,mate:14,top:'tee',bot:0,kit:0,pad:0,acc:'',lens:false,pts:5,assist:true,sound:true,tips:0,coins:200,xp:0,lvl:1,sp:0,att:{v:0,p:0,c:0},
  own:{pads:[0],kits:[0,1],accs:[''],lens:false,cast:[0,3,8,14]},cups:{},stats:{},claim:{},cup:null,trained:false,quick:{city:0,cat:0,mode:'s'},mode:'s'};
let S=structuredClone(DEF);try{const q=JSON.parse(localStorage.getItem('pwt-3')||'{}');S={...S,...q,own:{...S.own,...q.own},att:{...S.att,...q.att}}}catch{}
const save=()=>{try{localStorage.setItem('pwt-3',JSON.stringify(S))}catch{}};
const who=id=>CAST.find(p=>p.id===id),me=()=>who(S.me),city=id=>CITIES.find(c=>c.id===id),open=c=>c.need===undefined||!!S.cups[c.need+'-0'];
const need=()=>100+S.lvl*50,MODES=[['s','Simple'],['d','Double'],['x','Mixte']],ROUNDS=['1/8','1/4','1/2','Finale'];
function mates(mode){const m=me();return CAST.filter(p=>p!==m&&S.own.cast.includes(p.id)&&(mode==='x'?p.sex!==m.sex:p.sex===m.sex))}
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
const level=(c,cat,mode,r)=>Math.min(1.2,c.lvl+CATS[cat].add+(mode==='s'?.2:0)+r*(.11+cat*.02));

/* ---------- Rendu ---------- */
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
let dpr=Math.min(devicePixelRatio||1,2);const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.1,320);
function size(){const w=innerWidth,h=innerHeight;R.setPixelRatio(dpr);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}addEventListener('resize',size);size();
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
function unlock(){if(!AC){const C=self.AudioContext||self.webkitAudioContext;if(!C)return;AC=new C();AC.g=AC.createGain();AC.g.gain.value=S.sound?1:0;AC.g.connect(AC.destination);SFX.forEach(n=>dec(n).catch(()=>{}));music(musN||'m_menu')}if(AC.state!=='running')AC.resume?.()}
function snd(n,v=1){if(!AC||!bufs[n]||AC.state!=='running')return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=bufs[n];if(/hit|bounce/.test(n))s.playbackRate.value=.94+Math.random()*.12;g.gain.value=v;s.connect(g).connect(AC.g);s.start()}
async function loop(n,v){const b=await dec(n),s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.loop=true;g.gain.value=v;s.connect(g).connect(AC.g);s.start();return{stop(){g.gain.setTargetAtTime(0,AC.currentTime,.3);s.stop(AC.currentTime+1.5)}}}
async function music(n){musN=n;if(!AC)return;mus?.stop();mus=null;amb?.stop();amb=null;try{const m=await loop(n,n==='m_match'?.16:.4);if(musN!==n)return m.stop();mus=m;if(n==='m_match'&&!amb)amb=await loop('l_crowd',.35)}catch{}}
addEventListener('pointerdown',unlock,true);addEventListener('pointerup',unlock,true);

/* ---------- Stades ---------- */
function sponsorLed(ct){const l=[...(ct.marque?[{n:ct.t},{n:ct.marque.n}]:[]),...SPONSORS.filter(s=>s.led)];if(!l.length)return null;const c=document.createElement('canvas');c.width=2048;c.height=128;const x=c.getContext('2d');x.fillStyle='#0b2350';x.fillRect(0,0,2048,128);x.fillStyle='#fff';x.font='74px Titre';x.textBaseline='middle';const t=l.map(s=>s.n.toUpperCase()).join('   •   ')+'   •   ',w=x.measureText(t).width,n=Math.max(1,Math.round(2048/w));x.save();x.scale(2048/(w*n),1);for(let i=0;i<n;i++)x.fillText(t,i*w,70);x.restore();return c}
let goT=0;async function setCity(id){if(stadId===id)return;const k=++goT,s=await stadium(scene,city(id),sponsorLed(city(id)));if(k!==goT){s.dispose();return}stad?.dispose();stad=s;stadId=id;R.toneMappingExposure=s.expo}

/* ---------- Aperçu du joueur ---------- */
let pv=[],pvTok=0;
const spec=p=>({id:p.id,sex:p.sex,top:S.top,bot:BOTS[p.sex][S.bot].slice(0,2),kit:KITS[S.kit],pad:p.id===S.me?S.pad:0,name:p.name,acc:S.acc,lens:S.lens&&p.id===S.me});
async function preview(list){const k=++pvTok,n=await Promise.all(list.map(p=>Player.load(spec(p),crest)));if(k!==pvTok){n.forEach(p=>p.dispose());return}pv.forEach(p=>p.dispose());pv=n;n.forEach((p,i)=>{scene.add(p.root);p.x=n.length>1?(i?.52:-.52):0;p.z=3.2;p.yaw=n.length>1?(i?-.22:.22):.25;p.emote('idle',true);p.ew=1})}
function clearPv(){pvTok++;pv.forEach(p=>p.dispose());pv=[]}

/* ---------- Écrans ---------- */
let screen='title',M=null,paused=false,tipT=0,page='hub',arg=null,tab=0,brand=null,RP=null;
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e};
const btn=(on,html,f,c='')=>{const b=el('button','k '+c,html);b.setAttribute('aria-pressed',on);b.onclick=()=>{snd('nav',.6);f()};return b};
const grid=(c,...k)=>{const d=el('div','cards '+c);d.append(...k);return d},lab=t=>el('div','lab',t);
const seg=(list,cur,f)=>grid(list.length>2?'s3':'two',...list.map(([i,n])=>btn(cur===i,n,()=>{f(i);save();go(page,arg)})));
const face=id=>`<img src="d/face${id}.webp" alt="">`,coins=n=>`<span class="co">${n}</span>`;
function buy(price,f){if(S.coins<price){snd('back');dialog(`<h2>Il manque ${price-S.coins} pièces</h2><p>Gagnez des matchs, des tournois et des défis pour en obtenir.</p>`,[['Fermer',()=>{}]]);return}S.coins-=price;f();save();snd('fanfare',.6);go(page,arg)}
function go(pg,a=null,keep){
  const same=page===pg&&screen==='setup';page=pg;arg=a;screen='setup';for(const i of['title','hud'])$(i).hidden=true;$('setup').hidden=false;show(false);const o=$('opts'),y=same?o.scrollTop:0;o.replaceChildren();$('tabs').hidden=true;$('sback').hidden=pg==='hub';$('sback').textContent='Retour';const nx=$('snext');nx.hidden=true;nx.disabled=false;
  const next=(t,f)=>{nx.hidden=false;nx.firstChild.textContent=t;nx.onclick=()=>{snd('ok');f()}},T1=t=>$('sh').textContent=t;
  $('purse').innerHTML=`<b>Niv. ${S.lvl}</b><b class="co">${S.coins}</b>`;music('m_menu');
  const P={
  hub(){
    T1(me().first+' '+me().name);preview([me()]);const c=S.cup&&city(S.cup.city),h=el('div','hub'),card=(cls,t,d,f,bg)=>{const b=el('button','h '+cls,cls.includes('wide')?`<span><b>${t}</b>${d}</span>`:`<b>${t}</b>${d}`);if(bg)b.style.backgroundImage=`url(d/city${bg.id}.jpg)`;b.onclick=()=>{snd('nav',.6);f()};return b};
    if(c)h.append(card('wide','Reprendre : '+ROUNDS[S.cup.round],`${c.t}, ${CATS[S.cup.cat].n}`,()=>go('cup'),c));
    h.append(card(c?'':'wide','Circuit mondial',c?'Changer de tournoi':`${CITIES.length} tournois, ${Object.keys(S.cups).length} trophée${Object.keys(S.cups).length>1?'s':''} gagné${Object.keys(S.cups).length>1?'s':''}`,()=>go('tour'),c?null:CITIES[0]),
      card('','Mon joueur',S.sp?`${S.sp} point${S.sp>1?'s':''} à utiliser`:'Tenue, raquette, progrès',()=>{tab=S.sp?3:0;go('me')}),card('','Match rapide','Une partie, tout de suite',()=>go('quick')),
      card(S.trained?'':'red','Entraînement',S.trained?'Revoir les coups':'Apprendre en 2 minutes, 150 pièces',train),card('','Boutique','Joueurs et accessoires',()=>go('shop')),card('','Défis',quests().filter(q=>q.ok).length?'Récompense à prendre':'Gagner des pièces',()=>go('quest')));
    if(canInstall())h.append(card('','Installer le jeu','Avec son icône, mises à jour comprises',install));
    o.append(el('div','','<div id="xp"><i style="width:'+Math.min(100,S.xp/need()*100)+'%"></i></div>'),h)},
  tour(){T1('Circuit mondial');clearPv();
    for(const c of CITIES){const ok=open(c),b=el('button','city'+(ok?'':' lock'),`<img src="d/city${c.id}.jpg" alt="" loading="lazy"><span><b>${c.n}</b>${c.t}</span>${ok?`<span class="tr" aria-label="Trophées">${CATS.map((_,i)=>`<i class="${S.cups[c.id+'-'+i]?'on':''}"></i>`).join('')}</span>`:`<span>Gagnez ${city(c.need).n}</span>`}`);b.onclick=()=>{snd('nav',.6);ok?go('city',c.id):dialog(`<h2>${c.n} est verrouillé</h2><p>Gagnez ${city(c.need).t} pour débloquer ${c.t}.</p>`,[[`Jouer ${city(c.need).n}`,()=>go('city',c.need)],['Fermer',()=>{},1]])};o.append(b)}o.append(el('div','','D’autres villes arrivent bientôt.'))},
  city(){const c=city(a),won=i=>S.cups[c.id+'-'+i];T1(c.t);S.cat??=0;if(S.cat&&!won(S.cat-1))S.cat=0;setCity(c.id);preview(S.mode==='s'?[me()]:[me(),mate(S.mode)]);
    if(c.marque){const r=el('div','row2',`<span><small>Tournoi présenté par</small><b>${c.marque.n}</b></span>`);if(c.marque.url){const l=el('a','mini alt','Découvrir');l.href=c.marque.url;l.target='_blank';l.rel='noopener sponsored';r.append(l)}o.append(r)}
    o.append(el('div','',c.d),lab('Catégorie'),grid('s3',...CATS.map((q,i)=>{const ok=!i||won(i-1);return btn(S.cat===i,`<b>${q.n}</b><small>${ok?(won(i)?'Gagné':'Gains x'+String(q.mul).replace('.',',')):'Gagnez '+CATS[i-1].n}</small>`,()=>{if(ok){S.cat=i;save();go('city',a)}},ok?'':'no')})),lab('Format'),seg(MODES,S.mode,v=>S.mode=v));
    if(S.mode!=='s'){const l=mates(S.mode);o.append(lab('Partenaire'),grid('two',...l.map(p=>btn(mate(S.mode)===p,`${face(p.id)}<span>${p.first}<b>${p.name}</b></span>`,()=>{S.mate=p.id;save();go('city',a)},'pic'))))}
    o.append(lab('Longueur des matchs'),seg([[5,'5 points'],[7,'7 points'],[11,'11 points']],S.pts,v=>S.pts=v));
    const tr=[...PADS,...KITS].filter(x=>x.win===c.id).map(x=>x.n);if(!won(0))o.append(el('div','row2',`<span><small>À gagner</small><b>${tr.join(' et ')}</b></span>`));
    next(S.cup?'Abandonner l’autre tournoi et jouer':'Commencer le tournoi',()=>{S.cup={city:c.id,cat:S.cat,mode:S.mode,round:0};save();go('cup')})},
  cup(){const k=S.cup,c=city(k.city);T1(c.t);o.append(lab(`Catégorie ${CATS[k.cat].n}, ${MODES.find(m=>m[0]===k.mode)[1].toLowerCase()}, matchs en ${S.pts} points`));setCity(c.id);preview(k.mode==='s'?[me()]:[me(),mate(k.mode)]);
    bracket(k.city,k.mode).forEach((e,i)=>o.append(el('div','rd '+(i<k.round?'ok':i===k.round?'now':''),`<b>${ROUNDS[i]}</b><span class="f">${e.ids.map(face).join('')}<span>${e.names.join(' / ')}</span></span><span>${i<k.round?'Gagné':i===k.round?'À jouer':''}</span>`)));
    next('Jouer le match',()=>start({city:k.city,cat:k.cat,mode:k.mode,round:k.round,cup:true}))},
  quick(){const q=S.quick;T1('Match rapide');if(!open(city(q.city)))q.city=0;setCity(q.city);preview(q.mode==='s'?[me()]:[me(),mate(q.mode)]);
    o.append(lab('Format'),seg(MODES,q.mode,v=>q.mode=v),lab('Difficulté'),seg(CATS.map((c,i)=>[i,['Facile','Moyen','Difficile'][i]]),q.cat,v=>q.cat=v),lab('Longueur'),seg([[5,'5 points'],[7,'7 points'],[11,'11 points']],S.pts,v=>S.pts=v),lab('Stade'),grid('s3',...CITIES.filter(open).map(c=>btn(q.city===c.id,c.n,()=>{q.city=c.id;save();go('quick')}))));
    next('Jouer',()=>start({city:q.city,cat:q.cat,mode:q.mode,round:Math.floor(Math.random()*4),quick:true}))},
  me(){T1('Mon joueur');preview([me()]);const tb=$('tabs');tb.hidden=false;tb.replaceChildren(...['Joueur','Tenue','Raquette','Progrès'].map((n,i)=>{const b=el('button','',n);b.setAttribute('role','tab');b.setAttribute('aria-selected',tab===i);b.onclick=()=>{snd('nav',.6);tab=i;brand=null;go('me')};return b}));
    const re=()=>{save();go('me')};
    if(tab===0){o.append(el('div','',me().d),grid('two',...CAST.map(p=>{const w=S.own.cast.includes(p.id);return btn(S.me===p.id,`${face(p.id)}<span>${p.first}<b>${p.name}</b>${w?'':`<small class="co">${p.price}</small>`}</span>`,()=>{if(w){if(!S.cup){S.me=p.id;re()}else dialog('<h2>Tournoi en cours</h2><p>Changer de joueur abandonne votre tournoi.</p>',[['Changer',()=>{S.cup=null;S.me=p.id;re()}],['Garder le tournoi',()=>{},1]])}else dialog(`<h2>${p.first} ${p.name}</h2><p>${p.d}</p><p class="co">${p.price} pièces</p>`,[['Recruter',()=>buy(p.price,()=>S.own.cast.push(p.id))],['Fermer',()=>{},1]])},'pic'+(w?'':' no'))})))}
    if(tab===1){const own=(l,i)=>S.own[l].includes(i);o.append(lab('Couleurs'),grid('two',...KITS.map((k,i)=>{const w=own('kits',i);return btn(S.kit===i,`<div class="sw" style="align-items:center"><i style="background:linear-gradient(90deg,${k.a} 50%,${k.b} 50%)"></i><span>${k.n}${w?'':`<span class="pr ${k.price?'co':''}">${k.price||'À gagner : '+city(k.win).n}</span>`}</span></div>`,()=>{if(w){S.kit=i;re()}else if(k.price)buy(k.price,()=>{S.own.kits.push(i);S.kit=i})},w?'':'no')})),
      lab('Haut'),grid('s3',...TOPS.map(([i,n])=>btn(S.top===i,n,()=>{S.top=i;re()}))),lab('Bas'),grid('s3',...BOTS[me().sex].map((b,i)=>btn(S.bot===i,b[2],()=>{S.bot=i;re()}))),
      lab('Accessoires'),grid('two',...ACCS.map(q=>{const w=own('accs',q.id);return btn(S.acc===q.id,q.n+(w?'':`<span class="pr co">${q.price}</span>`),()=>w?(S.acc=q.id,re()):buy(q.price,()=>{S.own.accs.push(q.id);S.acc=q.id}),w?'':'no')}),btn(S.lens,LENS.n+(S.own.lens?'':`<span class="pr co">${LENS.price}</span>`),()=>S.own.lens?(S.lens=!S.lens,re()):buy(LENS.price,()=>{S.own.lens=S.lens=true}))))}
    if(tab===2&&!brand){const cur=PADS[S.pad];o.append(el('div','',`Votre raquette : ${MARQUES.find(b=>b.id===cur.m).n} ${cur.n}`),lab('Choisissez une marque'));
      for(const q of MARQUES){const l=PADS.map((p,i)=>[p,i]).filter(([p])=>p.m===q.id),b=el('button','city',`<canvas width="230" height="230" style="width:76px;height:76px;margin-left:14px"></canvas><span><b style="font-size:28px">${q.n}</b>${l.length} raquettes</span><span>Voir</span>`);padIcon(l[0][1],crest).then(c=>b.querySelector('canvas').getContext('2d').drawImage(c,0,0));b.onclick=()=>{snd('nav',.6);brand=q.id;go('me')};o.append(b)}}
    if(tab===2&&brand){const mq=MARQUES.find(b=>b.id===brand),back=el('button','row2',`<b>${mq.n}</b><span>Toutes les marques</span>`);back.onclick=()=>{snd('back');brand=null;go('me')};o.append(back);const q=PADS[S.pad].m===brand?PADS[S.pad]:PADS.find(p=>p.m===brand),d=el('div','',`<b class="tt" style="font-size:22px">${q.n}</b><div>${q.d}</div><div class="bar">Vitesse<i style="--v:${q.pow*100}%"></i>Contrôle<i style="--v:${q.ctl*100}%"></i>Tolérance<i style="--v:${q.rea*100}%"></i></div>`);
      if(q.marque){const r=el('div','row2',`<span><small>Partenariat</small><b>${q.marque.n}</b></span>`),l=el('a','mini','Voir chez la marque');l.href=q.marque.url;l.target='_blank';l.rel='noopener sponsored';r.append(l);d.append(r)}
      const gr=grid('s3',...PADS.map((p,i)=>{if(p.m!==brand)return'';const w=S.own.pads.includes(i),b=btn(S.pad===i,`<canvas width="230" height="230"></canvas><span>${p.n}</span><span class="pr ${!w&&p.price?'co':''}">${w?p.st||p.mm+' mm':p.price||'À gagner : '+city(p.win).n}</span>`,()=>{if(w){S.pad=i;re()}else if(p.price)dialog(`<h2>${p.n}</h2><p>${p.d}</p><p class="co">${p.price} pièces</p>`,[['Acheter',()=>buy(p.price,()=>{S.own.pads.push(i);S.pad=i})],['Fermer',()=>{},1]])},w?'':'no');padIcon(i,crest).then(c=>b.querySelector('canvas').getContext('2d').drawImage(c,0,0));return b}));o.append(gr,d)}
    if(tab===3){o.append(el('div','row2',`<span><b>Niveau ${S.lvl}</b><small>Encore ${need()-S.xp} points d'expérience</small></span><span class="tt" style="font-size:22px">${S.sp} point${S.sp>1?'s':''}</span>`));
      for(const [k,n,dd] of[['v','Jambes','Court plus vite'],['p','Puissance','Frappe plus fort'],['c','Toucher','Moins de fautes, amortis plus courts']]){const v=S.att[k],r=el('div','row2',`<span><b>${n}</b><small>${dd}</small><div class="dots">${Array.from({length:10},(_,i)=>`<i class="${i<v?'on':''}"></i>`).join('')}</div></span>`),b=el('button','mini','+1');b.disabled=!S.sp||v>=10;b.setAttribute('aria-label','Améliorer '+n);b.onclick=()=>{S.att[k]++;S.sp--;snd('ok');re()};r.append(b);o.append(r)}}},
  shop(){T1('Boutique');preview([me()]);const row=(t,d,pr,w,f,im='')=>{const r=el('div','row2',`<span class="f" style="display:flex;gap:10px;align-items:center">${im}<span><b>${t}</b><small>${d}</small></span></span>`),b=el('button','mini'+(w?'':' co'),w?'Acquis':pr);b.disabled=w;if(!w){b.setAttribute('aria-label',`Acheter ${t}, ${pr} pièces`);b.onclick=()=>buy(pr,f)}r.append(b);o.append(r)};
    o.append(el('div','','Tout s’achète avec les pièces gagnées en jouant. Les raquettes et le troisième maillot se gagnent en tournoi.'),lab('Accessoires'));
    for(const q of ACCS)if(q.price)row(q.n,'Assorti à votre tenue',q.price,S.own.accs.includes(q.id),()=>{S.own.accs.push(q.id);S.acc=q.id});row(LENS.n,'Verres fumés',LENS.price,S.own.lens,()=>{S.own.lens=S.lens=true});
    o.append(lab('Joueurs'));for(const q of CAST)if(q.price)row(q.first+' '+q.name,q.d,q.price,S.own.cast.includes(q.id),()=>S.own.cast.push(q.id),`<img src="d/face${q.id}.webp" alt="" width="44" height="52" style="object-fit:cover;object-position:50% 0;background:#bfe0f7">`)},
  quest(){T1('Défis');preview([me()]);for(const q of quests()){const r=el('div','row2',`<span style="flex:1"><b>${q.n}</b><small>${q.done?'Tous les paliers sont atteints':`${Math.min(q.v,q.goal)} sur ${q.goal}`}</small><div id="xp"><i style="width:${q.done?100:Math.min(100,q.v/q.goal*100)}%"></i></div></span>`);if(!q.done){const b=el('button','mini co',q.gain);b.disabled=!q.ok;b.setAttribute('aria-label','Prendre '+q.gain+' pièces');b.onclick=()=>{S.claim[q.k]=(S.claim[q.k]||0)+1;S.coins+=q.gain;save();snd('ok');go('quest')};r.append(b)}o.append(r)}}};
  P[pg]();o.scrollTop=y}
const quests=()=>QUESTS.map(([k,n,g,c])=>{const i=S.claim[k]||0,v=S.stats[k]||0,done=i>=g.length;return{k,n,v,done,goal:g[i],gain:c*[1,3,8][i],ok:!done&&v>=g[i]}});
// Installation : bouton direct sur Android, marche à suivre sur iPhone
let inst=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();inst=e;if(screen==='setup'&&page==='hub')go('hub');if(screen==='title'&&!$('bplay').hidden)$('binst').hidden=false});addEventListener('appinstalled',()=>{inst=null;$('binst').hidden=true});
const droid=/Android/.test(navigator.userAgent),ios=/iPhone|iPad|iPod/.test(navigator.userAgent),hosted=!/claude/.test(location.hostname+document.referrer),canInstall=()=>hosted&&!matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches&&!navigator.standalone&&(inst||ios||droid);
function install(){if(inst){inst.prompt();return}if(!ios)return dialog('<h2>Installer sur Android</h2><p>1. Dans Chrome, touchez les trois points en haut à droite.</p><p>2. Choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».</p>',[['Compris',()=>{}]]);dialog('<h2>Installer sur iPhone</h2><p>1. Dans Safari, touchez Partager (le carré avec une flèche). S’il est caché, touchez d’abord « … ».</p><p>2. Choisissez « Sur l’écran d’accueil ».</p><p>3. Touchez « Ajouter ».</p>',[['Compris',()=>{}]])}
const BACK={city:'tour',cup:'hub'};$('sback').onclick=()=>{snd('back');if(page==='me'&&tab===2&&brand){brand=null;return go('me')}go(BACK[page]||'hub')};
function home(){screen='title';clearPv();show(false);$('setup').hidden=$('hud').hidden=$('dlg').hidden=true;$('title').hidden=false;$('load').hidden=true;$('bplay').hidden=false;$('binst').hidden=!canInstall();music('m_menu')}
$('bplay').onclick=()=>{unlock();snd('ok');full();go('hub')};
function full(){if(matchMedia('(pointer:coarse)').matches)document.documentElement.requestFullscreen?.({navigationUI:'hide'}).catch(()=>{})}

/* ---------- Match ---------- */
let msgT=0,wake;
const ui={
  score(m){const s=$('sc');s.hidden=!!m.train;const n=m.teams.map(t=>t.map(p=>p.o.name).join(' / '));s.replaceChildren();for(const t of[0,1]){const a=el('div','d'),b=el('div'),c=el('div','n');if(m.serveTeam===t){const q=m.dbl?m.srvNum:1;for(let i=0;i<q;i++)a.append(el('i'))}b.textContent=n[t];c.textContent=m.score[t];s.append(a,b,c)}},
  msg(a,b,c=''){const m=$('msg');m.className='on '+c;m.children[0].textContent=a;m.children[1].textContent=b||'';msgT=c?1.9:1.05},
  rally(n){$('info').textContent=n>4?n+' frappes':''},
  serve(s){$('sv').hidden=!s;$('btns').hidden=!!s;if(M?.train)return;if(s==='ready'&&S.tips<4)tip('Maintenez Servir, relâchez quand le curseur est dans le vert.');if(!s&&M?.server().human&&S.tips<4&&M.stT>.3)tip('Touchez un coup avant que la balle arrive : plus tôt = plus fort. Le joystick choisit la direction.')},
  over(win,sc){const g=M.game;$('hud').hidden=true;for(const k in M.stats)S.stats[k]=(S.stats[k]||0)+M.stats[k];
    const mul=CATS[g.cat].mul*(g.quick?.6:1);let c=Math.round((win?40+20*g.round:10)*mul),x=Math.round((win?60+20*g.round:20)*(1+g.cat*.25)),gifts=[],final=g.cup&&win&&g.round===3,first=false;
    if(win)S.stats.win=(S.stats.win||0)+1;
    if(g.cup&&win){if(final){const k=g.city+'-'+g.cat;S.stats.cup=(S.stats.cup||0)+1;c+=Math.round(200*CATS[g.cat].mul);first=!S.cups[k];S.cups[k]=(S.cups[k]||0)+1;S.cup=null;PADS.forEach((p,i)=>{if(p.win===g.city&&!S.own.pads.includes(i)){S.own.pads.push(i);gifts.push('Raquette '+MARQUES.find(b=>b.id===p.m).n+' '+p.n)}});KITS.forEach((p,i)=>{if(p.win===g.city&&!S.own.kits.includes(i)){S.own.kits.push(i);gifts.push(p.n)}})}else S.cup.round++}
    S.coins+=c;S.xp+=x;let up=0;while(S.xp>=need()){S.xp-=need();S.lvl++;S.sp++;S.coins+=50;up++}save();snd(win?'fanfare':'back');
    const sp=SPONSORS.length?SPONSORS[Math.floor(Math.random()*SPONSORS.length)]:null,ci=city(g.city);
    const h=`<h2>${final?'Vainqueur : '+ci.t:win?'Match gagné':'Match perdu'}</h2><div class="big">${sc[0]} - ${sc[1]}</div><div class="gain"><span class="co">+${c}</span><span>+${x} XP</span>${up?`<span>Niveau ${S.lvl}</span>`:''}</div>${gifts.length?`<p>Vous gagnez : ${gifts.join(' et ')}.</p>`:''}${final&&first&&!g.cat?CITIES.filter(q=>q.need===g.city).map(q=>`<p>${q.n} est débloqué !</p>`).join(''):''}${final&&first&&g.cat<2?`<p>Catégorie ${CATS[g.cat+1].n} débloquée.</p>`:''}${up?'<p>Un point à utiliser dans Mon joueur, Progrès.</p>':''}${!win&&g.cup?'<p>Vous restez dans le tableau : rejouez ce match quand vous voulez.</p>':''}${sp?`<div class="spo"><small>Partenaire du jeu</small>${sp.img?`<img src="${sp.img}" alt="">`:''}<b class="tt" style="font-size:20px">${sp.n}</b><div>${sp.t||''}</div>${sp.url?`<a href="${sp.url}" target="_blank" rel="noopener sponsored">Découvrir</a>`:''}</div>`:`<div class="spo"><small>Devenir partenaire du jeu : ${CONTACT}</small></div>`}`;
    dialog(h,[[win&&g.cup&&!final?'Match suivant':win||!g.cup?'Continuer':'Rejouer',()=>{endMatch();if(g.cup&&!final)win?go('cup'):start(g);else go(final?'tour':g.quick?'quick':'hub')}],...(final?[]:[['Menu',()=>{endMatch();go('hub')},1]])])}};
function tip(t,d=6){$('tip').textContent=t;$('tip').hidden=false;tipT=d}
function dialog(h,bs){const d=$('db');d.innerHTML=h;for(const[n,f,a]of bs){const b=el('button','go'+(a?' alt':''),`<span>${n}</span>`);b.onclick=()=>{snd('ok');$('dlg').hidden=true;f()};d.append(b)}$('dlg').hidden=false;$('dlg').firstElementChild.scrollTop=0}
async function start(g){
  if(screen==='load')return;screen='load';$('setup').hidden=true;$('dlg').hidden=true;$('title').hidden=false;$('bplay').hidden=$('binst').hidden=true;$('load').hidden=false;const bar=$('load').firstChild;bar.style.width='5%';
  const e=g.train?{ids:[S.me===8?14:8],names:['Coach']}:bracket(g.city,g.mode)[g.round],A=g.mode==='s'?[me()]:[me(),mate(g.mode)];let n=0;const tot=A.length+e.ids.length+1,tick=p=>{bar.style.width=5+95*++n/tot+'%';return p};
  try{
    const mk=(i,k)=>{const q=who(i),c=e.club?'#0f6f6a':q.c,kit={a:c,b:'#f4f6fa',c:e.club?'#ffd23a':'#12182a',d:e.club?'#f4f6fa':'#1b2233',s:'#ffffff'};return Player.load({id:i,sex:q.sex,top:q.top,bot:[q.bot,q.bot==='short'?'bande':'uni'],kit,pad:(i*5+g.city)%PADS.length,name:e.names[k],acc:e.club?'cap':['','band','','visor'][i%4],lens:!!e.club},crest).then(tick)};
    const [a,b]=await Promise.all([Promise.all(A.map(p=>Player.load(spec(p),crest).then(tick))),Promise.all(e.ids.map(mk)),setCity(g.city).then(tick)]);
    clearPv();a[0].padS=PADS[S.pad];[...a,...b].forEach(p=>scene.add(p.root));RP=null;
    M=new Match({teams:[a,b],level:g.train?.05:level(city(g.city),g.cat,g.mode,g.round),target:S.pts,ui,snd,stad,assist:S.assist,auto,att:S.att,game:g,train:null});
    M.intro=2.6;M.hold=true;$('title').hidden=true;$('hud').hidden=false;$('tip').hidden=true;show(true);screen='match';paused=false;if(g.train)g.train(M);ui.score(M);
    ui.msg(g.train?'Entraînement':g.quick?'Match rapide':ROUNDS[g.round]==='Finale'?'Finale':ROUNDS[g.round]+' de finale',g.train?'':A.map(p=>p.name).join(' / ')+' contre '+e.names.join(' / '));msgT=2.4;S.tips++;save();music('m_match');stad.cheer(.8);snd('cheer2',.7);
    try{wake=await navigator.wakeLock?.request('screen')}catch{}
  }catch(x){console.error(x);screen='title';dialog('<h2>Chargement interrompu</h2><p>Vérifiez votre connexion, puis réessayez.</p>',[['Réessayer',()=>start(g)],['Menu',()=>go('hub'),1]])}
}
// Leçons : texte, type de balle envoyée, réussite attendue, répétitions
const LES=[['Maintenez Servir et relâchez dans le vert.','',null,1],['Touchez Drive tôt, avant que la balle arrive.','',(k,ch)=>k==='drive'&&ch>.35,2],['Poussez le joystick à gauche ou à droite pendant un drive pour viser.','',(k,ch,s)=>k==='drive'&&Math.abs(s.ax)>.5,2],['Amorti : la balle retombe juste derrière le filet.','',k=>k==='dink',2],['Lob : passez par-dessus le joueur au filet.','court',k=>k==='lob',1],['Balle haute : touchez Smash !','haut',k=>k==='smash',2],['Jauge pleine ! Touchez l’étoile pour le coup signature.','',(k,c,s,star)=>star,1]];
function train(){start({city:0,cat:0,mode:'s',round:0,train(m){let i=0,n=0;const say=()=>tip(`${i+1}/${LES.length}  ${LES[i][0]}${LES[i][3]>1?` (${n}/${LES[i][3]})`:''}`,999),serve=()=>{m.serveTeam=i?1:0;m.srvIdx=0;m.srvNum=1};
  const ok=()=>{if(++n>=LES[i][3]){n=0;i++;snd('ok');if(i>=LES.length){t.end=true;return}t.feed=LES[i][1];if(i===6)m.gaugeS=1;ui.msg('Bien joué !','')}say()};
  const t=m.train={feed:'',end:false,next(){if(t.end){t.fin();return true}if(i===6)m.gaugeS=1;serve();return false},fin(){if(t.f)return;t.f=1;const f=!S.trained;S.trained=true;if(f)S.coins+=150;save();snd('fanfare');$('hud').hidden=true;m.state='over';dialog(`<h2>Vous êtes prêt</h2><p>${f?'Vous gagnez 150 pièces. ':''}Direction l’Open de Paris !</p>`,[['Jouer le tournoi',()=>{endMatch();S.cat=0;go('city',0)}],['Menu',()=>{endMatch();go('hub')},1]])}};
  m.onStrike=(p,k,ch,s,star)=>{if(p.human){if(i&&LES[i]?.[2]?.(k,ch,s,star))ok()}else if(i===0&&m.hits===1)ok()};serve();m.setup(true);say()}})}
function endMatch(){M?.pl.forEach(p=>p.dispose());M=null;RP=null;$('hud').classList.remove('rp');$('rep').hidden=true;$('tip').hidden=true;show(false);$('hud').hidden=true;wake?.release?.().catch?.(()=>{});wake=null;rel()}
function pause(){if(!M||M.state==='over'||paused)return;paused=true;rel();const tg=(i,n,k)=>`<button class="tg" id="${i}">${n}<b>${S[k]?'Oui':'Non'}</b></button>`;
  dialog(`<h2>Pause</h2><dl><dt>Drive</dt><dd>frappe tendue</dd><dt>Amorti</dt><dd>balle courte dans la cuisine</dd><dt>Lob</dt><dd>par-dessus l'adversaire</dd><dt>Smash</dt><dd>sur une balle haute</dd><dt>Étoile</dt><dd>coup signature, jauge pleine</dd></dl>${tg('ta','Déplacement assisté','assist')}${tg('ts','Son','sound')}`,[['Reprendre',()=>{paused=false}],['Quitter le match',()=>{endMatch();go('hub')},1]]);
  $('ta').onclick=e=>{S.assist=!S.assist;M.assist=S.assist;save();e.currentTarget.lastChild.textContent=S.assist?'Oui':'Non'};$('ts').onclick=e=>{S.sound=!S.sound;if(AC)AC.g.gain.value=S.sound?1:0;save();e.currentTarget.lastChild.textContent=S.sound?'Oui':'Non'}}
$('bp').onclick=pause;document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();AC?.suspend?.()}else AC?.resume?.()});
$('rep').addEventListener('pointerdown',()=>{if(RP)RP.t=1e9});

/* ---------- Commandes ---------- */
const joy=$('joy'),kn=joy.firstElementChild;let jid=null,jx=0,jy=0;const inp=(x,y)=>{if(M){M.input.x=x;M.input.y=y}};
function rel(){jid=null;joy.style.cssText='';kn.style.transform='';inp(0,0);document.querySelectorAll('.sb.on').forEach(b=>b.classList.remove('on'))}
$('c').addEventListener('pointerdown',e=>{if(screen!=='match'||jid!==null||e.clientX>innerWidth*.56)return;jid=e.pointerId;jx=clamp(e.clientX,70,innerWidth);jy=clamp(e.clientY,70,innerHeight-66);joy.style.left=jx-62+'px';joy.style.top=jy-62+'px';joy.style.bottom='auto'});
addEventListener('pointermove',e=>{if(e.pointerId!==jid)return;let x=(e.clientX-jx)/50,y=(e.clientY-jy)/50;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}kn.style.transform=`translate(${x*42}px,${y*42}px)`;inp(x,y)});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerId===jid)rel();else if(M?.gauge)M.release();document.querySelectorAll('.sb.on').forEach(b=>b.classList.remove('on'))});
document.querySelectorAll('.sb').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('on');M?.press(b.dataset.k)}));
$('bsv').addEventListener('pointerdown',e=>{e.preventDefault();M?.press('drive')});
addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(!e.target.closest?.('#opts,#db'))e.preventDefault()},{passive:false});document.addEventListener('gesturestart',e=>e.preventDefault());
const KEY={KeyJ:'drive',KeyL:'dink',KeyK:'lob',KeyI:'smash'},kd={};
addEventListener('keydown',e=>{if(!M||e.repeat)return;kd[e.code]=1;if(KEY[e.code])M.press(KEY[e.code]);if(e.code==='Escape')pause();keys()});addEventListener('keyup',e=>{if(!M)return;delete kd[e.code];if(KEY[e.code])M.release();keys()});
function keys(){if(jid!==null)return;const x=(kd.ArrowRight?1:0)-(kd.ArrowLeft?1:0),y=(kd.ArrowDown?1:0)-(kd.ArrowUp?1:0),l=Math.hypot(x,y)||1;inp(x/l,y/l)}
const gpB=[];function pad(){const g=navigator.getGamepads?.()[0];if(!g||!M||jid!==null)return;const x=g.axes[0],y=g.axes[1];if(Math.hypot(x,y)>.2){inp(x,y);gpB.m=1}else if(gpB.m){inp(0,0);gpB.m=0}['lob','dink','drive','smash'].forEach((k,i)=>{const d=g.buttons[i]?.pressed;if(d&&!gpB[i])M.press(k);if(!d&&gpB[i])M.release();gpB[i]=d})}

/* ---------- Caméra et boucle ---------- */
const cp=new T.Vector3(0,9,22),ct=new T.Vector3(0,1,0),tp=new T.Vector3(),tt=new T.Vector3(),mo=new T.Object3D();let lastT=0,t=0,fs=0,fn=0,slow=0;
function camera(dt){
  const w=innerWidth,h=innerHeight,a=w/h,port=a<1;let fov=36,k=Math.min(1,dt*4);cam.clearViewOffset();
  if(screen==='match'&&M){
    if(RP){const b=M.ball,h=M.last,s=h.s;s>0?tp.set(clamp(h.x+RP.side*1.7,-6,6),port?2.9:2.3,h.z+(port?6:4.6)):tp.set(RP.side*3.2,port?3.1:2.5,port?6.4:4.6);tt.set(b.x*.6+h.x*.2,port?.7:1,s>0?lerp(h.z,b.z,.6):Math.min(-.5,lerp(h.z,b.z,.5)));fov=port?56:42;k=Math.min(1,dt*7);if(!RP.c){RP.c=1;k=1}}
    else if(M.intro>0){const u=1-M.intro/2.6,an=lerp(-.9,-.1,u);tp.set(Math.sin(an)*9,lerp(2.2,4,u),9+lerp(-1,4,u));tt.set(0,1,port?2:0);fov=port?56:38;k=1}
    else if(M.state==='point'&&M.done&&M.stT>.8){const q=M.teams[M.won],s=q[0].s,x=q.reduce((a,p)=>a+p.x,0)/q.length,z=q.reduce((a,p)=>a+p.z,0)/q.length;tp.set(x+1.2,1.7,z-s*(q.length>1?(port?7.5:5):(port?5:3.8)));tt.set(x,1.05,z);fov=port?46:34;k=Math.min(1,dt*3)}
    else{const mx=M.me.x,bx=M.ball.x;if(port){fov=52;const d=clamp(.62/a,1,1.5);tp.set(mx*.22+bx*.05,7.1*d,14.3+(d-1)*9);tt.set(mx*.16,0,-.2)}else{fov=clamp(32+(1.9-a)*9,30,42);tp.set(mx*.26+bx*.06,5.9,16.6);tt.set(mx*.2,.1,-.6)}const q=Math.max(0,M.me.z-7.2);tp.z+=q*1.1;tt.z+=q*.8}
  }else if(screen==='setup'&&pv.length){const two=pv.length>1;fov=30;if(port){tp.set(0,1.5,3.2+(two?10:9.2));tt.set(0,.93,3.2);cam.setViewOffset(w,h,0,h*.255,w,h)}else{tp.set(0,1.3,3.2+(two?5.2:4.4));tt.set(0,.98,3.2);cam.setViewOffset(w,h,w*.27,0,w,h)}k=Math.min(1,dt*5)}
  else{const an=Math.sin(t*.07)*.5;tp.set(Math.sin(an)*13,5.4+Math.sin(t*.11),Math.cos(an)*15);tt.set(0,2.2,-3);fov=port?58:42;k=Math.min(1,dt*2.5)}
  cp.lerp(tp,k);ct.lerp(tt,k);cam.position.copy(cp);if(M?.shake>0){M.shake-=dt;cam.position.x+=(Math.random()-.5)*.06;cam.position.y+=(Math.random()-.5)*.06}
  cam.fov+=(fov-cam.fov)*k;cam.lookAt(ct);cam.updateProjectionMatrix()}
function tick(dt){
  t+=dt;stad.update(dt,t);for(const p of pv)p.update(dt);
  if(RP&&M&&!paused){RP.t+=dt*.42;const r=M.rec;while(RP.i<r.length-1&&r[RP.i].t<RP.t)RP.i++;M.show(RP.i);if(RP.i>=r.length-1){RP=null;$('rep').hidden=true;$('hud').classList.remove('rp');M.stT=Math.max(M.stT,M.done?2.2:2)}}
  else if(M&&M.replay&&M.state==='point'&&M.stT>.95&&M.rec.length>40&&!paused){M.replay=false;const r=M.rec;RP={t:Math.max(r[0].t,r.at(-1).t-2.5),i:0};while(r[RP.i].t<RP.t)RP.i++;RP.side=M.ball.x>0?-1:1;$('rep').hidden=false;$('hud').classList.add('rp')}
  if(M&&M.slow>0&&!paused&&!RP){M.slow-=dt;dt*=.38}
  if(M&&!paused&&M.state!=='over'){if(RP){}else if(M.intro>0){M.intro-=dt;if(M.intro<=0){M.hold=false;M.stT=0}for(const p of M.pl)p.update(dt);M.ball.copy(M.hand(M.server()))}else{pad();M.update(dt)}
    if(!M)return;{const s=$('btns').lastElementChild,v=Math.round(M.gaugeS*100);if(s.v!==v){s.v=v;s.style.setProperty('--g',v);s.classList.toggle('full',v>=100)}}if(M.gauge)$('sv').querySelector('i').style.bottom=M.gaugeV()*96+'%';
    const b=M.ball;ballM.position.copy(b);ballM.rotation.x+=dt*9;ballM.rotation.y+=dt*4;ballS.position.set(b.x,.013,b.z);ballS.scale.setScalar(1+b.y*.18);ballS.material.opacity=.5/(1+b.y*.5);
    const H=trail.h;H.unshift(b.clone());H.length=Math.min(H.length,18);const fast=M.live&&M.incoming>10||M.live&&M.hits>1;for(let i=0;i<9;i++){const q=H[i*2];mo.position.copy(q||b);mo.scale.setScalar(fast&&q?1-i*.1:0);mo.updateMatrix();trail.setMatrixAt(i,mo.matrix)}trail.instanceMatrix.needsUpdate=true;
    const me=M.me;ring.position.x=me.x;ring.position.z=me.z;ring.visible=!RP;const c=M.shot?clamp((M.time-M.shot.t)/.75):0;if(Math.abs((ring.c||0)-c)>.03){ring.c=c;ring.ch.geometry.dispose();ring.ch.geometry=new T.RingGeometry(.52,.64,40,1,Math.PI/2,Math.max(.01,c*Math.PI*2))}ring.ch.visible=c>0;
    const P=me.plan;mark.visible=!!(P&&me.human&&M.state==='rally');if(mark.visible){mark.position.x=P.c.x;mark.position.z=P.c.z}}
  if(msgT>0&&(msgT-=dt)<=0)$('msg').className='';if(tipT>0&&(tipT-=dt)<=0)$('tip').hidden=true}
function frame(n){requestAnimationFrame(frame);const dt=Math.min(.05,(n-lastT)/1000||.016);lastT=n;if(!stad)return;tick(dt);camera(dt);R.render(scene,cam);
  // qualité adaptée au téléphone
  fs+=dt;if(++fn===90){const f=90/fs;if(f<44&&dpr>1){slow++;if(slow>1){dpr=Math.max(1,dpr-.25);size();slow=0}}else slow=0;fs=fn=0}}
requestAnimationFrame(frame);

$('binst').onclick=()=>{unlock();snd('ok');install()};
/* ---------- Démarrage ---------- */
(async()=>{const bar=$('load').firstChild;let n=0;const s=p=>p.then(v=>{bar.style.width=++n/5*100+'%';return v});
  try{
    await s(Promise.all([document.fonts.load('20px Titre'),document.fonts.load('20px Texte')]));crest=await s(img('d/crest.webp'));await s(loadAnim());
    await s(setCity(S.cup?.city??0));props();await s(Promise.all([cbin(`d/p${S.me}.json`),cbin(`d/s${me().sex}.json`)]));home();
    if('serviceWorker'in navigator&&location.protocol==='https:'&&!/claude/.test(location.hostname+document.referrer))navigator.serviceWorker.register('sw.js').catch(()=>{});
  }catch(e){console.error(e);$('load').hidden=true;dialog('<h2>Chargement impossible</h2><p>Vérifiez votre connexion, puis rechargez la page.</p>',[['Recharger',()=>location.reload()]])}})();
self.__pwt={get M(){return M},get S(){return S},start,tick,camera,go,home,train,bracket,render:()=>R.render(scene,cam),info:()=>R.info.render,set tab(v){tab=v},set brand(v){brand=v},get RP(){return RP}};
