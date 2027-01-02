// Lien entre le jeu et le téléphone : sauvegarde durable, bouton retour d'Android, écran de démarrage.
import {App} from '@capacitor/app';
import {Preferences} from '@capacitor/preferences';
import {SplashScreen} from '@capacitor/splash-screen';
const $=i=>document.getElementById(i),mien=k=>k.startsWith('pwt-');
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
  await import('./main.js');
  const t=setInterval(()=>{if(!$('title').hidden){clearInterval(t);SplashScreen.hide().catch(()=>{})}},100);
})();
