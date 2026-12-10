---
algolia:
  tags:
  - trace metrics
aliases:
- /fr/tracing/getting_further/metrics_namespace
- /fr/tracing/guide/metrics_namespace
description: Guide complet des métriques de trace APM, incluant l'espace de noms,
  les types (requêtes, erreurs, latence, Apdex) et la façon dont elles sont calculées
  à partir du trafic de l'application.
further_reading:
- link: tracing/trace_pipeline/generate_metrics/
  tag: Documentation
  text: Créez des métriques personnalisées à partir de vos spans ingérés
- link: tracing/trace_collection/
  tag: Documentation
  text: Découvrir comment configurer le tracing d'APM avec votre application
- link: /internal_developer_portal/catalog/
  tag: Documentation
  text: Découvrez et cataloguez les services qui envoient des rapports à Datadog
- link: tracing/services/service_page
  tag: Documentation
  text: En savoir plus sur les services dans Datadog
- link: tracing/services/resource_page
  tag: Documentation
  text: Plonger au cœur des traces et des performances de vos ressources
- link: tracing/trace_explorer/trace_view/
  tag: Documentation
  text: Comprendre comment lire une trace Datadog
title: Métriques de trace
---
## Présentation {#overview}

Les métriques de trace de l'application sont collectées après que vous avez [activé la collecte de traces et instrumenté votre application][1].

{{< img src="tracing/apm_lifecycle/trace_metrics.png" style="width:70%; background:none; border:none; box-shadow:none;" alt="Métriques de trace" >}}

Ces métriques capturent le nombre de requêtes, le nombre d'erreurs et les mesures de latence. Elles sont calculées sur la base de 100 % du trafic de l'application, indépendamment de toute configuration d'[échantillonnage d'ingestion de traces][2]. Assurez-vous d'avoir une visibilité totale sur le trafic de votre application en utilisant ces métriques pour repérer des erreurs potentielles sur un service ou une ressource, et en créant des dashboards, des monitors et des SLO.

**Remarque**: Si vos applications sont instrumentées avec des bibliothèques OpenTelemetry et que l'échantillonnage est configuré au niveau du SDK, les métriques APM sont calculées à partir des données échantillonnées. Pour calculer les métriques APM à partir de l'ensemble du trafic lorsque vous effectuez un échantillonnage dans l'OpenTelemetry Collector, placez le [`span_metrics` connecteur][11] avant tout processeur d'échantillonnage, tel que `tail_sampling`. Le connecteur Datadog permet d'obtenir le même résultat dans les configurations existantes. Pour plus d'informations, consultez [Échantillonnage à l'ingestion avec OpenTelemetry][12].

Les métriques de trace sont générées pour les spans d'entrée de service et certaines opérations selon le langage d'intégration. Par exemple, l'intégration Django produit des métriques de trace à partir de spans représentant diverses opérations (1 span racine pour la requête Django, 1 pour chaque middleware et 1 pour la vue).

L'espace de nommage des [métriques de trace][3] est formaté comme suit :

- `trace.<SPAN_NAME>.<METRIC_SUFFIX>`

Avec les définitions suivantes :

`<SPAN_NAME>`
: Le nom de l'opération ou `span.name` (exemples: `redis.command`, `pylons.request`, `rails.request`, `mysql.query`).

`<METRIC_SUFFIX>`
: Le nom de la métrique (exemples: `hits`, `errors`, `apdex`, `duration`). Consultez la section ci-dessous.

`<TAGS>`
: Balises des métriques de trace ; les balises possibles sont: `env`, `service`, `version`, `resource`, `http.status_code`, `http.status_class`, `rpc.grpc.status_code`(nécessite Datadog Agent v7.65.0+), ainsi que les balises du Datadog Agent (y compris le host et les [balises principales supplémentaires][4]). 
: **Remarque :** Les autres balises définies sur les spans ne sont pas disponibles en tant que balises sur les métriques de traces.

## Suffixe de métrique {#metric-suffix}

### Requêtes {#hits}

`trace.<SPAN_NAME>.hits`
: **Prérequis :** Cette métrique existe pour tout service APM.<br>
**Description :** Représente le nombre de spans créés avec un nom spécifique (par exemple, `redis.command`, `pylons.request`, `rails.request` ou `mysql.query`).<br>
**Type de métrique :** [COUNT][5].<br>
**Balises :** `env`, `service`, `version`, `resource`, `resource_name`, `http.status_code`, `rpc.grpc.status_code`, toutes les balises de host du Datadog Host Agent et les [balises principales supplémentaires][4].

`trace.<SPAN_NAME>.hits.by_http_status`
: **Prérequis :** Cette métrique existe pour les services APM HTTP/WEB si des métadonnées HTTP existent.<br>
**Description :** Représente le nombre de requêtes pour un span donné, ventilé par code de statut HTTP.<br>
**Type de métrique :** [COUNT][5].<br>
**Balises :** `env`, `service`, `version`, `resource`, `resource_name`, `http.status_class`, `http.status_code`, toutes les balises de host du Datadog Host Agent et les [balises principales supplémentaires][4].

### Distribution de latence {#latency-distribution}

`trace.<SPAN_NAME>`
: **Prérequis :** Cette métrique existe pour tout service APM.<br>
**Description :** Représente la distribution de latence pour tous les services, ressources et versions à travers différents environnements et balises principales supplémentaires. **Recommandé pour tous les cas d'utilisation de mesure de latence.**<br>
**Type de métrique :** [DISTRIBUTION][6].<br>
**Balises :** `env`, `service`, `version`, `resource`, `resource_name`, `http.status_code`, `rpc.grpc.status_code`, `synthetics` et [balises principales supplémentaires][4].

### Erreurs {#errors}

`trace.<SPAN_NAME>.errors`
: **Prérequis :** Cette métrique existe pour tout service APM.<br>
**Description :** Représente le nombre d'erreurs pour un span donné.<br>
**Type de métrique :** [COUNT][5].<br>
**Balises :** `env`, `service`, `version`, `resource`, `resource_name`, `http.status_code`, `rpc.grpc.status_code`, toutes les balises de host du Datadog Host Agent et les [balises principales supplémentaires][4].

`trace.<SPAN_NAME>.errors.by_http_status`
: **Prérequis :** Cette métrique existe pour tout service APM.<br>
**Description :** Représente le nombre d'erreurs pour un span donné.<br>
**Type de métrique :** [COUNT][5].<br>
**Balises :** `env`, `service`, `version`, `resource`, `http.status_class`, `http.status_code`, toutes les balises de host du Datadog Host Agent et les [balises principales supplémentaires][4].

### Apdex {#apdex}

`trace.<SPAN_NAME>.apdex`
: **Prérequis :** Cette métrique existe pour tout service APM HTTP ou basé sur le Web.<br>
**Description :** Mesure le score [Apdex][10] pour chaque service Web.<br>
**Type de métrique :** [JAUGE][7].<br>
**Balises :** `env`, `service`, `version`, `resource` / `resource_name`, `synthetics` et [balises principales supplémentaires][4].

## Métriques héritées {#legacy-metrics}

Les métriques suivantes sont conservées à des fins de rétrocompatibilité. Pour tous les cas d'utilisation de mesure de latence, Datadog recommande vivement d'utiliser [les métriques de distribution de latence](#latency-distribution) à la place.

### Durée (héritée) {#duration-legacy}

<div class="alert alert-danger">
<strong>Important : </strong> Les métriques de durée sont conservées uniquement à des fins de rétrocompatibilité. Pour tous les cas d'utilisation de mesure de latence, Datadog recommande vivement d'utiliser <a href="#latency-distribution">les métriques de distribution de latence</a> à la place, car elles offrent une meilleure précision pour les calculs de centiles et l'analyse globale des performances.
</div>

`trace.<SPAN_NAME>.duration`
: **Prérequis :** Cette métrique existe pour tout service APM.<br>
**Description :** Mesure le temps total pour une collection de spans au sein d'un intervalle de temps, y compris les spans enfants vus dans le service de collecte. Pour la plupart des cas d'utilisation, Datadog recommande d'utiliser la [Latency Distribution](#latency-distribution) pour calculer la latence moyenne ou les centiles. Pour calculer la latence moyenne avec des filtres de tags de host, vous pouvez utiliser cette métrique avec la formule suivante : <br>
`sum:trace.<SPAN_NAME>.duration{<FILTER>}.rollup(sum).fill(zero) / sum:trace.<SPAN_NAME>.hits{<FILTER>}.rollup(sum).fill(zero)` <br>
Cette métrique ne prend pas en charge les agrégations de centiles. Lisez la section [Latency Distribution](#latency-distribution) pour plus d'informations. <br>
**Type de métrique :** [JAUGE][7].<br>
**Tags :** `env`, `service`, `resource`, `http.status_code`, tous les tags de host du Datadog Host Agent et [tags principaux supplémentaires][4].

### Durée par (héritée) {#duration-by-legacy}

<div class="alert alert-danger">
<strong>Important : </strong> Les métriques de durée sont conservées uniquement pour assurer la compatibilité descendante. Pour tous les cas d'utilisation de mesure de la latence, Datadog recommande vivement d'utiliser plutôt les <a href="#latency-distribution">métriques Latency Distribution</a>, car elles offrent une meilleure précision pour les calculs de centiles et l'analyse globale des performances.
</div>

`trace.<SPAN_NAME>.duration.by_http_status`
: **Prérequis :** Cette métrique existe pour les services APM HTTP/WEB si les métadonnées HTTP existent.<br>
**Description :** Mesure le temps total pour une collection de spans pour chaque statut HTTP. Plus précisément, il s'agit de la part relative du temps passé par tous les spans sur un intervalle et un statut HTTP donné, y compris le temps passé à attendre les processus enfants.<br>
**Type de métrique :** [JAUGE][7].<br>
**Tags :** `env`, `service`, `resource`, `http.status_class`, `http.status_code`, tous les tags d'host du Datadog Host Agent et [tags principaux supplémentaires][4].

## Impact de l'échantillonnage sur les métriques de trace {#sampling-impact-on-trace-metrics}

Dans la plupart des cas, les métriques de trace sont calculées sur la base de l'ensemble du trafic de l'application. Cependant, avec certaines configurations d'échantillonnage d'ingestion de traces, les métriques ne représentent qu'un sous-ensemble de l'ensemble des requêtes.

### Échantillonnage côté application {#application-side-sampling}

Certains SDK prennent en charge l'échantillonnage côté application, ce qui réduit le nombre de spans avant qu'ils ne soient envoyés au Datadog Agent. Par exemple, le SDK Ruby propose un échantillonnage côté application pour réduire la surcharge de performance. Cependant, cela peut affecter les métriques de trace, car le Datadog Agent a besoin de tous les spans pour calculer des métriques précises. 

Très peu de SDK prennent en charge ce paramètre, et son utilisation est généralement déconseillée.

### Échantillonnage OpenTelemetry {#opentelemetry-sampling}

Les mécanismes d'échantillonnage natifs du SDK OpenTelemetry réduisent le nombre de spans envoyés au collecteur Datadog, ce qui entraîne des métriques de trace échantillonnées et potentiellement inexactes.

### Échantillonnage X-Ray {#x-ray-sampling}

Les spans X-Ray sont échantillonnés avant d'être envoyés à Datadog, ce qui signifie que les métriques de trace pourraient ne pas refléter l'intégralité du trafic.


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tracing/trace_collection/
[2]: /fr/tracing/trace_pipeline/ingestion_mechanisms
[3]: /fr/tracing/glossary/#trace-metrics
[4]: /fr/tracing/guide/setting_primary_tags_to_scope/#add-additional-primary-tags-in-datadog
[5]: /fr/metrics/types/?tab=count#metric-types
[6]: /fr/metrics/types/?tab=distribution#metric-types
[7]: /fr/metrics/types/?tab=gauge#metric-types
[8]: /fr/internal_developer_portal/catalog/#service-types
[9]: /fr/tracing/glossary/#services
[10]: /fr/tracing/guide/configure_an_apdex_for_your_traces_with_datadog_apm/
[11]: /fr/opentelemetry/setup/collector_exporter/#span-metrics-connector
[12]: /fr/opentelemetry/ingestion_sampling/