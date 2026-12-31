---
description: Suivez la part de chaque quota de service AWS utilisée par un compte
  et effectuez des requêtes sur les limites de quota appliquées.
further_reading:
- link: /getting_started/integrations/aws/
  tag: Documentation
  text: Débuter avec AWS
- link: /ddsql_editor/
  tag: Documentation
  text: Éditeur DDSQL
- link: https://docs.aws.amazon.com/servicequotas/latest/userguide/intro.html
  tag: Site externe
  text: Documentation sur les quotas de service AWS
title: Surveiller les quotas de service AWS
---
## Présentation {#overview}

Les [quotas de service AWS][1] plafonnent la quantité d'un service qu'un compte peut utiliser dans une région. La surveillance des quotas de service indique la part de chaque quota consommée par un compte, afin que vous puissiez être alerté avant qu'un quota ne soit atteint, plutôt qu'après qu'une requête a été soumise à une limitation de débit ou rejetée.

Datadog collecte les limites de quota appliquées pour le compte, lit les métriques d'utilisation AWS correspondantes depuis CloudWatch et signale l'utilisation sous forme de pourcentage de la limite dans la métrique `aws.servicequota.percentage_used`. Les limites proviennent de la collecte de ressources ; celle-ci doit donc être activée pour le compte.

## Configuration {#setup}

1. Dans Datadog, accédez à la [page d'intégration AWS][2], cliquez sur l'onglet {{< ui >}}General{{< /ui >}} et sélectionnez un compte AWS.
1. Vérifiez que la collecte de ressources est activée pour le compte. Le bouton {{< ui >}}Enable service quota tracking{{< /ui >}} n'est disponible que si la collecte de ressources est activée.
1. Activez {{< ui >}}Enable service quota tracking{{< /ui >}}. Les données peuvent mettre jusqu'à 24 heures à apparaître.

<div class="alert alert-info">
La surveillance des quotas de service appelle CloudWatch <code>GetMetricData</code> via son API toutes les 30 minutes dans chaque région activée. AWS facture ces appels à votre compte.
</div>

## Données collectées {#data-collected}

Datadog collecte les limites de quota pour chaque service AWS qui signale des quotas pour votre compte. Il signale les pourcentages d'utilisation pour un ensemble plus restreint de services, identifiés par le tag `service_code` :

| Service | `service_code` |
| --- | --- |
| Amazon EC2 | `ec2` |
| Amazon VPC | `vpc` |
| AWS Lambda | `lambda` |
| Elastic Load Balancing | `elasticloadbalancing` |
| Amazon RDS | `rds` |
| Amazon DynamoDB | `dynamodb` |
| AWS IAM | `iam` |
| Amazon CloudWatch Logs | `logs` |
| AWS KMS | `kms` |

`aws.servicequota.percentage_used` est tagué avec `service_code`, `quota_code`, `quota_name`, `region` et `adjustable`, ainsi qu'avec les tags de votre compte. Utilisez-la dans des [dashboards][3] et des [moniteurs][4] comme n'importe quelle autre métrique.

Le dashboard [AWS Service Quota Usage][6] prêt à l'emploi affiche ces données pour vos comptes, filtrables par service, région, compte et selon que le quota peut être augmenté ou non. Clonez-le pour ajouter vos propres widgets.

**Remarque** : AWS ne publie pas de métrique d'utilisation pour chaque quota, donc Datadog ne rapporte un pourcentage que pour les quotas qui en possèdent une. Les quotas sans métrique d'utilisation, ainsi que les quotas pour les services en dehors de cette liste, voient tout de même leurs limites collectées.

## Interroger les limites de quota {#query-quota-limits}

`aws.servicequota.percentage_used` indique à quel point un compte se rapproche d'un quota, mais pas la valeur de la limite. Il couvre également uniquement les services listés dans la section [Données collectées](#data-collected). Pour voir les limites appliquées pour chaque quota collecté pour votre compte, interrogez-les dans le [DDSQL Editor][5] et enregistrez éventuellement les résultats dans un dashboard.

1. Accédez au [DDSQL Editor][5] et saisissez la requête suivante. Remplacez `<ACCOUNT_ID>` par votre ID de compte AWS et `<SERVICE_CODE>` par un service, tel que `ec2` :

   {{< code-block lang="sql" >}}
SELECT
  CASE
    WHEN q.global_quota OR split_part(q.quota_arn, ':', 4) = '' THEN 'GLOBAL'
    ELSE split_part(q.quota_arn, ':', 4)
  END                 AS region,
  q.account_id,
  q.service_code,
  q.quota_code,
  q.quota_name,
  q.value             AS limit_value,
  u.value             AS percent_used,
  q.adjustable
FROM aws.service_quotas_service_quota q
LEFT JOIN dd.metrics_scalar(
  'reduce(max:aws.servicequota.percentage_used{*} by {aws_account,service_code,quota_code,region}, max)'
) u
  ON  u.tags->'aws_account'  = q.account_id
  AND u.tags->'service_code' = q.service_code
  AND u.tags->'quota_code'   = lower(q.quota_code)
  AND u.tags->'region'       = split_part(q.quota_arn, ':', 4)
WHERE q.account_id   = '<ACCOUNT_ID>'
  AND q.service_code = '<SERVICE_CODE>'
ORDER BY
  percent_used DESC NULLS LAST,
  region,
  q.quota_name
LIMIT 100
   {{< /code-block >}}

1. Cliquez sur {{< ui >}}Run{{< /ui >}} pour vérifier les résultats, puis cliquez sur {{< ui >}}Save{{< /ui >}} pour enregistrer la requête.
1. Cliquez sur {{< ui >}}Save to dashboard{{< /ui >}} et choisissez le dashboard auquel l'ajouter.
1. Sélectionnez les colonnes à afficher dans le widget.

Chaque ligne correspond à un quota dans une région, avec la limite collectée par Datadog, le pourcentage de cette limite utilisé et la possibilité d'augmenter le quota. Les quotas les plus proches de leur limite sont listés en premier.

**Remarque** : La requête renvoie une ligne par quota et par région, et la plupart des comptes comptent plus de quotas que la limite de 100 lignes `LIMIT`. Conservez le tri par défaut par `percent_used` ou ajoutez une région à la clause `WHERE`. Un tri uniquement par région ne renvoie que les quotas de la première région.

Pour voir tous les services du compte, supprimez la ligne `AND q.service_code = '<SERVICE_CODE>'` de la clause `WHERE`. Pour rechercher un quota unique dans toutes les régions, remplacez cette ligne par un filtre de code de quota, tel que `AND q.quota_code = 'L-1216C47A'`. Ces comparaisons sont sensibles à la casse et les valeurs `quota_code` sont en majuscules. La requête met le code en minuscules lors de la jointure avec la métrique, car Datadog convertit les valeurs des tags de métrique en minuscules.

Notez les points suivants concernant les résultats :

- **`region`** est dérivé de l'ARN du quota. Les quotas qui s'appliquent à l'ensemble du compte, comme la plupart des quotas IAM, sont signalés comme `GLOBAL`.
- **`percent_used`** est vide lorsqu'AWS ne publie aucune métrique d'utilisation pour ce quota. La limite reste exacte ; seul le pourcentage n'est pas disponible.
- **`limit_value`** est dans l'unité qu'AWS rapporte pour ce quota, ce qui correspond à un simple décompte pour la plupart des quotas et à une taille ou un taux pour les autres. Les unités ne sont pas comparables entre les quotas, évitez donc de classer des quotas sans rapport sur la seule base de cette valeur.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.aws.amazon.com/general/latest/gr/aws_service_limits.html
[2]: https://app.datadoghq.com/integrations/amazon-web-services
[3]: /fr/dashboards/
[4]: /fr/monitors/types
[5]: /fr/ddsql_editor/
[6]: https://app.datadoghq.com/dash/integration/aws_servicequotas