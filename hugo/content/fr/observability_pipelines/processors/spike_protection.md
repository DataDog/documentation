---
description: Découvrez comment utiliser le processeur Spike Protection pour détecter
  les pics inattendus de volume de logs et supprimer, conserver ou acheminer les logs
  des groupes présentant un pic.
disable_toc: false
products:
- icon: logs
  name: Logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Processeur Spike Protection
---
{{< product-availability >}}

{{< callout url="#" btn_hidden="true" header="Rejoignez la Preview !" >}}
Le processeur Spike Protection est en préversion. Contactez votre responsable de compte pour demander l'accès.
{{< /callout >}}

## Présentation {#overview}

Le processeur Spike Protection détecte les pics inattendus de volume de logs et agit sur les logs pendant la durée du pic. Au lieu d'une limite fixe, le processeur compare le volume de logs actuel de chaque groupe de logs correspondants au volume de logs de ce groupe au cours des dernières 24 heures. Lorsque le volume est anormalement élevé, le processeur applique l'action configurée en cas de pic: il supprime les logs, les conserve ou les envoie vers une destination de débordement.

Utilisez ce processeur pour protéger vos destinations et contrôler les coûts lors de rafales soudaines de logs, par exemple lorsqu'un service est bloqué dans une boucle d'erreur ou que la journalisation de débogage est mal configurée. Pour plafonner le volume à une limite quotidienne fixe, utilisez plutôt le [processeur Quota][1].

**Remarque**: Le processeur Spike Protection nécessite la version 2.24.1 ou ultérieure de Worker.

### Limites {#limits}

Chaque pipeline peut suivre jusqu'à 1 000 groupes de logs en tant que compartiments. Si un pipeline possède plusieurs processeurs Spike Protection, leurs groupes de logs partagent cette limite. Une fois que le pipeline atteint cette limite, chaque processeur applique son action en cas de pic aux logs provenant de tout nouveau groupe de logs.

## Configuration {#setup}

Pour configurer le processeur Spike Protection :

1. Définissez un {{< ui >}}filter query{{< /ui >}}. Consultez [Search Syntax][2] pour plus d'informations.
    - Seuls les logs qui correspondent à la requête de filtre spécifiée sont analysés pour détecter les pics.
    - Les logs sont envoyés à l'étape suivante du pipeline s'ils ne correspondent pas à la requête de filtre ou s'ils correspondent mais ne font pas partie d'un groupe présentant un pic.
1. Cliquez sur {{< ui >}}Configure spike groups{{< /ui >}}.
1. Dans le champ {{< ui >}}Group by attributes{{< /ui >}}, sélectionnez ou saisissez jusqu'à cinq attributs pour regrouper les logs. Les attributs par défaut sont `service` et `status`.
    - Si vous ne sélectionnez aucun attribut, le processeur suit tous les logs correspondants comme un seul groupe. Consultez la section [Exemple de regroupement](#group-by-example) pour plus d'informations.
1. Laissez {{< ui >}}Always keep error logs{{< /ui >}} activé pour ne jamais supprimer ou rediriger les logs ayant l'une des valeurs de statut suivantes, même en cas de pic :
    - `error`
    - `critical`
    - `alert`
    - `emergency`
    - **Remarque**: Cette option nécessite que `status` soit l'un des attributs de regroupement.
1. (Facultatif) Dans le champ {{< ui >}}Spike threshold{{< /ui >}}, saisissez le nombre d'écarts-types au-dessus de la moyenne à partir duquel une hausse est considérée comme un pic. La valeur par défaut est de 5. Utilisez une valeur inférieure pour détecter des pics plus petits.
1. (Facultatif) Dans le champ {{< ui >}}Minimum threshold{{< /ui >}}, saisissez le volume en dessous duquel les pics ne sont pas détectés, et sélectionnez l'unité. La valeur par défaut est de 100 GB.
1. Si vous utilisez des attributs de regroupement, choisissez comment gérer les logs auxquels il manque un attribut dans le menu déroulant {{< ui >}}Logs missing a group-by attribute{{< /ui >}} :
    - {{< ui >}}Group logs into a single default bucket{{< /ui >}}: Suivre les logs auxquels il manque un ou plusieurs attributs en tant que groupe de logs unique et évaluer le groupe par rapport à sa ligne de base.
    - {{< ui >}}Ignore (never treated as a spike){{< /ui >}}: Envoyer les logs auxquels il manque un ou plusieurs attributs à l'étape suivante du pipeline sans les évaluer.
1. Dans le menu déroulant {{< ui >}}Where to route a spike{{< /ui >}}, choisissez quoi faire des logs d'un groupe qui présente un pic :
    - {{< ui >}}Drop events{{< /ui >}}: Supprimer les logs.
    - {{< ui >}}Keep (route to destination){{< /ui >}}: Envoyer les logs à l'étape suivante du pipeline. Utilisez cette option pour surveiller les pics sans agir sur eux.
    - {{< ui >}}Send to overflow destination{{< /ui >}}: Envoyer les logs vers une destination de débordement. Consultez les instructions de configuration pour [Amazon S3][3], [Azure Blob Storage][4] ou [Google Cloud Storage][5].
1. Cliquez sur {{< ui >}}Done{{< /ui >}}.

### Exemple de regroupement {#group-by-example}

Si vous regroupez les logs par `service`, `status` et `env`, le processeur suit une ligne de base distincte pour chaque combinaison de valeurs, notamment :

- `service:checkout` avec `env:prod` et `status:info`
- `service:checkout` avec `env:prod` et `status:error`
- `service:checkout` avec `env:dev` et `status:info`
- `service:checkout` avec `env:dev` et `status:error`

Si le service `checkout` dans l'environnement `prod` commence à envoyer 50 fois plus de logs `info` que d'habitude, seul le groupe `service:checkout`, `env:prod` et `status:info` présente un pic. Le processeur continue d'envoyer les logs de tous les autres groupes à l'étape suivante du pipeline, y compris les logs des groupes suivants :

- `service:checkout` avec `env:prod` et `status:error`
- `service:checkout` avec `env:dev` et `status:info`
- `service:checkout` avec `env:dev` et `status:error`

L'option {{< ui >}}Logs missing a group-by attribute{{< /ui >}} détermine la manière dont le processeur traite les logs qui correspondent à sa requête de filtrage mais auxquels il manque un ou plusieurs attributs de regroupement configurés.

## Gérer les pics {#manage-spikes}

Une fois le pipeline déployé, vous pouvez afficher et gérer les pics pour chaque groupe :

1. Accédez à [Observability Pipelines][7].
1. Sélectionnez votre pipeline et cliquez sur {{< ui >}}Edit Pipeline{{< /ui >}}.
1. Cliquez sur la flèche vers le bas du processeur Spike Protection pour le développer.
1. Cliquez sur {{< ui >}}Manage spikes{{< /ui >}}.
1. Cliquez sur l'onglet {{< ui >}}Spike Details{{< /ui >}} pour voir les groupes de logs suivis, leur statut et l'heure à laquelle le pic actuel a commencé. Consultez la section [Statut du groupe de logs](#log-group-status) pour plus d'informations.
1. Cliquez sur un groupe de logs pour voir ses graphiques :
    - {{< ui >}}Bucket volume{{< /ui >}}: Le volume, en octets, de logs que le groupe reçoit. Utilisez-le pour voir à quel point le groupe est proche d'un pic.
    - {{< ui >}}Events spike protected{{< /ui >}}: Le nombre de logs sur lesquels le processeur a agi pendant que le groupe connaissait un pic.
1. Cliquez sur l'icône de sourdine pour ignorer le pic, ou cliquez sur l'icône de corbeille pour le supprimer. Consultez la section [Ignorer ou supprimer un pic](#dismiss-or-delete-a-spike) pour plus d'informations.

### Statut du groupe de logs {#log-group-status}

Chaque groupe de logs a l'un des statuts suivants :

- {{< ui >}}Active{{< /ui >}} : Le groupe de logs connaît un pic, et l'action prévue en cas de pic s'applique à ses logs.
- {{< ui >}}Dismissed{{< /ui >}} : Le pic a été ignoré, donc l'action prévue en cas de pic ne s'applique pas aux logs du groupe jusqu'à la fin du pic. Consultez la section [Fonctionnement du processeur](#how-the-processor-works) pour plus d'informations.
- {{< ui >}}Not triggered{{< /ui >}} : Le groupe de logs ne connaît pas de pic.

### Ignorer ou supprimer un pic {#dismiss-or-delete-a-spike}

Vous pouvez effectuer les actions suivantes sur un groupe présentant un pic :

- {{< ui >}}Dismiss{{< /ui >}} : Cesser immédiatement d'appliquer l'action en cas de pic au groupe de logs. Utilisez cette action pour les faux positifs, par exemple lorsque l'augmentation du volume est attendue. L'action en cas de pic reste désactivée jusqu'à la fin du pic, 12 heures après son déclenchement, même si le volume du groupe reste au-dessus de la ligne de base.
- {{< ui >}}Delete{{< /ui >}} : Supprimer l'événement de pic. Le processeur évalue à nouveau le groupe de logs par rapport à sa ligne de base, et le groupe peut de nouveau présenter un pic dès que son volume dépasse le seuil.

## Surveiller les pics et l'utilisation du groupe de logs {#monitor-spikes-and-log-group-usage}

Le processeur Spike Protection inclut les moniteurs prêts à l'emploi suivants :

- **Observability Pipelines Spike Protection Bucket Usage** : suit le nombre de buckets utilisés pour les groupes de logs et alerte lorsque l'utilisation approche la limite de 1 000 buckets. Consultez la section [Limits](#limits) pour plus d'informations.
- **Observability Pipelines Spike Protection Triggered** : alerte lorsqu'un groupe de logs dépasse le seuil de pic configuré.

Pour activer les moniteurs prêts à l'emploi :

1. Accédez à [Observability Pipelines][7].
1. Cliquez sur {{< ui >}}Enable monitors{{< /ui >}} pour votre pipeline.
1. Cliquez sur {{< ui >}}Start{{< /ui >}} pour configurer un monitor pour l'un des cas d'utilisation suggérés.<br>
    La nouvelle page de monitor de métriques est configurée en fonction du cas d'utilisation que vous avez sélectionné. Vous pouvez mettre à jour la configuration pour la personnaliser davantage. Consultez la [documentation du moniteur de métriques][8] pour plus d'informations.

## Métriques de santé {#health-metrics}

Consultez [Métriques du buffer du processeur][6] pour plus d'informations sur les métriques émises par tous les processeurs.

### Métriques de Spike Protection {#spike-protection-metrics}

Les métriques suivantes sont spécifiques au processeur Spike Protection :

`pipelines.spike_protection_triggered_events_total`
 : **Description** : le nombre d'événements reçus alors que leur groupe connaissait un pic d'activité. Utilisez les tags `spike_name` et `partition` pour filtrer ou regrouper les données par processeur Spike Protection et par groupe. Les valeurs du tag `partition` correspondent aux attributs de regroupement d'un groupe de logs, tels que `service:checkout_and_status:_info_and_env:_prod`.
: **Type de métrique** : count

`pipelines.spike_protection_bucket_event_bytes_total`
 : **Description** : la taille, en octets, des événements évalués pour chaque groupe. Utilisez les tags `spike_name` et `partition` pour filtrer ou regrouper les données par processeur Spike Protection et par groupe. Les valeurs du tag `partition` correspondent aux attributs de regroupement d'un groupe de logs, tels que `service:checkout_and_status:_info_and_env:_prod`.
: **Type de métrique** : count

`pipelines.spike_protection_overflow_destination_sent_events_total`
: **Description** : le nombre d'événements acheminés vers la destination de débordement. Le tag `reason` possède l'une des valeurs suivantes :<br>- `spike_active` : événements provenant d'un groupe connaissant un pic.<br>- `too_many_buckets` : événements provenant de nouveaux groupes de logs créés après que le pipeline a atteint la limite de groupes de logs.
: **Type de métrique** : count

`pipelines.spike_protection_buckets_count`
: **Description** : le nombre de groupes de logs suivis dans le pipeline.
: **Type de métrique** : jauge

`pipelines.spike_protection_buckets_usage`
: **Description** : le nombre de groupes de logs suivis dans le pipeline en pourcentage de la limite de groupes. La valeur varie de `0` à `100`. Consultez la section [Limits](#limits) pour plus d'informations.
: **Type de métrique** : jauge

## Fonctionnement du processeur {#how-the-processor-works}

Le processeur Spike Protection détecte les pics de volume de logs et y répond comme suit :

1. Le processeur regroupe les logs qui correspondent à sa requête de filtrage selon les attributs de regroupement configurés, tels que `service` et `status`. Chaque combinaison unique de valeurs d'attribut est suivie séparément avec sa propre ligne de base.
1. Pour chaque groupe de logs, le processeur calcule le volume moyen de logs et l'écart-type sur des intervalles d'une heure au cours des 24 dernières heures.
1. Un groupe est en pic lorsque ces deux conditions sont vraies :
    - Le volume de logs du groupe dépasse la moyenne de plus que le nombre configuré d'écarts-types (le seuil de pic). Le seuil par défaut est de 5 écarts-types.
    - Le volume de logs du groupe est supérieur au seuil minimal configuré. Le seuil minimal par défaut est de 100 GB.
1. Lorsqu'un groupe de logs connaît un pic, le processeur applique l'action sélectionnée dans {{< ui >}}Where to route a spike{{< /ui >}} aux logs de ce groupe. Les logs des groupes qui ne connaissent pas de pic ne sont pas affectés. Consultez la section [Exemple de regroupement](#group-by-example) pour plus d'informations.
1. Une fois qu'un pic est déclenché, il reste actif pendant 12 heures, même si le volume du groupe revient à la ligne de base. Lorsque le pic prend fin, le processeur évalue à nouveau le groupe par rapport à sa ligne de base et déclenche un nouveau pic si le volume est toujours anormalement élevé. Pour arrêter plus tôt l'action associée au pic, écartez le pic. Consultez la section [Écarter ou supprimer un pic](#dismiss-or-delete-a-spike) pour plus d'informations.

{{< img src="observability_pipelines/processors/spike_protection_flow.png" alt="Organigramme montrant comment le processeur Spike Protection filtre un log, vérifie si son groupe présente un pic et applique l'action associée au pic." style="width:60%;" >}}

**Remarques** :

- Un nouveau groupe de logs nécessite environ 5 heures d'historique avant qu'un pic puisse y être détecté.
- Les Workers synchronisent leurs volumes de logs et l'état du pic environ toutes les 15 secondes. Par conséquent, un pic détecté peut mettre jusqu'à 15 secondes à s'appliquer à tous les Workers.

[1]: /fr/observability_pipelines/processors/quota/
[2]: /fr/observability_pipelines/search_syntax/logs/
[3]: /fr/observability_pipelines/destinations/datadog_archives/
[4]: /fr/observability_pipelines/destinations/azure_storage/
[5]: /fr/observability_pipelines/destinations/google_cloud_storage/
[6]: /fr/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/?tab=processors#component-metrics
[7]: https://app.datadoghq.com/observability-pipelines
[8]: /fr/monitors/types/metric/