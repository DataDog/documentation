---
description: Configurez des seuils relatifs (Preview) pour comparer les valeurs de
  métriques avec des lignes de base historiques, y compris les requêtes de percentile,
  les seuils de récupération et les limitations.
title: Seuils relatifs
---
## Présentation {#overview}

{{< callout url="#" btn_hidden="true" header="Preview" >}}
Les seuils relatifs sont en Preview et sont disponibles pour les moniteurs de métriques.
{{< /callout >}}

Les seuils relatifs vous permettent d'alerter lorsqu'une métrique s'écarte de son comportement historique, sans avoir à choisir un seuil fixe.

Au lieu d'alerter lorsqu'une métrique dépasse une valeur spécifique, telle que 100 ms, alertez lorsqu'elle dépasse un multiple de sa ligne de base historique. Par exemple, alertez lorsqu'une métrique dépasse `1.5x` sa moyenne sur la semaine passée.

Les seuils relatifs sont utiles pour les métriques dont les valeurs normales varient entre les services, les hôtes ou d'autres groupes, ou changent progressivement au fil du temps. Ils offrent une alternative aux seuils statiques et à la détection d'anomalies lorsque vous souhaitez détecter un degré de changement connu.

## Fonctionnement des seuils relatifs {#how-relative-thresholds-work}

Un seuil relatif compare deux valeurs :

- **Valeur actuelle** : la valeur de la métrique calculée sur la fenêtre d'évaluation du moniteur, telle que la moyenne sur les 5 dernières minutes.
- **Seuil historique** : un seuil calculé à partir de données de métriques historiques et multiplié par un facteur.

Par exemple, configurez un moniteur pour alerter lorsque :

`Average over the last 5 minutes > 1.5x the average over the last week`

Si la latence moyenne historique des requêtes d'un service est de 200 ms, son seuil d'alerte est de 300 ms. Si la moyenne historique augmente plus tard à 250 ms, son seuil d'alerte devient 375 ms.

Contrairement à un seuil statique, le seuil s'adapte au comportement historique de la métrique.

### Ligne de base historique {#historical-baseline}

Le seuil historique est calculé en utilisant une agrégation sur une fenêtre temporelle plus longue. L'agrégation et la fenêtre temporelle déterminent la manière dont la ligne de base réagit au comportement passé.

Les seuils relatifs prennent en charge des fenêtres historiques allant de 1 semaine à 6 mois.

Les seuils historiques sont recalculés quotidiennement à minuit UTC. Le seuil calculé reste constant entre les mises à jour, tandis que le moniteur continue d'évaluer les valeurs actuelles des métriques à sa fréquence d'évaluation configurée.

Le recalcul quotidien fournit une ligne de base stable qui s'adapte aux changements à long terme sans réagir immédiatement à chaque fluctuation à court terme.

### Moniteurs groupés {#grouped-monitors}

Pour les moniteurs groupés par dimensions telles que `service`, `host` ou `region`, Datadog calcule un seuil historique distinct pour chaque groupe.

Par exemple, un moniteur groupé par `service` pourrait avoir les valeurs suivantes :

| Service | Moyenne historique | Multiplicateur | Seuil d'alerte |
|---|---:|---:|---:|
| Service A | 100 ms | `1.5x` | 150 ms |
| Service B | 400 ms | `1.5x` | 600 ms |
| Service C | 800 ms | `1.5x` | 1 200 ms |

Chaque service est évalué indépendamment par rapport à son propre seuil.

Les seuils par groupe permettent à un seul moniteur de couvrir des services ayant des caractéristiques de fonctionnement normal différentes sans nécessiter de seuils statiques distincts.

## Configurer un seuil relatif {#configure-a-relative-threshold}

Pour configurer un seuil relatif :

1. Créez ou modifiez un [moniteur de métrique][1].
2. Définissez la métrique et sa fenêtre d'évaluation.
3. Dans les conditions d'alerte, sélectionnez un seuil relatif.
4. Sélectionnez l'agrégation de seuil et la fenêtre de rétrospection.
5. Définissez un multiplicateur. Utilisez un multiplicateur supérieur à un pour détecter les augmentations, ou inférieur à un pour détecter les baisses.
6. Configurez éventuellement un seuil de récupération.
7. Vérifiez les seuils calculés dans le graphique de prévisualisation avant d'enregistrer.

### Syntaxe de requête {#query-syntax}

Les seuils relatifs sont pris en charge dans les moniteurs de métriques utilisant des requêtes Formulas and Functions.

La requête du moniteur utilise `threshold` comme espace réservé pour le seuil calculé :

```text
formula("query1").rollup("avg").last("5m") > threshold
```

Le seuil historique est défini dans `options.thresholds.critical_query` :

```text
formula("query1").rollup("avg").last("1w").multiplier(1.5)
```

La requête historique a la structure suivante :

```text
formula("<EXPRESSION>").rollup("<AGGREGATION>").last("<WINDOW>").multiplier(<FACTOR>)
```

- `formula` : Une formule faisant référence aux variables de requête de métrique. Les formules peuvent contenir des expressions arithmétiques.
- `rollup` : L'agrégation utilisée pour calculer la valeur historique, telle que `avg` ou `percentile`. La requête du moniteur et la requête historique peuvent utiliser des agrégations différentes.
- `last` : La fenêtre de rétrospection historique, telle que `1w` ou `1mo`.
- `multiplier` : Un multiplicateur numérique appliqué à la valeur historique agrégée. Requis pour la requête de seuil d'alerte.

Le multiplicateur s'applique au résultat de l'agrégation historique, plutôt qu'aux points de données individuels. Pour un seuil `1.5x`, utilisez `.multiplier(1.5)` dans la requête.

Le multiplicateur d'alerte doit être supérieur à zéro, ne doit pas être égal à `1x` et ne doit pas comporter plus de deux décimales.

Définissez la requête de récupération facultative dans `options.thresholds.critical_recovery_query` en utilisant la même syntaxe que `options.thresholds.critical_query`. Le multiplicateur de récupération est facultatif. S'il est défini, il doit être strictement compris entre `1x` et le multiplicateur d'alerte.

### Exemples d'API {#api-examples}

#### Alerte sur une augmentation {#alert-on-an-increase}

L'exemple suivant déclenche une alerte lorsque la durée moyenne des jobs sur 5 minutes dépasse `1.5x` sa moyenne hebdomadaire historique, regroupée par job.

```json
{
  "name": "Job duration above historical baseline",
  "type": "query alert",
  "query": "formula(\"query1\").rollup(\"avg\").last(\"5m\") > threshold",
  "message": "Job duration is above its historical baseline.",
  "options": {
    "thresholds": {
      "critical_query": "formula(\"query1\").rollup(\"avg\").last(\"1w\").multiplier(1.5)",
      "critical_recovery_query": "formula(\"query1\").rollup(\"avg\").last(\"1w\").multiplier(1.2)"
    },
    "variables": [
      {
        "name": "query1",
        "data_source": "metrics",
        "query": "avg:example.job.duration{env:prod} by {job}"
      }
    ]
  }
}
```

Remplacez `example.job.duration` par votre métrique.

Dans cet exemple :

- Le moniteur passe en `ALERT` lorsque la durée moyenne actuelle dépasse `1.5x` la moyenne hebdomadaire historique.
- Le moniteur se rétablit lorsque la moyenne actuelle atteint ou passe sous `1.2x` la moyenne hebdomadaire historique.
- Chaque job possède son propre seuil calculé.

#### Alerte sur une baisse {#alert-on-a-drop}

L'exemple suivant déclenche une alerte lorsque le débit moyen du service sur 15 minutes tombe en dessous de `0.5x` sa moyenne hebdomadaire historique, regroupé par service. Utilisez `< threshold` dans la requête du moniteur pour une alerte de baisse.

```json
{
  "name": "Service throughput below historical baseline",
  "type": "query alert",
  "query": "formula(\"query1\").rollup(\"avg\").last(\"15m\") < threshold",
  "message": "Service throughput is below its historical baseline.",
  "options": {
    "thresholds": {
      "critical_query": "formula(\"query1\").rollup(\"avg\").last(\"1w\").multiplier(0.5)",
      "critical_recovery_query": "formula(\"query1\").rollup(\"avg\").last(\"1w\").multiplier(0.9)"
    },
    "variables": [
      {
        "name": "query1",
        "data_source": "metrics",
        "query": "avg:example.service.throughput{env:prod} by {service}"
      }
    ]
  }
}
```

Remplacez `example.service.throughput` par votre métrique.

Dans cet exemple :

- Le moniteur passe en `ALERT` lorsque le débit moyen sur 15 minutes tombe en dessous de `0.5x` la moyenne hebdomadaire historique.
- Le moniteur se rétablit lorsque la moyenne actuelle atteint ou dépasse `0.9x` la moyenne hebdomadaire historique.
- Chaque service possède son propre seuil calculé.

Consultez la [Monitors API][2] pour découvrir d'autres options de configuration.

### Requêtes de centile {#percentile-queries}

Les seuils relatifs prennent en charge les agrégations de centile sur les [métriques de distribution][6] avec les centiles activés. Choisissez l'agrégation pour la fenêtre d'évaluation du moniteur indépendamment de l'agrégation pour la fenêtre historique.

Pour une variable de métrique telle que `p95:example.request.duration{env:prod} by {service}` :

- Le préfixe `p95:` dans la variable de métrique définit le rang de centile, dans ce cas le 95e centile.
- `.rollup("percentile")` calcule ce centile à partir des données de distribution dans la fenêtre spécifiée par `.last(...)`.
- `.rollup("avg")` calcule la moyenne des valeurs de la série temporelle de la requête sur cette fenêtre. Avec une variable `p95:`, il s'agit de la moyenne des valeurs p95 de la série temporelle.

**Remarque :** Une moyenne de valeurs p95 et un p95 calculé à partir des données de distribution de la fenêtre complète peuvent différer. L'utilisation de `.rollup("avg")` avec une variable `p95:` ne remplace pas la variable par `avg:`.

Les exemples suivants utilisent la même variable `p95:` pour les deux fenêtres. Chaque service possède son propre seuil, et le multiplicateur `1.5x` s'applique après l'agrégation historique.

| Comparaison | Valeur actuelle sur 5 minutes | Seuil historique sur 1 semaine |
|---|---|---|
| Centile vs centile | p95 des données de distribution | `1.5x` le p95 des données de distribution |
| Centile vs moyenne | p95 des données de distribution | `1.5x` la moyenne des valeurs de la série temporelle p95 |
| Moyenne vs centile | Moyenne des valeurs de la série temporelle p95 | `1.5x` le p95 des données de distribution |

Remplacez `example.request.duration` par une métrique de distribution pour laquelle les centiles sont activés.

{{< tabs >}}
{{% tab "Centile vs centile" %}}

Alerter lorsque le p95 de la durée des requêtes sur 5 minutes dépasse `1.5x` le p95 hebdomadaire historique.

```json
{
  "name": "Request duration p95 above historical p95",
  "type": "query alert",
  "query": "formula(\"query1\").rollup(\"percentile\").last(\"5m\") > threshold",
  "message": "Request duration p95 is above its historical baseline.",
  "options": {
    "thresholds": {
      "critical_query": "formula(\"query1\").rollup(\"percentile\").last(\"1w\").multiplier(1.5)"
    },
    "variables": [
      {
        "name": "query1",
        "data_source": "metrics",
        "query": "p95:example.request.duration{env:prod} by {service}"
      }
    ]
  }
}
```

{{% /tab %}}
{{% tab "Centile vs moyenne" %}}

Alerter lorsque le p95 de la durée des requêtes sur 5 minutes dépasse `1.5x` la moyenne des valeurs de la série temporelle p95 de la semaine précédente.

```json
{
  "name": "Request duration p95 above historical average of p95",
  "type": "query alert",
  "query": "formula(\"query1\").rollup(\"percentile\").last(\"5m\") > threshold",
  "message": "Request duration p95 is above its historical baseline.",
  "options": {
    "thresholds": {
      "critical_query": "formula(\"query1\").rollup(\"avg\").last(\"1w\").multiplier(1.5)"
    },
    "variables": [
      {
        "name": "query1",
        "data_source": "metrics",
        "query": "p95:example.request.duration{env:prod} by {service}"
      }
    ]
  }
}
```

{{% /tab %}}
{{% tab "Moyenne vs centile" %}}

Alerter lorsque la moyenne des valeurs de la série temporelle du p95 de la durée des requêtes sur 5 minutes dépasse `1.5x` le p95 hebdomadaire historique.

```json
{
  "name": "Average request duration p95 above historical p95",
  "type": "query alert",
  "query": "formula(\"query1\").rollup(\"avg\").last(\"5m\") > threshold",
  "message": "Average request duration p95 is above its historical baseline.",
  "options": {
    "thresholds": {
      "critical_query": "formula(\"query1\").rollup(\"percentile\").last(\"1w\").multiplier(1.5)"
    },
    "variables": [
      {
        "name": "query1",
        "data_source": "metrics",
        "query": "p95:example.request.duration{env:prod} by {service}"
      }
    ]
  }
}
```

{{% /tab %}}
{{< /tabs >}}

## Limitations {#limitations}

Les seuils relatifs présentent les restrictions suivantes :

| Restriction | Description |
|---|---|
| Types de moniteurs | Pris en charge pour les moniteurs de métriques utilisant des requêtes Formulas and Functions. |
| Fenêtre historique | Doit être comprise entre 1 semaine et 6 mois et être au moins aussi longue que la fenêtre d'évaluation du moniteur. |
| Types de seuils | Prend en charge les requêtes de seuil critique et les requêtes de seuil de récupération critique. Les seuils d'avertissement relatifs ne sont pas pris en charge dans cette version Preview. |
| Seuils statiques | Les seuils relatifs et statiques ne peuvent pas être combinés dans le même moniteur. |
| Résultat de la requête | La requête de seuil doit produire un seuil numérique pour chaque groupe correspondant pouvant être comparé à la valeur évaluée actuelle. |
| Données historiques | Des données historiques suffisantes doivent être disponibles pour calculer le seuil d'un groupe. |
| Fréquence de mise à jour | Les seuils historiques sont recalculés quotidiennement plutôt qu'à chaque évaluation du moniteur. |

La requête du moniteur et la requête historique doivent produire des résultats compatibles pour permettre la comparaison. Si Datadog ne peut pas calculer un seuil historique pour un groupe, le moniteur ne peut pas effectuer la comparaison pour ce groupe. Par exemple, un groupe peut ne pas avoir de données historiques correspondantes.

Lorsque les données historiques ne sont pas disponibles, les [No data settings][3] du moniteur déterminent comment l'absence de résultat évaluable est traitée.

## Cas d'utilisation des seuils relatifs {#use-cases-for-relative-thresholds}

Utilisez des seuils relatifs pour détecter un changement significatif par rapport à une ligne de base établie. Le changement attendu doit pouvoir être exprimé sous forme de ratio.

{{% collapse-content title="Détecter les régressions de performance" level="h3" expanded=false %}}

Surveillez des métriques telles que la latence des requêtes, la durée de traitement ou le temps de traitement en file d'attente.

Par exemple, déclenchez une alerte lorsque le temps d'exécution d'un job dépasse `1.5x` sa moyenne historique. Un moniteur groupé unique détecte les régressions sur des jobs ayant des temps d'exécution différents.

{{% /collapse-content %}}

{{% collapse-content title="Surveiller les ressources avec des lignes de base différentes" level="h3" expanded=false %}}

Surveillez un parc de services ou d'hôtes sans choisir de seuils individuels pour chaque ressource.

Par exemple, un service peut normalement consommer 10 % de CPU tandis qu'un autre en consomme 60 %. Un seuil relatif peut identifier les augmentations par rapport au comportement normal de chaque service en utilisant un seul moniteur groupé.

{{% /collapse-content %}}

{{% collapse-content title="Surveiller les charges de travail qui augmentent avec le temps" level="h3" expanded=false %}}

Surveillez les métriques où la valeur attendue augmente ou diminue progressivement à mesure qu'une entreprise ou un service évolue.

Par exemple, déclenchez une alerte lorsque la durée d'un job de traitement de données planifié régulièrement dépasse `1.5x` sa moyenne historique.

Comme le seuil s'adapte au fil du temps, vous n'avez pas besoin d'ajuster de manière répétée un seuil statique à mesure que les conditions normales d'exploitation changent.

{{% /collapse-content %}}

## Alternatives aux seuils relatifs {#alternatives-to-relative-thresholds}

Un seuil relatif compare les valeurs actuelles à une ligne de base historique agrégée qui est mise à jour une fois par jour. Cette approche fonctionne mal lorsqu'une métrique a un point de défaillance fixe, une ligne de base proche de zéro, de fortes tendances récurrentes, un historique limité ou une plage attendue qui change plus d'une fois par jour. Les sections suivantes décrivent chaque cas et recommandent une alternative.

{{% collapse-content title="Métriques avec une limite absolue connue" level="h3" expanded=false %}}

Si une métrique a une limite de défaillance claire, utilisez un seuil statique.

Par exemple, déclencher une alerte lorsque l'utilisation du disque dépasse 90 % est généralement plus approprié que de le faire lorsqu'elle dépasse `1.5x` sa moyenne historique.

Un seuil relatif peut augmenter parallèlement à une dégradation persistante, ce qui risque d'intégrer une valeur anormale à la ligne de base.

{{% /collapse-content %}}

{{% collapse-content title="Lignes de base proches de zéro" level="h3" expanded=false %}}

Les comparaisons relatives peuvent être trompeuses lorsque les valeurs historiques sont nulles ou faibles.

Par exemple, passer d'une erreur par heure à trois erreurs par heure représente une augmentation de 200 %, mais pourrait ne pas constituer un incident significatif.

Envisagez d'utiliser un seuil absolu lorsque de faibles changements dans des métriques à faible volume ne devraient pas déclencher d'alertes.

{{% /collapse-content %}}

{{% collapse-content title="Métriques avec une saisonnalité quotidienne ou hebdomadaire" level="h3" expanded=false %}}

Les seuils relatifs agrègent les données historiques sur une période plus longue plutôt que de modéliser le comportement attendu pour une heure de la journée ou un jour de la semaine particulier.

Par exemple, le volume de requêtes peut être systématiquement plus faible pendant la nuit que pendant les heures de bureau. Comparer le trafic nocturne à la moyenne d'une semaine entière pourrait produire des alertes indésirables.

Pour les métriques présentant de fortes tendances récurrentes, envisagez un [moniteur de détection d'anomalies][4] ou une [alerte de changement][5].

{{% /collapse-content %}}

{{% collapse-content title="Groupes de courte durée ou données éparses" level="h3" expanded=false %}}

Les seuils relatifs nécessitent suffisamment de données historiques pour calculer une ligne de base significative.

Les nouveaux services, les ressources temporaires ou les métriques dont les données sont transmises peu fréquemment peuvent ne pas disposer de suffisamment d'observations historiques. Cela peut empêcher l'évaluation ou produire des lignes de base qui ne représentent pas fidèlement le comportement normal.

Pour ces cas, envisagez un seuil statique ou un moniteur conçu en fonction de la fréquence attendue des données.

{{% /collapse-content %}}

{{% collapse-content title="Plages attendues qui changent continuellement" level="h3" expanded=false %}}

Les seuils historiques sont mis à jour quotidiennement et sont destinés à détecter les écarts par rapport au comportement à plus long terme.

Si la plage attendue doit s'adapter continuellement aux conditions changeantes, envisagez une autre méthode de détection, telle que la détection d'anomalies.

{{% /collapse-content %}}

[1]: /fr/monitors/types/metric/
[2]: /fr/api/latest/monitors/#create-a-monitor
[3]: /fr/monitors/configuration/?tab=thresholdalert#no-data
[4]: /fr/monitors/types/anomaly/
[5]: /fr/monitors/types/change-alert/
[6]: /fr/metrics/distributions/#enabling-advanced-query-functionality