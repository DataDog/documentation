---
description: Placez des données Datadog en temps réel sur une image téléversée, comme
  un plan d'étage ou un schéma de processus, pour afficher le statut de chaque entité
  à son emplacement.
further_reading:
- link: /dashboards/guide/graphing_json/
  tag: Documentation
  text: Créer des dashboards avec JSON
- link: /dashboards/widgets/geomap/
  tag: Documentation
  text: Geomap Widget
- link: /dashboards/querying/
  tag: Documentation
  text: Création de requêtes
- link: /dashboards/guide/context-links/
  tag: Documentation
  text: Context Links
- link: /notebooks/
  tag: Documentation
  text: Notebooks
title: Image Map Widget
widget_type: image_map
---
Le widget Image Map place des données Datadog en temps réel sur une image que vous téléversez, comme un plan d'étage, un schéma de rack, une disposition d'usine ou un schéma de processus. Chaque point sur l'image représente une entité, telle qu'un appareil, une zone de production ou une étape d'un processus métier. La couleur du point indique le statut de cette entité. Utilisez le widget Image Map pour :
- Surveillez l'état de santé des appareils réseau, tels que les points d'accès, les commutateurs et les pare-feu, à leurs emplacements sur un plan d'étage de bureau.
- Visualisez quelles machines ou zones de production dans un atelier nécessitent une attention particulière.
- Suivez le statut de chaque étape d'un processus métier ou d'un flux d'application.
- Affichez le statut global du système sur un dashboard de centre de commande ou sur un dashboard affiché à la télévision.

{{< img src="dashboards/widgets/image_map/image_map_overview.mp4" alt="Widget Image Map affichant des points de statut colorés sur un plan d'étage." video=true >}}

## Configuration {#setup}

Pour configurer un widget Image Map, configurez son image et ses données, puis placez des points sur l'image.

### Configuration {#configuration}

1. Téléversez une image. Les formats pris en charge sont PNG, JPEG (`.jpg` ou `.jpeg`) et GIF.
2. Choisissez les données à représenter graphiquement. Chaque groupe dans les résultats de la requête devient un point que vous pouvez placer sur l'image.

   | Source de données | Notes |
   | ----------- | ----- |
   | Agent Observability | Tracez les données de vos applications et agents LLM, comme le nombre d'erreurs ou la latence pour chaque application. Consultez la [documentation Agent Observability][3] pour configurer une requête. |
   | APM Metrics | Tracez les métriques de trace, comme le nombre de requêtes, le taux d'erreur ou la latence, pour chaque service ou ressource. Consultez la [documentation sur les métriques APM][1] pour configurer une requête. |
   | APM Spans | Tracez les valeurs calculées à partir des spans indexés, comme le nombre d'erreurs ou la durée pour chaque service. Consultez la [documentation sur la syntaxe de requête Trace Explorer][2] pour configurer une requête de span. |
   | Audit Trail | Tracez l'activité issue des événements Audit Trail, comme le nombre d'actions pour chaque utilisateur ou ressource. Consultez la [documentation sur la recherche de logs][4] pour configurer une requête. |
   | CI Pipelines | Tracez les résultats des pipelines CI, comme le nombre d'échecs ou la durée pour chaque pipeline. Consultez la [documentation sur la syntaxe de recherche CI Visibility][5] pour configurer une requête. |
   | CI Tests | Tracez les résultats de tests, comme le nombre d'échecs ou la durée pour chaque service de test. Consultez la [documentation sur la syntaxe de recherche Test Optimization][6] pour configurer une requête. |
   | Database Queries | Tracez les performances des requêtes issues de Database Monitoring, comme la latence ou le nombre d'exécutions pour chaque host de base de données. Consultez la [documentation sur Database Monitoring][7] pour configurer une requête. |
   | Événements | Tracez les événements Datadog, comme les déploiements ou les alertes, pour chaque source ou tag. Consultez la [documentation sur la recherche d'événements][8] pour configurer une requête d'événement. |
   | Logs | Tracez le nombre de logs ou les valeurs d'attributs de logs, comme le nombre de logs d'erreur pour chaque host. Consultez la [documentation sur la recherche de logs][4] pour configurer une requête d'événement de log. |
   | Metrics | Tracez n'importe quelle métrique, comme l'utilisation du CPU ou de la mémoire, pour chaque host ou appareil. Consultez la [documentation sur les requêtes][9] pour configurer une requête de métrique. |
   | NetFlow | Tracez les données de flux réseau, telles que le volume de trafic pour chaque appareil ou interface. Consultez la [documentation sur NetFlow Monitoring][10] pour configurer une requête. |
   | Product Analytics | Tracez l'activité des utilisateurs, telle que les sessions ou les actions pour chaque page ou fonctionnalité. Consultez la [documentation sur Product Analytics][11] pour configurer une requête. |
   | RUM | Tracez les données des utilisateurs sur navigateur et mobile, telles que les sessions, les erreurs ou le temps de chargement pour chaque vue ou pays. Consultez la [documentation sur RUM][12] pour configurer une requête RUM. |
   | Synthetic Runs | Tracez les résultats des tests Synthetic, tels que le taux de réussite ou le temps de réponse pour chaque test ou emplacement. Consultez la [documentation sur les résultats de Synthetic Monitoring][13] pour configurer une requête. |

   **Remarque** : pour afficher plus d'une valeur pour chaque point, ajoutez d'autres requêtes avec le même regroupement. Vous pouvez combiner des requêtes avec des formules.
3. Sous {{< ui >}}Select the column used to color elements{{< /ui >}}, choisissez la requête ou la formule qui définit la couleur et la valeur affichée de chaque point. Vous pouvez choisir n'importe quelle requête ou formule numérique visible. Par défaut, le widget utilise la première colonne. Si vous supprimez ou masquez la colonne sélectionnée, le widget utilise la première colonne numérique visible.
4. Placez chaque point sur l'image. Consultez la section [Placer des points sur l'image](#place-points-on-the-image).
5. (Facultatif) Sous {{< ui >}}Visual formatting rules{{< /ui >}}, ajoutez des règles pour colorer les points en fonction de leur valeur.
6. Saisissez un titre pour le widget.

### Placer des points sur l'image {#place-points-on-the-image}

Une fois que vous avez défini une requête, l'éditeur affiche une ligne pour chaque groupe de résultats. Chaque ligne est un point que vous pouvez placer sur l'image. La liste répartit les lignes dans des onglets :

- {{< ui >}}All Available Data{{< /ui >}} : Chaque ligne renvoyée par la requête.
- {{< ui >}}Placed{{< /ui >}} : Lignes présentes sur l'image.
- {{< ui >}}Not Placed{{< /ui >}} : Lignes qui ne sont pas encore sur l'image. Ces lignes n'apparaissent pas sur le widget.
- {{< ui >}}Unresolved{{< /ui >}} : Points placés auxquels aucun résultat de requête ne correspond. Cet onglet apparaît lorsqu'au moins un point n'est pas résolu. Voir [Gérer les points non résolus](#handle-unresolved-points).

Pour placer des points sur l'image :

1. Trouvez la ligne que vous souhaitez placer. Vous pouvez effectuer une recherche dans la liste et faire glisser des lignes depuis n'importe quel onglet, sauf {{< ui >}}Unresolved{{< /ui >}}.
2. Faites glisser la ligne sur l'image à l'emplacement de l'entité, par exemple la position de l'appareil sur un plan d'étage.
3. Répétez l'opération pour chaque point que vous souhaitez afficher.

Pour déplacer un point, faites-le glisser vers une nouvelle position sur l'image. Vous pouvez déplacer les points placés et les points non résolus.

### Supprimer des points {#remove-points}

Pour supprimer un point, effectuez l'une des opérations suivantes :

- Sur l'image, cliquez sur le point, puis cliquez sur {{< ui >}}Remove{{< /ui >}}. Vous pouvez également sélectionner le point et appuyer sur <kbd>Delete</kbd> ou <kbd>Backspace</kbd>.
- Dans la liste des points, survolez la ligne du point et cliquez sur {{< ui >}}Remove{{< /ui >}}. Si vous avez placé le point plus d'une fois, cliquez sur {{< ui >}}Remove N{{< /ui >}} pour supprimer chaque placement.

Pour supprimer chaque point de l'onglet {{< ui >}}Placed{{< /ui >}} ou {{< ui >}}Unresolved{{< /ui >}}, cliquez sur {{< ui >}}Remove all{{< /ui >}}.

### Gérer les points non résolus {#handle-unresolved-points}

Chaque point placé est enregistré avec les tags de son groupe de résultats. Un point devient non résolu lorsqu'aucun résultat de requête ne correspond à tous ces tags. Cela peut se produire lorsque :

- Vous modifiez la requête ou renommez une valeur de tag.
- Un host cesse de transmettre des données.
- La plage horaire sélectionnée ne contient aucune donnée pour le groupe.
- Vous modifiez le regroupement. Les points sont associés en fonction de l'ensemble de leurs tags ; modifier le regroupement rend donc tous les points existants non résolus.

Les points non résolus restent sur le widget en gris à leurs positions enregistrées, sans valeur. Lorsqu'un résultat correspondant est renvoyé, le point retrouve sa couleur et sa valeur à la même position et revient dans l'onglet {{< ui >}}Placed{{< /ui >}}.

La façon dont vous gérez un point non résolu dépend de la cause :

- **Lacune temporaire ou modification accidentelle** : Laissez le point en place ou annulez la modification de la requête. Le point se rétablit automatiquement. La suppression d'un point non résolu supprime définitivement sa position enregistrée.
- **Changement permanent, tel qu'une valeur de tag renommée** : La nouvelle valeur de tag apparaît comme un point distinct dans l'onglet {{< ui >}}Not Placed{{< /ui >}}, et vous ne pouvez pas réaffecter le point existant à cette nouvelle valeur. Placez le nouveau point, puis [supprimez](#remove-points) celui qui n'est pas résolu. Si la modification affecte de nombreux points ou widgets, mettez plutôt à jour le `row_tags` de chaque point dans le [JSON du widget](#widget-json).

## Options de formatage {#formatting-options}

Utilisez les options suivantes pour personnaliser l'apparence des points sur le widget.

### Règles de formatage visuel {#visual-formatting-rules}

Personnalisez la couleur des points dans votre widget Image Map avec des règles conditionnelles. Par exemple, définissez des seuils qui font passer les points au vert, au jaune ou au rouge pour indiquer un état. Les règles évaluent la colonne sélectionnée sous {{< ui >}}Select the column used to color elements{{< /ui >}}.

### Étiquettes des points {#point-labels}

Chaque point placé affiche une étiquette et la valeur qui détermine sa couleur. L'étiquette utilise uniquement la première valeur de regroupement. Survolez un point pour voir toutes ses valeurs de regroupement.

## JSON du widget {#widget-json}

Vous pouvez modifier le JSON du widget Image Map pour changer des paramètres qui ne sont pas disponibles dans l'éditeur, ou pour mettre à jour plusieurs points à la fois.

### Champs du widget {#widget-fields}

Les champs suivants s'appliquent à l'ensemble du widget :

<table>
  <thead>
    <tr>
      <th style="width:35%">Champ</th>
      <th style="width:65%">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>background_url</code></td>
      <td>L'URL de l'image sur laquelle les points sont placés.</td>
    </tr>
    <tr>
      <td><code>background_url_dark_theme</code></td>
      <td>(Facultatif) L'URL d'une image à afficher à la place de <code>background_url</code> lorsque Datadog utilise le thème sombre.</td>
    </tr>
  </tbody>
</table>

### Champs des points {#point-fields}

Chaque point placé est une entrée dans `requests[].elements[]` avec les champs suivants :

<table>
  <thead>
    <tr>
      <th style="width:20%">Champ</th>
      <th style="width:80%">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>type</code></td>
      <td>La forme du point. La seule valeur prise en charge est <code>circle</code>.</td>
    </tr>
    <tr>
      <td><code>cx</code>, <code>cy</code></td>
      <td>La position du centre du point, en pixels de l'image originale.</td>
    </tr>
    <tr>
      <td><code>r</code></td>
      <td>Le rayon du point, en pixels de l'image originale. Le rayon est mis à l'échelle en fonction de l'image affichée. L'éditeur ne dispose pas de paramètre pour le rayon.</td>
    </tr>
    <tr>
      <td><code>row_tags</code></td>
      <td>Les tags du groupe de résultats que le point représente, sous forme de mappage de clés de tag vers des listes de valeurs. Modifiez ce champ pour réaffecter un point à un groupe différent, par exemple après le renommage d'une valeur de tag.</td>
    </tr>
  </tbody>
</table>

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tracing/metrics/
[2]: /fr/tracing/trace_explorer/query_syntax/
[3]: /fr/llm_observability/
[4]: /fr/logs/explorer/search_syntax/
[5]: /fr/continuous_integration/explorer/search_syntax/
[6]: /fr/tests/explorer/search_syntax/
[7]: /fr/database_monitoring/
[8]: /fr/events/explorer/searching/
[9]: /fr/dashboards/querying/
[10]: /fr/network_monitoring/netflow/
[11]: /fr/product_analytics/
[12]: /fr/real_user_monitoring/explorer/search_syntax/
[13]: /fr/synthetics/explore/results_explorer/