---
aliases:
- /fr/cloud_cost_management/custom_allocation_rules
description: Répartissez les coûts cloud en fonction de règles de répartition personnalisées.
further_reading:
- link: https://docs.datadoghq.com/cloud_cost_management/?tab=aws#overview
  tag: Documentation
  text: Cloud Cost Management
- link: https://www.datadoghq.com/blog/cloud-cost-management-ai-costs/
  tag: Blog
  text: Répartissez les coûts de l'IA entre les fournisseurs avec Datadog Cloud Cost
    Management
- link: https://www.datadoghq.com/blog/finops-at-datadog/
  tag: Blog
  text: Comment nous avons créé une pratique FinOps réussie chez Datadog
title: Règles d'allocation personnalisées
---
## Présentation {#overview}

Les règles de répartition personnalisées vous permettent de répartir et d'attribuer les coûts partagés à tous les tags disponibles, tels que les équipes, les projets ou les environnements, pour assurer un suivi précis des coûts et une refacturation interne précise.

Les méthodes de répartition suivantes sont disponibles :

 | Méthode de répartition | Description | Cas d'utilisation | Exemple |
 | ----------------  | ----------- | -------- | --------|
 | Équitable | Répartissez les coûts équitablement entre toutes les destinations. | Scénarios où chaque équipe, projet ou environnement doit se voir facturer le même montant pour un coût partagé. | Les coûts de support non tagués sont répartis équitablement entre les équipes `teamA`, `teamB` et `teamC`. |
 | Personnalisée | Répartissez les coûts entre les destinations selon les pourcentages que vous définissez. | Scénarios où des règles métier ou des accords déterminent le montant que chaque équipe doit payer. | Les coûts de support non tagués sont répartis à hauteur de 60 % pour `teamA`, 30 % pour `teamB` et 10 % pour `teamC`. |
 | Proportionnelle aux dépenses | Répartissez les coûts en fonction de la part de chaque destination dans les dépenses totales. | Scénarios où les équipes doivent payer proportionnellement à leurs dépenses réelles. | Les coûts de support non tagués sont répartis entre les équipes `teamA`, `teamB` et `teamC` en fonction de leur part dans les dépenses totales sur Amazon EC2.|
 | Dynamique par métrique | Répartissez les coûts en fonction de la part de chaque destination dans l'utilisation totale. | Scénarios où les équipes doivent payer proportionnellement à leur utilisation réelle. | Les coûts PostgreSQL partagés sont répartis entre les équipes en fonction du temps total d'exécution des requêtes de chacune. |

Les règles de répartition personnalisées s'appliquent après [Tag Pipelines][1], ce qui permet de répartir les coûts selon les derniers tags définis par les utilisateurs. Les coûts sont répartis quotidiennement. La répartition des coûts peut s'appliquer aux coûts d'AWS, de Google Cloud, d'Azure et d'Oracle Cloud, ainsi qu'à ceux de tous les fournisseurs SaaS que vous avez configurés.

Vous pouvez gérer les règles de répartition personnalisées via l'[API][4], [Terraform][5] ou directement dans Datadog en suivant les instructions ci-dessous.

## Créer une règle de répartition personnalisée {#create-a-custom-allocation-rule}

### Étape 1 - Définir la source {#step-1-define-the-source}

1. Accédez à [{{< ui >}}Cloud Cost{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Custom Allocation Rules{{< /ui >}}][2] et cliquez sur {{< ui >}}Add New Rule{{< /ui >}} pour commencer.
2. Dans le menu déroulant, sélectionnez les coûts partagés que vous souhaitez allouer.

   _Exemple : coûts de support non tagués, coûts de base de données partagés._

**Remarque :** Lorsque vous définissez plusieurs filtres sources, ils sont combinés avec une logique **ET** — une ligne de coût doit correspondre à **toutes** les conditions de filtre pour être sélectionnée pour la répartition. Au sein d'un même filtre, les conditions `in` et `not in` utilisent une logique **OU**, correspondant à **n'importe laquelle** des valeurs listées. Par exemple, le filtrage par `aws_product is ec2` et `aws_usage_type in [BoxUsage:m7g.16xlarge, BoxUsage:c6g.8xlarge]` sélectionne les coûts pour lesquels le produit est EC2 **ET** le type d'utilisation correspond à l'un de ces types d'instance. Pour appliquer une logique OU entre différents tags, créez des règles de répartition distinctes.


### Étape 2 - Choisir une méthode de répartition {#step-2-choose-an-allocation-method}

Vous trouverez ci-dessous une description du fonctionnement de chaque méthode de répartition avec des exemples.

{{< tabs >}}

{{% tab "Répartition égale" %}}

{{< img src="cloud_cost/custom_allocation_rules/even_diagram.png" alt="Diagramme illustrant la stratégie de répartition égale" style="width:70%;" >}}

Avec la stratégie de répartition égale, les coûts sont répartis de manière égale entre les tags de destination. [Appliquez un filtre](#step-4---optional-apply-filters) pour affiner la partie de la facture qui détermine les proportions.

{{< img src="cloud_cost/custom_allocation_rules/ui-even.png" alt="La stratégie de répartition égale telle qu'elle apparaît dans Datadog" style="width:90%;" >}}

{{% /tab %}}

{{% tab "Pourcentage personnalisé" %}}

{{< img src="cloud_cost/custom_allocation_rules/custom_percentage_diagram.png" alt="Diagramme illustrant la stratégie de répartition égale" style="width:70%;" >}}

Avec la stratégie de pourcentage personnalisé, vous pouvez définir des pourcentages personnalisés statiques pour les tags de destination que vous sélectionnez. Par exemple, si vous avez 3 destinations (`teamA`, `teamB`, `teamC`), vous pouvez allouer 60 % à `teamA`, 30 % à `teamB` et 10 % à `teamC`.

{{< img src="cloud_cost/custom_allocation_rules/ui-custom.png" alt="La stratégie de répartition égale telle qu'elle apparaît dans Datadog" style="width:90%;" >}}

{{% /tab %}}

{{% tab "Proportionnel" %}}

{{< img src="cloud_cost/custom_allocation_rules/proportional_diagram-2.png" alt="Diagramme illustrant la stratégie de répartition proportionnelle" style="width:70%;" >}}

Les coûts sont alloués en fonction des dépenses proportionnelles des valeurs de destination. De la même manière qu'avec la répartition égale, vous pouvez personnaliser davantage votre répartition en définissant des filtres et des partitions.

Dans le diagramme précédent, la barre rose représente un filtre sur la répartition des coûts. Avec ce filtre appliqué, les frais de support EC2 sont répartis entre les équipes _en fonction de la part de chaque équipe dans les dépenses EC2 globales_.

Pour créer une règle pour cette répartition, vous pouvez :

- Définissez les coûts à répartir (source) : frais de support EC2 (`aws_product:support`).
- Choisissez la méthode de répartition : {{< ui >}}Proportional by spend{{< /ui >}}.
- Choisissez le [tag de destination](#step-3---define-the-destination) selon lequel répartir vos coûts : User (`User A`, `User B`, `User C`).
- Affinez la répartition en appliquant des [filtres](#step-4---optional-apply-filters) : EC2 (`aws_product:ec2`).
- Créez des sous-répartitions en [partitionnant](#step-5---optional-apply-a-partition) la règle de répartition : environnement (`env`).

Vous pouvez également spécifier comment les proportions de coûts doivent être partitionnées pour garantir des répartitions spécifiques à chaque segment. Par exemple, si vous partitionnez vos coûts par environnement en utilisant des tags comme `staging` et `production`, les proportions sont calculées séparément pour chaque environnement. Cela garantit que les répartitions sont basées sur les proportions spécifiques au sein de chaque partition.

{{< img src="cloud_cost/custom_allocation_rules/ui-proportional-by-spend.png" alt="La stratégie de répartition proportionnelle telle qu'elle apparaît dans Datadog" style="width:90%;" >}}

{{% /tab %}}

{{% tab "Dynamique par métrique" %}}

<div class="alert alert-info">La méthode de répartition Dynamique par métrique nécessite un <a href="https://www.datadoghq.com/pricing/?product=cloud-cost-management#products">plan CCM Enterprise</a>.</div>

{{< img src="cloud_cost/custom_allocation_rules/dynamic_diagram.png" alt="Diagramme illustrant la stratégie dynamique par métrique" style="width:70%;" >}}

La répartition basée sur les métriques offre la possibilité de diviser les coûts en fonction des [requêtes de métriques][1] de Datadog. En utilisant des métriques de performance pour allouer les dépenses, vous pouvez allouer les coûts avec plus de précision en fonction des modèles d'utilisation des applications.

Par exemple, cette requête de métriques PostgreSQL `sum:postgresql.queries.time{*} by {user}.as_count()` suit le temps d'exécution total des requêtes par utilisateur. Les valeurs relatives sont ensuite utilisées pour déterminer quelle proportion des coûts totaux de PostgreSQL doit être allouée à chaque utilisateur.

Pour créer une règle pour cette répartition, vous pourriez :

- Définissez les coûts à répartir (source) : coûts PostgreSQL (`azure_product_family:dbforpostgresql`).
- Choisissez la méthode de répartition : {{< ui >}}Dynamic by metric{{< /ui >}}
- Choisissez le [tag de destination](#step-3---define-the-destination) selon lequel répartir vos coûts : User (`User A`, `User B`, `User C`).
- Définissez la requête de métrique utilisée pour répartir les coûts de la source : temps d'exécution des requêtes par utilisateur (`sum:postgresql.queries.time{*}` by `{user}.as_count`).
- Créez des sous-répartitions en [partitionnant](#step-5---optional-apply-a-partition) la règle de répartition : environnement (`env`).

{{< img src="cloud_cost/custom_allocation_rules/ui-dynamic-by-metric.png" alt="La stratégie de répartition dynamique par métrique telle qu'elle apparaît dans Datadog" style="width:90%;" >}}

[1]: /fr/metrics/#querying-metrics

{{% /tab %}}

{{< /tabs >}}

### Étape 3 - Définir la destination {#step-3-define-the-destination}

Décidez quelles dimensions, telles que `team`, `department` ou `service`, reçoivent les coûts alloués. Par exemple :

Vous pouvez sélectionner plusieurs valeurs pour votre tag de destination. Par exemple, si vous sélectionnez le tag `team`, vous pouvez choisir des équipes spécifiques comme `teamA`, `teamB` et `teamC` pour recevoir les coûts alloués.

### Étape 4 - (facultatif) Appliquer un ou plusieurs filtres {#step-4-optional-apply-filters}

Appliquez un filtre sur l'ensemble de la règle d'allocation. Les filtres vous aident à cibler la règle d'allocation sur le sous-ensemble pertinent de vos dépenses cloud.

_Exemple : Appliquer l'allocation des coûts uniquement lorsque l'environnement est la production._

- {{< ui >}}Proportional by spend{{< /ui >}} : Supposons que vous allouiez les coûts partagés au tag d'équipe proportionnellement aux dépenses de chaque équipe. Vous pouvez ajouter un filtre pour créer une répartition des coûts proportionnelle aux dépenses de l'équipe lorsque `aws_product` est `ec2`.
- {{< ui >}}Dynamic by metric{{< /ui >}} : Supposons que vous répartissiez les coûts PostgreSQL partagés sur le tag de service proportionnellement au temps d'exécution des requêtes de chaque service. Vous pouvez ajouter un filtre pour créer une répartition des coûts qui ne s'applique que lorsque `environment` est `production`.

### Étape 5 - (facultatif) Appliquer une partition {#step-5-optional-apply-a-partition}

Le partitionnement vous permet de diviser une règle de répartition unique en plusieurs sous-répartitions. Par exemple, au lieu de créer des règles distinctes pour chaque environnement (comme la production et la préproduction), vous pouvez créer une règle partitionnée par `environment`. Chaque sous-répartition partitionnée utilise la même structure de répartition, mais ne s'applique qu'aux coûts correspondant à cette valeur de tag.

**Remarque** : Pour Dynamic by Metric, le tag que vous sélectionnez pour le partitionnement doit exister à la fois dans vos données Cloud Cost et dans vos données de métriques.

{{< tabs >}}

{{% tab "Répartition égale" %}}

Avec cette partition, la même règle de répartition égale est appliquée à chaque environnement.

{{< img src="cloud_cost/custom_allocation_rules/even_partition_diagram.png" alt="Diagramme illustrant la stratégie de répartition égale avec partitionnement" style="width:100%;" >}}

{{% /tab %}}

{{% tab "Répartition proportionnelle" %}}

Avec cette partition, la même règle de répartition proportionnelle est appliquée à chaque environnement.

{{< img src="cloud_cost/custom_allocation_rules/proportional_partition_diagram-2.png" alt="Diagramme illustrant la stratégie de répartition proportionnelle avec partitionnement" style="width:100%;" >}}

{{% /tab %}}

{{% tab "Répartition dynamique par métrique" %}}

Avec cette partition, la même règle de répartition dynamique par métrique est appliquée à chaque environnement.

{{< img src="cloud_cost/custom_allocation_rules/dynamic_partition_diagram.png" alt="Diagramme illustrant la stratégie de répartition dynamique avec partitionnement" style="width:100%;" >}}

{{% /tab %}}

{{< /tabs >}}

## Gestion des règles {#managing-rules}
Les règles peuvent être modifiées et supprimées dans la section [Custom Allocation Rules][2] de la page des paramètres de Cloud Cost. Tous les champs, à l'exception du nom de la règle, peuvent être reconfigurés.

Lorsque vous supprimez une règle d'allocation personnalisée, l'allocation associée est automatiquement supprimée des données du mois en cours et du mois précédent dans un délai de 24 heures. Pour supprimer des allocations de données plus anciennes, contactez le [support Datadog][3] pour demander un retraitement rétroactif.

Vous pouvez également désactiver une règle d'allocation personnalisée sans la supprimer.

Les règles sont appliquées dans le même ordre que celui indiqué dans la liste.

## Visualiser vos allocations {#visualize-your-allocations}
L'application des modifications apportées aux règles d'allocation personnalisées peut prendre jusqu'à 24 heures. Une fois appliquées, les nouvelles allocations sont visibles dans l'ensemble de Cloud Cost Management. Les coûts alloués personnalisés incluent également un tag `allocated_by_rule`, indiquant le nom de la règle qui a appliqué l'allocation.

{{< img src="cloud_cost/custom_allocation_rules/visualize_your_allocations-1.png" alt="Visualiser vos allocations dans Datadog" style="width:90%;" >}}

## Pour aller plus loin {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/cloud_cost_management/allocation/tag_pipelines/
[2]: https://app.datadoghq.com/cost/settings/custom-allocation-rules
[3]: https://www.datadoghq.com/support/
[4]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/custom_allocation_rule
[5]: /fr/api/latest/cloud-cost-management/#create-custom-allocation-rule