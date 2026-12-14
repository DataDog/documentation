---
aliases:
- /es/opentelemetry/guide/migrate_operation_names/
- /es/opentelemetry/guide/migrate/migrate_operation_names/
further_reading:
- link: /opentelemetry/schema_semantics/
  tag: Documentación
  text: Asignación de convenciones de Datadog y OpenTelemetry
title: Migrar a nuevas asignaciones de nombres de operaciones
---
## Descripción general {#overview}

Al usar SDK upstream de OpenTelemetry con Datadog, es posible que vea nombres de operación extensos o poco claros en sus trazas, y algunas trazas podrían no aparecer en las páginas de sus servicios. Esto sucede debido a la falta de asignaciones entre la información del SDK de OpenTelemetry y los nombres de operación de Datadog APM, que son atributos de tramo que clasifican los [puntos de entrada a un servicio][1].

Datadog ha introducido una nueva lógica para generar nombres de operación para trazas de OpenTelemetry, controlada por el marcador `enable_operation_and_resource_name_logic_v2`. Esta nueva lógica mejora la visibilidad de las trazas en las páginas de servicio de APM y estandariza la nomenclatura de las operaciones de acuerdo con las reglas descritas a continuación.

<div class="alert alert-warning">
<strong>Cambio importante:</strong> Cuando esta nueva lógica está activa (ya sea por elección o por ser el valor predeterminado en el futuro), representa un cambio importante para los monitores o paneles que hacen referencia a nombres de operación basados en las convenciones antiguas. Debe actualizar sus monitores y paneles para usar las nuevas convenciones de nomenclatura descritas en <a href="#new-mapping-logic">Nueva lógica de asignación</a>. Si aún no puede actualizarlos, puede <a href="#disabling-the-new-logic-opt-out">optar por no participar</a>.
</div>

## Horario de implementación predeterminado {#default-rollout-schedule}

El marcador `enable_operation_and_resource_name_logic_v2` controla esta nueva lógica. Está habilitado de forma predeterminada a partir de las siguientes versiones:

- **Colector del Agent**: Datadog Agent v7.65+
- **Colector upstream de OpenTelemetry**: v0.126.0+
- **Punto de conexión OTLP de Datadog Agent**: Datadog Agent v7.66+

Si utiliza una versión anterior y desea usar la nueva lógica sin actualizar, puede [habilitar explícitamente la nueva lógica](#enabling-the-new-logic-opt-in).

## Nueva lógica de asignación {#new-mapping-logic}

Cuando el marcador `enable_operation_and_resource_name_logic_v2` está activo, la siguiente tabla muestra cómo se determinan los nombres de las operaciones según los atributos y el tipo de tramo. El sistema procesa las condiciones de arriba hacia abajo y utiliza la primera regla que coincida.

Por ejemplo, con la nueva lógica activa, un tramo anteriormente llamado `go.opentelemetry.io_contrib_instrumentation_net_http_otelhttp.server` ahora se llama `http.server.request`.

| Condición sobre los atributos del tramo                         | Tipo de tramo                       | Nombre de la operación resultante      |
|-------------------------------------------------------|---------------------------------|-------------------------------|
| `operation.name` está establecido                               | Cualquiera                             | Valor de `operation.name`     |
| `http.request.method` o `http.method` está establecido         | Servidor                          | `http.server.request`         |
| `http.request.method` o `http.method` está establecido         | Cliente                          | `http.client.request`         |
| `db.system` está establecido                                    | Cliente                          | `<db.system>.query`           |
| `messaging.system` y `messaging.operation` están establecidos  | Cliente/Servidor/Consumidor/Productor | `<system>.<operation>`        |
| `rpc.system == "aws-api"` y `rpc.service` están establecidos   | Cliente                          | `aws.<service>.request`       |
| `rpc.system == "aws-api"`                             | Cliente                          | `aws.client.request`          |
| `rpc.system` está establecido                                   | Cliente                          | `<rpc.system>.client.request` |
| `rpc.system` está establecido                                   | Servidor                          | `<rpc.system>.server.request` |
| `faas.invoked_provider` y `faas.invoked_name` están establecidos | Cliente                          | `<provider>.<name>.invoke`    |
| `faas.trigger` está establecido                                 | Servidor                          | `<trigger>.invoke`            |
| `graphql.operation.type` está establecido                       | Cualquiera                             | `graphql.server.request`      |
| `network.protocol.name` está establecido                        | Servidor                          | `<protocol>.server.request`   |
| `network.protocol.name` está establecido                        | Cliente                          | `<protocol>.client.request`   |
| Sin atributos coincidentes                                | Servidor                          | `server.request`              |
| Sin atributos coincidentes                                | Cliente                          | `client.request`              |
| Sin atributos coincidentes                                | Cualquier tipo distinto de "no especificado"        | `<spanKind>.String()`         |
| Sin atributos coincidentes                                | No especificado                     | `internal`                    |

**Nota**: `<attribute>` marcadores de posición como `<db.system>` representan el valor del atributo del tramo correspondiente.

**Nota**: Las convenciones semánticas actuales de OpenTelemetry renombran `db.system` a `db.system.name`. Cuando envía trazas a la ingesta de OTLP de Datadog, `db.system.name` se trata igual que `db.system` para la denominación de operaciones y recursos. Si un tramo tiene ambos atributos, `db.system.name` tiene prioridad.

## Requisitos previos {#prerequisites}

Antes de habilitar la nueva lógica (ya sea activándola voluntariamente o actualizando a una versión en la que esté habilitada de forma predeterminada), elimine cualquier configuración existente de nombres de tramos heredados que pueda entrar en conflicto:

{{< tabs >}}
{{% tab "Colector upstream de OpenTelemetry" %}}

Elimine `span_name_as_resource_name` y `span_name_remappings` de las configuraciones de su exportador y conector de Datadog:

{{< highlight py "hl_lines=4-7 11-12" >}}
# Remove the highlighted lines if they exist in your configuration
exporters:
  datadog:
    traces:
      span_name_as_resource_name: true
      span_name_remappings:
        "old_name1": "new_name"

connectors:
  datadog/connector:
    traces:
      span_name_as_resource_name: true
{{< /highlight >}}

{{% /tab %}}
{{% tab "Datadog Agent" %}}

1. Elimine `span_name_as_resource_name` y `span_name_remappings` de la configuración de ingesta de OTLP de su Datadog Agent (`otlp_config` en `datadog.yaml`):
{{< highlight py "hl_lines=4-6" >}}
# Remove the highlighted lines if they exist in your configuration
otlp_config:
  traces:
    span_name_as_resource_name: true
    span_name_remappings:
      "old_name1": "new_name"
{{< /highlight >}}

2. Elimine estas variables de entorno si se configuraron previamente para el Datadog Agent:
   - `DD_OTLP_CONFIG_TRACES_SPAN_NAME_AS_RESOURCE_NAME`
   - `DD_OTLP_CONFIG_TRACES_SPAN_NAME_REMAPPINGS`

{{% /tab %}}
{{< /tabs >}}

## Habilitación de la nueva lógica (activación voluntaria) {#enabling-the-new-logic-opt-in}

Si utiliza una versión del Datadog Agent o del colector upstream de OpenTelemetry anterior a las versiones enumeradas en [Horario de implementación](#default-rollout-schedule), puede habilitar la nueva lógica mediante los siguientes métodos. Datadog recomienda encarecidamente habilitar esta lógica y adaptar sus monitores y paneles.

{{< tabs >}}
{{% tab "Colector upstream de OpenTelemetry" %}}

Inicie el colector upstream de OpenTelemetry con el feature gate (requiere la versión 0.98.0 o posterior del colector):

```shell
otelcol --config=config.yaml --feature-gates=datadog.EnableOperationAndResourceNameV2
```

{{% /tab %}}
{{% tab "Datadog Agent" %}}

Habilite la función para la ingesta de OTLP utilizando uno de estos métodos:

- Agregue el marcador a la configuración de su Datadog Agent (`datadog.yaml`):

   ```yaml
   # datadog.yaml
   apm_config:
     features: ["enable_operation_and_resource_name_logic_v2"]
   ```
- Establezca la variable de entorno para el proceso del Datadog Agent:

   ```shell
   export DD_APM_FEATURES="enable_operation_and_resource_name_logic_v2"
   ```
   **Nota:** Si la agrega a las funciones existentes, use una lista separada por comas, por ejemplo: `export DD_APM_FEATURES="existing_feature:true,enable_operation_and_resource_name_logic_v2"`

{{% /tab %}}
{{< /tabs >}}

## Deshabilitación de la nueva lógica (desactivación voluntaria) {#disabling-the-new-logic-opt-out}

Si está utilizando una versión en la que esta lógica está habilitada de forma predeterminada (consulte [Horario de implementación](#default-rollout-schedule)), o si la habilitó manualmente, puede deshabilitarla y conservar el comportamiento anterior de los nombres de operación mediante los siguientes métodos:

{{< tabs >}}
{{% tab "Colector upstream de OpenTelemetry" %}}

Inicie el colector upstream de OpenTelemetry con el feature gate deshabilitado explícitamente mediante un signo menos (`-`):

```shell
otelcol --config=config.yaml --feature-gates=-datadog.EnableOperationAndResourceNameV2
```

{{% /tab %}}
{{% tab "Datadog Agent" %}}

Deshabilite la función para la ingesta de OTLP usando uno de estos métodos:

- Agregue el indicador de deshabilitación a la configuración de su Datadog Agent (`datadog.yaml`):

   ```yaml
   # datadog.yaml
   apm_config:
     features: ["disable_operation_and_resource_name_logic_v2"]
   ```

- Establezca la variable de entorno para el proceso del Datadog Agent:

   ```shell
   export DD_APM_FEATURES="disable_operation_and_resource_name_logic_v2"
   ```

   **Nota**: Si ya tiene características configuradas con esta variable, use una lista separada por comas, asegurándose de deshabilitar el indicador correcto:

   ```shell
   export DD_APM_FEATURES="existing_feature:true,disable_operation_and_resource_name_logic_v2"
   ```

{{% /tab %}}
{{% tab "Colector del Agent" %}}

Dado que el colector del Agent habilita esta lógica de forma predeterminada, es posible que deba deshabilitarla:

### Helm {#helm}

Pase el indicador del feature gate al colector del Agent mediante valores de Helm:

```shell
helm upgrade -i <RELEASE_NAME> datadog/datadog \
  -f datadog-values.yaml \
  --set datadog.otelCollector.featureGates="-datadog.EnableOperationAndResourceNameV2"
```

### Datadog Operator {#datadog-operator}

Si está utilizando Datadog Operator, use la anulación de variable de entorno `DD_APM_FEATURES` en `datadog-agent.yaml`:

```yaml
# datadog-agent.yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  override:
    nodeAgent: # Or clusterAgent depending on where the Collector runs
      env:
        - name: DD_APM_FEATURES
          value: "disable_operation_and_resource_name_logic_v2" # Add comma-separated existing features if needed
```

{{% /tab %}}
{{< /tabs >}}

## Adaptación de monitores, paneles y configuración personalizada {#adapting-monitors-dashboards-and-custom-configuration}

Una vez que la nueva lógica de nomenclatura esté activa, siga estos pasos:

1.  **(Obligatorio) Actualice los monitores y paneles:**
    - Revise la tabla [Nueva lógica de mapeo](#new-mapping-logic) para predecir cómo cambiarán sus nombres de operación.
    - Actualice cualquier monitor o panel que consulte, filtre o agrupe por `operation_name` para usar los nuevos nombres esperados.
    - Actualice cualquier monitor o panel de métricas que observe métricas derivadas de trazas que podrían cambiar debido a los nuevos nombres de operación (por ejemplo, métricas que comienzan con `trace.*` etiquetadas por nombre de operación).
2.  **(Opcional) Replique las personalizaciones anteriores:**
    Si utilizó `span_name_as_resource_name` o `span_name_remappings`, que eliminó en [Requisitos previos](#prerequisites), reemplácelos de la siguiente manera:

{{< tabs >}}
{{% tab "OpenTelemetry Collector upstream" %}}

Utilice un procesador `transform` en su canalización de Collector:

- **Para replicar `span_name_as_resource_name`**: Establezca `operation.name` en el nombre del tramo. Datadog no recomienda esto, porque reemplaza la nueva lógica de nomenclatura para cada tramo. Úselo solo si necesita que los nombres de los tramos sean los nombres de las operaciones.
    ```yaml
    processors:
      transform:
        trace_statements:
          - context: span
            statements:
            - set(attributes["operation.name"], name)
    ```
- **Para replicar `span_name_remappings`**: Establezca `operation.name` solo en los tramos que coincidan. La nueva lógica de nomenclatura sigue nombrando todos los demás tramos.
    ```yaml
    processors:
      transform:
        trace_statements:
          - context: span
            statements:
            # Example: Rename spans named "old_name" to "new_name"
            - set(attributes["operation.name"], "new_name") where name == "old_name"
            # Add more specific renaming rules as needed
    ```

{{% /tab %}}
{{% tab "Datadog Agent" %}}

Utilice este método solo si sus aplicaciones envían datos OTLP al punto de conexión OTLP del Datadog Agent sin un Collector. Sin una canalización de Collector, no puede utilizar el procesador `transform` u otras características del OpenTelemetry Transformation Language (OTTL). Si utiliza el Collector del Agent, consulte la pestaña **Agent's Collector**.

Para replicar `span_name_as_resource_name` o `span_name_remappings`, establezca el atributo de tramo `operation.name` en el código de su aplicación antes de que el SDK exporte el tramo. Para aprender cómo establecer atributos de tramo, consulte la documentación del SDK de OpenTelemetry para su lenguaje.

{{% /tab %}}
{{% tab "Agent's Collector" %}}

El Collector del Agent incluye el procesador `transform`. Úselo de la misma manera que en un OpenTelemetry Collector upstream:

- **Para replicar `span_name_as_resource_name`**: Establezca `operation.name` como el nombre del tramo. Datadog no recomienda esto porque reemplaza la nueva lógica de nomenclatura para cada tramo. Úselo solo si necesita que los nombres de los tramos sean los nombres de las operaciones.
    ```yaml
    processors:
      transform:
        trace_statements:
          - context: span
            statements:
            - set(attributes["operation.name"], name)
    ```
- **Para replicar `span_name_remappings`**: Establezca `operation.name` solo en los tramos que coincidan con los criterios. La nueva lógica de nomenclatura sigue nombrando todos los demás tramos.
    ```yaml
    processors:
      transform:
        trace_statements:
          - context: span
            statements:
            # Example: Rename spans named "old_name" to "new_name"
            - set(attributes["operation.name"], "new_name") where name == "old_name"
            # Add more specific renaming rules as needed
    ```

Luego, agregue `transform` a la lista `processors` de su canalización `traces`. Por ejemplo, con la configuración predeterminada:

```yaml
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [infraattributes, transform]
      exporters: [datadog, datadog/connector]
```

Para proporcionar una configuración de Collector personalizada con Helm o el Datadog Operator, consulte [Configure el OpenTelemetry Collector][2].

[2]: /es/opentelemetry/setup/ddot_collector/install/kubernetes_daemonset/#configure-the-opentelemetry-collector

{{% /tab %}}
{{< /tabs >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tracing/guide/configuring-primary-operation/#primary-operations