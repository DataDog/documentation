---
aliases:
- /fr/real_user_monitoring/product_analytics/sankey
- /fr/product_analytics/sankey
- /fr/product_analytics/journeys/sankey
- /fr/product_analytics/journeys/pathways
further_reading:
- link: /dashboards/widgets/sankey/
  tag: Documentation
  text: Créer des widgets Sankey dans les tableaux de bord
title: Pathways
---
Les graphiques Pathways visualisent tous les parcours utilisateur dans votre application pour analyser le chemin critique.

{{< img src="/product_analytics/journeys/pathways/pathways_chart.png" alt="Le diagramme Pathways par défaut pour une application." style="width:90%;" >}}

Chaque nœud représente une vue visitée par l'utilisateur ou une action qu'il a effectuée. L'épaisseur de chaque nœud représente le nombre de sessions utilisateur ayant effectué l'événement. Par exemple, une page avec moins de visiteurs a un nœud plus fin dans le diagramme qu'une page avec de nombreux visiteurs.

Si un utilisateur visite la même page ou effectue la même action plusieurs fois au cours de sa session, cette session n'est comptée qu'une seule fois.

Les vues, les actions et les actions personnalisées s'affichent chacune avec une couleur distincte dans le diagramme, afin que vous puissiez identifier le type d'événement à chaque étape d'un chemin. Utilisez les commutateurs Views et Actions pour contrôler quels types d'événements apparaissent en tant que nœuds de chemin. 


## Créer un graphique Pathways {#create-a-pathways-chart}

Créez un graphique Pathways autour de n'importe quelle vue ou action, puis choisissez d'afficher les étapes que les utilisateurs suivent avant ou après celle-ci.

1. Dans {{< ui >}}Product Analytics{{< /ui >}}, sélectionnez {{< ui >}}Create New{{< /ui >}} > {{< ui >}}Pathways{{< /ui >}}.

1. {{< ui >}}Select a step{{< /ui >}} dans votre parcours utilisateur à explorer, et utilisez le menu déroulant adjacent pour afficher les étapes {{< ui >}}before{{< /ui >}} ou {{< ui >}}after{{< /ui >}} celui-ci.

   <div class="alert alert-tip">Les graphiques Pathways prennent en charge les <a href="/real_user_monitoring/investigate_problems/explore_retained_data/search_syntax/#wildcards">caractères génériques Datadog</a>, vous permettant ainsi de faire correspondre plusieurs vues ou actions avec une seule entrée, telle que <code>/department/*</code>.</div>

1. (Facultatif) Filtrez les résultats du graphique en fonction de propriétés telles que le pays ou le type d'appareil à l'aide des critères {{< ui >}}Filter by{{< /ui >}}.

## Analyser un graphique Pathways {#analyze-a-pathways-chart}

Une fois le graphique Pathways créé, le diagramme affiche les chemins les plus courants empruntés par les utilisateurs sur le nombre d'étapes sélectionné.

Chaque nœud indique le pourcentage et le nombre de sessions ayant atteint cette vue ou cette action par rapport à l'étape précédente. Survolez un nœud pour voir le nombre exact. Dropoff représente les sessions qui se sont arrêtées avant d'atteindre un autre événement dans la limite du nombre d'étapes sélectionné.

{{< img src="/product_analytics/journeys/pathways/pathways_analysis.png" alt="Un graphique Pathways avec des repères numérotés pour les principaux chemins et les commandes d'étapes, le sélecteur de plage temporelle, un nœud du diagramme, un menu de nœud ouvert et le bouton Build Funnel." style="width:90%;" >}}

Vous pouvez affiner un graphique Pathways de différentes manières pour vous concentrer sur les chemins que vous souhaitez analyser.

1. Utilisez les commandes d'affichage pour modifier le nombre de chemins affichés et le nombre d'étapes incluses dans chaque chemin.

2. Utilisez le sélecteur de plage temporelle pour modifier la période de données analysée par le graphique.

3. Un nœud représente une vue visitée par un utilisateur ou une action qu'il a effectuée. L'épaisseur d'un nœud reflète le nombre de sessions ayant effectué cet événement.

4. Cliquez sur un nœud pour ouvrir un menu proposant des options permettant de créer un graphique Pathways à partir de cet événement (dans les deux sens), de masquer un événement parasite dans les chemins affichés, de consulter toutes les occurrences de l'événement dans Live Feed, de voir un exemple de replay de session ou de consulter les données de la carte thermique (uniquement pour les événements View).

5. Cliquez sur {{< ui >}}Build Funnel{{< /ui >}}, puis cliquez sur les nœuds que vous souhaitez inclure. Cliquez sur {{< ui >}}Create Funnel From Selection{{< /ui >}} pour convertir votre sélection en [entonnoir][1], un graphique qui suit la conversion à travers une séquence fixe et ordonnée d'étapes.

## Pour aller plus loin {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/product_analytics/charts/funnel_analysis/