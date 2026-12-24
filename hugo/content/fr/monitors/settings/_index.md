---
description: Configurez les paramètres de l'organisation et les politiques de tags,
  définissez les règles de notification et gérez les moniteurs supprimés sur la page
  Monitor Settings.
further_reading:
- link: /monitors/
  tag: Documentation
  text: Créer des monitors
- link: /monitors/notify/
  tag: Documentation
  text: Notifications de monitor
- link: /monitors/notify/notification_rules/
  tag: Documentation
  text: Monitor Notification Rules
- link: https://www.datadoghq.com/blog/how-to-audit-and-clean-up-monitors/
  tag: Blog
  text: Comment auditer et nettoyer efficacement les monitors
- link: https://www.datadoghq.com/blog/tagging-best-practices-monitors/
  tag: Blog
  text: Bonnes pratiques pour taguer vos moniteurs
- link: https://www.datadoghq.com/blog/monitor-notification-rules/
  tag: Blog
  text: Dirigez vos alertes de monitor avec les règles de notification des monitors
    Datadog
title: Paramètres des monitors
---
## Présentation {#overview}

Sur la [page Monitor Settings][1], vous pouvez consulter et gérer les éléments suivants :

* [Organization Settings](#organization-settings)
* [Tag Policies](#tag-policies)
* [Notification Rules](#notification-rules)
* [Deleted Monitors](#deleted-monitors)
* [Automation & Agents](#automation--agents)


## Paramètres d'organisation {#organization-settings}

### Préférence de fuseau horaire des moniteurs {#monitors-time-zone-preference}

Les utilisateurs disposant de l'autorisation `Org Management` peuvent personnaliser le fuseau horaire utilisé dans les instantanés de graphiques d'alerte au sein des notifications d'alerte de moniteur.

{{< img src="monitors/settings/monitors-time-zone-preference.png" alt="Monitors Time Zone Preferences" style="width:70%;" >}}

Ce paramètre s'applique à **toutes** les notifications d'alerte de moniteur, car il s'agit d'un paramètre à l'échelle de l'organisation.

## Politiques de tags {#tag-policies}

Les politiques de tags des moniteurs vous permettent de valider les tags et leurs valeurs sur vos Datadog monitors. Cela garantit que les alertes sont envoyées aux systèmes et aux flux de travail en aval appropriés pour être triées et traitées.

<div class="alert alert-danger">Après la configuration, les politiques de tags s'appliquent à <strong>tous</strong> les Datadog monitors</div>

- Pour créer un nouveau moniteur, veillez à ce qu'il respecte les politiques de tags de votre organisation.
- Les moniteurs existants qui violent les politiques de tags de votre organisation continuent de fournir des alertes et des notifications, mais doivent être mis à jour pour correspondre aux politiques de tags avant que vous ne puissiez modifier d'autres paramètres.

### Configurer les politiques de tags des moniteurs {#configure-monitor-tag-policies}

1. Accédez à la page [{{< ui >}}Monitors Settings{{< /ui >}}][1].
2. Ouvrez l'onglet {{< ui >}}Tag policies{{< /ui >}}. Il existe trois règles de validation des données qui sont appliquées via les politiques de tags :
    - Exiger des tags avec des valeurs obligatoires
    - Exiger uniquement des tags
    - Tags facultatifs avec des valeurs obligatoires
3. Cliquez sur la coche verte pour enregistrer la politique.

{{< img src="/monitors/settings/tag_policies.png" alt="Page des politiques de tags dans les paramètres des moniteurs" style="width:100%;" >}}

### Exiger des tags avec des valeurs obligatoires {#require-tags-with-mandatory-values}

Pour appliquer des tags obligatoires, cochez la case {{< ui >}}Required{{< /ui >}} et spécifiez à la fois la clé de tag et les valeurs. Dans cet exemple, les moniteurs doivent avoir le tag `cost_center`. La valeur doit être définie sur `cc1`, `cc2` ou `cc3`.

{{< img src="monitors/settings/monitor_tag_enforcement_key_and_value.png" alt="La page Monitors Settings affichant une politique de tag pour un tag obligatoire avec des valeurs obligatoires" >}}

### Exiger uniquement des tags {#require-tags-only}

Vous pouvez exiger un tag tout en permettant aux utilisateurs de spécifier leurs propres valeurs. Dans cet exemple, les moniteurs doivent avoir le tag `product_id`. La valeur peut être n'importe quelle valeur spécifiée par l'utilisateur.

{{< img src="monitors/settings/monitor_tag_enforcement_key_only.png" alt="La page Monitors Settings affichant une politique de tag dans laquelle seul le tag est obligatoire" >}}

### Tag facultatif avec des valeurs obligatoires {#optional-tag-with-mandatory-values}

Pour rendre un tag facultatif tout en exigeant que les moniteurs utilisant ce tag aient des valeurs spécifiques, saisissez les valeurs du tag dans le champ {{< ui >}}Values{{< /ui >}}. Dans cet exemple, le tag `env` est facultatif. Cependant, si un moniteur utilise ce tag, la valeur doit être définie sur `dev`, `staging` ou `prod`.

{{< img src="monitors/settings/monitor_tag_enforcement_optional_key_with_values.png" alt="La page Monitors Settings affichant une politique de tag pour un tag facultatif avec des valeurs obligatoires" >}}

### Autorisations {#permissions}

Pour configurer les politiques de tags des moniteurs, vous devez disposer d'un rôle avec l'autorisation `MONITOR_CONFIG_POLICY_WRITE_PERMISSION`.

Pour plus d'informations, consultez [Access Control basé sur les rôles][2] et [Autorisations des rôles][3].

## Règles de notification {#notification-rules}

Les règles de notification offrent une méthode pour acheminer plus efficacement les notifications de moniteur. Avec Monitor Notification Rules, vous pouvez acheminer les alertes en fonction des tags associés au moniteur et réduire les tâches répétitives liées à la gestion des communications d'alerte.

Pour créer et gérer des règles de notification de moniteur, consultez [Règles de notification de moniteur][4].


## Moniteurs supprimés {#deleted-monitors}

<div class="alert alert-warning">Les moniteurs Synthetic supprimés ne sont pas récupérables et ne peuvent pas être restaurés.</div>

Les moniteurs sont conservés pendant 7 jours avant d'être définitivement supprimés. Pour restaurer des Datadog monitors récemment supprimés :
1. Accédez à la page [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}Settings{{< /ui >}}][1].
1. Ouvrez l'onglet {{< ui >}}Deleted Monitors{{< /ui >}}.
1. Sélectionnez le ou les moniteurs que vous souhaitez restaurer.
1. Cliquez sur le bouton {{< ui >}}Restore{{< /ui >}} en haut du tableau.

{{< img src="monitors/settings/recently_deleted.png" alt="Restaurer le moniteur supprimé" style="width:100%;">}}

## Automatisation et agents {#automation-agents}

Dans l'onglet {{< ui >}}Automation & Agents{{< /ui >}}, vous pouvez activer Baseline Monitors (Preview) pour que Datadog crée et ajuste les moniteurs de taux d'erreur, de latence et de trafic de vos services APM. Pour configurer Baseline Monitors, consultez [Baseline Monitors][5].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/monitors/settings
[2]: /fr/account_management/rbac/
[3]: /fr/account_management/rbac/permissions/
[4]: /fr/monitors/notify/notification_rules/
[5]: /fr/monitors/baseline_monitors/