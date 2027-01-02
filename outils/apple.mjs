// Vérifie la clé App Store Connect et retrouve le Team ID à partir de l'identifiant de l'app. N'affiche jamais la clé.
import{createSign}from'crypto';import{appendFileSync,writeFileSync}from'fs';
const{KEY_ID,ISSUER,P8,RUNNER_TEMP,GITHUB_ENV}=process.env,ID='com.leperreuxpickleball.worldtour';
const m=Object.entries({APPLE_KEY_ID:KEY_ID,APPLE_ISSUER_ID:ISSUER,APPLE_CLE_P8:P8}).filter(([,v])=>!v?.trim()).map(([k])=>k);
if(m.length){console.log('MANQUE '+m.join(', '));process.exit(1)}
const c=P8.replace(/-----[A-Z ]+-----/g,'').replace(/\s/g,''),pem='-----BEGIN PRIVATE KEY-----\n'+(c.match(/.{1,64}/g)||[]).join('\n')+'\n-----END PRIVATE KEY-----\n';
const b=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),n=Math.floor(Date.now()/1e3);let jwt;
try{const d=b({alg:'ES256',kid:KEY_ID.trim(),typ:'JWT'})+'.'+b({iss:ISSUER.trim(),iat:n,exp:n+600,aud:'appstoreconnect-v1'});jwt=d+'.'+createSign('SHA256').update(d).sign({key:pem,dsaEncoding:'ieee-p1363'}).toString('base64url')}catch{console.log('CLE_ILLISIBLE : APPLE_CLE_P8 est incomplet ou mal collé');process.exit(1)}
const api=async p=>{const r=await fetch('https://api.appstoreconnect.apple.com/v1/'+p,{headers:{Authorization:'Bearer '+jwt}}),j=await r.json().catch(()=>({}));if(!r.ok){console.log('REFUS_APPLE',r.status,(j.errors||[]).map(e=>e.code+' '+e.detail).join(' | '));process.exit(1)}return j.data};
const i=(await api('bundleIds?limit=200')).find(x=>x.attributes.identifier===ID),a=(await api('apps?limit=200')).find(x=>x.attributes.bundleId===ID);
console.log('CLE_OK identifiant',!!i,'fiche',a?.attributes.name);if(!i||!a)process.exit(1);
console.log('::add-mask::'+i.attributes.seedId);writeFileSync(RUNNER_TEMP+'/k.p8',pem,{mode:0o600});
appendFileSync(GITHUB_ENV,`TEAM=${i.attributes.seedId}\n`);
