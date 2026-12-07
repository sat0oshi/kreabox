KREABOX V2 : CERVEAU DU ROYAUME

1. Double-cliquez sur JOUER AVEC IA.cmd.
2. Ouvrez votre monde ou créez-en un avec au moins un royaume.
3. Cliquez sur Cerveau du royaume, à gauche.
4. Choisissez le royaume et cliquez sur Activer le cerveau.
5. Fermez le panneau avec la croix et laissez le temps avancer.

Les menus ouverts mettent le monde en pause. Une décision reçue pendant une pause
sera appliquée à la reprise. Rouvrez le panneau pour lire les décisions.

Qwen3.5 9B et Ollama sont déjà inclus dans IA. Internet et Pinokio ne sont pas
nécessaires pour jouer. Gardez tous les dossiers ensemble. Premier chargement :
jusqu’à environ une minute sur le PC testé ; ensuite les petits tests ont pris
1,5 à 1,8 seconde, et le test complet du jeu 11 secondes. Ce ne sont pas des
garanties pour tous les mondes. Le conseil attend 30 secondes entre deux appels.

Le cerveau choisit nourriture, construction, recherche, soins ou équilibre.
Il peut commander des logements, moulins, tours, temples, ateliers, bibliothèques,
chantiers navals, bateaux et inventions culturelles si les conditions sont réunies.
Les matériaux sont payés et les habitants doivent effectuer le travail.
Les besoins vitaux, dangers et réactions individuelles restent gérés par le jeu.
Les autres royaumes continuent avec la simulation habituelle.

Cette première version observe jusqu’à huit villages du royaume choisi et exécute
au maximum trois ordres par réflexion. Les observations et résultats sont sauvegardés.
Le modèle n’est pas réentraîné et ne crée pas de nouvelles mécaniques ni de code.
Ses explications peuvent être approximatives. Seuls les ordres autorisés et encore
réalisables sont appliqués ; les autres sont refusés. Une réponse invalide bénéficie
d’un essai de correction, puis la simulation continue sans cet ordre.

Pour libérer la mémoire graphique : désactivez d’abord le cerveau dans le jeu,
puis lancez ARRETER IA.cmd. Le serveur local reste disponible, mais le modèle est
déchargé. Sans IA, lancez directement KREABOX-Portable/KREABOX.exe.

Les sauvegardes utilisent le profil KREAWORLD habituel. Les anciens fichiers de
mondes restent importables. Votre ancienne version du jeu n’a pas été remplacée.

Sources :
https://huggingface.co/Qwen/Qwen3.5-9B (Apache 2.0)
https://ollama.com/library/qwen3.5:9b
https://github.com/ollama/ollama/releases/tag/v0.40.16

Le serveur écoute uniquement sur 127.0.0.1:11439. Les fonctions cloud sont désactivées.
Le jeu échange l’état du royaume avec le moteur local, sans accès réseau du rendu.
