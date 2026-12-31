---
description: Cree gates y reglas en Datadog con antelación y, a continuación, haga
  referencia a ellos por servicio y entorno en el momento de la implementación.
further_reading:
- link: /deployment_gates/setup/inline
  tag: Documentación
  text: Configure Deployment Gates inline
- link: https://www.datadoghq.com/blog/deployment-gates/
  tag: Blog
  text: Detecte incidentes y pause implementaciones defectuosas automáticamente con
    Deployment Gates de Datadog
- link: /api/latest/deployment-gates
  tag: Referencia de la API
  text: Referencia de la API de Deployment Gates.
title: Configure Deployment Gates preconfigurados
---
Con un Deployment Gate **preconfigurado**, el gate y sus reglas se almacenan en Datadog y se hace referencia a ellos por servicio y entorno en el momento de la evaluación. Los gates preconfigurados son una buena opción cuando desea compartir reglas entre muchas implementaciones, administrar la configuración en Terraform o permitir que usuarios que no son de CI editen reglas en la interfaz de usuario de Datadog.

¿Busca definir reglas en su configuración de implementación? Consulte [Inline Deployment Gates][5].

## Cree una puerta {#create-a-gate}

<div class="alert alert-info">Además de usar la interfaz de usuario de Deployment Gates, puede administrar gates y reglas mediante programación con la <a href="https://docs.datadoghq.com/api/latest/deployment-gates">API de Deployment Gates</a> o el <a href="https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/deployment_gate">proveedor de Terraform de Datadog</a>.</div>

1. Vaya a [{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Deployment Gates{{< /ui >}} > {{< ui >}}Configuration{{< /ui >}}][6].
2. Haga clic en {{< ui >}}Create Gate{{< /ui >}}.
3. Configure los siguientes ajustes:
   - {{< ui >}}Service{{< /ui >}}: El nombre del servicio (ejemplo: `transaction-backend`).
   - {{< ui >}}Environment{{< /ui >}}: El entorno de destino (ejemplo: `dev`). Deje el valor vacío para aplicar el gate a todos los entornos. Obtenga más información en [Gates para todos los entornos](#gates-for-all-environments).
   - {{< ui >}}Identifier{{< /ui >}} (opcional, el valor predeterminado es `default`): Nombre único para varias puertas en el mismo servicio/entorno. Utilice esto para:
     - Permitir diferentes estrategias de implementación (ejemplo: `fast-deploy` frente a `default`)
     - Distinguir fases de implementación (ejemplo: `pre-deploy` frente a `post-deploy`)
     - Definir etapas canary (ejemplo: `pre-deploy` frente a `canary-20pct`)
   - {{< ui >}}Evaluation Mode{{< /ui >}}: Habilite {{< ui >}}Dry Run{{< /ui >}} para probar el comportamiento de la puerta sin afectar las implementaciones. La evaluación de una puerta de prueba (dry-run) siempre responde con un estado de aprobación, pero el resultado en la aplicación refleja la evaluación real. Esto es útil al realizar una evaluación inicial del comportamiento de la puerta sin afectar la canalización de implementación.

### Gates para todos los entornos {#gates-for-all-environments}

Puede configurar un solo gate para que se aplique a todos los entornos de un servicio. Esto puede ser útil cuando desea aplicar las mismas reglas a todos los entornos de un servicio sin crear un gate independiente para cada uno.

Para crear un gate que se aplique a todos los entornos de un servicio, deje el campo {{< ui >}}Environment{{< /ui >}} vacío. Si utiliza la [API][4] o [Terraform][9], establezca `env` en `*`.

Cuando solicite una evaluación para el gate, indique el entorno en el que está realizando la implementación. Datadog ejecuta las reglas del gate solo para ese entorno y muestra el entorno en la página [{{< ui >}}Evaluations{{< /ui >}}][7].

No puede crear un gate para todos los entornos y un gate específico para un entorno con el mismo servicio e identificador. Para usar ambos en un mismo servicio, asígneles identificadores diferentes.

## Agregar reglas a una puerta {#add-rules-to-a-gate}

Cada puerta requiere una o más reglas para evaluar. Todas las reglas deben aprobarse para que la puerta tenga éxito. Para cada regla, especifique:

1. {{< ui >}}Name{{< /ui >}}: Una etiqueta descriptiva que aparece en la página [Evaluaciones de Deployment Gates][7] (por ejemplo, `Check all P0 monitors`).
2. {{< ui >}}Type{{< /ui >}}: Seleccione {{< ui >}}Bits Deployment Analysis{{< /ui >}}, {{< ui >}}Monitor{{< /ui >}} o {{< ui >}}Faulty Deployment Detection{{< /ui >}}.
3. Configuración adicional basada en el tipo de regla seleccionado. Consulte la sección [Reglas](#rules) para ver los ajustes disponibles.
4. {{< ui >}}Evaluation Mode{{< /ui >}}: Cuando una regla se establece como {{< ui >}}Dry Run{{< /ui >}}, su resultado no se tiene en cuenta al calcular el resultado general de la puerta.

## Reglas {#rules}

Esta sección enumera la configuración para cada tipo de regla. Para saber cómo se evalúa cada tipo de regla, consulte [Reglas en la descripción general de Deployment Gates][8]. Para ver el esquema completo y todas las opciones disponibles, consulte la [Deployment Gates API reference][4].

{{< tabs >}}
{{% tab "Bits Deployment Analysis" %}}
<div class="alert alert-info">Bits Deployment Analysis está en Preview. Para solicitar acceso, consulte la <a href="https://www.datadoghq.com/product-preview/bits-deployment-analysis/">página de versión preliminar</a>.</div>

Para saber cómo se evalúan las reglas de Bits Deployment Analysis, consulte [Reglas de Bits Deployment Analysis][1]. Antes de agregar esta regla, revise los [requisitos previos para Bits Deployment Analysis][3].

Configuración para reglas preconfiguradas de Bits Deployment Analysis:

- {{< ui >}}Duration{{< /ui >}}: El período de tiempo (en segundos) para observar la nueva versión antes de verificar las señales de estado, hasta 7200 (2 horas). Para obtener más orientación, consulte [Establecer el período de evaluación según el tráfico del servicio][2].

Las solicitudes de evaluación para gates con reglas de Bits Deployment Analysis deben incluir `version`.

Objeto `options` de ejemplo para una regla preconfigurada de Bits Deployment Analysis, creada a través de la API:

```json
"options": {
  "duration": 900
}
```

[1]: /es/deployment_gates/#bits-deployment-analysis-rules
[2]: /es/deployment_gates/#set-the-evaluation-period-based-on-service-traffic
[3]: /es/deployment_gates/#prerequisites-for-bits-deployment-analysis
{{% /tab %}}
{{% tab "Seguimiento" %}}
Para saber cómo se evalúan las reglas de monitor, consulte [Reglas de monitor][1].

Configuración para reglas preconfiguradas de monitor:

- {{< ui >}}Monitors matching query{{< /ui >}}: Ingrese una consulta de búsqueda de monitor. Para ver la sintaxis y ejemplos, consulte [Consultas de búsqueda de monitor][2]. No se puede usar con {{< ui >}}Specific monitors{{< /ui >}}.
- {{< ui >}}Specific monitors{{< /ui >}}: Seleccione seguimientos individuales y, opcionalmente, los grupos exactos a evaluar para cada seguimiento. Solo se evalúan los grupos seleccionados, por lo que las alertas en otros grupos no hacen que la regla falle. Si no selecciona ningún grupo, se evalúan todos los grupos para ese monitor. No se puede usar con {{< ui >}}Monitors matching query{{< /ui >}}.
- {{< ui >}}Duration{{< /ui >}}: El período de tiempo (en segundos) durante el cual se evalúan los seguimientos seleccionados. Para obtener orientación sobre cómo elegir una duración, consulte [Establecer el período de evaluación según el tráfico del servicio][3].

Ejemplo de objeto `options` para una regla de monitor preconfigurada con IDs de monitor específicos, creada a través de la API:

```json
"options": {
  "monitor_ids": [
    {"id": "12345678", "groups": []},
    {"id": "87654321", "groups": ["service:api", "env:prod"]}
  ],
  "duration": 900
}
```

En cada entrada `monitor_ids`:

- `id` es el ID numérico del monitor, como una cadena.
- Cada valor `groups` debe coincidir exactamente con un nombre de grupo en ese monitor.

[1]: /es/deployment_gates/#monitor-rules
[2]: /es/deployment_gates/#monitor-search-queries
[3]: /es/deployment_gates/#set-the-evaluation-period-based-on-service-traffic
{{% /tab %}}
{{% tab "Watchdog Faulty Deployment Detection" %}}
Para saber cómo se evalúan las reglas de Watchdog Faulty Deployment Detection (FDD), consulte [Reglas de Watchdog Faulty Deployment Detection][1].

Configuración para reglas de FDD preconfiguradas:

- {{< ui >}}Allowed Resources{{< /ui >}}: Una lista de recursos de APM separados por comas para incluir en el análisis. No se puede usar con {{< ui >}}Excluded Resources{{< /ui >}}.
- {{< ui >}}Excluded Resources{{< /ui >}}: Una lista de recursos de APM separados por comas para excluir del análisis. No se puede usar con {{< ui >}}Allowed Resources{{< /ui >}}.
- {{< ui >}}Duration{{< /ui >}}: El período de tiempo (en segundos) durante el cual se ejecuta el análisis. Para obtener orientación sobre cómo elegir una duración, consulte [Establecer el período de evaluación según el tráfico del servicio][2].

[1]: /es/deployment_gates/#watchdog-faulty-deployment-detection-rules
[2]: /es/deployment_gates/#set-the-evaluation-period-based-on-service-traffic
{{% /tab %}}
{{< /tabs >}}

## Evalúe un Deployment Gate desde su canalización {#evaluate-a-gate-from-your-pipeline}

Una vez configurado el gate, solicite una evaluación para el servicio y el entorno en los que está realizando la implementación, y decida si bloquear o continuar la implementación según el resultado.

{{< tabs >}}
{{% tab "CLI de datadog-ci" %}}
El comando `deployment gate` de [datadog-ci][1] ejecuta la evaluación en un solo comando:

```bash
datadog-ci deployment gate --service transaction-backend --env staging --identifier default
```

Si el Deployment Gate contiene reglas de Bits Deployment Analysis o Watchdog Faulty Deployment Detection, especifique también la versión (por ejemplo, `--version 1.0.1`).

El comando:

- Envía una solicitud para iniciar la evaluación de Deployment Gate y se bloquea hasta que se complete la evaluación.
- Proporciona un tiempo de espera configurable para cuánto tiempo esperar una evaluación.
- Tiene reintentos automáticos integrados para errores.
- Acepta `--fail-on-error` para personalizar el comportamiento ante errores inesperados de Datadog.

El comando `deployment gate` está disponible en las versiones v3.17.0 y superiores de datadog-ci.

**Variables de entorno requeridas**:

- `DD_API_KEY`: Su [clave de API][2].
- `DD_APP_KEY`: Su [clave de aplicación][3].
- `DD_BETA_COMMANDS_ENABLED=1`: El comando `deployment gate` es un comando en versión beta.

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

```yaml
apiVersion: argoproj.io/v1alpha1
kind: ClusterAnalysisTemplate
metadata:
  name: datadog-job-analysis
spec:
  args:
    - name: service
    - name: env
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
                    image: datadog/ci:v3.17.0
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
                      - datadog-ci deployment gate --service {{ args.service }} --env {{ args.env }} --identifier default
```

- La plantilla de análisis puede recibir argumentos del recurso Rollout (como `service`, `env` y `version`). Para obtener más información, consulte la [documentación oficial de Argo Rollouts][4].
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
              - name: version # Required for Bits Deployment Analysis and Watchdog Faulty Deployment Detection rules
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
La [Datadog Deployment Gate GitHub Action][4] ejecuta la evaluación como parte de un flujo de trabajo.

Agregue un `DataDog/deployment-gate-github-action` paso a su flujo de trabajo de implementación existente:

```yaml
name: Deploy with Datadog Deployment Gate
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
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
          identifier: default

      - name: Deploy
        run: |
          echo "Deployment Gate passed, proceeding with deployment"
          # Your deployment commands here
```

Si el Deployment Gate contiene reglas de Bits Deployment Analysis o Watchdog Faulty Deployment Detection, especifique también la versión (por ejemplo, `version: 1.0.1`).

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

Utilice este script como punto de partida. Evalúa una puerta preconfigurada sin reglas en línea.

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
      "version": "$3"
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

- Recibe tres entradas: `service`, `environment` y `version`. `version` es obligatorio si el gate tiene reglas de Bits Deployment Analysis o Watchdog Faulty Deployment Detection. También puede agregar `identifier` y `primary_tag` si es necesario.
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

Solicite una evaluación para una puerta que ya existe en Datadog:

```bash
curl -X POST "https://api.<YOUR_DD_SITE>/api/v2/deployments/gates/evaluation" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: <YOUR_API_KEY>" \
-H "DD-APPLICATION-KEY: <YOUR_APP_KEY>" \
-d @- << EOF
{
  "data": {
    "type": "deployment_gates_evaluation_request",
    "attributes": {
      "service": "transaction-backend",
      "env": "staging",
      "identifier": "my-custom-identifier",
      "version": "v123-456",
      "primary_tag": "region:us-central-1"
    }
  }
}
EOF
```

Atributos opcionales:

- `identifier`: Opcional, el valor predeterminado es `default`.
- `version`: Obligatorio para las reglas de Bits Deployment Analysis y Watchdog Faulty Deployment Detection.
- `primary_tag`: Opcional, limita el análisis de Watchdog Faulty Deployment Detection a la etiqueta principal seleccionada.

**Nota**: Una respuesta HTTP 404 puede significar que la puerta no se encontró, o que la puerta se encontró pero no tiene reglas.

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
           "evaluation_url": "https://app.datadoghq.com/ci/deployment-gates/evaluations?index=cdgates&query=level%3Agate+%40evaluation_id%3Ae9d2f14f-4f4b-494b-86e5-52f03e10c8e9",
           "gate_id": "e140302e-0cba-40d2-978c-6780647f8f1c",
           "gate_status": "pass",
           "rules": [
               {
                   "name": "Check service monitors",
                   "status": "fail",
                   "reason": "One or more monitors in ALERT state: https://app.datadoghq.com/monitors/34330981",
                   "dry_run": true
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

Al integrar Deployment Gates en su flujo de trabajo de Continuous Delivery, una fase de evaluación ayuda a confirmar que el producto funciona como se espera antes de que afecte las implementaciones. Utilice el modo de evaluación de prueba (Dry Run) y la página [{{< ui >}}Deployment Gates Evaluations{{< /ui >}}][7]:

1. Cree una puerta para un servicio y establezca {{< ui >}}Evaluation Mode{{< /ui >}} en {{< ui >}}Dry Run{{< /ui >}}.
2. Agregue la evaluación de la puerta a su proceso de implementación. Mientras la puerta esté en modo de prueba, la API siempre devuelve `pass` y las implementaciones no se ven afectadas por el resultado de la puerta.
3. Después de un período de tiempo (por ejemplo, 1-2 semanas), realice la verificación de las ejecuciones de la puerta y las reglas en la página {{< ui >}}Deployment Gates Evaluations{{< /ui >}}. La interfaz de usuario muestra el estado real, por lo que puede ver cuándo habría fallado la puerta y la razón detrás de esto.
4. Cuando esté seguro de que el comportamiento de la puerta es el esperado, edite la puerta y cambie el modo de evaluación de {{< ui >}}Dry Run{{< /ui >}} a {{< ui >}}Active{{< /ui >}}. Después, la API comienza a devolver el estado real y las implementaciones comienzan a promoverse o revertirse según el resultado de la puerta.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/getting_started/site/
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: https://app.datadoghq.com/organization-settings/application-keys
[4]: /es/api/latest/deployment-gates
[5]: /es/deployment_gates/setup/inline
[6]: https://app.datadoghq.com/ci/deployment-gates/gates
[7]: https://app.datadoghq.com/ci/deployment-gates/evaluations
[8]: /es/deployment_gates/#rules
[9]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/deployment_gate