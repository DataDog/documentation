## Reporte automatizado de errores {% #automated-error-reporting %}

Para reportar fallos (como `SIGSEGV`/`SIGABRT` en Linux/macOS, o excepciones estructuradas en Windows), registre la característica `CrashReporting` antes de iniciar el núcleo:

{% tabs %}
{% tab label="C++" %}

```cpp
#include "datadog.hpp"

datadog::CoreConfig config("<client_token>", "<service_name>", "<environment>");
auto core = datadog::Core::Create(config, datadog::TrackingConsent::Granted);
auto crash_reporting = datadog::CrashReporting::Register(core);

datadog::RumConfig rum_config("<rum_application_id>");
auto rum = datadog::Rum::Register(core, rum_config);

core->Start();
```
{% /tab %}
{% tab label="C (FFI)" %}

```c
#include "datadog.h"

dd_core_config_t* config =
    dd_core_config_create("<client_token>", "<service_name>", "<environment>");
dd_core_t* core = dd_core_create(config, DD_TRACKING_CONSENT_GRANTED);
dd_core_config_destroy(config);
dd_crash_reporting_t* crash_reporting = dd_crash_reporting_init(core, NULL);

dd_rum_config_t* rum_config = dd_rum_config_create("<rum_application_id>");
dd_rum_t* rum = dd_rum_init(core, rum_config);
dd_rum_config_destroy(rum_config);

dd_core_start(core);
```
{% /tab %}
{% /tabs %}

### Modos de reporte de fallos {% #crash-reporting-modes %}

El modo de reporte de fallos se establece en tiempo de compilación usando la variable de CMake `DD_CRASH_MODE`.

#### En proceso (predeterminado) {% #in-process-default %}

El modo predeterminado, `inprocess`, captura la traza de pila del hilo que falló y la almacena localmente para cargarla en el siguiente inicio:

```cmake
set(DD_CRASH_MODE "inprocess" CACHE STRING "")
```

Para obtener trazas de pila precisas en Linux y macOS, compile su aplicación con `-fno-omit-frame-pointer`. El controlador en proceso recorre la pila de llamadas usando punteros de marco y, sin esta bandera, las trazas de pila pueden estar incompletas o ser inexactas.

#### Deshabilitado (noop) {% #disabled-noop %}

Para deshabilitar el reporte de fallos por completo sin eliminar las llamadas a la API de su código, establezca `DD_CRASH_MODE` en `noop`:

```cmake
set(DD_CRASH_MODE "noop" CACHE STRING "")
```

## Reporte manual de errores {% #manual-error-reporting %}

Reporte errores personalizados en el contexto de la vista actual con `AddError`. El campo `source` clasifica dónde se origina el error: use `Source` para errores en el código de la aplicación, `Network` para problemas de conectividad y `Custom` como un comodín de propósito general. Los parámetros `type` y `stack_trace` son opcionales.

{% tabs %}
{% tab label="C++" %}

```cpp
rum->AddError(datadog::RumErrorSource::Source,
              "Failed to deserialize save data",
              "SerializationError");
```

{% /tab %}
{% tab label="C" %}

```c
dd_rum_add_error(rum, DD_RUM_ERROR_SOURCE_SOURCE,
                 "Failed to deserialize save data",
                 "SerializationError", NULL, NULL);
```

{% /tab %}
{% /tabs %}

Para conocer los atributos recopilados, consulte [Datos recopilados][1].

## Cargue símbolos de depuración para obtener trazas de pila desofuscadas {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

Los informes de fallos contienen direcciones de memoria sin procesar. Para obtener nombres de funciones y números de línea legibles por humanos, cargue los símbolos de depuración generados por la compilación de su aplicación en Datadog:

1. Compile su aplicación con los símbolos de depuración habilitados.
2. Siga las instrucciones en la aplicación en la página [{% ui %}RUM Debug Symbols{% /ui %}][2] para cargar los archivos de símbolos de cada compilación que distribuya.
3. Después de la carga, Datadog hace coincidir automáticamente los informes de fallos entrantes con los símbolos correspondientes.

[1]: /es/real_user_monitoring/setup/data_collected/?platform=cpp#error
[2]: https://app.datadoghq.com/source-code/setup/rum
