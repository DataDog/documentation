---
aliases:
- /fr/tests/explorer/facets/
description: Découvrez les facettes par défaut que vous pouvez utiliser pour rechercher
  vos exécutions de test dans le Test Optimization Explorer.
further_reading:
- link: tests/search/
  tag: Documentation
  text: Découvrez comment effectuer une recherche sur vos tests
- link: tests/explorer/
  tag: Documentation
  text: Découvrez le Test Optimization Explorer
title: Facettes des exécutions de test
---
## Présentation {#overview}

Les facettes sont des tags et des attributs définis par l'utilisateur provenant de vos tests. Elles sont utiles pour l'analyse de données [qualitatives](#qualitative-facets) et [quantitatives](#quantitative-measures). Les facettes vous permettent de manipuler vos tests dans vos [CI Test monitors][1], ainsi que dans les requêtes de recherche qui apparaissent sur les [dashboards][2] et dans les [notebooks][3].

[La création de facettes](#creating-facets) n'est **pas requise** pour rechercher des exécutions de test. Les fonctionnalités de saisie semi-automatique utilisent les facettes existantes, mais toute entrée correspondant aux exécutions de test entrantes s'applique également.

## Facettes courantes {#common-facets}

Accédez à [{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Test Optimization{{< /ui >}} > {{< ui >}}Test Runs{{< /ui >}}][7] pour afficher la liste des facettes à gauche de la liste des exécutions de test.

{{< img src="/continuous_integration/facets-tests.png" text="Facets list on the Test Runs page of the Test Optimization Explorer" style="width:100%" >}}

Vous pouvez utiliser des facettes dans le Test Optimization Explorer pour :

- Rechercher et filtrer des exécutions de test
- Effectuer des analyses de test
- Commencer le dépannage une fois vos exécutions de test terminées

Le [Test Optimization Explorer][4] inclut les facettes prêtes à l'emploi suivantes :

| Facette | Description |
|---|---|
| Fournisseur CI | Nom du fournisseur CI (GitHub, GitLab, et plus). |
| Nom du pipeline | Nom du pipeline CI. |
| Nom du nœud | Nom du nœud CI qui a exécuté le pipeline, l'étape ou le job. |
| Libellés du nœud | Libellés associés au nœud CI qui a exécuté le pipeline, l'étape ou le job. |
| URL du pipeline | URL du fournisseur pour une exécution de pipeline. |
| ID du pipeline | ID du pipeline. |
| Numéro du pipeline | Numéro d'exécution d'un pipeline CI, fourni par le fournisseur CI. Ceci augmente lors d'une nouvelle tentative partielle d'un pipeline. |
| URL du job | URL du fournisseur pour une exécution de job. |
| Nom de l'étape | Nom de l'étape CI. |
| Nom du job | Nom du job CI. |
| Espace de noms Kubernetes | L'espace de noms dans lequel le pod Kubernetes est en cours d'exécution. |
| Nom du pod Kubernetes | Nom du pod Kubernetes. |
| Tag d'image | Tag d'image de conteneur Kubernetes. |
| Nom du conteneur | Tag de nom de conteneur Kubernetes. |
| Nom de l'image | Tag de nom d'image de conteneur Kubernetes. |
| ID de conteneur | ID de conteneur Kubernetes. |
| Nom du conteneur Kubernetes | Nom du conteneur Kubernetes. |
| Déploiement Kubernetes | Le déploiement Kubernetes auquel appartient un pod. |
| StatefulSet Kubernetes | Le StatefulSet Kubernetes auquel appartient un pod. |
| URL du dépôt | URL du dépôt Git. |
| ID du dépôt | ID qui identifie de manière unique un dépôt Git. |
| SHA de commit | SHA de commit Git. |
| Branche | Branche Git. |
| Tag | Tag Git. |
| E-mail de l'auteur | E-mail de l'auteur Git. |
| E-mail du committer | E-mail du committer Git. |
| Date du committer | Date du committer Git. |
| Date de l'auteur | Date de l'auteur Git. |
| Env | L'environnement dans lequel le pipeline CI est en cours d'exécution. |
| Ressource | La ressource utilisée par le pipeline CI. |
| Nom de l'opération | L'opération effectuée au sein du pipeline CI. |
| Type d'erreur | Type d'erreur rencontrée lors de l'exécution de la CI. |
| Type | Type de l'exécution ou de l'entité CI. |
| Trace complète | Trace complète de l'exécution du pipeline CI. |
| Durée | La durée de l'exécution en secondes. |
| Version | Version du pipeline CI ou de l'outil utilisé. |
| Est la branche par défaut | Indique si l'exécution a été effectuée sur la branche par défaut du dépôt Git. |

### Facettes qualitatives {#qualitative-facets}

Les facettes qualitatives vous permettent d'accomplir les tâches suivantes :

- **Obtenir des informations relatives** pour les valeurs.
- **Compter les valeurs uniques**.
- Fréquemment, **filtrez** vos exécutions de test selon des valeurs particulières. Par exemple, créez une facette sur un tag d'environnement pour limiter le dépannage aux environnements de développement, de staging ou de production.<br>

**Remarque&nbsp;:** Bien que les facettes ne soient pas nécessaires pour filtrer les tags, définir des facettes pour les tags que vous utilisez souvent lors de vos investigations peut vous aider à réduire votre temps de résolution.

### Mesures quantitatives {#quantitative-measures}

Utilisez des mesures quantitatives lorsque vous devez :

- **Agréger** des valeurs provenant de plusieurs exécutions de test.
- **Filtrer par plage** vos exécutions de test.
- **Trier** vos exécutions de test selon cette valeur.

#### Types {#types}

Les mesures ont soit une valeur entière longue, soit une valeur double pour des capacités équivalentes.

#### Unités {#units}

Les mesures prennent en charge des unités (**temps** en secondes ou **taille** en octets) pour la gestion des ordres de grandeur au moment de la requête et de l'affichage. L'unité est une propriété de la mesure elle-même, et non du champ.

Par exemple, considérez une `duration` mesure en nanosecondes. Supposons que les exécutions de test de `service:A` aient `duration:10000000`, ce qui signifie `10 milliseconds`. Supposons que les exécutions de test de `service:B` aient `duration:5000000`, ce qui signifie `5 milliseconds`. Utilisez `duration:>2ms` pour interroger systématiquement les tags d'exécution de test des deux services à la fois. Pour plus d'informations sur les requêtes de recherche, consultez [Search Syntax][6].

## Panneau de facettes {#facet-panel}

La barre de recherche offre l'ensemble d'interactions le plus complet pour filtrer et regrouper vos données. Cependant, dans de nombreux cas, le panneau des facettes est un moyen simple de naviguer dans vos données. Ouvrez une facette pour voir un résumé de son contenu pour le périmètre de la requête actuelle.

La barre de recherche et l'URL s'adaptent automatiquement à vos sélections dans le volet des facettes.

- **Les facettes (qualitatives)** sont accompagnées d'une top list de valeurs uniques et du nombre d'exécutions de test correspondant à chacune d'elles.
- **Les mesures (quantitatives)** sont accompagnées d'un curseur indiquant les valeurs minimale et maximale. Utilisez le curseur, ou saisissez des valeurs numériques, pour limiter la requête de recherche à différentes bornes.

### Regroupement des facettes {#grouping-facets}

Les facettes sont regroupées en thèmes significatifs dans la liste des facettes. L'attribution ou la réattribution d'un groupe pour une facette n'affecte que la liste des facettes et n'a aucun impact sur la recherche ou l'analyse.

### Filtrage des facettes {#filtering-facets}

Utilisez la zone de recherche des facettes sur le panneau des facettes pour limiter toute la liste des facettes et naviguer vers la facette avec laquelle vous devez interagir. La recherche de facettes utilise le nom d'affichage de la facette et le nom du champ pour limiter les résultats.

## Création de facettes {#creating-facets}

La création d'une facette sur un attribut ou un tag d'exécution de test n'est pas une étape obligatoire pour rechercher des exécutions de test. Les facettes sont utiles si vous souhaitez ajouter une description pertinente à un attribut spécifique d'une exécution de test, ou si vous voulez que les valeurs de cet attribut apparaissent dans la liste Facets.

### Création de facettes depuis le panneau latéral Test Runs {#creating-facets-from-the-test-runs-side-panel}

Le moyen le plus simple de créer une facette consiste à l'ajouter depuis le panneau latéral Test Runs afin que la plupart des détails de la facette soient préremplis.

{{< img src="tests/explorer/create_facet.png" alt="Créer une facette à partir d'une exécution de test ayant échoué dans le panneau latéral Test Runs" style="width:100%;">}}

1. Accédez, dans le [Test Optimization Explorer][4], à une exécution de test contenant le champ sur lequel vous souhaitez créer une facette.
2. Ouvrez le panneau latéral Test Runs en sélectionnant l'exécution de test dans la liste.
3. Cliquez sur le champ souhaité (dans la section **Other tags** pour une exécution de test) et créez une facette à partir de là :

   - Si le champ a une valeur numérique, vous pouvez créer soit une facette, soit une mesure.
   - Si le champ a une valeur de chaîne, seule la création de facette est disponible.

### Création de facettes à partir de la liste des facettes {#creating-facets-from-the-facet-list}

S'il n'est pas possible de trouver une exécution de test possédant le champ souhaité, créez une facette directement depuis le panneau des facettes en cliquant sur {{< ui >}}\+ Add{{< /ui >}}.

{{< img src="continuous_integration/add_facet.png" alt="Ajoutez une facette depuis le panneau latéral des facettes" style="width:30%;">}}

Définissez le nom (à savoir, la clé) du champ sous-jacent de votre facette.

- Utilisez le nom de la clé de tag pour les tags d'infrastructure.
- Utilisez le chemin d'attribut pour les attributs d'exécution de test, avec le préfixe `@`.

La saisie semi-automatique basée sur le contenu des exécutions de test des vues actuelles vous aide à définir le nom de champ approprié. Mais vous pouvez utiliser pratiquement n'importe quelle valeur ici, notamment si Datadog n'a pas encore reçu d'exécutions de test correspondantes.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/monitors/types/ci
[2]: /fr/dashboards/
[3]: /fr/notebooks/
[4]: /fr/tests/explorer
[6]: /fr/tests/explorer/search_syntax/
[7]: https://app.datadoghq.com/ci/test-runs