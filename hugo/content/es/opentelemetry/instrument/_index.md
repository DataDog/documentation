---
description: Instrumente aplicaciones con OpenTelemetry utilizando los SDK de DDOT
  o los SDK upstream de OpenTelemetry. Inyecte el SDK con el OpenTelemetry Operator
  en Kubernetes, o instálelo y adminístrelo usted mismo.
further_reading:
- link: https://opentelemetry.io/docs/concepts/instrumentation/
  tag: Sitio externo
  text: Instrumentación de OpenTelemetry
- link: /opentelemetry/compatibility/
  tag: Documentación
  text: Compatibilidad de funciones de OpenTelemetry
- link: /tracing/trace_collection/
  tag: Documentación
  text: Instrumentación de aplicaciones con SDK de Datadog
title: Instrumente sus aplicaciones
---
## Descripción general {#overview}

Para instrumentar una aplicación con OpenTelemetry para Datadog:

1. **Agregue un SDK de OpenTelemetry al proceso de la aplicación**: Cuando el SDK se carga, su instrumentación sin código crea spans, métricas y registros para los frameworks y bibliotecas compatibles. Ejecute un SDK por proceso de aplicación para evitar la instrumentación duplicada.
2. **Ejecute un OpenTelemetry Collector** (recomendado): El OpenTelemetry Collector recibe la telemetría de sus aplicaciones a través de OTLP, la enriquece y procesa, y la envía a Datadog. Datadog lo recomienda en Kubernetes, hosts y máquinas virtuales. Donde no pueda ejecutar un OpenTelemetry Collector, como en funciones serverless y plataformas administradas, sus aplicaciones pueden enviar OTLP directamente a Datadog.
3. **Agregue instrumentación personalizada** (opcional): Agregue sus propios spans, métricas, registros y atributos para su lógica de negocio.

Datadog recomienda los componentes DDOT por sus capacidades específicas de Datadog: [SDK de DDOT][6] y el [Collector de DDOT][1], ambos en versión preliminar (Preview). Los SDK originales de OpenTelemetry y el [OpenTelemetry Collector original][2] también funcionan. También puede enviar datos de OpenTelemetry a través del Datadog Agent. Consulte [Enviar datos de OpenTelemetry a Datadog][3].

Si ya tiene instrumentación de OpenTelemetry o Datadog, consulte [Migrar instrumentación existente][12] para moverla a OpenTelemetry o para ajustar una configuración de OpenTelemetry existente para Datadog.

## Configure con su agente de codificación (recomendado) {#set-up-with-your-coding-agent-recommended}

Utilice un agente de codificación, como Claude Code, Codex o Cursor, con la habilidad `dd-apm` para configurar OpenTelemetry. Funciona para configuraciones nuevas y existentes: sin instrumentación, con SDK de OpenTelemetry, SDK de Datadog o una combinación.

- **En Kubernetes**: La habilidad instala los SDK de OpenTelemetry a través del OpenTelemetry Operator y los OpenTelemetry Collectors, o adapta su configuración existente y mantiene la instrumentación de OpenTelemetry que ya está implementada. Luego verifica cada señal en Datadog y soluciona los fallos.
- **En hosts y máquinas virtuales**: La habilidad adapta sus aplicaciones y su configuración de compilación y despliegue. No instala un OpenTelemetry Collector, así que configure uno primero. Consulte [Enviar datos de OpenTelemetry a Datadog][3].

<div class="alert alert-info">El <code>dd-apm</code> La habilidad configura solo componentes de DDOT, como los SDK de DDOT y el DDOT Collector. Para una configuración upstream, elija un método de configuración y un SDK de OpenTelemetry a continuación.</div>

{{< skill-callout
    title="Configure OpenTelemetry con un agente de codificación"
    text="Install the `dd-apm` skill in your AI coding agent for guided OpenTelemetry setup, for new setups and migrations."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

En Kubernetes, apunte `kubectl` al clúster de destino. Comience con un clúster que no sea de producción. Luego, inicie su agente de codificación desde la raíz del repositorio que contiene las aplicaciones y su configuración de despliegue, y dele esta instrucción:

{{< skill-callout
    title="Dé una instrucción a su agente de codificación"
    text="Copy this prompt into your AI coding agent after you install the `dd-apm` skill."
    action_name="copy_dd_apm_otel_setup_prompt"
    lang="text" >}}
Configure Datadog APM con OpenTelemetry en mi clúster de Kubernetes para las aplicaciones en este repositorio
{{< /skill-callout >}}

La misma instrucción sirve para una configuración nueva y para una migración. La habilidad inspecciona primero el repositorio y el clúster, y le pide que apruebe cada cambio. Revise los cambios del agente de codificación antes de implementarlos.

Para configurar OpenTelemetry usted mismo, elija un método de configuración y un SDK de OpenTelemetry.

## Elija un método de configuración {#choose-a-setup-method}

| | Inyección automática con el OpenTelemetry Operator | SDK de OpenTelemetry gestionados manualmente |
|---|---|---|
| **Cómo funciona** | En Kubernetes, el [OpenTelemetry Operator][4] inyecta el SDK de OpenTelemetry en los pods anotados al inicio. | Usted agrega el SDK de OpenTelemetry a la compilación, imagen o comando de inicio de la aplicación. |
| **Cambios en el código o la imagen** | No | Sí, en la compilación o el despliegue |
| **Plataformas** | Kubernetes | Kubernetes, otros contenedores, hosts y entornos sin servidor |
| **Configuración** | Centralizada en el recurso `Instrumentation`, con anotaciones por carga de trabajo | Por aplicación, con variables de entorno |
| **Ideal para** | Instrumentar muchos servicios de Kubernetes de la misma manera. Datadog lo recomienda en Kubernetes. | Cargas de trabajo donde el OpenTelemetry Operator no es una opción, por ejemplo, fuera de Kubernetes |

En Kubernetes, Datadog recomienda que también utilice el OpenTelemetry Operator para inyectar la configuración de los SDK administrados manualmente, incluidas todas las aplicaciones Go. Consulte [Anote sus cargas de trabajo][15].

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/instrument/automatic_injection/" >}}Inyecte SDK de OpenTelemetry con el OpenTelemetry Operator{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/instrument/manually_managed_sdks/" >}}Utilice SDK de OpenTelemetry administrados manualmente{{< /nextlink >}}
{{< /whatsnext >}}

## Elija un SDK de OpenTelemetry {#choose-an-opentelemetry-sdk}

Ambos métodos de configuración admiten SDK de DDOT y SDK upstream de OpenTelemetry, con los mismos pasos. Cada página de configuración los muestra en pestañas separadas. Datadog recomienda los SDK de DDOT.

| | SDK de DDOT (Preview, recomendados) | SDK upstream de OpenTelemetry |
|---|---|---|
| **Qué es** | La versión de Datadog de los SDK de OpenTelemetry | Los SDK de OpenTelemetry mantenidos por el proyecto OpenTelemetry |
| **Telemetría** | Trazas, métricas y registros a través de OTLP, siguiendo las OpenTelemetry Semantic Conventions | Trazas, métricas y registros a través de OTLP, siguiendo las OpenTelemetry Semantic Conventions |
| **Capacidades específicas de Datadog** | Live Debugger, Dynamic Instrumentation, Continuous Profiler, Database Monitoring a nivel de consulta SQL, Data Streams Monitoring, Data Jobs Monitoring, App and API Protection, Code Security, Feature Flags y muestreo al inicio de la traza configurado de forma remota. Algunos necesitan el [Datadog Agent para los complementos][14]. Consulte [Compatibilidad de funciones][8]. | Ninguna |
| **Soporte** | Mantenido y respaldado por Datadog. Soporte de mejor esfuerzo durante Preview | Mantenido por la comunidad de OpenTelemetry. Soporte de mejor esfuerzo por parte de Datadog |
| **Lenguajes** | Java, .NET, Node.js, Python y Go | Todos los lenguajes de OpenTelemetry |
| **Ideal para** | Usar las capacidades específicas de Datadog | Mantener una configuración upstream existente, seguir una política que solo permita componentes de OpenTelemetry upstream o cubrir lenguajes que los SDK de DDOT no admiten |

Ambos utilizan las API de OpenTelemetry y la misma configuración central. Puede cambiar el paquete o la imagen del SDK y mantener su instrumentación basada en código. Consulte [SDK de DDOT][6] y [SDK upstream de OpenTelemetry][7]. Para ejecutar la instrumentación de OpenTelemetry y la instrumentación nativa de Datadog en paralelo, consulte [Instrumentación mixta de OpenTelemetry y nativa de Datadog][13].

## Agregar instrumentación personalizada {#add-custom-instrumentation}

<span id="customize-spans"></span>

La instrumentación sin código cubre los frameworks y las bibliotecas compatibles. Para obtener visibilidad de su propio código, agregue sus propios tramos, métricas, registros y atributos:

| | Instrumentación basada en código con la API de OpenTelemetry | Dynamic Instrumentation (solo SDK de DDOT) |
|---|---|---|
| **Cómo funciona** | Cree tramos, métricas, registros y atributos con la API de OpenTelemetry en su código. | Agregue tramos, atributos de tramo, métricas y registros desde la interfaz de usuario de Datadog. Se aplican en tiempo de ejecución. |
| **Cambios de código y nuevos despliegues** | Sí | No |
| **SDK de OpenTelemetry** | SDK de DDOT y SDK de OpenTelemetry upstream | SDK de DDOT con un Datadog Agent |

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/instrument/code_based_instrumentation/" >}}Agregue tramos, métricas y registros con la API de OpenTelemetry{{< /nextlink >}}
    {{< nextlink href="/tracing/trace_collection/dynamic_instrumentation/" >}}Agregue tramos, métricas y registros con Dynamic Instrumentation (SDK de DDOT){{< /nextlink >}}
{{< /whatsnext >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/opentelemetry/setup/ddot_collector/
[2]: /es/opentelemetry/setup/collector_exporter/
[3]: /es/opentelemetry/setup/
[4]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
[6]: /es/opentelemetry/instrument/ddot_sdks/
[7]: /es/opentelemetry/instrument/upstream_otel_sdks/
[8]: /es/opentelemetry/compatibility/#feature-compatibility
[12]: /es/opentelemetry/instrument/migrate/
[13]: /es/opentelemetry/instrument/mixed_instrumentation/
[14]: /es/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons
[15]: /es/opentelemetry/instrument/automatic_injection/#annotate-your-workloads