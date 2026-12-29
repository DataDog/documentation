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
title: Alibaba Cloud
---
## Prérequis {#prerequisites}

Avant de configurer Cloud Cost Management pour Alibaba Cloud, assurez-vous de disposer des éléments suivants :

- Un compte Alibaba Cloud sur le site international

## Configuration {#setup}

### Configurer l'intégration Alibaba Cloud {#configure-the-alibaba-cloud-integration}
Accédez aux [Provider Settings sur la page des coûts cloud][1], ajoutez un compte Alibaba Cloud et suivez les étapes pour configurer l'intégration Alibaba Cloud.

### S'abonner aux factures FOCUS dans Alibaba Cloud {#subscribe-to-focus-bills-in-alibaba-cloud}
Abonnez-vous aux rapports de coûts au format FinOps Open Cost and Usage Specification (FOCUS), livrés dans un bucket Object Storage Service (OSS) :

1. Créez un bucket OSS pour recevoir les rapports de coûts, ou utilisez-en un existant.
2. Dans la console **Expenses and Costs**, accédez à **Bills > Bill Subscription** et cliquez sur **Create Bill Subscription**.
3. Sélectionnez le format FOCUS et tous les champs d'abonnement disponibles, puis sélectionnez votre bucket OSS comme destination.
4. S'il s'agit de votre premier abonnement OSS, cliquez sur **Authorize** pour accorder l'accès au service.

Alibaba Cloud régénère quotidiennement le rapport de coûts du mois en cours et le finalise le 3 du mois suivant à 12 h 00. Les coûts sont facturés en USD sur le site international.

### Activer Cloud Cost Management {#enable-cloud-cost-management}
Dans la tuile d'intégration Alibaba Cloud, activez l'option Cloud Cost Management et fournissez :
- Le nom du bucket OSS, la région et le chemin de préfixe où les rapports de coûts FOCUS sont livrés
- La paire AccessKey d'un utilisateur Resource Access Management (RAM) auquel est associée la politique `ReadOnlyAccess`

### Données historiques {#historical-data}

Datadog ingère automatiquement jusqu'à 12 mois de données de coût historiques disponibles à partir de vos rapports de coûts FOCUS.

## Types de coûts {#cost-types}
Vous pouvez visualiser vos données ingérées en utilisant les types de coûts suivants :

| Type de coût                                       | Description |
|-------------------------------------------------| ----------------------------------|
| `alibaba_cloud.cost.amortized`                            | Coût total des ressources allouées au moment de l'utilisation sur un intervalle. Les coûts incluent toutes les remises applicables. |
| `alibaba_cloud.cost.ondemand`                             | Coût public total des ressources à la demande sur une période, avant application des remises publiques et privées. |
| `alibaba_cloud.usage`                                    | Quantité d'utilisation des ressources sur un intervalle. |

### Tags prêts à l'emploi {#out-of-the-box-tags}
Datadog ajoute des tags prêts à l'emploi aux données de coûts ingérées pour vous aider à ventiler et à allouer davantage vos coûts. Ces tags sont dérivés de vos rapports de coûts FOCUS et vous aident à découvrir et à comprendre les données de coûts.

Les tags par défaut suivants peuvent être utilisés pour filtrer et regrouper vos données :

| Nom du tag                         | Description du tag       |
| ---------------------------- | ----------------- |
| `billingaccountid`           | L'identifiant attribué à un compte de facturation par le fournisseur.|
| `billingaccountname`          | Le nom d'affichage attribué à un compte de facturation.|
| `billingcurrency`            | Un identifiant représentant la devise dans laquelle les frais liés aux ressources ou aux services ont été facturés.|
| `chargecategory`              | Le type de frais de niveau supérieur dans une ligne de facturation.|
| `chargedescription`                | Un résumé autonome qui explique l'objet et le montant des frais.|
| `chargefrequency`  | Une indication de la fréquence à laquelle des frais sont facturés, permettant de déterminer s'ils sont récurrents et de prévoir les frais futurs.|
| `chargesubcategory`| Représente la classification de second niveau des frais selon la manière dont ils sont facturés.|
| `commitmentdiscountcategory`| Indique si la remise sur engagement est basée sur la quantité d'utilisation ou sur le coût (dépense).|
| `commitmentdiscountid`| L'identifiant attribué à une remise sur engagement par le fournisseur.|
| `commitmentdiscountname`| Le nom d'affichage attribué à une remise sur engagement.|
| `commitmentdiscounttype`| Un nom attribué par le fournisseur pour identifier le type de remise sur engagement appliquée.|
| `invoiceissuer` | L'entité responsable de la facturation des ressources ou services consommés.|
| `pricingcategory` | Décrit le modèle de tarification appliqué aux frais au moment de l'utilisation ou de l'achat.|
| `pricingunit` | Unité de mesure spécifiée par le fournisseur pour déterminer les prix unitaires, indiquant comment le fournisseur évalue l'utilisation mesurée et les quantités achetées après l'application de règles de tarification telles que la tarification par bloc.|
| `providername` | Nom de l'entité qui a rendu les ressources ou les services disponibles à l'achat.|
| `publishername` | Nom de l'entité qui produit les ressources ou les services qui ont été achetés.|
| `region` | Nom d'affichage attribué par le fournisseur à une zone géographique isolée où une ressource est provisionnée ou un service est fourni.|
| `resourceid` | Identifiant attribué à une ressource par le fournisseur.|
| `resourcename` | Nom d'affichage attribué à une ressource.|
| `resourcetype` | Décrit le type de ressource auquel les frais s'appliquent.|
| `servicecategory` | Classification de plus haut niveau d'un service basée sur la fonction principale de celui-ci.|
| `servicename` | Offre pouvant être achetée auprès d'un fournisseur (par exemple, machine virtuelle cloud, base de données SaaS ou services professionnels d'un intégrateur système).|
| `skuid` | Identifiant unique spécifié par le fournisseur qui représente un SKU spécifique.|
| `subaccountid` | ID attribué à un regroupement de ressources ou de services, souvent utilisé pour gérer l'accès, le coût ou les deux.|
| `subaccountname` | Nom attribué à un regroupement de ressources ou de services pour gérer l'accès, le coût ou les deux.|
| `usageunit` | Unité de mesure spécifiée par le fournisseur, indiquant comment celui-ci évalue l'utilisation mesurée et les quantités achetées.|
| `x_instanceid` | Identifiant d'instance de la ressource associée au montant facturé.|

## Pour aller plus loin {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/cost/setup