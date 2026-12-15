<!--
Python profiler setup — self-contained.
-->

El generador de perfiles se incluye en los SDK de Datadog. Si ya está utilizando [APM para recopilar trazas][1] para su aplicación, puede omitir la instalación de la biblioteca e ir directamente a habilitar el generador de perfiles.

## Requisitos {% #requirements %}

Para obtener un resumen de las versiones mínimas y recomendadas de tiempo de ejecución y rastreador en todos los lenguajes, lea [Versiones de lenguaje y rastreador compatibles][2].

- Verifique que sus versiones de Python y SDK sean compatibles revisando los [Requisitos de compatibilidad de Python][4].
- Algunas funciones dependen de versiones de Python más recientes que la versión mínima requerida para el SDK. Para obtener más detalles, lea [Tipos de perfiles][5].
- La instalación requiere la versión 18 o superior de pip.
- La compatibilidad con Continuous Profiler está en versión preliminar para algunas plataformas sin servidor, como [AWS Lambda][6].

## Instalación {% #installation %}

Para comenzar a generar perfiles de aplicaciones:

1. Asegúrese de que Datadog Agent v6+ esté instalado y en ejecución. Datadog recomienda usar [Datadog Agent v7+][3].

2. Instale `ddtrace`, que proporciona funcionalidades tanto de rastreo como de generación de perfiles:

   ```shell
   pip install ddtrace
   ```

   Si utiliza una plataforma donde la distribución binaria de `ddtrace` no está disponible, primero instale un entorno de desarrollo. Por ejemplo, en Alpine Linux:

   ```shell
   apk install gcc musl-dev linux-headers
   ```

3. Habilite el generador de perfiles y especifique su servicio, entorno y versión:

   ```shell
   DD_PROFILING_ENABLED=true \
   DD_ENV=prod \
   DD_SERVICE=my-web-app \
   DD_VERSION=1.0.3 \
   ddtrace-run python app.py
   ```

   Para controlar manualmente el ciclo de vida del generador de perfiles, utilice el objeto `ddtrace.profiling.Profiler`:

   ```python
   from ddtrace.profiling import Profiler

   prof = Profiler(
       env="prod",  # if not specified, falls back to environment variable DD_ENV
       service="my-web-app",  # if not specified, falls back to environment variable DD_SERVICE
       version="1.0.3",   # if not specified, falls back to environment variable DD_VERSION
   )
   prof.start()  # Should be as early as possible, eg before other imports, to ensure everything is profiled
   ```

4. Opcional: Configure [Source Code Integration][7] para conectar sus datos de perfilado con sus repositorios de Git.

5. Después de un par de minutos, sus perfiles aparecen en la [página de Datadog APM > Profiler][8]. Si no aparecen, consulte la guía de [Solución de problemas][9].

### Advertencias {% #caveats %}

Cuando su proceso se bifurca usando `os.fork`, el generador de perfiles se reinicia automáticamente
en el proceso hijo en las versiones de Python compatibles. No se requiere un reinicio manual.

## Configuración {% #configuration %}

Puede configurar el generador de perfiles usando las [variables de entorno][10].

### Procedencia del código {% #code-provenance %}

El generador de perfiles de Python admite la generación de informes sobre la procedencia del código, lo que proporciona
información sobre la biblioteca que ejecuta el código. Aunque esta función está
habilitada de forma predeterminada, puede desactivarla configurando
`DD_PROFILING_ENABLE_CODE_PROVENANCE=0`.

[1]: /es/tracing/trace_collection/
[2]: /es/profiler/enabling/supported_versions/
[3]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[4]: /es/tracing/trace_collection/compatibility/python
[5]: /es/profiler/profile_types/?tab=python
[6]: /es/serverless/aws_lambda/profiling/
[7]: /es/integrations/guide/source-code-integration/?tab=python
[8]: https://app.datadoghq.com/profiling
[9]: /es/profiler/profiler_troubleshooting/python/
[10]: https://ddtrace.readthedocs.io/en/stable/configuration.html#configuration
