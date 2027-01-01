---
aliases:
- /es/opentelemetry/integrations/log_collection/
- /es/opentelemetry/collector_exporter/log_collection
further_reading:
- link: /opentelemetry/collector_exporter/
  tag: Documentación
  text: Configuración del OpenTelemetry Collector
- link: /opentelemetry/correlate/logs_and_traces/
  tag: Documentación
  text: Correlacione trazas y registros de OpenTelemetry
title: Log Collection
---
## Descripción general {#overview}

{{< img src="/opentelemetry/collector_exporter/log_collection.png" alt="Un registro de información enviado desde OpenTelemetry" style="width:100%;" >}}

Para recopilar registros de archivos, configure el [receptor filelog][1] en su OpenTelemetry Collector e inclúyalo en la canalización de registros que exporta datos a Datadog.

Para obtener más información, consulte la documentación del proyecto OpenTelemetry para el [receptor filelog][1].


## Configuración {#setup}

{{< tabs >}}
{{% tab "Servidor" %}}

Para un collector implementado en el mismo servidor que los archivos de registro que se van a recopilar, especifique las rutas de los archivos de registro que se recopilarán en la configuración de su Collector:

```yaml
receivers:
  filelog:
    include_file_path: true
    poll_interval: 500ms
    include:
      - /var/log/*/app.log
    operators:
      - type: json_parser
      # Layout must match log timestamp format. If this section is removed, timestamp will correspond to the time of log intake by Datadog.
      - type: time_parser
        parse_from: attributes.time
        layout: '%Y-%m-%dT%H:%M:%S%z'
```


{{% /tab %}}

{{% tab "Kubernetes" %}}

Agregue las siguientes líneas a `values.yaml`:

```yaml
presets:
  logsCollection:
    enabled: true
    includeCollectorLogs: true
```

El receptor filelog necesita acceso a las rutas de los archivos. El ajuste preestablecido monta los volúmenes necesarios en el contenedor del collector para `/var/log/pods` y recopila todos los registros de `/var/log/pods/*/*/*.log`. Consulte [Componentes importantes para Kubernetes][1] para obtener una lista completa de los ajustes establecidos por el ajuste preestablecido.

La configuración del Collector establece una lista de operadores para realizar el parseo de los registros según diferentes formatos:

```yaml
filelog:
    include:
      - /var/log/pods/*/*/*.log
    exclude:
      - /var/log/pods/abc/*.log
    operators:
      - type: json_parser
      - type: trace_parser
        trace_id:
          parse_from: attributes.trace_id
        span_id:
          parse_from: attributes.span_id
        trace_flags:
          parse_from: attributes.trace_flags
      - type: time_parser
        parse_from: attributes.time
        layout: '%Y-%m-%dT%H:%M:%S%z'
```

[1]: https://opentelemetry.io/docs/kubernetes/collector/components/#filelog-receiver
{{% /tab %}}

{{< /tabs >}}

### Active las canalizaciones de integración de registros {#activate-log-integration-pipelines}

Las [canalizaciones de integración de registros][4] de Datadog realizan el parseo de los registros de tecnologías conocidas, como Java, Python, PostgreSQL o Kafka. Una canalización procesa los registros cuya etiqueta `source` coincide con su tecnología. Los registros recopilados con OpenTelemetry obtienen la etiqueta genérica `source:otlp_log_ingestion`, a menos que contengan el atributo de recurso `datadog.log.source`, que Datadog asigna a la etiqueta `source`.

Como práctica recomendada, establezca `datadog.log.source` en cada carga de trabajo cuyos registros lleguen a Datadog, tanto de aplicaciones como de middleware. Utilice la fuente de la canalización de integración coincidente: para una aplicación, su lenguaje (`java`, `go`, `python`, `nodejs`, `csharp`); para middleware, la fuente de registro de la integración (`postgresql`, `mysql`, `redis`, `kafka`, `nginx`). Esto funciona igual con los SDK de DDOT y los SDK upstream de OpenTelemetry, tanto para los registros exportados a través de OTLP como para los registros que el Collector lee de archivos.

{{< tabs >}}
{{% tab "Kubernetes" %}}

Anote la plantilla de pod de cada carga de trabajo:

```yaml
spec:
  template:
    metadata:
      annotations:
        resource.opentelemetry.io/datadog.log.source: postgresql
```

El procesador `k8sattributes` convierte las anotaciones de pod `resource.opentelemetry.io/*` en atributos de recurso cuando `extract.otel_annotations` es `true`. Agregue el procesador a la canalización de registros y asocie cada registro con su pod:

```yaml
processors:
  k8sattributes:
    extract:
      otel_annotations: true
    pod_association:
      - sources:
          - from: resource_attribute
            name: k8s.pod.uid
service:
  pipelines:
    logs:
      receivers: [otlp, filelog]
      processors: [k8sattributes, batch]
```

Para los registros leídos desde `/var/log/pods`, el operador `container` del receptor filelog extrae `k8s.pod.uid` de la ruta del archivo de registro.

{{% /tab %}}
{{% tab "Servidor" %}}

Para los registros que el Collector lee de archivos, establezca el atributo con la configuración `resource` del receptor filelog, con un receptor por tecnología:

```yaml
receivers:
  filelog/postgresql:
    include: [/var/log/postgresql/*.log]
    resource:
      datadog.log.source: postgresql
```

Para aplicaciones instrumentadas con un SDK de OpenTelemetry, establezca el atributo en el entorno de la aplicación:

```shell
OTEL_RESOURCE_ATTRIBUTES=datadog.log.source=java
```

{{% /tab %}}
{{< /tabs >}}

Una canalización de integración realiza el parseo del formato de registro predeterminado de su tecnología. Los formatos de registro personalizados, o las líneas de registro que los operadores del receptor filelog cambiaron, podrían no coincidir con las reglas de parseo de la canalización.

### Etiquetas personalizadas {#custom-tags}
Para agregar etiquetas personalizadas de Datadog a los registros, establezca el atributo `ddtags` en los registros. Por ejemplo, esto se puede hacer con el [procesador de transformación][3]:

```yaml
processors:
  transform:
    log_statements:
      - context: log
        statements:
          - set(attributes["ddtags"], "first_custom:tag, second_custom:tag")
```

## Datos recopilados {#data-collected}

Registros de los archivos configurados.


## Ejemplo de salida de registro {#example-logging-output}

```
ResourceLog #0
Resource SchemaURL: https://opentelemetry.io/schemas/1.6.1
Resource attributes:
     -> k8s.container.name: Str(loadgenerator)
     -> k8s.namespace.name: Str(otel-staging)
     -> k8s.pod.name: Str(opentelemetry-demo-loadgenerator-d8c4d699d-ztt98)
     -> k8s.container.restart_count: Str(1)
     -> k8s.pod.uid: Str(92bf09ed-0db9-4f69-a9d6-1dadf12e01aa)
     -> k8s.pod.ip: Str(192.168.55.78)
     -> cloud.provider: Str(aws)
     -> cloud.platform: Str(aws_ec2)
     -> cloud.region: Str(us-east-1)
     -> cloud.account.id: Str(XXXXXXXXX)
     -> cloud.availability_zone: Str(us-east-1c)
     -> host.id: Str(i-0368add8e328c28f7)
     -> host.image.id: Str(ami-08a2e6a8e82737230)
     -> host.type: Str(m5.large)
     -> host.name: Str(ip-192-168-53-115.ec2.internal)
     -> os.type: Str(linux)
     -> k8s.daemonset.uid: Str(6d6fef61-d4c7-4226-9b7b-7d6b893cb31d)
     -> k8s.daemonset.name: Str(opentelemetry-collector-agent)
     -> k8s.node.name: Str(ip-192-168-53-115.ec2.internal)
     -> kube_app_name: Str(opentelemetry-collector)
     -> kube_app_instance: Str(opentelemetry-collector)
     -> k8s.pod.start_time: Str(2023-11-20T12:53:23Z)
ScopeLogs #0
ScopeLogs SchemaURL:
InstrumentationScope
LogRecord #0
ObservedTimestamp: 2023-11-20 13:02:04.332021519 +0000 UTC
Timestamp: 2023-11-20 13:01:46.095736502 +0000 UTC
SeverityText:
SeverityNumber: Unspecified(0)
Body: Str( return wrapped_send(self, request, **kwargs))
Attributes:
     -> log.file.path: Str(/var/log/pods/otel-staging_opentelemetry-demo-loadgenerator-d8c4d699d-ztt98_92bf09ed-0db9-4f69-a9d6-1dadf12e01aa/loadgenerator/1.log)
     -> time: Str(2023-11-20T13:01:46.095736502Z)
     -> logtag: Str(F)
     -> log.iostream: Str(stderr)
Trace ID:
Span ID:
Flags: 0
```

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/filelogreceiver
[3]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/transformprocessor
[4]: /es/logs/log_configuration/pipelines/?tab=source#integration-pipelines