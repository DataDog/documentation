---
description: Regroupez les actifs de données en produits de données, définissez les
  termes métier dans un glossaire et organisez le tout en domaines.
further_reading:
- link: /data_observability/data_catalog/
  tag: Documentation
  text: Catalogue de données
- link: /data_observability/lineage/
  tag: Documentation
  text: Lignage
- link: /data_observability/quality_monitoring/
  tag: Documentation
  text: Quality Monitoring
title: Produits de données, domaines et glossaire
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
Les produits de données, les domaines et les termes du glossaire sont en préversion.
{{< /callout >}}

## Présentation {#overview}

Le [Catalog][1] de Data Observability permet d'organiser vos actifs selon des termes métier :

- Un **produit de données** regroupe les tableaux, les jobs, les modèles et les dashboards qui sous-tendent un élément sur lequel les utilisateurs s'appuient, comme un rapport sur les revenus. Il confère à ce groupe un état de santé, des propriétaires et des moniteurs.
- Un **terme de glossaire** associe à un terme métier, tel que « Revenu net », une définition commune et le relie aux actifs qui le mettent en œuvre.
- Un **domaine** regroupe les produits de données et les termes de glossaire selon la branche de l'entreprise qui en est responsable, comme Commerce ou Finance.

Pour les trouver, accédez à {{< ui >}}Data Observability{{< /ui >}} > {{< ui >}}Catalog{{< /ui >}} et sélectionnez {{< ui >}}Domains{{< /ui >}}, {{< ui >}}Data products{{< /ui >}} ou {{< ui >}}Glossary{{< /ui >}}.

## Autorisations {#permissions}

La création, la modification et la suppression de domaines, de produits de données et de termes de glossaire nécessitent l'autorisation **Data Observability Catalog Write**. La création de moniteurs pour un produit de données nécessite également l'autorisation **Monitors Write**.

## Produits de données {#data-products}

Pour créer un produit de données :

1. Accédez à {{< ui >}}Catalog{{< /ui >}} > {{< ui >}}Data products{{< /ui >}} et cliquez sur {{< ui >}}Create data product{{< /ui >}}.
2. Saisissez un nom. Vous pouvez également ajouter une description au format Markdown, un domaine et des propriétaires (utilisateurs ou équipes).
3. Cliquez sur {{< ui >}}Create Data Product{{< /ui >}}.
4. Sur la page du produit de données, cliquez sur {{< ui >}}Add Assets{{< /ui >}} et sélectionnez les actifs qui composent le produit de données.

L'ajout d'un actif à un produit de données ne le déplace pas et ne le modifie pas, et un actif peut appartenir à plusieurs produits de données. La page de catalogue d'un actif répertorie les produits de données auxquels il appartient, ainsi que les domaines de ces produits de données.

### Actifs publics {#public-assets}

Les actifs **publics** d'un produit de données sont ceux que les personnes extérieures au produit de données doivent utiliser, comme les tableaux finaux que les analystes interrogent. Ses autres actifs, tels que les tableaux de staging et les jobs qui les créent, correspondent à la manière dont le produit de données est élaboré. Marquer des actifs comme publics indique aux consommateurs ceux sur lesquels ils peuvent s'appuyer.

Les actifs publics sont répertoriés sur le {{< ui >}}Summary{{< /ui >}} du produit de données et étiquetés {{< ui >}}Public{{< /ui >}} dans sa lignée.

Pour marquer un actif comme public, activez {{< ui >}}Public{{< /ui >}} pour celui-ci dans l'onglet {{< ui >}}Assets{{< /ui >}} du produit de données. Vous pouvez également le définir pour chaque actif dans {{< ui >}}Edit assets{{< /ui >}}. Désactiver {{< ui >}}Public{{< /ui >}} ou supprimer l'actif du produit de données lui retire son statut public.

{{< img src="data_observability/data_products/public-assets.png" alt="L'onglet Assets d'un produit de données, avec l'option Public activée pour deux tableaux Snowflake" style="width:100%;" >}}

### La page du produit de données {#the-data-product-page}

L'onglet {{< ui >}}Summary{{< /ui >}} du produit de données affiche :

- Les moniteurs qui couvrent le produit de données, ses propriétaires, ainsi que ses détails et sa description.
- Ses actifs publics.
- Son état de santé, avec un résumé de la lignée de ce qui alimente le produit de données, ses actifs et ce qui en fait la lecture. Chaque groupe affiche le statut de son moniteur le plus critique. Cliquez sur {{< ui >}}View lineage{{< /ui >}} pour le graphique complet.

{{< img src="data_observability/data_products/data-product-summary.png" alt="L'onglet Summary d'un produit de données, affichant ses moniteurs, ses propriétaires, ses détails, ses actifs publics et un résumé de la lignée avec son état de santé" style="width:100%;" >}}

L'état de santé est l'un des suivants :

{{< ui >}}ALERT{{< /ui >}}
: Un moniteur sur l'un des actifs du produit de données est à l'état Alert ou Warn.

{{< ui >}}AT RISK{{< /ui >}}
: Seul un élément en amont du produit de données possède un moniteur à l'état Alert ou Warn.

{{< ui >}}OK{{< /ui >}}
: Aucun moniteur à l'état Alert ou Warn sur les actifs du produit de données ou sur tout élément en amont de ceux-ci. Un produit de données sans moniteur affiche également {{< ui >}}OK{{< /ui >}}, vérifiez donc le nombre de moniteurs dans l'onglet {{< ui >}}Summary{{< /ui >}} pour voir ce qui est couvert.

D'autres onglets répertorient les {{< ui >}}Assets{{< /ui >}} du produit de données et affichent ses {{< ui >}}Lineage{{< /ui >}} et {{< ui >}}Monitors{{< /ui >}}. Pour les produits de données contenant des tableaux, les onglets {{< ui >}}Queries{{< /ui >}} et {{< ui >}}Schema Changes{{< /ui >}} couvrent ces tableaux.

### Surveiller un produit de données {#monitor-a-data-product}

L'onglet {{< ui >}}Monitors{{< /ui >}} recommande des moniteurs qui couvrent l'ensemble du produit de données :

{{< ui >}}Freshness{{< /ui >}}
: Alerte lorsqu'un tableau du produit de données cesse de se mettre à jour conformément au planning.

{{< ui >}}Row count{{< /ui >}}
: Alerte lorsqu'un tableau du produit de données gagne ou perd des lignes de manière inattendue.

Échecs de job
: Alerte lorsqu'un job du produit de données échoue. Chaque moniteur couvre un type de job, tel que {{< ui >}}dbt model failures{{< /ui >}}.

{{< img src="data_observability/data_products/data-product-monitors.png" alt="Onglet Monitors d'un produit de données, recommandant des moniteurs Freshness, Row count et dbt model failure, à côté d'une carte Custom" style="width:100%;" >}}

Cliquez sur {{< ui >}}Add monitor{{< /ui >}} et confirmez les destinataires, qui sont initialement les propriétaires du produit de données. Ces moniteurs suivent l'appartenance au produit de données, ils couvrent donc les actifs que vous ajoutez ultérieurement. Si le produit de données contient un schéma, ils couvrent également les tableaux qu'il contient.

Pour créer tout autre moniteur, cliquez sur {{< ui >}}Create monitor{{< /ui >}} sur la carte {{< ui >}}Custom monitor{{< /ui >}}. Le moniteur est initialement limité aux tableaux du produit de données.

La suppression d'un produit de données ne supprime pas ses actifs. Les moniteurs créés pour celui-ci sont supprimés en même temps que lui.

## Glossaire {#glossary}

Pour créer un terme de glossaire :

1. Accédez à {{< ui >}}Catalog{{< /ui >}} > {{< ui >}}Glossary{{< /ui >}} et cliquez sur {{< ui >}}Create term{{< /ui >}}.
2. Saisissez un nom. Vous pouvez également ajouter une définition au format Markdown, un domaine et des propriétaires.
3. Cliquez sur {{< ui >}}Create Glossary Term{{< /ui >}}.
4. Sur la page du terme, cliquez sur {{< ui >}}Add Related Assets{{< /ui >}} et sélectionnez les actifs que le terme décrit.

Vous pouvez également lier un terme à partir d'un actif. Dans la section {{< ui >}}Glossary terms{{< /ui >}} de l'actif, cliquez sur {{< ui >}}Add term{{< /ui >}}. Le terme et sa définition apparaissent alors sur la page de cet actif.

{{< img src="data_observability/data_products/glossary-term-on-asset.png" alt="Page de catalogue d'un tableau, affichant ses produits de données et son domaine dans Details, ainsi que le terme de glossaire Net revenue avec sa définition" style="width:100%;" >}}

## Domaines {#domains}

Pour créer un domaine, accédez à {{< ui >}}Catalog{{< /ui >}} > {{< ui >}}Domains{{< /ui >}} et cliquez sur {{< ui >}}Create domain{{< /ui >}}. Utilisez ensuite {{< ui >}}Edit data products{{< /ui >}} et {{< ui >}}Edit glossary terms{{< /ui >}} sur sa page pour ajouter des membres. Vous pouvez également choisir un domaine lors de la création ou de la modification d'un produit de données ou d'un terme de glossaire.

Un produit de données ou un terme de glossaire appartient au maximum à un domaine. L'affecter à un nouveau domaine le retire de l'ancien. La page du domaine répertorie ses produits de données, avec le statut des moniteurs et les propriétaires de chacun, ainsi que ses termes de glossaire avec leurs définitions.

{{< img src="data_observability/data_products/domain-summary.png" alt="L'onglet Summary d'un domaine, répertoriant ses produits de données avec le statut de leurs moniteurs et ses termes de glossaire avec leurs définitions" style="width:100%;" >}}

La suppression d'un domaine ne supprime pas ses produits de données ni ses termes de glossaire. Cela les supprime du domaine.

## Limites {#limits}

- Noms : jusqu'à 256 caractères, uniques dans votre organisation pour chaque type.
- Descriptions et définitions : jusqu'à 10 000 caractères.
- Actifs par produit de données ou terme de glossaire : 1 000.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/data_observability/data_catalog/