<div align="center">

# Le bouquet

**Des fleurs qui ne fanent pas, à faire tourner du bout du doigt.**

<a href="https://luciefairepy.github.io/pour-yoline/bouquet/" target="_blank" rel="noopener">▶ Voir la démo</a> · <a href="../README.md" target="_blank" rel="noopener">← Toutes les destinations</a>

</div>

---

Un bouquet de printemps en 3D, fait de plusieurs millions de points : roses, pivoines, coquelicots, marguerites,
gypsophile, boutons de rose et feuillage, noué d'un ruban de satin. Une étiquette « Pour Yoline » pend au nœud, signée
au verso. Des gouttes de rosée scintillent, du pollen flotte autour, quelques pétales tombent.

## Commandes

| Geste                         | Effet                     |
| ----------------------------- | ------------------------- |
| Glisser                       | Tourner autour du bouquet |
| Toucher / clic, Espace        | Pause                     |
| Molette                       | Zoom                      |
| Double-clic                   | Zoom par défaut           |

## Lancer en local

Aucun build, aucun serveur, aucune dépendance : ouvrir `index.html` dans un navigateur (le double-clic suffit).
WebGL est nécessaire.

## Technique

- **Rendu** : WebGL 1 brut, sans librairie ; nuage de points compacté (position 16 bits + couleur 8 bits par point)
- **Fleurs** : géométrie procédurale à graine fixe, échantillonnée en 8 passes décalées
- **Mouvement** : champ de vent calculé dans le vertex shader (tiges, filaments, pétales qui tombent, pollen)
- **Étiquette** : maillage recalculé à chaque image, texture dessinée en canvas 2D avec Dancing Script

## Structure

```
index.html            canvas + chargement
css/
  font.css            Dancing Script (sous-ensemble intégré)
  style.css           plein écran, curseur
fonts/
  OFL.txt             licence de Dancing Script
js/
  boot.js             contexte WebGL, puis charge les scripts dans l'ordre
  math.js             aléatoire à graine, vecteurs, repères
  geometry.js         fleurs, tiges, feuilles, ruban, gypsophile, boutons, pollen, pétales
  shaders.js          shaders des points et de l'étiquette
  renderer.js         programmes, buffers, rendu d'une image
  tag.js              étiquette « Pour Yoline »
  main.js             zoom, glisser, pause, boucle
```

Les scripts sont des scripts classiques, sans modules ES, pour que le site marche aussi en `file://`.

## Licences

Code : <a href="../LICENSE" target="_blank" rel="noopener">MIT</a>. Police Dancing Script : SIL Open Font License 1.1,
voir <a href="fonts/OFL.txt" target="_blank" rel="noopener"><code>fonts/OFL.txt</code></a>.
