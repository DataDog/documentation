---
aliases:
- /es/deployment_gates/setup/jit
description: Evalúe Deployment Gates enviando reglas en línea en la solicitud de evaluación;
  no es necesario que exista un Deployment Gate en Datadog de antemano.
further_reading:
- link: /deployment_gates/setup/preconfigured
  tag: Documentación
  text: Configure Deployment Gates preconfigurados.
- link: /api/latest/deployment-gates
  tag: Referencia de la API
  text: Referencia de la API de Deployment Gates.
title: Configurar puertas de despliegue en línea
---
Con una puerta de despliegue **en línea**, la puerta y sus reglas se definen en la solicitud de evaluación. No necesita almacenar una puerta en Datadog, lo que hace que las puertas en línea sean adecuadas para reglas como código y flexibilidad por despliegue.

¿Busca Deployment Gates persistentes gestionados en la Datadog UI, API o Terraform? Consulte [Preconfigured Deployment Gates][5].

## Configuración {#configuration}

Ejemplo `configuration`:

```json
{
  "configuration": {
    "dry_run": false,
    "rules": [
      {
        "type": "monitor",
        "name": "Service monitors",
        "options": {
          "query": "service:transaction-backend env:production",
          "duration": 300
        }
      }
    ]
  }
}
```

Campos de nivel superior:

- `rules` (obligatorio): Una o más entradas de regla. Todas las reglas deben aprobarse para que el Deployment Gate sea aprobado.
- `dry_run` (opcional): Cuando `true`, el Deployment Gate siempre devuelve `pass` a través de la API mientras que el resultado real se registra en la UI. Útil para la incorporación. Consulte [Recomendación para la incorporación por primera vez](#recommendation-for-first-time-onboarding).

Cada regla tiene estos campos:

- `type` (obligatorio): El tipo de regla, `monitor` o `faulty_deployment_detection`. Consulte la sección [Reglas](#rules) para conocer las opciones de cada tipo.
- `name` (obligatorio): Una etiqueta legible por humanos que aparece en la página [Evaluaciones de puertas de despliegue][6].
- `options` (requerido): Configuración específica de la regla. Consulte la sección [Reglas](#rules).
- `dry_run` (opcional): Anulación de ejecución de prueba por regla. Anula el `dry_run` a nivel de Deployment Gate.

## Reglas {#rules}

Esta sección enumera las opciones para cada tipo de regla. Para saber cómo se evalúa cada tipo de regla, consulte [Reglas en la descripción general de las puertas de despliegue][7]. Para ver el esquema completo y todas las opciones disponibles, consulte la [Deployment Gates API reference][4].

{{< tabs >}}
{{% tab "Seguimiento" %}}
Para saber cómo se evalúan las reglas de monitor, consulte [Reglas de monitor][1].

Opciones para las reglas de monitor en línea:

- `query`: Una consulta de búsqueda de monitor. Para ver la sintaxis y ejemplos, consulte [Consultas de búsqueda de monitor][2]. No se puede usar con `monitor_ids`.
- `monitor_ids`: Una lista de seguimientos específicos. Cada elemento contiene un `id` de monitor (el ID numérico del monitor, como cadena) y un arreglo `groups` de nombres exactos de grupos. Solo se evalúan los grupos enumerados, por lo que las alertas de otros grupos no hacen que la regla falle. Pase un arreglo `groups` vacío para evaluar todos los grupos para ese monitor. No se puede usar con `query`.
- `duration`: El período de tiempo (en segundos) durante el cual se evalúan los seguimientos seleccionados. Para obtener orientación sobre cómo elegir una duración, consulte [Establecer el periodo de evaluación según el tráfico del servicio][3].

Ejemplo de regla de monitor en línea con una [consulta de monitor][2]:

```json
{
  "type": "monitor",
  "name": "Service monitors",
  "options": {
    "query": "service:transaction-backend env:production",
    "duration": 300
  }
}
```

Ejemplo de regla de monitor en línea con IDs de monitor específicos:

```json
{
  "type": "monitor",
  "name": "Specific monitors",
  "options": {
    "monitor_ids": [
      {"id": "12345678", "groups": []},
      {"id": "87654321", "groups": ["service:api"]}
    ],
    "duration": 300
  }
}
```

[1]: /es/deployment_gates/#monitor-rules
[2]: /es/deployment_gates/#monitor-search-queries
[3]: /es/deployment_gates/#set-the-evaluation-period-based-on-service-traffic
{{% /tab %}}
{{% tab "Detección de despliegues defectuosos de Watchdog" %}}
Para saber cómo se evalúan las reglas de Detección de despliegues defectuosos de Watchdog (FDD), consulte [Reglas de Detección de despliegues defectuosos de Watchdog][1].

Opciones para reglas de FDD en línea:

- `allowed_resources`: Una lista de recursos de APM que se incluirán en el análisis. No se puede usar con `excluded_resources`.
- `excluded_resources`: Una lista de recursos de APM que se excluirán del análisis. No se puede usar con `allowed_resources`.
- `duration`: El período de tiempo (en segundos) durante el cual se ejecuta el análisis. Para obtener orientación sobre cómo elegir una duración, consulte [Establecer el periodo de evaluación según el tráfico del servicio][2].

Ejemplo de regla de FDD en línea con recursos excluidos:

```json
{
  "type": "faulty_deployment_detection",
  "name": "Watchdog Faulty Deployment Detection",
  "options": {
    "duration": 900,
    "excluded_resources": ["GET /healthcheck"]
  }
}
```

[1]: /es/deployment_gates/#watchdog-faulty-deployment-detection-rules
[2]: /es/deployment_gates/#set-the-evaluation-period-based-on-service-traffic
{{% /tab %}}
{{< /tabs >}}

## Evalúe un Deployment Gate desde su canalización {#evaluate-a-gate-from-your-pipeline}

Puede solicitar una evaluación de Deployment Gate desde su deployment pipeline de varias maneras. La CLI de `datadog-ci`, la integración de Argo Rollouts y la acción de GitHub aceptan reglas en línea a través de un archivo de configuración JSON usando claves en camel case (`dryRun`). Las llamadas directas a la API y el script genérico envían la misma configuración en la carga útil de la solicitud usando claves en snake case (`dry_run`), que coinciden con el esquema de la API.

{{< tabs >}}
{{% tab "CLI de datadog-ci" %}}
El comando `deployment gate` de [datadog-ci][1] ejecuta la evaluación en un solo comando. Pase un archivo de configuración JSON con la Flag `--config`:

```bash
datadog-ci deployment gate --service transaction-backend --env production --version 1.2.3 --config ./gate-config.json
```

Ejemplo `gate-config.json`:

```json
{
  "dryRun": false,
  "rules": [
    {
      "type": "monitor",
      "name": "Service monitors",
      "options": {
        "query": "service:transaction-backend env:production",
        "duration": 300
      }
    },
    {
      "type": "faulty_deployment_detection",
      "name": "Watchdog Faulty Deployment Detection",
      "options": {
        "duration": 900,
        "excluded_resources": ["GET /healthcheck"]
      }
    }
  ]
}
```

El comando:

- Envía una solicitud para iniciar la evaluación de Deployment Gate y se bloquea hasta que se complete la evaluación.
- Proporciona un tiempo de espera configurable para cuánto tiempo esperar una evaluación.
- Tiene reintentos automáticos integrados para errores.
- Acepta `--fail-on-error` para personalizar el comportamiento ante errores inesperados de Datadog.

El comando `deployment gate` está disponible en las versiones v3.17.0 y superiores de datadog-ci. La Flag `--config` requiere la versión v5.19.0 o superior.

**Variables de entorno requeridas**:

- `DD_API_KEY`: Su [clave de API][2].
- `DD_APP_KEY`: Su [clave de aplicación][3].
- `DD_BETA_COMMANDS_ENABLED=1`: El comando `deployment gate` es un comando en versión preliminar.

Para obtener opciones de configuración completas y ejemplos de uso, consulte la [documentación del comando `deployment gate`][4].

[1]: https://github.com/DataDog/datadog-ci
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: https://app.datadoghq.com/organization-settings/application-keys
[4]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-deployment#gate

{{% /tab %}}
{{% tab "Argo Rollouts" %}}
Llame a Deployment Gates desde un recurso de Kubernetes de Argo Rollouts creando un [AnalysisTemplate][1] o un [ClusterAnalysisTemplate][1]. La plantilla ejecuta el [comando deployment gate de datadog-ci][7] para interactuar con la API de Deployment Gates.

Utilice la siguiente plantilla como punto de partida:

- Reemplace `<YOUR_DD_SITE>` con su [nombre del sitio de Datadog][2] (por ejemplo, {{< region-param key="dd_site" code="true" >}}).
- Defina la [clave de API][5] y la [clave de aplicación][6] como variables de entorno. El ejemplo utiliza un [Kubernetes Secret][3] llamado `datadog` con dos valores de datos: `api-key` y `app-key`. También puede pasar los valores en texto plano con `value` en lugar de `valueFrom`.
- Utilice una versión de imagen de datadog-ci que admita la Flag `--config` (versión v5.19.0 o superior).

Almacene la configuración de Deployment Gates en un ConfigMap, luego móntela en el trabajo y pase `--config` a la CLI:

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: gate-config
data:
  gate-config.json: |
    {
      "dryRun": false,
      "rules": [
        {
          "type": "monitor",
          "name": "Service monitors",
          "options": {
            "query": "service:transaction-backend env:production",
            "duration": 300
          }
        },
        {
          "type": "faulty_deployment_detection",
          "name": "Watchdog Faulty Deployment Detection",
          "options": {
            "duration": 900,
            "excluded_resources": ["GET /healthcheck"]
          }
        }
      ]
    }
---
apiVersion: argoproj.io/v1alpha1
kind: ClusterAnalysisTemplate
metadata:
  name: datadog-job-analysis
spec:
  args:
    - name: service
    - name: env
    - name: version
  metrics:
    - name: datadog-job
      provider:
        job:
          spec:
            ttlSecondsAfterFinished: 300
            backoffLimit: 0
            template:
              spec:
                restartPolicy: Never
                containers:
                  - name: datadog-check
                    image: datadog/ci:latest
                    env:
                      - name: DD_BETA_COMMANDS_ENABLED
                        value: "1"
                      - name: DD_SITE
                        value: "<YOUR_DD_SITE>"
                      - name: DD_API_KEY
                        valueFrom:
                          secretKeyRef:
                            name: datadog
                            key: api-key
                      - name: DD_APP_KEY
                        valueFrom:
                          secretKeyRef:
                            name: datadog
                            key: app-key
                    command: ["/bin/sh", "-c"]
                    args:
                      - datadog-ci deployment gate --service {{ args.service }} --env {{ args.env }} --version {{ args.version }} --config /etc/datadog/gate-config.json
                    volumeMounts:
                      - name: gate-config
                        mountPath: /etc/datadog
                volumes:
                  - name: gate-config
                    configMap:
                      name: gate-config
```

- La plantilla de análisis puede recibir argumentos del recurso Rollout (`service`, `env`, `version`). Para obtener más información, consulte la [documentación oficial de Argo Rollouts][4].
- `ttlSecondsAfterFinished` elimina los trabajos finalizados después de 5 minutos.
- `backoffLimit` se establece en 0 porque el trabajo no debe volver a intentarse si la evaluación de Deployment Gate falla.

Después de crear la plantilla de análisis, haga referencia a ella desde la estrategia de Argo Rollouts:

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: rollouts-demo
  labels:
    tags.datadoghq.com/service: transaction-backend
    tags.datadoghq.com/env: dev
spec:
  replicas: 5
  strategy:
    canary:
      steps:
        ...
        - analysis:
            templates:
              - templateName: datadog-job-analysis
                clusterScope: true # Only needed for cluster analysis
            args:
              - name: env
                valueFrom:
                  fieldRef:
                    fieldPath: metadata.labels['tags.datadoghq.com/env']
              - name: service
                valueFrom:
                  fieldRef:
                    fieldPath: metadata.labels['tags.datadoghq.com/service']
              - name: version # Required for Watchdog Faulty Deployment Detection rules
                valueFrom:
                  fieldRef:
                    fieldPath: metadata.labels['tags.datadoghq.com/version']
        - ...
```

[1]: https://argo-rollouts.readthedocs.io/en/stable/features/analysis/#analysis-progressive-delivery
[2]: /es/getting_started/site/
[3]: https://kubernetes.io/docs/concepts/configuration/secret/
[4]: https://argo-rollouts.readthedocs.io/en/stable/features/analysis/#analysis-template-arguments
[5]: https://app.datadoghq.com/organization-settings/api-keys
[6]: https://app.datadoghq.com/organization-settings/application-keys
[7]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-deployment#gate

{{% /tab %}}
{{% tab "GitHub Actions" %}}
La [Datadog Deployment Gate GitHub Action][4] ejecuta la evaluación como parte de un flujo de trabajo. Confirme un archivo de configuración de Deployment Gate en el repositorio y pase su ruta con la entrada `config`. La entrada `config` requiere la versión v2.1.0 o superior:

```yaml
name: Deploy with Datadog Deployment Gate
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v5

      - name: Deploy Canary
        run: |
          echo "Deploying canary release for service:'my-service' in 'production'. Version 1.0.1"
          # Your deployment commands here

      - name: Evaluate Deployment Gate
        uses: DataDog/deployment-gate-github-action@v2.1.0
        env:
          DD_API_KEY: ${{ secrets.DD_API_KEY }}
          DD_APP_KEY: ${{ secrets.DD_APP_KEY }}
        with:
          service: my-service
          env: production
          version: 1.0.1
          config: .github/gate-config.json

      - name: Deploy
        run: |
          echo "Deployment Gate passed, proceeding with deployment"
          # Your deployment commands here
```

Ejemplo `.github/gate-config.json`:

```json
{
  "dryRun": false,
  "rules": [
    {
      "type": "monitor",
      "name": "Service monitors",
      "options": {
        "query": "service:my-service env:production",
        "duration": 300
      }
    },
    {
      "type": "faulty_deployment_detection",
      "name": "Watchdog Faulty Deployment Detection",
      "options": {
        "duration": 900,
        "excluded_resources": ["GET /healthcheck"]
      }
    }
  ]
}
```

La acción:

- Envía una solicitud para iniciar la evaluación de Deployment Gate y se bloquea hasta que se complete la evaluación.
- Proporciona un tiempo de espera configurable para cuánto tiempo esperar una evaluación.
- Tiene reintentos automáticos integrados para errores.
- Acepta `fail-on-error` para personalizar el comportamiento ante errores inesperados de Datadog.

**Variables de entorno requeridas**:

- `DD_API_KEY`: Su [clave de API][2].
- `DD_APP_KEY`: Su [clave de aplicación][3].

Para obtener opciones de configuración completas y ejemplos de uso, consulte el [`DataDog/deployment-gate-github-action` repositorio][4].

[1]: https://github.com/DataDog/datadog-ci
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: https://app.datadoghq.com/organization-settings/application-keys
[4]: https://github.com/DataDog/deployment-gate-github-action

{{% /tab %}}
{{% tab "Script genérico" %}}

Utilice este script como punto de partida. Evalúa una puerta mediante reglas en línea.

Reemplace lo siguiente:

- `<YOUR_DD_SITE>`: Su [nombre de sitio de Datadog][1] (por ejemplo, {{< region-param key="dd_site" code="true" >}})
- `<YOUR_API_KEY>`: Su [clave de API][2]
- `<YOUR_APP_KEY>`: Su [clave de aplicación][3]

```bash
#!/bin/sh

# Configuration
MAX_RETRIES=3
DELAY_SECONDS=5
POLL_INTERVAL_SECONDS=15
MAX_POLL_TIME_SECONDS=10800 # 3 hours
API_URL="https://api.<YOUR_DD_SITE>/api/v2/deployments/gates/evaluation"
API_KEY="<YOUR_API_KEY>"
APP_KEY="<YOUR_APP_KEY>"

PAYLOAD=$(cat <<EOF
{
  "data": {
    "type": "deployment_gates_evaluation_request",
    "attributes": {
      "service": "$1",
      "env": "$2",
      "version": "$3",
      "configuration": {
        "dry_run": false,
        "rules": [
          {
            "type": "monitor",
            "name": "Service monitors",
            "options": {
              "query": "service:$1 env:$2",
              "duration": 300
            }
          },
          {
            "type": "faulty_deployment_detection",
            "name": "Watchdog Faulty Deployment Detection",
            "options": {
              "duration": 900,
              "excluded_resources": ["GET /healthcheck"]
            }
          }
        ]
      }
    }
  }
}
EOF
)

# Step 1: Request evaluation
echo "Requesting evaluation..."
current_attempt=0
while [ $current_attempt -lt $MAX_RETRIES ]; do
   current_attempt=$((current_attempt + 1))
   RESPONSE=$(curl -s -w "%{http_code}" -o response.txt -X POST "$API_URL" \
       -H "Content-Type: application/json" \
       -H "DD-API-KEY: $API_KEY" \
       -H "DD-APPLICATION-KEY: $APP_KEY" \
       -d "$PAYLOAD")

   HTTP_CODE=$(echo "$RESPONSE" | tail -c 4)
   RESPONSE_BODY=$(cat response.txt)

   if [ ${HTTP_CODE} -ge 500 ]  &&  [ ${HTTP_CODE} -le 599 ]; then
       echo "Attempt $current_attempt: 5xx Error ($HTTP_CODE). Retrying in $DELAY_SECONDS seconds..."
       sleep $DELAY_SECONDS
       continue
   elif [ ${HTTP_CODE} -ge 400 ] && [ ${HTTP_CODE} -le 499 ]; then
       echo "Client error ($HTTP_CODE): $RESPONSE_BODY"
       exit 1
   fi

   EVALUATION_ID=$(echo "$RESPONSE_BODY" | jq -r '.data.attributes.evaluation_id')
   if [ "$EVALUATION_ID" = "null" ] || [ -z "$EVALUATION_ID" ]; then
       echo "Failed to extract evaluation_id from response: $RESPONSE_BODY"
       exit 1
   fi

   echo "Evaluation started with ID: $EVALUATION_ID"
   break
done

if [ $current_attempt -eq $MAX_RETRIES ]; then
   echo "All retries exhausted for evaluation request, but treating 5xx errors as success."
   exit 0
fi

# Step 2: Poll for results
echo "Polling for results..."
start_time=$(date +%s)
poll_count=0

while true; do
  poll_count=$((poll_count + 1))
  current_time=$(date +%s)
  elapsed_time=$((current_time - start_time))

  if [ $elapsed_time -ge $MAX_POLL_TIME_SECONDS ]; then
      echo "Evaluation polling timeout after ${MAX_POLL_TIME_SECONDS} seconds"
      exit 1
  fi

  RESPONSE=$(curl -s -w "%{http_code}" -o response.txt -X GET "$API_URL/$EVALUATION_ID" \
      -H "DD-API-KEY: $API_KEY" \
      -H "DD-APPLICATION-KEY: $APP_KEY")

  HTTP_CODE=$(echo "$RESPONSE" | tail -c 4)
  RESPONSE_BODY=$(cat response.txt)

  if [ ${HTTP_CODE} -eq 404 ]; then
      echo "Evaluation not ready yet (404), retrying in $POLL_INTERVAL_SECONDS seconds... (attempt $poll_count, elapsed: ${elapsed_time}s)"
      sleep $POLL_INTERVAL_SECONDS
      continue
  elif [ ${HTTP_CODE} -ge 500 ]  &&  [ ${HTTP_CODE} -le 599 ]; then
      echo "Server error ($HTTP_CODE) while polling, retrying in $POLL_INTERVAL_SECONDS seconds... (attempt $poll_count, elapsed: ${elapsed_time}s)"
      sleep $POLL_INTERVAL_SECONDS
      continue
  elif [ ${HTTP_CODE} -ge 400 ] && [ ${HTTP_CODE} -le 499 ]; then
      echo "Client error ($HTTP_CODE) while polling: $RESPONSE_BODY"
      exit 1
  fi

  GATE_STATUS=$(echo "$RESPONSE_BODY" | jq -r '.data.attributes.gate_status')

  if [ "$GATE_STATUS" = "pass" ]; then
      echo "Gate evaluation PASSED"
      exit 0
  elif [ "$GATE_STATUS" = "fail" ]; then
      echo "Gate evaluation FAILED"
      exit 1
  else
      echo "Evaluation still in progress (status: $GATE_STATUS), retrying in $POLL_INTERVAL_SECONDS seconds... (attempt $poll_count, elapsed: ${elapsed_time}s)"
      sleep $POLL_INTERVAL_SECONDS
      continue
  fi
done
```

El script:

- Recibe tres entradas: `service`, `environment` y `version`. `version` es obligatorio si se evalúan una o más reglas de Detección de despliegues defectuosos de Watchdog.
- Envía una solicitud para iniciar la evaluación y registra el `evaluation_id`. Maneja códigos de respuesta HTTP:
  - 5xx: error del servidor, reintenta con retraso.
  - 4xx: error del cliente, la evaluación falla.
  - 2xx: evaluación iniciada.
- Consulta el punto de conexión de estado de evaluación con el `evaluation_id` hasta que la evaluación se complete:
  - 5xx: error del servidor, reintenta con retraso.
  - 404: evaluación aún no iniciada, reintenta con retraso.
  - 4xx (excepto 404): error del cliente, la evaluación falla.
  - 2xx: verificación `gate_status` y vuelva a intentar con retraso si no se ha completado.
- Consulta cada 15 segundos hasta que la evaluación se complete o se alcance el tiempo máximo de consulta (10800 segundos = 3 horas por defecto).
- Si se agotan todos los reintentos para la solicitud inicial (respuestas 5xx), el script trata esto como un éxito para ser resiliente ante fallas de la API.

Adapte el script a su caso de uso. Utiliza `curl` (para realizar la solicitud) y `jq` (para procesar el JSON devuelto). Si esos comandos no están disponibles, instálelos al principio del script (por ejemplo, con `apk add --no-cache curl jq`).

[1]: /es/getting_started/site/
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: https://app.datadoghq.com/organization-settings/application-keys

{{% /tab %}}
{{% tab "Llamadas directas a la API" %}}

Las evaluaciones de Deployment Gate son asíncronas. Cuando activa una evaluación, esta se inicia en segundo plano y la API devuelve un ID de evaluación que puede usar para seguir su progreso:

- Primero, solicite una evaluación de Deployment Gate, lo cual inicia el proceso y devuelve un ID de evaluación.
- Luego, consulte periódicamente el punto de conexión de estado de evaluación con el ID de evaluación para recuperar el resultado cuando la evaluación se complete. Se recomienda consultar cada 10-20 segundos.

Reemplace lo siguiente:

- `<YOUR_DD_SITE>`: Su [nombre de sitio de Datadog][1] (por ejemplo, {{< region-param key="dd_site" code="true" >}})
- `<YOUR_API_KEY>`: Su [clave de API][2]
- `<YOUR_APP_KEY>`: Su [clave de aplicación][3]

Pase `configuration` con reglas en línea (snake_case en el límite de la API):

```bash
curl -X POST "https://api.<YOUR_DD_SITE>/api/v2/deployments/gates/evaluation" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: <YOUR_API_KEY>" \
-H "DD-APPLICATION-KEY: <YOUR_APP_KEY>" \
-d @- << 'EOF'
{
  "data": {
    "type": "deployment_gates_evaluation_request",
    "attributes": {
      "service": "transaction-backend",
      "env": "production",
      "version": "1.2.3",
      "configuration": {
        "dry_run": false,
        "rules": [
          {
            "type": "monitor",
            "name": "Service monitors",
            "options": {
              "query": "service:transaction-backend env:production",
              "duration": 300
            }
          },
          {
            "type": "faulty_deployment_detection",
            "name": "Watchdog Faulty Deployment Detection",
            "options": {
              "duration": 900,
              "excluded_resources": ["GET /healthcheck"]
            }
          }
        ]
      }
    }
  }
}
EOF
```

Si la evaluación de la puerta se inició correctamente, se devuelve un código de estado HTTP 202:

```json
{
   "data": {
       "id": "<random_response_uuid>",
        "type": "deployment_gates_evaluation_response",
        "attributes": {
            "evaluation_id": "e9d2f04f-4f4b-494b-86e5-52f03e10c8e9"
        }
    }
}
```

El campo `data.attributes.evaluation_id` contiene el identificador único para esta evaluación de puerta.

Obtenga el estado de una evaluación de puerta consultando el punto de conexión de estado con el ID de evaluación:

```bash
curl -X GET "https://api.<YOUR_DD_SITE>/api/v2/deployments/gates/evaluation/<evaluation_id>" \
-H "DD-API-KEY: <YOUR_API_KEY>" \
-H "DD-APPLICATION-KEY: <YOUR_APP_KEY>"
```

**Nota**: Si llama a este punto de conexión demasiado pronto después de solicitar la evaluación, es posible que se devuelva una respuesta HTTP 404 porque la evaluación aún no ha comenzado. Vuelva a intentarlo unos segundos después.

Cuando se devuelve una respuesta HTTP 200, tiene el siguiente formato:

```json
{
   "data": {
       "id": "<random_response_uuid>",
       "type": "deployment_gates_evaluation_result_response",
       "attributes": {
           "dry_run": false,
           "evaluation_id": "e9d2f04f-4f4b-494b-86e5-52f03e10c8e9",
           "evaluation_url": "https://app.datadoghq.com/ci/deployment-gates/evaluations?index=cdgates&query=level%3Agate+%40evaluation_id%3Ae9d2f04f-4f4b-494b-86e5-52f03e10c8e9",
           "gate_id": "e140302e-0cba-40d2-978c-6780647f8f1c",
           "gate_status": "pass",
           "rules": [
               {
                   "name": "Service monitors",
                   "status": "fail",
                   "reason": "One or more monitors in ALERT state: https://app.datadoghq.com/monitors/34330981",
                   "dry_run": false
               }
           ]
       }
   }
}
```

El campo `data.attributes.gate_status` contiene el resultado de la evaluación, con uno de estos valores:

- `in_progress`: La evaluación de Deployment Gate aún está en curso; continúe consultando.
- `pass`: La evaluación de Deployment Gate fue aprobada.
- `fail`: La evaluación de Deployment Gate falló.

**Nota**: Si el campo `data.attributes.dry_run` es `true`, el campo `data.attributes.gate_status` siempre es `pass`.

[1]: /es/getting_started/site/
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: https://app.datadoghq.com/organization-settings/application-keys

{{% /tab %}}
{{< /tabs >}}

## Recomendación para la incorporación por primera vez {#recommendation-for-first-time-onboarding}

Al integrar Deployment Gates en su flujo de trabajo de Continuous Delivery, una fase de evaluación ayuda a confirmar que el producto funciona como se espera antes de que afecte las implementaciones. Utilice el modo de prueba (dry-run) y la página [{{< ui >}}Deployment Gates Evaluations{{< /ui >}}][6]:

1. Establezca `dry_run: true` en `configuration` (o `dryRun: true` en el archivo de configuración de la CLI). Para marcar solo algunas reglas como prueba (dry-run), establezca `dry_run` por regla. Una evaluación de prueba siempre devuelve `pass` a través de la API, pero el resultado real se registra en la interfaz de usuario.
2. Agregue la evaluación de la puerta a su proceso de implementación. Las implementaciones no se ven afectadas por el resultado de la puerta mientras la prueba esté habilitada.
3. Después de un período de tiempo (por ejemplo, 1-2 semanas), realice la verificación de las ejecuciones de la puerta y las reglas en la página {{< ui >}}Deployment Gates Evaluations{{< /ui >}}. La interfaz de usuario muestra el estado real, por lo que puede ver cuándo habría fallado la puerta y la razón detrás de esto.
4. Cuando esté seguro de que el comportamiento de la puerta es el que espera, cambie `dry_run` a `false`. Después, la API comienza a devolver el estado real y las implementaciones comienzan a promoverse o revertirse según el resultado de la puerta.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[4]: /es/api/latest/deployment-gates
[5]: /es/deployment_gates/setup/preconfigured
[6]: https://app.datadoghq.com/ci/deployment-gates/evaluations
[7]: /es/deployment_gates/#rules