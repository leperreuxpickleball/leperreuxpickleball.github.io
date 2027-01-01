// Tout ce qui se règle sans toucher au moteur : raquettes, tenues, villes, packs, sponsors.
// Raquettes. Pour utiliser une photo : mettre le fichier dans d/ et indiquer img:'d/ma-raquette.jpg' (face seule, format 8 x 11).
// Raquette d'une marque partenaire : ajouter marque:{n:'Nom',url:'https://…'} (le jeu affiche « Partenariat » et le lien)
// mm = épaisseur, wide = tête large, pow/ctl/rea = vitesse, contrôle, tolérance (0 à 1)
// forme:'hybride' = silhouette en goutte (image 400 x 580 de la face) ; bord et grip = couleurs ; st = style affiché
// Marques de raquettes : une ligne par marque ; chaque raquette indique la sienne avec m
export const MARQUES=[{id:'weili',n:'WEILI'}];
export const PADS=[
  {m:'weili',n:'Ninja Neo',mm:16,forme:'hybride',bord:'#14161b',grip:'#eceef1',st:'Polyvalente',pow:.6,ctl:.65,rea:.75,img:'d/weili_neo.jpg',d:'Polyvalente, idéale pour débuter.'},
  {m:'weili',n:'Ninja Ace',mm:16,forme:'hybride',bord:'#14161b',grip:'#eceef1',st:'Force',pow:1,ctl:.7,rea:.7,img:'d/weili_ace.jpg',d:'La force. Offerte au vainqueur de Paris.',win:0},
  {m:'weili',n:'Ninja Air',mm:16,forme:'hybride',bord:'#14161b',grip:'#eceef1',st:'Contrôle',pow:.7,ctl:1,rea:.8,img:'d/weili_air.jpg',d:'Le contrôle. Offerte au vainqueur de Miami.',win:2}];

// a = couleur principale, b = seconde couleur, c = filet, d = bas, s = chaussettes et poignets
export const KITS=[
  {n:'Claire',a:'#f4f7fb',b:'#2f7fd0',c:'#123a86',d:'#ffffff',s:'#ffffff',t:'#123a86'},
  {n:'Foncée',a:'#14213f',b:'#2f4f8f',c:'#4aa3e6',d:'#14213f',s:'#14213f'},
  {n:'Maillot Miami',a:'#ff4fa0',b:'#4de0f2',c:'#ffffff',d:'#3a145c',s:'#4de0f2',win:2}];
export const TOPS=[['tee','T-shirt'],['tank','Débardeur'],['polo','Polo']];
export const BOTS={f:[['skirt','uni','Jupe unie'],['skirt','bicolore','Jupe dégradée'],['short','bande','Short à bande']],m:[['short','uni','Short uni'],['short','bicolore','Short dégradé'],['short','bande','Short à bande']]};
export const ACCS=[{id:'',n:'Tête nue'},{id:'band',n:'Bandeau',price:150},{id:'visor',n:'Visière',price:200},{id:'cap',n:'Casquette',price:250}];
export const LENS={n:'Lunettes',price:300};

// Joueurs : id du personnage, sexe, prénom, nom, phrase, couleur, [haut, bas]
const P=(id,sex,first,name,d,c,top,bot,price)=>({id,sex,first,name,d,c,top,bot,price});
export const CAST=[P(0,'f','Camille','Duval','Pose la balle où elle veut.','#2a63d8','tank','skirt'),P(3,'f','Amina','El Fassi','Un coup droit qui claque.','#1f8a5b','tank','skirt'),P(8,'m','Hugo','Marchand','Un amorti sur mesure, au centimètre.','#1b2a4a','polo','short'),P(14,'m','Marcus','Hill','Remplit le court à lui seul.','#2d3b4e','tank','short'),
  P(2,'f','Linh','Tran','Tout revient. Absolument tout.','#c8202c','tee','short',600),P(4,'f','Lucía','Romero','Ses effets tournent la tête.','#6f5ae0','tank','skirt',600),P(6,'f','Naomi','Brooks','Plus le score est serré, mieux elle joue.','#2aa4bf','tank','short',800),P(5,'f','Ruby','Mackenzie','La plus grosse frappe du circuit féminin.','#2f9e44','tee','skirt',800),P(1,'f','Savannah','Reed','Accélère sur tout ce qui dépasse le filet.','#e8609a','tank','skirt',1000),P(7,'f','Ingrid','Solberg','Le meilleur service du tableau.','#33415e','tank','skirt',1200),
  P(11,'m','Youssef','Amrani','Solide partout, faible nulle part.','#d06a14','tank','short',600),P(13,'m','Jack','Turner','Les mains les plus rapides au filet.','#1f8f4a','polo','short',600),P(10,'m','Minh','Pham','Déplacements éclair.','#d9b21f','tee','short',800),P(12,'m','Mateo','Vargas','Lift énorme, zéro peur.','#c8264a','tee','short',800),P(9,'m','Tyler','Banks',"Tape d'abord, réfléchit ensuite.",'#ff6f3a','tank','short',1000),P(15,'m','Kenta','Mori','Ne rate presque rien.','#33415e','tee','short',1200)];

// Nom vendu à une marque : changer t et ajouter marque:{n:'Nom',url:'https://…'} (affiche « Tournoi présenté par » et le nom sur les panneaux)
// Étapes du circuit. id = numéro des panneaux ; need = id du tournoi à gagner avant ; lvl = difficulté de départ
export const CITIES=[
  {id:0,n:'Paris',t:'Open de Paris',d:'Au pied de la grande tour, public connaisseur.',lvl:.18,out:'#9c3b33',court:'#2c56a8',kit:'#20407f',seat:'#2b6fd0',led:'#16244e'},
  {id:2,n:'Miami',t:'Miami Sunset Slam',d:'Néons, océan et coucher de soleil rose.',need:0,lvl:.36,out:'#5a1f78',court:'#e0558e',kit:'#b0307a',seat:'#e0558e',led:'#3a1450'}];
// Trois catégories par tournoi
export const CATS=[{n:'Open',add:0,mul:1},{n:'Pro',add:.18,mul:1.8},{n:'Élite',add:.34,mul:3}];

// Sponsors : affichés après les matchs et, si led:true, sur les panneaux autour du court. Images hébergées avec le jeu, sans traceur.
// Exemple : {n:'Nom',t:'Phrase courte',url:'https://…',img:'d/sponsor1.jpg',led:true}
export const SPONSORS=[];
export const CONTACT='leperreuxpickleballclub@gmail.com';

// Défis : statistique suivie, paliers, récompense du premier palier
export const QUESTS=[['win','Matchs gagnés',[3,15,50],100],['smash','Points gagnés au smash',[10,50,200],80],['dink','Points gagnés sur un amorti',[10,50,200],80],['rally','Échanges de 15 frappes ou plus',[5,25,100],80],['star','Coups signature réussis',[5,25,100],80],['cup','Tournois gagnés',[1,4,12],200]];
