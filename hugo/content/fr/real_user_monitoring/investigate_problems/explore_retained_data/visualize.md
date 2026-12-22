---
aliases:
- /fr/real_user_monitoring/explorer/visualize/
description: Créez des visualisations à partir de données RUM, notamment des listes,
  des séries temporelles, des tableaux et des graphiques, pour analyser les tendances
  de performance et de comportement des utilisateurs.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: Documentation
  text: Rechercher des événements
title: Visualiser des événements
---
## Présentation {#overview}

Les visualisations définissent les résultats des filtres et des agrégats affichés dans le [RUM Explorer][1]. Sélectionnez le type de visualisation approprié pour faire apparaître les informations dont vous avez besoin sous la requête de recherche.

## Listes {#lists}

Les listes sont des résultats d'événements paginés et sont idéales lorsque les résultats individuels sont importants. Vous n'avez pas besoin de connaissances préalables sur ce qui définit un résultat correspondant pour utiliser les listes.

{{< img src="real_user_monitoring/explorer/visualize/rum_explorer_lists-1.mp4" alt="Listes dans le RUM Explorer" video="true" style="width:70%;" >}}

Les informations que vous recherchez sont affichées dans des colonnes. Vous pouvez gérer les éléments suivants :

- Le tableau avec les interactions disponibles sur la première ligne. Vous pouvez trier, réorganiser et supprimer des colonnes.
- Le panneau des facettes à gauche ou le [panneau latéral des événements][2] RUM à droite. Vous pouvez ajouter une colonne pour un champ. 

Par défaut, les événements RUM dans la visualisation de liste sont organisés par horodatage, les événements les plus récents étant listés en premier. Vous pouvez trier les événements comme vous le souhaitez, par exemple avec des facettes. Affichez en premier les événements RUM ayant la valeur la plus basse ou la plus élevée pour une mesure, puis triez vos événements de manière lexicographique selon la valeur unique d'une facette. Cela permet de trier une colonne en fonction de la facette.

Bien que vous puissiez ajouter des attributs et des tags dans les colonnes, Datadog recommande de trier le tableau si vous avez d'abord [déclaré une facette][3]. Pour voir la valeur d'un attribut personnalisé pour un élément de ligne dans le tableau, vous pouvez ajouter des attributs non facettés dans les colonnes, mais ils pourraient ne pas être triés correctement.

La configuration du tableau des événements RUM est enregistrée avec des éléments supplémentaires de votre contexte de dépannage dans les [Saved Views][4].

### Widget de liste {#list-widget}

Le [widget Liste sur les dashboards][8] affiche des événements individuels pour une source de données donnée, y compris les données RUM. Vous pouvez utiliser le widget Liste pour afficher tous les événements RUM sur un dashboard, comme toutes les erreurs sur une page particulière par exemple. 

En plus des dashboards, le widget Liste peut également être utilisé dans les Notebooks, vous permettant d'ajouter des événements RUM dans le cadre de rapports et d'investigations. 

## Série temporelle {#timeseries}

Visualisez l'évolution d'une seule mesure (ou d'un décompte de valeurs distinctes d'une [facette][5]) sur une période donnée et, éventuellement, répartissez les résultats selon une [facette][5] disponible.

{{< img src="real_user_monitoring/explorer/visualize/timeseries-2.png" alt="Graphique de série temporelle dans le RUM Explorer" style="width:90%;" >}}

Le graphique de série temporelle représente l'évolution du nombre de pages vues sur l'application Shopist au cours des dernières 24 heures pour chaque chemin de vue.

Vous pouvez choisir des options d'affichage supplémentaires, telles que :

- Display : les résultats peuvent être présentés sous forme de barres (recommandées pour les décomptes et les décomptes de valeurs distinctes), de lignes (recommandées pour les agrégations statistiques) ou d'aires, et plusieurs palettes de couleurs sont disponibles.
- L'intervalle d'agrégation : détermine la largeur des intervalles représentés par les barres.

## Top list {#top-list}

Visualisez les valeurs principales d'une facette en fonction de la mesure choisie.

{{< img src="real_user_monitoring/explorer/visualize/top-list-2.png" alt="Graphique en barres de la top list dans le RUM Explorer" style="width:90%;" >}}

La top list présente les principaux navigateurs utilisés pour visiter le site Web Shopist au cours des dernières 24 heures.

## Tableaux imbriqués {#nested-tables}

Visualisez les valeurs principales à partir d'un maximum de trois [facettes][5] selon la [mesure][5] choisie (la première mesure que vous choisissez dans la liste) et affichez la valeur de mesures supplémentaires pour les éléments qui apparaissent dans le tableau imbriqué. Mettez à jour la requête de recherche ou examinez les événements RUM correspondant à l'une ou l'autre dimension.

* Lorsque plusieurs mesures sont sélectionnées, la top list ou la liste des dernières valeurs est déterminée en fonction de la première mesure.
* Le sous-total peut différer de la somme réelle des valeurs d'un groupe, car seul un sous-ensemble (les premières ou les dernières valeurs) est affiché. Les événements avec une valeur nulle ou vide pour cette dimension ne sont pas affichés en tant que sous-groupe.

 **Remarque** : une visualisation sous forme de tableau utilisée pour une seule mesure et une seule dimension est identique à une [top list](#top-list), seul l'affichage diffère.

 Le tableau RUM Analytics suivant affiche les **5 chemins d'URL les plus fréquents** pour **deux pays**, les États-Unis et le Japon, regroupés par navigateur, au cours des dernières 24 heures :

{{< img src="real_user_monitoring/explorer/visualize/nested-table-4.png" alt="Tableau imbriqué dans le RUM Explorer" style="width:90%;">}}

## Distributions {#distributions}

Vous pouvez afficher la distribution des attributs de mesure sur la période sélectionnée pour voir les valeurs fluctuer. 

{{< img src="real_user_monitoring/explorer/visualize/distribution-2.png" alt="Graphique de distribution dans le RUM Explorer" style="width:90%;">}}

Le graphique de distribution affiche la répartition du Largest Contentful Paint qui mesure l'expérience utilisateur de la page de destination Shopist. 

## Cartes géographiques {#geomaps}

Visualisez une seule [mesure][5] (ou le nombre de valeurs distinctes d'une [facette][5]) sur la carte du monde.

{{< img src="real_user_monitoring/explorer/visualize/geomap-2.png" alt="Carte géographique dans le RUM Explorer" style="width:90%;">}}

La carte géographique RUM Analytics affiche le 75e centile du **Largest Contentful Paint** sur la journée écoulée.

## Entonnoirs {#funnels}

L'analyse d'entonnoir vous aide à suivre les taux de conversion sur des workflows clés afin d'identifier et de résoudre les goulots d'étranglement dans les workflows utilisateurs de bout en bout. Plus précisément, vous pouvez :

- Voir si les clients abandonnent à un certain point en raison de mauvaises performances du site web
- Suivre l'évolution du taux de conversion au fil du temps à mesure que de nouvelles fonctionnalités sont créées
- Mesurez l'impact de l'ajout de nouvelles étapes à un workflow sur le taux d'abandon

**Remarque** : le taux de conversion correspond au nombre de visiteurs de votre site web ayant atteint un objectif souhaité (une conversion) par rapport au nombre total de visiteurs.

### Créer un entonnoir {#build-a-funnel}

Pour créer un entonnoir, choisissez votre vue ou action de départ et cliquez sur l'icône plus pour ajouter des étapes supplémentaires. Vous pouvez également utiliser la fonctionnalité de glisser-déposer pour déplacer les étapes.

{{< img src="real_user_monitoring/funnel_analysis/funnel-analysis-building-a-funnel-1.mp4" alt="Filtrage de la carte réseau avec recherche" video=true >}}

### Étapes suivantes suggérées {#suggested-next-steps}

Lorsque vous avez un point de départ en tête, mais que vous n'êtes pas sûr de ce que vos utilisateurs ont fait ensuite, cliquez sur la zone de saisie de recherche où il est indiqué {{< ui >}}Search for View or Action Name{{< /ui >}} pour afficher les étapes suivantes suggérées. Cette zone de saisie charge automatiquement les **vues** et **actions** les plus courantes que les utilisateurs voient et effectuent généralement ensuite. Cela vous permet de créer des entonnoirs plus rapidement en connaissant les chemins que vos utilisateurs empruntent successivement.

{{< img src="real_user_monitoring/funnel_analysis/funnel-analysis-suggested-next-steps-1.png" alt="Créer un entonnoir" style="width:90%;" >}}

**Remarque** : toute action ou vue se produisant entre deux étapes d'un entonnoir n'a pas d'impact sur le taux de conversion étape par étape ou global. Tant que l'étape 1 et l'étape 2 se produisent dans le bon ordre au cours d'une session donnée au moins une fois, cela compte comme une seule session convertie.

### Filtrage {#filtering}

Lors de la construction de votre entonnoir, vous pouvez ajouter des [attributs par défaut][2] (de base, appareil, système d'exploitation, géolocalisation et utilisateur) et des attributs [spécifiques à la session][3] pour analyser davantage les données. Cliquez sur le bouton {{< ui >}}Add Filter{{< /ui >}} pour afficher la liste complète des attributs disponibles.

{{< img src="real_user_monitoring/funnel_analysis/funnel-analysis-filtering.png" alt="Utiliser des attributs pour filtrer les informations lors de la création de votre entonnoir" style="width:80%;" >}}

### Analyser votre entonnoir {#analyze-your-funnel}

Après avoir créé un entonnoir, cliquez sur {{< ui >}}View Funnel Insights{{< /ui >}} pour ouvrir le panneau {{< ui >}}Funnel Analysis{{< /ui >}}, qui propose des données corrélées sur les performances et les tendances du comportement des utilisateurs. Ces informations vous aident à comprendre le taux de conversion.

- Pour les tendances générales, vous pouvez consulter le taux de conversion de bout en bout pour l'ensemble de votre workflow, ainsi que les taux de conversion et d'abandon entre chaque étape. Si vous souhaitez comprendre ce qu'il en est pour quelqu'un qui a converti par rapport à quelqu'un qui a abandonné, vous pouvez regarder une [Session Replay][4] pour chaque cas.

  {{< img src="real_user_monitoring/funnel_analysis/funnel-analysis-analyzing-funnel.jpg" alt="Utiliser le panneau Funnel Insights pour examiner les tendances de performance et de comportement des utilisateurs" style="width:90%;" >}}

- La section {{< ui >}}Performance{{< /ui >}} vous permet de déterminer si de mauvaises performances ont pu affecter la conversion. Vous pouvez visualiser un graphique montrant la corrélation entre le temps de chargement de cette page et le taux de conversion, et voir également si des problèmes (détectés par [Error Tracking][5]) sont survenus sur cette page.
- La section {{< ui >}}User Behavior{{< /ui >}} vous permet de comparer le nombre moyen de frustrations (calculé à partir des [signaux de frustration][6]) au taux de conversion, puis d'analyser plus en détail les signaux de frustration détectés pour chaque action. À côté de cette section se trouve un graphique montrant le taux de conversion et d'abandon pour des pays spécifiques, vous permettant de comprendre si la région géographique joue un rôle dans la conversion d'un utilisateur. 

{{< img src="real_user_monitoring/funnel_analysis/funnel-analysis-user-behavior.jpg" alt="Section sur le comportement des utilisateurs dans l'analyse de l'entonnoir" style="width:90%;" >}}

## Graphiques en secteurs {#pie-charts}
Un Pie chart vous aide à organiser et à afficher des données sous forme de pourcentage d'un tout. Ces graphiques sont utiles pour comparer les relations entre différentes dimensions, telles que les services, les utilisateurs, les hôtes et les pays, dans vos données de logs.

Le graphique en secteurs suivant montre la répartition en pourcentage par **View Path**.

{{< img src="real_user_monitoring/explorer/visualize/pie-chart.png" alt="Graphique en secteurs dans RUM Explorer" style="width:90%;">}}

## Événements associés {#related-events}

Pour toutes les visualisations, sélectionnez une section du graphique ou cliquez sur le graphique pour effectuer un zoom avant ou afficher une liste d'événements correspondant à votre sélection.

{{< img src="real_user_monitoring/explorer/visualize/related-events-2.png" alt="Lien vers les événements associés disponible lorsque vous cliquez sur le graphique" width="90%" >}}

Pour les autres options de visualisation, cliquez sur le graphique puis sur {{< ui >}}View events{{< /ui >}} pour afficher une liste d'événements correspondant à votre sélection. 

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/
[2]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/events/
[3]: /fr/logs/explorer/facets/
[4]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/saved_views/
[5]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/search#setup-facets-and-measures
[6]: /fr/notebooks
[8]: /fr/dashboards/widgets/list/