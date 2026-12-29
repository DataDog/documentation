---
description: Compiladores, sistemas operativos y arquitecturas compatibles con el
  SDK de C++ de Datadog.
further_reading:
- link: /real_user_monitoring/application_monitoring/cpp/advanced_configuration/
  tag: Documentación
  text: Configuración avanzada de RUM C / C++
- link: https://github.com/DataDog/dd-sdk-cpp
  tag: Código fuente
  text: Código fuente de dd-sdk-cpp
- link: /real_user_monitoring
  tag: Documentación
  text: Aprenda a explorar sus datos de RUM
title: Versiones compatibles con la supervisión de C / C++
---
## Descripción general {#overview}

El SDK de C++ de Datadog admite aplicaciones nativas de C y C++ en Linux, macOS y Windows. Las compilaciones del SDK se prueban en una variedad de cadenas de herramientas de compilación y arquitecturas de CPU de 64 bits.

El SDK se compila con CMake y se integra oficialmente con CMake 3.21 o posterior. Las aplicaciones que utilizan otros sistemas de compilación pueden vincularse directamente con los binarios del SDK precompilados.

## Compatibilidad con compiladores {#compiler-support}

Las compilaciones del SDK de C++ se prueban oficialmente en estos sistemas operativos, compiladores y arquitecturas:

| Plataforma | Cadena de herramientas del compilador                 | Compilado en                                |
|----------|------------------------------------|-----------------------------------------|
| Linux    | GCC 11, GCC 13, Clang 15, Clang 20 | Ubuntu 22.04 (x86_64)                   |
| macOS    | AppleClang 15 (Xcode 15.3)         | macOS 14 Sonoma (arm64)                 |
| Windows  | MSVC 2022 (v17.14, toolset v143)   | Windows Server 2022 (x86_64) |

Se espera que otros compiladores con compatibilidad con C++17 funcionen, pero no están validados oficialmente en CI.

La API de C es compatible con C99 y puede ser utilizada por aplicaciones sin compatibilidad con el lenguaje C++.

## Dependencias {#dependencies}

Para obtener una lista completa de componentes de terceros, consulte [`LICENSE-3rdparty.csv`][2] en el repositorio del SDK.

### libcurl {#libcurl}

El SDK utiliza libcurl para el transporte HTTP. En Linux y macOS, el SDK se vincula de forma predeterminada con la biblioteca libcurl proporcionada por el sistema. Puede cambiar este comportamiento para incluir una compilación estática de libcurl mediante la opción de CMake `DD_HTTP_USE_SYSTEM_LIBCURL=OFF`. En Windows, libcurl siempre se compila desde el código fuente como parte de la compilación del SDK.

<!--CRASHPAD--
### Crashpad 

When built with `DD_CRASH_MODE=crashpad`, the SDK's Crash Reporting functionality uses Crashpad, and a crashpad handler executable must be included with your application. See [Crash Reporting][3] for more details.
--CRASHPAD-->

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/setup/install/?platform=cpp
[2]: https://github.com/DataDog/dd-sdk-cpp/blob/main/LICENSE-3rdparty.csv
[3]: /es/real_user_monitoring/application_monitoring/cpp/error_tracking