---
aliases:
- /fr/continuous_integration/guides/ingestion_control/
description: Découvrez comment définir une ou plusieurs conditions permettant d'exclure
  des événements spécifiques du traitement par CI Visibility.
further_reading:
- link: https://www.datadoghq.com/blog/streamline-ci-testing-with-datadog-intelligent-test-runner/
  tag: Blog
  text: Optimisez vos tests CI avec Datadog Test Impact Analysis
- link: /continuous_integration/pipelines
  tag: Documentation
  text: En savoir plus sur Pipeline Visibility
title: Configurer Ingestion Control pour CI Visibility
---
## Présentation {#overview}

Les filtres d'exclusion offrent un contrôle précis sur votre budget CI Visibility en vous permettant de définir une ou plusieurs conditions pour exclure des événements spécifiques du traitement par Datadog.

### Compatibilité {#compatibility}
Des filtres sont disponibles pour Pipeline Visibility.

## Ajout d'un filtre d'exclusion {#adding-an-exclusion-filter}
Les filtres d'exclusion ne sont pas requis pour configurer Pipeline Visibility. Par défaut, toutes les données sont ingérées et traitées.

Pour créer des filtres pour votre organisation, votre compte utilisateur doit disposer de la `ci_ingestion_control_write` [permission][1].

1. Dans Datadog, ouvrez [{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Ingestion{{< /ui >}}][6].
2. Sélectionnez {{< ui >}}Add an Exclusion Filter{{< /ui >}}.

{{< img src="ci/add-ci-exclusion-filter.png" alt="Bouton Add an Exclusion Filter" style="width:90%;">}}

3. Nommez le filtre et définissez une requête. Une fois la requête définie, l'aperçu au-dessus des champs de saisie affiche les données ingérées qui correspondent à votre requête. Une fois votre filtre créé et activé, les événements tels que ceux présentés dans l'aperçu sont exclus de l'ingestion.

{{< img src="ci/exclusion-filter-pipeline.png" alt="Création d'un filtre d'exclusion pour un pipeline spécifique" style="width:100%;">}}

Une fois que vous avez ajouté un filtre, chaque ligne de cette page affiche :
- {{< ui >}}Filter name{{< /ui >}} - le nom du filtre
- {{< ui >}}Exclusion query{{< /ui >}} - la requête qui a été définie pour ce filtre
- Bouton permettant [d'activer ou de désactiver le filtre](#enabling-and-disabling-filters) - les filtres nouvellement créés sont activés par défaut

Tous les spans correspondant à un ou plusieurs filtres ne sont ni ingérés ni traités par Datadog.

## Définition de requêtes pour un filtre d'exclusion {#defining-queries-for-an-exclusion-filter}
Les filtres sont définis de manière flexible à l'aide d'une interface d'édition de requêtes. Appuyez-vous sur [tags][3] et les attributs pour créer vos filtres.

### Exemples de filtres d'exclusion {#example-exclusion-filters}
Vous trouverez ci-dessous des exemples montrant comment les filtres d'exclusion peuvent vous aider à optimiser votre utilisation de CI Visibility et la facturation correspondante.

#### Filtrer par adresse e-mail de l'auteur git {#filter-by-git-author-email-address}
Vous pouvez exclure un ou plusieurs contributeurs spécifiques de la surveillance en définissant un filtre avec l'adresse e-mail de l'auteur git (`@git.commit.author.email`). La capture d'écran ci-dessous montre un filtre qui empêche l'ingestion de tous les spans associés aux commits de l'auteur ayant cette adresse e-mail git.

{{< img src="ci/exclusion-filter-email.png" alt="Filtre d'exclusion Ingestion Control pour l'adresse e-mail" style="width:100%;">}}

#### Filtrer par domaine d'adresse e-mail de l'auteur git {#filter-by-git-author-email-domain}
Vous pouvez également exclure de nombreux contributeurs à la fois par domaine d'adresse e-mail (par exemple, vous pouvez souhaiter exclure des contributeurs externes effectuant des commits sur des dépôts surveillés). La capture d'écran ci-dessous montre un filtre dans lequel tous les spans associés aux commits provenant de domaines d'adresses e-mail qui ne correspondent pas à celui de la requête ne sont pas ingérés.

{{< img src="ci/exclusion-filter-domain.png" alt="Filtre d'exclusion Ingestion Control pour le domaine d'adresse e-mail" style="width:100%;">}}

#### Filtrer par dépôt {#filter-by-repository}
Vous pouvez exclure des dépôts spécifiques de la surveillance (par exemple, un dépôt de test interne) en définissant un filtre avec le nom du dépôt (`@git.repository.name`) ou son ID (`@git.repository.id`). La capture d'écran ci-dessous montre un filtre dans lequel tous les spans associés aux commits vers ce dépôt ne sont pas ingérés.

{{< img src="ci/exclusion-filter-repo.png" alt="Filtre d'exclusion Ingestion Control pour le dépôt" style="width:100%;">}}

## Mise à jour des filtres d'exclusion {#updating-exclusion-filters}
Les filtres d'exclusion peuvent être activés/désactivés, mis à jour et supprimés par les utilisateurs disposant des `ci_ingestion_control_write` [autorisations][4]. Ils sont appliqués au niveau de l'organisation. Vous pouvez consulter des informations détaillées sur les personnes ayant modifié les filtres d'exclusion en utilisant [Audit Trail][5] de Datadog.

### Activation et désactivation des filtres {#enabling-and-disabling-filters}
Un bouton bascule situé sur le côté droit de chaque filtre vous permet d'activer et de désactiver le filtre à tout moment. Les filtres nouvellement créés sont activés par défaut.

**Remarque** : dans la plupart des cas, les filtres sont appliqués aux données ingérées en <1 seconde (p95) après leur activation. Cependant, il est possible qu'un filtre activé prenne jusqu'à quelques minutes pour prendre effet.

### Mise à jour des filtres {#updating-filters}
Vous pouvez renommer un filtre ou modifier la requête d'un filtre d'exclusion à tout moment sur la page [{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Ingestion{{< /ui >}}][6].

{{< img src="ci/exclusion-filter-edit.png" alt="Bouton de modification d'un filtre d'exclusion Ingestion Control" style="width:90%;">}}

### Suppression des filtres {#deleting-filters}
Vous pouvez supprimer un filtre en cliquant sur l'icône de suppression.

{{< img src="ci/exclusion-filter-delete.png" alt="Bouton de suppression d'un filtre d'exclusion Ingestion Control" style="width:90%;">}}

## Pour aller plus loin {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/account_management/rbac/permissions/#ci-visibility
[3]: /fr/getting_started/tagging/
[4]: /fr/account_management/rbac/permissions/#ci-visibility
[5]: /fr/account_management/audit_trail/events/#ci-visibility-events
[6]: https://app.datadoghq.com/ci/settings/ci-cd/ingestion