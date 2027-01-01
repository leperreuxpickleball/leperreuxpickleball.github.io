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
  get me(){return this.teams[0][0]}
  server(){return this.teams[this.serveTeam][this.srvIdx]}
  lanes(){ // côté droit (+1) ou gauche (-1), vu par chaque équipe
    if(this.dbl)for(const t of[0,1])for(const p of this.teams[t])p.lane=p.idx===this.right[t]?1:-1;
    else{const l=this.score[this.serveTeam]%2?-1:1;this.teams[0][0].lane=this.teams[1][0].lane=l}}
  setup(first){
    this.lanes();this.rec=[];this.hits=0;this.path=null;this.live=false;const S=this.server();this.receiver=this.teams[1-this.serveTeam].find(p=>p.lane===S.lane);
    for(const p of this.pl){p.plan=null;p.net=false;p.emote(null);let x=p.lane*1.5,z=6.95;
      if(p===S){x=p.lane*(this.dbl?1.5:.8);z=HL+.42}else if(p.team!==this.serveTeam){if(p===this.receiver)z=7.25;else{z=KZ+.4;p.net=true}}
      p.goal={x:p.s*x,z:p.s*z};if(first){p.x=p.goal.x;p.z=p.goal.z}}
    this.state='serve';this.stT=0;this.gauge=null;this.shot=null;this.input.press=null;this.ui.score(this);this.ui.serve(S.human?'ready':null);
  }
  hand(p){return new V(.1,0,.1).copy(p.P[8]).applyAxisAngle(new V(0,1,0),p.yaw).add(new V(p.x,p.y+.05,p.z))}
  at(t,o){const a=this.path,f=clamp((t-a.t0)/H,0,a.n-1.001),i=Math.floor(f),k=f-i,P=a.P,q=i*4,r=q+4;o.set(lerp(P[q],P[r],k),lerp(P[q+1],P[r+1],k),lerp(P[q+2],P[r+2],k));return P[q+3]}
  fire(from,v,p,type){this.path=path(from,v);this.path.t0=this.time;this.last=p;this.type=type;this.hits++;this.nb=0;this.live=true;this.netSnd=this.path.net;
    for(const q of this.pl){q.plan=null;q.goal=null;q.rt=this.time+(q.human?0:lerp(.5,.2,q.lvl)*(type==='serve'?.5:1)+(q.slowed>this.time?.28:0))}this.shot=null;this.assign()}
  doServe(p,q){
    const tx=-p.s*p.lane*rr(.9,2.2),depth=lerp(3.1,6.15,q)+rr(-.25,.25),c=p.sw.c;if(p.human&&Math.abs(this.input.x)>.3)this._sx=this.input.x;
    let x=tx;if(p.human&&this._sx){x=-p.lane*clamp(1.5-p.lane*this._sx*1.1,.45,2.7)}this._sx=0;
    this.fire(c,launch(c,x,-p.s*depth,lerp(1.25,.98,q),.16),p,'serve');this.snd('hit_mid');
  }
  // Meilleur point de contact pour un joueur
  plan(p,min){
    const a=this.path,s=p.s,vol=this.hits>=3;let best=null;const spd=p.spd;
    for(let i=Math.max(0,Math.ceil((min-a.t0)/H));i<a.n;i+=4){const q=i*4,b=a.P[q+3];if(b>1)break;if(b===0&&!vol)continue;const x=a.P[q],y=a.P[q+1],z=a.P[q+2],d=z*s;
      if(d<.14||y<.1||y>2.55)continue;const t=a.t0+i*H;
      const over=y>1.6,f=(px)=>Math.abs(px-p.x);let sx,side='fh';if(over)sx=x-s*.22;else{const A=x-s*.66,B=x+s*.56;if(f(A)<=f(B)+.25)sx=A;else{sx=B;side='bh'}}
      let sz=s*(d+(over?.34:.44));if(b===0&&sz*s<KZ+.1){if(d<KZ-.42)continue;sz=s*(KZ+.1)}if(sz*s<.35)sz=s*.35;
      const dist=Math.max(0,Math.hypot(sx-p.x,sz-p.z)-.12),slack=t-this.time-dist/spd-.1;
      let c=(t-this.time)*.28+Math.abs(y-.95)*.45+(slack<0?2-slack*6:0);if(y>1.55&&y<2.35)c-=b===0?.45:.2;if(b===0&&y<.65)c+=.45;if(b===1&&y<.3)c+=.5;
      if(!best||c<best.cost)best={t,x:sx,z:sz,side:over?'sm':side,c:new V(x,y,z),b,cost:c};}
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
    else{sig=lerp(.5,.18,p.lvl)+stretch*.3;if(!this.train&&rnd()<lerp(.15,.035,p.lvl)*(p.team?1:.7)+stretch*.12+(k==='drive'&&this.incoming>15?.08:0)+Math.max(0,this.hits-8)*.011)bad=1}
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
    this.fire(c,v,p,k);const tm2=this.teams[p.team];
    if(this.hits===2)tm2.forEach(q=>q.net=this.dbl||k!=='drive');else if(k==='dink'&&this.hits>2)tm2.forEach(q=>q.net=true);else if(k==='lob'&&d<4)p.net=true;else if(d>5.2)p.net=this.dbl?p.net:false;else if(d<3.6)p.net=true;
    if(k==='lob')this.teams[1-p.team].forEach(q=>q.net=q.net&&Math.abs(this.path.B[0]?.z||0)<4.5);
    this.snd(sp>17?'hit_hard':sp>9?'hit_mid':'hit_soft');if(star)this.ui.msg('Coup signature !',Math.round(sp*3.6)+' km/h');else if(k==='smash'){this.ui.msg('Smash !',Math.round(sp*3.6)+' km/h');this.shake=.12;this.stad.cheer(.35)}
    else if(p.human&&low)this.ui.msg('Trop basse','Smashez une balle au-dessus de la tête');else if(p.human&&ch>.9&&k==='drive')this.ui.msg('Bien chargé !',Math.round(sp*3.6)+' km/h');
    if(this.hits>8&&this.hits%4===0)this.stad.cheer(.3);this.ui.rally(this.hits);
  }
  point(team,why){
    if(this.state!=='rally')return;this.state='point';this.stT=0;this.live=false;const sv=this.serveTeam;let info;this.won=team;this.why=why;this.len=this.hits;if(this.hits>=15)this.stat('rally');if(team===0&&this.last?.human&&/gagnant/.test(why)){if(this.type==='smash')this.stat('smash');if(this.type==='dink')this.stat('dink')}
    this.replay=!this.train&&!this.auto&&(/Smash|Coup g/.test(why)&&this.hits>3||this.hits>=12);if(team===0&&/gagnant/.test(why))this.slow=Math.max(this.slow,.35);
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
  press(k){if(k==='star'&&this.gaugeS<1)return;if(this.state==='serve'){if(this.server().human&&!this.gauge&&this.stT>.35){this.gauge={t:0};this.ui.serve('run')}return}if(this.state==='rally'){if(!this.shot||this.shot.k!==k)this.shot={k,t:this.time};}}
  release(){if(this.state==='serve'&&this.gauge&&!this.gauge.done){this.gauge.done=true;this._sx=Math.abs(this.input.x)>.3?this.input.x:0;this.startServe(this.server(),this.gaugeQ());this.ui.serve(null)}}
  gaugeV(){const u=(this.gauge.t/1.05)%2;return u<1?u:2-u}
  gaugeQ(){const v=this.gaugeV();return clamp(1-Math.abs(v-.86)/.6)}
  startServe(p,q){const s=p.s,c=new V(p.x+s*.36,.78,p.z-s*.42);p.swing('sv',.5,c);this.srv={t:this.time+.5,q,p};this.toss=this.hand(p)}
  move(p,dt){const now=this.time;
    let gx=p.x,gz=p.z,sp=p.spd;const I=this.input,man=p.human&&Math.hypot(I.x,I.y)>.18&&this.state==='rally'&&!(this.shot&&p.plan&&this.assist);let vx,vz;
    if(man){vx=I.x*sp;vz=I.y*sp}
    else{
      if(this.state==='serve'||p.goal){if(p.goal){gx=p.goal.x;gz=p.goal.z;sp=5.4}}
      else if(this.state==='point'){gx=p.x;gz=p.z}
      else if(now<p.rt&&!p.human){gx=p.x;gz=p.z}
      else if(p.plan&&(!p.human||this.assist)){gx=p.plan.x;gz=p.plan.z}
      else if(!p.human||this.assist){const bx=this.ball.x,s=p.s;if(this.dbl)gx=s*p.lane*1.45+bx*.22;else gx=bx*.28;gz=s*(p.net?KZ+.38:6.85);if(this.hits===1&&p.team===this.serveTeam)gz=s*7.05;sp*=.85}
      const dx=gx-p.x,dz=gz-p.z,d=Math.hypot(dx,dz),v=Math.min(sp,d*7);vx=d>.02?dx/d*v:0;vz=d>.02?dz/d*v:0}
    if(p.sw&&p.sw.t>-.12&&p.sw.t<.2){vx*=.35;vz*=.35}
    const a=Math.min(1,dt*11);p.vx+=(vx-p.vx)*a;p.vz+=(vz-p.vz)*a;p.x=clamp(p.x+p.vx*dt,-6.2,6.2);p.z+=p.vz*dt;const q=clamp(p.z*p.s,.32,9.6);p.z=q*p.s;
    // regard vers la balle
    const an=Math.atan2(this.ball.x-p.x,this.ball.z-p.z);let r=an-p.yaw;r=Math.atan2(Math.sin(r),Math.cos(r));p.look+=(clamp(r,-.8,.8)*.55-p.look)*Math.min(1,dt*6);
    const by=p.s>0?Math.PI:0;p.yaw=by+clamp(Math.abs(r)<1.6?r:0,-.5,.5)*(p.sw?0:.35)*(this.state==='rally'?1:0);
  }
  update(dt){
    this.time+=dt;this.stT+=dt;const now=this.time;
    if(this.state==='serve'){const S=this.server();
      if(this.srv){const k=clamp(1-(this.srv.t-now)/.5),c=S.sw?.c;if(c)this.ball.lerpVectors(this.hand(S),c,clamp((k-.35)/.65)**1.5);if(now>=this.srv.t){const s=this.srv;this.srv=null;this.state='rally';this.doServe(s.p,s.q)}}
      else{this.ball.copy(this.hand(S));if(this.gauge)this.gauge.t+=dt;else if(!S.human&&this.stT>1.5&&!this.hold&&Math.hypot(S.goal.x-S.x,S.goal.z-S.z)<.25)this.startServe(S,rr(.45,.95))}
    }
    if(this.path&&this.state!=='serve'){const b=this.at(now,this.ball);
      if(this.netSnd&&Math.abs(this.ball.z)<.25&&this.ball.y<1.1){this.netSnd=false;this.snd('net')}
      if(b>this.nb){this.nb=b;if(b<4)this.snd('bounce');const B=this.path.B[b-1];
        if(this.state==='rally'&&b===1){const t=this.last.team,own=Math.sign(B.z)===this.last.s;
          if(this.path.net||own)this.point(1-t,'Filet !');
          else if(this.hits===1){const S=this.last,okx=B.x*-S.s*S.lane>-.05&&Math.abs(B.x)<HW+.05,d=Math.abs(B.z);if(!okx||d>HL+.05)this.point(1-t,'Service dehors');else if(d<KZ)this.point(1-t,'Service dans la cuisine')}
          else if(Math.abs(B.x)>HW+.05||Math.abs(B.z)>HL+.05)this.point(1-t,'Dehors !')}
        else if(this.state==='rally'&&b===2)this.point(this.last.team,this.type==='smash'?'Smash gagnant !':this.type==='serve'?'Ace !':this.type==='dink'?'Amorti gagnant !':'Coup gagnant !')}
    }
    if(this.state==='rally')for(const p of this.pl){
      if(p.hit){if(now>=p.hit.pl.t){const h=p.hit;p.hit=null;if(Math.hypot(h.pl.c.x-p.x,h.pl.c.z-p.z)<(p.human?1.45:1.18)+(p.padS?p.padS.rea*.3:0)){this.strike(p,h.pl,h.sh);break}else if(p.human)this.ui.msg('Trop loin !','')}continue}
      if(!p.plan)continue;
      if(p.human){
        const man=Math.hypot(this.input.x,this.input.y)>.18&&!(this.shot&&this.assist);
        if(now>p.plan.t-.07||man&&(p._rp=(p._rp||0)+dt)>.08){p._rp=0;p.plan=this.plan(p,now+.12);if(!p.plan)continue}
        if(this.shot&&now>=p.plan.t-LEAD){const I=this.input,aim=Math.hypot(I.x,I.y)>.25,ch=clamp((p.plan.t-this.shot.t)/.75);p.hit={pl:p.plan,sh:{k:this.shot.k,ch,ax:aim?clamp(I.x*1.15,-.95,.95):rr(-.35,.35),ad:aim?clamp(-I.y,-1,1):0,live:true}};this.begin(p)}
      }else if(now>=p.plan.t-LEAD){const sh=this.choose(p,p.plan);p.hit={pl:p.plan,sh};this.begin(p)}
    }else for(const p of this.pl)p.hit=null;
    // viser jusqu'à l'impact
    const mh=this.me.hit;if(mh&&this.me.human){const I=this.input;if(Math.hypot(I.x,I.y)>.25){mh.sh.ax=clamp(I.x*1.15,-.95,.95);mh.sh.ad=clamp(-I.y,-1,1)}}
    for(const p of this.pl){this.move(p,dt);p.update(dt)}
    if(!this.auto&&(this.state==='rally'||this.state==='point'&&this.stT<.9)){const f={t:this.time,b:this.ball.clone(),p:this.pl.map(p=>{const M=new Float32Array(p.M.length*16);for(let i=0;i<p.M.length;i++)p.M[i].toArray(M,i*16);return[M,p.x,p.y,p.z,p.yaw,p.paddle.position.clone(),p.paddle.quaternion.clone()]})};this.rec.push(f);if(this.rec.length>190)this.rec.shift()}
    if(this.state==='point'&&this.stT>(this.done?3.4:2.3)){if(this.train){if(!this.train.next())this.setup()}else if(this.done){this.state='over';this.ui.over(this.score[0]>this.score[1],this.score)}else{this.setup()}}
  }
  begin(p){const {pl,sh}=p.hit,y=pl.c.y;let t=pl.side;if(t==='sm'&&y<1.5)t='fh';if(y>1.6)t='sm';else if(sh.k==='dink'||sh.k==='lob'||y<.55)t='l'+(t==='sm'?'fh':t);p.swing(t,Math.max(.08,pl.t-this.time),pl.c);this.snd('whoosh',.25)}
  // Rejoue une image enregistrée
  show(i){const f=this.rec[Math.min(this.rec.length-1,Math.floor(i))];if(!f)return;this.ball.copy(f.b);f.p.forEach((a,j)=>{const p=this.pl[j];for(let k=0;k<p.M.length;k++)p.M[k].fromArray(a[0],k*16);p.root.position.set(a[1],a[2],a[3]);p.root.rotation.y=a[4];p.paddle.position.copy(a[5]);p.paddle.quaternion.copy(a[6])})}
}
