---
description: Soyez averti lorsqu'une métrique d'entonnoir Product Analytics franchit
  un seuil.
further_reading:
- link: /product_analytics/charts/funnel_analysis/
  tag: Documentation
  text: Analyse d'entonnoirs
- link: /monitors/notify/
  tag: Documentation
  text: Notifications des monitors
title: Alerts
---
## Présentation {#overview}

Les alertes Product Analytics vous avertissent lorsqu'une métrique commerciale clé, telle que le taux de conversion au paiement, franchit un seuil. Les alertes ne sont disponibles que pour les graphiques en entonnoir. Créez une alerte directement à partir d'un [entonnoir][1], définissez un seuil et choisissez qui avertir.

## Créer une alerte {#create-an-alert}

Vous pouvez créer une alerte à partir de n'importe quel graphique en entonnoir dans Product Analytics ou à partir d'un widget d'entonnoir sur un dashboard.

1. Ouvrez l'entonnoir sur lequel vous souhaitez créer une alerte.
2. Cliquez sur l'icône en forme de cloche dans le coin supérieur droit, à côté de {{< ui >}}Share{{< /ui >}}.
3. Choisissez un sens, {{< ui >}}is above{{< /ui >}} ou {{< ui >}}is below{{< /ui >}}, et saisissez la valeur du seuil.
4. Utilisez le graphique {{< ui >}}Preview{{< /ui >}} pour comparer votre seuil avec les valeurs récentes. Consultez la section [Choisir un seuil](#choose-a-threshold).
5. (Facultatif) Sélectionnez les destinataires dans {{< ui >}}Deliver to{{< /ui >}}, puis examinez le message de notification.
6. Cliquez sur {{< ui >}}Create{{< /ui >}}.

{{< img src="product_analytics/alerts/alerts-create-alert.png" alt="Créez un panneau d'alerte avec des critères qui déclenchent l'alerte lorsque le taux d'utilisateurs convertis uniques est inférieur à un seuil, un graphique de prévisualisation et des paramètres de notification avec des destinataires et un message." style="width:100%;">}}

### Ce que l'alerte enregistre {#what-the-alert-stores}

Lorsque vous créez une alerte, Datadog enregistre une copie de la configuration de l'entonnoir avec l'alerte :

- Les étapes et leur ordre
- Filtres globaux et filtres par étape
- Les paramètres de métrique de la barre {{< ui >}}Viewing{{< /ui >}} : ce qui est compté (par exemple, {{< ui >}}Unique converted users{{< /ui >}}), comment c'est mesuré (par exemple, {{< ui >}}Rate{{< /ui >}}) et quelles étapes sont couvertes (par exemple, {{< ui >}}All steps{{< /ui >}})
- La fenêtre de conversion (le paramètre {{< ui >}}Converted within{{< /ui >}})
- La période du graphique, qui devient la fenêtre d'évaluation de l'alerte

Cette définition est propre à l'alerte, et non au graphique : un même entonnoir peut donc servir de base à plusieurs alertes portant sur des métriques différentes. Par exemple, un entonnoir de paiement peut avoir une alerte sur le taux de conversion de bout en bout et une autre sur le temps de conversion. Chaque alerte est évaluée indépendamment.

## Fenêtre et fréquence d'évaluation {#evaluation-window-and-frequency}

Chaque fois que Datadog évalue l'alerte, il calcule la métrique sur la période la plus récente d'une durée égale à celle de la période de l'entonnoir. La fréquence à laquelle Datadog évalue l'alerte dépend de la durée de la période :

| Période de l'entonnoir               | Fréquence d'évaluation |
|---------------------------------|----------------------|
| Moins de 24 heures              | Toutes les minutes         |
| De 24 à moins de 48 heures  | Toutes les 10 minutes     |
| 48 heures ou plus                | Toutes les 30 minutes     |

Par exemple, si l'entonnoir affiche la semaine passée, Datadog évalue l'alerte toutes les 30 minutes. Chaque évaluation examine les sept derniers jours de données.

Lorsque la métrique franchit le seuil, l'alerte passe à l'état {{< ui >}}Alert{{< /ui >}} et Datadog envoie une notification.

## Choisir un seuil {#choose-a-threshold}

Si le seuil est trop proche des performances normales, l'alerte se déclenche souvent et votre équipe apprend à l'ignorer. S'il est trop éloigné, l'alerte ne se déclenche jamais.

Le graphique {{< ui >}}Preview{{< /ui >}} échantillonne la métrique sur l'historique récent en utilisant la fenêtre d'évaluation de l'alerte et trace votre seuil sur ces valeurs. Ajustez le seuil pour qu'il se situe en dehors de la plage normale de l'entonnoir, y compris les variations habituelles entre la semaine et le week-end. Le seuil doit toujours permettre de détecter les changements nécessitant une attention immédiate.

{{< img src="product_analytics/alerts/alerts-evaluation-preview.png" alt="Critères d'alerte pour le taux d'utilisateurs uniques convertis de l'ajout au panier au paiement, avec des champs indiquant la direction et le seuil, ainsi qu'un graphique de prévisualisation du taux sur les sept derniers jours." style="width:100%;">}}

## Personnaliser la notification {#customize-the-notification}

Datadog génère un message de notification par défaut pour chaque alerte. Modifiez le message pour ajouter les détails dont votre équipe a besoin, et sélectionnez les destinataires dans {{< ui >}}Deliver to{{< /ui >}}. Si une alerte n'a aucun destinataire, Datadog enregistre tout de même son déclenchement mais n'en informe personne. Les Alerts prennent en charge tous les [canaux de notification][2] disponibles pour les Datadog monitors, notamment Slack, l'e-mail, PagerDuty et les webhooks.

Pour réduire les notifications répétées, choisissez la fréquence d'envoi d'une notification dans {{< ui >}}Send notification{{< /ui >}} :

- {{< ui >}}Once{{< /ui >}}
- {{< ui >}}Hourly{{< /ui >}}
- {{< ui >}}Daily{{< /ui >}}

## Gérer les alertes {#manage-alerts}

Pour afficher toutes les alertes Product Analytics de votre organisation, accédez à [{{< ui >}}Product Analytics > Settings > Alerts{{< /ui >}}][3]. La liste affiche le statut, le nom, la condition, le type, le graphique lié, le créateur ainsi que la date et l'heure de la dernière modification de chaque alerte. Utilisez les onglets {{< ui >}}Needs attention{{< /ui >}}, {{< ui >}}Healthy{{< /ui >}} et {{< ui >}}Muted{{< /ui >}} pour filtrer la liste.

{{< img src="product_analytics/alerts/alerts-list.png" alt="Page de liste des alertes affichant trois alertes d'entonnoir Product Analytics, avec le statut, le nom, la condition, le graphique lié, le créateur ainsi que la date et l'heure de la dernière modification de chaque alerte." style="width:100%;">}}

Sélectionnez une alerte pour ouvrir son panneau de détails, qui affiche la valeur actuelle, le seuil d'alerte et l'historique d'évaluation de l'alerte. Depuis le panneau de détails, vous pouvez :

- {{< ui >}}Edit{{< /ui >}} la direction, le seuil et le message de notification. Vous ne pouvez pas modifier la définition de l'entonnoir. Pour suivre une configuration d'entonnoir différente, supprimez l'alerte et créez-en une autre.
- {{< ui >}}Mute alert{{< /ui >}} pour arrêter les notifications sans la supprimer, par exemple lors d'un déploiement planifié ou d'une panne connue.
- {{< ui >}}Delete{{< /ui >}} l'alerte.

{{< img src="product_analytics/alerts/alerts-details-panel.png" alt="Panneau des détails de l'alerte affichant le taux actuel d'utilisateurs convertis uniques de 54,78 % par rapport à un seuil inférieur à 55 %, avec un graphique d'historique d'évaluation et une ligne en pointillés marquant le seuil." style="width:100%;">}}

Pour voir les alertes actives sur un entonnoir enregistré ou un widget de dashboard, ouvrez-le et cliquez sur l'icône en forme de cloche.

### Modifier un entonnoir qui comporte des alertes {#edit-a-funnel-that-has-alerts}

Chaque alerte conserve sa propre copie de la définition de l'entonnoir, donc la modification d'un graphique ne change jamais ce qu'une alerte évalue.

Lorsque vous enregistrez une modification d'entonnoir qui affecte sa définition, Datadog vous demande quoi faire des alertes qui y sont liées. Les modifications qui affectent la définition incluent :

- Ajout, suppression ou réorganisation des étapes, ou modification des filtres d'une étape
- Modification d'un filtre global
- Modification de la fenêtre de conversion
- Modification de la durée de la période, qui correspond à la fenêtre d'évaluation

Choisissez l'une des options suivantes :

- **Unlink** : L'alerte reste active et continue d'évaluer sa définition enregistrée, mais elle n'est plus liée au graphique.
- **Delete** : Datadog supprime l'alerte.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/product_analytics/charts/funnel_analysis/
[2]: /fr/monitors/notify/
[3]: https://app.datadoghq.com/product-analytics/settings/alerts