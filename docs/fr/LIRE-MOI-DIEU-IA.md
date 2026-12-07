# KREABOX V2.2 : Dieu IA et monde automatique

## Regarder l’IA créer son monde

1. Extrayez tout le ZIP.
2. Lancez **JOUER AVEC IA.cmd**.
3. Entrez dans le jeu puis cliquez sur **Dieu IA**, dans les boutons à gauche.
4. Modifiez la consigne si vous le souhaitez. Par exemple : « Crée plusieurs îles et peuples pacifiques. Développe les forêts et les échanges. »
5. Cliquez sur **Créer un monde automatique**.

L’IA part d’un océan vide. Elle choisit ses terres, installe les premiers peuples puis poursuit ses interventions en observant le monde et les résultats précédents. Ce n’est pas une vidéo ni une séquence fixe. Le panneau indique ses explications et les actions réussies ou refusées.

Le bouton de création remplace la carte actuelle. Une copie reste dans « Monde précédent » ; exportez votre monde avant si vous voulez le garder durablement. Le moteur local est vérifié avant le remplacement.

## Donner des pouvoirs à l’IA sur une partie existante

Ouvrez **Dieu IA**, écrivez votre consigne et cliquez sur **Activer sur ce monde**. Choisissez les pouvoirs avec les cases :

- Terres, reliefs, forêts et liaisons entre terres voisines.
- Installation d’humains, elfes ou nains ; ajout de lapins et de cerfs.
- Maisons, moulins, temples et tours créés directement, sans coût de construction.
- Vivres et soins.
- Démolition, retrait limité d’entités, petits lacs et météorites.

Le rôle divin dispose d’actions différentes du **Cerveau du royaume**, qui continue à diriger les ouvriers avec les ressources de son royaume. Les deux rôles peuvent être actifs. Ils se partagent le modèle local et attendent leur tour.

## Rythme et commandes

L’IA propose au maximum trois actions par réflexion, puis attend environ 12 secondes réelles avant de réfléchir à nouveau. Le calcul prend du temps, surtout au premier chargement. La simulation continue pendant ce temps. Les vitesses 10x et 100x accélèrent le monde, pas le calcul du modèle.

La pause suspend l’application des décisions. **Arrêter le Dieu IA** désactive ses interventions et annule celles en attente. Vous pouvez fermer le panneau et continuer à jouer pendant qu’elle travaille. Décochez **Suivre les interventions avec la caméra** pour garder votre propre point de vue.

Les interventions destructrices ne sont proposées qu’après plusieurs réflexions et quand le monde compte suffisamment d’habitants. Une seule est autorisée par réflexion. Le retrait d’un bâtiment laisse une ruine. KARIM ne peut pas être supprimé par ce contrôleur. Pour une partie tranquille, décochez les pouvoirs destructeurs.

## Sauvegarde et reprise

La consigne, les pouvoirs autorisés et les derniers résultats sont sauvegardés avec le monde. Après un chargement, le Dieu IA reste arrêté : cliquez sur **Activer sur ce monde** pour reprendre. Les réponses reçues pour une carte remplacée sont abandonnées.

Le modèle choisit parmi les possibilités proposées par le moteur. Il ne crée pas de code ni de nouvelles mécaniques. Ses explications peuvent être approximatives ; les lignes avec ✓ ou × indiquent ce qui a réellement été appliqué.

## Contenu

Jeu Windows portable, Qwen3.5:9b, moteur Ollama, ressources et sources modifiables sont inclus. Aucun compte ni connexion ne sont nécessaires pour jouer. Sans le moteur IA, la simulation habituelle reste disponible avec JOUER SANS IA.cmd.

Les ajouts sont dans KREABOX-Source/app/god-brain.js et brain-service.cjs. Le jeu portable lit KREABOX-Portable/resources/app. Les ressources PixelFX et Kenney et leurs licences restent incluses.

