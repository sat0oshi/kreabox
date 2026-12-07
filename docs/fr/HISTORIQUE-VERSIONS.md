Documentation historique des versions précédentes. Les chemins de lancement et fonctionnalités décrits ici peuvent avoir changé. Pour la V2, lire LIRE-MOI.md.

# KREAWORLD 1.3 : bateaux

Les villages côtiers d’au moins trois habitants peuvent ouvrir un chantier naval à partir du bronze. Il faut des ressources et du temps de construction. Le bouton Chantier naval, dans Civilisations & Empires, permet aussi de demander ce chantier.

Un chantier achevé construit automatiquement un transport puis un bateau de pêche. Chaque bateau coûte 30 bois et 5 pierre, puis demande du travail. La barque transporte 3 habitants ; le voilier, disponible à partir du Moyen Âge, en transporte 6. Les soldats, migrants et commerçants qui doivent franchir l’eau rejoignent le bateau, embarquent, traversent et débarquent. Le transport revient ensuite à son chantier.

Les pêcheurs partent sur l’eau, prélèvent les réserves alimentaires locales et ramènent leur prise au royaume. Les bateaux suivent uniquement des cases d’eau. Une mer coupée par une modification du terrain peut immobiliser un bateau. Les bâtiments navals et les traversées en cours sont sauvegardés.

Les bateaux transportent des habitants et du poisson. Le transport maritime des cargaisons de métal et les batailles navales ne font pas partie de cette version. Les trois sprites proviennent du catalogue fourni ; leurs identifiants sont conservés dans assets/atlas/boats-provenance.json.

# Mise à jour 1.2

Cette version part du ZIP 1.1 fourni. Elle conserve ses fonctions et ajoute :
- Destinations stables et arrêt sans oscillation pour KARIM ; contournement terrestre pour les habitants.
- Identités locales selon les côtes, forêts, mines, conflits et bénédictions, affichées sur les villages.
- Minerai transformé en métal puis pièces, consommées par les fonderies ; livraisons entre villages en paix.
- Croyances propres aux peuples après les grandes bénédictions de KARIM.
- Évolution entre prairie, savane et forêt suivant pâturage, réserves du sol et sécheresse.

La chaîne des fonderies exige du minerai : placez du fer près des villages miniers et construisez des ateliers. Les cargaisons sont représentées par des marqueurs dorés. Les transports de cette version sont simplifiés ; ils ne calculent pas encore un réseau logistique de routes.
Les architectures par peuple restent celles de la 1.1. Les nouvelles identités culturelles apportent des spécialisations et des revenus, pas une nouvelle série complète de bâtiments.
Les sauvegardes précédentes sont compatibles. Aucun ajout de familles, de suivi de personnages, de nouveau système de guerre ni de nouveau tableau de bord.

# KREAWORLD 1.1

Jeu Windows local, en français. Aucun compte, aucune connexion et aucun modèle d’IA externe ne sont nécessaires pour jouer.

## Nouveautés 1.1 : mondes vivants

Le bouton **Monde vivant**, à gauche, règle les événements spontanés : désactivés, surprises espacées ou monde agité. Les événements choisissent des situations possibles dans votre monde. Ce sont des comportements programmés et combinables, pas du code inventé par le jeu.

- Faune : nourriture consommable et renouvelable, vieillesse, faim, migration, reproduction par couple avec petits et délai entre les naissances. La surpopulation locale favorise les maladies. Le réglage Vieillesse Mortelle contrôle la faim et le vieillissement des animaux.
- Conflits : causes territoriales, famine, rancunes et gisements ; recrutement, rassemblement, archers, fantassins, retraite, vivres, occupation et révolte. Dès le bronze, les armées peuvent traverser l’eau en embarcation. Le bouton Guerres spontanées est indépendant de l’intensité des événements.
- Habitants : protection du clan, secours aux amis, décisions expliquées dans leur fiche, souvenirs, migrations et nouvelles colonies. Les réfugiés sont des habitants existants qui changent de foyer.
- Histoire du terrain : cratères durables, minerais exposés après refroidissement, sanctuaires après une bénédiction, reliques et gardiens. Cliquez sur un récit dans Monde vivant pour retrouver son lieu.
- Dix inventions propres aux cultures, construites avec des ressources et du travail. La Fonderie autonome des automates fabrique des habitants en dépensant pierre, or et énergie, si le village a assez de logements. Les autres peuples peuvent découvrir une académie, une forge runique, des jardins, une arène, un résonateur ou une tour solaire.
- 50 sprites sélectionnés dans Pixel Art Atlas remplacent les dessins de nombreuses espèces, ajoutent des rôles militaires visibles et illustrent les inventions. Les 44 images de KARIM sont conservées.

Les peuples supplémentaires, dont les automates, apparaissent désormais aussi dans la barre **Civilisations & Empires**. Le **Grimoire** garde la recherche par nom. La démonstration est clairement signalée et ses guerres sont activées. Les sauvegardes 1.0 restent importables ; les anciennes démonstrations retrouvent aussi la diplomatie.

Les sources des images et leurs identifiants sont dans app/assets/atlas/provenance.json, avec la licence du dépôt. Référence : https://huggingface.co/datasets/Angais/pixel-art-atlas-1.4m

## Jouer

Lancez **Installer KREAWORLD.exe**. L’installation ajoute un raccourci sur le Bureau et dans le menu Démarrer. Elle ne demande pas de droits administrateur. Le jeu apparaît dans la liste des applications Windows et dispose d’un désinstalleur.

Vous pouvez aussi ouvrir **KREAWORLD-Portable/KREAWORLD.exe**, après avoir extrait tout le ZIP. Conservez les fichiers qui accompagnent l’exécutable.

Le menu **Jouer / Continuer** ouvre votre monde. **Créer un monde** propose plusieurs cartes et une graine reproductible. **Découvrir les époques** prépare des villages de différentes époques pour voir les architectures ; ce mode de démonstration conserve votre monde actuel dans « Monde précédent ».

## Ce que contient cette version

- 10 peuples, avec une architecture et une palette propres : humains, elfes, nains, orcs, sylvains, nomades du soleil, cristallins, drakéides, peuple des marais et automates.
- Les 30 espèces du jeu HD, KARIM et 42 nouveaux types : 36 animaux/créatures et 6 peuples. Le Grimoire donne la liste exacte disponible.
- 16 biomes avec fertilité, ressources, teintes et habitats différents.
- 8 époques : pierre, bronze, Antiquité, Moyen Âge, Renaissance, industrie, modernité et futur.
- Maisons évolutives, bâtiments spécialisés, chantiers, coûts en matériaux et reconstruction. Bibliothèques, ateliers, marchés, casernes, hôpitaux, centrales, observatoires et comptoirs s’ajoutent aux bâtiments précédents.
- Personnalités, besoins, clans, objectifs collectifs, échanges, foi et souvenirs. Les styles personnels font varier les foyers dans le style du peuple.
- Troupeaux, meutes, fuite des proies, chasse selon la faim, recherche d’un habitat, repos et reproduction limitée. Les créatures magiques ont leurs comportements particuliers.
- Séismes, inondations, éruptions, blizzards, pluies acides, sécheresses, épidémies et invasions de spores, en plus des météorites, bombes, tornades et pouvoirs existants.
- Édition des traits, 14 quêtes, frontières, sièges, conquêtes, tours d’archers et temples.

## Progression lente

Un monde normal commence à l’âge de pierre. Une époque exige du temps, des connaissances, une population suffisante et des ressources. Les délais minimum successifs sont 3, 4, 5, 6, 8, 10 et 12 minutes de simulation. Atteindre le futur prend donc au moins 48 minutes à vitesse 1x, et généralement davantage. La vitesse 5x accélère aussi ces délais.

Les bâtiments ne sont pas tous remplacés instantanément : les habitants doivent travailler aux chantiers. La fiche du village indique exactement ce qui manque pour avancer.

## KARIM

Les trois planches fournies ont servi à préparer 44 images transparentes, avec les mêmes vêtements et accessoires. Les séquences couvrent repos, déplacement directionnel, écoute des prières, bénédiction, pouvoir divin, colère et punition. La marche ajoute un mouvement au sprite directionnel ; les planches fournies n’incluaient pas un cycle complet de pas.

KARIM apparaît aléatoirement, reste unique et ne peut pas mourir. Les fidèles proches peuvent le prier seuls. Dans la fiche du village, **Prier KARIM** envoie des habitants vers lui. Une prière reçue soigne, renforce le moral et apporte des vivres ; chaque cinquième prière bénit les proches. Son aura et sa grande bénédiction paisible sont conservées.

Une attaque contre lui déclenche huit secondes de colère et de pouvoirs. Il détruit ensuite environ 75 % des bâtiments du village responsable, frappe ses habitants et disparaît temporairement. Une créature sans village ne condamne pas un village innocent.

## Commandes

Clic gauche : appliquer l’outil sélectionné. Clic droit ou Espace + glisser : déplacer la carte. Molette : zoom. P : pause. K : localiser KARIM. B : frontières. Échap : arrêter le suivi. Ctrl+S : sauvegarder. F11 : plein écran dans l’application Windows.

Le **Grimoire** permet de rechercher une espèce, un biome, un bâtiment, une catastrophe ou un trait. Pour un trait, cliquez ensuite sur un être pour l’ajouter ou le retirer. Les poissons doivent être placés dans l’eau ; les habitants sur la terre.

## Sauvegardes

Sauvegarde automatique toutes les 20 secondes. Les mondes sont stockés dans le profil Windows de KREAWORLD, hors du dossier d’installation. Une copie JSON automatique est également écrite dans le sous-dossier `saves` du profil de l’application. Les mises à jour et la désinstallation conservent ces sauvegardes.

**Monde & Seed > Exporter** permet de choisir un fichier JSON. **Importer** accepte les sauvegardes KREAWORLD et celles de la version KREABOX HD précédente. Les biomes, clans, groupes animaux, époques, chantiers, catastrophes en cours et actions de KARIM sont enregistrés.

## Améliorer le jeu

Les sources sont dans `KREAWORLD-Source`. `app/catalog.js` contient les peuples, biomes, espèces, époques et traits ; `simulation.js` les décisions et interactions ; `render.js` les dessins et animations ; `ui.js` les menus ; `kreaworld.css` l’apparence. `core.js` conserve le moteur HD et ses fonctions précédentes. Les frames de KARIM sont dans `app/assets/karim`.

Pour essayer une modification sans outils de compilation, remplacez les fichiers correspondants dans `KREAWORLD-Portable/resources/app`, puis relancez le jeu. Gardez une copie du ZIP d’origine. Avec Node.js et les dépendances de développement installées, `npm start` lance aussi directement les sources.

## Limites de cette livraison

C’est une version jouable de notre propre simulateur, pas une reproduction exhaustive de WorldBox. Les comportements sont des règles locales et des décisions contextuelles, pas des personnes conscientes ni une IA conversationnelle. La limite actuelle est de 1 400 unités ordinaires et un KARIM. L’équilibrage des grandes parties peut encore être ajusté dans les prochaines versions.

L’exécutable n’a pas de certificat de signature commerciale. Si Windows demande une décision à son ouverture, cette décision vous revient.

## Références consultées

Ces pages ont servi de références aux familles de créatures, aux comportements, aux biomes et aux bâtiments. Le moteur, l’équilibrage et les nouveaux dessins de KREAWORLD sont locaux ; aucun fichier de jeu WorldBox n’est distribué.

- https://the-official-worldbox-wiki.fandom.com/wiki/Category:Creatures
- https://the-official-worldbox-wiki.fandom.com/wiki/Category:Biomes
- https://the-official-worldbox-wiki.fandom.com/wiki/Category:Buildings
- https://the-official-worldbox-wiki.fandom.com/wiki/Category:Destructive
- https://the-official-worldbox-wiki.fandom.com/wiki/Category:Trait_Editor
- https://www.electronjs.org/docs/latest/tutorial/security

Le runtime Electron et ses composants conservent leurs fichiers LICENSE et LICENSES.chromium.html dans la version portable. Les sprites de KARIM proviennent des références fournies pour ce projet.
