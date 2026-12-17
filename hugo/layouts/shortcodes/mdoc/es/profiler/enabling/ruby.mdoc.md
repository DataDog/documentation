<!--
Ruby profiler setup — self-contained.
-->

El generador de perfiles se incluye dentro de los SDK de Datadog. Si ya está utilizando [APM para recopilar trazas][1] para su aplicación, puede omitir la instalación de la biblioteca e ir directamente a la habilitación del generador de perfiles.

## Requisitos {% #requirements %}

Para obtener un resumen de las versiones mínimas y recomendadas de tiempo de ejecución y rastreador en todos los lenguajes, lea [Versiones de lenguaje y rastreador compatibles][2].

El generador de perfiles de Datadog requiere Ruby 2.5+ (se recomienda Ruby 3.2.3+ o posterior). JRuby y TruffleRuby no son compatibles.

Se admiten los siguientes sistemas operativos y arquitecturas:
- Linux (GNU libc) x86-64, aarch64
- Alpine Linux (musl libc) x86-64, aarch64

La gema `datadog` incluye extensiones nativas que se compilan cuando instala la gema. Instale un compilador de C (como `gcc`) y `make` en el sistema que ejecuta `bundle install`.

Las versiones de la gema `datadog` anteriores a la 2.30 también necesitan que esté instalada la utilidad del sistema [`pkg-config`][4] o [`pkgconf`][5].
Esto ya no es necesario en las versiones modernas.

Continuous Profiler no es compatible con plataformas sin servidor, como AWS Lambda. Además, no se puede utilizar la [instrumentación de APM de un solo paso][6] para configurar el generador de perfiles de Ruby.

## Instalación {% #installation %}

Para comenzar a generar perfiles de aplicaciones:

1. Asegúrese de que el Datadog Agent v6+ esté instalado y en ejecución. Datadog recomienda usar [Datadog Agent v7+][3].

2. Agregue la gema `datadog` a su archivo `Gemfile` o `gems.rb` e instálela con `bundle install`:

    ```ruby
    gem 'datadog', '~> 2.30'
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
   {% /tab %}

   {% tab label="En el código" %}
   ```ruby
   Datadog.configure do |c|
     c.profiling.enabled = true
     c.env = 'prod'
     c.service = 'my-web-app'
     c.version = '1.0.3'
   end
   ```

   {% alert %}
   Para aplicaciones Rails, cree un archivo `config/initializers/datadog.rb` con la configuración de código anterior.
   {% /alert %}
   {% /tab %}

   {% /tabs %}

4. Agregue el comando `ddprofrb exec` a su comando de inicio de la aplicación Ruby:

    ```shell
    bundle exec ddprofrb exec ruby myapp.rb
    ```

    Rails example:

    ```shell
    bundle exec ddprofrb exec bin/rails s
    ```

    {% alert %}
    If starting the application with `ddprofrb exec` is not an option (for example, when using the Phusion Passenger web server), you can alternatively start the profiler by adding the following to your application entry point (such as `config.ru`, for a web application):

    ```ruby
    require 'datadog/profiling/preload'
    ```
    {% /alert %}

5. Opcional: Configure [Source Code Integration][7] para conectar sus datos de generación de perfiles con sus repositorios de Git.

6. Después de un par de minutos, sus perfiles aparecerán en la [página de Datadog APM > Profiler][8]. Si no aparecen, consulte la guía de [Solución de problemas][9].

## Configuración {% #configuration %}

Estos ajustes se aplican a la versión más reciente del generador de perfiles.

Puede configurar el generador de perfiles utilizando las siguientes variables de entorno:

| Variable de entorno                          | Tipo    | Descripción                                                                                                                             |
| --------------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `DD_PROFILING_ENABLED`                        | Booleano | Si se establece en `true`, habilita el generador de perfiles. El valor predeterminado es `false`.                                                                            |
| `DD_PROFILING_ALLOCATION_ENABLED`             | Booleano | Establezca en `true` para habilitar la generación de perfiles de asignación. Requiere que el generador de perfiles ya esté habilitado. El valor predeterminado es `false`.                      |
| `DD_PROFILING_MAX_FRAMES`                     | Entero | Profundidad máxima de la traza de pila recopilada por el generador de perfiles. Las trazas de pila cuya profundidad supera este valor se truncan. El valor predeterminado es `400`.               |
| `DD_PROFILING_EXPERIMENTAL_HEAP_ENABLED`      | Booleano | Establezca en `true` para habilitar la generación de perfiles de objetos vivos en el montón. Requiere que la generación de perfiles de asignación también esté habilitada. El valor predeterminado es `false`.     |
| `DD_PROFILING_EXPERIMENTAL_HEAP_SIZE_ENABLED` | Booleano | Establezca en `true` para habilitar la generación de perfiles del tamaño de los objetos vivos en el montón. Requiere que la generación de perfiles de objetos vivos en el montón también esté habilitada. El valor predeterminado es el mismo que `DD_PROFILING_EXPERIMENTAL_HEAP_ENABLED`. |
| `DD_PROFILING_NO_SIGNALS_WORKAROUND_ENABLED`  | Booleano | Se habilita automáticamente cuando es necesario; se puede usar para forzar la habilitación o deshabilitación de esta función. Consulte [Solución de problemas del generador de perfiles][10] para obtener más detalles. |
| `DD_PROFILING_PREVIEW_OTEL_CONTEXT_ENABLED`   | Cadena  | Establezca en `only` cuando use la generación de perfiles directamente con `opentelemetry-sdk`, o `true` para la autodetección del contexto correcto desde el cual leer. El valor predeterminado es `false`. |
| `DD_ENV`                                      | Cadena  | El nombre del [entorno][11], por ejemplo: `production`.                                                                                  |
| `DD_SERVICE`                                  | Cadena  | El nombre del [servicio][11], por ejemplo, `web-backend`.                                                                                     |
| `DD_VERSION`                                  | Cadena  | La [versión][11] de su servicio.                                                                                                      |
| `DD_TAGS`                                     | Cadena  | Etiquetas para aplicar a un perfil cargado. Debe ser una lista de `<key>:<value>` separada por comas, como: `layer:api, team:intake`.          |

Alternativamente, puede establecer los parámetros del generador de perfiles en el código con estas funciones, dentro de un bloque `Datadog.configure`. Los parámetros proporcionados en el código tienen prioridad sobre los proporcionados como variables de entorno.

| Variable de entorno                                  | Tipo    | Descripción                                                                                                                             |
| ----------------------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `c.profiling.enabled`                                 | Booleano | Si se establece en `true`, habilita el generador de perfiles. El valor predeterminado es `false`.                                                                            |
| `c.profiling.allocation_enabled`                      | Booleano | Establezca en `true` para habilitar la generación de perfiles de asignación. Requiere que el generador de perfiles ya esté habilitado. El valor predeterminado es `false`.                      |
| `c.profiling.advanced.max_frames`                     | Entero | Profundidad máxima de la traza de pila recopilada por el generador de perfiles. Las trazas de pila cuya profundidad supera este valor se truncan. El valor predeterminado es `400`.               |
| `c.profiling.advanced.experimental_heap_enabled`      | Booleano | Establezca en `true` para habilitar la generación de perfiles de objetos vivos en el montón. Requiere que la generación de perfiles de asignación también esté habilitada. El valor predeterminado es `false`.     |
| `c.profiling.advanced.experimental_heap_size_enabled` | Booleano | Establezca en `true` para habilitar la generación de perfiles del tamaño de los objetos vivos en el montón. Requiere que la generación de perfiles de objetos vivos en el montón también esté habilitada. El valor predeterminado es el mismo que `c.profiling.advanced.experimental_heap_enabled`. |
| `c.profiling.advanced.no_signals_workaround_enabled`  | Booleano | Se habilita automáticamente cuando es necesario; se puede usar para forzar la habilitación o deshabilitación de esta función. Consulte [Solución de problemas del generador de perfiles][10] para obtener más detalles. |
| `c.profiling.advanced.preview_otel_context_enabled`   | Cadena  | Establezca en `only` cuando use la generación de perfiles directamente con `opentelemetry-sdk`, o `true` para la autodetección del contexto correcto desde el cual leer. El valor predeterminado es `false`. |
| `c.env`                                               | Cadena  | El nombre del [entorno][11], por ejemplo: `production`.                                                                                  |
| `c.service`                                           | Cadena  | El nombre del [servicio][11], por ejemplo, `web-backend`.                                                                                     |
| `c.version`                                           | Cadena  | La [versión][11] de su servicio.                                                                                                      |
| `c.tags`                                              | Hash    | Etiquetas para aplicar a un perfil cargado.                                                                                                   |

[1]: /es/tracing/trace_collection/
[2]: /es/profiler/enabling/supported_versions/
[3]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[4]: https://www.freedesktop.org/wiki/Software/pkg-config/
[5]: https://github.com/pkgconf/pkgconf
[6]: /es/tracing/trace_collection/automatic_instrumentation/single-step-apm/
[7]: /es/integrations/guide/source-code-integration/?tab=ruby
[8]: https://app.datadoghq.com/profiling
[9]: /es/profiler/profiler_troubleshooting/ruby/
[10]: /es/profiler/profiler_troubleshooting/ruby/#unexpected-failures-or-errors-from-ruby-gems-that-use-native-extensions
[11]: /es/getting_started/tagging/unified_service_tagging
