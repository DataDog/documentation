---
description: Utilisez CNM pour détecter la disponibilité des applications
further_reading:
- link: https://www.datadoghq.com/blog/apm-cnm-application-debugging/
  tag: Blog
  text: Dépannez les problèmes d'application avec APM et Cloud Network Monitoring
- link: https://www.datadoghq.com/blog/cnm-best-practices/
  tag: Blog
  text: Bonnes pratiques pour bien démarrer avec Datadog Cloud Network Monitoring
- link: https://www.datadoghq.com/blog/monitor-containers-with-cnm/
  tag: Blog
  text: Comment surveiller les communications réseau des conteneurs et des services
    dans un maillage avec Datadog CNM
title: Détection de la disponibilité des applications à l'aide de Network Insights
---
## Présentation {#overview}

Lorsque les applications dépendent les unes des autres, une connectivité médiocre ou des appels de service lents peuvent entraîner des erreurs et de la latence au niveau de la couche application. Le Cloud Network Monitoring (CNM) de Datadog offre des informations exploitables pour résoudre les problèmes d'application et de réseau en capturant, analysant et corrélant les métriques réseau telles que la latence, la perte de paquets et le débit à travers diverses applications et services.

## Découverte des services et de la connectivité {#discovery-of-services-and-connectivity}

CNM est conçu pour suivre le trafic entre les entités, déterminer quelles ressources communiquent et signaler leur état de santé.

Pour examiner un flux de trafic de base entre des entités, suivez les étapes suivantes :

1. Sur la [page Network Analytics][1], définissez vos filtres déroulants {{< ui >}}View clients as{{< /ui >}} et {{< ui >}}View servers as{{< /ui >}} pour regrouper par balises `service` afin d'examiner un flux de service à service. Ici, vous pouvez observer l'unité de trafic de base : une IP source communiquant via un port vers une IP de destination sur un port.

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_service_service.png" alt="Page d'analyse CNM, regroupement par service à service avec les IP client et serveur mises en évidence">}}

   Chaque ligne agrège 5 minutes de connexions. Bien que vous puissiez reconnaître certaines IP comme des adresses ou des hosts spécifiques, selon votre connaissance du réseau, cela devient difficile avec des réseaux plus vastes et plus complexes. Le niveau d'agrégation le plus pertinent consiste à corréler chaque host ou conteneur associé à ces IP avec des balises dans Datadog, telles que `service`, `availability zone`, `pod` et d'autres, comme le montre l'exemple suivant.

2. Affinez vos résultats de recherche à l'aide de filtres. Par exemple, pour afficher le trafic réseau de tous vos pods `orders-sqlserver*` par host et zone de disponibilité, utilisez le filtre `client_pod_name:orders-sqlserver*` :

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_host_az.png" alt="Page d'analyse Cloud Network Monitoring, regroupement par host et zone de disponibilité pour un nom de pod client spécifique">}}

Cette première étape vous permet de surveiller vos réseaux les plus complexes et de commencer à obtenir des informations sur les connexions entre les endpoints de votre environnement, tels que les VM, les conteneurs, les services, les régions cloud et les centres de données.

### Suivi des dépendances de service à service {#service-to-service-dependency-tracking}

CNM suit les dépendances entre les services, ce qui est essentiel pour garantir les performances du système. Il permet de vérifier les connexions importantes et met en évidence les volumes de trafic, garantissant que toutes les dépendances critiques sont opérationnelles.

Par exemple, une cause possible de latence de service pourrait être un trafic trop important dirigé vers un endpoint de destination, submergeant sa capacité à traiter efficacement les requêtes entrantes.

Pour analyser la cause de la latence de service, suivez les étapes suivantes :

1. Sur la page [Network Analytics][1], agrégez le trafic par `service` et filtrez pour la région cloud où vous pourriez remarquer des alertes ou une latence de service. Cette vue affiche tous les chemins de dépendance de service à service au sein de cette région. 

2. Triez le tableau des dépendances en fonction des retransmissions ou de la latence, afin d'identifier les connexions présentant la dégradation de performance la plus significative. Par exemple, si vous remarquez un nombre inhabituellement élevé de connexions TCP établies parallèlement à des pics de retransmissions et de latence, cela peut indiquer que la source submerge l'infrastructure de destination avec des requêtes.

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_service_region_retransmits.png" alt="Page d'analyse CNM, regroupement par service et région pour une région cloud spécifique">}}

3. Cliquez sur l'un des chemins de trafic sur cette page pour ouvrir le panneau latéral. Le panneau latéral fournit une télémétrie plus détaillée pour vous aider à déboguer davantage vos dépendances réseau. 

4. Dans la vue du panneau latéral, vérifiez l'onglet {{< ui >}}Flows{{< /ui >}} pour déterminer si le protocole de communication est TCP ou UDP, et examinez des métriques telles que le RTT, Jitter et les paquets envoyés et reçus. Si vous enquêtez sur un nombre élevé de retransmissions, ces informations peuvent vous aider à en identifier la cause.

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_sidepanel_flows.png" alt="Panneau latéral d'un flux de trafic, mettant en évidence l'onglet Flows">}}

## Aperçu du trafic réseau {#insight-into-network-traffic}

Datadog CNM consolide les traces distribuées, les logs et les données d'infrastructure pertinents dans une vue unique, vous permettant d'identifier et de retracer les problèmes jusqu'à la requête initiale provenant d'une application.

Dans l'exemple ci-dessous, vérifiez l'onglet {{< ui >}}Traces{{< /ui >}} sous Network Analytics pour afficher les traces distribuées des requêtes entre les endpoints source et de destination, ce qui peut vous aider à localiser l'endroit où les erreurs au niveau de l'application se produisent.

Pour déterminer si un problème est lié à l'application ou au réseau, vous pouvez suivre les étapes suivantes :

1. Accédez à [{{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Cloud Network{{< /ui >}} > {{< ui >}}Analytics{{< /ui >}}][1].  
2. Dans les graphiques {{< ui >}}Summary{{< /ui >}}, cliquez sur une ligne de communication qui présente un volume important et un temps RTT élevé :

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_isolate_series.png" alt="Page d'analyse CNM, sélection d'un chemin présentant une valeur RTT Time élevée">}}

3. Cliquez sur {{< ui >}}Isolate this series{{< /ui >}}. Cela ouvre une page qui vous permet d'observer le trafic réseau uniquement sur cette ligne de communication.
4. Sur cette page, cliquez sur l'un des chemins de communication réseau, puis cliquez sur l'onglet {{< ui >}}Flows{{< /ui >}} pour observer le temps RTT :

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_sidepanel_rtt.png" alt="Panneau latéral CNM, mettant en évidence la colonne RTT time">}}

   Sur cette page, CNM corrèle la métrique réseau du temps d'aller-retour (RTT) avec la latence des requêtes d'application, pour aider à identifier si le problème est lié au réseau ou à l'application. Dans cet exemple particulier, observez que le temps RTT est légèrement élevé mais a diminué au fil du temps et nécessite une enquête plus approfondie.  
     
5. Sur cette même page, cliquez sur l'onglet {{< ui >}}Traces{{< /ui >}} et examinez la colonne {{< ui >}}Duration{{< /ui >}} : 

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_traces_duration.png" alt="Panneau latéral CNM, mettant en surbrillance l'onglet Traces et la colonne de durée">}}

   Observez que, bien que la latence réseau (RTT) soit élevée, la latence de la requête d'application (Duration) est normale ; dans ce cas, le problème est donc probablement lié au réseau et il n'est pas nécessaire d'examiner le code de l'application. 

   À l'inverse, *si la latence réseau est stable mais que la latence de l'application (Duration) est élevée*, le problème provient probablement de l'application, et vous pouvez explorer les traces au niveau du code en cliquant sur l'un des chemins de service dans l'onglet {{< ui >}}Traces{{< /ui >}} pour trouver la cause première, ce qui vous amène au graphique en flamme APM relatif à ce service :

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_apm_traces.png" alt="Capture d'écran du graphique en flamme APM après avoir cliqué sur un service depuis l'onglet Traces du panneau latéral CNM">}}

### Network Map {#network-map}

La [Network Map][2] de Datadog fournit une représentation visuelle de votre topologie réseau, ce qui permet d'identifier les partitions, les dépendances et les goulots d'étranglement. Elle regroupe les données réseau sur une carte directionnelle, ce qui facilite l'identification des zones problématiques. De plus, elle visualise le trafic réseau entre tout objet balisé dans votre environnement, de `services` à `pods` jusqu'à `cloud regions`.

Pour les réseaux complexes dans de grands environnements conteneurisés, Network Map de Datadog simplifie votre dépannage en utilisant des flèches directionnelles, ou arêtes, pour visualiser les flux de trafic en temps réel entre les conteneurs, les pods et les déploiements, même lorsque les conteneurs changent. Cela vous permet de repérer les inefficacités et les erreurs de configuration. Par exemple, la carte peut révéler si des pods Kubernetes au sein du même cluster communiquent via un contrôleur d'entrée, plutôt que directement entre eux, ce qui indique une erreur de configuration pouvant entraîner une latence accrue. 

Pour identifier s'il pourrait y avoir un problème de communication avec vos pods Kubernetes et leurs services sous-jacents, effectuez les étapes suivantes :

1. Sur la [Network Map][2], réglez la liste déroulante {{< ui >}}View{{< /ui >}} sur `pod_name`, la liste déroulante {{< ui >}}By{{< /ui >}} sur {{< ui >}}Client Availability Zone{{< /ui >}} et la liste déroulante {{< ui >}}Metric{{< /ui >}} sur {{< ui >}}Volume Sent{{< /ui >}} (il s'agit de la [métrique][6] que vous souhaitez voir représentée par vos arêtes) :

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_network_map.png" alt="Page de la Network Map de CNM montrant un exemple de clustering">}}

2. Survolez un nœud pour observer les arêtes (ou flèches directionnelles) afin de visualiser le flux de trafic entre les clusters et les zones de disponibilité. Dans cet exemple particulier, observez qu'il existe des arêtes entre tous vos pods. Si aucune arête n'est présente, cela pourrait indiquer une erreur de configuration.

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_network_map_node.png" alt="Page de la Network Map de CNM montrant un exemple de clustering, mettant en évidence un nœud spécifique">}}

    The edge thickness is associated with the metric chosen from the drop down. In this particular example, a thicker edge is associated with the metric `volume sent`. Optionally, you can also navigate directly back to the [Network Analytics][1] page by clicking on the dotted edge directly to investigate the network connections further.

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_network_map_thicker_edge.png" alt="Page de la Network Map de CNM montrant un exemple de clustering, mettant en évidence une arête plus épaisse">}}

### Maillage de services {#service-mesh}

Les maillages de services comme [Istio][4] aident à gérer la communication entre microservices, mais ajoutent de la complexité à la surveillance en introduisant des couches d'abstraction. Datadog CNM simplifie cette complexité en visualisant les flux de trafic sur les réseaux gérés par Istio et en offrant une visibilité complète sur l'environnement Istio. Datadog surveille des métriques clés telles que la bande passante et les performances des requêtes, enregistre l'état du plan de contrôle et trace les requêtes d'application à travers le maillage.

De plus, Datadog prend en charge la surveillance d'[Envoy][5], en corrélant les données Istio avec le maillage de proxy Envoy. Comme le trafic est acheminé via des sidecars Envoy, Datadog les marque comme des conteneurs, ce qui permet aux utilisateurs d'identifier et de diagnostiquer les problèmes de latence entre les pods et de déterminer s'ils sont liés au maillage de services.

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/service_mesh_edit_2.png" alt="Page de la Network Map de CNM montrant un exemple de maillage de services">}}


## Pour aller plus loin {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/network
[2]: https://app.datadoghq.com/network/map
[3]: https://docs.datadoghq.com/fr/network_monitoring/performance/network_map/#map-clusters
[4]: https://istio.io/
[5]: https://istio.io/latest/docs/ops/deployment/architecture/#envoy
[6]: /fr/network_monitoring/cloud_network_monitoring/network_map/#usage