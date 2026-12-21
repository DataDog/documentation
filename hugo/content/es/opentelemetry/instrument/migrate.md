---
description: Mueva la instrumentación existente a los SDK de DDOT o a los SDK upstream
  de OpenTelemetry, una carga de trabajo a la vez. Comience con los SDK de Datadog,
  los SDK upstream de OpenTelemetry o una configuración existente de OpenTelemetry
  Operator u OpenTelemetry Collector.
further_reading:
- link: /opentelemetry/instrument/troubleshooting/
  tag: Documentación
  text: Solucione problemas de instrumentación de aplicaciones
title: Migrar instrumentación existente
---
## Descripción general {#overview}

Utilice esta página para mover la instrumentación existente a OpenTelemetry. Cubre estos puntos de partida:

- [SDK de Datadog](#from-datadog-sdks), administrados manualmente o inyectados con Single Step Instrumentation
- [SDK upstream de OpenTelemetry](#from-upstream-opentelemetry-sdks)
- Una [configuración existente de OpenTelemetry Operator u OpenTelemetry Collector](#from-an-existing-opentelemetry-operator-or-opentelemetry-collector-setup)
- [SDK de DDOT, de regreso a los SDK upstream de OpenTelemetry](#from-ddot-sdks-to-upstream-opentelemetry-sdks)

Para una configuración nueva, consulte [Instrumente sus aplicaciones][1].

<div class="alert alert-info"><strong>Datadog recomienda encarecidamente migrar con su agente de codificación</strong> y el <a href="#migrate-with-your-coding-agent-recommended"><code>dd-apm</code> skill</a>. Una migración afecta a los SDK, los OpenTelemetry Collector, OpenTelemetry Operator, Datadog Agent, así como a los monitores y paneles; los cambios correctos dependen de su entorno. Los pasos en esta página resumen los cambios principales. El skill cubre las opciones para cada configuración.</div>

## Principios de migración {#migration-principles}

- **Inventaríe su configuración primero**: Los cambios correctos dependen de su entorno:
  - Cómo llegan los SDK a las aplicaciones: Single Step Instrumentation, OpenTelemetry Operator, la imagen de contenedor o el comando de inicio
  - Si ya están instalados OpenTelemetry Collectors, OpenTelemetry Operator o un Datadog Agent, cómo se instalaron y quién es responsable de ellos
  - La configuración que se debe conservar, como las canalizaciones y los exportadores, el muestreo, los nombres de servicio, la recopilación de registros y las capacidades específicas de Datadog en uso

  El skill `dd-apm` realiza este inventario por usted.
- **Migre de forma incremental**: mueva una carga de trabajo a la vez, o unas pocas a la vez, primero en un entorno que no sea de producción. Los servicios migrados y no migrados permanecen conectados en las mismas trazas mediante W3C Trace Context (consulte [Instrumentación mixta de OpenTelemetry y nativa de Datadog][13]). Para revertir una carga de trabajo, elimine su configuración de OpenTelemetry.
- **Ejecute un SDK por carga de trabajo**: una carga de trabajo ejecuta un SDK de DDOT o un SDK de Datadog. Un SDK de DDOT utiliza la semántica de OpenTelemetry sobre OTLP. Un SDK de Datadog utiliza la semántica de Datadog sobre los protocolos de Datadog. Nunca instrumente una carga de trabajo dos veces, por ejemplo, con Datadog Admission Controller y OpenTelemetry Operator.
- **Mantenga la identidad del servicio**: conserve el nombre del servicio, el entorno y la versión que la carga de trabajo ya tiene en Datadog. Su servicio de APM, monitores e historial continuarán entonces.
- **Verifique qué cambia antes de realizar el cambio**: enumere los monitores, los SLO y los paneles de la carga de trabajo. Actualice los que la migración afecta (consulte [Qué cambia](#what-changes)).

## Migre con su agente de codificación (recomendado) {#migrate-with-your-coding-agent-recommended}

<span id="migrate-to-ddot-with-your-coding-agent-recommended"></span>
<span id="migrate-to-ddot-with-a-coding-agent-recommended"></span>

El skill `dd-apm` funciona con agentes de codificación como Claude Code, Codex o Cursor. Inspecciona sus repositorios y sus clústeres si tiene acceso. Luego, adapta la configuración del SDK de OpenTelemetry, los OpenTelemetry Collectors, el recurso `Instrumentation` de OpenTelemetry Operator y el Datadog Agent según lo que encuentra. En Kubernetes, también verifica la configuración y soluciona fallas.

<div class="alert alert-info">El <code>dd-apm</code> El skill configura únicamente componentes de DDOT, como los SDK de DDOT y DDOT Collector. Para permanecer en los componentes de OpenTelemetry upstream, o para volver a ellos desde DDOT, siga los pasos en las secciones a continuación.</div>

{{< skill-callout
    title="Configure OpenTelemetry con un agente de codificación"
    text="Install the `dd-apm` skill in your AI coding agent for guided OpenTelemetry setup, for new setups and migrations."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

Apunte `kubectl` al clúster de destino. Comience con un clúster que no sea de producción. Luego, inicie su agente de codificación desde la raíz del repositorio que posee las aplicaciones y su configuración de implementación, y proporcióntele este prompt:

{{< skill-callout
    title="Proporcione un prompt a su agente de codificación"
    text="Copy this prompt into your AI coding agent after you install the `dd-apm` skill."
    action_name="copy_dd_apm_otel_setup_prompt"
    lang="text" >}}
Configure Datadog APM con OpenTelemetry en mi clúster de Kubernetes para las aplicaciones en este repositorio
{{< /skill-callout >}}

El mismo prompt funciona para una configuración nueva y para una migración. El skill inspecciona primero el repositorio y el clúster, y le pide que apruebe cada cambio. El agente de codificación informa los conflictos y las comprobaciones que no pudo ejecutar. Revise sus cambios antes de implementarlos.

## Desde los SDK de Datadog {#from-datadog-sdks}

Un SDK de DDOT es el mismo binario de SDK que el SDK de Datadog, con una configuración diferente. Para mover una carga de trabajo, cambie su configuración:

1. **Mantenga el SDK de Datadog instalado**: Agregue la [configuración del SDK de DDOT][3] desde la página del lenguaje correspondiente. Esto incluye la configuración principal, las variables que activan los SDK de DDOT y el Datadog Agent recomendado para las capacidades específicas de Datadog.
2. **Mantenga la identidad del servicio**: Mantenga el `service`, `env` y `version` que la carga de trabajo ya tiene en Datadog. Estos provienen de `DD_SERVICE`, `DD_ENV` y `DD_VERSION`, o de las etiquetas `tags.datadoghq.com/*`. De lo contrario, la carga de trabajo migrada puede aparecer como un servicio nuevo en Datadog APM.
   - **En Kubernetes**: Datadog recomienda las [convenciones de atributos de recursos de Kubernetes][14] de OpenTelemetry. Establezca los atributos de recursos del servicio con las anotaciones de pod `resource.opentelemetry.io/*`, tales como `resource.opentelemetry.io/service.name` y `resource.opentelemetry.io/deployment.environment.name`. OpenTelemetry Operator los lee cuando inyecta el SDK de OpenTelemetry. El procesador `k8s_attributes` de OpenTelemetry Collector también los lee.

     Para `service.version`, utilice la etiqueta de imagen del contenedor, con una etiqueta nueva para cada versión. OpenTelemetry Operator y el procesador `k8s_attributes` derivan `service.version` de la etiqueta, por lo que no tiene ninguna anotación que actualizar en cada lanzamiento.

     Es posible que haya establecido la versión manualmente en un valor que difiere de la etiqueta de la imagen, por ejemplo con `DD_VERSION` o la etiqueta `tags.datadoghq.com/version`. En ese caso, Datadog recomienda mantener esa versión. Establézcala con el mismo valor en tres lugares:
     - La etiqueta de pod `tags.datadoghq.com/version`
     - La anotación de pod `resource.opentelemetry.io/service.version`
     - La entrada `service.version` de `OTEL_RESOURCE_ATTRIBUTES`

     Consulte [Anotar sus cargas de trabajo][15].
   - **En otros lugares**: Establezca `OTEL_SERVICE_NAME`. Establezca `deployment.environment.name` y `service.version` en `OTEL_RESOURCE_ATTRIBUTES`.
3. **Si Single Step Instrumentation inyecta el SDK de Datadog**: mueva la carga de trabajo al [OpenTelemetry Operator][4], que inyecta el SDK de DDOT. Esto se aplica a las cargas de trabajo de Java, .NET, Node.js y Python. Las cargas de trabajo de Ruby y PHP no tienen SDK de DDOT, así que manténgalas en Single Step Instrumentation. En la plantilla de pod:
   - Agregue la anotación de inyección y la etiqueta `admission.datadoghq.com/enabled: "false"`. La etiqueta evita que el Datadog Admission Controller inyecte el SDK de Datadog.
   - Mantenga las etiquetas `tags.datadoghq.com/*`, con los mismos valores que las anotaciones `resource.opentelemetry.io/*`. El Datadog Agent utiliza estas etiquetas para etiquetar la telemetría que recopila sobre los contenedores.

   ```yaml
   apiVersion: apps/v1
   kind: Deployment
   metadata:
     name: my-service
     labels:
       # Datadog Unified Service Tagging: keep the current values
       tags.datadoghq.com/service: my-service
       tags.datadoghq.com/env: prod
       # Only if the version was set manually to a value that differs from the image tag
       tags.datadoghq.com/version: "1.2.3"
   spec:
     template:
       metadata:
         annotations:
           # <language>: java, dotnet, nodejs, or python
           instrumentation.opentelemetry.io/inject-<language>: <namespace>/<instrumentation-name>
           # OpenTelemetry service identity: the same values as the Datadog labels
           resource.opentelemetry.io/service.name: my-service
           resource.opentelemetry.io/deployment.environment.name: prod
           # Only if the version was set manually; otherwise service.version comes from the image tag
           resource.opentelemetry.io/service.version: "1.2.3"
         labels:
           tags.datadoghq.com/service: my-service
           tags.datadoghq.com/env: prod
           tags.datadoghq.com/version: "1.2.3" # only if the version was set manually
           # Stop the injection of the Datadog SDK by the Datadog Admission Controller
           admission.datadoghq.com/enabled: "false" # label values are strings: keep the quotes
       spec:
         containers:
           - name: my-service
             image: registry.example.com/my-service:1.2.3
             env:
               # The OpenTelemetry service identity, read from the pod annotations, so that each value is set once
               - name: OTEL_SERVICE_NAME
                 valueFrom:
                   fieldRef:
                     fieldPath: metadata.annotations['resource.opentelemetry.io/service.name']
               - name: OTEL_RESOURCE_ATTRIBUTES_DEPLOYMENT_ENVIRONMENT_NAME
                 valueFrom:
                   fieldRef:
                     fieldPath: metadata.annotations['resource.opentelemetry.io/deployment.environment.name']
               # Only if the version was set manually; otherwise remove it and its OTEL_RESOURCE_ATTRIBUTES entry
               - name: OTEL_RESOURCE_ATTRIBUTES_SERVICE_VERSION
                 valueFrom:
                   fieldRef:
                     fieldPath: metadata.annotations['resource.opentelemetry.io/service.version']
               - name: OTEL_RESOURCE_ATTRIBUTES
                 value: deployment.environment.name=$(OTEL_RESOURCE_ATTRIBUTES_DEPLOYMENT_ENVIRONMENT_NAME),service.version=$(OTEL_RESOURCE_ATTRIBUTES_SERVICE_VERSION)
   ```

   El OpenTelemetry Operator también establece la identidad del servicio a partir de las anotaciones `resource.opentelemetry.io/*` cuando inyecta el SDK de OpenTelemetry. Establecer `OTEL_SERVICE_NAME` y `OTEL_RESOURCE_ATTRIBUTES` en el contenedor hace que la identidad sea explícita. También mantiene la identidad cuando configura la carga de trabajo sin el OpenTelemetry Operator.
4. **Apunte la carga de trabajo a un OpenTelemetry Collector**: Datadog recomienda el [DDOT Collector][5], que está en Preview, como DaemonSet.
5. **Elimine la recopilación duplicada después de la verificación**: deshabilite las funciones de recopilación del Datadog Agent, como la recopilación de registros, solo después de confirmar que los OpenTelemetry Collectors recopilan la misma telemetría. Mantenga habilitado el agente de escucha de APM del Datadog Agent en el puerto `8126` para funciones como Live Debugger y Continuous Profiler. Puede deshabilitar Single Step Instrumentation cuando ningún servicio dependa de esta función para instalar su SDK.

La instrumentación personalizada con la API de OpenTelemetry sigue funcionando. Los tramos que crea con la Datadog API, como `@Trace` en Java, siguen pasando por el SDK de DDOT.

## Desde los SDK originales de OpenTelemetry {#from-upstream-opentelemetry-sdks}

<div class="alert alert-info">Los SDK originales de OpenTelemetry funcionan con Datadog. No necesita migrar a los SDK de DDOT para enviar sus trazas, métricas y registros a Datadog. Datadog recomienda los SDK de DDOT por sus capacidades específicas de Datadog, como Live Debugger, Dynamic Instrumentation y Continuous Profiler. Consulte <a href="/opentelemetry/instrument/ddot_sdks/">SDK de DDOT</a> y <a href="/opentelemetry/compatibility/">Compatibilidad de funciones</a>.</div>

Los SDK de DDOT utilizan la misma API de OpenTelemetry y la misma configuración estándar que los SDK originales de OpenTelemetry. Para mover una carga de trabajo:

1. **Reemplace el SDK original de OpenTelemetry por el SDK de DDOT**: Cambie la imagen de auto-instrumentación del recurso `Instrumentation`, el paquete del SDK o, para Go, la herramienta de compilación. Consulte [Inyección automática con OpenTelemetry Operator][4] y las [páginas de los lenguajes][3].
2. **Mantenga su instrumentación de la API de OpenTelemetry y las variables de entorno estándar de OpenTelemetry**: Agregue las variables que activan los SDK de DDOT.
3. **Revise el código que configura el SDK original de OpenTelemetry**: Esto incluye los proveedores de trazadores, medidores y registradores, procesadores y exportadores que crea la aplicación. El SDK de DDOT los configura por sí mismo.
4. **Verifique las bibliotecas originales de instrumentación de OpenTelemetry que registra la aplicación**: Cuando el SDK de DDOT también instrumenta la misma biblioteca, mantenga solo una de ellas. Consulte [Bibliotecas de instrumentación de OpenTelemetry][7].

## Desde una configuración existente de OpenTelemetry Operator u OpenTelemetry Collector {#from-an-existing-opentelemetry-operator-or-opentelemetry-collector-setup}

<span id="existing-opentelemetry-operator-and-opentelemetry-collector-setups"></span>

- **OpenTelemetry Operator**: Cambie las imágenes del recurso `Instrumentation` por las imágenes del SDK de DDOT. Agregue las variables que activan los SDK de DDOT. Consulte [Inyección automática con OpenTelemetry Operator][4].
- **OpenTelemetry Collector**: Mantenga las canalizaciones y los exportadores existentes, y agregue la exportación a Datadog. Empareje cada conector con su exportador: el conector de Datadog con el exportador de Datadog, o el conector de métricas de tramos con el exportador OTLP HTTP. No mezcle los pares. Con el exportador de Datadog, las métricas del conector de métricas de tramos se facturan como métricas personalizadas. Con el exportador OTLP HTTP, el conector de Datadog no produce métricas de traza.

## De los SDK de DDOT a los SDK originales de OpenTelemetry {#from-ddot-sdks-to-upstream-opentelemetry-sdks}

1. Vuelva a cambiar la imagen o el paquete del SDK de DDOT por el SDK original de OpenTelemetry. Para Go, cambie la herramienta de compilación.
2. Elimine las variables del SDK de DDOT.

La instrumentación de la API de OpenTelemetry y la configuración estándar permanecen iguales. Las capacidades específicas de Datadog, como Live Debugger y Dynamic Instrumentation, ya no están disponibles. El código que utiliza API específicas de Datadog puede necesitar cambios.

## Qué cambia {#what-changes}

| | De los SDK de Datadog a los SDK de DDOT | De los SDK originales de OpenTelemetry a los SDK de DDOT |
|---|---|---|
| **Nombres de operación y métricas de traza de Datadog APM** (`trace.<operation>.hits`) | Java los mantiene, por ejemplo `servlet.request`. En Python, Node.js, .NET y Go, algunos tramos reciben nombres de operación diferentes. Por ejemplo, `http.server.request` reemplaza a `flask.request` o `aspnet_core.request`. | Algunos nombres cambian. Los SDK de DDOT pueden usar nombres específicos de la integración, como `servlet.request` en Java. Con los SDK originales de OpenTelemetry, estos tramos reciben nombres como `http.server.request`. |
| **Nombres de recursos y etiquetas HTTP de Datadog APM** | Siga las Convenciones Semánticas de OpenTelemetry. Los tramos de cliente HTTP y los tramos de servidor HTTP sin una ruta de un marco de trabajo reciben el método como nombre de recurso, por ejemplo `GET`. | Sin cambios |
| **Métricas de tiempo de ejecución** | Reemplazadas por las métricas de tiempo de ejecución de OpenTelemetry, como `jvm.memory.used` | Sin cambios |
| **Registros** | Mantenga `DD_LOGS_INJECTION=true` para la correlación de trazas y registros. El valor de `DD_LOGS_OTEL_ENABLED` depende del lenguaje. Consulte cada [página de idioma][3]. | Los registros que llegaron a Datadog solo por OTLP mediante la instrumentación de una biblioteca de registro original, como Log4j 2 en Java, ya no se exportan. Recopile estos registros de la salida estándar. |

Antes de cambiar una carga de trabajo, actualice los monitores, los SLO y los paneles que realicen cualquiera de las siguientes acciones:

- Consultar sus métricas de traza
- Filtrar por `operation_name` o `resource_name`
- Usar sus métricas de tiempo de ejecución

Para los tramos de cliente HTTP, `DD_TRACE_HTTP_CLIENT_PATH_RESOURCE_NAME_MAPPING` asigna rutas de solicitud a nombres de recursos. Por ejemplo, `/users/*:/users/?` da como resultado `GET /users/?`.

## Verifique {#verify}

Para cada carga de trabajo migrada:

1. Revise los [registros de inicio][10] del SDK de DDOT para obtener la configuración efectiva de OpenTelemetry.
2. Compare las trazas, las métricas de traza y los registros del servicio antes y después del cambio, en el [Trace Explorer][11] y en la página del servicio.
3. Verifique que sus trazas permanezcan conectadas con los servicios que no ha migrado.

Si tiene problemas, consulte [Solución de problemas de instrumentación de aplicaciones][12].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/opentelemetry/instrument/
[3]: /es/opentelemetry/instrument/manually_managed_sdks/
[4]: /es/opentelemetry/instrument/automatic_injection/
[5]: /es/opentelemetry/setup/ddot_collector/
[7]: /es/opentelemetry/instrument/instrumentation_libraries/
[10]: /es/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[11]: /es/tracing/trace_explorer/
[12]: /es/opentelemetry/instrument/troubleshooting/
[13]: /es/opentelemetry/instrument/mixed_instrumentation/
[14]: https://opentelemetry.io/docs/specs/semconv/non-normative/k8s-attributes/
[15]: /es/opentelemetry/instrument/automatic_injection/#annotate-your-workloads