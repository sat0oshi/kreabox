<div align="center">

<img src="docs/media/banner.jpg" alt="KREABOX, le god game où une IA locale joue à Dieu" width="100%">

**[▶ Jouer dans le navigateur](https://sat0oshi.github.io/kreabox/)** · **[⬇ Télécharger pour Windows](https://github.com/sat0oshi/kreabox/releases)** · **[🤝 Contribuer](CONTRIBUTING.md)** · **[🇬🇧 English](README.md)**

</div>

---

**KREABOX** est un god game en pixel art dans l'esprit de WorldBox, avec une différence : **tu peux donner tes pouvoirs divins à une IA**.

Un modèle de langage local (Qwen3.5 9B, qui tourne sur ta carte graphique via Ollama) part d'un océan vide. Il crée des îles, installe des humains, des elfes et des nains, nourrit les villages qui ont faim, balance une météorite de temps en temps, puis regarde ce qui se passe et s'adapte. Les peuples passent de l'âge de pierre au futur, construisent des bateaux, se font la guerre et prient leur dieu.

Pas de cloud, pas de compte, pas de clé API. Tu débranches internet, ça marche toujours.

<div align="center">
<img src="docs/media/ai-god-demo.gif" alt="Le Dieu IA modifie le monde en direct" width="90%">
<br>
<sub>Partie réelle. À droite, l'IA explique chaque décision. ✓ = appliqué par le moteur, × = refusé.</sub>
</div>

## Essayer

- **Navigateur** : [sat0oshi.github.io/kreabox](https://sat0oshi.github.io/kreabox/) (bac à sable, sans IA).
- **Windows** : le ZIP portable dans les [Releases](https://github.com/sat0oshi/kreabox/releases). Extrais tout, lance `JOUER SANS IA.cmd`, ou installe [Ollama](https://ollama.com/download) pour jouer avec l'IA.
- **Depuis le code** :

```bash
git clone https://github.com/sat0oshi/kreabox.git
cd kreabox
npm install
npm start            # le jeu, sans IA
npm run setup-ai     # vérifie Ollama et télécharge qwen3.5:9b (~6,5 Go)
npm run start:ai     # le jeu avec l'IA
```

Dans le jeu, clique sur **Dieu IA** à gauche, puis **Créer un monde automatique**.

Carte graphique plus petite ? Change de modèle : `KREABOX_MODEL=qwen3.5:4b npm run start:ai`.

## Ce qu'il y a dedans

- **Le Dieu IA** crée un monde entier à partir de rien, ou prend la main sur ta partie. Tu choisis ses pouvoirs et tu lui donnes une consigne en français.
- **Le Cerveau du royaume** dirige un royaume : nourriture, chantiers, recherche, soins. Il paie les matériaux et envoie les ouvriers.
- 10 peuples, 8 époques, 16 biomes, des bateaux, des guerres, du commerce, des croyances, des quêtes et une chronique du monde qui s'écrit toute seule.
- Tu peux incarner n'importe quelle créature (ZQSD).
- **KARIM**, le dieu du monde. Il écoute les prières, bénit ses fidèles, et si tu l'attaques, c'est huit secondes de colère divine.

## Comment l'IA joue

L'IA n'écrit jamais de code et ne touche jamais directement au monde. Toutes les 12 secondes environ, le jeu lui envoie un résumé (régions, villages, nourriture, blocages, résultats précédents) et la liste des actions possibles à cet instant. Elle répond en JSON avec au plus 3 choix dans cette liste. Le moteur refuse tout ce qui n'est pas autorisé, applique le reste, et lui renvoie les résultats au tour suivant. C'est pour ça qu'un modèle de 9B sur un PC gamer peut piloter une civilisation sans rien casser. Les détails sont dans [docs/how-the-ai-works.md](docs/how-the-ai-works.md).

## Aider le projet

J'ai fait KREABOX seul, en codant avec des assistants IA. Ça marche, c'est fun, et il reste plein de choses à faire :

- traduire l'interface en anglais (la priorité n°1) ;
- tester sur Linux et Mac avec l'IA ;
- comparer les modèles locaux sur le même monde : lequel fait le meilleur dieu ?
- ajouter des pouvoirs divins, découper `core.js`, ajouter le support des mods.

Tout est dans [CONTRIBUTING.md](CONTRIBUTING.md) et [ROADMAP.md](ROADMAP.md). Les issues en français sont bienvenues.

Et si ça te plaît : une ⭐ sur le repo, un clip de ton Dieu IA avec `#KREABOX`, ou ton plus beau monde exporté dans les [Discussions](https://github.com/sat0oshi/kreabox/discussions).

## Licence

Le code est sous licence [MIT](LICENSE). Le personnage de KARIM (nom, visage, sprites, portrait) m'appartient et n'est pas sous MIT : voir [app/assets/karim/LICENSE.md](app/assets/karim/LICENSE.md). Les ressources tierces sont listées dans [CREDITS.md](CREDITS.md). Projet indépendant inspiré de WorldBox, sans lien avec ses développeurs.

<div align="center">
<br>
Fait sur la Côte d'Azur par <a href="https://karimchisu.com"><b>Karim Chisu</b></a> · <a href="https://www.youtube.com/@Sat0oshi">YouTube</a>
</div>
