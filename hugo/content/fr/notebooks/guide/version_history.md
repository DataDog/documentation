---
description: Affichez, restaurez et clonez les versions précédentes de notebooks et
  de widgets individuels, avec une conservation de 30 à 90 jours.
disable_toc: false
further_reading:
- link: /notebooks/
  tag: Documentation
  text: Vue d'ensemble de Notebooks
- link: /account_management/audit_trail/
  tag: Documentation
  text: Vue d'ensemble d'Audit Trail
- link: https://www.datadoghq.com/blog/dashboards-notebooks-version-history/
  tag: blog
  text: Suivez les modifications apportées aux dashboards et aux notebooks Datadog
    avec l'historique des versions
title: Historique des versions de Notebooks
---
## Présentation {#overview}
L'historique des versions suit automatiquement les modifications apportées à vos notebooks et enregistre les versions précédentes afin que vous puissiez voir ce qui a changé et qui a effectué chaque modification. Prévisualisez, restaurez ou clonez une version précédente de notebook, ou utilisez [l'historique des versions du widget](#widget-version-history) pour travailler avec un widget individuel.

## Prérequis {#prerequisites}
Les notebooks conservent l'historique des versions pendant 30 jours par défaut. Pour afficher les versions précédentes, le notebook doit avoir subi des modifications au cours de la période de conservation.

Lorsque [Audit Trail][1] est activé, l'historique des versions est étendu à 90 jours, y compris pour les modifications effectuées avant son activation.

## Afficher les versions {#view-versions}
Depuis un notebook, cliquez sur le bouton {{< ui >}}Version History{{< /ui >}} (<i class="icon-clock-historical-wui"></i>) sur le côté droit du notebook. Vous pouvez également ouvrir le menu à trois points en haut à droite et sélectionner {{< ui >}}Version History{{< /ui >}}.

{{< img src="/notebooks/guide/version_history/open_version_history.png" alt="Menu du notebook avec l'option Version History sélectionnée." style="width:100%;" >}}

Dans le panneau latéral Version History, vous pouvez voir pour chaque version :
- Quel utilisateur Datadog a effectué la modification
- La date et l'heure de la modification
- Un résumé de la modification et une description détaillée de la modification de la version par rapport à son prédécesseur

## Prévisualiser une version {#preview-a-version}
Sélectionnez une version dans le panneau latéral Version History pour prévisualiser le notebook à ce moment-là. La prévisualisation met en surbrillance les widgets et les cellules modifiés.

**Remarque** : la prévisualisation d'une version n'enregistre pas les modifications et n'affecte pas les autres utilisateurs. Les modifications ne prennent effet qu'après la restauration d'une version.

## Restaurer une version {#restore-a-version}
Pour restaurer une version précédente, vous devez disposer d'un accès en modification au notebook.

1. Ouvrez l'historique des versions et sélectionnez la version à restaurer.
1. Ouvrez le menu à trois points de cette version et sélectionnez {{< ui >}}Restore this version{{< /ui >}}.
1. Confirmez la restauration dans la boîte de dialogue.

Vous pouvez également sélectionner une version et cliquer sur {{< ui >}}Restore this version{{< /ui >}} en haut du notebook.

{{< img src="/notebooks/guide/version_history/notebook_version_history.png" alt="Historique des versions du notebook affichant une version sélectionnée ainsi que les actions Restore this version et Clone notebook." style="width:100%;" >}}

La restauration d'un notebook remplace son contenu pour tous les utilisateurs. Pour restaurer un widget, utilisez [l'historique des versions du widget](#widget-version-history).

Une restauration ajoute une entrée à l'historique des versions et conserve les versions précédentes pendant la période de conservation.

## Cloner une version {#clone-a-version}
Pour créer un notebook distinct à partir d'une version précédente, ouvrez le menu à trois points de cette version et sélectionnez {{< ui >}}Clone notebook{{< /ui >}}. Le clonage ne modifie pas le notebook d'origine.

## Historique des versions du widget {#widget-version-history}

Affichez les modifications apportées à un widget individuel sans parcourir l'historique complet du notebook :

1. Survolez un widget et ouvrez son menu à trois points.
1. Sélectionnez {{< ui >}}Widget history{{< /ui >}}.
1. Examinez les versions enregistrées, y compris qui a effectué chaque modification et quand. Cliquez sur {{< ui >}}Load older history{{< /ui >}} pour afficher des versions supplémentaires lorsqu'elles sont disponibles. Cliquez sur {{< ui >}}Full notebook version history{{< /ui >}} pour ouvrir l'historique du notebook.

{{< img src="/notebooks/guide/version_history/widget_history_menu.png" alt="Menu du widget avec l'option Widget history sélectionnée." style="width:100%;" >}}

Pour travailler avec une version de widget enregistrée, ouvrez le menu à trois points pour cette version :

- {{< ui >}}Restore version{{< /ui >}} remplace le widget par la version sélectionnée. Le reste du contenu du notebook demeure inchangé.
- {{< ui >}}Clone widget{{< /ui >}} insère une copie de la version sélectionnée sous le widget.

{{< img src="/notebooks/guide/version_history/widget_version_history.png" alt="Historique des versions du widget affichant les actions Restore version et Clone widget." style="width:100%;" >}}

Vous devez disposer d'un accès en modification pour restaurer ou cloner un widget. Vous ne pouvez pas restaurer ou cloner un widget lors de la prévisualisation d'une version de notebook. L'historique des widgets n'est pas disponible pour le texte enrichi.

L'historique des versions du widget inclut uniquement les modifications effectuées à partir du 2026-10-14. Il est soumis à la [période de conservation](#version-history-retention) du notebook.

## Conservation de l'historique des versions {#version-history-retention}

|                          | Période de conservation    |
| -----------------------  | ------- |
| Audit Trail **Désactivé** | 30 jours |
| Audit Trail **Activé**  | 90 jours |


[1]: /fr/account_management/audit_trail/

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}