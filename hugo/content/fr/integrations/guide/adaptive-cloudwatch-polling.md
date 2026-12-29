---
description: Interrogation adaptative des métriques CloudWatch
further_reading:
- link: https://docs.datadoghq.com/integrations/amazon_web_services/
  tag: Documentation
  text: Intégration AWS
title: Interrogation adaptative des métriques CloudWatch
---
## Présentation {#overview}

Lorsque Datadog interroge des métriques dans CloudWatch pour votre compte, cela entraîne des coûts AWS CloudWatch en raison des appels d'API `GetMetricData` (GMD).

L'interrogation adaptative vous aide à réduire vos coûts en diminuant la fréquence d'interrogation des métriques qui n'ont pas été interrogées (utilisées dans des moniteurs, des dashboards, des notebooks ou des requêtes de métriques) depuis au moins 30 jours. L'interrogation des métriques non interrogées est automatiquement limitée à des intervalles d'une heure.

Pour voir quelles métriques ne sont pas interrogées, accédez à la page [Metrics Catalog][2] et filtrez par la facette **Query Activity** dans le [panneau des facettes][3].

**Remarque** : les métriques nouvellement ajoutées ne sont pas interrogées par défaut.

## Considérations {#considerations}

* Les métriques utilisées dans les Datadog monitors sont toujours considérées comme actives.
* Les métriques personnalisées ne sont pas incluses dans l'interrogation adaptative.

### Comptes AWS multiples {#multiple-aws-accounts}

L'interrogation adaptative s'applique à tous les comptes AWS surveillés par Datadog.

### Que se passe-t-il lorsqu'une métrique ralentie est interrogée {#what-happens-when-a-slowed-metric-is-queried}

Dès que la métrique est interrogée par une interface (telle qu'un dashboard, un moniteur, un notebook, Metrics Explorer ou une requête API), Datadog rétablit cette métrique à la fréquence d'interrogation active de 10 minutes.

**Remarque :** il existe un court délai opérationnel de quelques minutes entre le moment où la requête est effectuée et celui où la réinterrogation des données a lieu.

Par exemple, si les métriques ont été interrogées pour la dernière fois à 13 h 00 et qu'un dashboard contenant une métrique ralentie est ouvert à 13 h 02, la métrique revient au statut actif mais ne s'actualise pas avant le cycle d'interrogation suivant, 8 minutes plus tard à 13 h 10.  

### Comment activer cette fonctionnalité ou désactiver l'interrogation adaptative {#how-do-you-enable-this-or-opt-out-of-adaptive-polling}

Toutes les organisations Datadog et tous les comptes AWS sont automatiquement inscrits à l'interrogation adaptative. Pour désactiver cette option, contactez le [support Datadog](https://www.datadoghq.com/support/).

### Dashboards et notebooks non ouverts {#unopened-dashboards-and-notebooks}

Les dashboards et notebooks n'exécutent leurs requêtes de métriques que lorsqu'ils sont ouverts. S'ils ne sont pas ouverts, les métriques de leurs requêtes peuvent être classées comme non interrogées.

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/integrations/amazon-web-services/
[2]: https://app.datadoghq.com/metric/catalog
[3]: /fr/metrics/summary/#facet-panel