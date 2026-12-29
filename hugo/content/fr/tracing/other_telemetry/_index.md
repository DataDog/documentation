---
description: Apprenez à connecter les données APM à la télémétrie collectée par d'autres
  produits Datadog.
further_reading:
- link: /logs/guide/ease-troubleshooting-with-cross-product-correlation/
  tag: Documentation
  text: Diagnostics simplifiés grâce à la mise en corrélation entre produits
- link: https://www.datadoghq.com/blog/link-dbm-and-apm/
  tag: Blog
  text: Corrélez sans effort la télémétrie DBM et APM pour comprendre les performances
    des requêtes de bout en bout
title: Corréler les données APM avec d'autres données de télémétrie
---
La corrélation des données issues de divers produits Datadog fournit un contexte permettant d'estimer l'impact métier et de trouver la cause racine d'un problème en quelques clics. Configurez des connexions entre les données entrantes pour passer rapidement d'une vue à l'autre dans vos explorateurs et vos dashboards.

## Corréler Database Monitoring et les traces {#correlate-database-monitoring-and-traces}

Injectez des ID de trace dans la collecte de données DBM pour corréler les deux sources de données. Affichez les informations sur les bases de données dans APM et les informations APM dans DBM pour obtenir une vue complète et unifiée des performances de votre système. Consultez [Connecter DBM et les traces][4] pour configurer cette connexion.

{{< img src="database_monitoring/dbm_filter_by_calling_service.png" alt="Filtrez vos hosts de base de données par les services APM qui les appellent.">}}


## Corréler les logs et les traces {#correlate-logs-and-traces}

Injectez des ID de trace dans les logs et tirez parti du balisage unifié des services pour trouver les logs précis associés à un service et à une version donnés, ou tous les logs corrélés à une trace observée. Consultez [Connecter les logs et les traces][1] pour configurer cette connexion.

{{< img src="tracing/connect_logs_and_traces/logs-trace-correlation.png" alt="Connectez les logs et les traces" style="width:100%;">}}

## Corréler RUM et les traces {#correlate-rum-and-traces}

Corrélez les données collectées dans les vues front-end avec les traces et les spans back-end en [connectant RUM et les traces][2]. Identifiez les problèmes à tous les niveaux de votre pile technologique et comprenez ce que vivent vos utilisateurs. 

{{< img src="tracing/index/RumTraces.png" alt="Connecter les sessions RUM et les traces" style="width:100%;">}}

## Corréler les tests Synthetic et les traces {#correlate-synthetic-tests-and-traces}

Suivez les données des tests Synthetic en échec jusqu'aux causes racines en examinant les traces associées. [Connectez Synthetics et les traces][3] pour accélérer le dépannage de votre code.

{{< img src="tracing/index/Synthetics.png" alt="Tests Synthetic" style="width:100%;">}}

## Corréler les profils et les traces {#correlate-profiles-and-traces}

Les données de performance du code d'application pour lequel le traçage et le profilage sont activés sont automatiquement corrélées, ce qui vous permet de passer d'un type d'analyse à l'autre pour diagnostiquer et résoudre les problèmes. Vous pouvez passer directement des informations de span aux données de profilage dans l'onglet {{< ui >}}Profiles{{< /ui >}} et trouver les lignes de code précises liées aux problèmes de performance. De même, vous pouvez déboguer les points de terminaison lents et gourmands en ressources directement dans l'interface utilisateur de profilage. 

Lisez [Examiner les traces ou les points de terminaison lents][5] pour plus d'informations.

{{< img src="profiler/profiles_tab.png" alt="L'onglet Profils affiche les informations de profilage pour un span de trace APM" >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tracing/other_telemetry/connect_logs_and_traces/
[2]: /fr/tracing/other_telemetry/rum/
[3]: /fr/synthetics/apm/
[4]: /fr/database_monitoring/connect_dbm_and_apm/
[5]: /fr/profiler/connect_traces_and_profiles/