---
description: Configure Error Tracking para sus aplicaciones C y C++.
further_reading:
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: Documentación
  text: Comience con Error Tracking
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/explorer/
  tag: Documentación
  text: Visualice los datos de Error Tracking en el Explorador
- link: https://www.datadoghq.com/blog/monitor-native-apps-datadog-rum/
  tag: Blog
  text: Monitoree aplicaciones C y C++ con Datadog RUM
title: Reporte de fallos y Error Tracking de C / C++
---
## Descripción general {#overview}

Habilite el reporte de fallos para sus aplicaciones C y C++ para detectar, clasificar y depurar fallos en [Error Tracking][1]. En Linux y macOS, el SDK de C++ captura señales no controladas (como `SIGSEGV` y `SIGABRT`). En Windows, captura excepciones estructuradas no controladas. En ambos casos, el SDK almacena localmente un reporte de fallo con la traza de pila del hilo en el que se produjo el fallo para cargarlo la próxima vez que se inicie la aplicación.

Los reportes de fallos aparecen en [Error Tracking][1] y se desduplican y agrupan en problemas para ayudarle a priorizar y resolver los fallos de mayor impacto.

## Configuración {#setup}

Si aún no ha configurado el SDK de C++ de RUM, siga las [instrucciones de configuración en la aplicación][2] o consulte la [documentación de configuración de RUM C++][3].

Para habilitar el reporte de fallos, consulte [Seguimiento de errores y fallos][6].

### Modos de reporte de fallos {#crash-reporting-modes}

El modo de reporte de fallos se configura en tiempo de compilación usando la variable de CMake `DD_CRASH_MODE`.

#### En proceso (predeterminado) {#in-process-default}

El modo predeterminado, `inprocess`, captura la traza de pila del hilo en el que se produjo el fallo y la almacena localmente para cargarla la próxima vez que se inicie la aplicación:

```cmake
set(DD_CRASH_MODE "inprocess" CACHE STRING "")
```

Para obtener trazas de pila precisas en Linux y macOS, compile su aplicación con `-fno-omit-frame-pointer`. El controlador en proceso recorre la pila de llamadas usando punteros de marco y, sin este indicador, las trazas de pila pueden estar incompletas o ser inexactas.

<!--CRASHPAD--
#### Crashpad {#crashpad}

Crashpad es un controlador de fallos fuera de proceso que proporciona una captura de fallos más robusta que el controlador en proceso. Como se ejecuta en un proceso independiente, puede reportar fallos que el controlador en proceso no puede, como los causados por desbordamiento de pila o corrupción de memoria dinámica.

Crashpad requiere C++20 (el modo `inprocess` predeterminado solo requiere C++17), y el ejecutable `crashpad_handler` debe distribuirse junto con su aplicación. Consulte [Configuración de compilación avanzada][5] para obtener instrucciones de despliegue.

Para habilitar Crashpad, establezca `DD_CRASH_MODE=crashpad` y configure su proyecto para usar C++20:

```cmake
set(DD_CRASH_MODE "crashpad" CACHE STRING "")
set(CMAKE_CXX_STANDARD 20)
```

De forma predeterminada, el SDK busca `crashpad_handler` en el mismo directorio que el binario de su aplicación. Para especificar una ubicación diferente, use `SetHandlerExePath()` (C++) o `dd_crash_reporting_config_set_handler_exe_path()` (C):

{{< tabs >}}
{{% tab "C++" %}}

```cpp
datadog::CrashReportingConfig crash_config;
crash_config.SetHandlerExePath("/path/to/crashpad_handler");
auto crash_reporting = datadog::CrashReporting::Register(core, crash_config);
```

{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_crash_reporting_config_t* crash_config = dd_crash_reporting_config_create();
dd_crash_reporting_config_set_handler_exe_path(crash_config, "/path/to/crashpad_handler");
dd_crash_reporting_t* crash_reporting = dd_crash_reporting_init(core, crash_config);
dd_crash_reporting_config_destroy(crash_config);
```

{{% /tab %}}
{{< /tabs >}}
--CRASHPAD-->

#### Deshabilitado (noop) {#disabled-noop}

Para deshabilitar el reporte de fallos por completo sin eliminar las llamadas a la API de su código, establezca `DD_CRASH_MODE` en `noop`:

```cmake
set(DD_CRASH_MODE "noop" CACHE STRING "")
```

### Simbolización {#symbolication}

Para obtener nombres de funciones y números de línea legibles en sus reportes de fallos, cargue los símbolos de depuración de su aplicación en Datadog. Consulte [Símbolos de depuración de RUM][4] para obtener instrucciones de configuración.

## Pruebe su implementación {#test-your-implementation}

Para verificar que el reporte de fallos funciona:

1. Ejecute su aplicación con el reporte de fallos habilitado.
2. Genere un fallo. La forma más sencilla es utilizar una llamada directa al sistema:

{{< tabs >}}
{{% tab "POSIX" %}}

```cpp
#include <signal.h>
raise(SIGSEGV);
```
{{% /tab %}}
{{% tab "Windows" %}}

```c
#include <windows.h>
RaiseException(EXCEPTION_ACCESS_VIOLATION, 0, 0, NULL);
```
{{% /tab %}}
{{< /tabs >}}

3. Vuelva a iniciar la aplicación. El reporte de fallos se carga durante el siguiente inicio.
4. Después de unos segundos, vaya a [Error Tracking][1] en Datadog para confirmar que aparece el reporte de fallos.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[2]: https://app.datadoghq.com/rum/application/create
[3]: /es/real_user_monitoring/setup/install/?platform=cpp
[4]: https://app.datadoghq.com/source-code/setup/rum
[5]: /es/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration
[6]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=cpp