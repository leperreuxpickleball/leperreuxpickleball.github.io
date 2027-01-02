// Collection secrète : objets qu'on ne trouve que dans les coffres, en gagnant une finale. Deux séries par tournoi, aux couleurs de la ville.
// Open : chaussettes ou accessoire. Pro : haut ou bas. Élite : raquette ou point de compétence.
// [ville, nom, motif, fond, couleur 1, couleur 2, bas, chaussettes, texte, accessoire]
// Ajouter toujours à la fin : les sauvegardes gardent le rang de chaque objet.
export const SERIES=[
  [0,'Tricolore','traits','#f7f8fb','#1f3f94','#d5202f','#14296b','#d5202f','#14296b','cap'],
  [0,'Nuit de Paris','treillis','#12182f','#d9ae55','#8b6a2b','#12182f','#d9ae55','#f3d28a','band'],
  [16,'Néon','grille','#120a2e','#b8ff2e','#25e6ff','#120a2e','#25e6ff','#b8ff2e','visor'],
  [16,'Ultraviolet','eclair','#2a0b57','#ff3fb4','#ff7a1a','#2a0b57','#ff7a1a','#ffffff','band'],
  [2,'Flamant','vagues','#ff7fb0','#ffffff','#ff4f8e','#12a6b0','#ff7fb0','#ffffff','visor'],
  [2,'Art déco','arcs','#0fb5ba','#ffe3c2','#ff8a5c','#ff8a5c','#0fb5ba','#ffffff','cap'],
  [3,'Écailles du dragon','arcs','#0e5a4c','#f0b93a','#1f9a7a','#0e5a4c','#f0b93a','#ffe08a','band'],
  [3,'Lanternes','soleil','#b3121d','#ffb52e','#7c0a14','#7c0a14','#ffb52e','#ffe7a8','cap'],
  [6,'Skyline','tours','#1b2340','#ffcf5a','#5d6fa8','#1b2340','#8fa4dd','#ffffff','cap'],
  [6,'Taxi jaune','damier','#ffc61a','#14161c','#14161c','#14161c','#ffc61a','#14161c','visor'],
  [10,'Dunes','vagues','#e9c48a','#c98a3f','#fff1d6','#8a5a2b','#e9c48a','#5d3814','cap'],
  [10,'Mosaïque','losange','#0d6c78','#e2b857','#f5ead0','#0d6c78','#e2b857','#f5ead0','band'],
  [11,'Pétales','petales','#fbe9ef','#e8799b','#f4b3c6','#3b4064','#e8799b','#3b4064','visor'],
  [11,'Grande vague','arcs','#1e3a78','#f4f7fb','#6fa0d8','#1e3a78','#f4f7fb','#ffffff','band'],
  [12,'Copacabana','vagues','#f8f8f4','#16181d','#16181d','#16181d','#1fa04f','#16181d','cap'],
  [12,'Carnaval','confetti','#0f8f4a','#ffd92e','#ff4f8e','#2450b8','#ffd92e','#ffffff','visor'],
  [13,'Gladiateur','grecque','#7d1526','#e3b95a','#e3b95a','#4d0c17','#e3b95a','#f6dfa0','band'],
  [13,'Laurier','losange','#f4efe2','#4d7a45','#c3a24a','#4d7a45','#c3a24a','#35582f','cap'],
  [14,'Tartan','tartan','#8e1a27','#16284f','#f1d9a0','#16284f','#8e1a27','#ffffff','cap'],
  [14,'Garde royale','traits','#c3182a','#15171d','#e8c15a','#15171d','#c3182a','#ffe7a8','visor'],
  [15,'Récif','bulles','#0e7fa8','#ffd36b','#7fe0d8','#0b4f78','#ff8f6b','#ffffff','visor'],
  [15,'Étoiles du Sud','etoiles','#101f4a','#ffffff','#ffd23a','#101f4a','#ffd23a','#ffffff','band'],
  [18,'Coucher de soleil','vagues','#5a2a92','#ff8a5c','#ffcf6b','#ff5f8e','#5a2a92','#ffffff','visor'],
  [18,'Néons du front de mer','grille','#1d1040','#25e6ff','#ff4fc3','#1d1040','#ff4fc3','#25e6ff','cap']].map(([sp,n,m,a,b,c,d,s,t,acc],i)=>({sp,sec:1,n,m,a,b,c,d,s,t,acc,i}));
// Dessin d'un motif sur toute la surface. Chaque motif se répète sans couture sur 1024 px ; z = taille
export function motif(x,W,H,m,b,c,z=1){
  const u=64*z,F=k=>{x.fillStyle=k},S=(k,l)=>{x.strokeStyle=k;x.lineWidth=l*z};x.save();x.lineCap='butt';
  const grille=(f,dx=u,dy=u)=>{for(let j=-1,y=-dy;y<H+dy;j++,y+=dy)for(let i=-1,q=-dx;q<W+dx;i++,q+=dx)f(q,y,i&1,j&1)};
  if(m==='traits')for(let q=0;q<W;q+=u*2){F(b);x.fillRect(q+u*.2,0,u*.5,H);F(c);x.fillRect(q+u*.86,0,u*.16,H)}
  else if(m==='treillis'){S(c,3);grille((q,y)=>{x.beginPath();x.moveTo(q,y);x.lineTo(q+u,y+u);x.moveTo(q+u,y);x.lineTo(q,y+u);x.stroke()});S(b,4);for(let y=0;y<H;y+=u*2){x.beginPath();x.moveTo(0,y);x.lineTo(W,y);x.stroke()}}
  else if(m==='grille'){for(const [l,o] of[[9,.25],[3,1]]){x.globalAlpha=o;S(b,l);x.beginPath();for(let q=0;q<=W;q+=u){x.moveTo(q,0);x.lineTo(q,H)}x.stroke();S(c,l);x.beginPath();for(let y=u/2;y<H;y+=u){x.moveTo(0,y);x.lineTo(W,y)}x.stroke()}}
  else if(m==='eclair'){for(let q=-u*2,k=0;q<W+u*2;q+=u*2,k++){F(k&1?c:b);for(let y=-u;y<H;y+=u*3.4){x.beginPath();x.moveTo(q+u*1.1,y);x.lineTo(q+u*.3,y+u*1.5);x.lineTo(q+u*.85,y+u*1.5);x.lineTo(q+u*.45,y+u*2.9);x.lineTo(q+u*1.6,y+u*1.1);x.lineTo(q+u*1.02,y+u*1.1);x.lineTo(q+u*1.5,y);x.fill()}}}
  else if(m==='vagues')for(let y=-u,k=0;y<H+u;y+=u*.75,k++){S(k&1?c:b,k&1?8:20);x.beginPath();for(let q=-8;q<=W+8;q+=8)x.lineTo(q,y+Math.sin(q/u*Math.PI/2)*u*.3);x.stroke()}
  else if(m==='arcs')for(let y=H+u,k=0;y>-u;y-=u*.5,k++)for(let q=k&1?0:-u;q<W+u*2;q+=u*2)for(const [r,g] of[[1,c],[.72,b],[.4,c]]){F(g);x.beginPath();x.arc(q,y,u*r,Math.PI,0);x.fill()}
  else if(m==='soleil')grille((q,y,i,j)=>{F(i^j?c:b);x.beginPath();for(let a=0;a<12;a++){const t=a*Math.PI/6;x.moveTo(q+u,y+u);x.lineTo(q+u+Math.cos(t)*u*.9,y+u+Math.sin(t)*u*.9);x.lineTo(q+u+Math.cos(t+.28)*u*.9,y+u+Math.sin(t+.28)*u*.9)}x.fill();x.beginPath();x.arc(q+u,y+u,u*.3,0,7);x.fill()},u*2,u*2);
  else if(m==='tours'){const h=[2.1,3.2,1.6,3.9,2.6,4.4,1.9,3.1];for(let q=0,k=0;q<W;q+=u*.8,k++){const e=h[k%8]*u;F(c);x.fillRect(q+2,H-e,u*.72,e);F(b);for(let y=H-e+u*.25;y<H-u*.1;y+=u*.34)for(let i=0;i<3;i++)if((k*7+i*5+Math.round(y))%3)x.fillRect(q+u*.12+i*u*.2,y,u*.1,u*.17)}}
  else if(m==='damier'){F(b);for(const y of[H*.62,H*.05])for(let j=0;j<3;j++)for(let q=(j&1)*u/2;q<W;q+=u)x.fillRect(q,y+j*u/2,u/2,u/2)}
  else if(m==='losange')grille((q,y,i,j)=>{F(i^j?b:c);const r=u*(i^j?.46:.24);x.beginPath();x.moveTo(q+u/2,y+u/2-r);x.lineTo(q+u/2+r,y+u/2);x.lineTo(q+u/2,y+u/2+r);x.lineTo(q+u/2-r,y+u/2);x.fill()});
  else if(m==='petales')grille((q,y,i,j)=>{const r=u*(i^j?.36:.2),X=q+u*(j?.9:.4),Y=y+u*(i?.7:.4);F(i^j?b:c);for(let a=0;a<5;a++){const t=a*1.2566-1.57;x.beginPath();x.arc(X+Math.cos(t)*r*.62,Y+Math.sin(t)*r*.62,r*.46,0,7);x.fill()}F('#ffffff');x.beginPath();x.arc(X,Y,r*.2,0,7);x.fill()},u*1,u*1);
  else if(m==='confetti'){let g=9;const r=()=>(g=g*16807%2147483647)/2147483647;for(let i=0;i<W*H/(900*z*z);i++){F([b,c,'#ffffff','#25b7ff'][i&3]);x.save();x.translate(r()*W,r()*H);x.rotate(r()*6);x.fillRect(-7*z,-3*z,14*z,6*z);x.restore()}}
  else if(m==='grecque')for(let y=u*.6;y<H;y+=u*2.4){S(b,7);for(const d of[-.2,1.2]){x.beginPath();x.moveTo(0,y+u*d);x.lineTo(W,y+u*d);x.stroke()}S(c,8);for(let q=0;q<W;q+=u){x.beginPath();x.moveTo(q,y+u);x.lineTo(q,y+u*.06);x.lineTo(q+u*.76,y+u*.06);x.lineTo(q+u*.76,y+u*.7);x.lineTo(q+u*.34,y+u*.7);x.lineTo(q+u*.34,y+u*.42);x.moveTo(q,y+u*.95);x.lineTo(q+u,y+u*.95);x.stroke()}}
  else if(m==='tartan')for(const v of[0,1])for(let q=0;q<(v?H:W);q+=u*2)for(const [o,l,k,g] of[[0,.9,b,.62],[1.1,.3,b,.62],[.4,.07,c,1],[1.6,.07,c,.9]]){x.globalAlpha=g;F(k);v?x.fillRect(0,q+o*u,W,l*u):x.fillRect(q+o*u,0,l*u,H)}
  else if(m==='bulles')grille((q,y,i,j)=>{const r=u*(i^j?.34:.17);F(i^j?c:b);x.beginPath();x.arc(q+u/2,y+u/2,r,0,7);x.fill();if(i^j){F(b);x.beginPath();x.arc(q+u/2,y+u/2,r*.45,0,7);x.fill()}});
  else if(m==='etoiles')grille((q,y,i,j)=>{const r=u*(i^j?.34:.17);F(i^j?c:b);x.beginPath();for(let a=0;a<10;a++){const t=a*Math.PI/5-Math.PI/2,g=a&1?r*.42:r;x.lineTo(q+u/2+Math.cos(t)*g,y+u/2+Math.sin(t)*g)}x.fill()});
  x.restore()}
