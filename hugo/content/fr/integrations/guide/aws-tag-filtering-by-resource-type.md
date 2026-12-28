---
description: Comment les filtres de tags de métriques AWS passent d'une portée par
  espace de noms à une portée par type de ressource, quelles métriques changent de
  comportement et comment abandonner l'API de filtrage v1.
further_reading:
- link: /integrations/amazon_web_services/
  tag: Documentation
  text: Intégration AWS
- link: /api/latest/aws-integration/
  tag: API
  text: API d'intégration AWS
private: true
title: Modifications du filtrage des tags de métriques AWS
---
## Présentation {#overview}

Datadog modifie la façon dont les filtres de tags de métriques AWS sont stockés et évalués. Auparavant, un filtre de tags était limité à un **espace de noms** CloudWatch et écrit sous forme de liste de termes de tags séparés par des virgules. Ces filtres passent dans un champ unique, `resource_type_tag_filters`, qui prend en charge :

- La limitation d'un filtre à un **type de ressource** AWS spécifique (par exemple, un équilibreur de charge ELB ou une file d'attente SQS) au lieu d'un espace de noms entier
- L'écriture d'expressions de tags plus riches avec des opérateurs explicites `AND`, `OR` et `NOT` au lieu d'une simple liste de termes séparés par des virgules

Pour la plupart des organisations, ce changement ne nécessite aucune action et les filtres existants sont conservés pendant la migration. Quelques cas modifient la façon dont certaines métriques sont délimitées. Pour plus de détails, consultez la section [Changements de comportement des métriques](#metric-behavior-changes).

Dans le cadre de ce changement, l'API de filtrage des tags de l'intégration AWS v1 et le champ v2 `tag_filters` deviennent obsolètes. Pour plus de détails, consultez la section [Abandonner l'API de filtrage v1 et le champ `tag_filters`](#migrate-off-the-v1-filtering-api-and-the-tag_filters-field).

## Calendrier {#timeline}

- **Portée par type de ressource (disponible le 2026-11-17)** : les filtres de tags de métriques AWS passent d'une portée par espace de noms CloudWatch à une portée par type de ressource. Affichez et configurez les filtres de tags par type de ressource dans la [configuration de l'intégration AWS][2] et via l'[API d'intégration AWS v2][1] (`resource_type_tag_filters`).
- **Fin de vie de l'API de filtrage v1 et de `tag_filters` (2027-03-17)** : l'API de filtrage v1 et le champ v2 `tag_filters` gèrent les mêmes filtres hérités, et tous deux arrivent en fin de vie à cette date. Après cette date, `resource_type_tag_filters` est le seul moyen pris en charge pour gérer le filtrage des tags de métriques AWS via l'API, quelle que soit la méthode de configuration utilisée, y compris Terraform.

## Pourquoi le filtrage des tags de métriques AWS change {#why-aws-metric-tag-filtering-is-changing}

Un espace de noms CloudWatch peut contenir des métriques pour plusieurs types de ressources. Limiter un filtre à un espace de noms entier l'empêche de cibler un seul type de ressource, tandis que le format séparé par des virgules ne permet d'exprimer qu'une simple liste de termes.

La délimitation par type de ressource permet à un filtre de s'appliquer à un type de ressource spécifique, et le nouveau format d'expression prend en charge la logique booléenne. Le résultat est un contrôle plus précis sur les métriques AWS que Datadog collecte.

## Qui est concerné {#who-is-affected}

Vous êtes concerné si les deux conditions suivantes sont vraies :

- Vous avez l'intégration Datadog AWS installée.
- Vous avez un ou plusieurs filtres de tags de métriques AWS configurés.

La plupart des organisations concernées ne constatent aucun changement dans les métriques collectées. Pour déterminer si l'un de vos filtres tombe dans un cas qui modifie le comportement, consultez la section [Changements de comportement des métriques](#metric-behavior-changes).

## Changements de comportement des métriques {#metric-behavior-changes}

Une fois que la délimitation par type de ressource prend effet pour votre organisation, vos filtres existants continuent de s'appliquer. Les cas suivants sont des exceptions, car les métriques concernées ne peuvent plus être délimitées de la même manière.

### Métriques au niveau du compte et d'intégration de service Step Functions {#step-functions-account-level-and-service-integration-metrics}

Certaines métriques Step Functions (`AWS/States`) sont rapportées au niveau du compte et ne sont pas liées à une ressource spécifique. Comme un filtre par type de ressource n'a aucune ressource à laquelle s'appliquer, il n'exclut plus ces métriques, et Datadog les collecte. Les métriques d'intégration de service ne sont pas non plus associées à un type de ressource AWS spécifique ; le même filtre ne les exclut donc plus.

Si vous aviez un filtre de tags Step Functions avant la migration, ce filtre n'exclut plus les métriques suivantes :

#### Métriques au niveau du compte {#account-level-metrics}

- `aws.states.consumed_capacity`
- `aws.states.throttled_events`
- `aws.states.provisioned_bucket_size`
- `aws.states.provisioned_refill_rate`

#### Métriques d'intégration de service {#service-integration-metrics}

- `aws.states.service_integrations_succeeded`
- `aws.states.service_integrations_failed`
- `aws.states.service_integrations_timed_out`
- `aws.states.service_integrations_started`
- `aws.states.service_integrations_scheduled`
- `aws.states.service_integration_time`
- `aws.states.service_integration_run_time`
- `aws.states.service_integration_schedule_time`

### Métriques d'appel Lambda de Step Functions {#step-functions-lambda-invocation-metrics}

Les métriques Step Functions qui décrivent les appels Lambda correspondent au type de ressource `lambda/function`. Elles correspondent à votre filtre de tag **AWS Lambda** au lieu de votre filtre Step Functions. Cela affecte :

- `aws.states.lambda_functions_succeeded`
- `aws.states.lambda_functions_failed`
- `aws.states.lambda_functions_timed_out`
- `aws.states.lambda_functions_started`
- `aws.states.lambda_functions_scheduled`
- `aws.states.lambda_function_time`
- `aws.states.lambda_function_run_time`
- `aws.states.lambda_function_schedule_time`

### Métriques Amazon DocumentDB et Amazon Neptune {#amazon-documentdb-and-amazon-neptune-metrics}

Les métriques Amazon DocumentDB et Amazon Neptune correspondent au type de ressource `rds`, votre filtre de tag **Amazon RDS** s'applique donc également à elles. Si votre filtre RDS exclut des ressources, Datadog arrête de collecter les métriques DocumentDB et Neptune correspondantes.

## Normalisation des termes de filtre {#filter-term-normalization}

Lorsqu'un filtre hérité séparé par des virgules passe au nouveau format d'expression, les virgules deviennent des opérateurs `AND` et chaque terme de tag est normalisé au format de tag standard de Datadog. Les termes sont mis en minuscules et les caractères non autorisés dans les tags, tels que les espaces, sont convertis en traits de soulignement.

Par exemple, le filtre hérité `datadog:monitored,env:prod team` devient `datadog:monitored AND env:prod_team`. Le filtre continue de correspondre aux mêmes métriques ; seul son texte stocké change. Pour connaître toutes les règles de formatage des tags, consultez [Premiers pas avec les tags][4].

## Abandonner l'API de filtrage v1 et le champ `tag_filters` {#migrate-off-the-v1-filtering-api-and-the-tag-filters-field}

L'API de filtrage des tags de l'intégration AWS v1 est obsolète et sa fin de vie est prévue pour le 2027-03-17 :

- **Endpoint** : `/api/v1/integration/aws/filtering`
- **Référence** : [Documentation de l'API d'intégration AWS][1]

Gérez vos filtres de tags de métriques AWS via la [configuration de l'intégration AWS][2] dans Datadog, ou via l'[API d'intégration AWS v2][1]. Après sa date de fin de vie, l'endpoint v1 ne crée, ne met à jour ni ne supprime plus les filtres. Vos filtres existants sont conservés ; gérez-les plutôt par les méthodes prises en charge.

Parallèlement à l'API v1, le champ `tag_filters` dans la configuration des métriques AWS v2 est obsolète au profit du champ `resource_type_tag_filters`. L'endpoint v1 et le champ `tag_filters` gèrent les mêmes filtres hérités ; la même date de fin de prise en charge s'applique donc aux deux. Le champ `tag_filters` continue de s'appliquer pendant la migration, mais configurez les nouveaux filtres en utilisant `resource_type_tag_filters` à la place. Après avoir défini `resource_type_tag_filters` pour un compte, `tag_filters` ne contrôle plus les métriques collectées pour ce compte.

### Si vous utilisez Terraform {#if-you-use-terraform}

Si vous gérez les filtres de tags AWS avec le fournisseur Terraform Datadog, la procédure de migration dépend de la version du fournisseur. Le fournisseur Terraform Datadog, à partir de la version 4.30.0, prend en charge les filtres de tags par type de ressource via le bloc `resource_type_tag_filters` sur la ressource `datadog_integration_aws_account`. Le bloc `tag_filters` est déprécié au profit de `resource_type_tag_filters`, et les deux ne peuvent pas être utilisés simultanément sur un même compte. Sur les versions antérieures du fournisseur, votre configuration `tag_filters` existante reste inchangée et continue de s'appliquer jusqu'à la fin de la prise en charge de la v1 le 2027-03-17, après quoi `tag_filters` ne contrôle plus les métriques filtrées.

<div class="alert alert-warning">Une fois que la portée par type de ressource prend effet pour votre organisation, votre configuration Terraform <code>tag_filters</code> continue de contrôler le filtrage jusqu'à ce que vous effectuiez une modification manuelle des filtres de tags par type de ressource via l'interface utilisateur Datadog ou l'API v2. Après ce point, votre configuration Terraform <code>tag_filters</code> ne contrôle plus les métriques filtrées. Pour continuer à gérer les filtres dans Terraform, déplacez votre configuration vers <code>resource_type_tag_filters</code>.</div>

## Étapes suivantes {#next-steps}

1. Vérifiez vos filtres de tags de métriques AWS sur Step Functions, Amazon RDS et AWS Lambda par rapport aux cas de la section [Modifications du comportement des métriques](#metric-behavior-changes).
2. Confirmez que les métriques listées dans la section [Modifications du comportement des métriques](#metric-behavior-changes) sont collectées ou filtrées comme prévu, et mettez à jour les dashboards ou les moniteurs qui en dépendent.
3. Si vous appelez l'endpoint de filtrage v1 à partir de scripts, de tâches CI ou d'autres outils, déplacez ces appels vers l'[API d'intégration AWS v2][1], ou gérez plutôt les filtres dans la [configuration de l'intégration AWS][2].
4. Si vous gérez les filtres avec Terraform, mettez à niveau vers la version `4.30.0` ou ultérieure du fournisseur et déplacez votre configuration `tag_filters` vers `resource_type_tag_filters`.

## Besoin d'aide {#need-help}

Si vous avez besoin d'aide pour identifier les filtres, moniteurs ou dashboards concernés, contactez le [support Datadog][3].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/api/latest/aws-integration/
[2]: https://app.datadoghq.com/integrations/amazon-web-services
[3]: /fr/help/
[4]: /fr/getting_started/tagging/#define-tags