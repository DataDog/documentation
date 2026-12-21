---
description: Configure la compilación del SDK de C++ de Datadog para proyectos que
  no usan CMake, personalice las opciones de CMake y comprenda los requisitos del
  enlazador específicos de la plataforma.
further_reading:
- link: /real_user_monitoring/setup/install/?platform=cpp
  tag: Documentación
  text: Configuración de monitoreo de C / C++
- link: https://github.com/DataDog/dd-sdk-cpp
  tag: Código fuente
  text: Código fuente de dd-sdk-cpp
- link: /real_user_monitoring
  tag: Documentación
  text: Explore Datadog RUM
title: Configuración avanzada de compilación de C / C++
---
## Descripción general {#overview}

Esta página cubre temas de configuración de compilación más allá de la configuración estándar de CMake descrita en [Configuración de monitoreo de C / C++][1]. Incluye instrucciones para integrar el SDK en proyectos que no usan CMake.

## Destinos de CMake y datadog_enable() {#cmake-targets-and-datadog-enable}

Para agregar el SDK como una dependencia en su proyecto de CMake, pase su destino ejecutable a `datadog_enable()`:

```cmake
add_executable(my-app main.cpp)
datadog_enable(my-app)
```

Esta función agrega el SDK como una dependencia y, al mismo tiempo, configura pasos de compilación adicionales según lo requiera su configuración de compilación<!--CRASHPAD--, such as deploying a crash handler executable when using Crashpad--CRASHPAD-->.

Si prefiere configurar las dependencias de CMake directamente, puede usar el destino `Datadog::sdk`:

```cmake
target_link_libraries(my-app PRIVATE Datadog::sdk)
```

Consulte [`DatadogConvenience.cmake`][2] para obtener una definición completa de `datadog_enable()`.

## Reglas de instalación de CMake y datadog_install() {#cmake-installation-rules-and-datadog-install}

Dependiendo de la configuración de compilación, es posible que deba empaquetar archivos adicionales con las compilaciones instalables de su aplicación.

<!--CRASHPAD--
- If you build the SDK as a shared library, your application will need to load `.so`/`.dylib`/`.dll` files at runtime.
- When using Crashpad, an additional crash handler executable must be distributed with your application.
--CRASHPAD-->

Si está usando `install()` para definir las reglas de instalación de su proyecto de CMake, llame a `datadog_install()`:

```cmake
install(TARGETS my-app RUNTIME DESTINATION bin LIBRARY DESTINATION lib)
datadog_install(my-app
   RUNTIME_DESTINATION bin  # Optional, defaults to CMAKE_INSTALL_BINDIR if set
   LIBRARY_DESTINATION lib  # Optional, defaults to CMAKE_INSTALL_LIBDIR if set
                            # (Not used for Windows or static-library builds)
)
```

Esta función despliega todos los artefactos de tiempo de ejecución necesarios junto con el binario de su aplicación cuando usa `cmake --install` o compila los destinos "install" generados.

Consulte [`DatadogConvenience.cmake`][2] para obtener una definición completa de `datadog_install()`.

## Personalización de la compilación del SDK {#customizing-the-sdk-build}

Puede personalizar la compilación del SDK con opciones de CMake al compilar desde el código fuente usando `FetchContent` o al crear binarios precompilados para una compilación que no usa CMake:

- En un archivo `CMakeList.txt` o `.cmake`: `set(DD_CRASH_MODE inprocess)`
- Al configurar el proyecto con `cmake`: `cmake -DDD_CRASH_MODE=inprocess ...`
- En la interfaz gráfica de CMake

Estas son algunas opciones importantes que debe tener en cuenta al compilar el SDK desde el código fuente.

<table>
  <colgroup>
    <col style="width:25%">
    <col style="width:75%">
  </colgroup>
  <thead>
    <tr><th>Opción</th><th>Descripción</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><code>CMAKE_BUILD_TYPE</code></td>
      <td>
        Esta es una opción estándar de CMake, normalmente <code>RelWithDebInfo</code> o <code>Release</code> para compilaciones de producción. Si incorpora el SDK como una dependencia con <code>FetchContent</code>, usted es responsable de configurar esta opción en la compilación de su proyecto.
      </td>
    </tr>
    <tr>
      <td><code>DD_BUILD_SHARED</code></td>
      <td>
        <code>OFF</code>: El SDK se compila como una biblioteca estática.<br>
        <code>ON</code>: El SDK se compila como una biblioteca compartida/dinámica.<br>
        El valor predeterminado es el de <code>BUILD_SHARED_LIBS</code>, que es <code>OFF</code> de forma predeterminada.
      </td>
    </tr>
    <tr>
      <td><code>DD_CRASH_MODE</code></td>
      <td>
        <code>inprocess</code> <i>(predeterminado)</i>: El SDK utiliza un controlador en proceso para detectar fallas.<br>
        <!--CRASHPAD--<code>crashpad</code>: El SDK inicia un ejecutable independiente para detectar fallas.<br>--CRASHPAD-->
        <code>noop</code>: El SDK no detecta fallas.</li>
      </td>
    </tr>
    <tr>
      <td><code>DD_HTTP_USE_SYSTEM_LIBCURL</code></td>
      <td>
        <code>OFF</code>: libcurl se compila a partir del código fuente como una biblioteca estática y se vincula al SDK.<br>
        <code>ON</code>: El SDK utiliza bibliotecas compartidas instaladas en el sistema para libcurl.<br>
        El valor predeterminado es <code>OFF</code> para compilaciones de Windows, <code>ON</code> para Linux y macOS.
      </td>
    </tr>
  </tbody>
</table>

Para obtener una lista completa de las opciones de configuración, consulte el [código fuente del SDK][3].

## Integración del SDK en una compilación sin CMake {#integrating-the-sdk-into-a-non-cmake-build}

Si su aplicación no se compila con CMake, puede vincularla con `libddsdkcpp.a` (o `ddsdkcpp.lib` en Windows) utilizando el sistema de compilación de su proyecto. Tiene dos opciones para obtener una compilación del SDK lista para vincular:

1. **Use binarios precompilados:** descargue una versión de Datadog publicada oficialmente.
2. **Compile desde el código fuente:** clone el SDK y compílelo usted mismo.

### Uso de binarios precompilados {#using-precompiled-binaries}

Desde la página de [GitHub Releases][4] del SDK, busque la versión elegida y luego descargue el archivo para su plataforma. Extraiga su contenido en un directorio dentro de su proyecto: el ejemplo a continuación utiliza `external/datadog-sdk/`. 

### Compilación desde el código fuente {#building-from-source}

También puede compilar sus propios binarios del SDK. Clone el SDK, configúrelo con las [opciones de CMake](#customizing-the-sdk-build) deseadas, ejecute una compilación y luego use `cmake --install` para desplegarlo en un directorio dentro de su proyecto. Por ejemplo:

{{< tabs >}}
{{% tab "POSIX" %}}

```
git clone https://github.com/DataDog/dd-sdk-cpp.git
cd dd-sdk-cpp
cmake -GNinja -DCMAKE_BUILD_TYPE=RelWithDebInfo -S . -B build
cmake --build build
cmake --install build --prefix "$YOUR_PROJECT/external/datadog-sdk/"
```
{{% /tab %}}
{{% tab "Windows" %}}

```
git clone https://github.com/DataDog/dd-sdk-cpp.git
cd dd-sdk-cpp
cmake -G"Visual Studio 17 2022" -S . -B build
cmake --build build --config RelWithDebInfo
cmake --install build --config RelWithDebInfo --prefix "%YOUR_PROJECT%\external\datadog-sdk"
```
{{% /tab %}}
{{< /tabs >}}

Esto llena `external/datadog-sdk/` y coloca todos los archivos necesarios en `include/`, `lib/`, etc.

### Configuración de las dependencias del compilador y del enlazador {#configuring-compiler-and-linker-dependencies}

Después de preparar una compilación redistribuible del SDK, realice los siguientes cambios en la configuración de compilación de su proyecto:

- **Directorios de inclusión:** Agregue `external/datadog-sdk/include/`
- **Directorios de bibliotecas:** Agregue `external/datadog-sdk/lib/`
- **Bibliotecas para enlazar:** Agregue `-lddsdkcpp` en POSIX; `ddsdkcpp.lib` en Windows

Es posible que también necesite agregar algunas otras bibliotecas, dependiendo de su plataforma:

{{< tabs >}}
{{% tab "Linux" %}}

En Linux, el enlace con el SDK requiere:

- `-luuid`
- `-lcurl` (a menos que el SDK se compile con `DD_HTTP_USE_SYSTEM_LIBCURL=OFF`)

{{% /tab %}}
{{% tab "macOS" %}}

En macOS, el enlace con el SDK requiere:

- `-framework CoreFoundation`
- `-lcurl` (a menos que el SDK se compile con `DD_HTTP_USE_SYSTEM_LIBCURL=OFF`)
{{% /tab %}}
{{% tab "Windows" %}}

En Windows, el enlace con el SDK requiere:

- `ole32.lib`
- `wbemuuid.lib`

MSVC debería incluir estas bibliotecas automáticamente gracias a las directivas `#pragma`.

{{% /tab %}}
{{< /tabs >}}

### Despliegue de archivos adicionales {#deploying-additional-files}

Si ha compilado el SDK como una biblioteca compartida, incluya la biblioteca compartida con su aplicación:

- **Linux:** `libddsdkcpp.so`
- **macOS:** `libddsdkcpp.dylib`
- **Windows:** `ddsdkcpp.dll`

En macOS y Linux, la ruta de búsqueda en tiempo de ejecución de su ejecutable también debe incluir la ubicación de este archivo.

<!--CRASHPAD--
If using `DD_CRASH_MODE=crashpad`, you'll also need to copy the crashpad handler executable to the same directory as your application's executable.
--CRASHPAD-->

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/setup/install/?platform=cpp
[2]: https://github.com/DataDog/dd-sdk-cpp/blob/main/cmake/DatadogConvenience.cmake
[3]: https://github.com/DataDog/dd-sdk-cpp
[4]: https://github.com/DataDog/dd-sdk-cpp/releases