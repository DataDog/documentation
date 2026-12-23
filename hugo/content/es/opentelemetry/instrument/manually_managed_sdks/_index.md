---
description: Agregue un SDK de DDOT o un SDK de OpenTelemetry upstream a la compilación
  o implementación de su aplicación y configúrelo con variables de entorno.
further_reading:
- link: /opentelemetry/instrument/
  tag: Documentación
  text: Instrumente sus aplicaciones
- link: /opentelemetry/instrument/configuration/
  tag: Documentación
  text: Soporte de variables de entorno de OpenTelemetry
title: SDK administrados manualmente
---
## Descripción general {#overview}

Con los SDK de OpenTelemetry administrados manualmente, usted agrega el SDK de OpenTelemetry a la compilación, imagen o comando de inicio de la aplicación. Usted lo configura con variables de entorno. Este enfoque funciona en Kubernetes, en otros contenedores, en hosts y en entornos sin servidor. En Kubernetes, puede optar por dejar que OpenTelemetry Operator inyecte el SDK. Consulte [Instrumente sus aplicaciones][1].

Cada página de lenguaje muestra el SDK de DDOT y el SDK de OpenTelemetry upstream uno al lado del otro. Los pasos son los mismos: establezca la configuración principal (identidad del servicio y exportación OTLP a OpenTelemetry Collector), instale el SDK e inicie la aplicación. Para un SDK de DDOT, también debe establecer algunas variables de entorno que lo activen. Usted elige el SDK y OpenTelemetry Collector de forma independiente.

Datadog recomienda configurar OpenTelemetry con un agente de codificación y la skill `dd-apm`. La skill adapta sus aplicaciones, incluida su configuración de compilación e implementación. Consulte [Configure con su agente de codificación][5].

<div class="alert alert-info">El <code>dd-apm</code> La skill configura solo componentes de DDOT, como los SDK de DDOT y DDOT Collector. Para los SDK de OpenTelemetry upstream, siga las páginas de lenguaje.</div>

{{< skill-callout
    title="Configure OpenTelemetry con un agente de codificación"
    text="Install the `dd-apm` skill in your AI coding agent for guided OpenTelemetry setup, for new setups and migrations."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

{{< tabs >}}
{{% tab "DDOT (recomendado)" %}}

{{< img src="/opentelemetry/instrument/manually_managed_sdks/otel-manually-managed-ddot-and-datadog-agent.png" alt="Su compilación, imagen o comando de inicio agrega el SDK de DDOT, la versión de Datadog de los SDK de OpenTelemetry, a su aplicación, y las variables de entorno lo configuran: las variables OTEL_*, además de las variables DD_* que activan los SDK de DDOT. El SDK de DDOT envía trazas, métricas y registros a través de OTLP a DDOT Collector, que los envía a Datadog. Un Datadog Agent para los complementos, que no recopila telemetría central de OpenTelemetry, actúa como proxy de Remote Configuration para el SDK de DDOT y envía los datos de los complementos a Datadog." style="width:100%;" >}}

El SDK de DDOT envía sus trazas, métricas y registros a través de OTLP a OpenTelemetry Collector. Para usar los complementos, como Live Debugger y Continuous Profiler, Datadog recomienda un [Datadog Agent para los complementos](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons).

{{% /tab %}}
{{% tab "OpenTelemetry upstream" %}}

{{< img src="/opentelemetry/instrument/manually_managed_sdks/otel-manually-managed-upstream.png" alt="Su compilación, imagen o comando de inicio agrega el SDK de OpenTelemetry upstream, mantenido por la comunidad de OpenTelemetry, a su aplicación, y las variables de entorno estándar OTEL_* lo configuran. El SDK de OpenTelemetry upstream envía trazas, métricas y registros a través de OTLP a upstream OpenTelemetry Collector, que los envía a Datadog." style="width:100%;" >}}

El SDK de OpenTelemetry upstream envía sus trazas, métricas y registros a través de OTLP a OpenTelemetry Collector.

{{% /tab %}}
{{< /tabs >}}

## Requisitos previos {#prerequisites}

Necesita un receptor OTLP al que la aplicación pueda acceder. Datadog recomienda [DDOT Collector][2], que se encuentra en versión preliminar. [upstream OpenTelemetry Collector][3] también funciona. Puede conservar un receptor OTLP existente si cumple con sus requisitos de enrutamiento de telemetría.

## Elija su lenguaje {#choose-your-language}

{{< card-grid card_width="170px" image_width="150" >}}
  {{< image-card href="/opentelemetry/instrument/manually_managed_sdks/java/" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/opentelemetry/instrument/manually_managed_sdks/dotnet/" src="integrations_logos/dotnet_text.png" alt=".NET" >}}
  {{< image-card href="/opentelemetry/instrument/manually_managed_sdks/nodejs/" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/opentelemetry/instrument/manually_managed_sdks/python/" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/opentelemetry/instrument/manually_managed_sdks/go/" src="integrations_logos/go-metro.png" alt="Go" >}}
{{< /card-grid >}}

Para los otros lenguajes, consulte [SDK de OpenTelemetry upstream][4].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/opentelemetry/instrument/
[2]: /es/opentelemetry/setup/ddot_collector/
[3]: /es/opentelemetry/setup/collector_exporter/
[4]: /es/opentelemetry/instrument/upstream_otel_sdks/
[5]: /es/opentelemetry/instrument/#set-up-with-your-coding-agent-recommended