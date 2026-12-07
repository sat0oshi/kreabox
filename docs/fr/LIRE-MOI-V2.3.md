# KREABOX V2.3 : consolidation et arrêt automatique de l’IA

Fermez l’ancienne version avant de lancer celle-ci. Extrayez tout le ZIP puis ouvrez **JOUER AVEC IA.cmd** ou **JOUER SANS IA.cmd**.

## Fermeture du jeu et de son IA

Chaque session lancée avec IA démarre son propre moteur Ollama local, sur un port disponible. Fermer le jeu annule ses réflexions et arrête ce moteur avec ses processus de calcul. Le modèle n’est pas supprimé : il sera rechargé au prochain lancement. Les moteurs utilisés par d’autres applications ne sont pas arrêtés.

Cela concerne les sessions lancées avec cette V2.3. Un ancien moteur démarré par une version précédente n’est pas adopté ni fermé par cette nouvelle session. ARRETER IA.cmd affiche désormais l’instruction de fermer le jeu ; il ne décharge plus un modèle partagé sur un port fixe.

## Reprise des mondes existants

Le profil KREAWORLD reste utilisé. Au premier lancement, si une sauvegarde automatique existe, le jeu la copie dans `%APPDATA%\KREAWORLD\saves\avant-v2.3.kreaworld.json`, sans écraser une copie existante. Cette sauvegarde de secours peut être importée depuis le menu des mondes.

Au chargement d’un ancien monde, les chantiers inaccessibles sont abandonnés proprement. La part de matériaux non livrée retourne au royaume une seule fois. Les restes du chantier peuvent demeurer en ruine. Les bateaux retrouvent le propriétaire actuel de leur village. Les quêtes de survie encore ouvertes reçoivent un délai tenant compte de la crise.

## Corrections du diagnostic

- Les nouveaux chantiers doivent être accessibles à pied. Les chantiers impossibles ne bloquent plus indéfiniment les projets suivants ; les ouvriers sont réaffectés aux projets accessibles.
- Lorsque les connaissances, la population et le temps requis sont atteints, les ressources du prochain changement d’époque sont réservées avant de lancer d’autres constructions.
- Les travailleurs cherchent la pierre et l’or manquants. Ils extraient des gisements finis. En l’absence de gisement accessible, ils peuvent échanger 40 vivres contre 8 pierres ou 4 unités d’or au centre du village ; ce commerce extérieur est simplifié et conserve une réserve alimentaire.
- Les bateaux changent de royaume avec leur village. Une route maritime bloquée est réessayée avec un délai. Un bateau échoué redevenu navigable peut tenter de rentrer.
- Les équipages en expédition sont protégés du recrutement et des migrations ; ils gardent leurs besoins de repos et de nourriture. Les anciennes expéditions déjà interrompues restent dans l’historique.
- Les grandes crises alternent leurs cibles. Les prévisions météo attendent la fin d’une crise active. Les demandes de survie ne peuvent plus expirer avant la fin de la crise associée.
- Le Dieu IA reçoit les stocks de pierre et d’or et les blocages logistiques. Il peut placer des gisements. Les commandes récemment réussies dans une région sont temporairement retirées des choix. Les baies ne sont plus proposées près d’un royaume déjà riche en nourriture.
- Le repeuplement animal dispose de sa propre limite ; il reste possible au-delà de 220 habitants, tant que la limite totale du jeu n’est pas atteinte.
- Le panneau divin affiche le résultat réel de ses commandes. Les explications du modèle restent dans la chronique, mais ne remplacent plus le résumé d’exécution du panneau.
- Les histoires d’automates en attente cherchent leur communauté actuelle lors de la reprise d’un ancien monde.

Les sols, les effets PixelFX, les bâtiments Kenney, les modes précédents et les vitesses 10x/100x sont conservés. La vitesse réelle dépend toujours de la charge du monde.

## Tests

Les vérifications incluent la copie de la partie utilisée pour le diagnostic, les remboursements sans duplication, la progression d’époque, les quêtes, les expéditions et une vraie réponse de Qwen suivie de la fermeture de tous les processus IA appartenant à la session de test. Le ZIP contient le jeu portable, les sources et le moteur/modèle local.
