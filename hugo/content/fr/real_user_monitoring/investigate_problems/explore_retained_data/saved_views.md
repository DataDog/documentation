---
aliases:
- /fr/real_user_monitoring/explorer/saved_views/
description: Enregistrez les configurations du RUM Explorer, y compris les requêtes,
  les facettes, les visualisations et les plages temporelles, pour un accès rapide
  et un partage au sein de l'équipe.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: Documentation
  text: Rechercher des événements
title: Saved Views
---
## Présentation {#overview}

Les Saved Views vous permettent d'enregistrer l'état du RUM Explorer et facilitent le dépannage en vous donnant un accès rapide à des requêtes ciblées, des facettes pertinentes, des options de visualisation et la plage temporelle. 

Grâce aux vues enregistrées, vous pouvez conserver les éléments suivants :

- Événements RUM (tels que les sessions, les vues, les erreurs, les actions, les ressources et les tâches longues)
- Requêtes de recherche (telles que les principaux utilisateurs et l'adoption des versions d'application)
- Ordre de tri des colonnes
- Plage temporelle en temps réel (telle que la dernière heure ou la dernière semaine)
- Visualisations (telles qu'une série temporelle, une top list, un tableau ou un graphique en entonnoir)
- Sous-ensemble de facettes

Les vues enregistrées vous permettent également de partager des configurations et des requêtes avec d'autres personnes.

## Vues enregistrées {#saved-views}

Pour accéder à vos Saved Views, développez {{< ui >}}> Views{{< /ui >}} à gauche au-dessus de l'onglet {{< ui >}}Sessions & Replays{{< /ui >}} dans le [RUM Explorer][1].

Toutes les Saved Views, à l'exception de la [vue par défaut](#default-views), sont partagées au sein de l'organisation, notamment :

- Saved Views personnalisées créées par les utilisateurs. Elles sont modifiables par toute personne de votre organisation et affichent l'avatar de l'utilisateur qui a créé la vue. Cliquez sur {{< ui >}}Save{{< /ui >}} pour créer une vue enregistrée personnalisée à partir du contenu actuel de votre RUM Explorer.
- Les modèles de Saved Views sont des Saved Views prédéfinies dans le RUM Explorer et prêtes à l'emploi. Vous pouvez utiliser ces modèles pour créer une vue enregistrée avec un avatar Datadog. Faites défiler jusqu'en bas de la liste des Saved Views pour accéder aux modèles.
<br /><br />
  {{< img src="real_user_monitoring/explorer/rum-saved-views-2.png" alt="Accédez aux Saved Views en cliquant sur l'onglet à gauche de Real User Monitoring" width="90%" >}}

Vous pouvez effectuer les opérations suivantes :

- Charger ou recharger une vue enregistrée
- Mettre à jour une vue enregistrée avec la configuration de la vue actuelle
- Renommer ou supprimer une vue enregistrée
- Partager une vue enregistrée via un lien court
- Ajoutez une vue enregistrée aux favoris pour l'inclure dans votre liste Saved Views accessible depuis le menu de navigation

<div class="alert alert-info">Les actions de mise à jour, de renommage et de suppression sont désactivées pour les utilisateurs en lecture seule.</div>

## Vues par défaut {#default-views}

Vous pouvez définir une [vue enregistrée](#saved-views) comme page d'accueil par défaut dans le [RUM Explorer][2]. Les vues par défaut sont définies par utilisateur et n'ont aucun impact sur votre organisation. 

Remplacez temporairement votre vue enregistrée par défaut en effectuant une action dans l'interface utilisateur ou en ouvrant des liens dans le RUM Explorer qui intègrent une configuration différente.

Dans l'entrée de la vue par défaut du panneau {{< ui >}}Views{{< /ui >}}, vous pouvez :

- Cliquez sur l'entrée pour recharger votre vue par défaut
- Mettez à jour votre vue par défaut avec les paramètres actuels
- Rétablissez les paramètres initiaux de votre vue par défaut pour repartir de zéro

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/explorer
[2]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/