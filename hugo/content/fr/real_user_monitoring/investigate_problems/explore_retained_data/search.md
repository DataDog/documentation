---
aliases:
- /fr/real_user_monitoring/explorer/search/
- /fr/real_user_monitoring/explorer/analytics/
description: Recherchez et filtrez les événements RUM par type, attributs et requêtes
  en texte intégral pour analyser les sessions utilisateur, les performances et les
  erreurs.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/group/
  tag: Documentation
  text: Regrouper les événements RUM issus d'une requête
- link: /real_user_monitoring/investigate_problems/explore_retained_data/visualize/
  tag: Documentation
  text: Appliquer des visualisations à vos événements
title: Rechercher des événements RUM
---
## Présentation {#overview}

Après avoir appliqué une plage temporelle en haut à droite, vous pouvez trouver des événements à l'aide de paires `key:value` et d'une recherche en texte intégral dans RUM Explorer.

## Types d'événement {#event-types}

Bien que RUM capture automatiquement les événements, vous pouvez également capturer vos propres événements. Tous les événements capturés automatiquement et personnalisés sont stockés dans huit types d'événements pour les applications [navigateur][1], [iOS][2], [Android][3] et [React Native][4], puis indexés pour pouvoir être recherchés.

| Type d'événement | Conservation | Description                                                                                                                                                                                                                                                               |
|------------|-----------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Session    | 30 jours   | Une session utilisateur débute lorsqu'un utilisateur commence à parcourir l'application web. Elle contient des informations de haut niveau sur l'utilisateur (telles que le navigateur, l'appareil et la géolocalisation). Elle agrège tous les événements RUM collectés pendant le parcours utilisateur avec un attribut `session.id` unique. |
| Vue       | 30 jours   | Un événement de vue est généré chaque fois qu'un utilisateur visite une page de l'application web. Tant que l'utilisateur reste sur la même page, les événements de ressource, de tâche longue, d'erreur et d'action sont liés à la vue RUM correspondante avec l'attribut `view.id`.                                   |
| Action     | 30 jours   | Les événements d'action RUM suivent les interactions de l'utilisateur pendant une session utilisateur et peuvent être envoyés manuellement pour surveiller des actions utilisateur personnalisées.                                                                                                                                                  |
| Erreur      | 30 jours   | RUM collecte chaque erreur frontend émise par le navigateur.                                                                                                                                                                                                                 |
| Ressource   | 15 jours   | Un événement de ressource est généré pour les images, XHR, Fetch, CSS ou les bibliothèques JS chargées sur une page web. Il inclut des informations détaillées sur les temps de chargement.                                                                                                                          |
| Tâche longue  | 15 jours   | Un événement de tâche longue est généré pour toute tâche dans le navigateur qui bloque le thread principal pendant plus de 50 ms.                                                                                                                                                                |
| Vital      | 15 jours   | Un événement vital est généré pour chaque indicateur vital de durée personnalisé.                                                                                                                                                                                                                |
| Opération | 15 jours | Un événement d'opération suit une étape critique d'un parcours utilisateur, du début jusqu'à la réussite ou l'échec. Consultez [Critical Operations Monitoring][10].                                                                                                                                   |

Pour effectuer des recherches dans vos événements RUM, sélectionnez un type d'événement dans le menu déroulant situé à gauche de la barre de recherche. 

{{< img src="real_user_monitoring/explorer/search/rum-explorer-search-4.png" alt="RUM Explorer" style="width:100%;">}}

## Requête de recherche {#search-query}

Pour filtrer les sessions d'utilisateurs réels générées par une application donnée au cours de la dernière journée, utilisez le sélecteur d'application dans la barre de navigation supérieure, puis créez une requête personnalisée telle que `@session.type:user` et définissez la plage temporelle sur `1d`.

**Remarque :** Si vous incluez une facette dans votre requête, assurez-vous de créer la facette au préalable.

### Syntaxe de recherche {#search-syntax}

Pour plus d'informations sur la recherche d'événements RUM et l'utilisation des plages temporelles, consultez [Syntaxe de recherche][5] et [Plages temporelles personnalisées][6].

## Configurer des facettes et des mesures {#setup-facets-and-measures}

Tous les événements RUM contiennent des attributs, qui sont automatiquement collectés par les SDK RUM, ainsi que vos attributs personnalisés, qui sont affichés dans le [panneau latéral de l'événement][7]. 

La plupart des attributs collectés automatiquement possèdent des facettes. Vous pouvez effectuer des recherches sur des attributs d'événement personnalisés même s'ils ne possèdent pas de facette. Créez une facette ou une mesure pour un attribut personnalisé afin de bénéficier de la saisie semi-automatique, de suggestions de valeurs, de descriptions de facettes et d'une validation dans vos recherches et [visualisations][8].

### Facettes {#facets}

Une facette affiche tous les membres distincts d'un attribut ou d'un tag et fournit des analyses de base, telles que le nombre d'événements RUM représentés. Les facettes vous permettent de changer de perspective ou de filtrer vos jeux de données en fonction d'un attribut donné. La sélection d'une valeur applique un filtre dans la barre de recherche.

{{< img src="real_user_monitoring/explorer/rum-facet-3.png" alt="Liste des facettes à gauche de la liste des événements" style="width:90%;">}}

Pour créer une facette, recherchez et cliquez sur un attribut dans le [panneau latéral de l'événement][7]. Cela crée une section d'attributs pour les valeurs dans le panneau latéral, telle que Country subdivision.

{{< img src="real_user_monitoring/explorer/create_facet.png" alt="Créer une facette" style="width:40%;">}}

Vous pouvez également extraire des métadonnées d'une session et les transformer en facette (Virginia, par exemple) en cliquant sur {{< ui >}}\+ Add{{< /ui >}} dans le panneau de gauche, puis en saisissant ou en sélectionnant un chemin vers la facette.

{{< img src="real_user_monitoring/explorer/create-facet-3.png" alt="Créer une facette à l'aide du bouton +Add dans la liste des facettes" style="width:40%;">}}

Vous pouvez cliquer sur {{< ui >}}Advanced options{{< /ui >}} pour personnaliser davantage la facette, par exemple en fournissant un autre nom d'affichage, un autre type, un autre groupe ou une autre description.

{{< img src="real_user_monitoring/explorer/create-facet-2.png" alt="Options avancées pour la nouvelle facette" style="width:40%;">}}

La valeur de l'attribut est stockée dans toutes les nouvelles vues. Vous pouvez accéder à ces attributs dans la barre de recherche, le panneau {{< ui >}}Facets{{< /ui >}} et vos [visualisations][8].

### Mesures {#measures}

Une mesure est un attribut numérique présent dans vos événements RUM.

Pour créer une mesure, recherchez et cliquez sur un attribut numérique dans le [panneau latéral de l'événement][7].

{{< img src="real_user_monitoring/explorer/create_measure.png" alt="Créer une mesure" style="width:40%;">}}

La valeur de cet attribut est stockée dans tous les nouveaux événements RUM. Vous pouvez accéder à ces attributs dans la barre de recherche, le panneau {{< ui >}}Facets{{< /ui >}} et vos [visualisations][8].

{{< img src="real_user_monitoring/explorer/edit_measure.png" alt="Modifier une mesure" style="width:40%;">}}

Chaque mesure possède une unité affichée dans une colonne de [RUM Explorer][9] et dans [vos visualisations][8]. 

## Rechercher des facettes {#search-for-facets}

Pour rechercher un attribut spécifique, [ajoutez-le en tant que facette](#facets) et saisissez `@` dans votre requête de recherche. Ceci précise que vous recherchez une facette.

Par exemple, si le nom de votre facette est **url** et que vous souhaitez filtrer sur la valeur **url** `www.datadoghq.com`, saisissez `@url:www.datadoghq.com`.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=browser
[2]: /fr/real_user_monitoring/setup/data_collected/?platform=android
[3]: /fr/real_user_monitoring/setup/data_collected/?platform=ios
[4]: /fr/real_user_monitoring/setup/install/?platform=react_native
[5]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/search_syntax/
[6]: /fr/dashboards/guide/custom_time_frames
[7]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/events/
[8]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/visualize#timeseries
[9]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/
[10]: /fr/real_user_monitoring/track_critical_operations/