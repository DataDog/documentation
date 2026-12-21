---
description: Comprenez comment fonctionne le modèle de détection d'anomalies pour
  les moniteurs Data Observability, y compris l'entraînement, les états du modèle,
  la saisonnalité, les comportements spécifiques aux métriques et l'examen par IA
  des points signalés.
further_reading:
- link: /data_observability/quality_monitoring/
  tag: Documentation
  text: Quality Monitoring
- link: /monitors/types/data_observability/
  tag: Documentation
  text: Monitor Data Observability
title: Détection d'anomalies pour les monitors Data Observability
---
**Remarque** : Cette page s'applique uniquement aux monitors Data Observability basés sur les anomalies. Si votre moniteur utilise la méthode de détection {{< ui >}}Thresholds{{< /ui >}}, ce contenu ne s'applique pas.

## Présentation {#overview}

Par défaut, les [monitors Data Observability][1] utilisent un modèle de détection d'anomalies adapté aux modèles courants dans les métriques de qualité des données, tels que la fraîcheur du tableau et le nombre de lignes.

Le modèle apprend de l'historique de la métrique pour définir les limites attendues. Lorsqu'une valeur observée sort de ces limites, un examinateur IA vérifie le point. Le moniteur alerte, sauf si l'examinateur constate que la valeur correspond au comportement normal de la métrique. Pour plus de détails, consultez la section [Examen par IA des points signalés](#ai-review-of-flagged-points).

## Période d'entraînement {#training-period}

Lorsque vous créez un monitor de détection d'anomalies, il entre dans une période d'entraînement. Pendant l'entraînement, le monitor collecte des valeurs historiques pour apprendre le comportement de référence de la métrique. Il ne déclenche pas d'alertes pendant cette période et le graphique du monitor apparaît en bleu.

L'entraînement prend généralement de 3 à 7 jours pour un moniteur qui s'exécute plus d'une fois par jour. Un moniteur qui s'exécute une fois par jour s'entraîne généralement pendant 9 jours. Comme de nombreux pipelines de données se comportent différemment le week-end, le modèle doit observer le comportement en semaine et le week-end. Un moniteur quitte la phase d'entraînement lorsqu'il remplit les deux conditions suivantes :

- Au moins neuf évaluations sur au moins 3 jours
- Un week-end complet et un jour de semaine complet d'évaluations, ou plus de 7 jours d'historique

Certains moniteurs suivent des règles différentes :

- **Freshness** : Le moniteur reste en phase d'entraînement jusqu'à ce qu'il observe au moins une mise à jour du tableau. S'il n'a observé qu'une seule mise à jour, il poursuit son entraînement jusqu'à ce que le temps écoulé depuis le dernier rafraîchissement atteigne trois fois la fraîcheur maximale observée avant cette mise à jour.
- **Row Count** : Si le moniteur devait quitter la phase d'entraînement le lundi mais que le nombre de lignes est stable, le moniteur reste en phase d'entraînement jusqu'à ce que le nombre change ou que le lundi se termine (UTC). Cela évite les fausses alertes pour les tableaux qui ne sont pas mis à jour pendant le week-end.
- **Custom SQL (Default model type)** : Le moniteur reste en phase d'entraînement jusqu'à ce qu'il dispose d'au moins 7 jours d'historique.
- **Job duration** : Chaque job reste en phase d'entraînement jusqu'à ce qu'il ait au moins cinq exécutions terminées sur au moins 1 jour. Il nécessite également une journée complète d'exécutions un jour de semaine (du lundi au vendredi), ou plus de 7 jours d'historique. Il n'attend pas le week-end.

Une fois l'entraînement terminé, le monitor peut déclencher des alertes. Le graphique montre les valeurs observées au fil du temps, avec des limites au-dessus et au-dessous de la ligne sous forme de zone ombrée indiquant les valeurs attendues. La couleur indique l'état actuel :

| Couleur | État | Description |
|-------|-------|-------------|
| Bleu | Entraînement | Le monitor apprend le comportement de référence. Aucune alerte n'est déclenchée. |
| Vert | Normal | La valeur observée se situe dans les limites attendues. |
| Rouge | Alerting | La valeur observée se situe en dehors des limites attendues. |

{{< img src="data_observability/anomaly_detection/training_normal_alerting_states.png" alt="Graphique du moniteur avec l'entraînement en bleu, les valeurs à l'intérieur des limites ombrées en vert, et une chute en dessous des limites en rouge." style="width:80%;" >}}

## État d'alerte {#alert-state}

Lorsqu'une anomalie est détectée, le modèle reste en état d'alerte jusqu'à ce que la valeur observée revienne aux limites attendues initiales ou que l'anomalie ait persisté assez longtemps pour que le modèle la considère comme un nouvel état normal. Pour résoudre manuellement le monitor et le ramener à l'état normal, utilisez [annotations][2].

## Comportement spécifique à la métrique {#metric-specific-behavior}

Le modèle fonctionne différemment selon les métriques :

### Fraîcheur {#freshness}

Les monitors de fraîcheur déclenchent une alerte lorsque le temps écoulé depuis la dernière actualisation est plus long que prévu, sur la base des modèles de mise à jour historiques. Le modèle ajoute une petite marge à la limite supérieure pour éviter de déclencher une alerte en cas de retards mineurs.

### Nombre de lignes {#row-count}

Les monitors de nombre de lignes déclenchent une alerte non seulement en cas de changement inhabituel, mais aussi lorsque le nombre de lignes stagne, ce qui signifie qu'il n'a pas changé depuis plus longtemps que la normale. Un nombre de lignes bloqué peut indiquer un pipeline défectueux.

### Pourcentage (tel que la nullité et l'unicité) {#percentage-such-as-nullness-and-uniqueness}

Les métriques de pourcentage sont mises à l'échelle de 0 à 100. Si la métrique n'a jamais été égale à 0 ou 100, un changement vers ces valeurs déclenche une alerte.

<!-- vale Datadog.headings = NO -->

### Custom SQL {#custom-sql}

<!-- vale Datadog.headings = YES -->

Pour les moniteurs Custom SQL, sélectionnez un type de modèle pour votre métrique : {{< ui >}}Freshness{{< /ui >}}, {{< ui >}}Percentage{{< /ui >}} ou {{< ui >}}Default{{< /ui >}}. Le modèle {{< ui >}}Default{{< /ui >}} déduit la plage à partir de l'historique de la métrique. Par exemple, si une métrique personnalisée n'a jamais renvoyé de valeur négative, le modèle limite la borne inférieure à 0.

## Saisonnalité {#seasonality}

Le modèle s'ajuste aux schémas saisonniers, aux tendances et aux annotations passées. Par exemple, si une métrique chute systématiquement le dimanche, le modèle traite les valeurs plus faibles du dimanche comme normales plutôt que comme anormales.

Le modèle détecte les schémas saisonniers suivants. La quantité d'historique qu'il utilise dépend du schéma :

| Schéma | Description | Historique utilisé |
|---------|-------------|--------------|
| Heure de la journée | Métriques qui suivent des modèles intrajournaliers, comme un nombre de lignes plus élevé pendant les heures de bureau. | Le dernier mois environ |
| Heure de la semaine | Métriques avec des modèles cohérents sur une semaine complète avec une granularité horaire. | Les 3 derniers mois environ |
| Jour de la semaine | Métriques qui diffèrent selon les jours de la semaine, comme une activité plus faible le dimanche. | Les 3 derniers mois environ |
| Jour du mois | Métriques avec des modèles récurrents liés au mois civil, comme des pics de fin de mois. | Jusqu'à 400 jours |

Tous les modèles saisonniers ne sont pas disponibles pour tous les types de métriques. Le modèle nécessite au moins deux cycles complets d'historique normal pour détecter un schéma, et le détecte généralement après trois cycles ou plus. Par exemple, un schéma hebdomadaire nécessite au moins deux semaines d'historique, et le modèle le détecte généralement après trois semaines.

## Tendances {#trends}

Le modèle prend en compte si une métrique augmente ou diminue au fil du temps. Pour une métrique qui ajoute systématiquement des lignes chaque semaine, le modèle ajuste les attentes en fonction de la direction et du taux de changement plutôt que de traiter la croissance comme une anomalie.

## Annotations {#annotations}

Les annotations vous permettent de réentraîner immédiatement le modèle lorsqu'il classifie mal un point, soit en manquant une alerte, soit en générant une fausse alerte. Comme les attentes en matière de qualité des données sont souvent spécifiques à chaque métrique, les annotations sont le principal moyen d'adapter le modèle aux besoins de votre équipe.

Les annotations ont deux effets :
- **Correction de l'état actuel** : Marquer un point signalé comme attendu fait passer le monitor de l'état d'alerte à l'état normal lors de l'observation suivante, afin qu'il puisse ensuite alerter sur de nouvelles anomalies.
- **Façonnage des prédictions futures** : Le modèle utilise les points annotés pour ajuster les limites futures, de sorte que les retours améliorent immédiatement la précision.

Consultez [Annoter les limites][2] sur la page du monitor Data Observability pour connaître les types d'annotations disponibles et savoir comment les appliquer.

## Configuration du modèle {#model-configuration}

Les [paramètres de configuration du modèle][3] modifient la façon dont le modèle définit les limites :

- {{< ui >}}Sensitivity{{< /ui >}} ajuste la largeur des limites que le modèle calcule. La valeur par défaut est `3`, et la plage est comprise entre `0.1` et `6`. Déplacez le curseur vers {{< ui >}}More alerts{{< /ui >}} pour resserrer les limites, ou vers {{< ui >}}Fewer alerts{{< /ui >}} pour les élargir.
- {{< ui >}}Minimum upper bound size{{< /ui >}} et {{< ui >}}Minimum lower bound size{{< /ui >}} définissent la plus petite distance entre la valeur prédite et chaque limite. Le modèle peut toujours définir des limites plus larges. Saisissez des valeurs dans les unités propres à la métrique, telles que des lignes pour le nombre de lignes, des points de pourcentage pour la nullité ou des nanosecondes pour la durée du job. Pour les métriques entières telles que le nombre de lignes, le modèle arrondit la valeur à l'entier supérieur. Pour les moniteurs de fraîcheur, la taille minimale de la limite inférieure ne contrôle pas la limite inférieure.
- {{< ui >}}Model Instructions{{< /ui >}} informent l'examinateur IA, qui les lit lorsqu'une valeur se situe en dehors des limites. Consultez la section [Instructions du modèle](#model-instructions).
- {{< ui >}}Alert after N consecutive anomalies{{< /ui >}} définit le nombre de points signalés consécutifs nécessaires avant que le moniteur n'alerte.

## Examen par IA des points signalés {#ai-review-of-flagged-points}

Les moniteurs qui utilisent la méthode de détection {{< ui >}}Anomalies{{< /ui >}} envoient chaque point nouvellement signalé à un examinateur IA avant d'alerter.

L'examinateur réanalyse l'historique de la métrique. Il compare la valeur signalée avec le comportement antérieur dans le même contexte, comme la même heure ou le même jour de la semaine. L'examen aboutit à l'un des résultats suivants :

- Si l'examinateur trouve des périodes antérieures qui correspondent au schéma et au moment où la valeur signalée apparaît, il rejette le point et le moniteur n'alerte pas. Le moniteur élargit les limites à ce point pour inclure la valeur observée.
- Si l'examinateur ne rejette pas le point, le moniteur alerte comme d'habitude. L'examinateur n'examine pas les points ultérieurs de la même anomalie.

L'examinateur ne peut rejeter que les points signalés. Il ne resserre pas les limites et ne déclenche pas d'alertes. Pour recevoir des alertes sur les valeurs qui se situent dans les limites, ajustez {{< ui >}}Sensitivity{{< /ui >}} ou annotez les limites avec {{< ui >}}Missed alert{{< /ui >}}.


### Instructions du modèle {#model-instructions}

Les {{< ui >}}Model Instructions{{< /ui >}} font partie des [paramètres de configuration du modèle][3] et fournissent à l'examinateur un contexte en langage clair sur le comportement attendu, tel que `Don't alert on large increases during US holidays`. L'examinateur ne les lit que pour les points signalés :

- Si les instructions décrivent le point signalé comme étant attendu, l'examinateur le rejette, même lorsque l'historique de la métrique ne justifie pas à lui seul un rejet.
- Les instructions qui nomment des tableaux, des colonnes ou des valeurs de groupe spécifiques ne s'appliquent qu'aux séries qui leur correspondent.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/monitors/types/data_observability/
[2]: /fr/monitors/types/data_observability/#annotate-bounds
[3]: /fr/monitors/types/data_observability/#model-configuration