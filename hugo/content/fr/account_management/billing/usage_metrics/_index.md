---
further_reading:
- link: /account_management/billing/usage_metrics/finalized_usage_metrics/
  tag: Documentation
  text: Métriques d'utilisation finalisées
- link: /account_management/billing/usage_metrics/estimated_usage_metrics/
  tag: Documentation
  text: Métriques d'utilisation estimée
title: Métriques d'utilisation
---
Les deux sources principales pour explorer l'utilisation en tant que métriques chez Datadog sont les métriques d'utilisation finalisées et les métriques d'utilisation estimée (EUMs).

## Métriques d'utilisation finalisées {#finalized-usage-metrics}

{{< img src="account_management/billing/usage_metrics/finalized-usage-query.png" alt="Effectuez une requête à l'aide de la source Usage pour Indexed Logs, avec une agrégation par somme horaire." style="width:100%;" >}}

Les métriques d'utilisation finalisées sont des données d'utilisation traitées qui reflètent les valeurs sur lesquelles vous êtes facturé. Utilisez-les dans des dashboards et des moniteurs d'utilisation pour visualiser vos tendances d'utilisation au fil du temps et maintenir votre utilisation en adéquation avec vos attentes. Les métriques d'utilisation finalisées ont une latence de 4 à 24 heures, selon le produit.

Pour plus d'informations, consultez [Métriques d'utilisation finalisées][1].

## Métriques d'utilisation estimée {#estimated-usage-metrics}

{{< img src="account_management/billing/usage_metrics/estimated-usage-query.png" alt="Requête de métriques pour datadog.estimated_usage.hosts sommée sur l'ensemble." style="width:100%;" >}}

Les métriques d'utilisation estimée sont des estimations en temps quasi réel de votre utilisation, généralement à 10 à 20 % près de l'utilisation facturée. Utilisez les EUMs pour voir comment vos modifications affectent votre utilisation et pour détecter rapidement les pics inattendus.

Pour plus d'informations, consultez [Métriques d'utilisation estimée][2].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/account_management/billing/usage_metrics/finalized_usage_metrics/
[2]: /fr/account_management/billing/usage_metrics/estimated_usage_metrics/