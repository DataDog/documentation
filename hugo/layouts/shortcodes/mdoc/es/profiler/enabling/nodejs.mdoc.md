<!--
Node.js profiler setup — self-contained.
No Configuration section: all configuration is shown inline in Installation.
-->

El generador de perfiles se incluye en los SDK de Datadog. Si ya está usando [APM para recopilar trazas][1] para su aplicación, puede omitir la instalación de la biblioteca e ir directamente a habilitar el generador de perfiles.

## Requisitos {% #requirements %}

Para obtener un resumen de las versiones mínimas y recomendadas del entorno de ejecución y del rastreador para todos los lenguajes, lea [Versiones de lenguaje y rastreador compatibles][2].

El generador de perfiles de Datadog requiere al menos Node.js 18.

La compatibilidad con Continuous Profiler está en versión preliminar para algunas plataformas sin servidor, como [AWS Lambda][4].

La compatibilidad con Continuous Profiler está en versión preliminar para Google Cloud Run.

## Instalación {% #installation %}

Para comenzar a generar perfiles de aplicaciones:

1. Asegúrese de que Datadog Agent v6+ esté instalado y en ejecución. Datadog recomienda usar [Datadog Agent v7+][3].

2. Instalar `dd-trace`:

   ```shell
   npm install --save dd-trace@latest
   ```

3. Habilite el generador de perfiles:

   {% tabs %}

   {% tab label="Variables de entorno" %}
   ```shell
   export DD_PROFILING_ENABLED=true
   export DD_ENV=prod
   export DD_SERVICE=my-web-app
   export DD_VERSION=1.0.3
   ```

   {% alert %}
   Si ya está usando Datadog APM, ya está llamando a `init` y no necesita hacerlo de nuevo. Si no es así, asegúrese de que el SDK y el generador de perfiles se carguen juntos:

   ```javascript
   node -r dd-trace/init app.js
   ```
   {% /alert %}
   {% /tab %}

   {% tab label="En el código" %}
   ```js
   const tracer = require('dd-trace').init({
     profiling: true,
     env: 'prod',
     service: 'my-web-app',
     version: '1.0.3'
   })
   ```

   {% alert %}
   Si ya está usando Datadog APM, ya está llamando a `init` y no necesita hacerlo de nuevo. Si no es así, asegúrese de que el SDK y el generador de perfiles se carguen juntos:

   ```javascript
   const tracer = require('dd-trace/init')
   ```
   {% /alert %}
   {% /tab %}

   {% /tabs %}

4. Después de un par de minutos, sus perfiles aparecen en la [página Datadog APM > Profiler][6]. Si no es así, consulte la guía de [solución de problemas][7].

5. Opcional: configure [Source Code Integration][5] para conectar sus datos de generación de perfiles con sus repositorios de Git.

6. Opcional: [cargar mapas de código fuente][8] (versión preliminar).

   {% callout url="" btn_hidden=true header="¡Únase a la versión preliminar!" %}
   La compatibilidad del generador de perfiles con los mapas de código fuente cargados está en versión preliminar.
   {% /callout %}

   Si despliega mapas de código fuente con su aplicación, el generador de perfiles los lee y produce ubicaciones mapeadas en los perfiles. Se admiten tanto los mapas de código fuente en archivos `.map` como los mapas de código fuente integrados. Para reducir el tamaño de los despliegues (por ejemplo, en entornos sin servidor), puede optar por no desplegar los mapas de código fuente y, en su lugar, cargarlos en Datadog.

   {% alert %}
   Los mapas de código fuente cargados requieren la versión 5.93.0 o posterior de dd-trace. Los archivos de código fuente desplegados también deben contener la anotación `@sourceMappingURL` para que el generador de perfiles sepa que debe usar los mapas cargados.
   {% /alert %}

[1]: /es/tracing/trace_collection/
[2]: /es/profiler/enabling/supported_versions/
[3]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[4]: /es/serverless/aws_lambda/profiling/
[5]: /es/integrations/guide/source-code-integration/?tab=nodejs
[6]: https://app.datadoghq.com/profiling
[7]: /es/profiler/profiler_troubleshooting/nodejs/
[8]: /es/real_user_monitoring/guide/upload-javascript-source-maps/
