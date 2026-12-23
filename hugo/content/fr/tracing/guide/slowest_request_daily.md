---
further_reading:
- link: /tracing/guide/alert_anomalies_p99_database/
  tag: 3 min
  text: Alerter sur une latence p99 anormale d'un service de base de données
- link: /tracing/guide/week_over_week_p50_comparison/
  tag: 2 min
  text: Comparer la latence d'un service à celle de la semaine précédente
- link: /tracing/guide/apm_dashboard/
  tag: 4 min
  text: Créer un Dashboard pour suivre et corréler les métriques APM
- link: /tracing/guide/
  tag: ''
  text: Tous les guides
title: Déboguer la trace la plus lente sur l'endpoint le plus lent d'un service web
---
_3 minutes pour terminer_

{{< img src="tracing/guide/slowest_request_daily/slowest_trace_1_cropped.mp4" video="true" alt="Identifier la trace la plus lente et trouver les métriques du host associées" style="width:90%;">}}

Avec Datadog APM, vous pouvez étudier les performances de vos endpoints, identifier les requêtes lentes et rechercher la cause profonde des problèmes de latence. Cet exemple montre la [trace][1] la plus lente de la journée pour un endpoint de paiement e-commerce et comment son exécution est ralentie par une utilisation élevée du processeur.

1. **Ouvrez le [Catalog][2]**.

    Cette page contient une liste de tous les services envoyant des données à Datadog. Notez que vous pouvez rechercher des mots-clés, filtrer par `env-tag` et définir la période.

2. **Recherchez un service web pertinent et actif, puis ouvrez la Service Page**.

    Le service `web-store` est utilisé dans cet exemple car il s'agit du serveur principal de la pile technologique et il contrôle la plupart des appels vers des services tiers.

    {{< img src="tracing/guide/slowest_request_daily/slowest_trace_2_cropped.png" alt="Identifier la trace la plus lente et trouver le goulot d'étranglement qui la provoque" style="width:90%;">}}

    In addition to throughput, latency, and error rate information, the service details page contains a list of Resources (major operations like API endpoints, SQL queries, and web requests) identified for the service.

3. **Triez le tableau Resource par latence p99** et cliquez sur la ressource la plus lente.
    **Note** : si vous ne voyez pas de colonne de latence p99, vous pouvez cliquer sur l'icône en forme de roue dentée {{< ui >}}Change Columns{{< /ui >}} et activer le commutateur pour `p99`.

    La page [Resource][4] contient des métriques de haut niveau sur cette ressource, telles que le débit, la latence, le taux d'erreur et une répartition du temps passé sur chaque service en aval à partir de la ressource. De plus, elle contient les [traces][1] spécifiques qui passent par la ressource et une vue agrégée des [spans][5] qui composent ces traces.

     {{< img src="tracing/guide/slowest_request_daily/slowest_trace_3_cropped.png" alt="Identifier la trace la plus lente et trouver le goulot d'étranglement qui la provoque" style="width:90%;">}}

4. Réglez le filtre temporel sur `1d One Day`. Faites défiler jusqu'au tableau Traces et **triez-le par durée**, survolez la première trace du tableau et cliquez sur {{< ui >}}View Trace{{< /ui >}}

    Il s'agit du graphique en flammes et des informations associées. Ici, vous pouvez voir la durée de chaque étape de la trace et si elle est erronée. Ceci est utile pour identifier les composants lents et ceux sujets aux erreurs. Vous pouvez zoomer, faire défiler et explorer intuitivement le graphique en flammes. Sous le graphique en flammes, vous pouvez voir les métadonnées associées, les Logs et les informations sur le host.

    Le graphique en flammes est un excellent moyen d'identifier précisément la partie de votre pile qui présente des erreurs ou des lenteurs. Les erreurs sont signalées en rouge et la durée est représentée par la longueur horizontale du span, ce qui signifie que les spans les plus longs sont les plus lents. Apprenez-en davantage sur l'utilisation du graphique en flammes dans le [guide Trace View][6].

    Sous le graphique en flammes, vous pouvez voir toutes les balises (y compris les [balises personnalisées][7]). À partir d'ici, vous pouvez également voir les logs associés (si vous avez [connecté Logs à Traces][8]) et consulter les informations sur le host, telles que l'utilisation du processeur et de la mémoire.

    {{< img src="tracing/guide/slowest_request_daily/slowest_trace_4_cropped.png" alt="Identifier la trace la plus lente et trouver le goulot d'étranglement qui la provoque" style="width:90%;">}}

5. Cliquez sur l'onglet {{< ui >}}Host{{< /ui >}} et observez les performances du processeur et de la mémoire du host sous-jacent au moment où il traitait la requête.
6. Cliquez sur {{< ui >}}Open Host Dashboard{{< /ui >}} pour afficher toutes les données pertinentes concernant le host

Datadog APM s'intègre parfaitement aux autres métriques et informations de Datadog, comme les métriques d'infrastructure et les Logs. Le graphique en flammes vous donne accès à ces informations ainsi qu'à toutes les [métadonnées personnalisées][7] que vous envoyez avec vos traces.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tracing/glossary/#trace
[2]: https://app.datadoghq.com/services
[3]: /fr/tracing/glossary/#services
[4]: /fr/tracing/glossary/#resources
[5]: /fr/tracing/glossary/#spans
[6]: /fr/tracing/trace_explorer/trace_view/?tab=spanmetadata
[7]: /fr/tracing/guide/adding_metadata_to_spans/
[8]: /fr/tracing/other_telemetry/connect_logs_and_traces/