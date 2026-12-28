---
aliases:
- /fr/metrics/otlp
description: Comprenez comment les types de métriques OTLP (sommes, jauges, histogrammes,
  résumés) correspondent aux types de métriques Datadog.
further_reading:
- link: metrics/distributions
  tag: Documentation
  text: En savoir plus sur les distributions
- link: opentelemetry/
  tag: Documentation
  text: En savoir plus sur OpenTelemetry
- link: /opentelemetry/guide/otlp_delta_temporality/
  tag: Guide
  text: Production de métriques à temporalité delta avec OpenTelemetry
title: Metrics Types OTLP
---
## Présentation {#overview}

Le Datadog Agent et le collecteur OpenTelemetry peuvent ingérer des métriques au format OpenTelemetry (OTLP), qui peuvent être produites par des applications instrumentées avec OpenTelemetry.

Le Datadog Agent et le collecteur OpenTelemetry prennent en charge les types de métriques OTLP suivants :
- Sommes
- Jauges
- Histogrammes
- Résumés

Ces types de métriques OTLP sont mappés aux types de métriques Datadog :

- COUNT
- GAUGE
- DISTRIBUTION
- HISTOGRAM (Explicit, Exponential)

Une seule métrique OTLP peut être mappée à plusieurs métriques Datadog avec un suffixe indiquant leur signification.

**Remarque** : OpenTelemetry fournit des instruments d'API de métriques (`Gauge`, `Counter`, `UpDownCounter`, `Histogram`, etc.), dont les mesures peuvent être exportées en tant que métriques OTLP (Somme, Jauge, Histogramme). D'autres sources de métriques OTLP sont possibles. Les applications et les bibliothèques peuvent permettre une personnalisation des métriques OTLP qu'elles produisent. Lisez la documentation de votre SDK OpenTelemetry ou de votre application produisant des métriques OTLP pour comprendre les métriques OTLP produites et comment les personnaliser.

**Remarque** : Le protocole OpenTelemetry prend en charge deux manières de représenter les métriques dans le temps : [la temporalité cumulative et delta][2], ce qui affecte les métriques décrites ci-dessous. Définissez la préférence de temporalité de l'implémentation OpenTelemetry sur **DELTA**, car la définir sur CUMULATIVE peut entraîner la perte de certains points de données lors du démarrage de l'application (ou du collecteur). Pour plus d'informations, lisez [Production de métriques à temporalité delta avec OpenTelemetry][3].

## Types de métriques {#metric-types}

### Mappage {#mapping}


{{< tabs >}}
{{% tab "Somme" %}}

Une somme OTLP représente une somme de mesures rapportées sur une fenêtre temporelle. Par exemple, une somme peut être utilisée pour suivre le nombre total de connexions établies vers une base de données ou le nombre total de requêtes vers un endpoint. Les sommes ont deux caractéristiques qui influencent le mappage :

- *Temporalité d'agrégation*, qui peut être cumulative ou delta. Les métriques delta n'ont aucun chevauchement dans leurs fenêtres temporelles, tandis que les métriques cumulatives représentent une fenêtre temporelle à partir d'un point de départ fixe dans le temps.
- *Monotonie*. Les sommes monotones ne diminuent jamais et ne prennent en charge que l'ajout au compte sous-jacent.

Le mappage par défaut est le suivant :
1. Pour les sommes cumulatives monotones, la différence entre des points consécutifs est calculée et rapportée à Datadog en tant que count. Le premier point est stocké mais omis. Pour récupérer la valeur dans la charge utile OTLP, utilisez la [`cumsum` fonction arithmétique][1].
2. Les sommes cumulatives non monotones sont exportées en tant que jauges Datadog.
3. Les sommes delta sont exportées en tant que counts Datadog.

   Si vous combinez ces counts avec des métriques de taux Datadog équivalentes, consultez [Obtenir des vues précises par seconde des counts OpenTelemetry][2].

[1]: /fr/dashboards/functions/arithmetic/#cumulative-sum
[2]: /fr/metrics/open_telemetry/query_metrics/#get-accurate-per-second-views-of-opentelemetry-counts
{{% /tab %}}
{{% tab "Jauge" %}}

Une jauge OTLP représente une valeur échantillonnée à un moment donné. Seule la dernière valeur sur une fenêtre temporelle donnée est incluse dans les métriques OTLP.

Les jauges OTLP sont mappées sur des jauges Datadog, car elles ne fournissent pas de sémantique d'agrégation. Les points de données de jauge, qu'ils soient entiers ou à virgule flottante, sont mappés sur des nombres à virgule flottante dans le format Datadog. 

{{% /tab %}}
{{% tab "Histogramme" %}}

OTLP définit deux types d'histogrammes pour représenter les distributions de valeurs :

- **Histogramme à compartiments explicites** : utilise des limites de compartiments fixes, définies par l'utilisateur ou par défaut par le SDK. Chaque compartiment compte combien de valeurs mesurées se situent dans ses limites. Stocke également la somme, le nombre, ainsi que le minimum/maximum optionnels.
- **Histogramme exponentiel** : utilise des limites de compartiments calculées dynamiquement à partir d'un paramètre d'échelle (`base = 2^(2^(-scale))`), ce qui permet une plage dynamique élevée avec une faible erreur relative. Datadog prend en charge les échelles dans la plage `[-4, 8]`.

Les deux types possèdent une caractéristique qui influence le mappage :

- *Temporalité d'agrégation*, qui peut être cumulative ou delta. Les métriques delta n'ont aucun chevauchement dans leurs fenêtres temporelles, tandis que les métriques cumulatives représentent une fenêtre temporelle à partir d'un point de départ fixe dans le temps.

Le mappage par défaut pour les deux types de temporalité d'histogramme est le suivant :

- **Delta (par défaut et recommandé)** : les histogrammes à compartiments explicites et les histogrammes exponentiels sont ingérés nativement et stockés en conservant leur structure de compartiments d'origine. Les histogrammes dont le décompte est égal à 0 sont ignorés.
- **Cumulatif** : le delta entre des points consécutifs est calculé et rapporté à Datadog en tant que distribution. Les deltas dont le décompte est égal à 0 ne sont pas rapportés.

**Remarque** : consultez [Production de métriques à temporalité delta avec OpenTelemetry][3] pour les instructions de configuration.

Les agrégations de centiles sont calculées directement à partir de la structure native des compartiments. Le minimum et le maximum sont stockés lorsqu'ils sont fournis ; s'ils ne sont pas présents dans les données d'origine, ils sont déduits des limites des compartiments.

[3]: /fr/opentelemetry/guide/otlp_delta_temporality/

{{% /tab %}}
{{% tab "Summary" %}}

Un résumé OTLP est un type hérité qui transmet des informations sur les quantiles d'une population sur une fenêtre temporelle. Les types de résumé OTLP ne sont pas produits par les SDK OpenTelemetry mais peuvent être produits par d'autres composants pour des raisons de compatibilité ascendante.

`<METRIC_NAME>.sum`
: Somme des valeurs depuis que l'application a commencé à produire la métrique.<br>
**Type dans l'application Datadog**: COUNT

`<METRIC_NAME>.count`
: Nombre de valeurs dans la population. <br>
**Type dans l'application Datadog** : COUNT

`<METRIC_NAME>.quantile`, tagué par `quantile`
: Valeur d'un quantile donné.<br>
**Type dans l'application Datadog** : GAUGE

{{% /tab %}}
{{< /tabs >}}

### Mappage d'attributs {#attribute-mapping}

OTLP prend en charge deux types d'attributs : les attributs au niveau du point de données et les attributs de ressource. Ces attributs peuvent suivre les conventions sémantiques d'OpenTelemetry et avoir une sémantique bien connue.

Le Datadog Agent et l'ingestion OTLP de Datadog mappent les attributs au niveau du point de données en tant que tags. Les attributs de ressource qui suivent les conventions sémantiques d'OpenTelemetry sont mappés vers les conventions Datadog équivalentes si elles existent.

Pour ajouter tous les attributs de ressource en tant que tags lors de l'utilisation de l'exportateur OTLP HTTP du Collector, configurez `resource_attributes_as_tags` dans l'[`dd-otel-metric-config`en-tête ][6].

### Exemple {#example}

{{< tabs >}}
{{% tab "Somme" %}}

Supposons que vous utilisiez un instrument compteur OpenTelemetry dans une seule application. Par défaut, cet instrument exporte des métriques de type somme cumulative **monotone**. Le tableau suivant résume le comportement de Datadog :

| Période de collecte | Valeurs du compteur    | Valeur de somme OTLP | Valeur rapportée à Datadog | Type Datadog In-App | Notes                                          |
|-------------------|-------------------|----------------|---------------------------| ------------------- |------------------------------------------------|
| #1                | [1,1,1,2,2,2,3,3] | 15             | Aucune                      |  COUNT              | La valeur de la première période de collecte n'est pas rapportée. |
| #2                | [3,4,1,2]         | 25             | 10                        |  COUNT              | La différence entre les valeurs est rapportée.     |
| #3                | []                | 25             | 0                         |  COUNT              | Aucune nouvelle valeur n'a été signalée au cours de cette période.    |

Supposons que vous utilisiez un instrument OpenTelemetry UpDownCounter dans une seule application, qui, par défaut, exporte des métriques de type somme cumulative. Le tableau suivant résume le comportement de Datadog :

| Période de collecte | Valeurs de l'instrument UpDownCounter | Valeur de somme OTLP | Valeur signalée à Datadog | Type dans l'application Datadog |
|-------------------|----------------------|----------------|---------------------------| ------------------- |
| #1                | [1,1,1,2,2,2,3,3]    | 15             | 15                        | GAUGE               |
| #2                | [3,-4,1,2]           | 17             | 17                        | GAUGE               |
| #3                | [-1]                 | 16             | 16                        | GAUGE               |

{{% /tab %}}
{{% tab "Jauge" %}}

Supposons que vous utilisiez un instrument de jauge OpenTelemetry, `temperature`, dans une seule application.
Le tableau suivant résume le comportement de Datadog :

| Période de collecte | Instrument de jauge | Valeur de jauge OTLP | Valeur signalée à Datadog | Type dans l'application Datadog |
|-------------------|------------------|------------------|---------------------------| ------------------- |
| #1                | 71.5             | 71.5             | 71.5                      | GAUGE               |
| #2                | 72               | 72               | 72                        | GAUGE               |
| #3                | 70               | 70               | 70                        | GAUGE               |

{{% /tab %}}
{{% tab "Histogramme" %}}

Supposons que vous utilisiez un instrument histogramme OpenTelemetry, `request.response_time.histogram`, à partir de deux serveurs web : `webserver:web_1` et `webserver:web_2`. Supposons que dans une période de collecte donnée, `webserver:web_1` rapporte la métrique avec les valeurs `[1,1,1,2,2,2,3,3]`, et `webserver:web_2` rapporte la même métrique avec les valeurs `[1,1,2]`. Sur cette période de collecte, les cinq agrégations suivantes représentent la distribution statistique globale de toutes les valeurs collectées à partir des deux serveurs web :

| Metric Name                                | Valeur  | Type dans l'application Datadog |
| ------------------------------------------ | ------ | ------------------- |
| `avg:request.response_time.distribution`   | `1.73` | GAUGE               |
| `count:request.response_time.distribution` | `11`   | COUNT               |
| `max:request.response_time.distribution`   | `3`    | GAUGE               |
| `min:request.response_time.distribution`   | `1`    | GAUGE               |
| `sum:request.response_time.distribution`   | `19`   | COUNT               |

[En savoir plus sur les distributions][1] pour comprendre comment configurer d'autres agrégations.

Sinon, si vous utilisez le mode `counters`, que l'indicateur `send_aggregation_metrics` est activé et que les limites des compartiments de l'histogramme sont définies sur `[-inf, 2, inf]`, les métriques suivantes sont rapportées :

| Metric Name                                 | Valeur  | Tags                                | Type dans l'application Datadog |
| ------------------------------------------- | ------ | ------------------------------------| ------------------- |
| `request.response_time.distribution.count`  | `8`    | n/a                                 | COUNT               |
| `request.response_time.distribution.sum`    | `15`   | n/a                                 | COUNT               |
| `request.response_time.distribution.max`    | `3`    | n/a                                 | GAUGE               |
| `request.response_time.distribution.min `   | `1`    | n/a                                 | GAUGE               |
| `request.response_time.distribution.bucket` | `6`    | `lower_bound:-inf`, `upper_bound:2` | GAUGE               |
| `request.response_time.distribution.bucket` | `2`    | `lower_bound:2`, `upper_bound:inf`  | GAUGE               |

[1]: /fr/metrics/distributions
{{% /tab %}}
{{% tab "Summary" %}}

Supposons que vous soumettiez une métrique Summary OTLP héritée, `request.response_time.summary`, depuis un serveur web. Supposons que, pour une période de collecte donnée, le serveur web rapporte la métrique avec les valeurs `[1,1,1,2,2,2,3,3]`. Les métriques suivantes seraient rapportées si les quantiles min, max et médian sont activés :

| Metric Name                                   | Valeur  | Tags                                | Type dans l'application Datadog |
| --------------------------------------------- | ------ | ------------------------------------| ------------------- |
| `request.response_time.distribution.count`    | `8`    | n/a                                 | COUNT               |
| `request.response_time.distribution.sum`      | `15`   | n/a                                 | COUNT               |
| `request.response_time.distribution.quantile` | `1`    | `quantile:0`                        | GAUGE               |
| `request.response_time.distribution.quantile` | `2`    | `quantile:0.5`                      | GAUGE               |
| `request.response_time.distribution.quantile` | `3`    | `quantile:1.0`                      | GAUGE               |


{{% /tab %}}
{{< /tabs >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /fr/opentelemetry/schema_semantics/hostname/
[2]: https://opentelemetry.io/docs/reference/specification/metrics/data-model/#temporality
[3]: /fr/opentelemetry/guide/otlp_delta_temporality/
[4]: https://www.datadoghq.com/blog/engineering/computing-accurate-percentiles-with-ddsketch/
[5]: /fr/metrics/distributions/
[6]: /fr/opentelemetry/setup/collector_exporter/#dd-otel-metric-config-header