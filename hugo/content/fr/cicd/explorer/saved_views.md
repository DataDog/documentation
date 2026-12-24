---
aliases:
- /fr/continuous_integration/explorer/saved_views/
further_reading:
- link: /continuous_integration/explorer/search_syntax/
  tag: Documentation
  text: Apprenez à créer une requête de recherche
- link: /continuous_integration/explorer
  tag: Documentation
  text: Découvrez CI Visibility Explorer.
title: Saved Views
---
## Présentation {#overview}

Les Saved Views vous permettent de sauvegarder l'état du [CI Visibility Explorer][2] sur la [page **Executions**][3] et facilitent le dépannage en vous donnant un accès rapide à des requêtes ciblées, des facettes pertinentes, des options de visualisation et la plage temporelle. 

Grâce aux vues enregistrées, vous pouvez conserver les éléments suivants :

- Exécutions de pipeline
- Requêtes de recherche (telles que les jobs ayant échoué)
- Ordre de tri des colonnes
- Plage temporelle en temps réel (telle que la dernière heure ou la dernière semaine)
- Visualisations (telles qu'une série temporelle, un classement, un tableau ou un graphique de distribution)
- Sous-ensemble de facettes

Les vues enregistrées vous permettent également de partager des configurations et des requêtes avec d'autres personnes.

## Vues enregistrées {#saved-views}

<div class="alert alert-info">Les actions de mise à jour, de renommage et de suppression sont désactivées pour les utilisateurs en lecture seule.</div>

Pour accéder à vos Saved Views, développez {{< ui >}}> Views{{< /ui >}} sur la gauche dans le [CI Visibility Explorer][1].

{{< img src="continuous_integration/saved-view-pipelines-executions.png" alt="Accédez aux Saved Views en cliquant sur l'onglet à gauche de CI Visibility" width="50%" >}}

Toutes les vues enregistrées, à l'exception de la [vue par défaut](#default-views), sont partagées au sein de l'organisation, y compris les vues enregistrées personnalisées créées par les utilisateurs. Elles sont modifiables par toute personne de votre organisation et affichent l'avatar de l'utilisateur qui a créé la vue. 

Cliquez sur {{< ui >}}Save{{< /ui >}} pour créer une Saved View personnalisée à partir du contenu actuel du CI Visibility Explorer.

Vous pouvez effectuer les opérations suivantes :

- Charger ou recharger une vue enregistrée
- Mettre à jour une vue enregistrée avec la configuration de la vue actuelle
- Renommer ou supprimer une vue enregistrée
- Partager une vue enregistrée via un lien court
- Ajoutez une vue enregistrée aux favoris pour l'inclure dans votre liste Saved Views accessible depuis le menu de navigation

## Vues par défaut {#default-views}

Vous pouvez définir une Saved View comme page d'accueil par défaut dans le [CI Visibility Explorer][2]. Les vues par défaut sont définies par utilisateur et n'ont aucun impact sur votre organisation. 

Remplacez temporairement votre vue enregistrée par défaut en effectuant une action dans l'interface utilisateur ou en ouvrant des liens dans l'Explorer qui intègrent une configuration différente.

Dans l'entrée correspondant à la vue par défaut du panneau {{< ui >}}Views{{< /ui >}}, vous pouvez :

- Cliquez sur l'entrée pour recharger votre vue par défaut
- Mettez à jour votre vue par défaut avec les paramètres actuels
- Rétablissez les paramètres initiaux de votre vue par défaut pour repartir de zéro

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/ci/test-runs
[2]: /fr/continuous_integration/explorer/
[3]: https://app.datadoghq.com/ci/pipeline-executions