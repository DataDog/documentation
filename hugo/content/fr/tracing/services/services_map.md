---
aliases:
- /fr/tracing/servicemap
- /fr/tracing/visualization/services_map/
description: La Service Map visualise les données collectées par Datadog APM.
further_reading:
- link: /tracing/trace_collection/
  tag: Documentation
  text: Découvrir comment configurer le tracing d'APM avec votre application
- link: https://www.datadoghq.com/blog/service-map/
  tag: Blog
  text: Présentation de la Service Map dans Datadog
- link: https://www.datadoghq.com/videos/dash-keynote-creating-context-with-service-maps/
  tag: Blog
  text: Créer du contexte avec les Service Maps (Datadog + Airbnb)
title: Service Map
---
La Service Map décompose votre application en tous les [services][1] qui la composent et représente les dépendances observées entre ces services en temps réel, afin que vous puissiez identifier les goulots d'étranglement et comprendre comment les données circulent dans votre architecture.

{{< img src="tracing/visualization/services_map/service_map_overview_3.png" alt="Vue d'ensemble de la Service Map" >}}

## Configuration {#setup}

La Service Map visualise les données collectées par Datadog APM et RUM. Aucune configuration n'est requise pour afficher les [services][1].

## Utilisations possibles {#ways-to-use-it}

La Service Map fournit une vue d'ensemble de vos services et de leur état de santé. Cela permet de réduire le bruit et d'isoler les zones problématiques. De plus, vous pouvez accéder à d'autres données de télémétrie collectées par Datadog directement depuis cette vue.

## Identifier les dépendances d'un service {#identifying-a-services-dependencies}

La Service Map fournit une vue d'ensemble complète des dépendances d'un service, y compris celles situées dans différents environnements. Par exemple, même si votre service n'est déployé que dans l'environnement `prod`, la carte révèle ses connexions aux services dans `staging` (et d'autres environnements). 

## Regroupement par équipe ou par application {#grouping-by-team-or-application}

La Service Map peut être regroupée par équipe ou par application pour offrir une vision claire de la responsabilité des services et des dépendances des applications. Ceci est particulièrement utile car cela permet de visualiser une architecture de microservices complexe à un niveau plus granulaire pour aider les organisations à accéder rapidement aux informations dont elles ont besoin. 

## Filtrer ou changer de périmètre {#filtering-versus-changing-scopes}

La Service Map peut être filtrée à l'aide de facettes ou d'une recherche approximative sur les noms des services. Les facettes sont des tags que Datadog applique automatiquement aux données de service, et incluent le type de service (par exemple, serveur web, base de données, cache), l'heure du dernier déploiement ou le statut du moniteur. Le filtrage est particulièrement utile dans un environnement de microservices comptant des centaines ou des milliers de nœuds. Les services peuvent également être filtrés par statut d'incident pour identifier ceux impliqués dans un incident en cours ou résolu et extraire des informations clés de la page de service associée, notamment les données d'incident, les ressources et les informations sur Datadog Teams. De plus, vous pouvez limiter le périmètre de la Service Map à une période précise, ce qui vous aide à suivre l'évolution de votre architecture.

Les services sont également définis selon un périmètre déterminé par `env` et, éventuellement, par un [Second Primary Tag][3]. L'utilisation des menus déroulants pour sélectionner un périmètre différent génère une carte entièrement différente composée des services inclus dans ce périmètre. Ces services ne peuvent pas appeler ou être appelés par des services dans d'autres environnements.

## Inspection {#inspection}

Le survol d'un service le met en surbrillance et affiche son trafic de requêtes sous forme de lignes animées pour mieux montrer le sens de circulation.

{{< img src="tracing/visualization/services_map/servicemap-anim.mp4" alt="Service Map" video="true" width="90%" >}}

Cliquez sur un service pour pouvoir l'inspecter. Cela isole le service et affiche l'origine des requêtes provenant d'autres services, ainsi que les requêtes de données envoyées par ce service à d'autres services. En général, les services situés à gauche sont plus proches de vos clients, et ceux situés à droite sont plus susceptibles d'être des causes profondes.

Sur la page d'inspection, vous pouvez inspecter chaque nœud et naviguer dans la Service Map, une dépendance à la fois.

{{< img src="tracing/visualization/services_map/servicemap.png" alt="Service Map" style="width:90%;">}}

Un nœud est réduit lorsqu'il y a deux services dans le filtre (appliqué via la barre de recherche ou les facettes) qui sont connectés par un ou plusieurs services ne figurant pas dans le filtre.

{{< img src="tracing/visualization/services_map/service_map_collapsed.png" alt="Nœud réduit de la Service Map" style="width:50%;">}}

## Le tag « service » {#the-service-tag}

Cliquer sur un service révèle des options de filtrage supplémentaires :

{{< img src="tracing/visualization/services_map/service_map_inspect_menu_2.png" alt="Tag de la Service Map" style="width:40%;">}}

Le tag service a une signification particulière dans Datadog et est utilisé à la fois pour identifier les services APM et pour les lier à d'autres parties du produit.

La capture d'écran suivante montre une requête de dashboard pour `service:fse-auto-process`. Ceci est tagué automatiquement par l'APM.

{{< img src="tracing/visualization/services_map/servicedash.png" alt="Dashboard de la Service Map" style="width:90%;">}}

L'utilisation de ce tag sur votre Hostmap ou vos logs avec la même clé permet à Datadog de relier les applications aux logs, à l'infrastructure ou aux métriques métier personnalisées. Dans le menu de visualisation ci-dessus, chaque option permet de basculer vers la vue appropriée des données collectées dans le périmètre de votre `service`.

{{< img src="tracing/visualization/services_map/servicemaptags.png" alt="Tags de la Service Map" style="width:80%;">}}

De plus, les monitors peuvent être tagués par service dans la section {{< ui >}}Say what's happening{{< /ui >}}. Cela vous permet d'associer des monitors pour n'importe quelle métrique, y compris des métriques métier personnalisées, à vos services. Le statut des monitors est exposé directement sur la Service Map.

{{< img src="tracing/visualization/services_map/servicemon.png" alt="Monitor de la Service Map" style="width:90%;">}}

## Fraîcheur et signification des données {#data-freshness-and-meaning}

### Nœuds et arêtes {#nodes-and-edges}

Les nœuds représentent les services exactement tels qu'ils sont instrumentés dans APM et correspondent à ceux de votre [Catalog][4]. Les arêtes représentent les appels agrégés d'un service à un autre. Ces interactions sont affichées sur le graphique en flammes pour chaque [trace][5] individuelle.

Les nouveaux services ou connexions apparaissent quelques instants après leur instrumentation et disparaissent automatiquement si aucune trace correspondante n'est détectée pendant 30 jours. Vous pouvez effectuer une requête sur n'importe quelle Service Map pour afficher les nœuds qui contiennent des données au cours des 30 derniers jours. Les nœuds n'apparaissent dans le graphique que s'ils contiennent des données au cours de la période sélectionnée.

{{< img src="tracing/visualization/services_map/servicenodes.mp4" alt="Nœuds de la Service Map" video="true" width="90%">}}

### Couleur {#color}

Les bordures des nœuds de service sont rouges ou jaunes selon leur état Service Health respectif. [Service Health][7] consolide les signaux provenant des anomalies Watchdog, des monitors de paging et des incidents en un seul état de santé pour chaque service. Utilisez Service Health pour identifier rapidement les services qui nécessitent une attention immédiate.

### Disponibilité {#availability}

La Service Map est générée à partir de traces complètes qui incluent les spans racines. Lorsque certains spans sont manquants pendant la fenêtre de requête que vous spécifiez, la vue de la carte peut être indisponible pour cette période. Cela peut se produire lorsque des [erreurs de connexion APM][6] surviennent et que des spans sont abandonnés.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tracing/glossary/#services
[3]: /fr/tracing/guide/setting_primary_tags_to_scope/#add-a-second-primary-tag-in-datadog
[4]: https://app.datadoghq.com/services
[5]: /fr/tracing/glossary/#trace
[6]: /fr/tracing/troubleshooting/connection_errors
[7]: /fr/tracing/services/service_page/#service-health