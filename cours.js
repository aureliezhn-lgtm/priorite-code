// Fiches de cours. c: chiffres clés [valeur, sens] · p: parties [titre, points, visuel facultatif]
const FICHES = {
L:{i:'Priorités, vitesses et dépassements : le cœur de l’examen.',c:[['50 km/h','en agglomération'],['80 km/h','route à double sens'],['110 km/h','route à chaussées séparées'],['130 km/h','autoroute, 110 sous la pluie']],p:[
['Qui passe en premier ?',['Sans panneau ni feu, je cède le passage à droite.','Au stop, je m’arrête toujours, même si la voie est libre.','Au cédez-le-passage, je ralentis et ne m’arrête que si quelqu’un arrive.','Quand je tourne à gauche, je laisse passer ceux qui arrivent en face.'],'droite'],
['Dans quel ordre je lis la route',['D’abord l’agent, puis le feu, puis le panneau, puis la règle générale.','Un feu éteint ou jaune clignotant ne règle plus la priorité : j’applique les panneaux présents, sinon la priorité à droite.'],'vue ville carrefour agent feu:rouge'],
['Le carrefour à sens giratoire',['Je cède aux véhicules déjà sur l’anneau.','Pour sortir, je mets le clignotant droit après la sortie précédente.','Je contrôle l’angle mort à droite avant de quitter l’anneau.'],'vue ville p:giratoire voiture'],
['Dépasser',['Je dépasse par la gauche après avoir contrôlé rétroviseurs et angle mort.','Je laisse 1 m à un cycliste en ville, 1,50 m hors agglomération.','Je ne dépasse pas au sommet d’une côte ou dans un virage sans visibilité.'],'vue campagne velo v:50']]},
C:{i:'Rester en état de conduire et garder toute son attention.',c:[['0,5 g/L','limite, permis confirmé'],['0,2 g/L','limite en permis probatoire'],['2 h','entre deux pauses'],['1 s','temps de réaction moyen']],p:[
['L’alcool',['Un verre standard apporte environ 10 g d’alcool pur, quelle que soit la boisson.','Le taux monte pendant 30 minutes à jeun, environ 1 heure au cours d’un repas.','Il baisse ensuite de 0,10 à 0,15 g/L par heure. Rien n’accélère ce rythme.']],
['Stupéfiants et médicaments',['Conduire après usage de stupéfiants est un délit, quelle que soit la quantité.','Les médicaments portent un pictogramme : jaune prudence, orange avis d’un professionnel, rouge conduite interdite.']],
['La fatigue',['Bâillements, nuque raide, paupières lourdes : je m’arrête.','Une sieste de 15 à 20 minutes est plus efficace que le café ou l’air frais.'],'vue autoroute nuit voiture v:110'],
['Les distractions',['Téléphone en main, casque et oreillette sont interdits.','Je règle le GPS avant de partir ou à l’arrêt sur un stationnement.']]]},
R:{i:'Adapter sa conduite à la chaussée, à la météo et à la nuit.',c:[['25 m','pour s’arrêter à 50 km/h'],['× 2','freinage sur sol mouillé'],['50 km/h','visibilité sous 50 m'],['2 s','d’écart au minimum']],p:[
['La distance d’arrêt',['C’est la distance de réaction plus la distance de freinage.','Sur sol sec, elle vaut environ la dizaine de la vitesse au carré : 5 × 5 = 25 m à 50 km/h.','Doubler la vitesse multiplie par quatre la distance de freinage.'],'vue ville proche v:50'],
['Pluie, brouillard, neige',['Pluie : feux de croisement et distances augmentées.','Brouillard : feux de croisement, feux de brouillard avant et arrière.','Neige et verglas : gestes doux, sans coup de frein ni de volant.'],'vue campagne brouillard voiture v:50'],
['Rouler la nuit',['Feux de route pour voir loin, feux de croisement dès que je croise ou suis quelqu’un.','Ébloui, je regarde le bord droit de la route et je ralentis.'],'vue campagne nuit face v:70'],
['Autoroute et tunnel',['Je m’insère en accélérant sur la voie prévue, puis je cède le passage.','En tunnel : feux de croisement, distances respectées, jamais de demi-tour.'],'vue tunnel voiture v:80']]},
U:{i:'Partager la route avec les plus vulnérables.',c:[['1 m','pour dépasser un vélo en ville'],['1,50 m','hors agglomération'],['12 ans','casque à vélo obligatoire en dessous'],['20 km/h','en zone de rencontre']],p:[
['Les piétons',['Je cède au piéton engagé ou qui montre qu’il veut traverser.','Un enfant ou une personne âgée peut réagir de façon imprévisible : je ralentis à l’avance.'],'vue ville passage attente p:pieton'],
['Cyclistes et trottinettes',['Je vérifie l’angle mort avant de tourner et d’ouvrir ma portière.','Un cycliste peut rouler au milieu de la voie pour s’écarter des voitures garées.','Le sas devant le feu est réservé aux vélos.'],'vue ville velo v:30'],
['Poids lourds, bus et tramways',['Si je ne vois pas les rétroviseurs du camion, son conducteur ne me voit pas.','En ville, je laisse repartir le bus de son arrêt.','Le tramway est prioritaire et ne peut pas m’éviter.'],'vue ville carrefour tram'],
['Véhicules de secours',['Gyrophare bleu et sirène : je libère le passage sans me mettre en danger.','En embouteillage, je me serre pour créer un couloir.']]]},
D:{i:'Permis, points, assurance et documents.',c:[['6 points','au début du permis'],['12 points','au maximum'],['3 ans','de période probatoire, 2 avec l’AAC'],['4 ans','premier contrôle technique']],p:[
['Le permis à points',['Je pars avec 6 points, 12 au maximum.','Perdre 3 points ou plus en une fois en période probatoire impose un stage.','Un stage volontaire rend jusqu’à 4 points, une fois par an au plus.']],
['Conduire en période probatoire',['Le « A » est placé à l’arrière du véhicule.','110 km/h sur autoroute, 100 sur chaussées séparées, 80 ailleurs hors agglomération.','Alcool : moins de 0,2 g/L, soit zéro verre.'],'vue autoroute v:110'],
['Documents et assurance',['Je présente mon permis et le certificat d’immatriculation.','L’assurance responsabilité civile est obligatoire, même si la voiture ne roule pas.','La vignette verte a disparu en avril 2024 pour les véhicules immatriculés.']],
['Après un accident',['Le constat s’envoie à l’assureur sous 5 jours ouvrés.','Ne pas s’arrêter après un accident est un délit de fuite.']]]},
A:{i:'Les bons réflexes quand chaque minute compte.',c:[['112','urgences dans toute l’Europe'],['15','SAMU'],['18','pompiers'],['114','par SMS']],p:[
['Protéger',['Je mets mon gilet, les feux de détresse et le triangle à 30 m au moins, si c’est sans danger.','Sur autoroute, je n’installe pas le triangle : tout le monde passe derrière la glissière.']],
['Alerter',['Je donne le lieu précis, le nombre de victimes, leur état et les dangers.','Je ne raccroche pas avant d’y être invité.']],
['Secourir',['Ne respire plus : massage cardiaque, 100 à 120 compressions par minute, et défibrillateur.','Inconscient mais respire : position latérale de sécurité, sauf suspicion de traumatisme.','Saigne beaucoup : j’appuie directement sur la plaie.']],
['Ce que je ne fais pas',['Retirer le casque d’un motard.','Déplacer un blessé, sauf danger immédiat.','Donner à boire ou à manger.']]]},
P:{i:'S’installer, stationner et descendre sans risque.',c:[['7 jours','durée maximale au même endroit'],['5 m','avant un passage piéton, interdit'],['10 ans','pour voyager à l’avant'],['0','enfant laissé seul à bord']],p:[
['Avant de partir',['Siège, volant, rétroviseurs, ceinture : toujours dans cet ordre.','Je vérifie que chaque passager est attaché et chaque portière fermée.']],
['Arrêt ou stationnement ?',['Arrêt : bref, je reste au volant ou à proximité immédiate.','Stationnement : tout le reste, même pour cinq minutes.'],'p:stationner'],
['Où ne pas se garer',['Sur un trottoir, une piste cyclable ou un passage piéton.','Dans les 5 mètres avant un passage piéton, dans le sens de circulation.','Devant une entrée carrossable ou une bouche d’incendie.'],'p:arret'],
['Quitter la voiture',['Frein de stationnement serré, moteur coupé.','J’ouvre avec la main opposée à la portière pour voir arriver les cyclistes.']]]},
M:{i:'Comprendre les voyants et entretenir sa voiture.',c:[['1,6 mm','de rainure au minimum'],['1 mois','entre deux contrôles de pression'],['À froid','pour mesurer la pression'],['2 ans','entre deux contrôles techniques']],p:[
['Les voyants',['Rouge : danger, je m’arrête dès que possible.','Orange : anomalie, je fais contrôler rapidement.','Vert ou bleu : une fonction est allumée.'],'v:huile'],
['Les pneus',['Un pneu sous-gonflé s’échauffe et peut éclater.','Le témoin d’usure au ras de la gomme impose le remplacement.','Deux pneus d’un même essieu doivent être de structure identique.']],
['Les niveaux',['Huile : moteur froid, à plat, entre mini et maxi.','Liquide de refroidissement : jamais d’ouverture à chaud.','Le niveau du liquide de frein baisse : je fais vérifier le circuit.'],'v:temp'],
['Les aides à la conduite',['L’ABS évite le blocage des roues.','L’ESP aide à garder la trajectoire.','Aucune aide ne remplace la vigilance ni les distances.']]]},
S:{i:'Protéger tous ceux qui sont à bord.',c:[['100 %','des passagers attachés'],['10 ans','dispositif enfant adapté'],['18 ans','responsabilité du conducteur en dessous'],['3 m','de dépassement arrière maximum']],p:[
['La ceinture',['Obligatoire à toutes les places équipées, même pour un trajet court.','Elle se porte plate et tendue, sans pince ni gros manteau.']],
['Les enfants',['Siège adapté à la taille jusqu’à 10 ans.','Dos à la route à l’avant : airbag passager désactivé.','La sécurité enfant bloque l’ouverture des portes arrière de l’intérieur.']],
['Le chargement',['Le plus lourd en bas, contre les sièges.','Rien sur la plage arrière.','Voiture chargée : pneus regonflés et phares réglés.']],
['L’équipement obligatoire',['Gilet haute visibilité dans l’habitacle.','Triangle de présignalisation dans le véhicule.']]]},
E:{i:'Rouler plus sobrement, sans perdre de temps.',c:[['15 %','d’économie avec une conduite souple'],['0 à 5','niveaux des vignettes Crit’Air'],['10 s','au-delà, je coupe le moteur'],['110','au lieu de 130 : bien moins de carburant']],p:[
['L’éco-conduite',['Je passe les rapports tôt et je garde une allure régulière.','Je lève le pied à l’approche d’un feu rouge plutôt que de freiner tard.']],
['Ce qui fait consommer',['Pneus sous-gonflés, coffre de toit, climatisation, charge inutile.','Les trajets très courts, moteur froid.']],
['La pollution',['Les vignettes Crit’Air classent les véhicules selon leurs émissions.','En cas de pic, les autorités peuvent réduire les vitesses ou restreindre la circulation.']],
['Les déchets',['Huile, batterie et pneus se déposent en déchèterie ou chez un professionnel.','Jeter un déchet par la fenêtre est puni d’une amende.']]]}
};
