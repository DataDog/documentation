---
description: Solucione problemas de instrumentación de OpenTelemetry con los SDK de
  DDOT y los SDK upstream de OpenTelemetry, inyectados por OpenTelemetry Operator
  o administrados manualmente.
further_reading:
- link: /opentelemetry/troubleshooting/
  tag: Documentación
  text: 'Solución de problemas de OpenTelemetry: OpenTelemetry Collector, nombres
    de servidor y etiquetas'
- link: /tracing/troubleshooting/tracer_startup_logs/
  tag: Documentación
  text: Registros de inicio
- link: https://opentelemetry.io/docs/platforms/kubernetes/operator/troubleshooting/automatic/
  tag: Sitio externo
  text: Solucione problemas de la instrumentación automática de OpenTelemetry Operator
title: Solucione problemas de instrumentación de aplicaciones
---
## Descripción general {#overview}

Utilice esta página para solucionar problemas de instrumentación de aplicaciones con cualquiera de los métodos de configuración: [inyección automática con OpenTelemetry Operator][1] o [SDK de OpenTelemetry administrados manualmente][2]. Para problemas con OpenTelemetry Collector, nombres de servidor y etiquetas, consulte [Solución de problemas de OpenTelemetry][3].

Comience verificando la configuración efectiva del SDK de OpenTelemetry: su punto de conexión OTLP, protocolo y señales habilitadas. Con los SDK de DDOT, verifique los [registros de inicio][4]. Un registro de configuración no confirma que la telemetría se esté entregando.

## OpenTelemetry Operator no inyecta el SDK de OpenTelemetry {#the-opentelemetry-operator-doesnt-inject-the-opentelemetry-sdk}

**Síntoma**: Los pods se inician sin el SDK de OpenTelemetry. No tienen ningún contenedor de inicialización `opentelemetry-auto-instrumentation-*` ni variables de entorno `OTEL_*`.

**Resolución**:

- **Ubicación de la anotación**: Coloque la anotación `instrumentation.opentelemetry.io/inject-<language>` en la **plantilla de pod** (`spec.template.metadata.annotations`), no en los metadatos del Deployment.
- **Reinicio de pod**: Reinicie los pods después de agregar la anotación o cambiar el recurso `Instrumentation`, por ejemplo con `kubectl rollout restart deployment/my-app -n my-namespace`. OpenTelemetry Operator inyecta pods solo cuando se crean.
- **`Instrumentation` recurso**: Cree el recurso `Instrumentation` en el espacio de nombres de la carga de trabajo o indique su nombre en la anotación como `<namespace>/<instrumentation-name>`. Cuando un espacio de nombres tiene varios recursos `Instrumentation`, la anotación debe nombrar uno.
- **Estado de OpenTelemetry Operator**: Verifique que OpenTelemetry Operator y su webhook de admisión se estén ejecutando. Lea los registros de OpenTelemetry Operator para detectar errores de inyección. El webhook necesita un certificado, normalmente de cert-manager.

## Los tramos están duplicados {#spans-are-duplicated}

**Síntoma**: Cada solicitud produce dos trazas o dos tramos para la misma operación, o dos servicios con el mismo nombre.

**Causa**: Dos SDK o instrumentaciones de OpenTelemetry se ejecutan para el mismo código.

**Resolución**: Ejecute un SDK de OpenTelemetry por proceso de aplicación:

- **Datadog Admission Controller y OpenTelemetry Operator**: Ambos inyectan un SDK en el mismo pod. Agregue la etiqueta `admission.datadoghq.com/enabled: "false"` a la plantilla del pod para que Datadog Admission Controller (Datadog Operator, Single Step Instrumentation) no inyecte un SDK de Datadog. Debe ser una etiqueta, no una anotación.
- **SDK de OpenTelemetry inyectados y empaquetados**: La aplicación ya incluye un SDK de OpenTelemetry, por ejemplo, OpenTelemetry Spring Boot starter, y OpenTelemetry Operator inyecta otro. Para estas cargas de trabajo, utilice `instrumentation.opentelemetry.io/inject-sdk` en lugar de `inject-<language>`, o elimine el SDK empaquetado.
- **Bibliotecas de instrumentación**: La aplicación registra una biblioteca de instrumentación de OpenTelemetry upstream para una biblioteca que el SDK de DDOT también instrumenta. Consulte [Uso de bibliotecas de instrumentación de OpenTelemetry upstream][5].

## Ninguna telemetría llega a OpenTelemetry Collector {#no-telemetry-reaches-the-opentelemetry-collector}

**Síntoma**: Los registros de inicio muestran el SDK de OpenTelemetry, pero no llegan trazas, métricas ni registros a OpenTelemetry Collector o a Datadog.

**Resolución**:

- **Punto de conexión y protocolo**: Haga coincidir `OTEL_EXPORTER_OTLP_PROTOCOL` con el puerto. El puerto `4318` es OTLP sobre HTTP y el puerto `4317` es OTLP sobre gRPC. El SDK de OpenTelemetry upstream para Python utiliza `grpc` de forma predeterminada. El SDK de DDOT para Node.js solo admite `http/json`. Consulte los protocolos admitidos en cada [página de lenguaje][2].
- **Variables del SDK de DDOT**: Configure `OTEL_TRACES_EXPORTER=otlp` y las otras variables que activan los SDK de DDOT. Sin ellas, un SDK de DDOT envía sus trazas al Datadog Agent en lugar de a OpenTelemetry Collector.
- **Accesibilidad**: En Kubernetes, apunte el SDK de OpenTelemetry al Service de `daemon` OpenTelemetry Collector, que se ejecuta en cada nodo. Verifique que ninguna política de red bloquee el tráfico.

## Faltan servicios o métricas de traza en APM {#services-or-trace-metrics-are-missing-in-apm}

**Síntoma**: Las trazas llegan a Datadog, pero el servicio no aparece en Catalog, o faltan su tasa de solicitudes, sus errores y su latencia.

**Resolución**:

- **Métricas de traza con SDK de DDOT**: Configure `OTEL_TRACES_SPAN_METRICS_ENABLED=false` para que OpenTelemetry Collector calcule las métricas de traza de cada servicio una sola vez.
- **Canalización de OpenTelemetry Collector**: Verifique que la canalización tenga el conector de Datadog con el exportador de Datadog, o el conector de métricas de tramos con el exportador OTLP HTTP. Consulte [Faltan servicios o métricas de traza en APM][6] en la solución de problemas de OpenTelemetry.

## El nombre, la versión o el entorno del servicio es incorrecto {#the-service-name-version-or-environment-is-wrong}

**Síntoma**: El servicio aparece como `unknown_service`, con el nombre incorrecto o sin su versión o entorno.

**Resolución**:

- **`service.name`**: Configúrelo con la variable de entorno `OTEL_SERVICE_NAME`, o en Kubernetes con la anotación de pod `resource.opentelemetry.io/service.name`.
- **`service.version`**: En Kubernetes, permita que provenga de la etiqueta de la imagen del contenedor, siguiendo las [convenciones de atributos de recursos de Kubernetes][7] de OpenTelemetry. De lo contrario, configúrelo en `OTEL_RESOURCE_ATTRIBUTES`.
- **`deployment.environment.name`**: Configúrelo en `OTEL_RESOURCE_ATTRIBUTES`, o en el `resource.resourceAttributes` del recurso `Instrumentation`.

## Las trazas usan semántica de Datadog {#traces-use-datadog-semantics}

**Síntoma**: Los tramos de un SDK de DDOT llevan atributos de Datadog, como `http.status_code`, en lugar de los de OpenTelemetry, como `http.response.status_code`.

**Resolución**: Configure `DD_TRACE_OTEL_SEMANTICS_ENABLED=true` con las otras variables que activan los SDK de DDOT. Utilice al menos la versión mínima indicada en su [página de lenguaje][2].

## Los registros están duplicados, no están correlacionados con las trazas o no se han parseado {#logs-are-duplicated-not-correlated-with-traces-or-not-parsed}

**Síntoma**: La misma línea de registro aparece dos veces en Datadog, los registros no tienen ID de traza o sus atributos no se parsean.

**Resolución**:

- **Registros duplicados**: Con `DD_LOGS_OTEL_ENABLED=true`, los SDK de DDOT para .NET y Python también exportan los registros `ILogger` y `logging` a través de OTLP. Esto duplica los registros recopilados de la salida estándar. Configure `DD_LOGS_OTEL_ENABLED=false` para estos lenguajes.
- **No hay ID de traza con los SDK de DDOT**: Configure `DD_LOGS_INJECTION=true`. En Node.js, configure también `DD_LOGS_OTEL_ENABLED=false`, porque `DD_LOGS_OTEL_ENABLED=true` desactiva la inyección de registros. Registre en JSON para que Datadog lea los ID de traza y de tramo sin reglas de parseo.
- **No parseado**: Configure el atributo de recurso `datadog.log.source`, por ejemplo `java`, para activar la [canalización de integración de registros][8] de Datadog. En Kubernetes, utilice la anotación de pod `resource.opentelemetry.io/datadog.log.source`.

## Las capacidades específicas de Datadog no funcionan {#datadog-specific-capabilities-dont-work}

**Síntoma**: Continuous Profiler, Live Debugger, Dynamic Instrumentation o Data Streams Monitoring no tienen datos, mientras que las trazas, las métricas y los registros funcionan.

**Resolución**:

- **SDK de OpenTelemetry**: Estas capacidades necesitan un SDK de DDOT, no un SDK upstream de OpenTelemetry.
- **Datadog Agent**: Configure `DD_AGENT_HOST` para que apunte a un Datadog Agent al que la aplicación pueda acceder en el puerto `8126`. El Datadog Agent actúa como proxy para Remote Configuration y transporta los datos de estas capacidades.
- **Variables de capacidad**: Active cada capacidad con su variable, por ejemplo `DD_PROFILING_ENABLED=true`. Para conocer los requisitos de cada capacidad, consulte [Compatibilidad de funciones][9].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/opentelemetry/instrument/automatic_injection/
[2]: /es/opentelemetry/instrument/manually_managed_sdks/
[3]: /es/opentelemetry/troubleshooting/
[4]: /es/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[5]: /es/opentelemetry/instrument/instrumentation_libraries/
[6]: /es/opentelemetry/troubleshooting/#services-or-trace-metrics-are-missing-in-apm
[7]: https://opentelemetry.io/docs/specs/semconv/non-normative/k8s-attributes/
[8]: /es/opentelemetry/config/log_collection/#activate-log-integration-pipelines
[9]: /es/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups