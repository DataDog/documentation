---
aliases:
- /fr/cloud_cost_management/oracle/
further_reading:
- link: /cloud_cost_management/
  tag: Documentation
  text: Cloud Cost Management
- link: /cloud_cost_management/setup/aws
  tag: Documentation
  text: Obtenez des informations sur votre facture AWS
- link: /cloud_cost_management/azure
  tag: Documentation
  text: Obtenez des informations sur votre facture Azure
- link: /cloud_cost_management/setup/google_cloud
  tag: Documentation
  text: Obtenez des informations sur votre facture Google Cloud
- link: https://www.datadoghq.com/blog/monitor-oracle-ai-database-across-clouds/
  tag: Blog
  text: Surveiller Oracle AI Database sur plusieurs clouds avec Datadog
title: Oracle
---
## Présentation {#overview}

Pour configurer Cloud Cost Management pour Oracle Cloud Infrastructure (OCI) dans Datadog, vous devez :
1. Disposer d'une tenancy OCI
2. Avoir l'[intégration OCI][1] installée dans Datadog

## Configuration {#setup}

### Configurez l'intégration OCI {#configure-the-oci-integration}
Accédez à [Setup & Configuration][2], ajoutez un compte OCI et suivez les étapes pour configurer l'intégration OCI pour votre tenancy parente.

**Remarque** : Si l'intégration OCI a été créée sans la méthode QuickStart, vous devez suivre la [documentation][3] pour la migration QuickStart.

### Activez Cloud Cost Management {#enable-cloud-cost-management}
Une fois l'intégration créée, activez l'interrupteur de Cloud Cost Management.

{{< img src="cloud_cost/oci/oci_ccm_enablement.png" alt="Interrupteur permettant d'activer Cloud Cost Management" style="width:100%;" >}}

### Obtention des données historiques {#getting-historical-data}

Oracle Cloud Infrastructure conserve les rapports de coûts pendant 1 an. Lorsque vous activez Cloud Cost Management, Datadog ingère automatiquement jusqu'à 15 mois de données de coûts historiques disponibles à partir de ces rapports conservés (dans la limite d'un an, compte tenu de la durée de conservation fixée par Oracle).

Oracle ne propose pas de procédure pour récupérer des données historiques supplémentaires au-delà de celles déjà conservées dans les rapports de coûts.

## Types de coûts {#cost-types}
Vous pouvez visualiser vos données ingérées en utilisant les types de coûts suivants :

| Type de coût                                       | Description |
|-------------------------------------------------| ----------------------------------|
| `oci.cost.amortized`                            | Coût total des ressources allouées au moment de l'utilisation sur une période donnée. Les coûts incluent toutes les remises applicables. |
| `oci.cost.ondemand`                             | Coût public total des ressources à la demande, avant application des remises publiques et privées, sur une période donnée. |

### Tags prêts à l'emploi {#out-of-the-box-tags}
Datadog ajoute des tags prêts à l'emploi aux données de coûts ingérées pour vous aider à ventiler et à allouer davantage vos coûts. Ces tags sont issus de votre [export des coûts FOCUS][4] et facilitent la découverte et la compréhension des données de coûts.

Les tags par défaut suivants peuvent être utilisés pour filtrer et regrouper vos données :

| Nom du tag                         | Description du tag       |
| ---------------------------- | ----------------- |
| `availabilityzone`             | Identifiant attribué par le fournisseur pour une zone physiquement séparée et isolée au sein d'une région, qui assure une haute disponibilité et une tolérance aux pannes.|
| `billingaccountid`           | Identifiant attribué à un compte de facturation par le fournisseur.|
| `billingaccountname`          | Nom d'affichage attribué à un compte de facturation.|
| `billingcurrency`            | Identifiant représentant la devise dans laquelle les frais relatifs à des ressources ou à des services ont été facturés.|
| `chargecategory`              | Type de frais de niveau supérieur dans une ligne de facturation.|
| `chargedescription`                | Résumé autonome expliquant l'objet et le montant des frais.|
| `chargefrequency`  | Indication de la fréquence à laquelle des frais sont facturés, permettant de déterminer s'ils sont récurrents et de prévoir les frais futurs.|
| `chargesubcategory`| Représente la sous-classification des frais selon la façon dont ils sont facturés.|
| `commitmentdiscountcategory`| Indique si une utilisation a été réservée sans avoir lieu.|
| `commitmentdiscountid`| Identifiant attribué à une remise sur engagement par le fournisseur.|
| `commitmentdiscountname`| Nom d'affichage attribué à une remise sur engagement.|
| `commitmentdiscounttype`| Nom attribué par le fournisseur pour identifier le type de remise sur engagement appliquée.|
| `invoiceissuer` | Entité responsable de la facturation des ressources ou services consommés.|
| `pricingcategory` | Décrit le modèle de tarification appliqué aux frais au moment de l'utilisation ou de l'achat.|
| `pricingunit` | Unité de mesure spécifiée par le fournisseur pour déterminer les prix unitaires, indiquant comment le fournisseur évalue l'utilisation mesurée et les quantités achetées après l'application de règles de tarification telles que la tarification par bloc.|
| `providername` | Nom de l'entité qui a rendu les ressources ou services disponibles à l'achat.|
| `publishername` | Nom de l'entité qui produit les ressources ou services achetés.|
| `region` | Nom d'affichage attribué par le fournisseur pour une zone géographique isolée où une ressource est provisionnée ou un service est fourni.|
| `resourceid` | Identifiant attribué à une ressource par le fournisseur.|
| `resourcename` | Nom d'affichage attribué à une ressource.|
| `resourcetype` | Décrit le type de ressource auquel s'applique le montant facturé.|
| `servicecategory` | La classification de plus haut niveau d'un service basée sur la fonction principale du service.|
| `servicename` | Une offre pouvant être achetée auprès d'un fournisseur (par exemple, machine virtuelle cloud, base de données SaaS, services professionnels d'un intégrateur système).|
| `skuid` | Un identifiant unique attribué par le fournisseur qui correspond à un SKU précis.|
| `skupriceid` | Un identifiant unique attribué par le fournisseur qui correspond à un prix de SKU précis associé à une ressource ou à un service utilisé ou acheté.|
| `subaccountid` | Un identifiant attribué à un regroupement de ressources ou de services, souvent utilisé pour gérer l'accès et/ou les coûts.|
| `subaccountname` | Un nom attribué à un regroupement de ressources ou de services, souvent utilisé pour gérer l'accès et/ou les coûts.|
| `usageunit` | Une unité de mesure spécifiée par le fournisseur, indiquant comment le fournisseur évalue l'utilisation mesurée et les quantités achetées.|


#### Corrélation entre coûts et observabilité : {#cost-and-observability-correlation}

Visualiser les coûts dans le contexte des données d'observabilité est important pour comprendre comment les changements d'infrastructure influent sur les coûts, déterminer pourquoi les coûts évoluent et optimiser l'infrastructure en matière de coûts et de performances.

Datadog met à jour les tags d'identification des ressources sur les données de coût pour les principaux produits OCI afin de simplifier la corrélation entre l'observabilité et les métriques de coût. Par exemple, pour visualiser le coût et l'utilisation de chaque instance Compute, vous pouvez créer un tableau avec `oci.cost.amortized`, `oci.computeagent.cpu_utilization` et `oci.computeagent.memory_utilization` (ou toute autre métrique Compute), puis effectuer un regroupement par `host`. Pour visualiser l'utilisation et les coûts d'Object Storage côte à côte, vous pouvez représenter graphiquement `oci.objectstorage.stored_bytes` et `oci.cost.amortized` regroupés par `name`.

Les tags prêts à l'emploi suivants sont disponibles :
| Produit OCI        | Tag(s)                        |
| -------------------| ----------------------------- |
| Compute            | `host`                        |
| Object Storage     | `name`                        |

De plus, Datadog fournit les tags suivants qui peuvent être utilisés avec de nombreuses métriques d'observabilité. Par exemple, pour visualiser le coût et la durée d'exécution des fonctions OCI pour chaque compartiment, vous pouvez créer un tableau avec `oci.cost.amortized` et `oci.faas.function_execution_duration`, puis effectuer un regroupement par `compartment_id`.
| Nom du tag                         | Description du tag       |
| ---------------------------- | ----------------- |
| `compartment_id`             | L'identifiant (OCID) du compartiment.|
| `compartment_name`           | Le nom du compartiment.|
| `tenancy_ocid`          | L'identifiant (OCID) de la tenancy OCI.|
| `tenancy_name`            | Le nom de la tenancy OCI.|
| `resource_id`              | Un identifiant attribué à une ressource par le fournisseur.|
| `resource_type`                | Décrit le type de ressource auquel les frais s'appliquent.|
| `dd_resource_key`  | L'identifiant de ressource cloud canonique (CCRID) de la ressource. Identique à l'OCID pour OCI.|

### Allocation des coûts des conteneurs {#container-cost-allocation}
L'allocation des coûts des conteneurs n'est pas disponible pour OCI. Consultez [Container Cost Allocation][5] pour plus de détails.

## Pour aller plus loin {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/integrations/oracle-cloud-infrastructure/
[2]: https://app.datadoghq.com/cost/setup
[3]: /fr/integrations/oracle-cloud-infrastructure/?tab=createvcnrecommended#oci-integration-manual-to-quickstart-migration
[4]: https://docs.oracle.com/en-us/iaas/Content/Billing/Concepts/costusagereportsoverview.htm
[5]: /fr/cloud_cost_management/allocation/container_cost_allocation/