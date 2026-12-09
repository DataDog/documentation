---
description: Découvrez les types de changements suivis par Change Tracking, la fonctionnalité
  Datadog dont provient chaque type et comment activer le suivi pour chacun d'eux.
title: Types de changements suivis
---
Change Tracking collecte les changements provenant de plusieurs produits Datadog. Il n'existe aucun produit Change Tracking distinct à acheter et, dans la plupart des cas, aucun Agent ni aucune intégration distincte à installer. Si vous envoyez la télémétrie sous-jacente, les changements sont déjà suivis.

Utilisez les informations de cette page pour confirmer :

- La fonctionnalité Datadog dont provient le type de changement.
- Ce que vous devez configurer, le cas échéant.

## Types de changements pris en charge {#supported-change-types}

### Déploiements{#deployments}

| Type de changement | Provient de | Comment activer |
| --- | --- | --- |
| Déploiements de code backend | APM | Un tag `version` doit être présent sur le service. Consultez [Unified Service Tagging][11] pour configurer le tag. |
| Déploiements frontend | RUM | Configurez le [suivi des déploiements RUM][2]. |
| Mises à jour des manifestes de déploiement Kubernetes | Datadog Agent sur Kubernetes | Ajoutez une étiquette `service` à votre YAML Kubernetes si possible. |

### Feature Flags {#feature-flags}

| Type de changement | Provient de | Comment activer |
| --- | --- | --- |
| Feature Flags Datadog | Feature Flags Datadog | Suivis automatiquement. |
| LaunchDarkly | Intégration LaunchDarkly | Configurez l'[intégration LaunchDarkly][3]. |
| Tout autre fournisseur de Feature Flags | API Événements | Envoyez les changements de Feature Flags sous forme d'événements personnalisés à l'aide de l'[API Événements][4]. |
| Évaluations des Feature Flags côté frontend | RUM | Configurez le [suivi des Feature Flags RUM][5]. |

Consultez [Suivre les changements de Feature Flags][6] pour la configuration et les options avancées.

### Changements d'infrastructure {#infrastructure-changes}

| Type de changement | Provient de | Comment activer |
| --- | --- | --- |
| Changements de configuration et de ressources cloud (AWS) {{< tooltip text="in Preview" tooltip="Cette fonctionnalité est en version préliminaire et limitée à un petit échantillon de changements de ressources cloud." >}} | Infrastructure Monitoring | Activez la [collecte de ressources][12] et, éventuellement, le transfert d'événements du fournisseur cloud. |
| Événements de mise à l'échelle de déploiement Kubernetes | Intégration Kubernetes | Activez la [journalisation d'audit Kubernetes][13]. |
| Plantages de pods CrashLoopBackOff | Intégration Kubernetes | Ajoutez une étiquette `service` à votre YAML Kubernetes lorsque cela est possible. |

Change Tracking affiche les changements apportés à un sous-ensemble des ressources AWS collectées par Datadog. Un changement apparaît lorsque Change Tracking peut associer la ressource au service, au host ou au moniteur que vous examinez.

{{% collapse-content title="Types de ressources AWS pris en charge" level="h4" expanded=false id="supported-aws-resource-types" %}}

Change Tracking associe ces types de ressources à un service ou à un ARN :

- `aws_cloudfront_distribution`
- `aws_dynamodb`
- `aws_ecs_service`
- `aws_ecs_task`
- `aws_elb_load_balancer`
- `aws_elbv2_load_balancer`
- `aws_kinesis_stream`
- `aws_lambda_function`
- `aws_rds_instance`
- `aws_route53_resource_record_set`
- `aws_s3_bucket`
- `aws_sqs_queue`

Ces types de ressources n'apparaissent que lorsque vous filtrez par ressource, par exemple par host ou par groupe de moniteurs :

- `aws_autoscaling_group`
- `aws_ec2_instance`
- `aws_ecs_cluster`
- `aws_elasticache`
- `aws_rds_cluster`
- `aws_sns_topic`

{{% /collapse-content %}}

### Changements apportés aux bases de données {#database-changes}

| Type de changement | Provient de | Comment activer |
| --- | --- | --- |
| Modifications de schéma PostgreSQL, SQL Server et MySQL | Database Monitoring | Consultez [Explorer les schémas de base de données][7] et [Corréler Database Monitoring et les traces][8]. |
| Modifications d'index et d'index de recherche MongoDB, modifications des paramètres PostgreSQL et SQL Server | Database Monitoring | [Corréler Database Monitoring et les traces][8]. |

Consultez [Database Monitoring][14] pour la configuration et les options avancées.

### Streaming et comportement de l'application {#streaming-and-application-behavior}

| Type de changement | Provient de | Comment activer |
| --- | --- | --- |
| Mises à jour de schéma Kafka | Data Streams Monitoring | Configurez [Data Streams Monitoring][9]. |
| Pics de trafic | APM | Suivis automatiquement avec [APM][15]. |
| Alertes Watchdog | Watchdog | Suivies automatiquement. Consultez [Watchdog][10] pour connaître les exigences par alerte. |

### Changements personnalisés {#custom-changes}

| Type de changement | Provient de | Comment activer |
| --- | --- | --- |
| Tout autre changement que vous souhaitez suivre | API Événements | Envoyez des événements de changement à l'aide de l'[API Événements][4]. |

[2]: /fr/real_user_monitoring/guide/setup-rum-deployment-tracking/
[3]: /fr/integrations/launchdarkly/#setup
[4]: /fr/api/latest/events/
[5]: /fr/real_user_monitoring/feature_flag_tracking/
[6]: /fr/change_tracking/change_types/feature_flags/
[7]: /fr/database_monitoring/schema_explorer/
[8]: /fr/database_monitoring/connect_dbm_and_apm/
[9]: /fr/data_streams/
[10]: /fr/watchdog/
[11]: /fr/getting_started/tagging/unified_service_tagging/
[12]: /fr/infrastructure/resource_catalog/resource_changes/
[13]: /fr/integrations/kubernetes_audit_logs/
[14]: /fr/database_monitoring/
[15]: /fr/tracing/