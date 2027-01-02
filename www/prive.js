// Confidentialité de l'application des stores : aucune donnée collectée. Même texte que la page web.
import {langue} from './langue.js';
export const MAJ=['2 janvier 2027','January 2, 2027'];
export const PRIVE=[[
['En bref','Le jeu ne collecte aucune donnée personnelle. Il n’y a ni compte, ni publicité ciblée, ni traceur, ni mesure d’audience.'],
['Qui est responsable ?','Le Perreux Pickleball Club, association, Le Perreux-sur-Marne, France. Contact : leperreuxpickleballclub@gmail.com'],
['Sur votre téléphone','Votre progression, vos joueurs, leurs prénoms et vos réglages sont enregistrés uniquement dans l’application. Ils ne nous sont jamais envoyés. Si la sauvegarde de votre téléphone est activée, Apple ou Google peut en garder une copie pour vous.'],
['Achats','L’achat de pièces est facultatif. Apple s’occupe du paiement : nous ne voyons ni votre nom, ni votre carte. Le numéro de l’achat est gardé sur votre téléphone pour créditer vos pièces une seule fois. Pour un remboursement, adressez-vous à Apple sur reportaproblem.apple.com.'],
['Internet','Le jeu fonctionne sans connexion. Internet sert seulement à acheter des pièces, auprès d’Apple.'],
['Enfants','Comme aucune donnée n’est collectée, aucune donnée d’enfant ne l’est.'],
['Tout effacer','Supprimez l’application : toutes les données du jeu disparaissent avec elle.'],
['Si cela change','Si une future version propose un compte, cette page sera mise à jour avant, et votre accord vous sera demandé si nécessaire.'],
['Vos droits','Pour toute question, écrivez à leperreuxpickleballclub@gmail.com. Vous pouvez aussi saisir la CNIL sur cnil.fr.']],[
['In short','The game collects no personal data. There is no account, no targeted advertising, no tracker and no analytics.'],
['Who is responsible?','Le Perreux Pickleball Club, a non-profit association in Le Perreux-sur-Marne, France. Contact: leperreuxpickleballclub@gmail.com'],
['On your phone','Your progress, your players, their first names and your settings are stored only inside the app. They are never sent to us. If your phone backup is turned on, Apple or Google may keep a copy for you.'],
['Purchases','Buying coins is optional. Apple handles the payment: we see neither your name nor your card. The purchase number is kept on your phone so your coins are credited only once. For a refund, contact Apple at reportaproblem.apple.com.'],
['Internet','The game works offline. Internet is only used to buy coins, through Apple.'],
['Children','Because no data is collected, no children’s data is collected.'],
['Delete everything','Delete the app: all game data goes with it.'],
['If this changes','If a future version offers accounts, this page will be updated first, and we will ask for your consent where needed.'],
['Your rights','For any question, write to leperreuxpickleballclub@gmail.com. You can also contact the French data protection authority at cnil.fr.']]];
export const priveHTML=(en=langue()==='en')=>PRIVE[+en].map(([t,c])=>`<h3>${t}</h3><p>${c}</p>`).join('')+`<p>${en?'Last updated:':'Dernière mise à jour :'} ${MAJ[+en]}</p>`;
