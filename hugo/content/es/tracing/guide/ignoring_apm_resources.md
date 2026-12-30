---
description: Aprenda a excluir recursos no deseados, como las comprobaciones de estado,
  de las trazas mediante reglas de muestreo y filtrado para reducir el ruido y gestionar
  los costos.
title: Ignorar recursos no deseados en APM
---
Los servicios a menudo manejan puntos de conexión cuyo tráfico es posible que no desee rastrear (por ejemplo, comprobaciones de estado). Esta guía explica los siguientes enfoques para excluir ese tráfico:

- **Muestreo**: Úselo cuando desee que las solicitudes permanezcan visibles en las métricas de traza, pero reduzca el volumen de ingesta de trazas.
- **Filtrado en el Datadog Agent**: Úselo para excluir solicitudes por completo (incluso de las métricas de traza) en todos los servicios que informan al Agent.
- **Configuración del trazador**: Úselo cuando la lógica de filtrado deba aplicarse por servicio o dependa del contexto específico de la aplicación (por ejemplo, atributos de solicitud o estado de tiempo de ejecución).

Si necesita ayuda para decidir qué opción es la más relevante para su caso de uso, comuníquese con [el soporte de Datadog][1]. 

## Muestreo {#sampling}

Si desea que el tramo se incluya en las métricas de traza pero no desea que se ingeste, utilice reglas de muestreo. Para obtener más información sobre el muestreo, consulte [Controles de ingesta][4].

### Uso de reglas de muestreo {#using-sampling-rules}

El enfoque recomendado es utilizar reglas de muestreo, que le permiten muestrear trazas según nombres de recursos, nombres de servicios, etiquetas y nombres de operaciones:

```shell
DD_TRACE_SAMPLING_RULES='[{"resource": "GET healthcheck", "sample_rate": 0.0}]'
```

O para muestrear según etiquetas de URL HTTP:

```shell
DD_TRACE_SAMPLING_RULES='[{"tags": {"http.url": "http://.*/healthcheck$"}, "sample_rate": 0.0}]'
```

<div class="alert alert-info">Las decisiones de muestreo se determinan utilizando el primer tramo de una traza. Si el tramo que contiene la etiqueta que desea filtrar no es un {{< tooltip glossary="trace_root_span" case="sentence" >}}, esta regla no se aplica.</div>

## Filtrado en el Datadog Agent {#filtering-in-the-datadog-agent}

Si no desea que el tramo se ingeste ni se refleje en las métricas de traza, utilice el filtrado en el Datadog Agent.

El componente Trace Agent dentro del Datadog Agent tiene dos métodos para evitar que se envíen ciertas trazas: filtrado por etiquetas de tramo o filtrado por recursos. Si las trazas se descartan debido a esta configuración, las métricas de traza excluyen estas solicitudes.

Configurar el Trace Agent para ignorar ciertas trazas o recursos se aplica a todos los servicios que envían trazas a este Datadog Agent. Si tiene requisitos específicos de la aplicación, utilice [Configuración del trazador](#tracer-configuration) en su lugar.

<div class="alert alert-info">
Si ninguna de las opciones de esta guía cumple con sus requisitos, considere agregar una <a href="/tracing/trace_collection/custom_instrumentation/otel_instrumentation/">etiqueta de tramo personalizada</a> en su aplicación y usarla para descartar trazas en el Agent.
</div>

### Ignorar trazas según las etiquetas de tramo {#ignoring-traces-based-on-span-tags}

A partir de Datadog Agent 6.27.0/7.27.0, la opción **etiquetas de filtro** descarta las trazas con tramos raíz que coinciden con las etiquetas de tramo especificadas. Esta opción se aplica a todos los servicios que envían trazas a este Datadog Agent. Las trazas que se descartan debido a las etiquetas de filtro no se incluyen en las métricas de traza.

<div class="alert alert-info">
Los tramos individuales dentro de una traza no pueden descartarse de forma selectiva; si el tramo raíz coincide con los criterios de filtro, se descarta la traza completa.
</div>

**Comportamiento de coincidencia:**

La opción de etiquetas de filtro requiere una coincidencia de cadena exacta. Para el filtrado basado en expresiones regulares, consulte [Ignorar según los recursos](#ignoring-traces-based-on-resources).

Cuando especifica varias etiquetas, el filtro utiliza **lógica O**: las trazas se descartan si el tramo raíz coincide con **cualquiera** de las etiquetas. Para hacer coincidir varias condiciones simultáneamente, agregue una etiqueta personalizada que represente esos criterios combinados.

**Configuración:**

Puede especificar etiquetas de tramo para requerir o rechazar mediante una lista de claves y valores separados por espacios en variables de entorno:

`DD_APM_FILTER_TAGS_REQUIRE`
: Recopila solo las trazas que tienen tramos raíz con una coincidencia exacta para las etiquetas de tramo y valores especificados. Si no coincide con esta regla, la traza se descarta. Por ejemplo, `DD_APM_FILTER_TAGS_REQUIRE="key1:value1 key2:value2"`. En Datadog Agent 7.49+, se pueden proporcionar expresiones regulares con `DD_APM_FILTER_TAGS_REGEX_REQUIRE`.

`DD_APM_FILTER_TAGS_REJECT`
: Rechaza las trazas que tienen tramos raíz con una coincidencia exacta para las etiquetas de tramo y valores especificados. Si coincide con esta regla, la traza se descarta. Por ejemplo, `DD_APM_FILTER_TAGS_REJECT="key1:value1 key2:value2"`. En Datadog Agent 7.49+, se pueden proporcionar expresiones regulares con `DD_APM_FILTER_TAGS_REGEX_REJECT`.

{{< tabs >}}

{{% tab "Kubernetes" %}}

#### Datadog Operator {#datadog-operator}

{{< code-block lang="yaml" filename="datadog-agent.yaml" >}}
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  override:
    nodeAgent:
      containers:
        trace-agent:
          env:
            - name: DD_APM_FILTER_TAGS_REJECT
              value: tag_key1:tag_val2 tag_key2:tag_val2
{{< /code-block >}}

{{% k8s-operator-redeploy %}}

#### Helm {#helm}

{{< code-block lang="yaml" filename="datadog-values.yaml" >}}
agents:
  containers:
    traceAgent:
      env:
        - name: DD_APM_FILTER_TAGS_REJECT
          value: tag_key1:tag_val2 tag_key2:tag_val2

{{< /code-block >}}

{{% k8s-helm-redeploy %}}

[1]: /es/agent/kubernetes/?tab=helm#installation

{{% /tab %}}

{{% tab "datadog.yaml" %}}

También puede establecer estos valores en el archivo de configuración del Agent usando una lista separada por comas:

{{< code-block lang="yaml" filename="datadog.yaml" >}}
apm_config:
  filter_tags:
    require: ["db:sql", "db.instance:mysql"]
    reject: ["outcome:success", "key2:value2"]
{{< /code-block >}}

Por ejemplo, para ignorar las comprobaciones de estado en las que `http.url` coincide con este punto de conexión:

{{< code-block lang="yaml" filename="datadog.yaml" >}}
apm_config:
  filter_tags:
    reject: ["http.url:http://localhost:5050/healthcheck"]
{{< /code-block >}}

{{% /tab %}}

{{< /tabs >}}


#### Etiquetas de tramo disponibles {#available-span-tags}

En el backend, Datadog crea las siguientes etiquetas de tramo en los tramos después de la ingesta. 

**Nota**: Estas etiquetas no se pueden usar para descartar trazas a nivel de Datadog Agent. El agente solo filtra basándose en las etiquetas disponibles antes de la ingesta.

| Nombre                                    | Descripción                                      |
|-----------------------------------------|--------------------------------------------------|
| `http.path_group`                       | La ruta URL completa de la etiqueta `http.url`.        |
| `http.url_details.host`                 | La parte del nombre del servidor de la etiqueta `http.url`.      |
| `http.url_details.path`                 | El destino de la solicitud completo tal como se pasa en una línea de solicitud HTTP o equivalente. |
| `http.url_details.scheme`               | El esquema de solicitud de la etiqueta `http.url`.       |
| `http.url_details.queryString`          | La parte de la cadena de consulta de la etiqueta `http.url`. |
| `http.url_details.port`                 | El puerto HTTP de la etiqueta `http.url`.            |
| `http.useragent_details.os.family`      | La familia del sistema operativo reportada por el User-Agent.         |
| `http.useragent_details.browser.family` | La familia del navegador reportada por el User-Agent.    |
| `http.useragent_details.device.family`  | La familia del dispositivo reportada por el User-Agent.     |

<div class="alert alert-danger">A partir del 1 de octubre de 2022, el backend de Datadog aplica una reasignación para aplicar <a href="/tracing/trace_collection/tracing_naming_convention">Span Tags Semantics
</a> a los tramos ingeridos de todos los trazadores. Si desea descartar trazas en función de las etiquetas del tramo raíz a nivel de Datadog Agent, utilice las etiquetas de la columna {{< ui >}}Remap from{{< /ui >}}.</div>

##### Comunicaciones de red {#network-communications}

| **Nombre**                   | **Reasignar desde**                                      |
|----------------------------|-----------------------------------------------------|
| `network.host.ip`          | `tcp.local.address` - Node.js                       |
| `network.destination.ip`   | `out.host` - Todos los lenguajes  |
| `network.destination.port` | `grpc.port` - Python<br>`tcp.remote.port` - Node.js<br>`out.port` - Todos los lenguajes  |

##### Solicitudes HTTP {#http-requests}

| **Nombre**                       | **Reasignar desde**                                                                                        |
|--------------------------------|-------------------------------------------------------------------------------------------------------|
| `http.route`                   | `aspnet_core.route` - .NET<br>`aspnet.route` - .NET<br>`laravel.route` - PHP<br>`symfony.route` - PHP |
| `http.useragent`               | `user_agent` - Java, C++                                                                                   |
| `http.url_details.queryString` | `http.query.string` - Python                                                                          |

##### Base de datos {#database}

| **Nombre**                         | **Reasignar desde**                                                                                                                                                                                                                  |
|----------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `db.system`                      | `db.type` - Java, Python, Node.js, Go<br>`active_record.db.vendor` - Ruby<br>`sequel.db.vendor` - Ruby                                                                                                                          |
| `db.instance`                    | `mongodb.db` - Python<br> `sql.db` - Python<br> `db.name` - Todos los lenguajes                                           |
| `db.statement`                   | `cassandra.query` - Go<br>`consul.command` - Python<br>`memcached.query` - Python<br>`mongodb.query` - Python, .NET, Go<br>`redis.raw_command` - Python<br>`sql.query` - Python, PHP, Node.js, Java |
| `db.row_count`                   | `cassandra.row_count` - Python<br>`db.rowcount` - Python, PHP<br>`mongodb.rows` - Python<br>`sql.rows` - Python                                                                                                                 |
| `db.cassandra.cluster`           | `cassandra.cluster` - Python, Go                                                                                                                                                                                                |
| `db.cassandra.consistency_level` | `cassandra.consistency_level` - Python, Go                                                                                                                                                                                      |
| `db.cassandra.table`             | `cassandra.keyspace` - Python, Go                                                                                                                                                                                               |
| `db.redis.database_index`        | `db.redis.dbIndex` - Java<br>`out.redis_db` - Python, Ruby                                                                                                                                                                      |
| `db.mongodb.collection`          | `mongodb.collection` - Python, .NET, Ruby, PHP                                                                                                                                                                                  |
| `db.cosmosdb.container`          | `cosmosdb.container` - .NET                                                                                                                                                                                                     |

##### Cola de mensajes {#message-queue}

| **Nombre**                               | **Remapear desde**                                                                                             |
|----------------------------------------|------------------------------------------------------------------------------------------------------------|
| `messaging.destination`                | `amqp.destination` - Node.js<br>`amqp.queue` - .NET<br>`msmq.queue.path` - .NET<br>`aws.queue.name` - .NET |
| `messaging.url`                        | `aws.queue.url` - .NET, Java                                                                               |
| `messaging.message_id`                 | `server_id` - Go                                                                                           |
| `messaging.message_payload_size`       | `message.size` - .NET, Java                                                                                |
| `messaging.operation`                  | `amqp.command` - .NET<br>`msmq.command` - .NET                                                             |
| `messaging.rabbitmq.routing_key`       | `amqp.routing_key` - Java<br>`amqp.routingKey` - Nodes.js                                                  |
| `messaging.rabbitmq.delivery_mode`     | `messaging.rabbitmq.exchange` - .NET                                                                       |
| `messaging.msmq.message.transactional` | `msmq.message.transactional` - .NET                                                                        |
| `messaging.msmq.queue.transactional`   | `msmq.queue.transactional` - .NET                                                                          |
| `messaging.kafka.consumer_group`       | `kafka.group` - Java                                                                                       |
| `messaging.kafka.tombstone`            | `kafka.tombstone` - .NET<br>`tombstone` - Java                                                             |
| `messaging.kafka.partition`            | `kafka.partition` - .NET<br>`partition` - Node.js, Go, Java                                                |
| `messaging.kafka.offset`               | `kafka.offset` - .NET                                                                                      |
| `messaging.msmq.message.transactional` | `msmq.message.transactional` - .NET                                                                        |


##### Llamadas a procedimientos remotos {#remote-procedure-calls}

| **Nombre**                       | **Remapear desde**                                                                                          |
|--------------------------------|---------------------------------------------------------------------------------------------------------|
| `rpc.service`                  | `grpc.method.service` - Python, .NET                                                                    |
| `rpc.method`                   | `grpc.method.name` - Python, .NET, Go                                                                   |
| `rpc.grpc.package`             | `grpc.method.package` - Python, .NET, Go                                                                |
| `rpc.grpc.status_code`         | `grpc.code` - Go<br>`status.code` - Python, .NET, Node.js<br>`grpc.status.code` - Python, .NET, Node.js |
| `rpc.grpc.kind`                | `grpc.method.kind` - Python, Node.js, Go, .NET                                                          |
| `rpc.grpc.path`                | `rpc.grpc.path` - Python, Node.js, Go, .NET                                                             |
| `rpc.grpc.request.metadata.*`  | `grpc.request.metadata.*` - Python, Node.js<br>`rpc.grpc.request.metadata` - Go                         |
| `rpc.grpc.response.metadata.*` | `grpc.response.metadata.*` - Python, Node.js

##### Errores {#errors}

| **Nombre**                       | **Remapear desde**                                                                                          |
|--------------------------------|---------------------------------------------------------------------------------------------------------|
| `error.message`                  | `error.msg` - Todos los lenguajes                      |

### Ignorar trazas según los recursos {#ignoring-traces-based-on-resources}

La opción **ignorar recursos** permite excluir recursos si el tramo raíz global de la traza cumple ciertos criterios. Consulte [Excluir recursos de la recopilación][5]. Esta opción se aplica a todos los servicios que envían trazas a este Datadog Agent en particular. Las trazas que se descartan debido a los recursos ignorados no se incluyen en las métricas de traza.

Puede especificar los recursos que desea ignorar en el archivo de configuración del Agent, `datadog.yaml`, o mediante la variable de entorno `DD_APM_IGNORE_RESOURCES`. Vea los ejemplos a continuación.

Usando `datadog.yaml`:

{{< code-block lang="yaml" filename="datadog.yaml" >}}
apm_config:
## @param ignore_resources - list of strings - optional
## A list of regular expressions can be provided to exclude certain traces based on their resource name.
## All entries must be surrounded by double quotes and separated by commas.

  ignore_resources: ["(GET|POST) /healthcheck","API::NotesController#index"]
{{< /code-block >}}

Usando `DD_APM_IGNORE_RESOURCES`:

```shell
DD_APM_IGNORE_RESOURCES="(GET|POST) /healthcheck,API::NotesController#index"
```

**Notas**:
- Al usar el formato de variable de entorno (`DD_APM_IGNORE_RESOURCES`), los valores deben proporcionarse como una lista de cadenas separadas por comas.
- La sintaxis de expresión regular que acepta el Trace Agent es evaluada por [regexp][6] de Go.
- Dependiendo de su estrategia de implementación, es posible que deba ajustar la expresión regular escapando los caracteres especiales.
- Si utiliza contenedores dedicados con Kubernetes, asegúrese de que la variable de entorno para la opción de ignorar recursos se esté aplicando al contenedor **trace-agent**.

#### Ejemplo {#example}

Considere una traza que contiene llamadas a `/api/healthcheck` de las cuales no desea obtener trazas:

{{< img src="tracing/guide/ignoring_apm_resources/ignoreresources.png" alt="Gráfico de llama de un recurso que desea que el SDK ignore" style="width:90%;">}}

Tome nota del nombre del recurso del tramo raíz global.

- Nombre de la operación: `rack.request`
- Nombre del recurso: `Api::HealthchecksController#index`
- Http.url: `/api/healthcheck`

Para usar la opción de ignorar recursos correctamente, la regla de expresión regular escrita debe coincidir con el nombre del recurso, `Api::HealthchecksController#index`. Son posibles algunas opciones de expresiones regulares, pero para filtrar las trazas de este recurso exactamente como está, una posible expresión regular a usar es `Api::HealthchecksController#index$`.

Según cómo realice la implementación, la sintaxis varía ligeramente:

{{< tabs >}}
{{% tab "datadog.yaml" %}}

{{< code-block lang="yaml" filename="datadog.yaml" >}}
apm_config:
  ignore_resources: Api::HealthchecksController#index$
{{< /code-block >}}

Para múltiples valores:

{{< code-block lang="yaml" >}}
apm_config:
  ignore_resources: ["value1","Api::HealthchecksController#index$"]
{{< /code-block >}}

{{% /tab %}}
{{% tab "Docker Compose" %}}

En la lista de variables de entorno del contenedor del Datadog Agent, agregue `DD_APM_IGNORE_RESOURCES` con un patrón como el ejemplo a continuación. Docker Compose tiene su propia [sustitución de variables][1] que debe considerar cuando utiliza caracteres especiales como `$`.

{{< code-block lang="yaml" >}}
    environment:
      // other Datadog Agent environment variables
      - DD_APM_IGNORE_RESOURCES=Api::HealthchecksController#index$$
{{< /code-block >}}

Para múltiples valores:

{{< code-block lang="yaml" >}}
    environment:
      // other Datadog Agent environment variables
      - DD_APM_IGNORE_RESOURCES="value1","Api::HealthchecksController#index$$"
{{< /code-block >}}

[1]: https://docs.docker.com/compose/compose-file/compose-file-v3/#variable-substitution
{{% /tab %}}
{{% tab "Docker run" %}}

En su comando docker run para iniciar el Datadog Agent, agregue `DD_APM_IGNORE_RESOURCES`:

{{< code-block lang="shell" >}}
docker run -d --name datadog-agent \
              --cgroupns host \
              --pid host \
              -v /var/run/docker.sock:/var/run/docker.sock:ro \
              -v /proc/:/host/proc/:ro \
              -v /sys/fs/cgroup/:/host/sys/fs/cgroup:ro \
              -e DD_API_KEY=<> \
              -e DD_APM_IGNORE_RESOURCES="Api::HealthchecksController#index$" \
              -e DD_APM_ENABLED=true \
              -e DD_APM_NON_LOCAL_TRAFFIC=true \
              registry.datadoghq.com/agent:latest
{{< /code-block >}}

Para múltiples valores:

{{< code-block lang="yaml" >}}
              -e DD_APM_IGNORE_RESOURCES=["value1","Api::HealthchecksController#index$"] \
{{< /code-block >}}

{{% /tab %}}
{{% tab "Kubernetes DaemonSet" %}}

En el contenedor dedicado trace-agent, agregue la variable de entorno `DD_APM_IGNORE_RESOURCES`:

{{< code-block lang="yaml" >}}
    - name: trace-agent
        image: "registry.datadoghq.com/agent:latest"
        imagePullPolicy: IfNotPresent
        command: ["trace-agent", "-config=/etc/datadog-agent/datadog.yaml"]
        resources: {}
        ports:
        - containerPort: 8126
          hostPort: 8126
          name: traceport
          protocol: TCP
        env:
        - name: DD_API_KEY
          valueFrom:
            secretKeyRef:
              name: "datadog-secret"
              key: api-key
        - name: DD_KUBERNETES_KUBELET_HOST
          valueFrom:
            fieldRef:
              fieldPath: status.hostIP
        - name: KUBERNETES
          value: "yes"
        - name: DOCKER_HOST
          value: unix:///host/var/run/docker.sock
        - name: DD_LOG_LEVEL
          value: "INFO"
        - name: DD_APM_ENABLED
          value: "true"
        - name: DD_APM_NON_LOCAL_TRAFFIC
          value: "true"
        - name: DD_APM_RECEIVER_PORT
          value: "8126"
        - name: DD_KUBELET_TLS_VERIFY
          value: "false"
        - name: DD_APM_IGNORE_RESOURCES
          value: "Api::HealthchecksController#index$"
{{< /code-block >}}

Para múltiples valores:

{{< code-block lang="yaml" >}}
        - name: DD_APM_IGNORE_RESOURCES
          value: '"value1","Api::HealthchecksController#index$"'
{{< /code-block >}}

{{% /tab %}}
{{% tab "Kubernetes Helm" %}}

En la sección `traceAgent` del archivo `values.yaml`, agregue `DD_APM_IGNORE_RESOURCES` en la sección `env` y luego [inicie helm como de costumbre][1].

{{< code-block lang="yaml" filename="values.yaml" >}}
    traceAgent:
      # agents.containers.traceAgent.env -- Additional environment variables for the trace-agent container
      env:
        - name: DD_APM_IGNORE_RESOURCES
          value: Api::HealthchecksController#index$

{{< /code-block >}}

Para múltiples valores:

{{< code-block lang="yaml" >}}
        - name: DD_APM_IGNORE_RESOURCES
          value: value1, Api::HealthchecksController#index$
{{< /code-block >}}

Alternativamente, puede establecer `agents.containers.traceAgent.env` en el comando `helm install`:

{{< code-block lang="shell" >}}
helm install dd-agent -f values.yaml \
  --set datadog.apiKeyExistingSecret="datadog-secret" \
  --set agents.containers.traceAgent.env[0].name=DD_APM_IGNORE_RESOURCES, \
    agents.containers.traceAgent.env[0].value="Api::HealthchecksController#index$" \
  datadog/datadog
{{< /code-block >}}

[1]: /es/agent/kubernetes/?tab=helm#installation
{{% /tab %}}
{{% tab "Definición de tarea de Amazon ECS" %}}

Si utiliza Amazon ECS (como en EC2), en la definición de su contenedor del Datadog Agent, agregue la variable de entorno `DD_APM_IGNORE_RESOURCES` con los valores de tal manera que el JSON se evalúe como algo parecido a esto:

{{< code-block lang="json" >}}
    "environment": [
	// other environment variables for the Datadog Agent
        {
          "name": "DD_APM_IGNORE_RESOURCES",
          "value": "Api::HealthchecksController#index$"
        }
     ]
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

### Elección entre etiquetas de filtro y recursos ignorados {#choosing-between-filter-tags-and-ignore-resources}

Ambas opciones verifican solo el tramo raíz de una traza:

- **Las etiquetas de filtro** buscan coincidencias con una clave de etiqueta y un valor en el tramo raíz. El nombre de la operación y el nombre del recurso no son etiquetas, por lo que las etiquetas de filtro no pueden coincidir con ellos.
- **Ignorar recursos** busca coincidencias entre el nombre del recurso del tramo raíz y una expresión regular.

Por ejemplo, para descartar trazas cuyo tramo raíz sea un comando `SET` de Redis, primero busque el tramo raíz en el Trace Explorer y verifique su nombre de operación, nombre de recurso y etiquetas. En el SDK de Python:

- El nombre de la operación es `redis.command`. Debido a que no es una etiqueta, `DD_APM_FILTER_TAGS_REJECT="redis.command:SET"` no descarta estas trazas.
- De forma predeterminada, el nombre del recurso es el nombre del comando, `SET`. Busque coincidencias con la opción de ignorar recursos:

  ```shell
  DD_APM_IGNORE_RESOURCES="^SET$"
  ```

Si la llamada a Redis es un tramo secundario de una traza más grande, como una solicitud web, ninguna de las opciones la descarta.

<div class="alert alert-danger">Filtrar trazas de esta manera elimina estas solicitudes de las <a href="/tracing/guide/metrics_namespace/">métricas de traza</a>. Para obtener información sobre cómo reducir la ingesta sin afectar las métricas de traza, consulte los <a href="/tracing/trace_ingestion/ingestion_controls">controles de ingesta</a>.</div>

## Configuración del tracer {#tracer-configuration}

Algunos tracers de lenguajes de programación pueden descartar trazas antes de enviarlas al Datadog Agent. Utilice esta opción si tiene requisitos específicos de la aplicación.

<div class="alert alert-warning">
1. Si la solicitud está asociada con una traza distribuida, la traza resultante puede presentar imprecisiones de muestreo si descarta partes de ella debido a estas reglas de filtrado.<br> 
2. Filtrar trazas de esta manera elimina estas solicitudes de las <a href="/tracing/guide/metrics_namespace/">métricas de traza</a>. Para obtener información sobre cómo reducir la ingesta sin afectar las métricas de traza, consulte los <a href="/tracing/trace_ingestion/ingestion_controls">controles de ingesta</a>.</div>


{{< programming-lang-wrapper langs="ruby,python,nodeJS,java" >}}

{{< programming-lang lang="ruby" >}}

El rastreador de Ruby tiene una canalización de posprocesamiento que elimina las trazas que cumplen con ciertos criterios. Puede encontrar más información y ejemplos en [Posprocesamiento de trazas][1].

Por ejemplo, si el nombre del recurso es `Api::HealthchecksController#index`, utilice la clase `Datadog::Tracing::Pipeline::SpanFilter` para eliminar las trazas que contienen el nombre del recurso. Este filtro también se puede utilizar para buscar coincidencias en otros metadatos disponibles para el [objeto de tramo][2].

```
Datadog::Tracing.before_flush(
   Datadog::Tracing::Pipeline::SpanFilter.new { |span| span.resource =~ /Api::HealthchecksController#index/ }
)
```

[1]: /es/tracing/trace_collection/custom_instrumentation/ruby/?tab=activespan#post-processing-traces
[2]: /es/tracing/trace_collection/dd_libraries/ruby/#manual-instrumentation
{{< /programming-lang >}}

{{< programming-lang lang="python" >}}

El rastreador de Python proporciona una opción para filtrar trazas no deseadas:

### Uso de filtros personalizados {#using-custom-filters}

Para casos de uso avanzados, puede crear filtros personalizados:

```py
from ddtrace.trace import tracer
from ddtrace.trace import TraceFilter
import re

class CustomFilter(TraceFilter):
    def __init__(self, pattern):
        self.pattern = re.compile(pattern)

    def process_trace(self, trace):
        for span in trace:
            if span.get_tag('http.url') and self.pattern.match(span.get_tag('http.url')):
                return None  # Drop the trace
        return trace  # Keep the trace

# Configure the SDK with your custom filter
tracer.configure(trace_processors=[CustomFilter(r'http://.*/healthcheck$')])
```

{{< /programming-lang >}}

{{< programming-lang lang="nodeJS" >}}

Configure una lista de bloqueo en el complemento [Http][1]. Consulte en la documentación de la API los criterios de coincidencia de la lista de bloqueo. Por ejemplo, las solicitudes Http entrantes coinciden con las rutas de URL, así que si la etiqueta de tramo `http.url` de la traza es `http://<domain>/healthcheck`, escriba una regla que coincida con la URL `healthcheck`:


```
const tracer = require('dd-trace').init();
tracer.use('http', {
  // incoming http requests match on the path
  server: {
    blocklist: ['/healthcheck']
  },
  // outgoing http requests match on a full URL
  client: {
    blocklist: ['https://telemetry.example.org/api/v1/record']
  }
})

//import http

```
<div class="alert alert-info">La configuración del SDK para la integración debe realizarse <em>antes</em> de que se importe ese módulo instrumentado.</div>

[1]: https://datadoghq.dev/dd-trace-js/interfaces/export_.plugins.connect.html#blocklist
{{< /programming-lang >}}

{{< programming-lang lang="java" >}}

El rastreador de Java tiene una opción para un `TraceInterceptor` personalizado para filtrar ciertos tramos. Consulte [Extender rastreadores][1].

Por ejemplo, si el nombre de su recurso es `GET /healthcheck`, escriba un interceptor de trazas que descarte las trazas que contengan ese nombre de recurso. Ajuste la lógica para satisfacer su caso de uso.

```
public class GreetingController {
   static {
       // In a class static block to avoid initializing multiple times.
       GlobalTracer.get().addTraceInterceptor(new TraceInterceptor() {
           @Override
           public Collection<? extends MutableSpan> onTraceComplete(Collection<? extends MutableSpan> trace) {
               for (MutableSpan span : trace) {
                   if ("GET /healthcheck".contentEquals(span.getResourceName())) {
                       return Collections.emptyList();
                   }
               }
               return trace;
           }
           @Override
           public int priority() {
               return 200;  // Some unique number
           }
       });
   }
}
```

[1]: /es/tracing/trace_collection/custom_instrumentation/java/#extending-tracers
{{< /programming-lang >}}
{{< /programming-lang-wrapper >}}


[1]: /es/help/
[2]: /es/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
[3]: /es/tracing/guide/metrics_namespace/
[4]: /es/tracing/trace_ingestion/ingestion_controls
[5]: /es/tracing/configure_data_security/?tab=mongodb#exclude-resources-from-being-collected
[6]: https://golang.org/pkg/regexp/