# Backyard — 10 avril 2027

Appli web installable pour tenir le plan d'entraînement. Aucun outil de build,
aucune dépendance : du HTML, du CSS et des modules ES. Tu modifies un fichier,
tu rafraîchis.

## Lancer en local

```
powershell -ExecutionPolicy Bypass -File serveur.ps1
```

Puis `http://localhost:8081`. Ouvrir `index.html` directement depuis le disque
ne marche pas : les modules ES et le service worker sont bloqués en `file://`.

## En ligne

https://cpigeault.github.io/backyard/ — GitHub Pages, branche `main`, racine
du dépôt. Chaque `git push` republie le site une à deux minutes plus tard.

Quand tu modifies un fichier de l'appli, incrémente `VERSION` dans `sw.js` :
sinon les téléphones qui l'ont installée gardent l'ancienne version en cache.

## Installer sur le téléphone

Ouvrir l'adresse ci-dessus dans Chrome sur Android, puis menu ⋮ →
« Ajouter à l'écran d'accueil ». L'appli s'ouvre ensuite en plein écran et
fonctionne sans réseau.

## Comment c'est rangé

```
index.html               la coquille : un conteneur d'écran et la barre d'onglets
app.js                   l'aiguillage (#/aujourdhui, #/semaine…) et la barre
styles.css               toute la mise en forme, une famille de couleur par type de séance
lib/plan.js              les 18 semaines, les blocs, les niveaux de renfo
lib/cycle.js             les fenêtres du cycle, calculées depuis les J1 notés
lib/coach.js             tout ce qui décide : séance du jour, ajustements, régularité
lib/store.js             l'état, dans le localStorage du navigateur
lib/ui.js                échappement, dates, icônes
ecrans/*.js              un module par écran : rendre() et brancher()
sw.js                    le cache hors ligne
```

Chaque écran expose `rendre(...params)` qui renvoie du HTML sous forme de texte,
et `brancher(vue, ...params)` qui pose les écouteurs. `app.js` monte chaque écran
dans un conteneur neuf, sinon les écouteurs s'empileraient à chaque navigation.

## Les décisions qui se discutent

- **Rien n'est mesuré.** Pas de GPS, pas de distances, pas d'allures. Les seules
  entrées sont le genou, l'effort ressenti, et si la séance a été modifiée.
- **La coach explique toujours.** Chaque ajustement porte sa raison en une phrase,
  et le bouton « je garde le plan » existe pour de vrai.
- **La régularité remplace le volume.** On compte les jours sans rien louper et les
  semaines tenues, jamais les kilomètres : récompenser le volume, c'est pousser
  à la blessure.
- **Le cycle ne se prédit pas.** On compte depuis un J1 observé. La quatrième
  fenêtre est élastique : c'est elle qui absorbe l'irrégularité.
- **Deux jours de repos par semaine**, et le mini-renfo ne se fait pas ces jours-là.

## Ce qui n'est pas fait

- **Les notifications.** Une appli web ne peut pas programmer une notification
  pour dimanche soir sans serveur (Web Push) ou sans être ouverte. Pour l'instant
  l'appli se contente d'afficher ce qu'il reste à faire quand on l'ouvre. La
  relance à 48 h vit dans le bilan suivant et dans l'écran du dimanche, sans
  notification — c'est volontaire.
- **La sauvegarde.** Tout est dans le localStorage de ce navigateur. Vider les
  données du site efface le suivi. Un export en fichier serait à ajouter.
- **Le plan est figé dans le code.** `lib/plan.js` contient les 18 semaines. Les
  ajustements de la coach sont enregistrés et affichés, mais ils ne réécrivent
  pas encore le plan lui-même.
