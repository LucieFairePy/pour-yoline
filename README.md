<div align="center">

# Pour Yoline

**Toutes les destinations, au même endroit.**

<a href="https://luciefairepy.github.io/pour-yoline/" target="_blank" rel="noopener">▶ Ouvrir le launcher</a>

</div>

---

La page d'accueil est un launcher : chaque site fait pour Yoline y a sa carte, avec une image de sa première scène.
Chaque destination s'ouvre dans un nouvel onglet, le launcher reste ouvert derrière.

## Destinations

| #   | Site | Dossier | Démo |
| --- | ---- | ------- | ---- |
| 01  | <a href="voyage/README.md" target="_blank" rel="noopener">Le voyage</a> | <a href="voyage/" target="_blank" rel="noopener"><code>voyage/</code></a> | <a href="https://luciefairepy.github.io/pour-yoline/voyage/" target="_blank" rel="noopener">ouvrir</a> |
| 02  | <a href="borderline/README.md" target="_blank" rel="noopener">BORDERLINE</a> | <a href="borderline/" target="_blank" rel="noopener"><code>borderline/</code></a> | <a href="https://luciefairepy.github.io/pour-yoline/borderline/" target="_blank" rel="noopener">jouer</a> |
| 03  | <a href="bouquet/README.md" target="_blank" rel="noopener">Le bouquet</a> | <a href="bouquet/" target="_blank" rel="noopener"><code>bouquet/</code></a> | <a href="https://luciefairepy.github.io/pour-yoline/bouquet/" target="_blank" rel="noopener">ouvrir</a> |

## Lancer en local

Aucun build, aucun serveur : ouvrir `index.html` dans un navigateur (le double-clic suffit), puis choisir une carte.

## Ajouter un site

1. Mettre le site dans son propre dossier à la racine, par exemple `nouveau/` avec son `index.html`.
2. Ajouter une image de sa première scène dans `launcher/img/` (format 16:10, `.webp`).
3. Ajouter une entrée dans <a href="launcher/sites.js" target="_blank" rel="noopener"><code>launcher/sites.js</code></a> :

```js
{
  href: 'nouveau/index.html',
  img: 'launcher/img/nouveau.webp',
  title: 'Nouveau',
  sub: 'Une phrase pour le décrire',
  tag: 'Mois année',
  focus: '50% 50%',
},
```

`focus` règle le cadrage de l'image dans la carte (`object-position`).

Tous les liens s'ouvrent dans un nouvel onglet : le launcher pose `<base target="_blank">`, et les liens des README sont
écrits en HTML avec `target="_blank"`.

## Launcher

- HTML sémantique, cartes générées depuis un `<template>` (aucun `innerHTML`)
- CSS moderne : `@layer`, imbrication native, container queries (`cqi`), `@property` pour le liseré animé,
  `text-wrap: balance`
- Ciel étoilé en canvas 2D avec sprites pré-rendus, parallaxe à la souris, étoile filante, mis en pause quand l'onglet est
  caché
- Respecte `prefers-reduced-motion`, inclinaison des cartes uniquement avec une souris
- Scripts classiques (`defer`), sans modules ES, pour que tout marche aussi en `file://`

## Structure

```
index.html            le launcher
launcher/
  sites.js            la liste des destinations
  cards.js            cartes, inclinaison, effet au clic
  sky.js              ciel étoilé
  style.css           styles du launcher
  img/                une image par destination
voyage/               Le voyage (site complet, voir son README)
borderline/           BORDERLINE, le jeu coop (voir son README)
bouquet/              Le bouquet de fleurs en 3D (voir son README)
```

## Licence

<a href="LICENSE" target="_blank" rel="noopener">MIT</a>
