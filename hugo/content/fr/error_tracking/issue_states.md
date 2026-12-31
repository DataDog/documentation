---
further_reading:
- link: /error_tracking/regression_detection/
  tag: Documentation
  text: Détection des régressions
title: États des problèmes dans Error Tracking
---
## Présentation {#overview}

Tous les problèmes dans Error Tracking ont un statut pour vous aider à trier, hiérarchiser ou ignorer le bruit. Il existe cinq statuts :

- {{< ui >}}FOR REVIEW{{< /ui >}} : Problèmes nouveaux ou régressés qui requièrent une attention particulière.
- {{< ui >}}REVIEWED{{< /ui >}} : Problèmes classés qui doivent être corrigés, maintenant ou plus tard.
- {{< ui >}}RESOLVED{{< /ui >}} : Problèmes qui ont été corrigés et ne se produisent plus.
- {{< ui >}}IGNORED{{< /ui >}} : Problèmes qui ne nécessitent aucune investigation ni action supplémentaire. Vous pouvez également [mettre en veille](#snoozing-an-issue) un problème pour l'ignorer jusqu'à ce qu'une condition soit remplie.
- {{< ui >}}EXCLUDED{{< /ui >}} : Problèmes qui ne nécessitent aucune investigation supplémentaire, cessent de collecter de nouvelles erreurs et ne sont plus comptabilisés dans l'utilisation ou la facturation.

Tous les problèmes commencent avec un statut FOR REVIEW. Error Tracking met automatiquement à jour le statut dans les cas décrits ci-dessous, ou vous pouvez [mettre à jour le statut manuellement](#updating-the-issue-status). Vous pouvez également [consulter l'historique](#issue-history) des changements d'état d'une erreur donnée.

Le diagramme ci-dessous montre comment les états Error Tracking sont mis à jour automatiquement et manuellement :
{{< img src="error_tracking/issue-states-diagram.png" alt="États des problèmes d'Error Tracking" style="width:75%;" >}}

## Examen automatique {#automatic-review}

Error Tracking marque automatiquement les problèmes comme {{< ui >}}REVIEWED{{< /ui >}} si l'une des actions suivantes a été effectuée :

- Le problème a été attribué
- Un élément de travail a été créé à partir du problème

{{< img src="error_tracking/auto-review-actions-2.png" alt="Actions d'examen automatique d'Error Tracking" style="width:75%;" >}}

## Résolution automatique {#automatic-resolution}

Error Tracking marque automatiquement comme {{< ui >}}RESOLVED{{< /ui >}} les problèmes qui semblent inactifs ou résolus en raison d'une absence d'occurrences d'erreurs récentes :

- Si le problème a été signalé pour la dernière fois dans une version datant de plus de 14 jours, et qu'une version plus récente a été publiée mais ne signale pas la même erreur, Error Tracking résout automatiquement le problème. Configurez vos services avec des tags de version (voir les instructions pour [APM][1], [RUM][2] et [Logs][3]) pour vous assurer que la résolution automatique prend en compte les versions de vos services.
- Si les tags `version` ne sont pas configurés, Error Tracking résout automatiquement un problème si aucune nouvelle erreur n'a été signalée pour ce problème au cours des 14 derniers jours.

**Remarque** : La logique de résolution automatique ne prend pas `version` en compte.

## Réouverture automatique via la détection de régression {#automatic-re-opening-through-regression-detection}

Voir [Détection de régression][4].

## Mise à jour du statut du problème {#updating-the-issue-status}

Le statut du problème apparaît partout où le problème peut être consulté, comme dans la liste des problèmes ou sur le panneau de détails d'un problème donné. Pour mettre à jour manuellement le statut d'un problème, cliquez sur le statut et choisissez-en un autre dans le menu déroulant.

{{< img src="error_tracking/updating-issue-status.png" alt="La chronologie de l'activité dans le problème Error Tracking" style="width:100%;" >}}

## Exclure un problème {#excluding-an-issue}

Le statut `EXCLUDED` vous permet d'empêcher le suivi d'erreurs spécifiques, en garantissant qu'elles ne sont ni collectées ni comptabilisées dans la facturation. Cela vous aide à supprimer les erreurs non exploitables ou les problèmes causés par des échecs attendus sans avoir besoin de règles d'exclusion complexes.

Pour exclure un problème, cliquez sur son statut et choisissez {{< ui >}}EXCLUDED{{< /ui >}} dans le menu déroulant. Les problèmes exclus restent accessibles dans l'onglet {{< ui >}}IGNORED{{< /ui >}}. Vous pouvez consulter leur historique à tout moment.

{{< img src="error_tracking/issue-states-excluded.png" alt="Exclu dans le menu déroulant du statut du problème." style="width:100%;" >}}

Pour reprendre la collecte des erreurs pour un problème exclu, sélectionnez n'importe quel statut autre que {{< ui >}}EXCLUDED{{< /ui >}}.

## Mise en veille d'un problème {#snoozing-an-issue}

La mise en veille d'un problème le déplace vers {{< ui >}}IGNORED{{< /ui >}} jusqu'à ce qu'une condition que vous avez définie soit remplie. Lorsque la condition est remplie, Error Tracking déplace le problème vers {{< ui >}}FOR REVIEW{{< /ui >}}. Utilisez la mise en veille lorsque vous avez besoin de plus d'éléments avant de décider s'il faut agir sur un problème : le problème reste hors de votre boîte de réception, mais il revient si son impact augmente.

Par exemple, vous pouvez ignorer un problème jusqu'à ce qu'il affecte 10 utilisateurs distincts.

### Conditions de mise en veille {#snooze-conditions}

Vous pouvez mettre un problème en veille jusqu'à ce que l'une des conditions suivantes soit remplie :

- **Occurrences** : le problème atteint un certain nombre de nouvelles occurrences d'erreur.
- **Affected users** : le problème affecte un certain nombre d'utilisateurs distincts. Cette condition nécessite que les erreurs possèdent l'attribut `@usr.id`.
- **Elapsed time** : une durée s'écoule après la mise en veille du problème.

Les occurrences et les utilisateurs affectés sont comptabilisés à partir du moment où vous mettez le problème en veille. Les erreurs survenues avant la mise en veille ne sont pas prises en compte dans la condition.

Pour combiner plusieurs conditions, ou pour compter les valeurs distinctes de n'importe quel attribut d'erreur (par ex. `@account.id`), utilisez l'outil [`update_datadog_error_tracking_issue`][5] du Datadog MCP Server. Par exemple, vous pouvez ignorer un problème jusqu'à ce qu'il affecte 10 utilisateurs distincts ou qu'une semaine se soit écoulée, selon la première éventualité. Cela vous aide à vider votre backlog tout en continuant à détecter les problèmes qui deviennent importants.

### Mettre un problème en veille {#snooze-an-issue}

1. Cliquez sur le statut d'un problème dans la liste des problèmes ou dans le panneau des détails du problème.
2. Dans le menu déroulant, survolez {{< ui >}}IGNORED{{< /ui >}}.
3. Sélectionnez l'une des options suivantes, puis choisissez une valeur :
   - {{< ui >}}For...{{< /ui >}} pour mettre le problème en veille pendant une durée déterminée.
   - {{< ui >}}Until this occurs again...{{< /ui >}} pour mettre le problème en veille jusqu'à ce qu'il atteigne un certain nombre de nouvelles occurrences.
   - {{< ui >}}Until this affects an additional...{{< /ui >}} pour mettre le problème en veille jusqu'à ce qu'il affecte un certain nombre d'utilisateurs supplémentaires.

{{< img src="error_tracking/issue-snooze.png" alt="Options de mise en veille" style="width:100%;" >}}

Les problèmes mis en veille apparaissent dans l'onglet {{< ui >}}IGNORED{{< /ui >}}.

### Annuler une mise en veille {#cancel-a-snooze}

Pour annuler une mise en veille, modifiez manuellement le statut du problème. La sélection de n'importe quel statut, y compris {{< ui >}}IGNORED{{< /ui >}}, annule la mise en veille active et ses conditions ne s'appliquent plus.

## Historique du problème {#issue-history}
Consultez l'historique de l'activité de vos problèmes avec le {{< ui >}}Activity Timeline{{< /ui >}}. Sur le panneau de détails de tout problème Error Tracking, consultez la chronologie de l'activité en cliquant sur l'onglet {{< ui >}}Activity{{< /ui >}}.

{{< img src="error_tracking/issue-status-history-3.png" alt="La chronologie de l'activité dans le problème Error Tracking" style="width:80%;" >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tracing/services/deployment_tracking
[2]: /fr/real_user_monitoring/guide/setup-rum-deployment-tracking/?tab=npm
[3]: /fr/getting_started/tagging/unified_service_tagging/
[4]: /fr/error_tracking/regression_detection/
[5]: /fr/mcp_server/tools/#update_datadog_error_tracking_issue