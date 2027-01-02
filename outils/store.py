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
assert 'S.tout' in m;m=re.sub(r"S\.tout\|\|","",m).replace("&&!S.tout","");print('reste S.tout :',re.findall(r".{30}S\.tout.{20}",m));open(D+'/main.js','w').write(m)
s=open(D+'/data.js').read();open(D+'/data.js','w').write(r(s,"ACHATS={montrer:true","ACHATS={montrer:false"))
s=open(D+'/langue.js').read();open(D+'/langue.js','w').write(s if '|Crédits=' in s else r(s,'|Son=Sound|','|Son=Sound|Crédits=Credits|'))
shutil.copy(R+'/prive.store.js',D+'/prive.js')
h=open(D+'/index.html').read();h=re.sub(r'<meta name="claude:search"[^>]*>\n','',h);h=re.sub(r'<link rel="manifest"[^>]*><link rel="icon"[^>]*><link rel="apple-touch-icon"[^>]*>\n','',h)
h=r(h,'src="main.js"','src="natif.js"');h=re.sub(r'--(t|b|l|r):env\((safe-area-inset-\w+),0px\)',r'--\1:var(--\2,env(\2,0px))',h)
i=h.index('.prive h3{');h=h[:i]+".prive pre{white-space:pre-wrap;font:12px/1.4 ui-monospace,monospace;margin:0}.liens{display:flex;gap:22px;justify-content:center;margin-top:14px}html,body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}input{-webkit-user-select:text;user-select:text}\n"+h[i:]
open(D+'/index.html','w').write(h)
for f in('manifest.webmanifest','sw.js','icon-180.png','icon-192.png','icon-512.png','icon-rond-512.png'):
    if os.path.exists(D+'/'+f):os.remove(D+'/'+f)
subprocess.run(['node_modules/.bin/esbuild','natif.src.js','--bundle','--minify','--format=esm','--external:./main.js','--outfile=www/natif.js','--log-level=error'],cwd=R,check=True)
print(sum(os.path.getsize(os.path.join(a,f)) for a,_,l in os.walk(D) for f in l)//1000000,'Mo')
