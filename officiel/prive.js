// Page de confidentialité : une seule source, affichée dans le jeu et sur confidentialite.html
// Les passages entre [crochets] restent à compléter par le club avant l'ouverture des inscriptions.
export const MAJ='1er janvier 2027';
export const PRIVE=[
['En bref',['Le club garde seulement ce qu’il faut pour votre compte : un e-mail, un pseudo et votre progression.','Votre e-mail n’est jamais vendu ni transmis aux marques.','Vous pouvez tout supprimer à tout moment, dans « Mon compte ».']],
['Qui est responsable ?','Le Perreux Pickleball Club, association, [adresse du siège], [numéro RNA ou SIREN]. Pour toute question ou demande : leperreuxpickleballclub@gmail.com'],
['Ce que nous gardons',['Votre e-mail, ou celui d’un parent si vous avez moins de 15 ans.','Votre pseudo, visible par les autres joueurs quand le jeu en ligne existera.','Votre tranche d’âge : 15 ans et plus, ou moins de 15 ans. Jamais votre date de naissance.','Votre progression : trophées, pièces, raquettes, tenues et physique de vos joueurs.','Vos choix pour les e-mails, avec la date.']],
['Pourquoi ?',['Créer et protéger votre compte, et retrouver votre progression. Base : le service que vous demandez en vous inscrivant.','Vous envoyer les nouvelles du jeu et du club. Base : votre accord, que vous pouvez retirer.','Vous envoyer des offres de marques partenaires. C’est le club qui écrit, pas la marque. Base : votre accord, séparé du précédent.']],
['Moins de 15 ans','L’inscription passe par l’e-mail d’un parent, qui reçoit le code et donne son accord. Nous n’envoyons ni nouvelles ni offres à ces comptes. Un parent peut demander à voir ou à supprimer les données à tout moment.'],
['Qui y a accès ?','Les responsables du club chargés du jeu, et l’hébergeur qui conserve les données pour notre compte : [nom de l’hébergeur, pays où sont gardées les données].'],
['Combien de temps ?',['Compte : tant que vous l’utilisez, puis effacé après 3 ans sans connexion.','E-mails d’information : jusqu’à votre désinscription, et 3 ans au plus après votre dernière activité.','Inscription non confirmée par le code : effacée sous 7 jours.']],
['Sur votre téléphone','Le jeu enregistre votre progression et vos réglages sur l’appareil, pour fonctionner hors ligne. Il n’utilise aucun traceur publicitaire ni outil de mesure d’audience.'],
['Vos droits','Vous pouvez consulter, corriger, récupérer ou effacer vos données, limiter leur usage, vous y opposer et retirer votre accord. Écrivez à leperreuxpickleballclub@gmail.com : nous répondons sous un mois. Si la réponse ne vous convient pas, vous pouvez saisir la CNIL sur cnil.fr.']];
const esc=s=>s.replace(/</g,'&lt;').replace(/\[[^\]]+\]/g,'<mark>$&</mark>');
export const priveHTML=()=>PRIVE.map(([t,c])=>`<h3>${t}</h3>${Array.isArray(c)?`<ul>${c.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:`<p>${esc(c)}</p>`}`).join('')+`<p>Dernière mise à jour : ${MAJ}.</p>`;
