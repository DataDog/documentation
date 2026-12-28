---
aliases:
- /fr/observability_pipelines/processors/integration_pipelines/
description: Utilisez le processeur Sawmill pour appliquer les pipelines d'intégration
  prêts à l'emploi de Datadog ainsi que des pipelines personnalisés dans Observability
  Pipelines, et analysez et normalisez vos logs avant de les envoyer vers vos destinations.
disable_toc: false
products:
- icon: logs
  name: Logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Processeur Sawmill
---
{{< product-availability >}}

{{< callout url="#" btn_hidden="true" header="Rejoignez la Preview !" >}}
Le processeur Sawmill est en préversion. Contactez votre responsable de compte pour demander l'accès.
{{< /callout >}}

## Présentation {#overview}

Le processeur Sawmill (anciennement processeur Integration Pipelines) apporte les pipelines de traitement de logs prêts à l'emploi de Datadog à Observability Pipelines. Utilisez-le pour analyser et normaliser les logs provenant d'intégrations, telles qu'Apache et NGINX, avant de les envoyer vers vos destinations. Vous pouvez également importer vos pipelines Log Management personnalisés dans Observability Pipelines.

<div class="alert alert-warning">Datadog déconseille l'utilisation de ce processeur lors de l'envoi de logs vers la destination Datadog Logs. Traiter les logs à la fois dans le Worker et dans Datadog revient à effectuer le travail en double et pourrait produire des résultats contradictoires. Les pipelines d'intégration de Datadog Log Management se mettent à jour automatiquement et plus fréquemment que le catalogue du Worker. La destination Datadog Logs pourrait également annuler une partie du parsing et de la normalisation effectués par le processeur.</div>

Le catalogue des pipelines d'intégration est mis à jour via les versions du Worker. Consultez [Mettre à jour le catalogue des pipelines d'intégration](#update-the-integration-pipelines-catalog) pour plus d'informations.

Pour chaque log correspondant au filtre du processeur :

1. Le Worker normalise et prétraite le log, qu'il corresponde ou non à un pipeline d'intégration. Vous pouvez configurer le prétraitement pour vos attributs de log spécifiques. Consultez [Normalisation commune](#common-normalization) et [Options de prétraitement](#preprocessing-options) pour plus d'informations.
1. Le Worker utilise le `source` du log normalisé pour le faire correspondre à un pipeline d'intégration, tel que `source:nginx` pour le pipeline NGINX.
1. Le pipeline d'intégration analyse, remappe et enrichit le log. Les logs qui ne correspondent à aucun pipeline ne passent pas par cette étape.
1. Chaque [pipeline personnalisé](#custom-pipelines) activé traite le log si celui-ci correspond à son filtre.
1. Le Worker regroupe les attributs qui ne sont pas des [attributs réservés](/logs/log_configuration/attributes_naming_convention/#reserved-attributes) sous `attributes`.

{{< img src="observability_pipelines/processors/sawmill_panel.png" alt="L'onglet Integration Pipelines du panneau Manage Sawmill, qui répertorie les pipelines activés et leurs filtres de source." style="width:100%;" >}}

**Remarques** :

- Datadog recommande vivement d'utiliser ce processeur pour analyser et normaliser les logs lors de l'envoi de logs vers des destinations Datadog Archives.
- L'activation d'un pipeline d'intégration ne signifie pas que le Worker y envoie tous les logs. L'attribut de log `source` ou `ddsource`, tel que `source:nginx`, détermine si un log correspond à un pipeline d'intégration. Assurez-vous que vos logs possèdent l'un de ces attributs.
    - Les logs du Datadog Agent envoyés au Worker comportent déjà `ddsource`.
- Les pipelines d'intégration ne prennent pas en charge le processeur GeoIP.
- Le catalogue des pipelines d'intégration inclut uniquement les pipelines prêts à l'emploi fournis avec le Worker. Pour importer des pipelines Log Management personnalisés dans Observability Pipelines, consultez [Pipelines personnalisés](#custom-pipelines).

## Configuration {#setup}

Pour configurer un processeur Sawmill :

1. Définissez une requête de filtre pour sélectionner les logs qui entrent dans le processeur. Consultez [Search Syntax][1] pour plus d'informations.
    - Seuls les logs correspondants sont normalisés et traités.
    - Tous les logs, qu'ils correspondent ou non à la requête de filtrage, sont envoyés à l'étape suivante du pipeline.
1. (Facultatif) Cliquez sur {{< ui >}}Normalization & Preprocessing{{< /ui >}} pour configurer les mappages d'attributs réservés que le Worker utilise pour le prétraitement. Consultez [Options de prétraitement](#preprocessing-options) pour plus d'informations.
1. Cliquez sur {{< ui >}}Edit{{< /ui >}} dans la ligne {{< ui >}}Integration Pipelines{{< /ui >}} pour afficher une liste des pipelines d'intégration qui ont été activés ou désactivés.
1. Dans le panneau {{< ui >}}Manage Sawmill{{< /ui >}}, activez ou désactivez les pipelines d'intégration. Lorsque le bouton {{< ui >}}Enabled{{< /ui >}} est sélectionné, la liste affiche tous les pipelines d'intégration activés.
    {{< img src="observability_pipelines/processors/integration_pipelines_enabled_disabled.png" alt="Panneau Manage Sawmill avec le bouton bascule Enabled et Disabled mis en surbrillance." style="width:100%;" >}}
    - To enable integration pipelines:
      1. Click {{< ui >}}Disabled{{< /ui >}} to see the list of disabled pipelines.
      1. Select the checkboxes for the pipelines you want to enable.
      1. Click {{< ui >}}Enable Selected{{< /ui >}}.
    - To disable integration pipelines:
      1. Click {{< ui >}}Enabled{{< /ui >}} to see the list of enabled pipelines.
      1. Select the checkboxes for the pipelines you want to disable.
      1. Click {{< ui >}}Disable Selected{{< /ui >}}.
1. (Facultatif) Cliquez sur {{< ui >}}Edit{{< /ui >}} dans la ligne {{< ui >}}Custom Pipelines{{< /ui >}} pour importer et gérer des pipelines personnalisés. Consultez [Pipelines personnalisés](#custom-pipelines) pour plus d'informations.
1. Cliquez sur {{< ui >}}Save{{< /ui >}}.
1. Si vous avez apporté des modifications aux pipelines d'intégration ou personnalisés, redéployez votre pipeline Observability Pipelines pour que les modifications prennent effet.

### Options de prétraitement {#preprocessing-options}

Le prétraitement associe les attributs de log aux attributs réservés. Chaque attribut réservé possède une liste ordonnée d'attributs de log à vérifier, et le Worker utilise la valeur du premier attribut correspondant dans la liste. Vous pouvez ajouter d'autres attributs de log à chaque liste dans les paramètres {{< ui >}}Normalization & Preprocessing{{< /ui >}}.

Par exemple, si vous ajoutez `custom_host` avant `hostname` dans la liste pour l'attribut réservé `host`, le Worker vérifie d'abord `custom_host`. Vider une liste désactive le remappage pour cet attribut réservé.

**Remarque** : si `status` n'est pas défini, il prend la valeur par défaut `info`, même lorsque la liste pour `status` est vide.

| Attribut réservé | Attributs de log par défaut, dans l'ordre                                                                                |
| ------------------ | --------------------------------------------------------------------------------------------------------------- |
| `timestamp`        | `@timestamp`, `timestamp`, `_timestamp`, `Timestamp`, `eventTime`, `date`, `published_date`, `syslog.timestamp` |
| `host`             | `host`, `hostname`, `syslog.hostname`                                                                           |
| `message`          | `message`, `msg`, `log`                                                                                         |
| `service`          | `service`, `syslog.appname`, `dd.service`                                                                       |
| `status`           | `status`, `severity`, `level`, `syslog.severity`                                                                |
| `trace_id`         | `dd.trace_id`, `contextMap.dd.trace_id`, `named_tags.dd.trace_id`, `trace_id`                                   |
| `span_id`          | `dd.span_id`, `contextMap.dd.span_id`, `named_tags.dd.span_id`, `span_id`                                       |

## Pipelines personnalisés {#custom-pipelines}

Vous pouvez importer des pipelines personnalisés créés dans [Log Management][3] dans le processeur Sawmill pour traiter vos logs. Le processeur fait d'abord correspondre les logs aux filtres de pipeline d'intégration, puis tente de les faire correspondre aux filtres de pipeline personnalisés.

Les pipelines personnalisés s'exécutent dans l'ordre dans lequel ils sont listés dans l'onglet {{< ui >}}Custom Pipelines{{< /ui >}}, de haut en bas. Chaque log est traité par tous les pipelines personnalisés activés dont il satisfait le filtre, y compris les logs précédemment traités par un pipeline d'intégration.

**Remarque** : Les pipelines personnalisés nécessitent la version 2.25.0 ou ultérieure de Worker. Mettez à niveau tous les Workers du pipeline avant de déployer des pipelines personnalisés.

<div class="alert alert-warning">Le Worker ne prend pas en charge les analyseurs GeoIP, les recherches dans les Reference Tables ou les processeurs de renseignements sur les menaces. L'importation d'un pipeline supprime tous les processeurs non pris en charge de la copie importée. La fenêtre modale d'importation indique combien de processeurs non pris en charge contient chaque pipeline.</div>

### Importer des pipelines depuis Log Management {#import-pipelines-from-log-management}

1. Dans le processeur Sawmill, cliquez sur {{< ui >}}Edit{{< /ui >}} dans la ligne {{< ui >}}Custom Pipelines{{< /ui >}}.
1. Cliquez sur {{< ui >}}Import Pipelines{{< /ui >}}.
1. Dans la fenêtre modale {{< ui >}}Import Custom Pipelines{{< /ui >}}, sélectionnez les pipelines de Log Management que vous souhaitez importer. Vous pouvez rechercher des pipelines par nom, ID ou filtre. Le bouton bascule de chaque pipeline indique si celui-ci est activé ou désactivé dans Log Management.
    {{< img src="observability_pipelines/processors/integration_pipelines_import_custom_pipelines.png" alt="La fenêtre modale Import Custom Pipelines répertoriant les pipelines de Log Management, avec trois pipelines sélectionnés pour l'importation." style="width:100%;" >}}
1. Cliquez sur {{< ui >}}Import{{< /ui >}}.
1. Cliquez sur {{< ui >}}Save{{< /ui >}}, puis redéployez votre pipeline de logs.

**Remarques** :

- L'importation d'un pipeline personnalisé en crée une copie dans le processeur. Les modifications ultérieures apportées au pipeline personnalisé dans Log Management ne sont pas synchronisées. Pour appliquer les modifications, importez à nouveau le pipeline personnalisé et redéployez votre pipeline de logs.
- La suppression d'un pipeline personnalisé du processeur n'affecte pas le pipeline d'origine dans Log Management.
- Un pipeline personnalisé importé conserve l'état activé ou désactivé qu'il avait dans Log Management.
- Un pipeline personnalisé importé conserve l'ID qu'il possède dans Log Management. La réimportation du même pipeline écrase le pipeline personnalisé existant, y compris son nom, son filtre, son état activé et ses processeurs.
- Un pipeline personnalisé cloné se voit attribuer un nouvel ID, de sorte qu'une nouvelle importation du pipeline d'origine n'écrase pas le clone.
- Un pipeline personnalisé sans filtre dans Log Management se voit attribuer le filtre `*`, qui correspond à tous les logs.

### Gérer les pipelines personnalisés {#manage-custom-pipelines}

Dans l'onglet {{< ui >}}Custom Pipelines{{< /ui >}}, vous pouvez :

- Activer ou désactiver des pipelines personnalisés. Utilisez le sélecteur {{< ui >}}Enabled{{< /ui >}} et {{< ui >}}Disabled{{< /ui >}} pour passer d'une liste à l'autre.
- Faites glisser les pipelines pour modifier leur ordre d'exécution.
- Modifiez le nom et la requête de filtre d'un pipeline. Les processeurs ne peuvent pas être modifiés dans Observability Pipelines. Pour les modifier, éditez le pipeline dans Log Management et importez-le à nouveau.
- Clonez ou supprimez un pipeline.

Après avoir effectué des modifications, cliquez sur {{< ui >}}Save{{< /ui >}}, puis redéployez votre pipeline de logs pour que les changements prennent effet.

{{< img src="observability_pipelines/processors/sawmill_custom_pipelines_tab.png" alt="L'onglet Custom Pipelines du panneau Manage Sawmill, qui répertorie deux pipelines personnalisés activés avec des poignées de réorganisation." style="width:100%;" >}}

## Dimensionnement du processeur {#cpu-sizing}

Le processeur Sawmill consomme beaucoup de ressources processeur. Utilisez **10 000 événements par seconde par processeur virtuel (vCPU)** comme estimation de départ prudente, puis dimensionnez les Workers en utilisant des logs d'exemple et des pipelines activés.

L'utilisation du processeur dépend de :

- La proportion de logs qui correspondent à un pipeline d'intégration activé.
- La quantité de traitement requise par le pipeline d'intégration. Par exemple, les analyseurs Grok, User-Agent et URL nécessitent généralement plus de traitement que les remappeurs.
- La surcharge de traitement liée à la normalisation de chaque log correspondant au filtre du processeur, y compris les logs sans pipeline d'intégration correspondant.

L'activation de davantage de pipelines d'intégration n'augmente pas nécessairement la surcharge de traitement par événement, car le Worker achemine chaque log en fonction de son attribut `source` ou `ddsource`. Il n'envoie pas les logs via tous les pipelines d'intégration activés. Utilisez le filtre du processeur pour cibler des logs spécifiques lorsque cela est approprié, et prévoyez une marge de manœuvre CPU pour les pics de trafic.

## Normalisation courante {#common-normalization}

Le Worker normalise chaque log qui correspond au filtre du processeur, même si le log ne correspond pas à un pipeline d'intégration. Le processus de normalisation :

- Analyse les objets JSON dans `message` et en extrait les champs. Par exemple, ce log :
  ```json
  {
    "message": "{\"message\":\"request complete\",\"http.status_code\":200}"
  }
  ```
  est normalisé en :
  ```json
  {
    "message": "request complete",
    "attributes": {
      "http": {
        "status_code": 200
      }
    }
  }
  ```
    In this example, the Worker:
    - Parses the JSON in `message`.
    - Expands the dotted key `http.status_code` into a nested object.
    - Moves the non-reserved `http` attribute under `attributes`.
- Mappe les attributs de log vers des attributs réservés tels que `timestamp`, `host`, `service`, `message`, `status`, `trace_id` et `span_id`. Par exemple, `hostname` peut remplir `host` et `level` peut remplir `status`. Consultez [Options de prétraitement](#preprocessing-options) pour plus d'informations.
- Résout la source du log avant de sélectionner un pipeline d'intégration.

## Mettre à jour le catalogue des pipelines d'intégration {#update-the-integration-pipelines-catalog}

Le catalogue des pipelines d'intégration du Worker est mis à jour uniquement via les nouvelles versions du Worker. Vous devez mettre à niveau votre Worker pour recevoir les mises à jour du catalogue.

Tous les pipelines d'intégration disponibles sont activés par défaut lorsque vous ajoutez et déployez pour la première fois un processeur Sawmill. Cependant, les pipelines d'intégration introduits dans les versions ultérieures du Worker ne sont **pas** automatiquement activés pour les processeurs existants. Vous devez les activer manuellement.

## Métriques de santé {#health-metrics}

Consultez [Métriques du tampon du processeur][2] pour plus d'informations sur les métriques émises par tous les processeurs. Pour filtrer ou grouper par ce processeur, utilisez `component_type:integration_pipelines`.

### Métriques Sawmill {#sawmill-metrics}

Le processeur Sawmill émet les métriques suivantes pour chaque pipeline d'intégration et pipeline personnalisé.

Événements ingérés
: **Métrique**: `pipelines.sawmill_ingested_events_total`
: **Description**: Le nombre d'événements traités par un pipeline.

Octets d'événements ingérés
: **Métrique** : `pipelines.sawmill_ingested_event_bytes_total`
: **Description** : La taille en octets des événements traités par un pipeline. La taille est mesurée lorsque l'événement entre dans le processeur, avant le prétraitement.

En plus des [tags de composant][4], les métriques Sawmill possèdent les tags suivants :

- `sawmill_pipeline_id` : L'ID du pipeline d'intégration, tel que `apache`, ou du pipeline personnalisé. **Remarque** : Les valeurs des tags sont en minuscules, filtrez donc sur des ID en minuscules.
- `sawmill_pipeline_name` : Le nom du pipeline, lorsqu'il en a un.
- `is_transformed` : `true` si le pipeline a modifié l'événement, `false` sinon.
    - Utilisez `is_transformed:true` pour voir les événements ou les octets qu'un pipeline a modifiés. Comparez la valeur avec le total pour voir quelle quantité de données le pipeline traite.

Par exemple, utilisez la requête suivante dans [Metrics Explorer][5] ou un [graphique de dashboard][6] pour voir le nombre d'événements que chaque pipeline d'intégration ou personnalisé dans un processeur Sawmill a modifiés :

```text
sum:pipelines.sawmill_ingested_events_total{component_id:<COMPONENT_ID>, is_transformed:true} by {sawmill_pipeline_id}.as_count()
```
Remplacez les espaces réservés `<COMPONENT_ID>` suivants par l'ID du processeur Sawmill.


[1]: /fr/observability_pipelines/search_syntax/logs/
[2]: /fr/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/?tab=processors#buffer
[3]: /fr/logs/log_configuration/pipelines/
[4]: /fr/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[5]: /fr/metrics/explorer/
[6]: /fr/dashboards/widgets/types/