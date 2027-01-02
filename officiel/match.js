// Moteur de match : balle, règles du pickleball, déplacements, adversaires.
import * as T from './three.js';
import {clamp,lerp} from './player.js';
import {HW,HL,KZ,netH} from './stadium.js';
const R=.037,G=9.81,H=1/120,LEAD=.3,rnd=Math.random,rr=(a,b)=>a+(b-a)*rnd(),V=T.Vector3;

// Trajectoire complète calculée à l'avance : la balle ne fait que la suivre.
function path(p,v){
  const P=[],B=[];let x=p.x,y=p.y,z=p.z,vx=v.x,vy=v.y,vz=v.z,b=0,net=false,t=0;
  for(let i=0;i<620;i++){P.push(x,y,z,b);const oz=z;vy-=G*H;x+=vx*H;y+=vy*H;z+=vz*H;t+=H;
    if(!net&&oz*z<=0&&oz!==0&&y<netH(x)+R&&Math.abs(x)<3.4){net=true;z=oz;vz*=-.1;vx*=.25;vy*=.3}
    if(y<R&&vy<0){y=R;b++;B.push({t,x,z});vy*=b>2?-.5:-.7;vx*=.74;vz*=.74}
    if(b>=5)break}
  return{P,B,net,n:P.length/4};
}
function launch(from,tx,tz,time,clear){
  let t=time;for(let i=0;i<90;i++){const vy=(R-from.y)/t+.5*G*t,tn=t*Math.abs(from.z)/(Math.abs(from.z)+Math.abs(tz)),h=from.y+vy*tn-.5*G*tn*tn,nx=from.x+(tx-from.x)*tn/t;if(h>=netH(nx)+R+clear||clear<-.1)break;t+=.025}
  return new V((tx-from.x)/t,(R-from.y)/t+.5*G*t,(tz-from.z)/t);
}
export const SHOTS={drive:'Drive',dink:'Amorti',lob:'Lob',smash:'Smash',star:'Coup signature'};

export class Match{
  // teams : [[joueurs proches],[joueurs éloignés]] ; human = teams[0][0]
  constructor(o){Object.assign(this,o);this.time=0;this.score=[0,0];this.dbl=this.teams[0].length>1;this.right=[0,0];this.serveTeam=rnd()<.5?0:1;this.srvNum=this.dbl?2:1;this.srvIdx=0;this.hits=0;
    this.ball=new V(0,1,7);this.path=null;this.state='wait';this.stT=0;this.input={x:0,y:0,press:null,hold:false};this.gaugeS=0;this.rec=[];this.stats={};this.slow=0;this.shot=null;this.pl=[];
    this.teams.forEach((t,k)=>t.forEach((p,i)=>{p.team=k;p.s=k?-1:1;p.idx=i;p.yaw=k?0:Math.PI;p.human=!k&&!i&&!this.auto;p.plan=null;p.net=false;p.lane=1;p.emote(null);p.sw=null;p.ew=0;p.vx=p.vz=0;
      p.lvl=k?this.level:clamp(this.level+.06,.5,.85);p.spd=p.human?4.45+.07*(this.att?.v||0):3.1+1.35*p.lvl+(this.dbl?0:.45);this.pl.push(p)}));
    this.setup(true)}
  stat(k){this.stats[k]=(this.stats[k]||0)+1}
  // Aide au déplacement : 1 = le joueur va seul à la balle, le joystick vise ; 2 = automatique, mais le joystick prend la main ; 3 = seul le joystick déplace
  get assist(){return this.aide<3}
  manuel(){return this.aide>1&&Math.hypot(this.input.x,this.input.y)>.18}
  get me(){return this.teams[0][0]}
  server(){return this.teams[this.serveTeam][this.srvIdx]}
  lanes(){ // côté droit (+1) ou gauche (-1), vu par chaque équipe
    if(this.dbl)for(const t of[0,1])for(const p of this.teams[t])p.lane=p.idx===this.right[t]?1:-1;
    else{const l=this.score[this.serveTeam]%2?-1:1;this.teams[0][0].lane=this.teams[1][0].lane=l}}
  setup(first){
    this.lanes();this.rec=[];this.gros=null;this.hits=0;this.path=null;this.live=false;const S=this.server();this.receiver=this.teams[1-this.serveTeam].find(p=>p.lane===S.lane);
    for(const p of this.pl){p.plan=null;p.perdu=-1;p.volT=0;p.net=false;p.emote(null);let x=p.lane*1.5,z=6.95;
      if(p===S){x=p.lane*(S.human?(this.dbl?1.5:.8):rr(.6,2.3));z=HL+.42}else if(p.team!==this.serveTeam){if(p===this.receiver)z=7.25;else{z=KZ+.4;p.net=true}}
      p.goal={x:p.s*x,z:p.s*z};if(first){p.x=p.goal.x;p.z=p.goal.z}}
    this.state='serve';this.stT=0;this.gauge=null;this.pret=false;this.shot=null;this.input.press=null;this.ui.score(this);this.ui.serve(S.human?'ready':null);
  }
  hand(p){const h=new V().copy(p.P[8]);h.x*=p.sens||1;return h.applyAxisAngle(new V(0,1,0),p.yaw).add(new V(p.x,p.y+.05,p.z))}
  at(t,o){const a=this.path,f=clamp((t-a.t0)/H,0,a.n-1.001),i=Math.floor(f),k=f-i,P=a.P,q=i*4,r=q+4;o.set(lerp(P[q],P[r],k),lerp(P[q+1],P[r+1],k),lerp(P[q+2],P[r+2],k));return P[q+3]}
  fire(from,v,p,type){this.path=path(from,v);this.path.t0=this.time;this.last=p;this.hitT=this.time;this.etoile=false;this.type=type;this.hits++;this.nb=0;this.live=true;this.netSnd=this.path.net;
    for(const q of this.pl){q.plan=null;q.goal=null;q.rt=this.time+(q.human?0:lerp(.5,.2,q.lvl)*(type==='serve'?.5:1)+(q.slowed>this.time?.28:0))}this.shot=null;this.assign()}
  doServe(p,q){
    const tx=-p.s*p.lane*rr(.9,2.2),depth=lerp(3.1,6.15,q)+rr(-.25,.25),c=p.sw.c;if(p.human&&Math.abs(this.input.x)>.3)this._sx=this.input.x;
    let x=tx;if(p.human&&this._sx){x=-p.lane*clamp(1.5-p.lane*this._sx*1.1,.45,2.7)}this._sx=0;
    // jauge : en bas la balle va dans le filet, tout en haut elle sort
    const so=p.human?this.sort:'';this.sort='';let v=launch(c,x,-p.s*(so==='long'?HL+rr(.45,1.1):depth),lerp(1.25,.98,q),.16);if(so==='filet'){const t=.62;v=new V((x-c.x)*.45/t,(rr(.3,.55)-c.y)/t+.5*G*t,-c.z/t)}
    this.fire(c,v,p,'serve');this.snd('hit_mid');if(p.human&&this.vert)this.ui.msg('Service parfait !','');this.vert=false;
  }
  // Meilleur point de contact pour un joueur
  plan(p,min){
    const a=this.path,s=p.s,vol=this.hits>=3;let best=null;const spd=p.spd,dedans=p.z*s<KZ+.02&&!(p.human&&(this.manuel()||this.shot?.k==='smash'||!this.assist)),libre=p.human&&!this.assist;
    for(let i=Math.max(0,Math.ceil((min-a.t0)/H));i<a.n;i+=4){const q=i*4,b=a.P[q+3];if(b>1)break;if(b===0&&!vol)continue;const x=a.P[q],y=a.P[q+1],z=a.P[q+2],d=z*s;
      if(d<.14||y<.1||y>2.55)continue;const t=a.t0+i*H;
      const over=y>1.6,f=(px)=>Math.abs(px-p.x);let sx,side='fh';const m=s*(p.sens||1);if(over)sx=x-m*.22;else{const A=x-m*.66,B=x+m*.56;if(f(A)<=f(B)+.25)sx=A;else{sx=B;side='bh'}}
      let sz=s*(d+(over?.34:.44));if(b===0&&sz*s<KZ+.1){if(d<KZ-.42)continue;sz=s*(KZ+.1)}if(sz*s<.35)sz=s*.35;
      const dist=Math.max(0,Math.hypot(sx-p.x,sz-p.z)-.12),slack=t-this.time-dist/spd-.1;
      let c=(t-this.time)*.28+Math.abs(y-.95)*.45+(slack<0?2-slack*6:0);if(y>1.55&&y<2.35)c-=b===0?.45:.2;if(b===0&&y<.65)c+=.45;if(b===0&&dedans)c+=3;if(b===1&&y<.3)c+=.5;
      if(libre)c+=dist*2.5;if(!best||c<best.cost)best={t,x:sx,z:sz,side:over?'sm':side,c:new V(x,y,z),b,cost:c};}
    return best;
  }
  out(){const b=this.path.B[0];return !this.path.net&&b&&(Math.abs(b.x)>HW+.06||Math.abs(b.z)>HL+.06)}
  assign(){
    const team=this.teams[1-this.last.team];if(this.hits===1){const p=this.receiver;p.plan=this.plan(p,this.time+.2);return}
    let bp=null,bc=99;for(const p of team){const pl=this.plan(p,this.time+(p.human?.12:lerp(.42,.2,p.lvl)));if(!pl)continue;
      const own=this.dbl&&pl.c.x*p.s*p.lane<-.15?.7+Math.abs(pl.c.x)*.5:0,c=pl.cost+own;if(c<bc){bc=c;bp=p;p._p=pl}}
    if(bp){ // laisser sortir une balle trop longue
      if(!bp.human&&this.out()&&bp._p.b===0&&rnd()<.35+.6*bp.lvl)bp.plan=null;else bp.plan=bp._p}
  }
  choose(p,pl){
    if(this.train&&p.team){const f=this.train.feed;return{k:f==='haut'?'lob':f==='court'?'dink':'drive',ax:(rnd()-.5)*.5,ch:.1,train:f}}
    const y=pl.c.y,d=Math.abs(pl.c.z),op=this.teams[1-p.team],on=op.some(q=>q.net),l=p.lvl,u=rnd();let k;
    if(y>1.45)k=u<.45+.5*l?'smash':'drive';else if(this.hits===1)k=u<.88?'drive':'lob';else if(this.hits===2)k=u<(this.dbl?.55:.3)?'dink':'drive';
    else if(d>4.4)k=u<.42?'drive':u<.84&&on?'dink':u<.9?'drive':'lob';else k=y>1.02?(u<.3+.5*l?'drive':'dink'):(u<.84?'dink':u<.93?'lob':'drive');
    let best=0,bs=-9;for(const a of[-.82,-.4,0,.4,.82]){const s=Math.min(...op.map(q=>Math.abs(q.x-a*HW)))*l+rnd()*1.6*(1.15-l);if(s>bs){bs=s;best=a}}
    return{k,ax:best,ch:.35+.5*l};
  }
  strike(p,pl,sh){
    const c=pl.c.clone(),s=p.s,d=Math.abs(c.z),pad=p.padS||{pow:.6,ctl:.7,rea:.7};let k=sh.k,ch=sh.ch,low=false,star=false;const A=p.human?this.att||{}:{},pw=pad.pow+(A.p||0)*.06,ct=Math.min(1.25,pad.ctl+(A.c||0)*.05);if(k==='star'){star=true;ch=1;k=c.y>1.5?'smash':'drive';this.gaugeS=0;this.stat('star')}
    if(k==='smash'&&c.y<1.3){k='drive';ch*=.5;low=true}
    const stretch=clamp(Math.hypot(pl.x-p.x,pl.z-p.z)-.25,0,1.4);
    let sig,bad=0;if(p.human){sig=.16+.34*(1-ch)*(1.25-ct*.6)+stretch*.5;if(rnd()<.02+.09*(1-ch)*Math.max(.1,1.35-ct)+Math.max(0,this.hits-9)*.008+(stretch>.75?.18*(1.4-pad.rea):0))bad=1}
    else{sig=lerp(.5,.18,p.lvl)+stretch*.3;if(!this.train&&rnd()<lerp(.15,.035,p.lvl)*(p.team?1:.7)+stretch*.12+(k==='drive'&&this.incoming>15?.08:0)+(this.type==='smash'||this.etoile?.24:0)+Math.max(0,this.hits-8)*.011)bad=1}
    const sgn=()=>rnd()+rnd()-1;let tx=sh.ax*(HW-.38)+sgn()*sig,td,tm,cl;const dep=sh.ad||0;
    if(k==='drive'){td=clamp(5.6+dep*.75+sgn()*sig*.9,3.2,HL-.12);const sp=11+ch*4.2+pw*1.6+(p.human?0:p.lvl*1.4);tm=(d+td)/sp;cl=.1+(1-ch)*.1}
    else if(k==='dink'){const far=d>4;td=clamp((far?1.75:1.35)-dep*.35+sgn()*sig*.5,.75,2.6);tm=(d+td)/(far?7.2:4.6);cl=lerp(.3,.1,ch*Math.min(1,ct))}
    else if(k==='lob'){td=clamp(5.75+sgn()*sig*.8,4.6,HL-.1);tm=1.55+ch*.25;cl=1.2}
    else{td=clamp(4.7+dep*.9+sgn()*sig,2.6,HL-.15);tm=(d+td)/(16+ch*5+pw*2);cl=.03}
    if(star){sig=0;bad=0;tx=(Math.abs(sh.ax)<.2?(rnd()<.5?-.85:.85):sh.ax)*(HW-.3);td=5.2;tm=(d+td)/23;cl=.03}
    if(p.human&&k!=='lob')tx=clamp(tx,-HW+.06,HW-.06);
    if(sh.train==='haut'){td=3.7;tm=1.85;cl=.8}
    if(bad){if(rnd()<.5){cl=-.3;tm*=.86}else if(rnd()<.5)td=HL+rr(.15,.8);else tx=Math.sign(tx||1)*(HW+rr(.15,.6))}
    const v=launch(c,tx,-s*td,tm,cl),sp=v.length();this.incoming=sp;
    if(p.human&&!star){const g=.07+ch*.09+(k==='smash'?.08:0)-(stretch>.6?.04:0);this.gaugeS=Math.min(1,this.gaugeS+g)}
    if(star){for(const q of this.teams[1])q.slowed=this.time+.4;this.slow=.55;this.shake=.2;this.stad.cheer(.7);this.snd('cheer1',.6)}
    this.onStrike?.(p,k,ch,sh,star);
    // règle de la cuisine : pas de volée les pieds dans la zone ; après une volée, le joueur est retenu derrière la ligne
    const vol=pl.b===0&&this.hits>0,faute=vol&&(pl.cui||Math.abs(p.z)<KZ-.02);if(vol)p.volT=this.time+.45;else p.volT=0;
    this.fire(c,v,p,k);this.etoile=star;if(k==='smash'||star)this.gros={p,t:this.time,h:this.hits};const tm2=this.teams[p.team];
    if(this.hits===2)tm2.forEach(q=>q.net=this.dbl||k!=='drive');else if(k==='dink'&&this.hits>2)tm2.forEach(q=>q.net=true);else if(k==='lob'&&d<4)p.net=true;else if(d>5.2)p.net=this.dbl?p.net:false;else if(d<3.6)p.net=true;
    if(k==='lob')this.teams[1-p.team].forEach(q=>q.net=q.net&&Math.abs(this.path.B[0]?.z||0)<4.5);
    this.snd(sp>17?'hit_hard':sp>9?'hit_mid':'hit_soft');if(star)this.ui.msg('Coup signature !',Math.round(sp*3.6)+' km/h');else if(k==='smash'){this.ui.msg('Smash !',Math.round(sp*3.6)+' km/h');this.shake=.12;this.stad.cheer(.35)}
    else if(p.human&&low)this.ui.msg('Trop basse','Smashez une balle au-dessus de la tête');else if(p.human&&ch>.9&&k==='drive')this.ui.msg('Bien chargé !',Math.round(sp*3.6)+' km/h');
    if(this.hits>8&&this.hits%4===0)this.stad.cheer(.3);this.ui.rally(this.hits);if(faute)this.cuisine(p);
  }
  cuisine(p){p.volT=0;this.slow=0;this.point(1-p.team,'Volée dans la cuisine !')}
  point(team,why){
    if(this.state!=='rally')return;this.state='point';this.stT=0;this.live=false;const sv=this.serveTeam;let info;this.won=team;this.why=why;this.len=this.hits;if(this.hits>=15)this.stat('rally');if(team===0&&this.last?.human&&/gagnant/.test(why)){if(this.type==='smash')this.stat('smash');if(this.type==='dink')this.stat('dink')}
    const G=this.gros,sm=G&&G.p.team===team&&this.hits-G.h<=1&&this.time-G.t<2.6;this.vif=sm?G:{p:this.last,t:this.hitT};this.replay=!this.train&&!this.auto&&(sm||/Coup g/.test(why)&&this.hits>3||this.hits>=12);if(team===0&&/gagnant/.test(why))this.slow=Math.max(this.slow,.35);
    for(const p of this.pl){p.plan=null;p.goal=null}
    if(this.train){this.ui.msg(why,'',team===0?'good':'bad');this.ui.rally(0);this.done=false;this.snd(team===0?'cheer1':'ooh');return}
    if(team===sv){this.score[team]++;this.right[team]=1-this.right[team];if(!this.dbl)this.right[team]=0;info=null}
    else if(this.dbl&&this.srvNum===1){this.srvNum=2;this.srvIdx=1-this.srvIdx;info='Deuxième serveur'}
    else{this.serveTeam=1-sv;this.srvNum=1;this.srvIdx=this.dbl?this.right[this.serveTeam]:0;info='Changement de service'}
    const a=this.score[team],b=this.score[1-team];this.done=a>=this.target&&(a-b>=2||a>=this.target+2);
    this.teams[team].forEach(p=>p.emote('win'+Math.floor(rnd()*4)));this.teams[1-team].forEach(p=>p.emote('bad'+Math.floor(rnd()*2)));
    this.snd(team===0?(this.hits>8||this.done?'cheer3':'cheer1'):this.hits>8?'cheer2':'ooh');this.stad.cheer(team===0?1:.55);
    this.ui.msg(why,this.done?'':info||(team===0?'Point pour vous':'Point adverse'),team===0?'good':'bad');this.ui.score(this);this.ui.rally(0);
  }
  press(k){if(k==='star'&&this.gaugeS<1)return;if(this.state==='serve'){if(this.gauge){if(this.gauge.t>.15)this.release()}else if(this.server().human)this.pret=true;return}if(this.state==='rally'){if(!this.shot||this.shot.k!==k)this.shot={k,t:this.time,neuf:true};}}
  release(){if(this.state==='serve'&&this.gauge&&!this.gauge.done){this.gauge.done=true;this._sx=Math.abs(this.input.x)>.3?this.input.x:0;this.startServe(this.server(),this.gaugeQ());this.ui.serve(null)}}
  // la jauge accélère en montant : .65 = vitesse de départ (1 = vitesse constante)
  gaugeV(){let u=(this.gauge.t/.9545)%2;if(u>1)u=2-u;return .65*u+.35*u*u}
  // demi-hauteur de la zone verte : .11 quand le curseur est loin, .07 quand il est dessus
  gaugeH(){return .07+.04*Math.min(1,Math.abs((this.gauge?this.gaugeV():0)-.69)/.35)}
  gaugeQ(){const v=this.gaugeV();this.sort=v<.36?'filet':v>.91?'long':'';const e=Math.abs(v-.69);this.vert=e<=this.gaugeH();return this.vert?1:clamp(.72-(e-.07)*1.5,.25,.72)}
  // Placement au service : derrière la ligne de fond, entre la marque centrale et la ligne de côté (les deux pieds dans la zone)
  placer(S){const I=this.input,g=S.goal,d=S.s*S.lane;if(!g)return;const r=this.receiver;
    if(!this.gauge&&Math.abs(I.x)>.18)g.x=d*clamp((S.x+I.x*.32)*d,.24,2.8);
    if(r?.goal)r.goal.x=r.s*r.lane*(1.5+(g.x*d-(this.dbl?1.5:.8))*.3);
    if(this.pret&&!this.gauge&&this.stT>.35&&S.z*S.s>HL+.25&&S.x*d>.12&&S.x*d<2.92){this.pret=false;this.gauge={t:0};this.ui.serve('run')}}
  startServe(p,q){const s=p.s,c=new V(p.x+s*.36*(p.sens||1),.78,p.z-s*.42);p.swing('sv',.5,c);this.srv={t:this.time+.5,q,p};this.toss=this.hand(p)}
  // La balle va-t-elle passer là où se trouve le joueur ? Renvoie la vitesse de côté pour la laisser passer
  ecart(p){const a=this.path;if(!a||this.last===p||this.state!=='rally'&&this.state!=='point')return 0;if(p.hit)return 0;
    const i0=Math.max(0,Math.ceil((this.time-a.t0)/H)),dir=Math.sign(a.P[i0*4+2]-p.z)||1;if(i0>=a.n)return 0;
    for(let i=i0;i<Math.min(a.n,i0+84);i+=2){const q=i*4,dz=a.P[q+2]-p.z;if(dz*dir>.06)continue;const y=a.P[q+1],dx=p.x-a.P[q];if(y>1.95)return 0;const w=.52;if(Math.abs(dx)>=w)return 0;
      if(!p.cote||this.time>p.coteT)p.cote=Math.abs(dx)>.08?Math.sign(dx):p.plan?Math.sign(p.plan.x-a.P[q])||-p.s:-p.s;p.coteT=this.time+.35;const t=Math.max(.05,i*H-(this.time-a.t0));return p.cote*clamp((w-dx*p.cote)/t*1.3,.4,5.2)}
    return 0}
  // Balle sur le corps : elle rebondit au lieu de traverser, et c'est une faute du joueur touché
  corps(p,a,b){if(p===this.last||p.hit||this.path.corps)return false;const e=p.ech||1;
    for(let k=0;k<=6;k++){const u=k/6,y=lerp(a.y,b.y,u);if(y<.06||y>1.72*e)continue;const x=lerp(a.x,b.x,u)-p.x,z=lerp(a.z,b.z,u)-p.z,d=Math.hypot(x,z);if(d>.2)continue;
      const n=d>.01?1/d:0,c=new V(p.x+x*n*.23,Math.max(y,.1),p.z+z*n*.23),L=this.last;const t=path(c,new V(x*n*1.3,.9,z*n*1.3));t.t0=this.time;t.corps=true;t.net=this.path.net;this.path=t;this.nb=0;this.netSnd=false;this.ball.copy(c);this.snd('hit_soft',.6);
      if(this.state==='rally'&&L.team!==p.team)this.point(L.team,'Balle au corps !');return true}
    return false}
  move(p,dt){const now=this.time;
    let gx=p.x,gz=p.z,sp=p.spd;const I=this.input,libre=p.human&&!this.assist,man=p.human&&this.manuel()&&this.state==='rally'&&(libre||!p.hit&&!(this.shot&&p.plan));let vx,vz;if(p.human&&this.aide===1)sp*=1.14;
    if(man){vx=I.x*sp;vz=I.y*sp}
    else{
      if(p.hit&&this.state==='rally'&&!libre){gx=p.hit.pl.x;gz=p.hit.pl.z;const l=Math.max(.05,p.hit.pl.t-now);sp=clamp(Math.hypot(gx-p.x,gz-p.z)/l*1.25,sp,sp*(p.human?1.7:1.3))}
      else if(this.state==='serve'||p.goal){if(p.goal){gx=p.goal.x;gz=p.goal.z;sp=5.4}}
      else if(this.state==='point'){gx=p.x;gz=p.z}
      else if(now<p.rt&&!p.human){gx=p.x;gz=p.z}
      else if(p.plan&&(!p.human||this.assist)){gx=p.plan.x;gz=p.plan.z}
      else if(!p.human||this.assist){const bx=this.ball.x,s=p.s;if(this.dbl)gx=s*p.lane*1.45+bx*.22;else gx=bx*.28;gz=s*(p.net?KZ+.38:6.85);if(this.hits===1&&p.team===this.serveTeam)gz=s*7.05;sp*=.85}
      const dx=gx-p.x,dz=gz-p.z,d=Math.hypot(dx,dz),v=Math.min(sp,d*(p.hit?14:this.state==='serve'&&p.human&&p===this.server()?12:7));vx=d>.02?dx/d*v:0;vz=d>.02?dz/d*v:0}
    if(p.sw&&!p.hit&&p.sw.t<.2){vx*=.35;vz*=.35}
    const ev=libre?0:this.ecart(p);if(ev)vx=ev>0?Math.max(vx,ev):Math.min(vx,ev);
    const a=Math.min(1,dt*(ev||p.hit?18:11));p.vx+=(vx-p.vx)*a;p.vz+=(vz-p.vz)*a;p.x=clamp(p.x+p.vx*dt,-6.2,6.2);p.z+=p.vz*dt;let q=clamp(p.z*p.s,.32,9.6);if(p.volT>now&&this.state==='rally'){q=Math.max(q,KZ+.03)}else if(p.hit&&!p.hit.pl.cui&&p.hit.pl.b===0&&q<KZ+.03)q=KZ+.03;p.z=q*p.s;
    // regard vers la balle
    const an=Math.atan2(this.ball.x-p.x,this.ball.z-p.z);let r=an-p.yaw;r=Math.atan2(Math.sin(r),Math.cos(r));p.look+=(clamp(r,-.8,.8)*.55-p.look)*Math.min(1,dt*6);
    const by=p.s>0?Math.PI*(this.state==='point'&&this.done&&p.team===this.won?1-clamp((this.stT-.95)/.35,0,1):1):0;p.yaw=by+clamp(Math.abs(r)<1.6?r:0,-.5,.5)*(p.sw?0:.35)*(this.state==='rally'?1:0);
  }
  update(dt){
    this.time+=dt;this.stT+=dt;const now=this.time;
    if(this.state==='serve'){const S=this.server();
      if(this.srv){const k=clamp(1-(this.srv.t-now)/.5),c=S.sw?.c;if(c)this.ball.lerpVectors(this.hand(S),c,clamp((k-.35)/.65)**1.5);if(now>=this.srv.t){const s=this.srv;this.srv=null;this.state='rally';this.doServe(s.p,s.q)}}
      else{if(S.human)this.placer(S);this.ball.copy(this.hand(S));if(this.gauge)this.gauge.t+=dt;else if(!S.human&&this.stT>1.5&&!this.hold&&Math.hypot(S.goal.x-S.x,S.goal.z-S.z)<.25)this.startServe(S,rr(.45,.95))}
    }
    if(this.path&&this.state!=='serve'){const av=this._av||=new V();av.copy(this.ball);const b=this.at(now,this.ball);if(av.distanceToSquared(this.ball)<1)for(const p of this.pl)if((p.team!==this.last.team||this.state==='point')&&this.corps(p,av,this.ball))break;
      if(this.netSnd&&Math.abs(this.ball.z)<.25&&this.ball.y<1.1){this.netSnd=false;this.snd('net')}
      if(b>this.nb){this.nb=b;if(b<4)this.snd('bounce');const B=this.path.B[b-1];
        if(this.state==='rally'&&b===1){const t=this.last.team,own=Math.sign(B.z)===this.last.s;
          if(this.path.net||own)this.point(1-t,'Filet !');
          else if(this.hits===1){const S=this.last,okx=B.x*-S.s*S.lane>-.05&&Math.abs(B.x)<HW+.05,d=Math.abs(B.z);if(!okx||d>HL+.05)this.point(1-t,'Service dehors');else if(d<KZ)this.point(1-t,'Service dans la cuisine')}
          else if(Math.abs(B.x)>HW+.05||Math.abs(B.z)>HL+.05)this.point(1-t,'Dehors !')}
        else if(this.state==='rally'&&b===2)this.point(this.last.team,this.type==='smash'?'Smash gagnant !':this.type==='serve'?'Ace !':this.type==='dink'?'Amorti gagnant !':'Coup gagnant !')}
    }
    if(this.state==='rally')for(const p of this.pl){
      if(p.hit){if(now>=p.hit.pl.t){const h=p.hit;p.hit=null;if(Math.hypot(h.pl.c.x-p.x,h.pl.c.z-p.z)<(p.human?[0,1.6,1.45,1.25][this.aide]:1.18)+(p.padS?p.padS.rea*.3:0)&&(h.pl.c.z-p.z)*p.s<.15&&now-h.pl.t<.05){this.strike(p,h.pl,h.sh);break}else{const n=this.plan(p,now+.12);p.sw=null;if(n&&Math.hypot(n.x-p.x,n.z-p.z)<(n.t-now)*p.spd*1.2+.3)p.plan=n;else{p.plan=null;p.perdu=this.hits;if(p.human)this.ui.msg('Trop loin !','')}}}continue}
      if(!p.plan&&p.human&&p.perdu!==this.hits&&this.shot&&!this.path.corps&&this.last.team!==p.team&&!this.teams[p.team].some(q=>q!==p&&(q.plan||q.hit)))p.plan=this.plan(p,now+.1);
      if(!p.plan)continue;
      if(p.human){
        const man=!this.assist||this.manuel()&&!this.shot;
        if(now>p.plan.t-.07||man&&(p._rp=(p._rp||0)+dt)>.08){p._rp=0;p.plan=this.plan(p,now+.12);if(!p.plan)continue}
        if(this.shot&&this.shot.neuf){this.shot.neuf=false;if(p.plan.t-now>.16){const n=this.plan(p,now+.14);if(n)p.plan=n}}
        if(this.shot&&now>=p.plan.t-LEAD){const I=this.input,aim=Math.hypot(I.x,I.y)>.25,ch=clamp((p.plan.t-this.shot.t)/.75);p.hit={pl:p.plan,sh:{k:this.shot.k,ch,ax:aim?clamp(I.x*1.15,-.95,.95):rr(-.35,.35),ad:aim?clamp(-I.y,-1,1):0,live:true}};this.begin(p)}
      }else if(now>=p.plan.t-LEAD){const sh=this.choose(p,p.plan);p.hit={pl:p.plan,sh};this.begin(p)}
    }else for(const p of this.pl)p.hit=null;
    // viser jusqu'à l'impact
    const mh=this.me.hit;if(mh&&this.me.human){const I=this.input;if(Math.hypot(I.x,I.y)>.25){mh.sh.ax=clamp(I.x*1.15,-.95,.95);mh.sh.ad=clamp(-I.y,-1,1)}}
    for(const p of this.pl){this.move(p,dt);p.update(dt)}
    if(!this.auto&&(this.state==='rally'||this.state==='point'&&this.stT<.9)){const f={t:this.time,b:this.ball.clone(),p:this.pl.map(p=>{const M=new Float32Array(p.M.length*16);for(let i=0;i<p.M.length;i++)p.M[i].toArray(M,i*16);return[M,p.x,p.y,p.z,p.yaw,p.paddle.position.clone(),p.paddle.quaternion.clone()]})};this.rec.push(f);if(this.rec.length>280)this.rec.shift()}
    if(this.state==='point'&&this.stT>(this.done?3.4:2.3)){if(this.train){if(!this.train.next())this.setup()}else if(this.done){this.state='over';this.ui.over(this.score[0]>this.score[1],this.score)}else{this.setup()}}
  }
  begin(p){const {pl,sh}=p.hit,y=pl.c.y;pl.cui=pl.b===0&&Math.abs(p.z)<KZ-.02;let t=pl.side;if(t==='sm'&&y<1.5)t='fh';if(y>1.6)t='sm';else if(sh.k==='dink'||sh.k==='lob'||y<.55)t='l'+(t==='sm'?'fh':t);p.swing(t,Math.max(.08,pl.t-this.time),pl.c);this.snd('whoosh',.25)}
  // Rejoue une image enregistrée
// i peut tomber entre deux images : tout est alors lissé (corps, raquette, balle), sinon le ralenti saccade
  show(i){const r=this.rec,n=r.length;if(!n)return;i=clamp(i,0,n-1);const f=r[Math.floor(i)],g=r[Math.min(n-1,Math.floor(i)+1)],u=i-Math.floor(i);this.ball.lerpVectors(f.b,g.b,u);
    f.p.forEach((a,j)=>{const b=g.p[j],p=this.pl[j],A=a[0],B=b[0];for(let k=0;k<p.M.length;k++){const e=p.M[k].elements;for(let q=0,o=k*16;q<16;q++)e[q]=A[o+q]+(B[o+q]-A[o+q])*u}
      p.root.position.set(lerp(a[1],b[1],u),lerp(a[2],b[2],u),lerp(a[3],b[3],u));p.root.rotation.y=a[4]+Math.atan2(Math.sin(b[4]-a[4]),Math.cos(b[4]-a[4]))*u;p.paddle.position.lerpVectors(a[5],b[5],u);p.paddle.quaternion.slerpQuaternions(a[6],b[6],u)})}
}
