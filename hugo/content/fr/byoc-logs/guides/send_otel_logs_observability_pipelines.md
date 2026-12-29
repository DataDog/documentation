---
aliases:
- /fr/cloudprem/guides/send_otel_logs_observability_pipelines/
description: Envoyer des logs OpenTelemetry via Observability Pipelines vers BYOC
  for Logs en moins de 5 minutes
further_reading:
- link: /byoc-logs/quickstart/
  tag: Documentation
  text: Démarrage rapide de BYOC for Logs
- link: /observability_pipelines/sources/opentelemetry/
  tag: Documentation
  text: Source OpenTelemetry pour Observability Pipelines
- link: /byoc-logs/ingest/observability_pipelines/
  tag: Documentation
  text: Envoyer des logs vers BYOC for Logs avec Observability Pipelines
title: Envoyer des logs OpenTelemetry avec Observability Pipelines
---
## Présentation {#overview}

BYOC (Bring Your Own Cloud) for Logs prend en charge l'ingestion de logs à partir de collecteurs OTEL en utilisant Observability Pipelines comme couche d'ingestion. Ce guide fournit des instructions étape par étape pour connecter les logs OTEL à BYOC, sans perturber votre configuration OTEL existante.

À la fin de ce guide, vous serez en mesure de :
1. [Démarrer BYOC localement](#step-1-start-byoc-logs).
2. [Créer un pipeline Observability Pipelines avec un processeur personnalisé pour ajouter des tags](#step-2-create-an-observability-pipeline-with-the-api).
3. [Exécuter l'Observability Pipelines Worker](#step-3-run-the-observability-pipelines-worker).
4. [Envoyer des logs OpenTelemetry en utilisant le SDK Python](#step-4-send-opentelemetry-logs-using-the-python-sdk).
5. [Afficher les logs tagués dans Datadog](#step-5-view-tagged-logs-in-datadog).

## Prérequis {#prerequisites}

- Accès BYOC. Contactez l'équipe chargée de votre compte Datadog pour demander l'accès.
- **Clé d'API Datadog** : [Obtenez votre clé d'API][2].
- **Clé d'application Datadog** : [Obtenez votre clé d'application][3].
- **Docker** : [Installez Docker][4].
- **Python 3 et pip** : pour envoyer des logs OTLP de test.

## Étape 1 : Démarrer BYOC {#step-1-start-byoc-logs}

Démarrez une instance BYOC locale. Remplacez `<YOUR_API_KEY>` par votre clé d'API Datadog :

```shell
export DD_API_KEY="<YOUR_API_KEY>"
export DD_SITE="datadoghq.com"

docker run -d \
  --name byoc-logs \
  -v $(pwd)/qwdata:/quickwit/qwdata \
  -e DD_SITE=${DD_SITE} \
  -e DD_API_KEY=${DD_API_KEY} \
  -p 127.0.0.1:7280:7280 \
  datadog/cloudprem run
```

## Étape 2 : Créer un pipeline Observability Pipelines avec l'API {#step-2-create-an-observability-pipeline-with-the-api}

Créez un pipeline avec une source OpenTelemetry, un processeur de filtrage et une destination BYOC for Logs. Remplacez `<YOUR_APP_KEY>` par votre clé d'application Datadog :

```shell
export DD_APP_KEY="<YOUR_APP_KEY>"

curl -s -X POST "https://api.${DD_SITE}/api/v2/obs-pipelines/pipelines" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  -d '{
    "data": {
      "attributes": {
        "name": "OTEL to BYOC Pipeline",
        "config": {
          "sources": [
            {
              "id": "otel-source",
              "type": "opentelemetry"
            }
          ],
          "processor_groups": [
            {
              "id": "main-processors",
              "enabled": true,
              "include": "*",
              "inputs": ["otel-source"],
              "processors": [
                {
                  "id": "add-tags",
                  "display_name": "Add tags",
                  "enabled": true,
                  "type": "custom_processor",
                  "include": "*",
                  "remaps": [
                    {
                      "drop_on_error": false,
                      "enabled": true,
                      "include": "*",
                      "name": "ddtags",
                      "source": ".ddtags = [\"pipeline:observability-pipelines\", \"source:opentelemetry\"]"
                    }
                  ]
                }
              ]
            }
          ],
          "destinations": [
            {
              "id": "cloudprem-dest",
              "type": "cloud_prem",
              "inputs": ["main-processors"]
            }
          ]
        }
      },
      "type": "pipelines"
    }
  }' | jq -r '.data.id'
```

Cette commande renvoie le `pipeline_id`. Enregistrez-le pour l'étape suivante.

**Remarque** : le processeur personnalisé ajoute un champ `ddtags` avec des tags personnalisés à tous les logs via la configuration `remaps`.

## Étape 3 : Exécuter l'Observability Pipelines Worker {#step-3-run-the-observability-pipelines-worker}

Démarrez l'Observability Pipelines Worker à l'aide de Docker. Remplacez `<PIPELINE_ID>` par l'ID de l'étape 2 :

```shell
export PIPELINE_ID="<PIPELINE_ID>"

docker run -d \
  --name opw \
  -p 4317:4317 \
  -p 4318:4318 \
  -e DD_API_KEY=${DD_API_KEY} \
  -e DD_SITE=${DD_SITE} \
  -e DD_OP_PIPELINE_ID=${PIPELINE_ID} \
  -e DD_OP_SOURCE_OTEL_GRPC_ADDRESS="0.0.0.0:4317" \
  -e DD_OP_SOURCE_OTEL_HTTP_ADDRESS="0.0.0.0:4318" \
  -e DD_OP_DESTINATION_CLOUDPREM_ENDPOINT_URL="http://host.docker.internal:7280" \
  datadog/observability-pipelines-worker run
```

**Remarques** :
- Le Worker expose le port 4318 pour HTTP et 4317 pour gRPC.
- Sur macOS/Windows, utilisez `host.docker.internal` pour vous connecter à BYOC sur le host.
- Sur Linux, utilisez `--network host` à la place des options `-p` et `http://localhost:7280` pour l'endpoint.

{{< img src="/cloudprem/guides/otel-op-cloudprem/op-config.png" alt="La configuration d'Observability Pipelines" style="width:100%;" >}}

## Étape 4 : Envoyer des logs via Observability Pipelines {#step-4-send-logs-through-observability-pipelines}

Installez le SDK OpenTelemetry et envoyez un log de test à l'Observability Pipelines Worker :

```shell
pip install opentelemetry-api opentelemetry-sdk opentelemetry-exporter-otlp-proto-http

python3 -c "
import time, logging
from opentelemetry.sdk._logs import LoggerProvider, LoggingHandler
from opentelemetry.sdk._logs.export import BatchLogRecordProcessor
from opentelemetry.exporter.otlp.proto.http._log_exporter import OTLPLogExporter
from opentelemetry.sdk.resources import Resource

exporter = OTLPLogExporter(endpoint='http://localhost:4318/v1/logs')
resource = Resource.create({'service.name': 'otel-demo'})
log_provider = LoggerProvider(resource=resource)
log_provider.add_log_record_processor(BatchLogRecordProcessor(exporter))
handler = LoggingHandler(logger_provider=log_provider)
logging.getLogger().addHandler(handler)
logging.getLogger().setLevel(logging.INFO)
logging.info('Hello from OpenTelemetry via Observability Pipelines!')
time.sleep(2)
log_provider.shutdown()
print('✓ Log sent successfully!')
"
```

Pour la production, configurez votre OpenTelemetry Collector pour transférer les logs vers le Worker :

```yaml
exporters:
  otlphttp:
    endpoint: http://localhost:4318

service:
  pipelines:
    logs:
      receivers: [otlp]
      exporters: [otlphttp]
```

## Vérifier le pipeline et BYOC {#verify-the-pipeline-and-byoc-logs}

Vérifiez que tous les composants sont en cours d'exécution :

```shell
# Check BYOC status
docker logs byoc-logs --tail 20

# Check Observability Pipelines Worker status
docker logs opw --tail 20
```

## Étape 5 : Afficher les logs dans Datadog {#step-5-view-logs-in-datadog}

1. Accédez au [Datadog Log Explorer][5].
2. Dans le panneau des facettes à gauche, sélectionnez votre index BYOC sous {{< ui >}}BYOC INDEXES{{< /ui >}}.
3. Vous devriez voir vos logs OpenTelemetry provenant du service `otel-demo` avec des tags personnalisés : `pipeline:observability-pipelines` et `source:opentelemetry`.

{{< img src="/cloudprem/guides/otel-op-cloudprem/cloudprem_logs.png" alt="Données BYOC disponibles dans le Datadog Log Explorer" style="width:100%;" >}}

## Étapes suivantes {#next-steps}

- Configurez votre collecteur OpenTelemetry ou vos applications instrumentées pour envoyer des logs au Worker.
- Ajoutez davantage de processeurs à votre pipeline (échantillonnage, enrichissement, transformation).
- Mettez à l'échelle le déploiement du Worker pour les charges de travail de production.
- Consultez la [documentation Observability Pipelines][6] pour des configurations avancées.

## Nettoyage {#cleanup}

Pour arrêter et supprimer les conteneurs :

```shell
docker stop byoc-logs opw
docker rm byoc-logs opw
```

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[2]: /fr/account_management/api-app-keys/#add-an-api-key-or-client-token
[3]: /fr/account_management/api-app-keys/#add-application-keys
[4]: https://docs.docker.com/get-docker/
[5]: https://app.datadoghq.com/logs
[6]: /fr/observability_pipelines/