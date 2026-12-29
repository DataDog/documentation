---
algolia:
  tags:
  - logs
aliases:
- /fr/guides/logs/
- /fr/en/logs
- /fr/logs/logging_without_limits
cascade:
  algolia:
    rank: 70
description: Configurez votre Datadog Agent pour collecter les logs de votre host,
  de vos conteneurs et de vos services.
disable_sidebar: true
further_reading:
- link: /logs/log_collection/
  tag: Documentation
  text: Commencez à collecter vos logs
- link: https://learn.datadoghq.com/courses/intro-to-log-management
  tag: Centre d'apprentissage
  text: Introduction à Log Management
- link: https://dtdg.co/fe
  tag: Validation des bases
  text: Participer à une session interactive pour optimiser votre utilisation de Log
    Management
- link: https://www.datadoghq.com/blog/accelerate-incident-investigations-with-log-anomaly-detection/
  tag: Blog
  text: Accélérer les enquêtes sur les incidents avec Log Anomaly Detection
- link: https://www.datadoghq.com/blog/monitor-iot-devices-at-scale-with-log-management/
  tag: Blog
  text: Surveiller vos appareils IoT à grande échelle avec Datadog Log Management
- link: https://www.datadoghq.com/blog/monitoring-firewall-logs-datadog/
  tag: Blog
  text: Surveiller les logs de votre pare-feu avec Datadog
- link: https://www.datadoghq.com/blog/cidr-queries-datadog-log-management/
  tag: Blog
  text: Utilisez des requêtes en notation CIDR pour filtrer vos logs de trafic réseau
- link: https://www.datadoghq.com/blog/monitor-1password-datadog-cloud-siem/
  tag: Blog
  text: Surveiller 1Password avec Datadog Cloud SIEM
- link: https://www.datadoghq.com/blog/filter-logs-by-subqueries-with-datadog/
  tag: Blog
  text: Filtrer et corréler les logs de manière dynamique à l'aide de Subqueries
- link: https://www.datadoghq.com/blog/monitor-dns-logs-for-network-and-security-datadog/
  tag: Blog
  text: Surveiller les logs de DNS pour analyser le réseau et la sécurité
- link: https://www.datadoghq.com/blog/archive-search/
  tag: Blog
  text: Recherchez vos logs historiques plus efficacement avec Datadog Archive Search
- link: https://www.datadoghq.com/blog/human-name-detection
  tag: Blog
  text: Détectez les noms de personnes dans les logs grâce au ML dans Sensitive Data
    Scanner.
- link: https://www.datadoghq.com/blog/monitoring-load-balancer-logs
  tag: Blog
  text: Surveiller les logs de vos équilibreurs de charge d'application et de réseau
- link: https://www.datadoghq.com/blog/boomi-observability-opentelemetry-datadog/
  tag: Blog
  text: Instrumentez et surveillez les flux d'intégration Boomi avec OpenTelemetry
    et Datadog
- link: https://app.datadoghq.com/release-notes?category=Log%20Management
  tag: Notes de version
  text: Découvrir les dernières versions de Datadog Log Management (connexion à l'application
    requise)
- link: https://www.datadoghq.com/architecture/a-guide-to-log-management-indexing-strategies-with-datadog/
  tag: Architecture Center
  text: Guide des stratégies d'indexation de Log Management avec Datadog
title: Log Management
---
{{< learning-center-callout header="Rejoignez une session de webinaire de formation" hide_image="true" btn_title="S'inscrire" btn_url="https://www.datadoghq.com/technical-enablement/sessions/?tags.topics-0=Logs">}}
  Participez à une session d'initiation ou de niveau intermédiaire pour découvrir comment Datadog Log Management unifie les logs, les métriques et les traces dans une vue unique, vous offrant un contexte riche pour analyser vos données de logs.
{{< /learning-center-callout >}}

## Présentation {#overview}

La journalisation des opérations importantes de votre système est essentielle pour préserver la bonne santé de votre infrastructure. Une infrastructure moderne peut générer des milliers d'événements de log par minute. Dans cette situation, vous devez choisir quels logs envoyer vers une solution de gestion des logs, et lesquels archiver. Filtrer vos logs avant de les envoyer peut toutefois entraîner des lacunes dans la couverture ou la suppression accidentelle de données précieuses.

Datadog Log Management, également appelé Datadog logs ou logging, supprime ces limitations en découplant l'ingestion des logs de leur indexation. Cela vous permet de collecter, traiter, archiver, explorer et surveiller de manière rentable l'ensemble de vos logs sans limitation, ce que l'on appelle Logging without Limits\*.

Logging without Limits\* permet une expérience de dépannage rationalisée dans le [Log Explorer][1], ce qui vous permet, à vous et à vos équipes, d'évaluer et de résoudre rapidement les problèmes de votre infrastructure. Il fournit un archivage intuitif pour soutenir vos équipes de sécurité et informatiques lors des audits et des évaluations. Logging without Limits* alimente également [Datadog Cloud SIEM][2], qui détecte les menaces de sécurité dans votre environnement, sans nécessiter l'indexation des logs.

{{< vimeo url="https://player.vimeo.com/progressive_redirect/playback/293195142/rendition/1080p/file.mp4?loc=external&signature=8a45230b500688315ef9c8991ce462f20ed1660f3edff3d2904832e681bd6000" poster="/images/poster/logs.png" >}}

</br>

## Collecter {#collect}

Commencez à [ingérer des logs][4] depuis vos hosts, conteneurs, fournisseurs cloud et autres sources pour bien démarrer avec Datadog Log Management.

## Configurez {#configure}

{{< img src="logs/lwl_marketecture_20231030.png" alt="Configurer vos logs au même endroit" >}}

Une fois vos logs ingérés, traitez-les et enrichissez-les à l'aide de pipelines et de processeurs, contrôlez votre budget de gestion des logs grâce aux index, générez des métriques à partir des logs ingérés ou gérez vos logs au sein d'archives optimisées pour le stockage avec les [options de configuration de logs][5].

## Connecter {#connect}

{{< img src="/logs/connect.png" alt="Corréler vos logs avec des métriques ou des traces" style="width:80%;">}}

Tirez parti des piliers de l'observabilité en connectant vos logs aux métriques et aux traces :

- [Connectez vos logs et vos traces][6] pour améliorer l'observabilité de vos applications.
- [Corrélez vos logs et vos métriques][7] pour obtenir le contexte d'un problème et le cartographier dans l'ensemble de votre service.

## Explorer {#explore}

Commencez à explorer vos logs ingérés dans le [Log Explorer][1].

**Astuce** : Pour ouvrir le Log Explorer depuis la recherche globale de Datadog, appuyez sur <kbd>Cmd</kbd>/<kbd>Ctrl</kbd> + <kbd>K</kbd> et recherchez `logs`.

{{< img src="/logs/explore.png" alt="Explorez vos logs ingérés" style="width:80%;">}}

- [Search][8] : Effectuez des recherches dans l'ensemble de vos logs.
- [Live Tail][9] : Visualisez vos logs ingérés en temps réel dans l'ensemble de vos environnements.
- [Analytics][10] : Effectuez des analyses de logs sur vos logs indexés.
- [Patterns][11] : Repérez des modèles de logs en regroupant vos logs indexés.
- [Saved Views][12] : Utilisez les Saved Views pour configurer automatiquement votre Log Explorer.

## Conserver vos logs dans votre propre cloud {#keep-logs-in-your-own-cloud}

Pour exécuter l'ingestion, l'indexation et la recherche de logs dans votre propre infrastructure cloud, utilisez [BYOC for Logs][13]. Vous pouvez rechercher des logs BYOC dans le Log Explorer.


{{< learning-center-callout header="Essayer Introduction to Log Management dans le Learning Center" btn_title="Inscrivez-vous maintenant" btn_url="https://learn.datadoghq.com/courses/intro-to-log-management">}}
  Apprenez gratuitement sur une capacité de calcul cloud réelle et un compte d'essai Datadog. Inscrivez-vous dès aujourd'hui pour en savoir plus sur la collecte de logs, les requêtes, l'analyse, les métriques, la surveillance, le traitement, le stockage et le contrôle d'accès.
{{< /learning-center-callout >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
<br>
*Logging without Limits est une marque déposée de Datadog, Inc.

[1]: /fr/logs/explorer/
[2]: /fr/security/cloud_siem/
[4]: /fr/logs/log_collection/
[5]: /fr/logs/log_configuration/
[6]: /fr/tracing/other_telemetry/connect_logs_and_traces/
[7]: /fr/logs/guide/correlate-logs-with-metrics/
[8]: /fr/logs/explorer/search_syntax/
[9]: /fr/logs/live_tail/
[10]: /fr/logs/explorer/analytics/
[11]: /fr/logs/explorer/patterns/
[12]: /fr/logs/explorer/saved_views/
[13]: /fr/byoc-logs/