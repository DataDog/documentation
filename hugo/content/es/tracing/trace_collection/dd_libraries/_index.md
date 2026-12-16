---
aliases:
- /es/tracing/languages
- /es/tracing/setup_overview/setup/undefined
- /es/tracing/setup_overview/setup/
- /es/tracing/trace_collection/automatic_instrumentation/dd_libraries/
title: Agregue el SDK de Datadog
---
## Descripción general {#overview}

Para instrumentar automáticamente su aplicación con las bibliotecas de Datadog:

1. [Instale y configure el Agent](#install-and-configure-the-agent).
2. [Agregue el SDK de Datadog a su código](#instrument-your-application).

Para exportar trazas a través de OTLP a un OpenTelemetry Collector en lugar del Datadog Agent, consulte [Uso de SDKs de DDOT][16].

## Instale y configure el Agent {#install-and-configure-the-agent}

Instale y configure el Datadog Agent para recibir trazas de su aplicación instrumentada. De forma predeterminada, el Datadog Agent está configurado para recibir trazas en su archivo `datadog.yaml` bajo `apm_config` con `enabled: true` y escucha datos de trazas en `http://localhost:8126`.

Para entornos en contenedores, siga los enlaces a continuación para habilitar la recopilación de trazas dentro del Datadog Agent.

### Containers {#containers}

1. Configure `apm_non_local_traffic: true` en la sección `apm_config` de su archivo principal [`datadog.yaml` de configuración][8].
2. Consulte las instrucciones de configuración específicas para asegurarse de que el Agent esté configurado para recibir trazas en un entorno de contenedores:

{{< card-grid card_width="170px" >}}
  {{< image-card href="/agent/docker/apm/?tab=java" src="integrations_logos/docker.png" alt="Docker" >}}
  {{< image-card href="/agent/kubernetes/apm/?tab=helm" src="integrations_logos/kubernetes.png" alt="Kubernetes" >}}
  {{< image-card href="/agent/amazon_ecs/apm/?tab=python" src="integrations_logos/amazon_ecs.png" alt="Amazon ECS" >}}
  {{< image-card href="/integrations/ecs_fargate/#trace-collection" src="integrations_logos/ecs_fargate.png" alt="ECS Fargate" >}}
{{< /card-grid >}}

3. El cliente de trazas intenta enviar trazas al socket de dominio Unix `/var/run/datadog/apm.socket` de forma predeterminada. Si el socket no existe, las trazas se envían a `http://localhost:8126`.

   Si se requiere un socket, servidor o puerto diferente, utilice la variable de entorno `DD_TRACE_AGENT_URL`. Por ejemplo:

   ```
   DD_TRACE_AGENT_URL=http://custom-hostname:1234
   DD_TRACE_AGENT_URL=unix:///var/run/datadog/apm.socket

   ```

   De manera similar, el cliente de trazas intenta enviar estadísticas al socket de dominio Unix `/var/run/datadog/dsd.socket`. Si el socket no existe, las estadísticas se envían a `http://localhost:8125`.

{{< site-region region="us3,us5,eu,gov,gov2,ap1,ap2,uk1" >}}

4. Configure `DD_SITE` en el Datadog Agent para {{< region-param key="dd_site" code="true" >}} para asegurarse de que el Agent envíe datos a la ubicación correcta de Datadog.

{{< /site-region >}}

### AWS Lambda {#aws-lambda}

Para configurar Datadog APM en AWS Lambda, consulte la documentación de [Rastreo de funciones Serverless][9].

### Otros entornos {#other-environments}

El rastreo está disponible para varios otros entornos, como  [Heroku][10], [Cloud Foundry][11], [AWS Elastic Beanstalk][12] y [Azure App Service][13].

Para otros entornos, consulte la documentación de [Integrations][14] para ese entorno y [contacte a soporte][15] si tiene algún problema con la configuración.

## Instrumente su aplicación {#instrument-your-application}

Configure su aplicación para enviar [trazas][2] utilizando uno de los siguientes SDK oficiales de Datadog:

{{< card-grid card_width="225px" image_width="200">}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/java" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/python" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/ruby" src="integrations_logos/ruby.png" alt="Ruby" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/go" src="integrations_logos/go-metro.png" alt="Go" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/nodejs" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/php" src="integrations_logos/php.png" alt="PHP" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/cpp" src="integrations_logos/cpp.png" alt="C++" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/rust/" src="integrations_logos/rust.png" alt="Rust" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/dotnet-core" src="integrations_logos/dotnet-core.png" alt=".Net" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/dotnet-framework" src="integrations_logos/dotnet-framework.png" alt=".Net" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/android" src="integrations_logos/android.png" alt="Android" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/ios" src="integrations_logos/ios_large.svg" alt="iOS" >}}
{{< /card-grid >}}

Para instrumentar una aplicación escrita en un lenguaje que no cuenta con soporte de biblioteca oficial, consulte la lista de [los SDK de la comunidad][1].


[1]: /es/extend/community/libraries/#apm-tracing-client-libraries
[2]: /es/tracing/glossary/#trace
[8]: /es/agent/configuration/agent-configuration-files/#agent-main-configuration-file
[9]: /es/tracing/serverless_functions/
[10]: /es/agent/basic_agent_usage/heroku/#installation
[11]: /es/integrations/cloud_foundry/#trace-collection
[12]: /es/integrations/amazon_elasticbeanstalk/
[13]: /es/infrastructure/serverless/azure_app_services/#overview
[14]: /es/integrations/
[15]: /es/help/
[16]: /es/opentelemetry/instrument/ddot_sdks/