---
algolia:
  tags:
  - funnel
aliases:
- /fr/real_user_monitoring/funnel_analysis
- /fr/real_user_monitoring/product_analytics/funnel_analysis
- /fr/product_analytics/journeys/funnel_analysis/
disable_toc: false
further_reading:
- link: https://learn.datadoghq.com/courses/getting-started-product-analytics
  tag: Centre d'apprentissage
  text: Bien démarrer avec Product Analytics
- link: https://learn.datadoghq.com/courses/define-user-behavior-with-labeled-actions-in-product-analytics
  tag: Centre d'apprentissage
  text: Définir le comportement utilisateur avec des actions labellisées dans Product
    Analytics
- link: https://www.datadoghq.com/blog/product-analytics-visual-labeling/
  tag: Blog
  text: Définissez les actions utilisateur sur votre application Web avec le marquage
    visuel dans Product Analytics
title: Entonnoir
---
L'analyse d'entonnoir vous aide à suivre les taux de conversion sur des workflows clés afin d'identifier et de résoudre les goulots d'étranglement dans les parcours de bout en bout. Plus précisément, vous pouvez :

- Voir si les clients abandonnent à un certain point en raison de mauvaises performances du site web
- Suivre l'évolution du taux de conversion au fil du temps à mesure que de nouvelles fonctionnalités sont créées
- Évaluer l'impact de l'ajout de nouvelles étapes à un workflow sur le taux d'abandon
- Mesurer le temps moyen de conversion
- Filtrer sur des événements individuels à différentes étapes de votre entonnoir
- Combiner plusieurs événements au sein d'une étape donnée, car les utilisateurs finaux peuvent avoir différentes manières d'atteindre le même résultat via différents flux

## Créez un graphique en entonnoir {#create-a-funnel-chart}

1. Dans {{< ui >}}Product Analytics{{< /ui >}}, sélectionnez {{< ui >}}Create New{{< /ui >}} > {{< ui >}}Funnel{{< /ui >}}.

1. Sélectionnez les étapes utilisateur qui initient l'entonnoir et utilisez {{< ui >}}Add step{{< /ui >}} pour ajouter des étapes supplémentaires. Faites glisser et déposez les étapes pour les réorganiser dans l'entonnoir.

{{< img src="product_analytics/journeys/funnel_analysis/funnel_add_step_video.mp4" alt="Utilisation du bouton Ajouter une étape pour ajouter une étape à un entonnoir existant, et utilisation du glisser-déposer pour déplacer la nouvelle étape au bon endroit dans l'entonnoir." video=true >}}

### Ajouter des filtres {#add-filters}

Vous pouvez filtrer les utilisateurs globalement ou pour des étapes spécifiques :

- Pour appliquer des filtres globaux à l'ensemble de l'entonnoir, sélectionnez {{< ui >}}Filter by{{< /ui >}} et choisissez vos options.

- Pour filtrer les utilisateurs sur une étape individuelle, sélectionnez l'icône **de filtre** pour cette étape et choisissez vos options. Le filtrage sur une étape donne un aperçu de la façon dont le comportement des utilisateurs change en fonction d'une contrainte particulière sur cette étape. Par exemple, vous pouvez vouloir voir comment un appareil, un système d'exploitation ou une géolocalisation spécifique influe sur la conversion à une étape donnée.

### Combiner des événements {#combine-events}

Vous pouvez combiner plusieurs événements au sein d'une même étape de l'entonnoir, afin de prendre en compte les utilisateurs finaux atteignant le même résultat via différents flux. Lors de la combinaison d'événements, tout événement inclus peut déclencher la conversion de l'étape, en utilisant une logique « ou ». Le graphique en entonnoir pour une étape combinée affiche les données de tous les événements qu'elle contient.

Pour ajouter plusieurs événements à une étape, cliquez sur le bouton {{< ui >}}or{{< /ui >}} à côté d'un événement existant.

### Comparer les données {#compare-data}

Sélectionnez {{< ui >}}Compare{{< /ui >}}, puis choisissez l'une des options ci-dessous pour comparer les données de l'entonnoir de différentes manières :

{{< ui >}}By breakdown{{< /ui >}} : Regroupez les données par un attribut spécifique, comme le type d'appareil ou la géolocalisation. Vous pouvez également ajuster l'affichage des valeurs les plus fréquentes (les plus courantes) ou les moins fréquentes (les moins courantes) au sein de l'attribut, ainsi que le nombre de valeurs à inclure.

{{< img src="product_analytics/journeys/funnel_analysis/funnel_compare_by_country.png" alt="La vue de comparaison par répartition, configurée pour afficher les cinq principales sources de conversion par pays." >}}

{{< ui >}}By property or segment{{< /ui >}} : Comparez plusieurs segments d'utilisateurs ou attributs d'utilisateurs côte à côte.

-  : Pour comparer des segments d'utilisateurs, sélectionnez les segments que vous souhaitez comparer.
-  : Pour comparer un attribut d'utilisateur, sélectionnez une propriété (telle que le nom du navigateur ou le pays), puis choisissez les valeurs que vous souhaitez comparer (telles que Firefox, Chrome et Safari).

{{< img src="product_analytics/journeys/funnel_analysis/funnel_side_by_side.png" alt="La vue de comparaison par propriété ou segment, montrant une comparaison côte à côte de cinq valeurs de nom de navigateur sélectionnées." >}}

{{< ui >}}By time{{< /ui >}} : Comparez les données de conversion côte à côte entre différentes périodes.

## Modifier la visualisation {#change-the-visualization}

Par défaut, un entonnoir s'affiche sous forme d'étapes. Modifiez la visualisation pour voir les mêmes données de conversion dans un format différent.

- {{< ui >}}Timeseries{{< /ui >}} : tracez la métrique de conversion au fil du temps.
- {{< ui >}}Query value{{< /ui >}} : affichez la métrique de conversion sous forme de nombre unique.
- {{< ui >}}Top list{{< /ui >}} : classez la métrique de conversion selon une catégorie de répartition, comme le pays ou le navigateur.
- {{< ui >}}Bar chart{{< /ui >}} : comparez la métrique de conversion entre les valeurs d'une répartition, affichées sous forme de colonnes.

La top list et le graphique à barres nécessitent une répartition. Ajoutez-en une sous [Comparer](#compare-data) si l'entonnoir n'en possède pas déjà une.

## Afficher les facteurs de conversion {#view-conversion-drivers}

Pour obtenir plus de contexte sur les conversions et les abandons des utilisateurs, cliquez sur une étape de l'entonnoir. Le panneau latéral affiche les facteurs de conversion, les parcours utilisateur, les replays utilisateur disponibles pour les conversions et les abandons, ainsi que les détails des utilisateurs.

{{< img src="product_analytics/journeys/funnel_analysis/funnel_analysis_side_panel.png" alt="La vue du panneau latéral après avoir cliqué sur une étape de l'entonnoir, montrant les facteurs de conversion, les replays disponibles et les utilisateurs convertis." style="width:100%;" >}}

## Affiner les analyses de conversion {#refine-conversion-insights}

Vous pouvez analyser plus en détail les informations sur la page de l'entonnoir pour comprendre l'efficacité de votre site à générer des conversions. Une [conversion](#how-datadog-computes-conversions) se produit lorsqu'un utilisateur termine la dernière étape définie dans l'entonnoir.

{{< img src="product_analytics/journeys/funnel_analysis/funnel_conversion_dropdown.png" alt="Le menu déroulant d'affinement de la conversion avec des options d'analyse par conversions uniques ou totales." style="width:100%;" >}}

Utilisez le menu déroulant au-dessus du panneau latéral du graphique pour sélectionner différentes vues d'analyse de conversion. L'analyse de conversion est disponible par :

- {{< ui >}}Unique converted sessions{{< /ui >}} : Conversions où toutes les étapes ont été effectuées avec le même `@session.id`.

- {{< ui >}}Unique converted users{{< /ui >}} : Conversions où le même utilisateur individuel, suivi par `@user.id`, a effectué toutes les étapes.

- {{< ui >}}Unique converted accounts{{< /ui >}} : Conversions où le même compte, suivi par `@account.id`, a effectué toutes les étapes. Cette analyse est utile pour identifier les conversions effectuées par des utilisateurs connectés sur une période plus longue que celle pendant laquelle la facette `@user.id` persiste.

- {{< ui >}}Total conversions{{< /ui >}} : Total des conversions sur les sessions, les utilisateurs ou les comptes.

- {{< ui >}}Time to convert{{< /ui >}} : Une vue sous forme de série temporelle des conversions par sessions, utilisateurs ou comptes.

Pour toute vue d'analyse de conversion, vous pouvez choisir de visualiser les conversions par nombre ou par taux, et de voir les données pour toutes les étapes ou pour des étapes individuelles. Pour les vues de conversion par utilisateur ou par compte, vous pouvez ajuster la période au cours de laquelle une conversion doit se produire.

Les vues uniques et totales comptabilisent différemment les parcours répétés de l'entonnoir menés à terme. Par exemple, si un utilisateur termine la séquence de l'entonnoir `A → B → C` deux fois au cours de la même session (`A, B, C, A, B, C`) :

- Les vues uniques comptabilisent **une conversion**, car elles ne comptent chaque session, utilisateur ou compte qu'une seule fois.
- {{< ui >}}Total conversions{{< /ui >}} comptabilise **deux conversions**, une pour chaque flux complet. La répétition d'une étape intermédiaire n'ajoute pas de conversions.

## Comment Datadog calcule les conversions {#how-datadog-computes-conversions}

Considérez un entonnoir avec des événements `A → B → C` et des étapes d'événement **A**, A, A, **B**, **C**, C.

Dans ce cas, Datadog compte une conversion. Chaque **A** démarre une tentative indépendante. Comme les trois tentatives se terminent sur le même événement **C**, Datadog ne compte que la tentative la plus précoce.

Pour illustrer davantage, si l'utilisateur effectue la séquence d'événements **A**, A, A, **B**, **C**, C, **A**, **B**, **C**, Datadog compte deux conversions. La première conversion se termine avec la séquence **A**, A, A, **B**, **C**, et la deuxième conversion se termine avec la séquence suivante de **A**, **B**, **C**.

<div class="alert alert-info"> Toute action ou vue qui ne correspond pas à une étape de l'entonnoir n'a pas d'impact sur le taux de conversion étape par étape ou global. Si toutes les étapes de l'entonnoir se produisent dans le bon ordre au cours de la fenêtre de conversion, Datadog compte la session comme une seule session convertie.</div>

Datadog calcule le temps moyen entre les étapes en faisant la moyenne de la durée totale entre la première et la dernière étape de chaque conversion, divisée par le nombre d'intervalles entre les étapes.

Si vous analysez votre entonnoir par **utilisateur** ou par **compte**, vous pouvez définir votre période de conversion en heures ou en jours depuis le premier événement. La période par défaut pour les conversions est d'un jour (une fenêtre de 24 heures, pas une date civile) pour déterminer si une conversion a eu lieu.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}