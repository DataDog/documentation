---
description: Affichez les versions d'un pipeline et comparez les modifications entre
  les versions.
disable_toc: false
further_reading:
- link: observability_pipelines/configuration/update_existing_pipelines/
  tag: Documentation
  text: Mettez à jour un pipeline existant.
- link: observability_pipelines/configuration/export_and_import_pipeline_configurations/
  tag: Documentation
  text: Exporter ou importer des configurations de pipeline au format JSON ou Terraform
- link: observability_pipelines/configuration/set_up_pipelines/
  tag: Documentation
  text: Configurez un pipeline
title: Historique des versions du pipeline
---
## Présentation {#overview}

Chaque fois que vous déployez des modifications sur un pipeline, Observability Pipelines enregistre une nouvelle version de ce pipeline. Utilisez l'onglet **Version History** pour voir qui a modifié un pipeline et quand, et pour examiner ce qui a changé entre les versions.

## Afficher l'historique des versions d'un pipeline {#view-the-version-history-of-a-pipeline}

1. Accédez à [Observability Pipelines][1].
1. Sélectionnez le pipeline.
1. Cliquez sur l'onglet **Version History**.

Le côté gauche de la page répertorie les versions du pipeline, avec la version la plus récente en haut. Observability Pipelines conserve un maximum de 50 versions pour chaque pipeline. Chaque version affiche son numéro de version, la date à laquelle elle a été créée, ainsi que l'utilisateur ou le compte de service qui l'a créée.

Sélectionnez une version pour voir son graphe de pipeline. L'en-tête du graphe affiche le numéro de version, l'utilisateur ou le compte de service qui l'a créée, ainsi que la date et l'heure de sa création.

{{< img src="observability_pipelines/version_history/version_history_tab.png" alt="L'onglet Version History affichant une liste de trois versions et le graphe de pipeline pour la version 2, avec les composants ajoutés et supprimés mis en évidence" style="width:100%;" >}}

## Examiner les modifications dans une version {#review-changes-in-a-version}

Le graphe de pipeline d'une version affiche les modifications apportées depuis la version précédente. Par exemple, la version 2 affiche les modifications apportées depuis la version 1. Les composants du graphe sont étiquetés en fonction de la modification :

| Étiquette | Description |
|-------|-------------|
| **Added** | Le composant est nouveau dans cette version. |
| **Removed** | Le composant était présent dans la version précédente mais ne l'est pas dans cette version. |
| **Modified** | Le composant est présent dans les deux versions, mais sa configuration a changé. |
| **Moved**    | Le composant est présent dans les deux versions mais à des positions différentes dans la configuration. |

### Voir un résumé des changements {#see-a-summary-of-changes}

Le résumé **Since Version N** en haut du graphe montre combien de composants ont été ajoutés et supprimés. Pour voir la liste complète des modifications :

1. Cliquez sur le résumé (par exemple, **5 added 4 removed**).
1. Utilisez le menu déroulant **Show** pour filtrer la liste par type de modification.
1. Cliquez sur un élément pour voir le composant associé.

Chaque modification dans la liste indique le nom du composant, le type de composant (source, groupe de processeurs, processeur ou destination) et s'il a été ajouté, supprimé ou modifié.

{{< img src="observability_pipelines/version_history/changes_dropdown.png" alt="La liste déroulante du résumé des modifications indiquant les sources, les groupes de processeurs et les destinations ajoutés et supprimés." style="width:60%;" >}}

### Comparer la configuration d'un composant {#compare-the-configuration-of-a-component}

Pour comparer la configuration d'un seul composant entre les versions :

1. Cliquez sur l'icône **</>** sur le composant.
1. Cliquez sur **Diff** pour voir la configuration de la version précédente à côté de la configuration de la version sélectionnée. La comparaison met en évidence les lignes supprimées en rouge et les lignes ajoutées en vert. Cliquez sur **JSON** pour voir la configuration du composant sans la comparaison.

Pour un composant ajouté, le diff affiche la configuration complète sous forme de nouvelles lignes.

{{< img src="observability_pipelines/version_history/source_diff.png" alt="Le diff pour une source HTTP/S Server ajoutée, avec la configuration affichée sous forme de lignes ajoutées." style="width:80%;" >}}

Pour un composant supprimé, le diff affiche la configuration complète sous forme de lignes supprimées.

{{< img src="observability_pipelines/version_history/removed_component_diff.png" alt="Le diff pour un groupe de processeurs Spike Protection supprimé, avec la configuration affichée sous forme de lignes supprimées." style="width:80%;" >}}

Pour un composant modifié, le diff met en évidence les lignes qui ont changé.

{{< img src="observability_pipelines/version_history/modified_component_diff.png" alt="Le diff pour un processeur Spike Protection modifié, avec le nom d'affichage modifié mis en évidence." style="width:80%;" >}}

### Comparer la configuration complète du pipeline {#compare-the-full-pipeline-configuration}

Pour comparer l'intégralité de la configuration d'une version avec la version précédente, cliquez sur **View Diff**. Une vue côte à côte de la configuration JSON du pipeline s'ouvre, avec la version précédente à gauche et la version sélectionnée à droite. Les lignes modifiées sont mises en évidence.

{{< img src="observability_pipelines/version_history/view_diff.png" alt="La fenêtre View Diff montrant la configuration JSON de la version 2 comparée à la version 1." style="width:100%;" >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/observability-pipelines