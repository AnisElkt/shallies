# Shallies

Shallies est un projet MSc Epitech. Sa vitrine présente une application en ligne où des entreprises qui ont le même besoin peuvent essayer une maquette, convenir d’un cahier des charges et partager les coûts de développement.

[Voir la vitrine](https://aniselkt.github.io/shallies/) · [Voir le teaser de 90 secondes](https://aniselkt.github.io/shallies/#teaser)

## Lancer la vitrine en local

Avec Node.js 22 et Python 3, exécutez les commandes suivantes à la racine du dépôt.

```sh
npm ci
npm run build
python3 -m http.server 8000 --directory dist
```

Ouvrez [la vitrine locale](http://localhost:8000/). Le code React et Tailwind se trouve dans `src/`. Le dossier `dist/` contient les pages des démonstrations, les ressources et le teaser sous-titré. GitHub Actions compile et publie le site sur GitHub Pages à chaque mise à jour de `main`.
