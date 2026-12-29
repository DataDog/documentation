---
description: Automatisez le routage des alertes de monitor à l'aide de règles de notification
  prédéfinies basées sur des tags et des conditions pour rationaliser les notifications
  de votre équipe.
further_reading:
- link: /monitors/notify/
  tag: Documentation
  text: Configurer les notifications des monitors
- link: /monitors/settings/
  tag: Documentation
  text: Paramètres des monitors
- link: https://www.datadoghq.com/blog/monitor-notification-rules/
  tag: Blog
  text: Dirigez vos alertes de monitor avec les règles de notification des monitors
    Datadog
title: Règles de notification
---
## Présentation {#overview}

Les règles de notification de monitor sont des ensembles de conditions prédéfinis qui automatisent le processus permettant d'alerter votre équipe en fonction de tags et d'une logique de règle. Au lieu de configurer individuellement les destinataires pour chaque monitor, les règles de notification vous permettent de les définir une seule fois et de router automatiquement toutes les notifications de monitor dont l'ensemble de tags de notification correspond au périmètre de la règle.

<div class="alert alert-info">La limite par défaut est de 1 000 règles par organisation.</a>.</div>

## Configuration {#setup}

<div class="alert alert-danger">Vous devez disposer de l'autorisation <a href="/account_management/rbac/permissions/#monitors"><code>monitor_config_policy_write</code> ou <code>monitor_notification_rules_write</code> autorisation</a> pour créer une règle. Le format <code>monitor_notification_rules_write</code> L'autorisation est en préversion.</div>

Pour créer une règle de notification de monitor dans Datadog, procédez comme suit :

1. Accédez à [{{< ui >}}Notification Rules{{< /ui >}}][1].
2. Cliquez sur {{< ui >}}New Rule{{< /ui >}}.
3. [Configurez le périmètre](#configure-the-scope) : définissez les tags requis pour qu'une notification de monitor soit routée vers cette règle.
4. [Configurez le routage et les destinataires](#configure-the-routing-and-recipients) : choisissez comment router les notifications, spécifiez les destinataires et configurez le regroupement des notifications.
5. Ajoutez un nom de règle clair et identifiable.

### Configurer le périmètre {#configure-the-scope}

Ajoutez les tags requis pour qu'une notification de monitor soit routée vers cette règle. La correspondance évalue l'ensemble de tags de notification. Pour en savoir plus, consultez [Comment fonctionne la correspondance](#how-matching-works).

<div class="alert alert-info">Les monitors créés ou mis à jour après l'enregistrement de la règle de notification sont routés vers les destinataires définis s'ils correspondent au périmètre de la règle.</div>

{{% collapse-content title="Syntaxe du périmètre de la règle" level="h4" expanded=false %}}

La requête de périmètre de règle de notification prend en charge la logique booléenne et suit la [syntaxe de recherche basée sur les événements][3] prise en charge par de nombreux autres produits de la plateforme.

| Élément de syntaxe | Description |
| -------------- | ----------- |
| **Opérateurs booléens** | Pris en charge : `AND`, `OR`, `NOT`<br>Opérateur implicite : `AND` |
| **Wildcards** | Seul `key:*` est pris en charge (par exemple, `env:*`). Les wildcards partiels comme `env:prod-*` ne sont pas pris en charge. `key:*` correspond si la clé existe n'importe où dans l'ensemble de tags de notification. |
| **Plusieurs valeurs pour la même clé** | Utilisez `env:(prod OR staging)` ou `env:prod OR env:staging`. |
| **Utilisation de guillemets** | Entourez les valeurs contenant des espaces ou des caractères spéciaux de guillemets, par exemple : `team:"data platform"`. |
{{% /collapse-content %}}


{{% collapse-content title="Exemples de périmètre" level="h4" expanded=false %}}

| Périmètre de la règle de notification | Explication |
| ------------------- | ---------------------- |
| `service:web-store`       | Acheminez toute notification concernant le service `web-store`. |
| `service:web-store AND env:prod`       | Acheminez toute notification concernant le service `web-store` exécuté dans l'environnement `prod`. |
| `service:webstore AND  NOT env:staging`       | Acheminez toute notification concernant le service `web-store` qui **ne s'exécute pas** dans l'environnement `staging`. |
| `env:*`       | Acheminez toute notification portant le tag `env:<value>` (provenant des tags du monitor ou du groupe). |

{{% /collapse-content %}}

{{% collapse-content title="Limitations du périmètre de la règle" level="h4" expanded=false %}}

Les éléments suivants **ne sont pas pris en charge** :

* Les tags sans clé, tels que `prod AND service:(A or B)` ou `prod`, ne sont pas pris en charge. Les tags doivent avoir une clé, dans ce cas par exemple `env:prod`.
* Les wildcards partiels (`service:web-*`) et les wildcards en forme de point d'interrogation `service:auth?` ne sont pas pris en charge. Le Wildcard n'est autorisé que s'il est utilisé seul, comme `service:*`.
* Longueur du périmètre limitée à 3 000 caractères.
{{% /collapse-content %}}


### Configurer le routage et les destinataires {#configure-the-routing-and-recipients}

Choisissez comment acheminer les notifications lorsqu'une alerte de monitor correspond au périmètre de la règle. Vous pouvez spécifier manuellement les destinataires ou utiliser le routage dynamique pour résoudre automatiquement les destinataires à partir des configurations de votre équipe et de votre service.

#### Routage manuel {#manual-routing}

Spécifiez les destinataires à notifier lorsqu'une notification de monitor correspond au périmètre de la règle. Vous pouvez toujours notifier tous les destinataires, ou définir des destinataires conditionnels qui ne sont notifiés que lorsque certaines conditions sont remplies (par exemple, acheminer les alertes critiques vers votre destinataire d'astreinte et envoyer les avertissements vers un canal Slack).
Les conditions peuvent être basées sur le statut du monitor ou sur des tags :
- **Conditions basées sur le statut** : notifiez les destinataires lorsque le monitor passe à un statut spécifique (Alert, OK, Warn ou No data).
- **Conditions basées sur les tags** : Notifiez les destinataires lorsqu'une clé de tag spécifique possède une valeur donnée (par exemple, `env:prod`). Chaque condition ne prend en charge qu'une seule clé de tag.

Les notifications peuvent être envoyées par e-mail ou via n'importe quel canal d'intégration. Il existe une limite de 50 destinataires de notification par règle. Il existe une limite de 10 conditions par règle de notification. Cette limite n'est pas configurable par organisation. Pour plus d'informations, consultez [Notifications][2].

#### Routage dynamique {#dynamic-routing}

Le routage dynamique achemine automatiquement les alertes de monitor vers l'équipe appropriée en fonction de vos configurations [Teams][4] et [Catalog][5] existantes. Au lieu de gérer des listes de destinataires statiques, le routage dynamique utilise le tag `service` ou `team` sur le monitor en alerte pour déterminer où envoyer les notifications.

| Configuration | Description | Exigences |
| --- | --- | --- |
| {{< ui >}}Service-based{{< /ui >}} | Vérifie le tag `service` ou le tag de groupe du monitor, recherche l'équipe qui gère ce service dans Catalog, puis envoie l'alerte aux canaux de notification configurés pour cette équipe. | Le service doit avoir une équipe assignée dans Catalog. Si aucune équipe n'est assignée, l'alerte est transmise aux destinataires de secours. |
| {{< ui >}}Team-based{{< /ui >}} | Vérifie directement le tag `team` ou le tag de groupe du monitor, puis envoie l'alerte aux canaux de notification configurés pour cette équipe. | Le monitor doit avoir un tag `team`. |
| {{< ui >}}Fallback{{< /ui >}} | Si le routage ne peut pas être résolu (par exemple, le service n'a aucune équipe assignée ou l'équipe n'a aucun canal de notification configuré), l'alerte est transmise aux destinataires de secours. Les destinataires de secours se comportent de la même manière que les destinataires de routage manuel. | Requis pour toutes les règles de routage dynamique. |

Le routage basé sur le service et le routage basé sur l'équipe prennent tous deux en charge Slack, l'e-mail, PagerDuty, Microsoft Teams et [Datadog On-Call][9]. Lorsqu'une règle achemine vers On-Call, elle sélectionne l'équipe, et les paramètres On-Call de cette équipe déterminent qui reçoit une notification. Les équipes peuvent configurer leurs canaux de notification dans [Teams settings][4].

#### Fil de discussion des notifications {#notification-threading}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">Le fil de discussion des notifications de monitor n'est pas pris en charge sur le {{< region-param key="dd_site_name" >}} site.</div>
{{< /site-region >}}

Le fil de discussion des notifications regroupe les alertes de monitor pour un cycle d'alerte (du premier état non rétabli jusqu'au rétablissement) dans un seul fil. Le regroupement en fil de discussion est disponible pour [Slack][6], [Microsoft Teams][7] et [Google Chat][8].

- {{< ui >}}Thread Notifications{{< /ui >}} (par défaut pour les nouvelles règles) : met à jour le message de niveau supérieur avec le dernier état du monitor. Chaque transition d'état est publiée en tant que réponse dans le fil de discussion.
- {{< ui >}}Separate Notifications{{< /ui >}} : Envoie chaque notification de monitor individuellement.

Pour activer le regroupement en fil de discussion sur une règle existante, modifiez la règle, sélectionnez {{< ui >}}Thread Notifications{{< /ui >}}, puis enregistrez.

Le regroupement en fil de discussion nécessite l'un des types d'identifiants d'intégration suivants :

- **Slack** : Identifiants de l'application Datadog pour Slack. Les identifiants Slack Webhook (Legacy) ne sont pas pris en charge.
- **Microsoft Teams** : Identifiants basés sur un locataire utilisant l'application Datadog Microsoft Teams. Les Webhooks Microsoft Workflows et les connecteurs Office 365 obsolètes ne sont pas pris en charge.
- **Google Chat** : Identifiants d'organisation Google dans des espaces nommés. Les messages directs et les espaces connectés sans organisation Google ne sont pas pris en charge.

## Gestion des règles de notification {#managing-notification-rules}

### Depuis Monitor Settings {#from-monitor-settings}

{{< img src="/monitors/notifications/notification_rules/notification_rules_table.png" alt="Liste des règles de notification dans Monitor Settings" style="width:100%;" >}}

La page [Monitor Notification Rules][1] affiche un tableau de toutes vos règles de notification avec les colonnes suivantes :

- {{< ui >}}Name{{< /ui >}} : Nom de la règle de notification
- {{< ui >}}Scope{{< /ui >}} : Affiche les combinaisons de tags qui définissent quand cette règle s'applique (par exemple, `team:shopist service:web-store env:prod`).
- {{< ui >}}Team{{< /ui >}} : Liste les équipes auxquelles cette règle de notification est associée (disponible uniquement lorsque le tag d'équipe est ajouté au périmètre)
- {{< ui >}}Coverage{{< /ui >}} : Affiche le nombre de monitors qui correspondent aux périmètres de cette règle. Utilisez ceci pour vérifier la couverture des règles et identifier les règles qui nécessitent un ajustement.
- {{< ui >}}Notifies{{< /ui >}} : Liste les canaux de notification (tels que Slack ou e-mail) qui recevront des alertes lorsque cette règle s'applique.

De plus, vous pouvez cliquer sur le menu vertical à trois points de la règle de notification pour {{< ui >}}Edit{{< /ui >}} ou {{< ui >}}Delete{{< /ui >}}.

### Depuis un monitor individuel {#from-an-individual-monitor}
Dans votre configuration de monitor, le {{< ui >}}Recipient Summary{{< /ui >}} affiche les destinataires ajoutés au monitor par les règles de notification correspondantes. Sur la page de modification du **Monitor**, vous pouvez également voir des règles qui _pourraient_ correspondre lorsque de nouveaux groupes remontent des données (monitors à alertes multiples). La page d'état du **Monitor** affiche les règles qui correspondent.

{{< img src="/monitors/notifications/notification_rules/monitor_matching_notification_rule.png" alt="Champ de résumé des destinataires affichant les destinataires de notification appliqués par les règles de notification" style="width:100%;" >}}

## Fonctionnement de la correspondance {#how-matching-works}

- L'ensemble des tags de notification est l'union des tags du monitor et de ceux du groupe ayant déclenché l'alerte (pour les monitors à alertes multiples). Si une clé a plusieurs valeurs pour un monitor/groupe, toutes les valeurs sont prises en compte.
- Currently matches : une règle correspond si au moins un groupe qui remonte des données, combiné aux tags du monitor, satisfait au périmètre, ou si les tags du monitor seuls y satisfont. L'opérateur NOT est évalué pour chaque ensemble de tags candidat : un groupe présentant une valeur exclue ne correspond donc pas.
- Could match when new groups report (monitors à alertes multiples, page de modification du monitor) : chaque clé de regroupement est considérée comme présente avec n'importe quelle valeur, sous réserve des filtres d'autorisation et d'exclusion de la requête du monitor.
- Si plusieurs règles correspondent à une seule notification, les destinataires de toutes les règles correspondantes sont fusionnés et dédoublonnés.

{{< img src="/monitors/notifications/notification_rules/diagram_notification-rules.png" alt="Organigramme montrant comment les règles de notification des monitors correspondent aux tags, regroupent les destinataires des monitors et des règles, puis éliminent les doublons avant d'envoyer les alertes" style="width:100%;" >}}

{{% collapse-content title="Exemple : Correspondance des règles de notification" level="h3" expanded=false %}}

Le tableau suivant montre comment les monitors présentant différentes combinaisons de tags correspondent aux règles de notification et quelles notifications en résultent. Ce tableau montre comment :
1. Plusieurs règles de notification peuvent correspondre à une même notification de monitor en fonction de ses tags.
2. La logique AND s'applique à plusieurs tags au sein d'une même règle.
3. Toutes les règles de notification correspondantes contribuent à la liste finale des destinataires de la notification.
4. Les doublons sont supprimés de la liste finale des destinataires de la notification.

<table>
    <thead>
        <tr>
            <th></th>
            <th colspan="5" style="text-align: center; border-bottom: 1px solid #ddd; background-color:rgb(98, 92, 92);">Notification Rules</th>
            <th></th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <th style="background-color:#E8E8E8;"></th>
            <th style="background-color:#E8E8E8; border: 1px solid #ddd;"><code>team:shopist,<br>service:web-store</code></th>
            <th style="background-color:#E8E8E8; border: 1px solid #ddd;"><code>team:shopist</code></th>
            <th style="background-color:#E8E8E8; border: 1px solid #ddd;"><code>service:web-store</code></th>
            <th style="background-color:#E8E8E8; border: 1px solid #ddd;"><code>service:web-store<br>env:prod</code></th>
            <th style="background-color:#E8E8E8; border: 1px solid #ddd;"><code>service:web-store<br>env:dev</code></th>
            <th style="background-color:#E8E8E8;"></th>
        </tr>
        <tr>
            <td style="background-color:#E8E8E8;"><strong>TAGS D'ALERTE ET NOTIFICATIONS DU MONITOR</strong></td>
            <td style="background-color:#E8E8E8; border: 1px solid #ddd;"><i>@slack-channel1</i><br><i>@jira-project</i></td>
            <td style="background-color:#E8E8E8; border: 1px solid #ddd;"><i>@jira-project</i></td>
            <td style="background-color:#E8E8E8; border: 1px solid #ddd;"><i>@jira-project</i></td>
            <td style="background-color:#E8E8E8; border: 1px solid #ddd;"><i>@user@datadoghq.com</i></td>
            <td style="background-color:#E8E8E8; border: 1px solid #ddd;"><i>@jira-project</i></td>
            <td style="background-color:#E8E8E8;"><strong>IDENTIFIANTS NOTIFIÉS</strong></td>
        </tr>
        <tr>
            <td><code>team:shopist, service:web-store</code><br><i>@user@datadoghq.com</i></td>
            <td style="text-align: center">{{< X >}}</td>
            <td style="text-align: center">{{< X >}}</td>
            <td style="text-align: center">{{< X >}}</td>
            <td style="text-align: center"></td>
            <td style="text-align: center"></td>
            <td><i>@slack-channel1</i><br><i>@jira-project</i><br><i>@user@datadoghq.com</i></td>
        </tr>
        <tr>
            <td><code>team:shopist</code></td>
            <td style="text-align: center"></td>
            <td style="text-align: center">{{< X >}}</td>
            <td style="text-align: center"></td>
            <td style="text-align: center"></td>
            <td style="text-align: center"></td>
            <td><i>@jira-project</i></td>
        </tr>
        <tr>
            <td><code>service:web-store</code></td>
            <td style="text-align: center"></td>
            <td style="text-align: center"></td>
            <td style="text-align: center">{{< X >}}</td>
            <td style="text-align: center"></td>
            <td style="text-align: center"></td>
            <td><i>@jira-project</i></td>
        </tr>
        <tr>
            <td><code>service:web-store, env:prod</code></td>
            <td style="text-align: center"></td>
            <td style="text-align: center"></td>
            <td style="text-align: center">{{< X >}}</td>
            <td style="text-align: center">{{< X >}}</td>
            <td style="text-align: center"></td>
            <td><i>@jira-project</i><br><i>@user@datadoghq.com</i></td>
        </tr>
        <tr>
            <td><code>service:web-store, env:dev</code></td>
            <td style="text-align: center"></td>
            <td style="text-align: center"></td>
            <td style="text-align: center">{{< X >}}</td>
            <td style="text-align: center"></td>
            <td style="text-align: center">{{< X >}}</td>
            <td><i>@jira-project</i></td>
        </tr>
        <tr>
            <td><code>team:shopist and service:web-store, env:prod</code><br><i>@slack-service1</i><br><i>@jira-project</i><br><i>@user@datadoghq.com</i></td>
            <td style="text-align: center">{{< X >}}</td>
            <td style="text-align: center">{{< X >}}</td>
            <td style="text-align: center">{{< X >}}</td>
            <td style="text-align: center">{{< X >}}</td>
            <td style="text-align: center"></td>
            <td><i>@slack-channel1</i><br><i>@slack-service1</i><br><i>@jira-project</i><br><i>@user@datadoghq.com</i></td>
        </tr>
    </tbody>
</table>

{{% /collapse-content %}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/monitors/settings/notifications
[2]: /fr/monitors/notify/#notifications
[3]: /fr/getting_started/search/#event-based-queries
[4]: /fr/account_management/teams/
[5]: /fr/internal_developer_portal/catalog/
[6]: /fr/integrations/slack/
[7]: /fr/integrations/microsoft-teams/
[8]: /fr/integrations/google-hangouts-chat/
[9]: /fr/incident_response/on-call/#how-it-works