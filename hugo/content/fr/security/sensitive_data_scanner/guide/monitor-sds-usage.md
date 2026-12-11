---
description: Représentez graphiquement le volume de données analysées par Sensitive
  Data Scanner, ventilé par produit et service, et alertez sur ce volume à l'aide
  de la métrique d'utilisation estimée des octets analysés.
further_reading:
- link: /account_management/billing/usage_metrics/
  tag: Documentation
  text: En savoir plus sur les métriques d'utilisation estimée
- link: /security/sensitive_data_scanner/
  tag: Documentation
  text: Configurer Sensitive Data Scanner
- link: /metrics/explorer/
  tag: Documentation
  text: En savoir plus sur le Metrics Explorer
- link: /monitors/types/metric/
  tag: Documentation
  text: Apprendre à configurer des monitors de métriques
title: Surveiller l'utilisation de Sensitive Data Scanner
---
## Présentation {#overview}

Sensitive Data Scanner indique le volume de données qu'il analyse dans Logs, APM, RUM et Événements à l'aide de la `datadog.estimated_usage.sds.scanned_bytes` [métrique d'utilisation estimée][1]. Utilisez ce guide pour représenter graphiquement le volume analysé ou alerter sur ce volume, et pour interpréter correctement la ventilation par produit et service. Ce guide est destiné aux équipes qui gèrent l'adoption ou le coût de Sensitive Data Scanner et qui souhaitent savoir quels produits et services contribuent au volume de données analysées.

La métrique inclut les tags suivants :

`product`
: Le produit dont proviennent les données analysées: Logs, APM, RUM ou Événements.

`service`
: Le service dont proviennent les données analysées. Les données sans tag `service` sont regroupées sous `service:unknown`. Certaines données d'Événements et de Logs apparaissent sous `service:undefined` à la place. Considérez ces deux valeurs comme des données sans service lors de la lecture de la ventilation.

`scanning_group_id`
: Le groupe d'analyse qui a analysé les données. La valeur `scanning_group_id:global` empêche le même événement d'être compté plusieurs fois lorsque différents groupes d'analyse l'analysent. Excluez-la de vos requêtes. Cela n'a aucune incidence sur la facturation.

## Prérequis {#prerequisites}

Avant de commencer, vérifiez que vous disposez des éléments suivants :

- Sensitive Data Scanner configuré avec des groupes et des règles d'analyse. Consultez [Configurer Sensitive Data Scanner][2] pour plus d'informations.
- [Autorisations][3] pour créer des dashboards ou des monitors.

## Représenter graphiquement le volume analysé par produit et service {#graph-scanned-volume-by-product-and-service}

1. Accédez au [Metrics Explorer][4] ou ajoutez un widget de série temporelle à un [dashboard][5].
1. Dans le champ de la métrique, sélectionnez `datadog.estimated_usage.sds.scanned_bytes`.
1. Dans le champ {{< ui >}}from{{< /ui >}}, ajoutez `!scanning_group_id:global` pour exclure le groupe d'analyse global.
1. Définissez l'agrégation spatiale sur `sum` et regroupez par `product` et `service`.
1. Appliquez la fonction `as_count()` pour représenter graphiquement les octets analysés dans chaque intervalle. La requête résultante est :

   ```
   sum:datadog.estimated_usage.sds.scanned_bytes{!scanning_group_id:global} by {product,service}.as_count()
   ```

## Créer un monitor sur le volume analysé {#create-a-monitor-on-scanned-volume}

1. Accédez à [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}}][6] et sélectionnez le type de monitor {{< ui >}}Metric{{< /ui >}}.
1. Dans la section {{< ui >}}Define the metric{{< /ui >}}, saisissez la même requête :

   ```
   sum:datadog.estimated_usage.sds.scanned_bytes{!scanning_group_id:global} by {product,service}.as_count()
   ```

1. Définissez l'agrégation de la requête du monitor sur {{< ui >}}sum{{< /ui >}} et choisissez une fenêtre d'évaluation, par exemple la dernière heure. Le préfixe `sum` dans la requête effectue une agrégation uniquement sur les tags. Par défaut, le monitor calcule la moyenne des valeurs sur la fenêtre. Les requêtes qui utilisent `as_count()` nécessitent `sum` pour évaluer le nombre total d'octets dans la fenêtre.
1. Dans la section {{< ui >}}Set alert conditions{{< /ui >}}, définissez un seuil en octets pour la fenêtre d'évaluation. Pour établir une référence, examinez le nombre d'octets analysés pour la même taille de fenêtre sur 1 à 2 semaines, puis définissez le seuil au-dessus de cette référence.
1. Configurez les [notifications][7] et ajoutez un message au monitor qui indique le nom de l'équipe responsable du service concerné.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/account_management/billing/usage_metrics/
[2]: /fr/security/sensitive_data_scanner/
[3]: /fr/account_management/rbac/permissions/
[4]: https://app.datadoghq.com/metric/explorer
[5]: /fr/dashboards/
[6]: https://app.datadoghq.com/monitors/create/metric
[7]: /fr/monitors/notify/