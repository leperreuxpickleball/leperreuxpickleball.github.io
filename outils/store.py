# Fabrique la version App Store / Google Play à partir de la version officielle (off/)
import shutil,os,re,subprocess,json
S='/home/claude/off';R='/home/claude/stores';D=R+'/www';shutil.rmtree(D,ignore_errors=True);shutil.copytree(S,D,ignore=shutil.ignore_patterns('.git'))
def r(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:120]);return s.replace(a,b)
def bloc(s,a,b):
    i=s.index(a);j=s.index(b,i);return s[:i]+s[j:]
m=open(D+'/main.js').read()
# 1. aucun mode caché : geste développeur et collection retirés
i=m.index("// Mode « tout débloqué »");j=m.index("$('binst').onclick",i);assert j-i<2600;m=m[:i]+m[j:]
m=bloc(m,"  // Version développeur : toute la collection","  quest(){T1(");m=re.sub(r"\n    if\(S\.tout\)\{const sb=.*?o\.append\(sb\)\}","",m,count=1,flags=re.S)
m=r(m,"if(S.tout)S.own=toutAvoir();","delete S.tout;delete S.avant;")
m=re.sub(r"const toutAvoir=.*?\n","",m,count=1);m=r(m,",secrets:'shop'}","}")
# 2. l'application est déjà installée : ni installation, ni enregistrement hors connexion
m=re.sub(r"canInstall=\(\)=>hosted&&[^;]*;","canInstall=()=>false;",m,count=1);m=r(m,"if('serviceWorker'in navigator&&isSecureContext","if(false&&isSecureContext")
m=r(m,"function full(){","function full(){return;")
# 3. confidentialité et crédits dans les réglages
m=r(m,"  prive(){T1('Confidentialité');","  credits(){T1('Crédits');o.append(el('div','prive',CREDITS))},\n  prive(){T1('Confidentialité');")
m=r(m,"if(page==='prive')return go(arg||'compte');","if(page==='prive'||page==='credits')return go('hub');")
k="choix([[true,'Avec'],[false,'Sans']],'fx',volumes))";m=r(m,k,k+";if(!M){const l=el('div','liens');for(const [n,p] of[['Confidentialité','prive'],['Crédits','credits']]){const b=el('button','lien',n);b.onclick=()=>{$('dlg').hidden=true;snd('nav',.6);go(p)};l.append(b)}$('db').append(l)}")
m=r(m,"function reglages(){","const CREDITS=`<h3>Pickleball World Tour</h3><p>Le Perreux Pickleball Club<br>leperreuxpickleballclub@gmail.com</p>${[['Microsoft Rocketbox','Rocketbox-Licence.txt'],['three.js','three-licence.txt'],['flag-icons','Drapeaux-Licence.txt'],['Barlow','Police-Licence.txt']].map(([n,f])=>`<h3>${n}</h3><pre data-l=\"${f}\"></pre>`).join('')}`;\nfunction reglages(){")
m=r(m,"o.append(el('div','prive',CREDITS))","const d=el('div','prive',CREDITS);o.append(d);for(const p of d.querySelectorAll('pre'))fetch('d/'+p.dataset.l).then(r=>r.text()).then(t=>p.textContent=t)")
# 4. achats de pièces par l'App Store ; le prix affiché est celui d'Apple, dans la monnaie du joueur
i=m.index("if(ACHATS.montrer){");j=m.index("}},\n  shop(){",i)
m=m[:i]+"""if(self.PWT_ACHATS){const z=el('div');z.style.cssText='display:flex;flex-direction:column;gap:12px';const note=t=>z.replaceChildren(el('div','',t));o.append(lab('Acheter des pièces'),z,el('small','','Achat facultatif, payé avec votre compte Apple. Les pièces achetées n’expirent pas et restent sur cet appareil.'));note('Chargement des prix…');
      PWT_ACHATS.prix(ACHATS.packs.map(p=>p.id)).then(px=>{const L=ACHATS.packs.filter(p=>px[p.id]);if(!L.length)return note('La boutique d’Apple ne répond pas. Réessayez plus tard.');
        z.replaceChildren(...L.map(p=>{const n=langue()==='en'?p.n.toLocaleString('en-US')+' coins':p.n.toLocaleString('fr-FR')+' pièces',w=el('div','row2',`<span><b class="co">${n}</b></span>`),k=el('button','mini',px[p.id]);k.setAttribute('aria-label',n+', '+px[p.id]);
          k.onclick=async()=>{const b=[...z.querySelectorAll('button')];b.forEach(q=>q.disabled=true);const e=await PWT_ACHATS.acheter(p.id);b.forEach(q=>q.disabled=false);
            if(e==='attente')dialog('<h2>Achat en attente</h2><p>Les pièces arriveront dès que l’achat sera approuvé.</p>',[['Fermer',()=>{}]]);
            if(e==='erreur')dialog('<h2>Achat non effectué</h2><p>Rien n’a été débité par le jeu. Vérifiez votre connexion et réessayez.</p>',[['Fermer',()=>{}]])};
          w.append(k);return w}))}).catch(()=>note('La boutique d’Apple ne répond pas. Réessayez plus tard.'))"""+m[j:]
m=r(m,"function reglages(){","""// Appelé par natif.js pour chaque achat payé. Renvoie credite, deja ou inconnu
self.PWT_crediter=(id,tx,q)=>{const p=ACHATS.packs.find(p=>p.id===id);if(!p)return'inconnu';S.achats??=[];if(S.achats.includes(tx))return'deja';S.achats.push(tx);S.coins+=p.n*q;save();snd('fanfare',1);for(const e of document.querySelectorAll('#purse .co'))e.textContent=S.coins;if(screen==='setup'&&page==='pieces'){go('pieces')}return'credite'};
function reglages(){""")
assert 'S.tout' in m;m=re.sub(r"S\.tout\|\|","",m).replace("&&!S.tout","");print('reste S.tout :',re.findall(r".{30}S\.tout.{20}",m));open(D+'/main.js','w').write(m)
s=open(D+'/data.js').read();i=s.index("export const ACHATS=");j=s.index("\n",i) if "\n" in s[i:] else len(s)
s=s[:i]+"export const ACHATS={packs:[[1000,'pieces1000'],[3000,'pieces3000'],[10000,'pieces10000']].map(([n,c])=>({n,id:'com.leperreuxpickleball.worldtour.'+c}))};"+s[j:];open(D+'/data.js','w').write(s)
s=open(D+'/langue.js').read();open(D+'/langue.js','w').write(s if '|Crédits=' in s else r(s,'|Son=Sound|','|Son=Sound|Crédits=Credits|Acheter des pièces=Buy coins|Chargement des prix…=Loading prices…|La boutique d’Apple ne répond pas. Réessayez plus tard.=The App Store is not responding. Please try again later.|Achat facultatif, payé avec votre compte Apple. Les pièces achetées n’expirent pas et restent sur cet appareil.=Optional purchase, paid with your Apple Account. Purchased coins never expire and stay on this device.|Achat en attente=Purchase pending|Les pièces arriveront dès que l’achat sera approuvé.=Your coins will arrive once the purchase is approved.|Achat non effectué=Purchase not completed|Rien n’a été débité par le jeu. Vérifiez votre connexion et réessayez.=The game did not charge you. Check your connection and try again.|'))
shutil.copy(R+'/prive.store.js',D+'/prive.js')
h=open(D+'/index.html').read();h=re.sub(r'<meta name="claude:search"[^>]*>\n','',h);h=re.sub(r'<link rel="manifest"[^>]*><link rel="icon"[^>]*><link rel="apple-touch-icon"[^>]*>\n','',h)
h=r(h,'src="main.js"','src="natif.js"');h=re.sub(r'--(t|b|l|r):env\((safe-area-inset-\w+),0px\)',r'--\1:var(--\2,env(\2,0px))',h)
i=h.index('.prive h3{');h=h[:i]+".prive pre{white-space:pre-wrap;font:12px/1.4 ui-monospace,monospace;margin:0}.liens{display:flex;gap:22px;justify-content:center;margin-top:14px}html,body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}input{-webkit-user-select:text;user-select:text}\n"+h[i:]
open(D+'/index.html','w').write(h)
for f in('manifest.webmanifest','sw.js','icon-180.png','icon-192.png','icon-512.png','icon-rond-512.png'):
    if os.path.exists(D+'/'+f):os.remove(D+'/'+f)
subprocess.run(['node_modules/.bin/esbuild','natif.src.js','--bundle','--minify','--format=esm','--external:./main.js','--outfile=www/natif.js','--log-level=error'],cwd=R,check=True)
print(sum(os.path.getsize(os.path.join(a,f)) for a,_,l in os.walk(D) for f in l)//1000000,'Mo')
