---
aliases:
- /fr/partners/delivering-value/
description: Étapes recommandées une fois que vos données sont transmises à Datadog
title: Apporter de la valeur
---
Une fois l'ingestion de données configurée, vous pouvez suivre plusieurs étapes supplémentaires pour maximiser la valeur apportée à vos clients. Voici quelques domaines clés sur lesquels se concentrer.

## Configuration des monitors et des downtimes {#setting-up-monitors-and-downtimes}

Les monitors et les alertes attirent l'attention sur les systèmes et services qui nécessitent un examen et une intervention. Pour générer des alertes, Datadog propose :
- Monitors - les définitions des conditions d'alerte
- Downtimes - périodes pendant lesquelles les alertes doivent être déclenchées ou mises en sourdine

Pour vous familiariser avec le concept de monitors en général, consultez les ressources suivantes :
- [Alerting][1]
- [Monitoring 101 : déclencher des alertes sur les éléments importants][2] (blog).
- [Introduction au monitoring][3] (formation).

### Migrations de monitors {#monitor-migrations}

Les fournisseurs de services doivent souvent migrer un client depuis une autre plateforme de monitoring ou d'observabilité vers Datadog. Dans ce cas, il peut sembler logique de reproduire chaque monitor de la solution précédente dans Datadog. Cette approche conduit souvent à ne pas utiliser bon nombre des fonctionnalités les plus utiles de Datadog. En particulier, vous ne voulez pas passer à côté de fonctionnalités qui réduisent les délais de détection et de résolution des problèmes ou qui atténuent la fatigue liée aux alertes.

Avant de commencer un projet de migration, passez en revue les définitions existantes des alertes et des seuils pour répondre aux questions suivantes :
- La métrique présente-t-elle une variation temporelle ? Un [monitor d'anomalie][4] pourrait être une meilleure approche.
- La métrique présente-t-elle une variation basée sur la charge ? Un [monitor arithmétique][5] pourrait être la meilleure approche, en combinant une métrique avec une métrique indiquant la charge. Par exemple, la charge des systèmes pourrait être plus élevée si davantage d'utilisateurs se servent d'un service.
- La valeur absolue de la métrique est-elle moins importante que le taux de variation ? Un [monitor de changement][6] ou un [monitor de prévision][7] pourrait être la meilleure approche.
- La valeur de la métrique elle-même est-elle moins importante que le fait qu'elle soit différente de la valeur pour d'autres hôtes ou entités ? Par exemple, un nœud d'un cluster présente-t-il une latence élevée alors que ce n'est pas le cas des autres nœuds ? Le [monitor de singularité][8] est la meilleure approche dans ce scénario.
- Seule une combinaison de plusieurs métriques présente-t-elle une situation exploitable ? Les [monitors composites][9] offrent une solution qui ne nécessite pas de script.

### Gestion programmatique des monitors {#programmatic-monitor-management}

En tant que fournisseur de services, la gestion des monitors pour vous et vos clients s'effectue au mieux de manière programmatique via l'un des moyens suivants :
- [API des monitors Datadog][10]
- Terraform
  - [Comment gérer les ressources Datadog avec Terraform][11] (vidéo)
  - [Automatiser le monitoring avec le fournisseur Terraform Datadog][12] (tutoriel HashiCorp)

Assurez-vous de [taguer les monitors][13] pour faciliter la gestion d'un grand nombre de monitors.

### Modèles de monitors {#monitor-templates}

Vous pourriez rencontrer des technologies utilisées par vos clients avec lesquelles vous n'avez pas beaucoup d'expérience. Les [modèles de monitors Datadog][14] vous aident à intégrer de nouvelles technologies rapidement et en toute confiance.

Pour en savoir plus sur les monitors, consultez :
- [Gérer des monitors][15]
- [Monitors][16]
- [Créer des alertes dynamiques à l'aide des valeurs de tags][17] (vidéo)
- [Les modifications des paramètres du monitor ne prennent pas effet][18]

### Downtimes {#downtimes}

Un problème courant avec les monitors et les alertes est la fatigue liée aux alertes, où une surabondance d'alarmes ou de notifications entraîne une désensibilisation aux alarmes. L'un des moyens de lutter contre la fatigue liée aux alertes consiste à limiter le nombre de faux positifs. Cela est particulièrement pertinent dans des situations contrôlées telles que les arrêts de système planifiés, la maintenance ou les fenêtres de mise à niveau.

Les Downtimes de Datadog vous offrent, à vous et à vos clients, un moyen de mettre les monitors en sourdine pendant les périodes de maintenance planifiée (ou ponctuelle).

Pour en savoir plus sur la gestion des downtimes, notamment par programmation, consultez :
- [Downtime][19]
- [Mettre les Datadog Alerts en sourdine pendant les downtimes planifiés][20] (blog)
- [Gérer Datadog avec Terraform][21] (blog)
- [Downtime API][22]
- [Empêcher les alertes des monitors qui étaient en downtime][23]

### Notifications {#notifications}

Quelques directives générales pour les notifications :
- Alertez largement ; sollicitez l'astreinte avec discernement
- Sollicitez l'astreinte en fonction des symptômes plutôt que des causes

Datadog propose divers canaux par lesquels vous ou vos clients pouvez avertir les utilisateurs des alertes importantes :

- Notifications par e-mail
- Integrations, telles que :
  - [Slack][24]
  - [PagerDuty][25]
  - [ServiceNow][27]
  - [Google Chat][28]
  - [Microsoft Teams][29]
  - Et [bien plus encore][19]

Vous pouvez également appeler n'importe quelle API REST en utilisant l'intégration [Webhooks][30] générique. Vous utilisez une intégration Webhooks non seulement pour avertir les utilisateurs, mais aussi pour déclencher des workflows de remédiation automatique.

Pour en savoir plus sur les notifications, consultez :
- [Notifications][31]
- [Envoyer des Alerts par SMS avec Webhooks et Twilio][32] (blog)

## Configuration de visualisations avec des dashboards {#setting-up-visualizations-with-dashboards}

Les visualisations sont un excellent moyen d'offrir à vos clients une image claire de piles technologiques complexes et de l'abondance de métriques et d'événements collectés. Les Dashboards constituent un point de départ naturel pour enquêter sur un problème potentiel dont un monitor vous a informé, vous ou votre client.

### Dashboards prêts à l'emploi {#out-of-the-box-dashboards}

Dès qu'un Agent ou une intégration Cloud est configuré, Datadog active automatiquement des dashboards prêts à l'emploi pour le service ou la technologie nouvellement intégrés, fournissant ainsi des informations immédiates. Vous pouvez également cloner un dashboard prêt à l'emploi, ce qui vous offre un excellent point de départ pour un dashboard personnalisé.

### Création de dashboards personnalisés {#building-custom-dashboards}

Vous pouvez apporter une valeur ajoutée et vous distinguer de vos concurrents en offrant une perspective centrée sur l'activité, adaptée aux différents profils.

Voici quelques bonnes pratiques à prendre en considération lors de la création de vos dashboards :
- Concentrez-vous sur les métriques d'activité plutôt que sur un trop grand nombre de métriques de ressources. Pour comprendre la différence, consultez [Monitoring 101 : Collecter les bonnes données][33] (blog).
- Utilisez les [superpositions d'événements][34] pour corréler les métriques et les événements.
- Annotez les dashboards avec des [informations en texte libre][35] sur les données affichées et sur la marche à suivre si le dashboard indique un problème.

Pour en savoir plus sur les Dashboards, consultez :
- [Créer de meilleurs dashboards][36] (formation)
- Utilisez la fonctionnalité [Datadog Notebooks][37] pour collecter des données de manière exploratoire et rédiger des dashboards
- [Surveiller des datacenters et des réseaux avec Datadog][38] (blog)
- [Utiliser des variables de modèle associées][39] (blog)
- [L'API Dashboard de Datadog][40]
- [Configurer l'observabilité en tant que code avec Terraform et Datadog][41] (webinaire HashiCorp)

### Visualisations pour les utilisateurs sans accès à Datadog {#visualizations-for-users-without-datadog-access}

Selon votre modèle économique, vos clients n'ont peut-être pas besoin d'accéder eux-mêmes à Datadog. Cependant, vous pourriez tout de même souhaiter fournir des visualisations Datadog à vos clients. Vous disposez des options suivantes pour fournir des visualisations Datadog :
- [Partage de dashboard][42] : fournissez une page de statut à vos clients en partageant une URL publique vers un dashboard en lecture seule, ou partagez le dashboard de manière privée en utilisant une adresse e-mail individuelle.
  - En tant que fournisseur de services, votre entreprise doit être capable de monter en charge. [Gérer les dashboards partagés à l'aide des API de Datadog][40] est l'approche la plus efficace.
- Graphiques intégrables : si vous disposez d'un portail client dans lequel vous souhaitez présenter des informations Datadog, utilisez des graphiques intégrables. Grâce aux paramètres, vous pouvez filtrer les données selon vos besoins. Pour plus d'informations, consultez :
  - [API de graphiques intégrables][43]
  - [Graphiques intégrables avec variables de modèle][44]

### Configurer les Service Level Objectives {#setting-up-service-level-objectives}

Il est judicieux de présenter continuellement la qualité et le niveau de vos services à vos clients de manière transparente. Les Service Level Objectives (SLO) permettent de surveiller et de visualiser la qualité des services pour le compte de vos clients. Ils les aident également à produire en interne des rapports fondés sur les niveaux de service.

Les ressources suivantes pourraient vous être utiles lors de la configuration et de la gestion de vos SLO :
- Pour commencer, consultez [Service Level Objectives 101: Establishing Effective SLOs][45] (Blog).
- [Check-list SLO][46]
- [Bonnes pratiques pour gérer vos SLO avec Datadog][47] (Blog)
- [Suivre le statut de tous vos SLO dans Datadog][48] (Blog)
- [L'API SLO de Datadog][49]

## Utiliser Watchdog {#using-watchdog}

Watchdog est une fonctionnalité algorithmique qui détecte automatiquement les problèmes potentiels d'application et d'infrastructure.

Configurez un moniteur Watchdog pour votre propre personnel ou pour votre client, avec une notification chaque fois que Watchdog détecte une nouvelle irrégularité.

Pour plus d'informations, consultez [Watchdog][50].

## Quelle est la prochaine étape ? {#whats-next}

Découvrez comment surveiller l'utilisation de chaque client et l'utilisation globale de la plateforme Datadog dans les configurations de compte multi-organisations avec [Facturation et rapport d'utilisation][51].

[1]: /fr/monitors
[2]: https://www.datadoghq.com/blog/monitoring-101-alerting/
[3]: https://learn.datadoghq.com/courses/introduction-to-observability
[4]: /fr/monitors/types/anomaly/
[5]: /fr/monitors/guide/monitor-arithmetic-and-sparse-metrics/
[6]: /fr/monitors/types/metric/?tab=change
[7]: /fr/monitors/types/forecasts/?tab=linear
[8]: /fr/monitors/types/outlier/?tab=dbscan
[9]: /fr/monitors/types/composite/
[10]: /fr/api/latest/monitors/
[11]: https://www.youtube.com/watch?v=Ell_kU4gEGI
[12]: https://learn.hashicorp.com/tutorials/terraform/datadog-provider
[13]: https://www.datadoghq.com/blog/tagging-best-practices-monitors/
[14]: /fr/monitors/templates/
[15]: /fr/monitors/manage/
[16]: /fr/monitors/
[17]: https://www.youtube.com/watch?v=Ma5pr-u9bjk
[18]: /fr/monitors/guide/why-did-my-monitor-settings-change-not-take-effect/
[19]: /fr/monitors/downtimes/
[20]: https://www.datadoghq.com/blog/mute-datadog-alerts-planned-downtime/
[21]: https://www.datadoghq.com/blog/managing-datadog-with-terraform/
[22]: /fr/api/latest/downtimes/
[23]: /fr/monitors/guide/prevent-alerts-from-monitors-that-were-in-downtime/
[24]: /fr/integrations/slack/?tab=slackapplication
[25]: /fr/integrations/pagerduty/
[27]: /fr/integrations/servicenow/
[28]: /fr/integrations/google_hangouts_chat/
[29]: /fr/integrations/microsoft_teams/
[30]: /fr/integrations/webhooks/
[31]: /fr/monitors/notify/
[32]: https://www.datadoghq.com/blog/send-alerts-sms-customizable-webhooks-twilio/
[33]: https://www.datadoghq.com/blog/monitoring-101-collecting-data/
[34]: /fr/dashboards/widgets/timeseries/
[35]: /fr/dashboards/widgets/free_text/
[36]: https://learn.datadoghq.com/courses/building-better-dashboards
[37]: /fr/notebooks/
[38]: https://www.datadoghq.com/blog/network-device-monitoring/
[39]: https://www.datadoghq.com/blog/template-variable-associated-values/
[40]: /fr/api/latest/dashboards/
[41]: https://www.hashicorp.com/resources/configure-observability-as-code-with-terraform-and-datadog
[42]: /fr/dashboards/sharing/
[43]: /fr/api/latest/embeddable-graphs/
[44]: /fr/dashboards/guide/embeddable-graphs-with-template-variables/
[45]: https://www.datadoghq.com/blog/establishing-service-level-objectives/
[46]: /fr/service_level_objectives/guide/slo-checklist
[47]: https://www.datadoghq.com/blog/define-and-manage-slos/
[48]: https://www.datadoghq.com/blog/slo-monitoring-tracking/
[49]: /fr/api/latest/service-level-objectives/
[50]: /fr/monitors/types/watchdog/
[51]: /fr/partners/billing-and-usage-reporting/