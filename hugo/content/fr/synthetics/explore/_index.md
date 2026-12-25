---
aliases:
- /fr/synthetics/search/
description: Découvrez comment rechercher et gérer vos tests Synthetic.
further_reading:
- link: https://www.datadoghq.com/blog/test-creation-best-practices/
  tag: Blog
  text: Bonnes pratiques pour la création de tests de bout en bout
- link: https://www.datadoghq.com/blog/test-maintenance-best-practices/
  tag: Blog
  text: Bonnes pratiques pour la maintenance des tests de bout en bout
- link: /synthetics/explore/saved_views
  tag: Documentation
  text: En savoir plus sur Saved Views
- link: /synthetics/explore/results_explorer
  tag: Documentation
  text: Découvrez le Synthetic Monitoring & Testing Results Explorer
- link: /events/explorer
  tag: Documentation
  text: Découvrez Events Explorer
title: Rechercher et gérer les tests Synthetic
---
## Présentation {#overview}

Vous pouvez accéder à tous vos tests, les [rechercher](#search-for-tests) et les [gérer](#manage-tests) sur la [page Synthetic Tests][1]. 

{{< img src="synthetics/search/synthetic_tests_page_2.png" alt="Page des tests de Synthetic Monitoring" style="width:100%" >}}

## Rechercher des tests {#search-for-tests}

### Personnaliser les colonnes {#customize-columns}

Cliquez sur l'icône {{< ui >}}Customize{{< /ui >}} en forme d'engrenage sur le côté droit de la page pour ajouter des colonnes supplémentaires si nécessaire : 

- Steps
- Frequency
- Appareils
- Locations
- Mobile Application
- Creator
- CI Execution
- Monitor
- Last Runs

{{< img src="synthetics/search/synthetic_tests_customize_column.png" alt="Page des tests de Synthetic Monitoring avec le menu déroulant des colonnes sélectionné" style="width:100%" >}}

### Facettes et tags {#facets-and-tags}

Le panneau {{< ui >}}Synthetic Monitoring Filters{{< /ui >}} sur la gauche liste les facettes par défaut que vous pouvez utiliser pour rechercher vos tests. 

En utilisant des [facettes](#facets-and-tags), vous pouvez effectuer les actions suivantes :

- Rechercher des tests Synthetic spécifiques
- Gérer vos tests avec des actions groupées

Les facettes par défaut incluent les éléments suivants :

| Facette          | Description                                                                   |
|----------------|-------------------------------------------------------------------------------|
| `Type`         | Le type de test Synthetic : `browser`, `api`, `api-multi`, `api-websocket`, `api-ssl`, `api-dns`, `api-tcp`, `api-udp`, `api-icmp` ou `api-grpc`. |
| `Status`       | Le statut du test Synthetic : `OK`, `Alert` ou `No Data`.                       |
| `Creator`      | Le créateur du test Synthetic.                                            |
| `Team`         | L'équipe responsable de la réponse au test Synthetic.                    |
| `Region`       | Les emplacements gérés et privés depuis lesquels le test Synthetic est exécuté.         |
| `State`        | L'état du test Synthetic : `live` ou `paused`.                          |
| `Notification` | Le handle utilisé par le test Synthetic pour les notifications.                      |
| `Env`          | L'environnement sur lequel le test Synthetic est exécuté.                             |
| `CI/CD Execution Rule` | Le statut de l'exécution de test : `Blocking`, `Non-blocking` ou `Skipped`. |
| `Endpoint`     | L'URL ou le domaine ciblé par le test.                                      |

<div class="alert alert-info">Vous pourriez voir des valeurs de facette provenant de tests auxquels vous n'avez pas accès.</div>

Le panneau {{< ui >}}Tags{{< /ui >}} ci-dessous {{< ui >}}Synthetic Filters{{< /ui >}} liste plusieurs tags par défaut que vous pouvez utiliser pour identifier vos tests. 

Les tags par défaut incluent les éléments suivants :

| Tag          | Description                                                                     |
|----------------|-------------------------------------------------------------------------------|
| `Tag`          | Le tag attribué au test Synthetic.                                       |
| `Service`      | Le service sur lequel le test Synthetic est exécuté.                                 |
| `Private Locations`| Indique si les emplacements privés sont activés ou non : `true` ou `false`.          |

Pour plus d'informations, consultez [Utilisation des tags][4].

### Créer une requête de recherche {#create-a-search-query}

Recherchez des tests en cliquant sur les facettes à gauche ou en écrivant votre propre requête personnalisée dans la barre de recherche. À mesure que vous modifiez la requête, vos résultats de recherche se mettent à jour en temps réel.

Lorsque vous sélectionnez et désélectionnez des facettes, la barre de recherche reflète automatiquement vos modifications. De même, vous pouvez modifier la requête dans la barre de recherche ou en rédiger une nouvelle pour sélectionner et désélectionner les facettes à gauche. 

* **Recherche en texte libre** : Saisissez votre texte dans la barre de recherche pour rechercher un test par son nom.
* **Recherche sur une seule facette** : Cliquez sur une valeur de facette pour créer une requête de recherche qui inclut uniquement cette valeur de facette. Par exemple, `type:api`. Pour ajouter une autre valeur de la même facette à votre recherche, cochez la case d'une valeur supplémentaire. Vous pouvez également ajouter la valeur supplémentaire avec un opérateur booléen `OR` et entourer les valeurs de guillemets et de parenthèses. Par exemple, `type:("api" OR "api-ssl")`.
* **Recherche sur plusieurs facettes et dans le texte** : Cliquez sur des valeurs de facettes de différents types pour personnaliser une requête de recherche qui filtre sur plusieurs facettes. Par exemple, `type:api region:"aws:us-east-2"`. Vous pouvez également combiner des facettes et du texte. Par exemple, `checkout type:browser`. Bien qu'invisible, l'opérateur booléen `AND` est appliqué lors d'une recherche sur plusieurs termes.
* **Recherche par tags** : Recherchez un tag avec `tag:`. Placez un tag `<KEY>:<VALUE>` entre guillemets. Par exemple, `tag:"team:unicorn"`. Pour utiliser des caractères génériques dans un tag `<KEY>:<VALUE>`, échappez le deux-points avec une barre oblique inverse au lieu d'utiliser des guillemets. Par exemple, `tag:team\:uni*`. Pour rechercher sur plusieurs tags, répétez `tag:` pour chacun d'eux. Par exemple, `(tag:"team:unicorn" OR tag:"team:dragon")`. Pour filtrer sur un attribut de test tel que son type, utilisez sa facette (`type:api`) plutôt qu'un tag.
* **Rechercher sur un message** : Ajoutez un message pour créer une requête de recherche qui filtre sur les messages de notification de vos tests configurés dans le [moniteur de test][5]. Par exemple, `message:testcontent`.
* **Exclure des facettes ou du texte** : Cliquez sur une case à cocher déjà remplie pour désélectionner une valeur de facette ou ajoutez `-` devant un terme pour l'exclure de la requête de recherche. Par exemple, `-state:paused`.
* **Effectuer des correspondances personnalisées** : Utilisez des caractères génériques (`*`). Par exemple, `valid*`.
* **Rechercher sur des caractères spéciaux** : Échappez les caractères spéciaux tels que les crochets avec une barre oblique inverse, ou placez le texte entre guillemets. Par exemple, `\[TO_DELETE\]` ou `"[TO_DELETE]"`.

Pour rechercher sur un type de test de Synthetic Monitoring, sélectionnez le type de test sous la facette {{< ui >}}Type{{< /ui >}}.

{{< img src="synthetics/search/facet_search_2.mp4" alt="Rechercher des tests à l'aide de facettes sur la page Tests" video=true >}}

## Gérer les tests {#manage-tests}

### Actions groupées {#bulk-actions}

Gérez vos tests Synthetic de manière groupée en sélectionnant un ou plusieurs tests sur la [page Synthetic Tests][1], puis choisissez des actions telles que {{< ui >}}Run Tests Now{{< /ui >}}, {{< ui >}}Pause/Resume Scheduling{{< /ui >}}, {{< ui >}}Download CSV{{< /ui >}}, {{< ui >}}Edit Tags{{< /ui >}}, {{< ui >}}Edit Envs{{< /ui >}}, {{< ui >}}Edit Teams{{< /ui >}} ou {{< ui >}}Delete{{< /ui >}}. 

{{< img src="synthetics/search/edit_tags_3.mp4" alt="Modifier les tags de plusieurs tests Synthetic à la fois" video=true >}}

### Actions de test {#test-actions}

Cliquez sur le menu kebab à droite d'un test pour afficher des icônes d'options telles que {{< ui >}}Pause{{< /ui >}}, {{< ui >}}Run Test Now{{< /ui >}}, {{< ui >}}Edit Test{{< /ui >}}, {{< ui >}}Clone{{< /ui >}} et {{< ui >}}Delete{{< /ui >}}. L'option {{< ui >}}Edit Recording{{< /ui >}} est disponible pour les tests de navigateur.

{{< img src="synthetics/search/test_option_2.mp4" alt="Des options apparaissent lorsque vous cliquez sur le menu kebab à droite d'un test Synthetic" video="true" width="100%">}}

### Suivre les événements {#track-events}

La création, l'ajout et la suppression de tests Synthetic, de variables globales et d'emplacements privés génèrent des événements dans [Events Explorer][6]. Les événements décrivent les changements survenus et affichent les utilisateurs qui les ont effectués.

{{< img src="synthetics/search/synthetic_events_2.png" alt="Alertes de test Synthetic dans l'Events Explorer" style="width:100%" >}}

Trouvez tous les changements liés à Synthetic Monitoring en recherchant les alertes de vos moniteurs de test dans la barre de recherche, ou en sélectionnant un type d'événement sous la variable de modèle {{< ui >}}Event{{< /ui >}}. Par exemple, `Event Type:synthetics_alert`.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/synthetics/list
[2]: /fr/synthetics/metrics/
[3]: /fr/synthetics/dashboards/
[4]: /fr/getting_started/tagging/using_tags/#synthetics
[5]: /fr/synthetics/guide/synthetic-test-monitors/
[6]: https://app.datadoghq.com/event/explorer