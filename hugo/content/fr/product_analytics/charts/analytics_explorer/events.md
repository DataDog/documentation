---
aliases:
- /fr/product_analytics/analytics_explorer/events
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: Documentation
  text: Rechercher des événements
title: Volet latéral des événements
---
## Présentation {#overview}

Le Product Analytics Explorer affiche les événements individuels dans un panneau latéral :

{{< img src="real_user_monitoring/explorer/events/performance_side_panel.png" alt="Graphique de performance de l'application et Core Web Vitals dans l'onglet Performance" width="80%" >}}

Des informations générales sur le contexte sont fournies en haut. Faites défiler la page jusqu'au diagramme en cascade pour voir le contenu de l'événement. 

Lorsqu'un événement est généré, des informations sur vos utilisateurs et leurs applications sont recueillies, notamment le système d'exploitation, le pays et la version du code, entre autres. Le contexte fait également référence à l'événement lui-même, qui inclut des informations spécifiques au type d'événement. Par exemple, le panneau latéral de l'événement affiche le chemin de la vue tandis que le panneau latéral {{< ui >}}Errors{{< /ui >}} affiche le message d'erreur.

## Panneau latéral de l'événement {#event-side-panel}

Pour ouvrir le panneau latéral de l'événement dans l'[Analytics Explorer][1], cliquez sur une ligne du tableau dans le type de visualisation {{< ui >}}List{{< /ui >}}. Sinon, cliquez dans la liste du panneau latéral qui s'affiche après avoir cliqué sur {{< ui >}}Show related events{{< /ui >}}. 

Le panneau latéral de l'événement affiche toutes les informations relatives à un événement Product Analytics. Le diagramme en cascade affiche les vues et les actions associées.

## Attributs {#attributes}

Product Analytics collecte des informations contextuelles par défaut. Vous pouvez également ajouter des attributs de contexte supplémentaires avec la [Global Context API][2].

{{< img src="real_user_monitoring/explorer/events/attributes.png" alt="Onglet Attribute" width="80%" >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/product-analytics/explorer
[2]: /fr/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-global-attributes