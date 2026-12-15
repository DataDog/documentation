---
description: Suivez chaque modification apportée à un évaluateur personnalisé sous
  forme de version numérotée, comparez les versions, restaurez une version antérieure
  et filtrez les résultats d'évaluation par version.
further_reading:
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
  tag: Documentation
  text: Évaluateurs LLM-as-a-Judge personnalisés
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/prompt_templating
  tag: Documentation
  text: Templating de prompt
title: Versions de l'évaluateur
---
Datadog conserve une version numérotée de chaque modification que vous enregistrez pour un évaluateur personnalisé. Chaque résultat d'évaluation enregistre la version qui l'a produit, ce qui vous permet de :

- Voir ce qui a changé entre deux versions d'un évaluateur
- Comparer les performances de deux versions sur vos données
- Restaurer une version antérieure si une modification a dégradé les résultats
- Filtrer les résultats d'évaluation sur une seule version

Les versions s'appliquent aux évaluateurs personnalisés. Les [évaluateurs gérés][1] ne disposent pas de versions.

## Création des versions {#how-versions-are-created}

L'enregistrement d'un évaluateur crée une version. Une seule version, la version publiée, s'exécute sur vos données à la fois.

- {{< ui >}}Save and Publish{{< /ui >}} : Enregistre vos modifications en tant que nouvelle version et la publie. La nouvelle version commence à s'exécuter et la version précédemment publiée s'arrête.
- {{< ui >}}Save as Draft{{< /ui >}} : Enregistre vos modifications en tant que nouvelle version sans la publier. La version publiée continue de s'exécuter et le brouillon ne produit aucun résultat. Un évaluateur possède au plus un brouillon. Un nouvel enregistrement met à jour le brouillon au lieu de créer une autre version.
- {{< ui >}}Publish{{< /ui >}} : Lorsque vous consultez un brouillon, le bouton {{< ui >}}Save and Publish{{< /ui >}} indique {{< ui >}}Publish{{< /ui >}}. En le sélectionnant, vous faites du brouillon la version publiée.
- {{< ui >}}Enable{{< /ui >}} et {{< ui >}}Disable{{< /ui >}} : Dans le menu des options de l'évaluateur, {{< ui >}}Enable{{< /ui >}} et {{< ui >}}Disable{{< /ui >}} démarrent ou arrêtent l'évaluateur sans créer de version.

L'éditeur indique si la version que vous consultez est {{< ui >}}Published{{< /ui >}} ou {{< ui >}}Draft{{< /ui >}}.

## Afficher l'historique des versions {#view-version-history}

1. Dans Datadog, accédez à la [page des évaluateurs][2] d'Agent Observability et ouvrez un évaluateur personnalisé.
1. Dans le menu des options de l'évaluateur, sélectionnez {{< ui >}}Version History{{< /ui >}}.

Le panneau répertorie toutes les versions de l'évaluateur, de la plus récente à la plus ancienne, avec la date à laquelle elles ont été enregistrées et les modifications apportées. Sélectionnez une version pour afficher sa configuration.

Pour charger une version dans l'éditeur, sélectionnez {{< ui >}}Open in Editor{{< /ui >}}. Les anciennes versions s'ouvrent en lecture seule. Pour modifier une ancienne version, restaurez-la d'abord.

## Comparer deux versions {#compare-two-versions}

1. Dans {{< ui >}}Version History{{< /ui >}}, sélectionnez {{< ui >}}Compare{{< /ui >}}.
1. Sélectionnez les deux versions que vous souhaitez comparer.

La comparaison affiche les différences entre les deux configurations, telles que les modifications apportées à l'invite, au modèle ou au périmètre de l'évaluation. Elle montre également les performances de chaque version, notamment le volume d'évaluation, le taux de réussite, le coût et l'utilisation des jetons. Pour intervertir les versions affichées de chaque côté, sélectionnez {{< ui >}}Swap versions{{< /ui >}}.

## Restaurer une version {#restore-a-version}

1. Dans {{< ui >}}Version History{{< /ui >}}, recherchez la version vers laquelle vous souhaitez revenir.
1. Sélectionnez {{< ui >}}Restore this version{{< /ui >}}.

Datadog publie la configuration restaurée en tant que nouvelle version. Les versions antérieures ne sont jamais modifiées, l'historique affiche donc toujours chaque version que vous avez enregistrée.

Si l'évaluateur possède un brouillon, Datadog vous demande de confirmer. La restauration d'une version remplace le brouillon.

## Filtrer les résultats par version {#filter-results-by-version}

Sur les onglets {{< ui >}}Results{{< /ui >}} et {{< ui >}}Health{{< /ui >}} de l'évaluateur, utilisez le sélecteur {{< ui >}}Version{{< /ui >}} pour afficher les résultats d'une version. Par défaut, les onglets affichent {{< ui >}}All versions{{< /ui >}}. La version publiée est étiquetée {{< ui >}}(published){{< /ui >}}.

Le sélecteur apparaît lorsqu'un évaluateur possède au moins deux versions publiées. Les brouillons ne sont pas répertoriés, car ils ne produisent aucun résultat. Les graphiques marquent le point où apparaît le premier résultat de chaque version, afin que vous puissiez voir quand un changement a pris effet.

Pour interroger ou visualiser les résultats d'une version ailleurs dans Agent Observability, utilisez la syntaxe `@evaluation.<evaluation_name>.eval_version`.

Par exemple :

```
@evaluation.helpfulness-check.eval_version:3
```

Les résultats produits avant qu'un évaluateur n'ait de versions n'incluent pas de version.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/llm_observability/investigate/evaluations/managed_evaluations
[2]: https://app.datadoghq.com/llm/evaluations