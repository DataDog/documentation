---
aliases:
- /fr/monitors/service_level_objectives/burn_rate/
- /fr/service_management/service_level_objectives/burn_rate/
description: Utilisez Monitors pour vous alerter en fonction du taux de consommation
  d'un SLO
further_reading:
- link: https://learn.datadoghq.com/courses/understanding-slos
  tag: Centre d'apprentissage
  text: Comprendre les Service Level Objectives (SLO)
- link: https://www.datadoghq.com/blog/burn-rate-is-better-error-rate/
  tag: Blog
  text: Le taux de consommation est un indicateur plus pertinent que le taux d'erreur
- link: https://www.datadoghq.com/blog/rum-synthetic-slos-slis/
  tag: Blog
  text: Créez de meilleurs SLO avec des SLI RUM et synthétiques
title: Alertes sur le taux d'utilisation
---
{{< jqmath-vanilla >}}

## Présentation {#overview}

Les alertes de taux de consommation de SLO vous avertissent lorsque le taux de consommation de votre budget d'erreur SLO a dépassé votre seuil spécifié et est maintenu pendant une période donnée. Par exemple, vous pouvez définir une alerte si un taux de consommation de 14,4 ou plus est mesuré au cours de la dernière heure sur les 5 dernières minutes pour la cible de 30 jours de votre SLO. Et vous pouvez le configurer pour vous avertir éventuellement avec un seuil légèrement inférieur à celui que vous souhaiteriez pour une alerte, par exemple si un taux de consommation de 7,2 ou plus est observé.

Les alertes de taux de consommation sont disponibles pour les types de SLO suivants :

- [SLO basés sur des métriques][1], 
- [SLO basés sur des moniteurs][2] qui sont uniquement composés de types de moniteurs de métriques (moniteurs de métrique, d'intégration, de métrique APM, d'anomalie, de prévision ou de singularité), et
- [SLO à tranches temporelles][7]

{{< img src="service_level_objectives/burn_rate/slo-burn-rate-alert-v2.png" alt="Configuration des alertes de taux de consommation">}}

## Comment fonctionnent les alertes de taux de consommation {#how-burn-rate-alerts-work}

Un taux de consommation est une valeur sans unité [inventée par Google][3] qui indique la vitesse à laquelle votre budget d'erreur est consommé par rapport à la durée cible de votre SLO. Par exemple, pour une cible de 30 jours, un taux de consommation de 1 signifie que votre budget d'erreur serait entièrement consommé en exactement 30 jours si le taux de 1 était maintenu constant. Un taux de consommation de 2 signifie que le budget d'erreur serait épuisé en 15 jours s'il était maintenu constant, et un taux de consommation de 3 signifie 10 jours, etc.

Cette relation est représentée par la formule suivante :

$${\text"length of SLO target" \text" (7, 30 or 90 days)"} / \text"burn rate" = \text"time until error budget is fully consumed"\$$

Une alerte de taux de consommation utilise le « taux d'erreur » récent dans son calcul pour mesurer le taux de consommation observé. Notez que le « taux d'erreur » désigne le rapport entre le comportement défectueux et le comportement total au cours d'une *période donnée* :

$$\text"error rate" = 1 - {\text"good behavior during time period" / \text"total behavior during time period"}$$

Les unités de « comportement » différeront selon le type de SLO. Les SLO basés sur des métriques suivent le nombre d'occurrences de quelque chose (comme le nombre de requêtes réussies ou échouées), tandis que les SLO basés sur des moniteurs suivent des durées (comme le downtime et le temps de fonctionnement des moniteurs).

Lorsque vous définissez un objectif pour votre SLO (comme 99,9 %), votre budget d'erreur correspond au niveau de manque de fiabilité que vous pouvez vous permettre :

$$\text"error budget" = 100% - \text"SLO Target"$$

En d'autres termes, votre budget d'erreur (sous forme fractionnaire) est le taux d'erreur idéal que vous devriez maintenir. Ainsi, un taux de consommation peut alternativement être interprété comme un multiplicateur de votre taux d'erreur idéal. Par exemple, pour un SLO de 99,9 % sur 30 jours, si le SLO subit un taux de consommation de 10, cela signifie que le budget d'erreur est en passe d'être entièrement épuisé en 3 jours et que le taux d'erreur observé est 10 fois supérieur au taux d'erreur idéal : 

$$(\text"burn rate") (\text"ideal error rate") = \text"observed error rate"$$
$$(10)(0.001) = 0.01$$

Idéalement, vous devriez toujours essayer de maintenir un taux de consommation de 1 sur la durée de l'objectif de votre SLO (à mesure que vous investissez dans l'évolution de votre application avec de nouvelles fonctionnalités). Cependant, en pratique, votre taux de consommation fluctuera à mesure que des problèmes ou des incidents entraîneront une augmentation rapide de ce taux jusqu'à ce que le problème soit résolu. Par conséquent, la mise en place d'alertes sur les taux de consommation vous permet d'être informé de manière proactive lorsqu'un problème consomme votre budget d'erreur à un rythme élevé qui pourrait potentiellement vous faire manquer votre objectif de SLO.

Lorsque vous configurez une alerte de taux de consommation, vous spécifiez le seuil de taux de consommation ainsi qu'une « fenêtre d'alerte longue » et une « fenêtre d'alerte courte » sur lesquelles le taux de consommation observé sera mesuré. La fenêtre d'alerte longue est spécifiée en heures et garantit que le moniteur mesure le taux de consommation sur une période suffisamment longue pour correspondre à un problème significatif. Cela empêche le moniteur de déclencher des alertes intempestives en raison de problèmes mineurs. La courte fenêtre d'alerte est spécifiée en minutes. Elle garantit que le moniteur revient rapidement à son état normal une fois le problème résolu, en vérifiant si le taux de consommation récent est toujours supérieur au seuil. Google recommande que la fenêtre courte soit égale à 1/12 de la fenêtre longue. Cependant, vous pourrez personnaliser la fenêtre courte par programmation dans Datadog via l'API ou avec Terraform. Voici la formule complète utilisée par l'alerte de taux de consommation pour son évaluation :

$$(\text"long window error rate" / {1 - \text"SLO target"} ≥ \text"burn rate threshold") ∧ (\text"short window error rate" / {1 - \text"SLO target"} ≥ \text"burn rate threshold") = \text"ALERT"$$

## Valeurs maximales de taux de consommation {#maximum-burn-rate-values}

Comme indiqué ci-dessus, vous pouvez utiliser cette formule pour évaluer le taux de consommation observé pour la fenêtre longue et la fenêtre courte : 

$$\text"error rate" / {1 - \text"SLO target"}$$

Le taux d'erreur maximal que vous pouvez observer est de 1 (par exemple, lorsque 100 % du comportement total est un mauvais comportement pendant la période donnée). Cela signifie qu'il existe une valeur de taux de consommation maximale possible que vous pouvez utiliser dans vos alertes de taux de consommation : 

$$\text"max burn rate" = 1 / {1 - \text"SLO target"}$$

Plus votre objectif SLO est bas, plus votre valeur de taux de consommation maximale possible est basse. Si vous tentiez de définir un seuil de taux de consommation supérieur à cette valeur, il serait impossible que l'alerte se déclenche. Si vous définissez la condition d'une alerte de taux de consommation sur une valeur supérieure au maximum déterminé par la formule ci-dessus, vous demandez à l'alerte de taux de consommation de vous avertir lorsque votre SLO enregistre un taux d'erreur supérieur à 100 % (ce qui est impossible). Ainsi, pour éviter la création accidentelle d'alertes inutiles, Datadog bloque la création d'alertes de taux de consommation qui définissent une valeur de taux de consommation au-delà de leur maximum.

## Choisir des valeurs de taux de consommation {#picking-burn-rate-values}

Le choix des valeurs de taux de consommation sur lesquelles baser les alertes dépend de l'objectif et de la fenêtre temporelle utilisés par votre SLO. Lorsque vous configurez une alerte de taux de consommation, votre objectif principal doit être de définir le seuil de taux de consommation lui-même et de définir la fenêtre longue. Datadog recommande de conserver initialement la fenêtre courte à 1/12 de la fenêtre longue, comme le suggère Google, puis d'ajuster la valeur si nécessaire après avoir utilisé l'alerte. Votre taux de consommation maximal possible sera limité par la relation décrite dans la section précédente.

### Approche n° 1 : temps jusqu'à l'épuisement du budget d'erreur {#approach-1-time-to-error-budget-depletion}

Pour le seuil de taux de consommation, rappelez-vous la relation précédente :

$$\text"length of SLO target (7, 30, or 90 days)" / \text"burn rate" = \text"time until error budget is fully consumed"$$
Résolvez l'équation pour obtenir le taux de consommation et choisissez un délai avant l'épuisement total du budget d'erreur qui correspondrait à un problème significatif. 

Pour la fenêtre longue, choisissez une période pendant laquelle un taux de consommation élevé devrait être maintenu pour indiquer un problème réel plutôt qu'un problème transitoire mineur. Plus le taux de consommation que vous sélectionnez est élevé, plus la fenêtre longue avec laquelle vous devez l'associer doit être courte (afin que les problèmes de haute gravité soient détectés plus tôt).

### Approche n° 2 : consommation théorique du budget d'erreur {#approach-2-theoretical-error-budget-consumption}

Vous pouvez également envisager l'association d'un taux de consommation et d'une fenêtre longue en termes de consommation théorique du budget d'erreur :

$$\text"burn rate" = {\text"length of SLO target (in hours) " * \text" percentage of error budget consumed"} / {\text"long window (in hours) " * 100%}$$

Par exemple, pour un SLO de 7 jours, pour être alerté si la consommation théorique du budget d'erreur est de 10 % avec 1 heure comme fenêtre longue, le taux de consommation sélectionné devrait être :

$$\text"burn rate" = {7 \text"days" * 24 \text"hours" * 10% \text"error budget consumed"} / {1 \text"hour" * 100%} = 16.8$$

**Remarque :** Pour les SLO basés sur des métriques, la relation dans l'approche n° 2 extrapole le nombre total d'occurrences contenues dans la fenêtre longue sur toute la durée de l'objectif SLO. En pratique, la consommation du budget d'erreur observée ne correspondra pas exactement à cette relation, car le nombre total d'occurrences suivies par le SLO basé sur des métriques dans une fenêtre glissante différera probablement tout au long de la journée. Une alerte de taux de consommation vise à anticiper une consommation importante du budget d'erreur avant qu'elle ne se produise. Pour les SLO basés sur des moniteurs, la consommation théorique du budget d'erreur et la consommation réelle du budget d'erreur sont égales car le temps s'écoule toujours à un rythme constant. Par exemple, 60 minutes de données de moniteur sont toujours contenues dans la fenêtre d'une heure.

## Création de monitor {#monitor-creation}

1. Accédez à la [page d'état des SLO][4].
2. Créez un nouveau SLO ou modifiez-en un existant, puis cliquez sur le bouton {{< ui >}}Save and Set Alert{{< /ui >}}. Pour les SLO existants, vous pouvez également cliquer sur le bouton {{< ui >}}Set up Alerts{{< /ui >}} dans le panneau latéral des détails du SLO pour accéder directement à la configuration de l'alerte.
3. Sélectionnez l'onglet {{< ui >}}Burn Rate{{< /ui >}} dans {{< ui >}}Step 1: Setting alerting conditions{{< /ui >}}
4. Définissez une alerte pour qu'elle se déclenche lorsqu'un certain taux de consommation est mesuré pendant une fenêtre longue spécifique :
   * La valeur du taux de consommation doit être comprise dans la plage de
     $$0 < \text"burn rate" ≤ 1 / {1 - \text"SLO target"}$$
   * Datadog prend en charge une valeur maximale de 48 heures pour la fenêtre longue. Votre fenêtre longue doit être comprise dans la plage `1 hour <= long window <= 48 hours`.
   * La fenêtre courte est alors automatiquement calculée dans l'interface utilisateur selon la formule `short window = 1/12 * long window`.
   * Vous pouvez spécifier une valeur de fenêtre courte différente en utilisant l'[API ou Terraform](#api-and-terraform), mais elle doit toujours être inférieure à la fenêtre longue.
5. Ajoutez [Informations de notification][4] dans la section {{< ui >}}Configure notifications and automations{{< /ui >}}.
6. Cliquez sur le bouton {{< ui >}}Save and Exit{{< /ui >}} sur la page de configuration des SLO.

### Alerting pour les SLO avec groupes {#alerting-for-slos-with-groups}

Pour les SLO basés sur des métriques et sur des tranches horaires contenant des groupes, vous pouvez définir des alertes de taux de consommation basées sur les groupes SLO ou sur le SLO global. Si vous définissez des alertes basées sur les groupes, vous pouvez configurer l'[agrégation d'alertes][8] pour utiliser des alertes simples ou multiples. Pour les SLO basés sur des moniteurs, vous ne pouvez définir des alertes de taux de consommation que sur la base du SLO global.

### Exemples {#examples}

Vous trouverez ci-dessous des tableaux des valeurs recommandées par Datadog pour des objectifs de 7, 30 et 90 jours. 

- Ces exemples supposent un objectif de 99,9 %, mais ils sont raisonnables pour des objectifs aussi bas que 96 % (le taux de consommation maximal pour 96 % est de 25). Cependant, si vous utilisez des objectifs plus bas, vous pourriez avoir besoin de seuils plus bas, comme indiqué dans la section [Valeurs maximales de taux de consommation](#maximum-burn-rate-values) ; Datadog recommande d'utiliser [l'approche n° 2](#approach-2-theoretical-error-budget-consumption) avec une valeur plus faible pour le budget d'erreur théorique consommé ou une fenêtre longue plus grande.
- Pour les SLO basés sur des métriques, le budget d'erreur théorique consommé est calculé en extrapolant le nombre total d'occurrences observées dans la fenêtre d'alerte longue sur la durée totale de l'objectif SLO. 

Pour les objectifs de 7 jours :

| Taux de consommation | Fenêtre longue | Fenêtre courte | Budget d'erreur théorique consommé |
|---|---|---|---|
| 16,8  | 1 heure  | 5 minutes  | 10 %  |
| 5,6  | 6 heures  | 30 minutes  | 20 %  |
| 2,8  | 24 heures  | 120 minutes  | 40 %  |

Pour les objectifs de 30 jours :

| Taux de consommation | Fenêtre longue | Fenêtre courte | Budget d'erreur théorique consommé |
|---|---|---|---|
| 14,4  | 1 heure  | 5 minutes  | 2 %  |
| 6  | 6 heures  | 30 minutes  | 5 %  |
| 3  | 24 heures  | 120 minutes  | 10 %  |

Pour les objectifs de 90 jours :

| Taux de consommation | Fenêtre longue | Fenêtre courte | Budget d'erreur théorique consommé |
|---|---|---|---|
| 21,6  | 1 heure  | 5 minutes  | 1 %  |
| 10,8  | 6 heures  | 30 minutes  | 3 %  |
| 4,5  | 24 heures  | 120 minutes  | 5 %  |

**Recommandation :** Si vous constatez que votre alerte de taux de consommation est systématiquement trop instable, cela indique que vous devriez légèrement augmenter votre fenêtre courte. Notez toutefois que plus vous augmentez votre fenêtre courte, plus le moniteur sera lent à se rétablir une fois qu'un incident sera terminé.

### API et Terraform {#api-and-terraform}

Vous pouvez créer des alertes de taux de consommation de SLO en utilisant l'[endpoint de l'API create-monitor][5]. Vous trouverez ci-dessous un exemple de requête pour une alerte de taux de consommation, qui déclenche une alerte lorsqu'un taux de consommation de 14,4 est mesuré sur la dernière heure et les 5 dernières minutes. Remplacez *slo_id* par l'identifiant alphanumérique du SLO pour lequel vous souhaitez configurer une alerte de taux de consommation et remplacez *time_window* par l'une des valeurs 7d, 30d ou 90d, selon l'objectif utilisé pour configurer votre SLO :

```
burn_rate("slo_id").over("time_window").long_window("1h").short_window("5m") > 14.4
```

De plus, les alertes de taux de consommation de SLO peuvent également être créées à l'aide de la [ressource datadog_monitor dans Terraform][6]. Vous trouverez ci-dessous un exemple de fichier .tf pour configurer une alerte de taux de consommation pour un SLO basé sur des métriques en utilisant la même requête d'exemple que ci-dessus.

**Remarque :** Les alertes de taux de consommation de SLO ne sont prises en charge que dans le fournisseur Terraform v2.7.0 ou version antérieure et dans le fournisseur v2.13.0 ou version ultérieure. Les versions comprises entre v2.7.0 et v2.13.0 ne sont pas prises en charge.

```
resource "datadog_monitor" "metric-based-slo" {
    name = "SLO Burn Rate Alert Example"
    type  = "slo alert"
    
    query = <<EOT
    burn_rate("slo_id").over("time_window").long_window("1h").short_window("5m") > 14.4
    EOT

    message = "Example monitor message"
    monitor_thresholds {
      critical = 14.4
    }
    tags = ["foo:bar", "baz"]
}
```


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/service_level_objectives/metric/
[2]: /fr/service_level_objectives/monitor/
[3]: https://sre.google/workbook/alerting-on-slos/
[4]: https://app.datadoghq.com/slo
[5]: /fr/api/v1/monitors/#create-a-monitor
[6]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/monitor
[7]: /fr/service_level_objectives/time_slice
[8]: /fr/monitors/configuration/#set-alert-aggregation