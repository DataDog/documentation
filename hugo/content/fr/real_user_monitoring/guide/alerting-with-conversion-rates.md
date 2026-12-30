---
description: Guide pour la création d'alertes sur les taux de conversion.
further_reading:
- link: /monitors/create/types/real_user_monitoring/
  tag: Documentation
  text: En savoir plus sur les moniteurs RUM
private: true
title: Alerting basé sur les taux de conversion
---
## Présentation {#overview}

Les taux de conversion sont essentiels pour surveiller le succès d'un workflow utilisateur. Ce guide décrit comment générer des taux de conversion dans la visualisation [Product Analytics funnel][1] et créer des alertes qui vous avertissent lorsque les taux de conversion tombent en dessous d'un seuil donné.

## Créer un entonnoir dans RUM Explorer {#create-a-funnel-in-the-rum-explorer}

Dans Datadog, accédez à [Digital Experience > Product Analytics > Funnels][1].

{{< img src="real_user_monitoring/funnel_analysis/rum-funnel-creation-2.png" alt="La page de création d'entonnoir avec les actions clés mises en évidence" style="width:100%;" >}}

Dans la section {{< ui >}}Define steps for measuring conversion{{< /ui >}}, créez des étapes à partir de vos vues et actions. Vous pouvez cliquer sur les graphiques à barres pour afficher un panneau latéral contenant des analyses sur les conversions et les abandons des utilisateurs. Pour ajouter une vue ou une action ultérieure dans l'entonnoir, cliquez sur {{< ui >}}\+{{< /ui >}} et choisissez parmi les étapes suivantes les plus fréquentes.

## Exporter le graphique du taux de conversion {#export-the-conversion-rate-graph}

L'entonnoir affiche les taux globaux de conversion et d'abandon, le nombre de sessions converties ou abandonnées, ainsi que le pourcentage de sessions converties ou abandonnées.  

Cliquez sur le bouton {{< ui >}}Save to Dashboard{{< /ui >}} et sélectionnez dans le menu déroulant un dashboard existant vers lequel exporter le graphique. Vous pouvez également cliquer sur {{< ui >}}New Dashboard{{< /ui >}} pour créer un dashboard.

## Modifier la requête de taux de conversion {#edit-the-conversion-rate-query}

Dans un dashboard, vous pouvez modifier le widget et accéder à la requête du taux de conversion sous {{< ui >}}Graph your data{{< /ui >}}.

{{< img src="real_user_monitoring/guide/alerting-with-conversion-rates/conversion-rate-formula.png" alt="Accéder à la requête de taux de conversion dans RUM Explorer" style="width:100%;" >}}

## Mettre à jour le moniteur RUM {#update-the-rum-monitor}

Dans un onglet séparé, accédez à [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}}][3] et sélectionnez {{< ui >}}Real User Monitoring{{< /ui >}}.

{{< img src="real_user_monitoring/guide/alerting-with-conversion-rates/copy-paste-query-into-rum-monitor.mp4" alt="Exporter le widget d'entonnoir vers un dashboard existant ou un nouveau dashboard" video=true >}}

Copiez et collez les requêtes du dashboard dans l'éditeur de requêtes du moniteur RUM et ajoutez une formule à l'aide de `(a / b) * 100`.

## Configuration avancée du moniteur {#advanced-monitor-configuration}

Avec la requête appliquée, vous pouvez personnaliser les conditions d'alerte et configurer des notifications pour vous assurer que les alertes avertissent la personne ou le canal approprié. Pour plus d'informations, consultez [Real User Monitoring Monitor][4].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/funnels
[2]: https://app.datadoghq.com/rum/explorer?viz=timeseries
[3]: https://app.datadoghq.com/monitors/create/rum
[4]: /fr/monitors/types/real_user_monitoring/