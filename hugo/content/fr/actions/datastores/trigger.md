---
aliases:
- /fr/actions/datastore/trigger
description: Réduisez les efforts manuels en déclenchant automatiquement des workflows
  lorsque des enregistrements de datastore sont créés, mis à jour ou changent de statut.
disable_toc: false
further_reading:
- link: https://www.datadoghq.com/blog/datadog-datastore/
  tag: Blog
  text: Améliorez vos workflows automatisés et vos applications avec Datastore
- link: https://www.datadoghq.com/blog/datadog-automation-rules/
  tag: Blog
  text: Répondez aux changements dans vos données avec les règles d'automatisation
    Datadog
title: Règles d'automatisation
---
Cette page explique comment utiliser et auditer les règles d'automatisation pour les datastores. Avec les règles d'automatisation, vous pouvez ajouter à vos datastores des workflows qui se déclenchent automatiquement lorsque des enregistrements sont créés, mis à jour ou supprimés.

## Utiliser les règles d'automatisation {#use-automation-rules}

### Créer une nouvelle règle d'automatisation {#create-a-new-automation-rule}

Pour créer une nouvelle règle d'automatisation : 
1. Accédez à la [page Datastores][1].
1. Sélectionnez un datastore. 
1. Cliquez sur {{< ui >}}Automation Rules{{< /ui >}}, puis sur {{< ui >}}\+ New Automation Rule{{< /ui >}}. 
1. Configurez votre nouvelle règle d'automatisation : 
    1. Choisissez si la règle sera déclenchée lors de l'ajout de nouvelles entrées, de la modification d'une valeur ou de la suppression d'une entrée.
    1. Choisissez le workflow qui sera déclenché lorsque l'événement se produit. 
    1. Nommez votre règle. 
1. Cliquez sur {{< ui >}}Save{{< /ui >}}.

### Modifier une règle d'automatisation {#edit-an-automation-rule}

Pour modifier une règle d'automatisation : 
1. Accédez à la [page Datastores][1].
1. Sélectionnez un datastore. 
1. Cliquez sur {{< ui >}}Automation Rules{{< /ui >}}, puis sur {{< ui >}}\+ New Automation Rule{{< /ui >}}. 
1. Cliquez sur {{< ui >}}Edit{{< /ui >}} {{< img src="icons/pencil.png" inline="true" style="width:14px;">}} .
1. Effectuez vos modifications. 
1. Cliquez sur {{< ui >}}Save Changes{{< /ui >}}.

### Supprimer une règle d'automatisation {#delete-an-automation-rule}

Pour supprimer une règle d'automatisation : 
1. Accédez à la [page Datastores][1].
1. Sélectionnez un datastore. 
1. Cliquez sur {{< ui >}}Automation Rules{{< /ui >}}, puis sur {{< ui >}}\+ New Automation Rule{{< /ui >}}. 
1. Cliquez sur {{< ui >}}Delete{{< /ui >}} {{< img src="icons/delete.png" inline="true" style="width:14px;">}} . 
1. Lorsque vous y êtes invité, confirmez la suppression.

## Auditer les règles d'automatisation {#audit-automation-rules}

### À propos des logs d'audit {#about-audit-logs}

Les modifications que vous apportez à un datastore sont évaluées pour déterminer si elles correspondent à l'une de vos règles d'automatisation configurées. Chaque fois qu'une règle est évaluée, un log de cet événement est créé. Vous pouvez consulter ces logs pour faciliter le dépannage. 

Dans la capture d'écran ci-dessous, des logs d'audit ont été créés pour les règles d'automatisation exécutées lors de l'ajout de nouvelles entrées, de la modification d'entrées et de la suppression d'entrées. Chaque exécution génère trois logs : un pour la correspondance avec la règle, un pour le début de l'exécution du workflow et un pour le résultat de cette exécution.

{{< img src="/actions/datastore/datastore-automation-audit-2.png" alt="Un exemple des logs d'audit d'un datastore" style="width:100%;" >}}

### Afficher les logs d'audit {#view-audit-logs}

Pour auditer une règle d'automatisation : 
1. Accédez à la [page Datastores][1].
1. Sélectionnez un datastore. 
1. Cliquez sur {{< ui >}}Automation Rules{{< /ui >}}.
1. Cliquez sur {{< ui >}}Audit Logs{{< /ui >}}.
1. Cliquez sur le menu déroulant à gauche pour filtrer par règle d'automatisation. 
1. Cliquez sur le menu déroulant à droite pour filtrer les résultats selon une plage de dates spécifique. 
1. Pour trier la liste, cliquez sur {{< ui >}}DATE{{< /ui >}} ou {{< ui >}}RULES{{< /ui >}}. 
1. Pour afficher plus d'informations, cliquez sur un log. Les logs des clés d'élément affichent l'entrée qui a déclenché la règle d'automatisation. Les logs des exécutions de workflow affichent un lien vers la configuration de votre workflow.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://app.datadoghq.com/actions/datastores