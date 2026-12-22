---
description: Découvrez comment l'Observability Pipelines Worker détecte les anomalies
  dans les logs.
disable_toc: false
products:
- icon: logs
  name: Logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Détection d'anomalies de logs
---
{{< product-availability >}}

{{< callout url="#" btn_hidden="true" header="Rejoignez la Preview !">}}
La détection d'anomalies de logs est en Preview. Contactez votre responsable de compte pour demander l'accès.
{{< /callout >}}

## Présentation {#overview}

L'Observability Pipelines Worker peut détecter des anomalies dans les logs envoyés vers vos destinations. Le Worker détecte deux types d'anomalies :

- Nouveaux modèles de logs avec un statut d'avertissement ou d'erreur
- Augmentation soudaine des logs avec un statut d'avertissement ou d'erreur

Le Worker recherche ces anomalies une fois que les logs ont traversé tous les processeurs, mais avant qu'ils ne soient envoyés vers leurs destinations. La détection d'anomalies vous offre une vue agrégée de vos anomalies afin que vous puissiez agir en conséquence. Par exemple, si vous voyez un grand nombre de logs `status:warn` agrégés, vous pouvez ajouter un [Sample processor][1] pour échantillonner ces logs avant qu'ils ne soient envoyés vers votre destination.

**Remarque** : La détection d'anomalies de logs est disponible pour les versions 2.25.0 et ultérieures du Worker.

## Comment les anomalies sont détectées {#how-anomalies-are-detected}

Le Worker envoie les données suivantes à Datadog :

- **Signatures de logs** : représentations tokenisées de vos logs qui décrivent leur structure, sans inclure les données de log réelles.
- **Logs d'exemple** : un log d'exemple pour chaque [modèle de log](#how-logs-are-grouped-by-patterns), envoyé chaque minute. Contrairement aux signatures, les logs d'exemple incluent des données de log.

Datadog regroupe les logs en modèles pour déterminer les comportements anormaux. Pour plus de détails, consultez la section [Comment les logs sont regroupés par modèles](#how-logs-are-grouped-by-patterns).

**Remarque** : lorsque vous envoyez des logs depuis un nouveau service ou vers un nouveau pipeline, Datadog établit d'abord une ligne de base ; il peut donc falloir jusqu'à 24 heures pour détecter la première anomalie.

### Comment les logs sont regroupés par modèles {#how-logs-are-grouped-by-patterns}

Les logs ont le même modèle s'ils ont les mêmes valeurs pour les éléments suivants :

- La signature (le champ `message` tokenisé)
- `env`
- `source`
- `service`
- `status`
- ID de pipeline
- Destination

Par exemple, si les mêmes logs sont envoyés vers deux destinations, ils forment deux modèles distincts.

### Statuts d'anomalie {#anomaly-statuses}

Chaque anomalie possède l'un des statuts suivants :

- {{< ui >}}Ongoing{{< /ui >}} : le Worker reçoit toujours des logs avec les modèles anormaux.
- {{< ui >}}Resolved{{< /ui >}} : le Worker n'a pas reçu de logs avec les modèles anormaux pendant 10 minutes.
- {{< ui >}}Expired{{< /ui >}} : l'anomalie était au statut {{< ui >}}Ongoing{{< /ui >}} pendant plus de 48 heures sans aucune action entreprise, comme l'ajout d'un [Sample processor][1]. Les logs avec ces modèles ne sont plus considérés comme anormaux.

## Activer la détection d'anomalies de logs {#enable-log-anomaly-detection}

Pour activer la détection d'anomalies de logs :

1. Accédez à [Observability Pipelines][2].
1. Sélectionnez votre pipeline.
1. Cliquez sur la roue dentée en haut à droite de la page de votre pipeline et sélectionnez {{< ui >}}Pipeline Settings{{< /ui >}}.
1. Activez {{< ui >}}Anomaly Detection{{< /ui >}}.
1. Cliquez sur {{< ui >}}Done{{< /ui >}} et redéployez votre pipeline pour que les modifications prennent effet.

## Afficher les anomalies de logs {#view-log-anomalies}

Pour afficher les anomalies de logs :

1. Accédez à [Observability Pipelines][2].
1. Développez {{< ui >}}Watchdog Insights{{< /ui >}}.
1. Cliquez sur une anomalie dans la liste pour ouvrir le panneau latéral et afficher les détails, tels que le nombre de logs d'erreur.

### Afficher les modèles pour les logs envoyés à la destination Datadog Logs {#view-patterns-for-logs-sent-to-the-datadog-logs-destination}

Pour les logs envoyés à la destination Datadog Logs et [indexés][3] dans Datadog, vous pouvez voir une répartition visuelle des modèles de logs trouvés. Pour afficher les modèles :

1. Dans le panneau latéral des anomalies, accédez à la section {{< ui >}}Next steps{{< /ui >}} pour voir la liste des modèles.
1. Dans la colonne {{< ui >}}Message{{< /ui >}}, survolez une valeur agrégée pour ouvrir {{< ui >}}Distribution of values by Pattern Inspector{{< /ui >}} et prévisualiser une distribution de ses valeurs.
1. Cliquez sur un modèle pour voir une liste d'exemples de logs.

{{< img src="observability_pipelines/log_anomaly_detection/pattern_distribution.png" alt="La section Next steps affichant une liste de modèles de logs et une distribution des valeurs pour une valeur agrégée mise en surbrillance." style="width:100%;" >}}

[1]: /fr/observability_pipelines/processors/sample/
[2]: https://app.datadoghq.com/observability-pipelines
[3]: /fr/logs/log_configuration/indexes/