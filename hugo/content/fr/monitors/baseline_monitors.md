---
description: Découvrez comment Datadog crée, ajuste et supprime des monitors d'APM
  pour les points d'entrée de vos services.
further_reading:
- link: /monitors/types/apm/
  tag: Documentation
  text: APM Monitor
- link: /monitors/draft/
  tag: Documentation
  text: Monitors brouillons
- link: /monitors/notify/notification_rules/
  tag: Documentation
  text: Règles de notification des monitors
- link: /monitors/guide/baseline-monitors-and-bits-detection/
  tag: Guide
  text: Comparer les Baseline Monitors et Bits Detection
title: Baseline Monitors
---
{{< callout url="https://www.datadoghq.com/product-preview/baseline-monitors/" header="faux" >}}
  La fonctionnalité Baseline Monitors est en version Preview. Si cette fonctionnalité vous intéresse, remplissez le formulaire pour demander l'accès.
{{< /callout >}}

## Présentation {#overview}

Avec les Baseline Monitors, chaque service APM du périmètre bénéficie d'un ensemble standard de monitors. Datadog crée les monitors, définit leurs seuils à partir du comportement en production de chaque service et les maintient à jour à mesure que les services évoluent.

Pour chaque point d'entrée d'un service, Datadog crée trois monitors d'APM :

| Monitor | Signal | Alerte lorsque |
|---|---|---|
| Taux d'erreur élevé | Erreurs | Le taux d'erreur du point d'entrée dépasse le seuil. |
| Latence élevée | Latence | La latence du point d'entrée dépasse le seuil. |
| Faible trafic | Requêtes | Le taux de requêtes du point d'entrée passe en dessous du seuil. |

Un point d'entrée est une opération de serveur ou de consommateur (`span.kind:server` ou `span.kind:consumer`) où les requêtes arrivent dans le service depuis l'extérieur. Datadog ignore les vérifications d'état et les points d'entrée qui reçoivent moins de 700 requêtes en 7 jours.

Datadog ne modifie ni ne supprime les monitors créés par votre équipe. Datadog ignore un signal lorsqu'un de vos monitors le couvre déjà pour le même service, le même point d'entrée et le même environnement.

## Configurer les Baseline Monitors {#set-up-baseline-monitors}

Toute personne disposant de l'autorisation Monitors Read (`monitors_read`) peut consulter les paramètres des Baseline Monitors. Pour modifier les paramètres, vous avez besoin de l'autorisation Monitors Write (`monitors_write`) ou Monitor Configuration Policy Write (`monitor_config_policy_write`).

### Activer les Baseline Monitors {#enable-baseline-monitors}

1. Accédez à [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Automation & Agents{{< /ui >}}][1].
1. Cliquez sur le bouton bascule {{< ui >}}Enable Baseline Monitors{{< /ui >}}.
1. Sous {{< ui >}}Coverage{{< /ui >}}, choisissez où Datadog doit créer les Baseline Monitors :
   - {{< ui >}}Entire organization{{< /ui >}} : tous les services APM, y compris les nouveaux.
   - {{< ui >}}Specific teams and services{{< /ui >}} : Uniquement les équipes et les services que vous ajoutez. Une équipe couvre tous les services dont elle est responsable dans sa définition de service.
1. Sous {{< ui >}}Environments{{< /ui >}}, confirmez qu'au moins un environnement est sélectionné. Voir [Choisir les environnements](#choose-environments).

Datadog crée les premiers monitors en une heure environ.

### Choisir les environnements {#choose-environments}

Datadog crée des Baseline Monitors uniquement dans les environnements que vous sélectionnez. Chaque environnement où un service transmet des données obtient son propre ensemble de monitors.

<div class="alert alert-warning">Datadog ne crée aucun Baseline Monitor tant que vous n'avez pas sélectionné au moins un environnement.</div>

Lorsque vous activez les Baseline Monitors pour la première fois, Datadog sélectionne `prod`, `production` et `prd`, mais uniquement ceux pour lesquels vos services transmettent des données. Si vos services ne transmettent de données dans aucun de ces environnements, ajoutez vous-même un environnement. Vous pouvez ajouter ou supprimer des environnements à tout moment. La suppression d'un environnement entraîne la suppression de ses Baseline Monitors. Voir [Supprimer les Baseline Monitors](#delete-baseline-monitors).

## Gestion des Baseline Monitors par Datadog {#how-datadog-manages-baseline-monitors}

Datadog vérifie chaque organisation activée toutes les heures. À chaque vérification, Datadog crée les monitors manquants, ajuste les monitors existants et supprime les monitors qui ne sont plus nécessaires.

### Création de monitors {#monitor-creation}

Datadog crée un monitor pour un point d'entrée uniquement lorsque toutes ces conditions sont vraies :

- Le service est dans le périmètre.
- Le service rapporte des données dans l'un des [environnements que vous avez sélectionnés](#choose-environments).
- Le point d'entrée a reçu au moins 700 requêtes (environ 100 par jour) au cours des 7 derniers jours.
- Aucun de vos monitors ne couvre déjà le même signal pour le point d'entrée.

Chaque monitor a pour périmètre le service, le point d'entrée et l'environnement. Son message décrit ce qui se passe et renvoie vers la télémétrie associée pour le service.

### Réglage des monitors {#monitor-tuning}

Datadog vérifie le seuil de chaque Baseline Monitor à l'état de brouillon ou publié environ tous les 7 jours. Datadog modifie le seuil uniquement lorsque toutes ces conditions sont vraies :

- Le nouveau seuil recommandé diffère du seuil actuel de 20 % ou plus.
- Datadog a un niveau de confiance élevé dans la nouvelle recommandation.
- Datadog n'a pas modifié le seuil de ce monitor au cours des 7 derniers jours.
- Le nouveau seuil réussit le même [test de bruit](#noise-protection) que celui que Datadog exécute avant de créer un monitor.

Si vous modifiez le seuil d'alerte d'un Baseline Monitor, Datadog cesse de régler ce monitor.

### Politiques de tags {#tag-policies}

Si votre organisation utilise des [politiques de tags de monitor][2], les Baseline Monitors obtiennent les tags requis à partir de la [définition de service][3] de chaque service. Définissez chaque tag requis sur une valeur autorisée dans la liste `metadata.tags` de la définition. Par exemple, si votre politique de tags exige le tag `cost-center`, la définition suivante ajoute `cost-center:retail` à chaque Baseline Monitor du service `shopping-cart` :

{{< code-block lang="yaml" filename="entity.datadog.yaml" >}}
apiVersion: v3
kind: service
metadata:
  name: shopping-cart
  owner: shopping-team
  tags:
    - cost-center:retail
{{< /code-block >}}

Les définitions de service qui utilisent le schéma v2.2 ou antérieur ne possèdent pas de section `metadata`. Dans ces définitions, ajoutez les tags à la liste `tags` de haut niveau. Pour le schéma complet, consultez [Entity Model][3].

Datadog crée le monitor sans le tag requis lorsque la définition de service :

- Ne définit pas le tag.
- Définit plus d'une valeur pour le tag.
- Définit une valeur que la politique de tags n'autorise pas.

Une fois qu'il a créé un monitor, Datadog maintient le tag à jour, y compris sur les brouillons :

- Si le monitor ne possède pas le tag requis, Datadog l'ajoute, y compris s'il s'agit d'un tag qu'un utilisateur a supprimé.
- Si la définition de service modifie la valeur, Datadog met à jour le tag sur le monitor.
- Si un utilisateur définit une valeur différente sur le monitor, Datadog conserve la valeur de l'utilisateur.

### Baseline Monitors désactivés {#disabled-baseline-monitors}

Lorsque vous désactivez les Baseline Monitors, Datadog cesse de gérer ces monitors, mais ne les supprime pas. Datadog cesse de créer, d'ajuster et de supprimer les Baseline Monitors, et cesse de déplacer les monitors trop bruyants vers les brouillons. Les monitors existants continuent leurs évaluations et les monitors publiés continuent d'envoyer des notifications.

Lorsque vous réactivez les Baseline Monitors, Datadog reprend la gestion des monitors lors de sa prochaine exécution.

Pour supprimer les monitors, supprimez-les avant de désactiver les Baseline Monitors. Voir [Supprimer les Baseline Monitors](#delete-baseline-monitors).

## Supprimer les Baseline Monitors {#delete-baseline-monitors}

Vous ne pouvez pas supprimer vous-même un Baseline Monitor. Datadog supprime les Baseline Monitors lorsqu'ils sortent du périmètre ou cessent de correspondre à leur service. Datadog ne supprime jamais les monitors créés par votre équipe.

### Réduire le périmètre {#reduce-the-scope}

Pour que Datadog supprime les Baseline Monitors, laissez les Baseline Monitors activés et réduisez le périmètre. Datadog supprime les moniteurs qui sortent du périmètre lors de sa prochaine exécution, dans un délai d'environ une heure.

| Pour supprimer les moniteurs de | Action à effectuer |
|---|---|
| Un environnement spécifique | Supprimez l'environnement. |
| Tous les environnements | Supprimez tous les environnements. Une fois que Datadog a supprimé les moniteurs, vous pouvez désactiver les moniteurs de référence. |
| Une équipe ou un service | Après avoir sélectionné {{< ui >}}Specific teams and services{{< /ui >}}, supprimez l'équipe ou le service. Les services qui sont toujours couverts par une autre équipe ou un autre service dans la liste conservent leurs moniteurs. |
| Toutes les équipes et tous les services que vous ne répertoriez pas | Passez de {{< ui >}}Entire organization{{< /ui >}} à {{< ui >}}Specific teams and services{{< /ui >}}. |

### Suppression automatique {#automatic-deletion}

Datadog supprime également un moniteur de référence lorsque :

- Le point d'entrée cesse de recevoir du trafic.
- Le moniteur reste dans l'état **No Data** pendant plus de 7 jours.
- Le moniteur ne correspond plus à son service, son point d'entrée ou son environnement. Par exemple, un utilisateur supprime le tag `service` ou `env` du périmètre de la requête.

## Notifications {#notifications}

### Moniteurs à l'état de brouillon et moniteurs publiés {#draft-and-published-monitors}

Un moniteur de référence est soit **à l'état de brouillon**, soit **publié**. Les moniteurs brouillons et publiés évaluent tous deux leurs requêtes et affichent leur statut, mais seuls les moniteurs publiés envoient des notifications.

Par défaut, Datadog crée chaque moniteur de référence en tant que brouillon. Examinez les moniteurs et publiez-les lorsque vous souhaitez qu'ils envoient des notifications.

### Protection contre le bruit {#noise-protection}

Avant de créer un moniteur, Datadog simule son fonctionnement sur les 7 derniers jours. Datadog crée le moniteur en tant que brouillon si, au cours de cette période, le moniteur aurait :

- Passé à l'état d'alerte plus de 3 fois.
- Été à l'état d'alerte pendant plus de 10 % du temps.
- Été à l'état d'alerte à la fin de la période.

Datadog vérifie également les moniteurs de référence publiés au fil du temps. Si un moniteur publié devient trop bruyant, Datadog essaie d'abord un nouveau seuil. Si le nouveau seuil ne corrige pas le bruit, Datadog fait passer le moniteur en brouillon, afin qu'il cesse d'envoyer des notifications. Le moniteur et son historique restent disponibles pour examen. Datadog ne fait jamais passer un moniteur en brouillon si vous l'avez publié, modifié ou mis en sourdine.

### Routage des alertes {#alert-routing}

Chaque moniteur de référence possède le tag `managed_monitor:true`. Lorsque vous activez les moniteurs de référence, Datadog crée une [règle de notification de moniteur][5] qui correspond à ce tag. La règle envoie chaque alerte aux canaux de notification de l'équipe du moniteur.

Pour recevoir les alertes des moniteurs de référence :

1. Assignez une équipe propriétaire à chaque service dans sa [définition de service][3].
1. Configurez les canaux de notification pour chaque équipe dans [Teams][6].

Si l'équipe d'un moniteur n'a pas de canaux de notification, l'alerte n'est envoyée à personne.

Pour arrêter toutes les notifications des moniteurs de référence pour votre organisation, désactivez la règle de notification de référence. Si vous supprimez la règle, Datadog la recrée.

## Rechercher des moniteurs de référence {#find-baseline-monitors}

- Sur l'onglet [{{< ui >}}Automation & Agents{{< /ui >}}][1], chaque équipe, service et environnement affiche le nombre de moniteurs de taux d'erreur, de latence et de trafic. Cliquez sur un nombre pour ouvrir ces moniteurs.
- Sur la page [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}List{{< /ui >}}][7], recherchez `tag:"managed_monitor:true"`.

**Remarque** : La valeur {{< ui >}}Auto-managed{{< /ui >}} de la facette {{< ui >}}Automatically managed{{< /ui >}} inclut les moniteurs de référence, les moniteurs Bits Detection et d'autres moniteurs gérés par Datadog. Pour voir uniquement les moniteurs de référence, utilisez la recherche par tag.

## Modifier les moniteurs de référence {#edit-baseline-monitors}

Datadog gère les paramètres de requête et d'évaluation des moniteurs de référence, le formulaire de modification verrouille donc ces champs. Vous pouvez modifier ces champs :

- Nom, message, tags et priorité
- Statut brouillon ou publié
- Seuils d'alerte et d'avertissement
- Périmètre de la requête (tags de filtre) et tags de regroupement de la requête

Si vous essayez de modifier un champ verrouillé, Datadog rejette la mise à jour.

Certaines modifications changent la façon dont Datadog gère le moniteur :

- **Toute modification** : Datadog ne fait plus passer le moniteur en brouillon. La publication d'un brouillon ou le passage d'un moniteur en brouillon ne compte pas comme une modification.
- **Seuil d'alerte** : Datadog arrête d'ajuster le moniteur.
- **Périmètre de la requête** : Vous pouvez ajouter des tags. Si vous supprimez le tag `service` ou `env`, Datadog supprime le moniteur et en crée un nouveau.

Pour mettre en sourdine un moniteur de référence, utilisez un [downtime][8].

## Moniteurs de référence et Bits Detection {#baseline-monitors-and-bits-detection}

Bits Detection crée également des moniteurs automatiquement, et chaque fonctionnalité crée les siens. Un endpoint couvert par les deux fonctionnalités peut avoir deux ensembles de moniteurs. Pour savoir en quoi les deux fonctionnalités diffèrent, consultez [Comparer les moniteurs de référence et Bits Detection][9].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/monitors/settings/automation
[2]: /fr/monitors/settings/#tag-policies
[3]: /fr/internal_developer_portal/catalog/entity_model/
[4]: /fr/monitors/draft/
[5]: /fr/monitors/notify/notification_rules/
[6]: /fr/account_management/teams/manage/
[7]: https://app.datadoghq.com/monitors/manage
[8]: /fr/monitors/downtimes/
[9]: /fr/monitors/guide/baseline-monitors-and-bits-detection/