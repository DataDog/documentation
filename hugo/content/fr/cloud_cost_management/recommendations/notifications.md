---
description: Configurez des règles de notification qui envoient un résumé récurrent
  sur Slack ou Microsoft Teams de Cloud Cost Recommendations correspondant à un périmètre
  que vous définissez.
further_reading:
- link: /cloud_cost_management/
  tag: Documentation
  text: Cloud Cost Management
- link: /cloud_cost_management/recommendations/
  tag: Documentation
  text: Cloud Cost Recommendations
- link: /cloud_cost_management/recommendations/cost_optimization_automation/
  tag: Documentation
  text: Automatisations d'optimisation des coûts
title: Notifications
---
## Présentation {#overview}

Une règle de notification envoie un résumé récurrent sur Slack ou Microsoft Teams des [recommandations Cloud Cost][1] correspondant à un périmètre que vous définissez, sans effectuer d'action sur vos ressources. Utilisez une règle de notification lorsque vous souhaitez avoir une visibilité sur les nouvelles opportunités d'économies sans configurer Datadog pour effectuer des modifications automatiquement.

Les règles de notification sont différentes des [Cost Optimization Automations][2], qui agissent directement sur les recommandations selon un planning récurrent.

## Prérequis {#prerequisites}

- L'autorisation **Cloud Cost Management - Cloud Cost Management Write** pour créer ou modifier une règle de notification.
- Un espace de travail Slack ou un tenant Microsoft Teams avec l'application Datadog installée. Consultez l'[intégration Slack][3] ou l'[intégration Microsoft Teams][5]. Pour un canal Slack privé, ajoutez l'application Datadog Slack à ce canal avant de le sélectionner comme destination.

## Configurer une règle de notification {#set-up-a-notification-rule}

Pour configurer une règle de notification :

1. Accédez à [{{< ui >}}Cloud Cost{{< /ui >}} > {{< ui >}}Optimize{{< /ui >}} > {{< ui >}}Automations{{< /ui >}}][4].
1. Sélectionnez l'onglet {{< ui >}}Notification{{< /ui >}}.
1. Cliquez sur {{< ui >}}Set New Notification{{< /ui >}}.
1. Saisissez un nom pour la règle de notification.
1. Dans la section {{< ui >}}Define scope{{< /ui >}}, utilisez les filtres {{< ui >}}Team{{< /ui >}}, {{< ui >}}Recommendation Type{{< /ui >}} et {{< ui >}}Env{{< /ui >}} pour restreindre la notification aux ressources correspondantes. Cliquez sur {{< ui >}}\+ Filter{{< /ui >}} pour ajouter d'autres filtres. Laissez les filtres vides pour inclure toutes les ressources.
1. (Facultatif) Dans {{< ui >}}Monthly savings range{{< /ui >}}, définissez un minimum, un maximum ou les deux. Seules les recommandations dont les économies mensuelles estimées se situent dans cette plage sont incluses. Chaque notification liste les cinq recommandations présentant les économies les plus élevées dans le périmètre sélectionné.
1. Dans la section {{< ui >}}Set schedule{{< /ui >}}, sélectionnez la fréquence de notification, le jour d'exécution, l'heure d'exécution et le fuseau horaire.
1. Dans la section {{< ui >}}Set destination{{< /ui >}}, sélectionnez {{< ui >}}Slack{{< /ui >}} ou {{< ui >}}Microsoft Teams{{< /ui >}}, puis sélectionnez un espace de travail et un canal (Slack) ou un tenant, une équipe et un canal (Microsoft Teams). Pour Slack, vous pouvez éventuellement ajouter {{< ui >}}@-mention targets{{< /ui >}} pour mentionner des utilisateurs spécifiques dans le message de notification.
1. (Facultatif) Dans la section {{< ui >}}Customize message{{< /ui >}}, choisissez les détails à inclure :
   - Détails de la notification : {{< ui >}}Notification name{{< /ui >}}, {{< ui >}}Total est. savings{{< /ui >}} et {{< ui >}}Custom text{{< /ui >}}. Le texte personnalisé prend en charge jusqu'à 500 caractères et les champs dynamiques `{{total_savings}}`, `{{rec_count}}`, and `{{digest_date}}`.
   - Détails de la recommandation : {{< ui >}}Why{{< /ui >}}, {{< ui >}}Risk{{< /ui >}} et {{< ui >}}Effort{{< /ui >}}. Le type de recommandation et les économies estimées sont toujours inclus.
   - Tags : Dans {{< ui >}}Include tags{{< /ui >}}, sélectionnez ou saisissez jusqu'à 10 clés de tag, telles que `env` ou `service`. Chaque recommandation affiche uniquement les tags avec des clés correspondantes. Laissez le champ vide pour inclure tous les tags.
1. (Facultatif) Examinez la notification dans le panneau {{< ui >}}Preview{{< /ui >}}. Consultez [Prévisualiser une notification](#preview-a-notification).
1. (Facultatif) Cliquez sur {{< ui >}}Test Notification{{< /ui >}} pour envoyer un message ponctuel à la destination sélectionnée.
1. (Facultatif) Désactivez le commutateur {{< ui >}}Enabled{{< /ui >}} pour créer la règle sans l'activer.
1. Cliquez sur {{< ui >}}Save{{< /ui >}}.

## Prévisualiser une notification {#preview-a-notification}

Pendant que vous configurez une règle, le panneau {{< ui >}}Preview{{< /ui >}} se met à jour au fur et à mesure de vos modifications :

- {{< ui >}}Recommendations{{< /ui >}} : les recommandations qui correspondent au périmètre et à la plage d'économies mensuelles de la règle.
- {{< ui >}}Notification message{{< /ui >}} : le message Slack ou Microsoft Teams envoyé par la règle, y compris la personnalisation de votre message. La prévisualisation n'enregistre pas la règle et n'envoie pas de message.

Pour voir le message dans votre canal avant d'enregistrer la règle, cliquez sur {{< ui >}}Test Notification{{< /ui >}}.

## Gérer les règles de notification {#manage-notification-rules}

L'onglet {{< ui >}}Notification{{< /ui >}} répertorie toutes les règles de notification de votre organisation. Depuis cette page, vous pouvez :

- Activer ou désactiver une règle sans la supprimer
- Modifier le nom, le périmètre, la plage d'économies, le planning, la destination ou la personnalisation du message d'une règle
- Supprimer une règle

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/cloud_cost_management/recommendations/
[2]: /fr/cloud_cost_management/recommendations/cost_optimization_automation/
[3]: /fr/integrations/slack/
[4]: https://app.datadoghq.com/cost/optimize/automations
[5]: /fr/integrations/microsoft_teams/