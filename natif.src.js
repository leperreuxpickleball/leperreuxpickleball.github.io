// Lien entre le jeu et le téléphone : sauvegarde durable, bouton retour d'Android, écran de démarrage.
import {App} from '@capacitor/app';
import {Preferences} from '@capacitor/preferences';
import {SplashScreen} from '@capacitor/splash-screen';
import {Capacitor} from '@capacitor/core';
import {NativePurchases} from '@capgo/native-purchases';
const $=i=>document.getElementById(i),mien=k=>k.startsWith('pwt-');
// Achats de pièces (App Store seulement pour l'instant). Ordre voulu : créditer, enregistrer, puis seulement clore l'achat chez Apple.
// Si l'application se ferme entre-temps, l'achat non clos est retrouvé au lancement suivant. Chaque achat est crédité une seule fois.
let occupe=Promise.resolve();
const traiter=t=>occupe=occupe.then(async()=>{
  const id=String(t?.transactionId||'');if(!id||!self.PWT_crediter)return false;
  const r=t.revocationDate?'annule':self.PWT_crediter(t.productIdentifier,id,t.quantity||1);if(r==='inconnu')return false;
  const v=localStorage.getItem('pwt-3');if(v!==null)await Preferences.set({key:'pwt-3',value:v});
  await NativePurchases.finishTransaction({transactionId:id}).catch(()=>{});return r==='credite'}).catch(e=>{console.warn(e);return false});
const reprendre=async()=>{const {transactions}=await NativePurchases.getUnfinishedTransactions();for(const t of transactions||[])await traiter(t)};
if(Capacitor.getPlatform()==='ios')self.PWT_ACHATS={
  async prix(ids){const {products}=await NativePurchases.getProducts({productIdentifiers:ids,productType:'inapp'});return Object.fromEntries((products||[]).map(p=>[p.identifier,p.priceString]))},
  async acheter(id){let t;try{t=await NativePurchases.purchaseProduct({productIdentifier:id,quantity:1,isConsumable:true,autoAcknowledgePurchases:false})}catch(e){const m=String(e?.message||e);return /cancel/i.test(m)?'annule':/pending/i.test(m)?'attente':'erreur'}
    await traiter(t);return 'ok'}};
(async()=>{
  // Le stockage de la page peut être vidé par le système : une copie est gardée dans les réglages de l'application
  try{const {keys}=await Preferences.keys();for(const k of keys.filter(mien))if(localStorage.getItem(k)===null){const {value}=await Preferences.get({key:k});if(value!==null)localStorage.setItem(k,value)}}catch(e){console.warn(e)}
  const set=Storage.prototype.setItem,rem=Storage.prototype.removeItem;
  Storage.prototype.setItem=function(k,v){set.call(this,k,v);if(this===localStorage&&mien(k))Preferences.set({key:k,value:String(v)}).catch(()=>{})};
  Storage.prototype.removeItem=function(k){rem.call(this,k);if(this===localStorage&&mien(k))Preferences.remove({key:k}).catch(()=>{})};
  App.addListener('backButton',()=>{const vu=i=>!$(i).hidden;
    if(vu('cof'))return;
    if(vu('dlg')){const b=[...$('db').querySelectorAll('.go')];b.find(x=>/Annuler|Fermer|Reprendre|Cancel|Close|Resume/i.test(x.textContent))?.click();return}
    if(vu('hud'))return $('bp').click();
    if(vu('setup'))return $('sback').click();
    App.exitApp()});
  setTimeout(()=>SplashScreen.hide().catch(()=>{}),6000);
  if(self.PWT_ACHATS){await NativePurchases.configure({autoFinishTransactions:false}).catch(()=>{});NativePurchases.addListener('transactionUpdated',traiter)}
  await import('./main.js');
  if(self.PWT_ACHATS){reprendre().catch(()=>{});App.addListener('resume',()=>reprendre().catch(()=>{}))}
  const t=setInterval(()=>{if(!$('title').hidden){clearInterval(t);SplashScreen.hide().catch(()=>{})}},100);
})();
