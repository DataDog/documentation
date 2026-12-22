---
description: Découvrez les types d'événements RUM et leurs relations hiérarchiques,
  notamment les sessions, les vues, les actions, les ressources et les erreurs.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: Documentation
  text: En savoir plus sur le RUM Explorer
- link: /real_user_monitoring/
  tag: Documentation
  text: Découvrez comment visualiser vos données RUM
title: Comprendre la hiérarchie des événements RUM
---
## Présentation {#overview}

Ce guide présente les différents [types de données][1] collectés par RUM et décrit la hiérarchie de chaque type d'événement. 

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-session-hierarchy-overview-3.png" alt="Diagramme de la hiérarchie des événements RUM, affichant une session unique contenant plusieurs vues." style="width:40%;">}}

## Sessions {#sessions}
Toutes les données RUM se rapportent à des sessions utilisateur ou à des sessions de tests synthétiques, qui se trouvent au sommet de la hiérarchie des événements. Une session représente l'activité d'un utilisateur unique et englobe tout ce que l'utilisateur a déclenché (par exemple, les pages consultées, les vues, les clics, les défilements et les erreurs). Une session peut durer jusqu'à quatre heures d'activité continue, ou elle peut expirer après [15 minutes d'inactivité][2]. Puisqu'une session englobe toute l'activité de l'utilisateur, tous les [attributs][3] liés à cet utilisateur sont également liés à cette session. Par exemple, vous pouvez effectuer une requête sur un attribut par défaut, comme `action count`, puis ajouter un élément plus personnalisé, comme les [attributs utilisateur][4].

#### Exemple de recherche : liste de toutes les sessions d'un utilisateur {#sample-search-list-all-sessions-from-a-user}

Pour lister toutes les sessions d'un utilisateur spécifique, sélectionnez {{< ui >}}Sessions{{< /ui >}} dans le menu déroulant des types d'événements, puis effectuez une requête de recherche pour le type de session et l'utilisateur.

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-sample-search-all-session-user-3.png" alt="Exemple de recherche listant toutes les sessions de l'utilisateur « Chantal Loya »." style="width:90%;">}}

Chaque session est automatiquement associée à un `session.id` unique.

## Vues {#views}
Au sein d'une session, un événement de vue est créé chaque fois qu'un utilisateur accède à une page (Browser RUM) ou à un écran ou segment d'écran (Mobile RUM) d'une application. 

Chaque vue collecte automatiquement plusieurs attributs et données spécifiques à la vue, tels que le texte de l'URL et des métriques de temps, comme le temps de chargement d'une page donnée. Lorsque vous effectuez une requête sur des vues spécifiques, vous pouvez ajouter n'importe quel attribut de niveau par défaut, comme l'appareil, le système d'exploitation ou les informations utilisateur. Cependant, les attributs spécifiques à l'événement doivent être spécifiques à la vue. Pour afficher uniquement les événements de vue, vous pouvez ajuster le sélecteur d'événements comme indiqué dans l'image ci-dessous.

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-switch-views-1.png" alt="Vues RUM." style="width:90%;">}}

Comme `session.id`, chaque vue est automatiquement associée à un `view.id` unique. 

### Actions, erreurs, ressources et tâches longues {#actions-errors-resources-and-long-tasks}

Au sein des vues, le SDK crée des événements plus granulaires qui se situent tous au même niveau hiérarchique. Cependant, chaque événement est unique et possède ses propres attributs et propriétés.

### Actions {#actions}

Les actions représentent l'activité de l'utilisateur sur une page. Dans les navigateurs, toutes les actions de clic sont automatiquement collectées. Sur mobile, tous les tapotements, balayages et défilements sont collectés. Au-delà de ces actions par défaut, vous pouvez également envoyer des [actions personnalisées][5], telles que la complétion de formulaires et les transactions métier. 

#### Exemple de recherche : Top list des actions ayant mené à une erreur {#sample-search-top-list-of-actions-leading-to-an-error}

Cet exemple affiche une requête qui recherche toutes les actions d'utilisateurs ayant cliqué sur le bouton Add to cart et ayant entraîné une erreur.

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-actions-all-add-to-cart-2.png" alt="Exemple de recherche de toutes les actions Add to Cart ayant mené à une erreur." style="width:90%;">}}

### Erreurs {#errors}

Vous pouvez utiliser RUM pour collecter les [erreurs frontend][6] qui surviennent pendant la session utilisateur. Par défaut, le SDK navigateur crée des événements d'erreur pour les exceptions non gérées et les erreurs de console. De plus, vous pouvez collecter des erreurs personnalisées via l'API RUM `addError` (sur [navigateur][7] et [mobile][8]). Sur les applications mobiles, vous pouvez également voir si l'erreur a entraîné une fin de session, aussi appelée plantage.

Les erreurs peuvent être consultées à la fois dans RUM et dans Error Tracking. Error Tracking traite les erreurs source, personnalisées, de rapport et de console qui contiennent une trace de pile.

#### Exemple de recherche : liste de tous les plantages survenus sur une page de l'application {#sample-search-list-of-all-crashes-that-occurred-on-a-page-in-the-application}

Cet exemple affiche une requête qui effectue une recherche dans l'événement errors pour voir tous les plantages survenus sur la page « cart » pour une application particulière.

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-sample-search-errors.png" alt="Exemple de recherche de tous les plantages survenus sur une page." style="width:90%;">}}

### Ressources {#resources}
Les ressources sont collectées à partir des vues et incluent les requêtes externes de votre application vers un fournisseur réseau, comme les requêtes XHR, le chargement de fichiers JS, les images ou les polices. Puisqu'elles sont collectées à partir d'une vue, vous pouvez effectuer une requête pour toutes les ressources chargées dans une application, ou limiter la recherche aux seules ressources chargées dans une vue donnée. 

#### Exemple de recherche : Liste de toutes les images chargées sur la vue `/demo`, filtrée selon la taille des images {#sample-search-a-list-of-all-images-loaded-on-the-demo-view-filtered-by-image-size}

Dans cet exemple, {{< ui >}}Resources{{< /ui >}} est sélectionné dans le menu déroulant du type d'événement, puis les images chargées dans la vue `/demo` et d'une taille supérieure ou égale à 1 000 kilo-octets sont répertoriées à l'aide d'une requête.

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-resources-1.png" alt="Exemple de recherche de toutes les images chargées dans la vue de la page d'accueil et d'une taille supérieure ou égale à 1 000 kilo-octets." style="width:90%;">}}

### Tâches longues {#long-tasks}
Les tâches longues sont toutes les tâches qui bloquent le thread de l'interface utilisateur pendant une période donnée. Sur mobile par exemple, une tâche longue peut correspondre à une image figée si l'écran est bloqué pendant plus de 300 millisecondes.

#### Exemple de recherche : toutes les tâches longues de type image figée ayant duré plus de 500 ms {#sample-search-all-frozen-frame-long-tasks-that-lasted-more-than-500-ms}

Dans cet exemple, {{< ui >}}Long tasks{{< /ui >}} est sélectionné dans le menu déroulant du type d'événement, puis la durée est spécifiée.

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-long-tasks-1.png" alt="Exemple de recherche de toutes les tâches longues de type image figée durant plus de 500 millisecondes." style="width:90%;">}}

### Vitals {#vitals}

Les Vitals sont des indicateurs personnalisés que vous avez créés pour mesurer les performances de votre application au niveau des composants. Par exemple, vous pouvez mesurer le temps nécessaire pour qu'une partie de votre page s'affiche ou qu'un composant réponde à une interaction utilisateur.

#### Exemple de recherche : une liste de toutes les sessions où l'indicateur personnalisé « checkout loading time » a duré plus de 1 000 ms {#sample-search-a-list-of-all-sessions-where-the-custom-vital-checkout-loading-time-lasted-more-than-1000ms}

Dans cet exemple, {{< ui >}}Vitals{{< /ui >}} est sélectionné dans le menu déroulant du type d'événement et le temps de chargement « checkout loading time » est spécifié.

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-events-vitals-1.png" alt="Exemple de recherche de toutes les sessions où la durée de l'indicateur personnalisé `checkout-loading-time` était supérieure à 1 000 ms." style="width:90%;">}}

## Dépannage {#troubleshooting}

### Aucune donnée n'apparaît après la saisie d'une requête {#no-data-appears-after-writing-a-query}

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-no-data-appears-4.png" alt="Exemple d'absence de données après la saisie d'une requête." style="width:90%;">}}

Si vous ne voyez aucune donnée après avoir saisi une requête, vérifiez que le sélecteur d'événement correspond à ce que vous avez dans la barre de recherche. Dans l'exemple ci-dessus, le sélecteur d'événement est configuré pour effectuer une recherche dans {{< ui >}}sessions{{< /ui >}}, mais la barre de recherche ne contient que des attributs {{< ui >}}action{{< /ui >}}. Pour afficher les données relatives aux actions, basculez le sélecteur de vue sur actions. Si vous ne voyez toujours aucune donnée, vérifiez le sélecteur de plage temporelle pour vous assurer que vous êtes dans une fenêtre temporelle où des données devraient apparaître.

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-data-now-appears-1.png" alt="Exemple de mise à jour d'une requête en utilisant les sélecteurs de vue et de plage temporelle." style="width:90%;">}}

### Interrogation d'un type d'événement imbriqué dans un type d'événement différent {#querying-an-event-type-that-is-nested-in-a-different-event-type}

Lorsque vous effectuez une requête portant sur des actions spécifiques, vous pouvez utiliser le type d'événement parent, mais pas un type situé au même niveau ou à un niveau inférieur. Par exemple, les actions sont imbriquées sous les vues, et les actions et les erreurs se situent au même niveau dans la chaîne hiérarchique. Cela signifie que vous pouvez effectuer une requête pour toutes les actions et erreurs survenues sur une page donnée, mais pas pour toutes les actions ayant un type d'erreur spécifique.

#### Exemple de recherche : les 10 principales actions survenues sur `/` {#sample-search-the-top-10-actions-that-occurred-on}

Cet exemple effectue une recherche dans le type d'événement actions pour tous les noms de vue en utilisant la vue top list afin de voir les 10 principales actions survenues sur `/`, qui représente la page d'accueil.

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-top-ten-actions-1.png" alt="Exemple de recherche des dix principales actions survenues sur la page d'accueil." style="width:90%;">}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=browser
[2]: /fr/account_management/billing/rum/#when-does-a-session-expire
[3]: /fr/real_user_monitoring/setup/data_collected/?platform=browser#event-specific-attributes
[4]: /fr/real_user_monitoring/setup/data_collected/?platform=browser#default-attributes
[5]: /fr/real_user_monitoring/guide/send-rum-custom-actions/?tab=npm
[6]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser
[7]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser#manual-error-reporting
[8]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=ios#manually-report-errors