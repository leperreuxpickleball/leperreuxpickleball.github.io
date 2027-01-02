import {SERIES} from './secrets.js';
// Tout ce qui se règle sans toucher au moteur : raquettes, tenues, villes, packs, sponsors.
// Raquettes. Pour utiliser une photo : mettre le fichier dans d/ et indiquer img:'d/ma-raquette.jpg' (face seule, format 8 x 11).
// Raquette d'une marque partenaire : ajouter marque:{n:'Nom',url:'https://…'} (le jeu affiche « Partenariat » et le lien)
// mm = épaisseur, wide = tête large, pow/ctl/rea = vitesse, contrôle, tolérance (0 à 1)
// forme:'hybride' = silhouette en goutte (image 400 x 580 de la face) ; bord et grip = couleurs ; st = style affiché
// Marques de raquettes : une ligne par marque ; chaque raquette indique la sienne avec m
export const MARQUES=[{id:'weili',n:'WEILI'},{id:'gen',n:'GÉNÉRIQUE'},{id:'pwt',n:'PWT',sec:1}];
export const PADS=[
  {m:'weili',n:'Ninja Neo',mm:16,forme:'hybride',bord:'#14161b',grip:'#eceef1',st:'Polyvalente',pow:.6,ctl:.65,rea:.75,img:'d/weili_neo.jpg',d:'Polyvalente, idéale pour débuter.'},
  {m:'weili',n:'Ninja Ace',mm:16,forme:'hybride',bord:'#14161b',grip:'#eceef1',st:'Force',pow:1,ctl:.7,rea:.7,img:'d/weili_ace.jpg',d:'Pour frapper fort et finir les points. Offerte au vainqueur de Paris.',win:0,prix:1000},
  {m:'weili',n:'Ninja Air',mm:16,forme:'hybride',bord:'#14161b',grip:'#eceef1',st:'Contrôle',pow:.7,ctl:1,rea:.8,img:'d/weili_air.jpg',d:'Pour placer la balle au centimètre. Offerte au vainqueur de Miami.',win:2,prix:1000},
  // Raquettes sans marque, offertes (libre:true) : face noire, contour c
  {m:'gen',n:'A',mm:16,motif:'gen',c:'#f4f5f7',libre:true,st:'16 mm',pow:.6,ctl:.7,rea:.7,d:'16 mm, contour blanc. Équilibrée, sans surprise.'},
  {m:'gen',n:'B',mm:14,motif:'gen',c:'#050607',libre:true,st:'14 mm',pow:.8,ctl:.55,rea:.6,d:'14 mm, contour noir. Plus fine : plus de vitesse, moins de tolérance.'},
  {m:'gen',n:'C',mm:16,wide:true,motif:'gen',c:'#f47a1c',libre:true,st:'16 mm large',pow:.5,ctl:.6,rea:.9,d:'16 mm large, contour orange. Une plus grande surface pour tout attraper.'}];

// a = couleur principale, b = seconde couleur, c = filet, d = bas, s = chaussettes et poignets
export const KITS=[
  {n:'Claire',a:'#f4f7fb',b:'#2f7fd0',c:'#123a86',d:'#ffffff',s:'#ffffff',t:'#123a86'},
  {n:'Foncée',a:'#14213f',b:'#2f4f8f',c:'#4aa3e6',d:'#14213f',s:'#14213f'},
  {n:'Maillot Miami',a:'#ff4fa0',b:'#4de0f2',c:'#ffffff',d:'#3a145c',s:'#4de0f2',win:2},
  {n:'Maillot Da Nang',a:'#c3121f',b:'#ffc42e',c:'#ffffff',d:'#1b2b2e',s:'#ffc42e',win:3},
  {n:'Maillot New York',a:'#12151d',b:'#4f9bff',c:'#ffffff',d:'#4f9bff',s:'#ffffff',win:6},
  {n:'Maillot Dubaï',a:'#f4ead4',b:'#c79a3c',c:'#14646b',d:'#f4ead4',s:'#c79a3c',win:10,t:'#14646b'},
  {n:'Maillot Tokyo',a:'#ffffff',b:'#e58aa5',c:'#c8102e',d:'#39415f',s:'#e58aa5',win:11,t:'#c8102e'},
  {n:'Maillot Rio',a:'#ffd92e',b:'#1f9a50',c:'#2450b8',d:'#2450b8',s:'#ffd92e',win:12,t:'#2450b8'},
  {n:'Maillot Rome',a:'#8f1f2e',b:'#f0cf7a',c:'#ffffff',d:'#f6efe0',s:'#f0cf7a',win:13},
  {n:'Maillot Londres',a:'#16264a',b:'#c8202f',c:'#ffffff',d:'#ffffff',s:'#c8202f',win:14},
  {n:'Maillot Melbourne',a:'#1b4f92',b:'#ffd23a',c:'#ffffff',d:'#1b4f92',s:'#ffd23a',win:15},
  {n:'Maillot Glow',a:'#17123a',b:'#b8ff2e',c:'#ff3fb4',d:'#17123a',s:'#b8ff2e',win:16,t:'#b8ff2e'}];
// Chaussures. a = dessus, b = touches de couleur, c = lignes et semelle. Chaussure d'une marque partenaire : img:'d/ma-chaussure.jpg' (texture 256 x 256, même plan que d/sh0.jpg)
// prix = pièces pour la débloquer ; sans prix, elle est offerte. Partenaire : ajouter marque:{n:'Nom',url:'https://…'}
// La première est assortie à la tenue portée.
export const SHOES=[{n:'Assorties',d:'Blanches, avec la couleur de votre tenue.',a:'#ffffff',c:'#0c0e12'},{n:'Blanches',d:'Blanc intégral, lignes gris clair.',a:'#ffffff',b:'#dfe4ea',c:'#a9b1bb'},{n:'Noires',d:'Noir mat, touches blanches.',a:'#23262d',b:'#f2f4f7',c:'#08090b'},
  {n:'Marine',d:'Bleu marine, touches jaune vif.',a:'#1d3c7d',b:'#e4f02f',c:'#0a1533',prix:300},{n:'Corail',d:'Corail, touches marine.',a:'#ff6a50',b:'#14285c',c:'#7a1f1a',prix:300},{n:'Turquoise',d:'Turquoise, touches roses.',a:'#25c3bd',b:'#ff4fa0',c:'#0b4a52',prix:300}];
export const TOPS=[['tee','T-shirt'],['tank','Débardeur'],['polo','Polo']];
export const BOTS={f:[['skirt','uni','Jupe unie'],['skirt','bicolore','Jupe dégradée'],['short','bande','Short à bande']],m:[['short','uni','Short uni'],['short','bicolore','Short dégradé'],['short','bande','Short à bande']]};
export const ACCS=[{id:'',n:'Tête nue'},{id:'band',n:'Bandeau',price:100},{id:'visor',n:'Visière',price:100},{id:'cap',n:'Casquette',price:100}];
// Lunettes : [nom, verre, monture, opacité]. Ajouter à la fin : les sauvegardes retiennent le rang
export const LENS=[['Fumées','#10131a','#14171e'],['Bleu miroir','#1f6fe0','#f2f4f8'],['Rouge miroir','#d8202c','#14171e'],['Orange miroir','#ff7a1a','#f2f4f8'],['Jaune','#f2c81e','#14171e'],['Vert miroir','#1fae5a','#14171e'],['Rose miroir','#f0509a','#f2f4f8'],['Violet miroir','#7a3ff0','#14171e'],['Transparentes','#dfeaf6','#14171e',.3]].map(([n,c,m,o])=>({n,c,m,o,price:100}));

// Joueurs : id du personnage, sexe, prénom, nom, phrase, couleur, [haut, bas]
// Nationalité des champions : code du pays, comme dans pays.js
const NAT={0:'fr',3:'ma',8:'fr',14:'us',2:'vn',4:'es',6:'us',5:'au',1:'us',7:'no',11:'ma',13:'gb',10:'vn',12:'mx',9:'ca',15:'jp'};
// Tous les personnages à débloquer sont au même prix ; sans prix dans la liste, le personnage est offert
const PRIX_JOUEUR=1000;
const P=(id,sex,first,name,d,c,top,bot,price)=>({id,sex,first,name,d,c,top,bot,price:price&&PRIX_JOUEUR,pays:NAT[id]});
export const CAST=[P(0,'f','Camille','Duval','Pose la balle où elle veut.','#2a63d8','tank','skirt'),P(3,'f','Amina','El Fassi','Un coup droit qui claque.','#1f8a5b','tank','skirt'),P(8,'m','Hugo','Marchand','Un amorti sur mesure, au centimètre.','#1b2a4a','polo','short'),P(14,'m','Marcus','Hill','Remplit le court à lui seul.','#2d3b4e','tank','short'),
  P(2,'f','Linh','Tran','Tout revient. Absolument tout.','#c8202c','tee','short',750),P(4,'f','Lucía','Romero','Ses effets tournent la tête.','#6f5ae0','tank','skirt',750),P(6,'f','Naomi','Brooks','Plus le score est serré, mieux elle joue.','#2aa4bf','tank','short',1000),P(5,'f','Ruby','Mackenzie','La plus grosse frappe du circuit féminin.','#2f9e44','tee','skirt',1000),P(1,'f','Savannah','Reed','Accélère sur tout ce qui dépasse le filet.','#e8609a','tank','skirt',1250),P(7,'f','Ingrid','Solberg','Le meilleur service du tableau.','#33415e','tank','skirt',1500),
  P(11,'m','Youssef','Amrani','Solide partout, faible nulle part.','#d06a14','tank','short',750),P(13,'m','Jack','Turner','Les mains les plus rapides au filet.','#1f8f4a','polo','short',750),P(10,'m','Minh','Pham','Déplacements éclair.','#d9b21f','tee','short',1000),P(12,'m','Mateo','Vargas','Lift énorme, zéro peur.','#c8264a','tee','short',1000),P(9,'m','Tyler','Banks',"Tape d'abord, réfléchit ensuite.",'#ff6f3a','tank','short',1250),P(15,'m','Kenta','Mori','Ne rate presque rien.','#33415e','tee','short',1500)];

// Nom vendu à une marque : changer t et ajouter marque:{n:'Nom',url:'https://…'} (affiche « Tournoi présenté par » et le nom sur les panneaux)
// Étapes du circuit. id = numéro des panneaux ; p = drapeau (d/drap_xx.png) ; pays = nom du pays ; libre:1 = ouvert d'office, les autres se débloquent avec PRIX.ville pièces ; lvl = difficulté de départ
export const CITIES=[
  {id:0,n:'Paris',p:'fr',pays:'France',t:'Open de Paris',d:'Au pied de la grande tour, public connaisseur.',lvl:.18,libre:1,out:'#9c3b33',court:'#2c56a8',kit:'#20407f',seat:'#2b6fd0',led:'#16244e'},
  // Tournoi spécial, sans ville : glow = le stade de nuit en lumière noire (glow.js)
  {id:16,n:'GLOW',t:'Tournoi GLOW',d:'La nuit, en lumière noire : lignes, balle et tenues fluo.',lvl:.3,glow:1,out:'#0d0728',court:'#140a38',kit:'#1c0e4c',seat:'#3a22a0',led:'#0b0524'},
  {id:18,n:'Beach City',t:'Beach City Open',d:'Soleil rétro, palmiers et néons au bord de l’océan.',lvl:.33,out:'#4a2a86',court:'#12a5ad',kit:'#ff6f61',seat:'#ff8fb8',led:'#1d1040'},
  {id:2,n:'Miami',p:'us',pays:'États-Unis',t:'Miami Sunset Slam',d:'Néons, océan et coucher de soleil rose.',lvl:.36,out:'#5a1f78',court:'#e0558e',kit:'#b0307a',seat:'#e0558e',led:'#3a1450'},
  {id:3,n:'Da Nang',p:'vn',pays:'Vietnam',t:'Da Nang Dragon Cup',d:'Entre la plage et le pont du dragon.',lvl:0.40,out:'#1f8f88',court:'#b5382f',kit:'#8a221f',seat:'#2aa79f',led:'#14343a'},
  {id:6,n:'New York',p:'us',pays:'États-Unis',t:'New York Skyline Major',d:'Le soir, sous les projecteurs, au pied des tours.',lvl:0.45,out:'#2b3140',court:'#2f62b5',kit:'#1e3f7c',seat:'#3b6fd0',led:'#1c202a',night:1},
  {id:10,n:'Dubaï',p:'ae',pays:'Émirats arabes unis',t:'Dubaï Golden Cup',d:'Au pied de la tour géante, entre désert et gratte-ciel.',lvl:0.49,out:'#b98a4e',court:'#1f8a8f',kit:'#14646b',seat:'#d0a04f',led:'#4a3414'},
  {id:11,n:'Tokyo',p:'jp',pays:'Japon',t:'Tokyo Sakura Open',d:'Sous les cerisiers, face au mont enneigé.',lvl:0.54,out:'#39415f',court:'#d8607f',kit:'#a93a5c',seat:'#e58aa5',led:'#2a2f4a'},
  {id:12,n:'Rio',p:'br',pays:'Brésil',t:'Rio Beach Masters',d:'La plage, les pains de sucre et la samba.',lvl:0.58,out:'#1f8a4c',court:'#2469c8',kit:'#e0a81c',seat:'#f2c230',led:'#0f4a2a'},
  {id:13,n:'Rome',p:'it',pays:'Italie',t:'Roma Arena Cup',d:'Un tournoi de gladiateurs, à l’ombre des arcades.',lvl:0.63,out:'#a8563a',court:'#3f7f58',kit:'#2c5f42',seat:'#c9734f',led:'#4a2018'},
  {id:14,n:'Londres',p:'gb',pays:'Royaume-Uni',t:'London Grand Open',d:'La tour de l’horloge, la grande roue et un public royal.',lvl:0.68,out:'#24406b',court:'#3c8a55',kit:'#b3202f',seat:'#b3202f',led:'#16264a'},
  {id:15,n:'Melbourne',p:'au',pays:'Australie',t:'Melbourne World Finals',d:'La grande finale du circuit, au bord de la plage.',lvl:0.72,out:'#2a6fb5',court:'#1b4f92',kit:'#123a72',seat:'#3f9ae0',led:'#0f2c55'}];
// Lieu de l'entraînement : n'apparaît pas dans le circuit (décor dans salle.js)
export const CENTRE={id:17,n:'',t:"Centre d'entraînement",lvl:0,salle:1,out:'#24432f',court:'#2b3a68',kit:'#36488a',seat:'#2b3a68',led:'#17130f'};
// Trois catégories par tournoi. coffre = pièces possibles dans le coffre de la finale, lot = contenu affiché
export const CATS=[{n:'Open',prix:20,chance:'Coffre : accessoire, chaussettes ou 50 pièces, 1 chance sur 3 chacun.',add:0,mul:1,coffre:50,lot:'Accessoire, chaussettes ou 50 pièces'},{n:'Pro',prix:25,chance:'Coffre : haut ou bas 1 chance sur 2, 100 pièces 1 chance sur 2.',add:.18,mul:1.8,coffre:100,lot:'Haut, bas ou 100 pièces'},{n:'Élite',prix:30,chance:'Coffre : tenue complète, raquette ou 200 pièces, 1 chance sur 3 chacun.',add:.34,mul:3,coffre:200,lot:'Tenue complète, raquette ou 200 pièces'}];

// Case à côté du score, pendant les matchs. Mettre le logo dans d/ et indiquer img:'d/logo.png' (fond blanc ou transparent, idéal 3 x 2).
// Pour un logo propre à une ville : ajouter logo:'d/…' dans marque, sur sa ligne dans CITIES. Case masquée si img et vide sont vides.
export const LOGO_SCORE={n:'Pickleball World Tour',img:'d/crest.webp',vide:''};

// Ralentis (gros smashs, coups signature, longs échanges) : tous les panneaux passent à cette marque, filmée de près.
// img = logo sur fond clair ou transparent ; n = nom écrit à côté ; fond et texte = couleurs du panneau. Pour une ville : ajouter pub:{n,img,fond,texte} sur sa ligne dans CITIES.
export const PUB_RALENTI={n:'',img:'',fond:'#ffffff',texte:'#0b2350',vide:''};
// Sans contrat (n et img vides), les ralentis gardent les panneaux normaux du tournoi et n'affichent aucun partenaire.

// Sponsors : affichés après les matchs et, si led:true, sur les panneaux autour du court. Images hébergées avec le jeu, sans traceur.
// Exemple : {n:'Nom',t:'Phrase courte',url:'https://…',img:'d/sponsor1.jpg',led:true}
export const SPONSORS=[];
export const CONTACT='leperreuxpickleballclub@gmail.com';

// Pièces. Tout se gagne en jouant ; les pièces permettent d'aller plus vite.
export const PRIX={haut:200,bas:200,chau:100,ville:1500};
// Cadeau de chaque jour, du 1er au 7e jour d'affilée, puis on recommence
export const CADEAU=50;
// Défis du jour : trois par jour, sur des thèmes différents de ceux de la veille. [statistique, [[nombre, texte, pièces],…]]
export const OBJECTIFS=[['win',[[1,'Gagner un match',50],[2,'Gagner 2 matchs',100],[3,'Gagner 3 matchs',150]]],['smash',[[2,'Gagner 2 points au smash',50],[4,'Gagner 4 points au smash',100],[6,'Gagner 6 points au smash',150]]],['rally',[[1,'Tenir un échange de 15 frappes',50],[2,'Tenir 2 échanges de 15 frappes',100],[3,'Tenir 3 échanges de 15 frappes',150]]],['play',[[2,'Jouer 2 matchs',50],[3,'Jouer 3 matchs',100],[4,'Jouer 4 matchs',150]]],['dink',[[2,'Gagner 2 points sur un amorti',50],[3,'Gagner 3 points sur un amorti',100],[5,'Gagner 5 points sur un amorti',150]]],['star',[[1,'Réussir un coup signature',50],[2,'Réussir 2 coups signature',100],[3,'Réussir 3 coups signature',150]]],['cup',[[1,'Gagner un tournoi',150],[1,'Gagner un tournoi',150],[1,'Gagner un tournoi',150]]]];
// Achat de pièces avec de l'argent réel. Prix à valider par le club. url = page de paiement ; sans url, le bouton affiche « Bientôt ». montrer:false cache la rubrique.
export const ACHATS={packs:[[1000,'pieces1000'],[3000,'pieces3000'],[10000,'pieces10000']].map(([n,c])=>({n,id:'com.leperreuxpickleball.worldtour.'+c}))};

// Défis : statistique suivie, paliers, récompense du premier palier

// Inscription. Tant que service est vide, les écrans fonctionnent en aperçu : rien n'est envoyé ni enregistré ailleurs que sur le téléphone, et l'e-mail n'est pas gardé.
// active : false = jeu sans inscription. À passer à true avec la future rubrique en ligne.
export const INSCRIPTION={active:false,service:''};
// Objets secrets, rangés après tous les autres. Les sauvegardes retiennent le rang : un nouvel objet ordinaire s'ajoute donc APRÈS cette boucle, avec KITS.push ou PADS.push
for(const q of SERIES){KITS.push({...q,win:undefined});
  PADS.push({m:'pwt',sec:1,sp:q.sp,n:q.n,mm:q.i%2?14:16,motif:'sec',q,st:q.i%2?'Force':'Contrôle',pow:q.i%2?.95:.75,ctl:q.i%2?.75:.95,rea:.78,d:'Pièce de collection, aux couleurs du tournoi.'});
  ACCS.push({id:'x'+q.i,sec:1,sp:q.sp,t:q.acc,c:q.acc==='cap'?q.a:q.b,n:({cap:'Casquette',visor:'Visière',band:'Bandeau'})[q.acc]+' '+q.n})}
