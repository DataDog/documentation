---
description: Identifiez les groupes AWS Auto Scaling à évaluer pour une migration
  vers Spot, comparez les économies estimées et examinez les types d'instances compatibles.
further_reading:
- link: integrations/amazon_web_services/
  tag: Documentation
  text: Intégration AWS
- link: cloud_cost_management/setup/aws/
  tag: Documentation
  text: Configurer AWS Cloud Cost Management
title: Évaluer les groupes AWS Auto Scaling pour la migration Spot
---
{{< callout url="https://www.datadoghq.com/product-preview/spot-migration-assessment/" header="faux" >}}
L'évaluation de la migration Spot est en préversion. Remplissez le formulaire pour demander l'accès.
{{< /callout >}}

## Présentation {#overview}

<!-- vale Datadog.words_case_insensitive = NO -->
L'évaluation de la migration Spot identifie les groupes Amazon EC2 Auto Scaling (ASG) candidats à un passage des instances à la demande aux instances Spot. Utilisez-la pour comparer les économies mensuelles estimées, examiner le potentiel Spot et inspecter les types d'instances de remplacement compatibles dans les comptes et régions AWS connectés.
<!-- vale Datadog.words_case_insensitive = YES -->

L'évaluation utilise les données de ressources AWS collectées par Datadog, jusqu'à 30 jours de métriques ASG, ainsi que les données de tarification et d'interruption AWS. Lorsque disponible, Cloud Cost Management fournit la base de référence actuelle des coûts de calcul.

Le potentiel Spot aide à prioriser les groupes pour l'investigation. Avant de migrer, validez que l'application peut tolérer les interruptions et s'exécuter sur les types d'instances suggérés. L'évaluation ne modifie pas les ressources AWS.

## Configuration {#setup}

1. [Connectez les comptes AWS][1] qui contiennent les ASG.
2. Activez la collecte de ressources pour ces comptes et régions avec les [autorisations de collecte de ressources de l'intégration AWS][2]. L'évaluation nécessite des informations sur les ASG et les paramètres de lancement EC2 utilisés par ces groupes.
3. Dans l'onglet **Metric Collection** de l'intégration AWS, activez l'espace de nom `AWS/AutoScaling`. Vérifiez que les filtres de métriques incluent `aws.autoscaling.group_in_service_instances`. Vous n'avez pas besoin d'activer l'espace de nom `AWS/EC2`.
4. (Recommandé) [Activez les métriques de groupe dans AWS][3], y compris `GroupInServiceInstances`, afin que les estimations puissent utiliser l'historique des instances en cours d'exécution.
5. (Facultatif) [Configurez Cloud Cost Management pour AWS][8] pour baser les estimations de coûts actuelles sur vos coûts AWS réels. En l'absence de données de coût pour un ASG, l'évaluation utilise les prix à la demande publics.

Les estimations sont plus représentatives avec un historique complet de 30 jours. Si l'historique des instances est manquant, les estimations utilisent la capacité souhaitée configurée de l'ASG lorsque cela est possible.

## Rechercher des groupes à évaluer {#find-groups-to-evaluate}

1. Ouvrez [l'évaluation de migration Spot][4].
2. Vérifiez l'horodatage **Assessed** pour voir quand l'évaluation a été mise à jour pour la dernière fois. Les résultats reflètent la dernière évaluation terminée.
3. Filtrez par compte AWS ou par région, ou recherchez un ASG par nom. Utilisez **Spot candidacy** pour filtrer selon la note **Spot potential**.
4. Examinez les économies mensuelles estimées et le **Spot potential** de chaque groupe.
5. Sélectionnez un ASG pour ouvrir ses détails.

L'évaluation couvre les groupes en cours d'exécution configurés pour utiliser uniquement des instances à la demande. Les résultats ne constituent pas un inventaire complet de vos ASG. Les groupes suivants n'apparaissent pas dans l'évaluation :

- Groupes déjà configurés pour Spot
- Groupes utilisant une capacité pondérée ou une sélection d'instances basée sur des attributs
- Groupes pour lesquels les données de ressource ou de marché nécessaires pour effectuer une évaluation sont manquantes

Les groupes ayant une capacité insuffisante sont masqués par défaut. Pour inspecter ces groupes, sélectionnez **Show ASGs outside migration scope** (si disponible).

### Interpréter la note de potentiel Spot {#interpret-the-spot-potential-rating}

| Potentiel Spot | Comment l'utiliser |
| --- | --- |
| **HIGH** | Les types de remplacement disponibles, les données d'interruption et les économies estimées font de ce groupe un candidat solide pour Spot. Validez le comportement de l'application avant la migration. |
| **MEDIUM** | Le groupe présente un potentiel pour Spot, mais certains signaux d'évaluation nécessitent un examen plus approfondi. Vérifiez l'explication et les preuves justificatives dans le panneau de détails avant de migrer. |
| **LOW** | Examinez l'explication dans le panneau de détails. Le groupe peut manquer d'instances suffisantes, de diversité de remplacement compatible ou d'économies estimées positives. |

Une note élevée ne garantit pas la capacité Spot ni la résilience de l'application. L'absence d'historique ou une zone de disponibilité unique ne rend pas, à elle seule, un groupe inadapté à Spot.

## Examiner un groupe {#review-a-group}

Utilisez le panneau de détails pour inspecter :

- **Monthly costs** : Comparez la référence actuelle avec le coût projeté et les économies estimées.
- **Projected cost at your Spot mix** : Ajustez le pourcentage Spot pour comparer les scénarios de coûts.
- **Spot pricing by instance type** : Examinez les types suggérés, les prix horaires publics, les zones de disponibilité et le risque d'interruption.
- **Spot potential** : Examinez les éléments justifiant l'évaluation, notamment la capacité observée, le rattachement à un équilibreur de charge et la diversité des types de remplacement.
- **Instance and cost history** : Inspectez l'historique des instances en cours d'exécution et des coûts de calcul lorsque les données sont disponibles.

Les types de remplacement sont filtrés pour vérifier la compatibilité matérielle avec les types d'instance actuels. Validez la prise en charge des AMI, les performances de l'application, le stockage et les exigences réseau avant de les utiliser. Configurez plusieurs types d'instance appropriés afin qu'AWS dispose de davantage d'options de capacité.

Le risque d'interruption provient des données de [AWS Spot Instance Advisor][6] et décrit les plages d'interruption historiques. Il ne prédit pas les interruptions pour une instance spécifique. Envisagez d'utiliser plus d'une zone de disponibilité et suivez les [meilleures pratiques AWS Spot][7] lors de la planification d'une migration.

## Comprendre les estimations d'économies {#understand-savings-estimates}

Le scénario par défaut modélise **50 % de capacité Spot et 50 % de capacité à la demande**. Les estimations mensuelles utilisent 730 heures et le nombre moyen d'instances en cours d'exécution observé lorsqu'il est disponible. Sans cet historique, l'estimation au prix public suppose que la capacité souhaitée configurée fonctionne pendant tout le mois.

La référence de coût actuelle dépend de la disponibilité des données :

| Référence | Ce qu'elle représente |
| --- | --- |
| **Current monthly** | Coût de calcul mensuel estimé à partir des coûts AWS nets amortis enregistrés dans Cloud Cost Management, sans ajustements de coûts personnalisés. |
| **Modeled current monthly** | Coût de calcul estimé aux prix publics à la demande, ajusté par la **On-Demand discount** que vous saisissez. |

Le coût projeté combine la part restante de la référence actuelle avec les prix Spot publics pour les types de remplacement. Par exemple, prenez une référence mensuelle de 1 000 $ et une estimation de 400 $ pour la même capacité entièrement sur Spot. Une répartition de 50 % sur Spot donne un coût projeté de 700 $ par mois, soit 300 $ d'économies estimées.

Pour les estimations basées sur les prix publics, saisissez une **On-Demand discount** effective pour comparer Spot aux tarifs à la demande remisés. Ce contrôle n'applique pas d'autre remise aux coûts de Cloud Cost Management. Une remise qui supprime les économies positives peut faire passer le potentiel Spot à **LOW**.

Pour explorer d'autres pourcentages, ajustez le pourcentage Spot dans **Projected cost at your Spot mix**. Cela met à jour les coûts projetés et les économies estimées pour le mix sélectionné. Le potentiel Spot continue de refléter le scénario par défaut de 50 %.

Les estimations au prix public utilisent la tarification Linux et excluent les frais de licence logicielle. Les estimations couvrent les coûts de calcul et ne garantissent pas une réduction de la facture AWS. Le scénario Cloud Cost Management suppose que les engagements libérés par la migration peuvent être utilisés ailleurs. Examinez l'utilisation des Savings Plans et des instances réservées avant d'agir sur les économies estimées.

## Résoudre les problèmes liés aux résultats d'évaluation manquants ou obsolètes {#troubleshoot-missing-or-stale-assessment-results}

| Ce que vous voyez | Ce qu'il faut vérifier |
| --- | --- |
| **L'évaluation est en cours de préparation** | Une évaluation terminée n'est pas encore disponible. Vérifiez la collecte des ressources et les autorisations, puis revenez une fois l'évaluation terminée. |
| Un ASG est manquant | Effacez les filtres du tableau et sélectionnez **Show ASGs outside migration scope**. Vérifiez la collecte des comptes et des régions, les instances en cours d'exécution et la configuration des groupes pris en charge. L'absence de paramètres de lancement, de tarification ou de données d'interruption peut empêcher une évaluation. |
| Aucun historique des instances en cours d'exécution | Vérifiez la publication des métriques de groupe AWS et la collecte Datadog de `aws.autoscaling.group_in_service_instances`. Une collecte nouvellement activée ne fournit pas immédiatement un historique complet de 30 jours. |
| Estimations au prix public au lieu des coûts de Cloud Cost Management | Vérifiez la [configuration d'AWS Cloud Cost Management][8] et les données de coût attribuées à l'ASG pour la période d'évaluation. La tarification publique est l'option de secours lorsque des données de coût utilisables ne sont pas disponibles. |
| Un graphique d'historique est absent | Les graphiques sont masqués lorsque les données ne sont pas disponibles. L'historique des coûts disponible peut toujours apparaître sans historique des instances en cours d'exécution. |
Résultats | **obsolètes** | L'évaluation affichée date de plus de 48 heures. Vérifiez les paramètres de collecte et contactez le [support Datadog][5] si les résultats restent obsolètes. L'actualisation de la page charge la dernière évaluation terminée. |

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/getting_started/integrations/aws/
[2]: /fr/integrations/amazon_web_services/#resource-collection
[3]: https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-metrics.html#as-enable-group-metrics
[4]: https://app.datadoghq.com/integrations/amazon-web-services/spot-assessment
[5]: /fr/help/
[6]: https://aws.amazon.com/ec2/spot/instance-advisor/
[7]: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/spot-best-practices.html
[8]: /fr/cloud_cost_management/setup/aws/