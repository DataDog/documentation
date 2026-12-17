<!--
Go profiler setup — self-contained.
-->

El generador de perfiles se incluye en los SDK de Datadog. Si ya está utilizando [APM para recopilar trazas][1] para su aplicación, puede omitir la instalación de la biblioteca e ir directamente a habilitar el generador de perfiles.

## Requisitos {% #requirements %}

Para obtener un resumen de las versiones mínimas y recomendadas de tiempo de ejecución y rastreador en todos los lenguajes, lea [Versiones de lenguaje y rastreador compatibles][2].

El generador de perfiles de Datadog requiere una de las dos versiones principales más recientes de Go. Estas son las versiones principales de Go [compatibles con el proyecto Go][4].

Para la [integración de trazas con generación de perfiles][5] y [Endpoint Profiling][6], utilice la versión `dd-trace-go` 1.51.0+.

Continuous Profiler no es compatible con plataformas sin servidor, como AWS Lambda.

## Instalación {% #installation %}

Para comenzar a generar perfiles de aplicaciones:

1. Asegúrese de que Datadog Agent v6+ esté instalado y en ejecución. Datadog recomienda usar [Datadog Agent v7+][3].

2. Instale `dd-trace-go`:

    ```shell
    go get github.com/DataDog/dd-trace-go/v2/profiler
    ```

    {% alert %}
    If you are using v1 of the Go tracer,
    see the [migration guide][7]
    to upgrade to v2 and for all future updates and features.
    {% /alert %}

3. Importe el [generador de perfiles][8] e inícielo en su aplicación:

    ```go
    import "github.com/DataDog/dd-trace-go/v2/profiler"
    ```

    ```go
    err := profiler.Start(
        profiler.WithService("<SERVICE_NAME>"),
        profiler.WithEnv("<ENVIRONMENT>"),
        profiler.WithVersion("<APPLICATION_VERSION>"),
        profiler.WithTags("<KEY1>:<VALUE1>", "<KEY2>:<VALUE2>"),
        profiler.WithProfileTypes(
          profiler.CPUProfile,
          profiler.HeapProfile,
          // The profiles below are disabled by default to keep overhead
          // low, but can be enabled as needed.

          // profiler.BlockProfile,
          // profiler.MutexProfile,
          // profiler.GoroutineProfile,
        ),
    )
    if err != nil {
        log.Fatal(err)
    }
    defer profiler.Stop()
    ```

    Optional: Enable the [timeline feature][9], see [prerequisites][10].

4. Opcional: Configure [Source Code Integration][11] para conectar sus datos de perfilado con sus repositorios de Git.

5. Después de un par de minutos, sus perfiles aparecen en la [página de Datadog APM > Profiler][12]. Si no aparecen, consulte la guía de [solución de problemas][13].

{% alert %}
De forma predeterminada, solo están habilitados los perfiles de CPU y Heap. Utilice [profiler.WithProfileTypes][14] y [tipos de perfil][15]. Para la documentación de la versión 1 heredada, consulte [profiler.WithProfileTypes][16] para habilitar [tipos de perfil][17] adicionales.
{% /alert %}

Si instrumenta automáticamente su aplicación Go con [Orchestrion][18], este añade el código de Continuous Profiler a su aplicación. Para habilitar el generador de perfiles en tiempo de ejecución, establezca la variable de entorno `DD_PROFILING_ENABLED=true`.

## Ahorre hasta un 14% de CPU en producción con PGO {% #save-up-to-14-cpu-in-production-with-pgo %}

A partir de [Go 1.21][19], el compilador de Go admite la optimización guiada por perfil (PGO). PGO permite optimizaciones adicionales en el código identificado como de uso frecuente por los perfiles de CPU de las cargas de trabajo de producción. Esto es compatible con el Continuous Profiler de Go de Datadog y puede utilizarse para compilaciones de producción.

Siga [la guía de configuración de PGO][20] para configurarlo.

## Configuración {% #configuration %}

Puede establecer los parámetros del generador de perfiles en el código con estas funciones:

| Función | Tipo          | Descripción                                                                                                  |
| ---------------- | ------------- | ------------------------------------------------------------------------------------------------------------ |
|  WithService     | Cadena        | El nombre del [servicio][21] de Datadog, por ejemplo, `my-web-app`.             |
|  WithEnv         | Cadena        | El nombre del [entorno][21] de Datadog, por ejemplo, `production`.         |
|  WithVersion     | Cadena        | La versión de su aplicación.                                                                             |
|  WithTags        | Lista de cadenas        | Una lista de etiquetas para aplicar a un perfil cargado. Las etiquetas deben tener el formato `<KEY>:<VALUE>`. |

Alternativamente, puede configurar el generador de perfiles mediante variables de entorno:

| Variable de entorno                             | Tipo          | Descripción                                                                                      |
| ------------------------------------------------ | ------------- | ------------------------------------------------------------------------------------------------ |
| `DD_ENV`                                         | Cadena        | El nombre del [entorno][21], por ejemplo, `production`. |
| `DD_SERVICE`                                     | Cadena        | El nombre del [servicio][21], por ejemplo, `web-backend`. |
| `DD_VERSION`                                     | Cadena        | La [versión][21] de su servicio. |
| `DD_TAGS`                                        | Cadena        | Etiquetas para aplicar a un perfil cargado. Debe ser una lista de elementos `<key>:<value>` separados por comas, como: `layer:api,team:intake`.   |

### Visualización de llamadas a funciones de C en perfiles de CPU {% #showing-c-function-calls-in-cpu-profiles %}

De forma predeterminada, el generador de perfiles de CPU de Go solo muestra información detallada del código de Go. Si su programa llama a código C, el tiempo dedicado a ejecutar código C se refleja en el perfil, pero las pilas de llamadas solo muestran las llamadas a funciones de Go.

Para agregar información detallada de llamadas a funciones de C a los perfiles de CPU, puede optar por utilizar una biblioteca como [ianlancetaylor/cgosymbolizer][22]. Para utilizar esta biblioteca:

1. Descargue el paquete:

    ```shell
    go get github.com/ianlancetaylor/cgosymbolizer@latest
    ```

2. Agregue la siguiente importación en cualquier parte de su programa:

    ```go
    import _ "github.com/ianlancetaylor/cgosymbolizer"
    ```

{% alert level="warning" %}
Esta biblioteca se considera experimental. Puede causar interbloqueos (poco frecuentes) en programas que utilizan excepciones de C++ o que utilizan bibliotecas como `tcmalloc`, que también recopilan pilas de llamadas.
{% /alert %}

[1]: /es/tracing/trace_collection/
[2]: /es/profiler/enabling/supported_versions/
[3]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[4]: https://go.dev/doc/devel/release
[5]: /es/profiler/connect_traces_and_profiles/#identify-code-hotspots-in-slow-traces
[6]: /es/profiler/connect_traces_and_profiles/#break-down-code-performance-by-api-endpoints
[7]: /es/tracing/trace_collection/custom_instrumentation/go/migration
[8]: https://pkg.go.dev/github.com/DataDog/dd-trace-go/v2/profiler#pkg-constants
[9]: /es/profiler/connect_traces_and_profiles/#span-execution-timeline-view
[10]: /es/profiler/connect_traces_and_profiles/#prerequisites
[11]: /es/integrations/guide/source-code-integration/?tab=go
[12]: https://app.datadoghq.com/profiling
[13]: /es/profiler/profiler_troubleshooting/go/
[14]: https://pkg.go.dev/github.com/DataDog/dd-trace-go/v2/profiler#WithProfileTypes
[15]: https://pkg.go.dev/github.com/DataDog/dd-trace-go/v2/profiler#ProfileType
[16]: https://pkg.go.dev/gopkg.in/DataDog/dd-trace-go.v1/profiler#WithProfileTypes
[17]: https://pkg.go.dev/gopkg.in/DataDog/dd-trace-go.v1/profiler#ProfileType
[18]: /es/tracing/trace_collection/automatic_instrumentation/dd_libraries/go
[19]: https://tip.golang.org/doc/go1.21
[20]: /es/profiler/guide/save-cpu-in-production-with-go-pgo
[21]: /es/getting_started/tagging/unified_service_tagging
[22]: https://pkg.go.dev/github.com/ianlancetaylor/cgosymbolizer#pkg-overview
