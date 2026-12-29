---
further_reading:
- link: /cloud_cost_management/
  tag: Documentation
  text: Cloud Cost Management
- link: /cloud_cost_management/setup/aws
  tag: Documentation
  text: Obtenez des informations sur votre facture AWS
- link: /cloud_cost_management/setup/azure
  tag: Documentation
  text: Obtenez des informations sur votre facture Azure
- link: /cloud_cost_management/setup/google_cloud
  tag: Documentation
  text: Obtenez des informations sur votre facture Google Cloud
- link: /cloud_cost_management/setup/oracle
  tag: Documentation
  text: Obtenez des informations sur votre facture Oracle
title: Nebius Cloud
---
## Prérequis {#prerequisites}

Avant de configurer Cloud Cost Management pour Nebius Cloud, assurez-vous de disposer des éléments suivants :

- Un compte Nebius Cloud

## Configuration {#setup}

### Configurer l'intégration Nebius Cloud {#configure-the-nebius-cloud-integration}
Accédez à [Provider Settings sur la page des coûts cloud][1], ajoutez un compte Nebius Cloud et suivez les étapes pour configurer l'intégration Nebius Cloud.

### Configurer une exportation de coûts {#configure-a-cost-export}
Dans la console Nebius, accédez à **Billing > Export > Periodic Export** et créez une exportation au format FinOps Open Cost and Usage Specification (FOCUS) vers un bucket Nebius Object Storage. Datadog lit les rapports de coûts exportés directement depuis ce bucket.

### Activer Cloud Cost Management {#enable-cloud-cost-management}
Dans la tuile d'intégration Nebius Cloud, activez l'interrupteur Cloud Cost Management et fournissez :
- Le nom du bucket Object Storage, la région et le chemin du préfixe où les rapports de coûts sont exportés
- La paire de clés d'accès pour un compte de service avec accès en lecture au bucket

### Données historiques {#historical-data}

Datadog ingère automatiquement jusqu'à 12 mois de données historiques sur les coûts disponibles à partir de votre exportation de coûts Nebius.

## Types de coûts {#cost-types}
Vous pouvez visualiser vos données ingérées en utilisant les types de coûts suivants :

| Type de coût                                       | Description |
|-------------------------------------------------| ----------------------------------|
| `nebius.cost.amortized`                            | Coût total des ressources allouées au moment de leur utilisation sur une période. Les coûts incluent toutes les remises applicables. |
| `nebius.cost.ondemand`                             | Coût public total des ressources à la demande sur une période, avant l'application des remises publiques et privées. |
| `nebius.usage`                                    | Quantité de ressources utilisées sur une période. |

### Tags prêts à l'emploi {#out-of-the-box-tags}
Datadog ajoute des tags prêts à l'emploi aux données de coûts ingérées pour vous aider à ventiler et à allouer davantage vos coûts. Ces tags sont dérivés de votre exportation de coûts FOCUS et vous aident à découvrir et à comprendre les données de coûts.

Les tags par défaut suivants peuvent être utilisés pour filtrer et regrouper vos données :

| Nom du tag                         | Description du tag       |
| ---------------------------- | ----------------- |
| `billingaccountid`           | L'identifiant attribué à un compte de facturation par le fournisseur.|
| `billingaccountname`          | Le nom d'affichage attribué à un compte de facturation.|
| `billingcurrency`            | Un identifiant représentant la devise dans laquelle les frais liés aux ressources ou aux services ont été facturés.|
| `chargecategory`              | La catégorie principale des frais figurant sur une ligne de facturation.|
| `chargedescription`                | Un récapitulatif qui se suffit à lui-même et explique l'objet et le montant des frais.|
| `chargefrequency`  | Une indication de la fréquence des frais, qui permet de déterminer s'ils sont récurrents et de prévoir les frais futurs.|
| `chargesubcategory`| Représente la sous-catégorie des frais selon la façon dont ils sont facturés.|
| `commitmentdiscountcategory`| Indique si la remise sur engagement est basée sur la quantité utilisée ou sur le coût (dépense).|
| `commitmentdiscountid`| L'identifiant attribué à une remise sur engagement par le fournisseur.|
| `commitmentdiscountname`| Le nom d'affichage attribué à une remise sur engagement.|
| `commitmentdiscounttype`| Un nom attribué par le fournisseur pour identifier le type de remise sur engagement appliquée.|
| `invoiceissuer` | L'entité responsable de la facturation des ressources ou services consommés.|
| `pricingcategory` | Décrit le modèle de tarification appliqué aux frais au moment de l'utilisation ou de l'achat.|
| `pricingunit` | Unité de mesure spécifiée par le fournisseur pour déterminer les prix unitaires, indiquant comment le fournisseur tarifie les quantités d'utilisation mesurées et les quantités achetées après application de règles de tarification telles que la tarification par bloc.|
| `providername` | Le nom de l'entité qui a rendu les ressources ou services disponibles à l'achat.|
| `publishername` | Le nom de l'entité qui produit les ressources ou services qui ont été achetés.|
| `region` | Un nom d'affichage attribué par le fournisseur pour une zone géographique isolée où une ressource est provisionnée ou un service est fourni.|
| `resourceid` | Identifiant attribué à une ressource par le fournisseur.|
| `resourcename` | Nom d'affichage attribué à une ressource.|
| `resourcetype` | Décrit le type de ressource auquel les frais s'appliquent.|
| `servicecategory` | Classification de plus haut niveau d'un service basée sur la fonction principale de celui-ci.|
| `servicename` | Offre pouvant être achetée auprès d'un fournisseur (par exemple, machine virtuelle cloud, base de données SaaS ou services professionnels d'un intégrateur de systèmes).|
| `skuid` | Identifiant unique spécifié par le fournisseur qui représente un SKU spécifique.|
| `subaccountid` | ID attribué à un regroupement de ressources ou de services, souvent utilisé pour gérer l'accès, le coût ou les deux.|
| `subaccountname` | Nom attribué à un regroupement de ressources ou de services pour gérer l'accès, le coût ou les deux.|
| `usageunit` | Unité de mesure spécifiée par le fournisseur, indiquant comment celui-ci tarifie les quantités d'utilisation mesurées et les quantités achetées.|

## Pour aller plus loin {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/cost/setup