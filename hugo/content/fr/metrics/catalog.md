---
aliases:
- /fr/graphing/faq/how-can-i-set-up-custom-units-for-custom-metrics
- /fr/graphing/metrics/summary/
- /fr/metrics/summary/
- /fr/metrics/volume/
description: Recherchez, filtrez et gérez toutes les métriques transmises à Datadog,
  et surveillez le volume de vos métriques personnalisées.
further_reading:
- link: /metrics/explorer/
  tag: Documentation
  text: Metrics Explorer
- link: /metrics/distributions/
  tag: Documentation
  text: Distributions de métriques
- link: /metrics/metrics-without-limits/
  tag: Documentation
  text: Metrics without Limits™
- link: /metrics/custom_metrics/
  tag: Documentation
  text: Custom Metrics
title: Metrics Catalog
---
## Présentation {#overview}

La [page Metrics Catalog][1] répertorie toutes vos métriques transmises à Datadog, personnalisées et standard, pour une période donnée. La période par défaut correspond aux 4 dernières heures.

{{< img src="metrics/catalog/catalog_overview_2026-11-04.png" alt="La page Metrics Catalog, affichant les graphiques d'utilisation des métriques personnalisées, les champs de recherche Metric et Tag, le panneau des facettes et le tableau des métriques." style="width:100%;" >}}

Utilisez la page Metrics Catalog pour découvrir et comprendre vos métriques, et pour gérer le volume de vos métriques personnalisées.

Pour découvrir et comprendre vos métriques, vous pouvez :
- Rechercher des métriques par nom de métrique ou par tag, avec une correspondance approximative et des filtres de tag booléens.
- Filtrer les métriques avec des facettes, telles que le type de métrique, l'origine de la métrique et l'activité de requête.
- Afficher les métadonnées, les tags, le code source et les ressources qui utilisent une métrique.

Pour gérer le volume de vos métriques personnalisées, vous pouvez :
- Surveiller en temps réel l'utilisation estimée des métriques personnalisées indexées et ingérées de votre compte.
- Trouver les noms de métriques les plus volumineux et ceux dont le volume a le plus varié.
- Identifier les métriques qui ne sont ni interrogées ni utilisées dans des ressources.
- Configurer les tags, les centiles et l'ingestion de métriques historiques pour vos métriques.

## Découvrir des métriques {#discover-metrics}

Utilisez la recherche, les facettes, le tableau des métriques et le panneau latéral des détails de métrique pour trouver des métriques et comprendre comment elles sont configurées et utilisées.

### Rechercher et filtrer {#search-and-filter}

Recherchez vos métriques par nom de métrique ou par tag en utilisant les champs de recherche {{< ui >}}Metric{{< /ui >}} ou {{< ui >}}Tag{{< /ui >}} :

{{< img src="metrics/catalog/tag_advanced_filtering_2026-11-12.png" alt="La page Metrics Catalog avec shopist dans le champ de recherche Metric et NOT team:* dans le champ de recherche Tag, affiché sous la forme ! team:*." style="width:100%;">}}

**Remarque** : Les valeurs de tag sont conservées dans le champ de recherche {{< ui >}}Tag{{< /ui >}} pendant 28 heures. Les valeurs non soumises au cours des 28 dernières heures n'apparaissent pas comme options de recherche, même si elles restent visibles dans le panneau latéral des détails de la métrique.

Vous pouvez également découvrir des métriques pertinentes en utilisant la prise en charge améliorée de la recherche approximative (fuzzy matching) dans le champ de recherche Metrics :

{{< img src="metrics/catalog/metric_advanced_filtering_fuzzy_2026-11-12.png" alt="La page Metrics Catalog avec une recherche approximative pour shopist checkout dans le champ de recherche Metric." style="width:100%;">}}

Le filtrage par tag prend en charge la syntaxe booléenne et les caractères génériques afin que vous puissiez identifier : 
* Les métriques marquées avec une clé de tag particulière, par exemple, `team` : `team:*`
* Les métriques auxquelles il manque une clé de tag particulière, par exemple, `team` : `NOT team:*`

**Remarque** : le champ de recherche {{< ui >}}Tag{{< /ui >}} affiche `NOT` sous la forme `!`. Par exemple, `NOT team:*` apparaît sous la forme `! team:*`.

### Panneau de facettes {#facet-panel}

Les champs de recherche offrent l'ensemble d'actions le plus complet pour filtrer la liste des métriques. Vous pouvez également filtrer vos métriques avec des facettes, qui sont regroupées dans les sections {{< ui >}}Core{{< /ui >}}, {{< ui >}}Usage{{< /ui >}} et {{< ui >}}Configuration{{< /ui >}}.

#### Facettes principales {#core-facets}

- {{< ui >}}Metric Category{{< /ui >}} : Indique si la métrique est une métrique personnalisée ou une métrique d'intégration standard.
- {{< ui >}}Metric Type{{< /ui >}} : Indique si la métrique est une métrique de distribution ou une métrique sans distribution (count, jauge ou rate).
- {{< ui >}}Metric Origin{{< /ui >}} : Le produit dont provient la métrique (par exemple, les métriques générées à partir de Logs ou d'APM Spans). Pour en savoir plus sur les différents types d'origine des métriques, consultez la section [Définitions de l'origine des métriques](#metric-origin-definitions).

#### Facettes d'utilisation {#usage-facets}

- {{< ui >}}Query Activity{{< /ui >}} : Métriques non interrogées dans Datadog ou par l'API au cours des 30, 60 ou 90 derniers jours.
- {{< ui >}}Related Assets{{< /ui >}} : Métriques utilisées dans les dashboards, les notebooks, les monitors et les SLO.
- {{< ui >}}First Submitted{{< /ui >}} : Temps écoulé depuis la première soumission de la métrique à Datadog, de {{< ui >}}Less than 1 week ago{{< /ui >}} à {{< ui >}}Over 1 year ago{{< /ui >}}.

Une métrique est **non interrogée** si elle n'a pas fait l'objet d'un accès dans des monitors, des SLO, des notebooks exécutés, des dashboards ouverts, utilisée dans des requêtes Metrics Explorer ou accédée via des appels API au cours des 30, 60 ou 90 derniers jours.

Une métrique est considérée comme **utilisée** tant qu'elle existe sur une ressource, indépendamment du fait qu'elle ait été activement interrogée.

#### Facettes de configuration {#configuration-facets}

- {{< ui >}}Tag Configuration{{< /ui >}} : Métriques avec configurations de tags.
- {{< ui >}}Percentiles{{< /ui >}} : Métriques de distribution avec centiles et capacités de requête avancées activés.
- {{< ui >}}Historical Metrics{{< /ui >}} : Métriques pour lesquelles l'ingestion de métriques historiques est activée.

{{< img src="metrics/catalog/facet_panel_2026-11-03.png" alt="Le panneau de facettes avec les groupes de facettes Core, Usage et Configuration développés." style="width:40%;" >}}

### Tableau des métriques {#metrics-table}

Le tableau des métriques répertorie vos métriques avec leurs détails de configuration et de volume. Vous pouvez masquer n'importe quelle colonne, à l'exception de {{< ui >}}Metric Name{{< /ui >}}. Par défaut, le tableau affiche les colonnes suivantes :

| Colonne | Description |
|--------|-------------|
| {{< ui >}}Metric Name{{< /ui >}} | Le nom de la métrique. Cliquez sur le nom d'une métrique pour ouvrir son panneau latéral de détails. Pour plus d'informations, consultez la section [Panneau latéral de détails des métriques](#metric-details-sidepanel). |
| {{< ui >}}First Submitted{{< /ui >}} | Temps écoulé depuis la première soumission de la métrique. |
| {{< ui >}}Last Tag Configuration{{< /ui >}} | Date de la dernière modification de la configuration des tags de la métrique. |
| {{< ui >}}Est. Ingested Metrics{{< /ui >}} | Le nombre estimé de métriques personnalisées ingérées émises par le nom de la métrique. |
| {{< ui >}}Est. Indexed Metrics{{< /ui >}} | Le nombre estimé de métriques personnalisées indexées émises par le nom de la métrique. |
| {{< ui >}}Change in Volume{{< /ui >}} | La variation du volume de métriques personnalisées indexées du nom de la métrique sur la période sélectionnée. |

Les colonnes de volume s'appliquent uniquement aux métriques personnalisées. Pour les métriques standard, les colonnes {{< ui >}}Est. Ingested Metrics{{< /ui >}}, {{< ui >}}Est. Indexed Metrics{{< /ui >}} et {{< ui >}}Change in Volume{{< /ui >}} affichent un tiret (—).

**Remarque** : pour les clients utilisant le modèle Metric Name Pricing, Points remplace Metrics dans les noms des colonnes de volume.

Pour trier la liste, cliquez sur l'en-tête d'une colonne.

#### Personnaliser les colonnes {#customize-columns}

Vous pouvez afficher, masquer, réorganiser et redimensionner les colonnes du tableau des métriques. Datadog enregistre vos choix de colonnes dans votre compte utilisateur.

Pour afficher, masquer ou réorganiser les colonnes :
1. Cliquez sur {{< ui >}}Columns{{< /ui >}} au-dessus du tableau des métriques.
2. Dans le menu {{< ui >}}Manage Columns{{< /ui >}}, utilisez les boutons bascule pour afficher ou masquer des colonnes. La colonne {{< ui >}}Metric Name{{< /ui >}} est toujours affichée.
3. Faites glisser les colonnes dans le menu pour les réorganiser.

Pour redimensionner une colonne, faites glisser le bord de son en-tête dans le tableau des métriques.

Pour restaurer les colonnes par défaut, cliquez sur {{< ui >}}Reset default columns{{< /ui >}}.

{{< img src="metrics/catalog/manage_columns_2026-11-04.png" alt="Le menu Manage Columns, avec des boutons bascule pour afficher ou masquer chaque colonne et une option Reset default columns." style="width:40%;" >}}

#### Télécharger au format CSV {#download-as-csv}

Pour télécharger le tableau des métriques, cliquez sur l'icône de téléchargement ({{< ui >}}Download as CSV{{< /ui >}}) à côté de {{< ui >}}Columns{{< /ui >}}. Le fichier CSV inclut uniquement les colonnes qui sont visibles dans le tableau.

### Panneau latéral des détails de la métrique {#metric-details-sidepanel}

Cliquez sur n'importe quel nom de métrique pour ouvrir son panneau latéral de détails, qui affiche les métadonnées et les tags de la métrique :

{{< img src="metrics/summary/mwl_sidepanel.jpg" alt="Le panneau latéral des détails de la métrique, affichant les métriques personnalisées ingérées et indexées, les hôtes, les valeurs de tag, les métadonnées et le tableau des tags." style="width:75%;">}}

Le panneau latéral affiche les détails suivants pour la métrique :

| Champ | Description |
|-------|-------------|
| Nom de la métrique | Le nom de votre métrique dans le [Metrics Explorer][2], les [dashboards][3], etc. |
| Métriques personnalisées ingérées | Un nom de métrique peut émettre plusieurs métriques personnalisées ingérées en fonction des combinaisons de valeurs de tags qui lui sont associées. Les métriques personnalisées ingérées représentent toutes les données soumises à l'origine avec le code. Pour en savoir plus, consultez la documentation relative aux [métriques custom][4]. |
| Métriques personnalisées indexées | Contrairement aux métriques personnalisées ingérées, les métriques personnalisées indexées représentent celles qui restent interrogeables sur l'ensemble de la plateforme Datadog. Ce nombre peut être impacté par l'ajout ou la suppression d'agrégations de centiles ou par l'utilisation de Metrics without Limits™. En savoir plus dans la documentation [Metrics without Limits™][0]. |
| Hôtes | Le nombre total d'hôtes qui transmettent une métrique. |
| Valeurs de tag | Le nombre total de valeurs de tag uniques associées à une métrique. [En savoir plus sur le tagging][5]. |

#### Métadonnées de métrique {#metrics-metadata}

Les métadonnées associées à votre métrique. Vous pouvez modifier la plupart des métadonnées sur la page Metrics Catalog ou via la [Datadog API][6].

##### Unité de métrique {#metric-unit}

L'unité de votre métrique (octet, seconde, requête, interrogation, etc.). Consultez la page [metric unit][7] pour plus de détails.

Lorsque vous envoyez des métriques personnalisées à Datadog, vous pouvez modifier l'[unité de mesure][7] qui s'affiche lorsque vous survolez la métrique dans votre graphique.

**Remarque** : cela ne modifie pas la façon dont un graphique de métrique est affiché. Cela modifie uniquement les unités de mesure considérées pour les valeurs brutes lorsque vous survolez une métrique. Le formatage est automatiquement appliqué pour la lisibilité. Par exemple, les octets (`B`) peuvent être affichés en kilo-octets (`KiB`).

##### Metric type {#metric-type}

Le type de votre métrique (jauge, taux, compte, distribution). Consultez la page [metric type][8] pour plus de détails.

**Avertissement** : La modification du type de métrique change le comportement de cette métrique pour **TOUS** vos dashboards et monitors.

##### Integration name {#integration-name}

Si la métrique provient d'une [intégration][9] prise en charge, les métadonnées indiquent le nom de l'intégration. Ces informations ne peuvent pas être modifiées.

##### Interval {#interval}

L'intervalle de collecte pour la métrique en secondes.

##### Metric description {#metric-description}

La description de la métrique vous aide à comprendre ce qu'elle représente, pourquoi elle existe et comment elle est généralement utilisée. Utilisez ce champ pour générer une vue et mettre à jour les descriptions de vos [métriques personnalisées][4]. Les descriptions sont pré-remplies pour les métriques provenant d'[intégrations][9] prises en charge.

##### AI-generated description {#ai-generated-description}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-info">Les descriptions de métriques générées par IA ne sont pas disponibles pour le site Datadog sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Pour les métriques personnalisées, Datadog peut générer automatiquement des descriptions en utilisant le contexte disponible, notamment le nom de la métrique, les tags pertinents, l'activité des requêtes et le code source associé. Pour utiliser le code source comme contexte supplémentaire, installez l'intégration [GitHub][36], [GitLab][37] ou [Azure DevOps][38] de Datadog et connectez vos [dépôts][39].

{{< img src="metrics/summary/metric_ai_generated_descriptions_03062026.png" alt="Une description de métrique générée par IA dans le panneau latéral des détails de la métrique." style="width:80%;">}}


#### Source Code {#source-code}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-info">Le code source de la métrique n'est pas disponible pour le site Datadog sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

La section Code source du panneau latéral des métriques offre une vue centralisée de chaque métrique personnalisée et de son contexte sous-jacent.

Utilisez la section Code source du panneau latéral des métriques pour identifier le code source d'une métrique, comprendre comment elle est générée et déterminer qui en est responsable. Elle offre une visibilité sur le contexte et la responsabilité, ce qui vous aide à résoudre les problèmes et à optimiser plus rapidement en établissant un lien direct vers le fichier source, l'historique des commits et les données de blame de la métrique.

{{< img src="metrics/summary/metric_source_code_03262026.png" alt="La section Source Code du panneau latéral des détails de la métrique renvoie au fichier source de cette métrique." style="width:80%;">}}

##### Dépannage des métriques manquantes {#troubleshooting-missing-metrics}

Si une métrique n'apparaît pas dans le code source, cela peut être dû à la manière dont elle est définie.

Datadog détecte mieux les métriques lorsque les noms sont écrits sous forme de chaînes explicites. Les métriques créées à l'aide de variables, de constantes ou d'assistants personnalisés peuvent ne pas être détectées.

Raisons courantes pour lesquelles des métriques sont manquantes :
- Le nom de la métrique est généré dynamiquement  
- La métrique est émise via des wrappers personnalisés  
- Le dépôt n'est pas entièrement indexé  

Bonne pratique :
- Définissez les noms de métriques sous forme de chaînes explicites lorsque cela est possible  

Exemple :

Envoi d'une métrique à l'aide d'une variable (non recommandé)

```java
public static final String METRIC_NAME = "my.metric.name";
statsEmitter.distribution(METRIC_NAME, value, tags);
```

Envoi d'une métrique sous forme de chaîne explicite (recommandé) :

```java
timer = meterRegistry.timer("my.metric.name");
```

Pour contribuer à assurer une couverture complète du code source de votre métrique, installez l'intégration Datadog [GitHub][36], [GitLab][37] ou [Azure DevOps][38] et connectez tous vos [dépôts][39].

#### Tableau des tags {#tags-table}

Le tableau des tags vous permet d'explorer de plusieurs façons toutes les clés et toutes les valeurs des tags qui sont activement transmises dans les données de votre métrique.

Grâce au tableau des tags, vous pouvez accomplir les actions suivantes :

- Triez les clés de tag par la colonne {{< ui >}}Count{{< /ui >}} (nombre de valeurs de tag uniques).
- Recherchez une clé de tag particulière dans le tableau paginé des tags.
- Exportez le tableau des tags sous forme de fichier CSV téléchargeable.
- Basculez entre les tags que vous avez configurés sur votre métrique et les tags soumis à l'origine pour la métrique

Pour chaque clé de tag spécifique, vous pouvez également effectuer les opérations suivantes :

- Inspectez toutes les valeurs de tag de cette clé de tag.
- Utilisez un tag spécifique `key:value` pour filtrer davantage la liste des métriques affichées sur la page Metrics Catalog.
- Ouvrez un graphique de cette métrique filtré par votre paire `key:value` de tags dans Metrics Explorer.
- Copiez n'importe quel tag `key:value` pour filtrer dans l'ensemble de l'application.

{{< img src="metrics/summary/updated_tags_table.mp4" alt="Tableau des tags" video=true style="width:75%;">}}

[En savoir plus sur le tagging][5].

#### Ressources associées aux métriques {#metrics-related-assets}

{{< img src="metrics/summary/related_assets_dashboards_08_05_2025.png" alt="Ressources associées pour un nom de métrique spécifié" style="width:80%;">}}

Pour déterminer la valeur de n'importe quel nom de métrique pour votre organisation, utilisez les Ressources associées aux métriques. Les ressources associées aux métriques désignent tout dashboard, notebook, monitor ou SLO qui interroge une métrique particulière. 

1. Faites défiler jusqu'au bas du panneau latéral des détails de la métrique vers la section {{< ui >}}Related Assets{{< /ui >}}.
2. Cliquez sur le bouton du menu déroulant pour afficher le type de ressource associée qui vous intéresse (dashboards, monitors, notebooks, SLO). Vous pouvez également utiliser la barre de recherche pour valider des ressources spécifiques.
3. La colonne {{< ui >}}Tags{{< /ui >}} indique exactement quels tags sont utilisés dans chaque ressource.
   
## Gérer le volume des métriques personnalisées {#manage-custom-metrics-volume}

Utilisez les outils suivants pour surveiller l'utilisation de vos métriques personnalisées, identifier les métriques qui en sont à l'origine et réduire leur volume.

Pour ne voir que les métriques personnalisées, filtrez la liste avec la facette {{< ui >}}Metric Category{{< /ui >}}.

<div class="alert alert-info">Pour les clients utilisant le <a href="/account_management/billing/metric_name_pricing/">modèle Metric Name Pricing</a>, consultez le <a href="/metrics/guide/metric_name_pricing_experience/">guide Metrics Experience Changes for Metric Name Pricing</a> afin d'optimiser votre utilisation des métriques.</div>

### Graphiques d’utilisation des Custom Metrics {#custom-metrics-usage-graphs}

Les graphiques d'utilisation en haut de la page Metrics Catalog affichent l'utilisation estimée des Custom Metrics de votre compte en temps réel. Les graphiques affichent différentes dimensions de facturation selon votre modèle de tarification :

- **Tarification à la cardinalité** : {{< ui >}}Total Estimated Indexed Custom Metrics{{< /ui >}} (les métriques et tags qui restent interrogeables dans Datadog) et {{< ui >}}Total Estimated Ingested Custom Metrics{{< /ui >}} (le volume original de toutes les métriques configurées avec Metrics without Limits™).
- **Metric Name Pricing** : les noms de métriques uniques estimés de votre compte, le volume de points indexés facturables et le ratio points ingérés/points indexés. Pour plus d'informations, consultez le guide [Metrics Experience Changes for Metric Name Pricing][41].

Pour explorer la requête derrière un graphique, cliquez sur {{< ui >}}Open in Metrics Explorer{{< /ui >}}.

{{< img src="metrics/catalog/usage_graphs_2026-11-04.png" alt="Les graphiques d'utilisation Total Estimated Indexed Custom Metrics et Total Estimated Ingested Custom Metrics pour la tarification à la cardinalité." style="width:100%;" >}}

### Trier les métriques par volume {#sort-metrics-by-volume}

Triez le tableau des métriques par une colonne de volume. Par exemple :
- Triez par {{< ui >}}Est. Indexed Metrics{{< /ui >}} pour trouver les noms de métriques présentant le plus grand volume d’Indexed Custom Metrics.
- Triez par {{< ui >}}Change in Volume{{< /ui >}} pour trouver les noms de métriques présentant le plus grand changement de volume. Ces métriques peuvent avoir connu des pics involontaires au cours de la période sélectionnée. Si vous recevez une alerte concernant l'utilisation estimée en temps réel des Custom Metrics de votre compte, utilisez cette vue pour examiner le pic.

### Comparer le volume d'une métrique au fil du temps {#compare-a-metrics-volume-over-time}

{{< img src="metrics/catalog/change_in_volume_popover_2026-11-03.png" alt="La fenêtre contextuelle Change in Volume affiche un graphique des Indexed Custom Metrics d'une métrique au fil du temps et la variation de leur volume pour la période sélectionnée." style="width:70%;" >}}

Utilisez la colonne {{< ui >}}Change in Volume{{< /ui >}} pour comparer le nombre d’Indexed Custom Metrics d'un nom de métrique (sa cardinalité) au fil du temps. Un seul nom de métrique peut émettre plusieurs Indexed Custom Metrics. Pour en savoir plus, consultez [Facturation des Custom Metrics][42].

Pour comparer l'évolution de la cardinalité de la métrique qui a connu un pic :
1. Sélectionnez une période dans le coin supérieur droit de la page. Datadog recommande {{< ui >}}Past 1 Day{{< /ui >}} ou {{< ui >}}Past 4 Weeks{{< /ui >}}.
2. Dans la ligne correspondant à la métrique dont vous souhaitez afficher la cardinalité, cliquez sur la valeur dans la colonne {{< ui >}}Change in Volume{{< /ui >}}. Une fenêtre contextuelle s'ouvre avec un graphique comparant la cardinalité de votre métrique au fil du temps et le pourcentage d'augmentation de son pic.
3. (Facultatif) Créez un monitor de type Change pour `% change` afin d'être alerté en cas de pic de cette métrique. Pour plus d'informations, consultez la documentation [Change Alert Monitor][43].

### Identifier les métriques non interrogées {#identify-unqueried-metrics}

Pour réduire les coûts des métriques personnalisées, commencez par vos noms de métriques les plus volumineux qui ne sont pas activement interrogés. Pour trouver ces métriques, sélectionnez une période dans la facette {{< ui >}}Query Activity{{< /ui >}}. La liste est filtrée pour afficher uniquement les noms de métriques qui ne sont pas interrogés dans les dashboards, les notebooks, les monitors, les SLO, le Metrics Explorer ou l'API. Triez par {{< ui >}}Est. Indexed Metrics{{< /ui >}} pour voir les métriques les plus volumineuses en premier.

Pour réduire le volume et le coût de ces métriques, configurez leurs tags en masse. Pour plus d'informations, consultez la section [Configurer plusieurs métriques](#configuration-of-multiple-metrics). Pour un workflow complet d'optimisation des coûts, consultez [Best Practices for Custom Metrics Governance][44].

### Custom Metrics Tags Cardinality Explorer {#custom-metrics-tags-cardinality-explorer}

{{< img src="metrics/tagsexplorer.png" alt="Custom Metrics Tags Cardinality Explorer pour un nom de métrique en pic" style="width:80%;">}}
Pour déterminer pourquoi un nom de métrique particulier émet un grand nombre de métriques personnalisées, ou présente un pic, utilisez Custom Metrics Tags Cardinality Explorer. Cela vous aide à identifier les clés de tags à l'origine du pic, que vous pouvez immédiatement exclure en utilisant Metrics without Limits™ pour réaliser des économies.

### Configurer plusieurs métriques {#configuration-of-multiple-metrics}

Cliquez sur {{< ui >}}Actions{{< /ui >}} au-dessus du tableau des métriques pour configurer plusieurs métriques à la fois :

{{< img src="metrics/catalog/actions_menu_2026-11-04.png" alt="Le menu Actions, avec les options Manage Metric Name Filtering Rules, Manage Agent-Side Tag Aggregation Rules, Manage Percentile Aggregations et Manage Historical Metrics." style="width:60%;" >}}

* {{< ui >}}Manage Metric Name Filtering Rules{{< /ui >}} (Preview) : supprimez des métriques personnalisées par nom dans le Datadog Agent avant l'ingestion. Consultez le guide [Agent-Side Filtering for Custom Metrics][47] pour plus d'informations.
* {{< ui >}}Manage Agent-Side Tag Aggregation Rules{{< /ui >}} (Preview) : supprimez les tags et réagrégez les métriques personnalisées dans le Datadog Agent avant qu'elles ne soient envoyées à Datadog. Consultez le guide [Agent-Side Tag Aggregation][48] pour plus d'informations.
* {{< ui >}}Manage Percentile Aggregations{{< /ui >}} : activez ou désactivez les requêtes de centile, de seuil et d'écart-type sur plusieurs métriques de distribution. Consultez la [page Distributions][31] pour plus d'informations.

{{< img src="metrics/summary/percentile_aggregations_toggle_2025-04-16.png" alt="Basculer pour gérer les agrégations de centiles" style="width:100%;">}}

* {{< ui >}}Manage Historical Metrics{{< /ui >}} : activez ou désactivez l'ingestion de métriques historiques pour compléter ou corriger des données de métriques passées. Consultez la [page Historical Metrics Ingestion][30] pour plus d'informations.

Pour configurer les tags sur plusieurs métriques, utilisez les [Tag Indexing Rules][45]. Les règles s'appliquent aux noms de métriques, aux espaces de nommage ou à toutes les métriques personnalisées, et elles régissent automatiquement les nouvelles métriques correspondantes. Par exemple, une règle peut désindexer les tags qui ne sont pas interrogés ou utilisés dans des ressources. Les tags désindexés ne sont plus interrogeables, mais Datadog continue de les ingérer. Les configurations Metrics without Limits™ existantes prévalent sur les Tag Indexing Rules.

Pour créer une règle, accédez à [{{< ui >}}Metrics → Settings{{< /ui >}}][46] et cliquez sur {{< ui >}}+ Create Rule{{< /ui >}}. Pour configurer les tags sur une seule métrique, consultez la section [Metrics without Limits™](#metrics-without-limits).

### Metrics without Limits™ {#metrics-without-limits}
Metrics without Limits™ vous permet de contrôler la taille de vos métriques personnalisées sans nécessiter de modifications au niveau de l'agent ou du code. 

**Remarque** : Metrics without Limits™ est uniquement disponible pour les métriques personnalisées.

Pour configurer les tags sur une seule métrique, suivez ces étapes. Pour configurer les tags sur plusieurs métriques, consultez la section [Configurer plusieurs métriques](#configuration-of-multiple-metrics).

{{< img src="metrics/distributions/managetags.png" alt="Configuration des tags sur une distribution" style="width:80%;">}}

1. Cliquez sur le nom de votre métrique personnalisée dans le tableau des métriques pour ouvrir le panneau latéral des détails de la métrique.
2. Cliquez sur le bouton {{< ui >}}Manage Tags{{< /ui >}} pour ouvrir la modale de configuration des tags.
3. Sélectionnez {{< ui >}}Include tags...{{< /ui >}} ou {{< ui >}}Exclude tags...{{< /ui >}} pour personnaliser les tags que vous souhaitez ou ne souhaitez pas interroger. Pour plus d'informations sur la configuration des tags, consultez la documentation [Metrics without Limits][0].
4. Prévisualisez les effets de votre configuration de tags proposée avec l'estimateur de cardinalité avant de sélectionner {{< ui >}}Save{{< /ui >}}.

**Remarque** : L'estimateur de cardinalité nécessite que la métrique date de plus de 48 heures.

#### Tags interrogeables {#queryable-tags}

Une fois votre métrique configurée avec Metrics without Limits™, vous pouvez voir quels tags restent interrogeables. Ce sont les tags qui contribuent au volume d'_Indexed Custom Metrics_. Vous pouvez également basculer à nouveau vers l'affichage de tous les tags initialement soumis et ingérés qui contribuent à votre volume d'_Ingested Custom Metrics_.

## Définitions de l'origine des métriques {#metric-origin-definitions}

Ce tableau présente la correspondance entre l'origine de la métrique telle qu'elle apparaît dans la facette et sa source d'envoi :

| Origine de la métrique           | Envoyé depuis                                                                |
| ------------------------| ----------------------------------------------------------------------------- |
| API Catalog             | Séries temporelles envoyées par le produit [API Catalog][13] de Datadog depuis l'endpoint APIM.
| APM                     | Séries temporelles envoyées par le produit Datadog APM pour les métriques générées à partir de traces et de métriques de span.
| Agent                   | Séries temporelles envoyées par le Datadog Agent, collectées à partir des [Agent integrations][10], des [built-in integrations][9], de [DogStatsD][32] ou des [custom Agent checks][33].
| Cloud Security                     | Séries temporelles envoyées par le produit [Cloud Security][14] de Datadog.
| Cloud Integrations      | Séries temporelles collectées auprès de fournisseurs cloud comme AWS, Azure et Google Cloud, etc., à partir de leurs intégrations respectives. 
| DBM                     | Séries temporelles envoyées par le produit [Database Monitoring][15] de Datadog, incluant des informations sur les activités/requêtes/verrous MySQL, Oracle et Postgres.
| DSM                     | Séries temporelles envoyées par le produit [Data Streams Monitoring][16] de Datadog, pour les métriques générées à partir des spans et traces DSM.
| Datadog Exporter        | Séries temporelles envoyées par le [OpenTelemetry Collector][17] ou par le [Datadog Exporter][18].
| Datadog Platform        | Séries temporelles envoyées par l'ingestion de métriques qui sont utilisées pour [signaler l'utilisation des métriques][11].
| Events                  | Séries temporelles générées à partir de la Datadog Events platform.
| Agent Observability       | Séries temporelles émises par le produit Agent Observability utilisant le `llmobs_to_metrics`service.
| Logs                    | Séries temporelles générées à partir de la plateforme [Logs][28] de Datadog.
| Metrics API             | Séries temporelles envoyées via le [OTLP Ingestion endpoint][21] de Datadog et le récepteur OTel avec des équivalents d'intégration Datadog ou des points pour les métriques d'utilisation estimées ou le Datadog API Client.
| CNM                     | Séries temporelles envoyées par le produit [Cloud Network Monitoring][19] de Datadog.
| Observability Pipelines | Séries temporelles envoyées par le produit [Observability Pipelines][20] de Datadog, incluant les métriques d'erreur et de performance.
| Autre                   | Séries temporelles qui n'ont pas d'équivalent d'intégration DD.
| Processes               | Séries temporelles générées à partir du produit [Processes][22] de Datadog.
| RUM                     | Séries temporelles générées à partir du produit [Real User Monitoring][23] de Datadog.
| SAAS Integrations       | Séries temporelles collectées à partir de plateformes SaaS populaires telles que Slack, Docker, PagerDuty, etc.
| Serverless              | Séries temporelles envoyées par la plateforme [Serverless][24] de Datadog, incluant les métriques de Function, App Services, Cloud Run et Container App Metrics.
| Catalog         | Séries temporelles envoyées par le produit [Catalog][25] de Datadog, incluant les métriques [Scorecard][29].
| Synthetic Monitoring    | Métriques de surveillance synthétique et de tests continus générées à partir du produit [Synthetic Monitoring][26] de Datadog. 
| USM                     | Séries temporelles générées à partir du produit [Universal Service Monitoring][27] de Datadog. 

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[0]: /fr/metrics/metrics-without-limits
[1]: https://app.datadoghq.com/metric/catalog
[2]: /fr/metrics/explorer/
[3]: /fr/dashboards/
[4]: /fr/metrics/custom_metrics/
[5]: /fr/getting_started/tagging/
[6]: /fr/api/latest/metrics/#edit-metric-metadata
[7]: /fr/metrics/units/
[8]: /fr/metrics/types/
[9]: /fr/integrations/
[10]: /fr/integrations/agent_metrics/
[11]: /fr/account_management/billing/usage_metrics/
[13]: /fr/internal_developer_portal/catalog/endpoints/
[14]: /fr/security/cloud_security_management/
[15]: /fr/database_monitoring/
[16]: /fr/data_streams/
[17]: /fr/opentelemetry/setup/collector_exporter/
[18]: /fr/opentelemetry/collector_exporter/
[19]: /fr/network_monitoring/cloud_network_monitoring/
[20]: /fr/observability_pipelines/
[21]: /fr/opentelemetry/setup/otlp_ingest_in_the_agent/
[22]: /fr/integrations/process/
[23]: /fr/monitors/types/real_user_monitoring/
[24]: /fr/serverless/
[25]: /fr/internal_developer_portal/catalog/
[26]: /fr/synthetics/
[27]: /fr/universal_service_monitoring/
[28]: /fr/logs/
[29]: /fr/internal_developer_portal/scorecards/
[30]: /fr/metrics/custom_metrics/historical_metrics/#bulk-configuration-for-multiple-metrics
[31]: /fr/metrics/distributions/#bulk-configuration-for-multiple-metrics
[32]: /fr/metrics/custom_metrics/dogstatsd_metrics_submission/
[33]: /fr/metrics/custom_metrics/agent_metrics_submission/
[36]: https://app.datadoghq.com/integrations/github/configuration
[37]: https://app.datadoghq.com/integrations/gitlab-source-code
[38]: https://app.datadoghq.com/integrations/azure-devops-source-code?subPath=configuration
[39]: https://app.datadoghq.com/source-code/repositories
[41]: /fr/metrics/guide/metric_name_pricing_experience/
[42]: /fr/account_management/billing/custom_metrics/
[43]: /fr/monitors/types/change-alert/
[44]: /fr/metrics/guide/custom_metrics_governance/
[45]: /fr/metrics/guide/tag-indexing-rules/
[46]: https://app.datadoghq.com/metric/settings
[47]: /fr/metrics/guide/agent-filtering-for-custom-metrics/
[48]: /fr/metrics/guide/agent-side-tag-aggregation/