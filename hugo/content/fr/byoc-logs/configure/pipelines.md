---
aliases:
- /fr/cloudprem/configure/processing/
- /fr/cloudprem/configure/pipelines/
description: Apprendre à configurer vos pipelines de traitement dans BYOC for Logs
further_reading:
- link: /byoc-logs/architecture/
  tag: Documentation
  text: En savoir plus sur l'architecture de BYOC for Logs
- link: /byoc-logs/troubleshooting/
  tag: Documentation
  text: Dépannage
title: Configuration du traitement
---
## Présentation {#overview}

BYOC (Bring Your Own Cloud) for Logs inclut une fonctionnalité de traitement qui vous permet d'analyser et d'enrichir les logs. Il analyse automatiquement les logs au format JSON. Vous pouvez définir des pipelines et des processeurs pour extraire des informations ou des attributs significatifs à partir de texte semi-structuré, qui peuvent ensuite être utilisés pour des agrégations.

<div class="alert alert-info">Les pipelines et processeurs BYOC sont conçus pour correspondre aux capacités des <a href="/logs/log_configuration/pipelines/?tab=source">pipelines et processeurs de logs basés sur le cloud</a> de Datadog. </div>

Pour obtenir une liste des processeurs pris en charge et non pris en charge, consultez [Compatibilité avec les pipelines basés sur le cloud](#compatibility-with-cloud-based-pipelines).

Vous pouvez configurer des pipelines de traitement de logs à l'aide d'un fichier JSON qui respecte le même format que les configurations de pipeline Datadog.

## Configuration du traitement {#setting-up-processing}

1. (Facultatif) Si vous disposez déjà de pipelines cloud dans Datadog, vous pouvez récupérer la configuration à l'aide de l'[Logs Pipelines API][2] :

   ```bash
   curl -X GET "https://api.datadoghq.com/api/v1/logs/config/pipelines" \
    -H "Accept: application/json" \
    -H "DD-API-KEY: ${DD_API_KEY}" \
    -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" > pipelines-config.json
   ```

Ce fichier JSON peut être utilisé directement avec BYOC.

2. Pour définir la configuration dans le chart Helm, indiquez le chemin d'accès à votre fichier de configuration JSON à l'aide du paramètre `pipelinesConfig` dans le chart Helm BYOC :

   ```bash
   helm repo update
   helm upgrade <RELEASE_NAME> -n <NAMESPACE_NAME> --set-file pipelinesConfig=./pipelines-config.json -f datadog-values.yaml
   ```

   BYOC enregistre un message d'information (`Successfully read pipeline config file`) lorsqu'il lit correctement le fichier de configuration. Tous les processeurs définis dans le fichier qui ne sont pas pris en charge par BYOC sont ignorés au démarrage.
   **Remarque** : Helm impose une limite de taille de 1 Mo au fichier de configuration en raison de son stockage etcd sous-jacent.

## Format du fichier de configuration {#configuration-file-format}

La configuration est un tableau JSON, où chaque élément représente un processeur ou un pipeline imbriqué.

L'ordre des éléments dans le tableau définit l'ordre d'exécution séquentiel des processeurs.  La structure correspond à la sortie de l'endpoint `api/v1/logs/config/pipelines` de la Datadog API.


```json
[
  {
    // processor1 details
  },
  {
    // processor2 details
  }
]
```

```json
[
  {
    "type": "pipeline",
    "id": "U73LOMZ9QG2iM-04OcXypA",
    "name": "cluster agent logs parsing",
    "enabled": true,
    "filter": {
      "query": "service:cluster-agent"
    },
    "processors": [
      {
        "type": "grok-parser",
        "id": "xn2WAzysQ1asaasdfakjf",
        "enabled": true,
        "grok": {
          "supportRules": "",
          "matchRules": "agent_rule %{date(\"yyyy-MM-dd HH:mm:ss z\"):timestamp} \\| %{notSpace:agent} \\| %{word:level} \\| \\(%{notSpace:filename}:%{number:lineno} in %{word:process}\\) \\|( %{data::keyvalue(\":\")} \\|)?( - \\|)?( \\(%{notSpace:pyFilename}:%{number:pyLineno}\\) \\|)?%{data}\nagent_rule_pre_611 %{date(\"yyyy-MM-dd HH:mm:ss z\"):timestamp} \\| %{word:level} \\| \\(%{notSpace:filename}:%{number:lineno} in %{word:process}\\)%{data}\njmxfetch_rule     %{date(\"yyyy-MM-dd HH:mm:ss z\"):timestamp} \\| %{notSpace:agent} \\| %{word:level}\\s+\\| %{word:class} \\| %{data}"
        }
      },
      {
        "id": "xnsd5oanXq2893utcsQ",
        "type": "status-remapper",
        "enabled": true,
        "sources": ["level"]
      },
      {
        "type": "date-remapper",
        "id": "xn2WAzysQ1asdjJsb9dfb",
        "enabled": true,
        "sources": ["timestamp"]
      }
    ]
  }
]
```

## Compatibilité avec les pipelines basés sur le cloud {#compatibility-with-cloud-based-pipelines}

Le traitement BYOC est conçu pour s'aligner étroitement sur [Datadog Log Management][3] basé sur le cloud, permettant l'utilisation directe des configurations de pipelines de logs existantes. Il y parvient en ignorant les processeurs inconnus ou non pris en charge. Cependant, certaines différences existent :
- Certaines requêtes de filtre ne peuvent pas être analysées, comme les filtres avec des caractères génériques combinés (par exemple, `@data.message:+*`).
- Le filtre sur `message` a un comportement de correspondance différent (il affecte également le processeur de catégories).
- BYOC utilise une expression régulière pour rechercher le mot, mais devrait découper le texte en jetons et essayer de les faire correspondre. Les phrases sont également ignorées.
- Les Groks utilisent des expressions régulières en interne. Les moteurs d'expressions régulières peuvent avoir un comportement de correspondance légèrement différent.
- Certains modèles grok ne peuvent pas être analysés (par exemple, `%{?>notSpace:db.severity}`).

Les processeurs ignorés apparaissent sous forme d'avertissement dans les logs de l'indexeur.

### Processeurs pris en charge : {#supported-processors}
- attribute-remapper
- category-processor
- date-remapper
- grok-parser (compatibilité limitée)
- message-remapper
- pipeline
- service-remapper
- status-remapper
- string-builder-processor
- trace-id-remapper

### Processeurs non pris en charge : {#unsupported-processors}
- arithmetic-processor
- geo-ip-parser
- lookup-processor
- url-parser
- user-agent-parser

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/logs/log_configuration/pipelines/?tab=source
[2]: /fr/api/latest/logs-pipelines/#get-all-pipelines
[3]: /fr/logs/log_configuration/processors/