---
aliases:
- /fr/integrations/faq/i-can-t-filter-out-my-elb-instances-will-i-be-charged-for-them/
title: Facturation de l'intégration AWS
---
## Présentation {#overview}

Datadog facture les hosts AWS exécutant le Datadog Agent ainsi que toutes les instances EC2 détectées par l'intégration Datadog-AWS. **Vous n'êtes pas facturé deux fois** si vous exécutez l'Agent sur une instance EC2 détectée par l'intégration AWS.

**IMPORTANT** : Datadog utilise les métadonnées d'instance EC2 pour éviter de vous facturer deux fois les hosts qui exécutent l'Agent et qui sont également analysés par l'intégration AWS. Si vos instances EC2 nécessitent [Instance Metadata Service Version 2 (IMDSv2)][1] au lieu d'IMDSv1, effectuez l'une des opérations suivantes pour éviter une double facturation :
- Utilisez l'Agent en version `7.64.0` ou supérieure
- Définissez le paramètre `ec2_prefer_imdsv2` sur `true` dans votre [configuration de l'Agent][2]

La configuration des tuiles d'intégration Fargate et Lambda, ainsi que de toute métrique personnalisée, a un impact sur votre facture Datadog.

Les autres ressources AWS telles qu'ELB, RDS et DynamoDB ne font pas partie de la facturation mensuelle de l'infrastructure, et les exclusions de configuration ne s'appliquent pas.

## Exclusion de ressources AWS {#aws-resource-exclusion}

Vous pouvez limiter les métriques AWS collectées pour certains services à des ressources spécifiques. Sur la [page d'intégration Datadog-AWS][3], sélectionnez le compte AWS et cliquez sur l'onglet {{< ui >}}Metric Collection{{< /ui >}}. Sous {{< ui >}}Limit Metric Collection to Specific Resources{{< /ui >}}, sélectionnez un service AWS et un type de ressource. Ensuite, saisissez une expression de filtre basée sur les tags personnalisés définis sur ces ressources. Sélectionnez `* (all resource types)` pour appliquer un filtre à chaque type de ressource de ce service. Les ressources qui ne correspondent pas à un filtre pour leur service n'envoient pas de métriques.

Dans une expression de filtre, combinez les tags avec `AND` ou `OR`, excluez avec `!`, regroupez avec des parenthèses et utilisez `*` ou `?` comme caractères génériques. Par exemple : `env:prod AND team:web`.

**Remarque** : si vous utilisez la notation d'exclusion (`!`), vérifiez que la ressource ne possède pas le tag spécifié.

{{< img src="account_management/billing/aws-resource-exclusion.png" alt="L'onglet Metric Collection d'un compte AWS sur la page d'intégration AWS de Datadog, montrant l'option permettant de limiter la collecte de métriques à des ressources spécifiques en sélectionnant un service AWS, un type de ressource et une expression de filtre." >}}

Vous pouvez également limiter les métriques AWS avec l'[API d'intégration AWS v2][4] en utilisant le champ `resource_type_tag_filters`. Pour plus de détails sur la façon dont le filtrage par type de ressource remplace le filtrage basé sur l'espace de noms, consultez [Modifications apportées au filtrage des tags de métriques AWS][10].

**Remarque** : Seuls EC2 (hosts), Lambda (fonctions actives), CloudWatch Custom Metrics (métriques personnalisées) et les [conteneurs][9] sont facturables par Datadog. Les métriques intégrées pour les autres services que vous pouvez filtrer n'entraînent pas de frais Datadog.

### EC2 {#ec2}

Pour filtrer les métriques EC2, sélectionnez `ec2` comme service AWS et `instance` ou `* (all resource types)` comme type de ressource, puis saisissez votre expression de filtre. Pour EC2, les deux options s'appliquent aux mêmes ressources : les instances EC2 et les volumes EBS qui leur sont attachés. Les volumes EBS ne peuvent pas être sélectionnés en tant que type de ressource distinct.

{{< img src="account_management/billing/aws-resource-exclusion-ec2.png" alt="Un filtre de ressource AWS avec ec2 sélectionné comme service AWS, instance comme type de ressource, et l'expression de filtre env:prod AND team:web." >}}

Lorsque vous ajoutez des limites à un compte AWS existant, les instances précédemment découvertes peuvent rester dans l'[Infrastructure List][5] pendant une durée maximale de deux heures. Pendant la période de transition, les instances EC2 affichent un statut `???`. Les instances avec le statut `???` ne sont pas prises en compte dans votre facturation.

Les hosts sur lesquels un Agent est en cours d'exécution s'affichent toujours et sont inclus dans la facturation. Utilisez un filtre EC2 pour restreindre la collecte de métriques `aws.ec2.*` depuis AWS et pour limiter les instances EC2 que l'intégration AWS rapporte en tant que hosts.

#### Exemples {#examples}

Le filtre suivant exclut toutes les instances EC2 qui contiennent le tag `datadog:no` :

```
!datadog:no
```

Le filtre suivant collecte uniquement les métriques des instances EC2 qui contiennent à la fois les tags `env:prod` et `team:web` :

```
env:prod AND team:web
```

Le filtre suivant collecte _uniquement_ les métriques des instances EC2 taguées `datadog:monitored`, `env:production`, **ou** `instance-type:c1.*`, **et non** `region:us-east-1` :

```
(datadog:monitored OR env:production OR instance-type:c1.*) AND !region:us-east-1
```

**Remarque** : Dans Datadog, les lettres majuscules sont converties en minuscules et les espaces sont remplacés par des traits de soulignement. Par exemple, pour collecter des métriques à partir d'instances EC2 avec le tag `Team:Frontend App`, dans Datadog, le tag appliqué doit être `team:frontend_app`.
 
### CloudWatch Metric Streams avec Amazon Data Firehose {#cloudwatch-metric-streams-with-amazon-data-firehose}

Vous pouvez éventuellement [envoyer des métriques CloudWatch à Datadog à l'aide de CloudWatch Metric Streams et d'Amazon Data Firehose][8] au lieu d'utiliser la méthode d'interrogation par API par défaut. Le filtrage par tag configuré dans la tuile d'intégration AWS **s'applique également** aux CloudWatch Metric Streams.

## Vérifier si un host est surveillé par l'Agent ou par AWS {#check-if-a-host-is-monitored-by-the-agent-or-aws}

Dans la Host List de l'Infrastructure :

- **Surveillé par l'intégration AWS**

  Si un host affiche uniquement le logo AWS, ou si ses métriques sont limitées à l'espace de noms `aws.*`, cela indique que le host est surveillé exclusivement via l'intégration AWS.

  {{< img src="account_management/billing/infra-aws.png" alt="Host List de l'Infrastructure montrant plusieurs hosts avec uniquement le logo AWS, indiquant une surveillance via l'intégration AWS." >}}

- **Surveillé par le Datadog Agent**

  Si un host affiche le logo du Datadog Agent mais pas le logo AWS, ou si ses métriques sont collectées par le Datadog Agent (comme `datadog.*`, `system.*`, etc.), cela indique que le host est surveillé par le Datadog Agent.

  {{< img src="account_management/billing/infra-agent.png" alt="Host List de l'Infrastructure affichant un host avec le logo du Datadog Agent mais sans logo AWS, indiquant une surveillance via le Datadog Agent." >}}

## Dépannage {#troubleshooting}

Pour toute question technique, contactez le [support Datadog][6].

Pour toute question relative à la facturation, contactez votre responsable [Customer Success][7].

[1]: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html
[2]: /fr/agent/configuration/agent-configuration-files/
[3]: https://app.datadoghq.com/integrations/amazon-web-services
[4]: /fr/api/latest/aws-integration/
[5]: /fr/infrastructure/
[6]: /fr/help/
[7]: mailto:success@datadoghq.com
[8]: /fr/integrations/guide/aws-cloudwatch-metric-streams-with-kinesis-data-firehose/?tab=cloudformation#streaming-vs-polling
[9]: /fr/account_management/billing/containers/
[10]: /fr/integrations/guide/aws-tag-filtering-by-resource-type/