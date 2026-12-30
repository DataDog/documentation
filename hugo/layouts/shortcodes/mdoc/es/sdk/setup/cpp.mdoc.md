<!--
This partial contains setup instructions for the C++ SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Esta página describe cómo instrumentar sus aplicaciones C++ con el SDK de C++ de Datadog.

El SDK de C++ es compatible con [Real User Monitoring (RUM)][1], [Error Tracking][6] y [Product Analytics][7].

## Requisitos previos {% #prerequisites %}

Antes de comenzar, necesita:

- Una cuenta de Datadog con RUM o Error Tracking habilitado
- Un compilador compatible con C++17
- Si utiliza CMake: un proyecto definido mediante CMake 3.21 o posterior

## Configuración {% #setup %}

{% stepper level="h3" %}

{% step title="Agregue las dependencias" %}

Agregue los encabezados públicos del SDK a las rutas de inclusión de su proyecto y agregue el SDK como una dependencia del enlazador.

{% tabs %}
{% tab label="CMake (FetchContent)" %}

El uso del módulo `FetchContent` de CMake descarga y compila el SDK desde el código fuente, lo que garantiza la compatibilidad binaria y le brinda control total sobre la configuración de compilación.

En el `CMakeLists.txt` de su proyecto, utilice el módulo `FetchContent` de CMake para descargar y compilar el SDK como parte de su proyecto:

```cmake
include(FetchContent)
FetchContent_Declare(
    Datadog
    GIT_REPOSITORY https://github.com/DataDog/dd-sdk-cpp.git
    GIT_TAG        <version>
)
FetchContent_MakeAvailable(Datadog)
```

Reemplace `<version>` por una etiqueta de versión de [GitHub Releases][2] del SDK (por ejemplo, `0.3.0`), o use el SHA completo del commit de la versión elegida.

Para agregar el SDK como una dependencia para su aplicación, pase su objetivo de CMake a `datadog_enable()`:

```cmake
datadog_enable(my-app)
```

Para obtener información más detallada sobre la configuración de CMake, consulte [Configuración avanzada de la compilación][3].

{% /tab %}
{% tab label="CMake (find_package)" %}

Si utiliza CMake para compilar su aplicación, pero desea utilizar binarios del SDK precompilados, utilice el comando `find_package()` de CMake.

1. Descargue el archivo de la versión para su plataforma desde [GitHub Releases][2] del SDK y, a continuación, extráigalo en un directorio de su proyecto (por ejemplo, `external/datadog-sdk/`).

2. En su `CMakeLists.txt`, agregue ese directorio a `CMAKE_PREFIX_PATH` y llame a `find_package`:

```cmake
list(APPEND CMAKE_PREFIX_PATH external/datadog-sdk)
find_package(Datadog REQUIRED)
```

Para agregar el SDK como dependencia de su aplicación, pase su objetivo de CMake a `datadog_enable()`:

```cmake
datadog_enable(my-app)
```

Para obtener información más detallada sobre la configuración de CMake, consulte [Configuración avanzada de la compilación][3].

{% /tab %}
{% tab label="Otros sistemas de compilación" %}

Si no utiliza CMake, descargue los binarios precompilados o compile el SDK desde el código fuente con CMake. Luego, apunte su compilador y enlazador a los encabezados y bibliotecas correspondientes. Por ejemplo, en un `Makefile`:

```makefile
INCLUDES = -Iexternal/datadog-sdk/include
LDFLAGS  = -Lexternal/datadog-sdk/lib
LDLIBS   = -lddsdkcpp -lcurl -luuid
```

<!--CRASHPAD--
If your SDK build uses Crashpad, you'll also need to ensure that the `crashpad_handler` executable is deployed alongside your application.
--CRASHPAD-->

Para obtener información más detallada sobre la configuración de la compilación, consulte [Configuración avanzada de la compilación][3].

{% /tab %}
{% /tabs %}

{% /step %}

{% step title="Inicialice el SDK" %}

En el código de su aplicación, incluya los encabezados del SDK correspondientes:

{% tabs %}
{% tab label="C++" %}

```cpp
#include "datadog.hpp"
```
{% /tab %}
{% tab label="C" %}

```c
#include "datadog.h"
```
{% /tab %}
{% /tabs %}

A continuación, tan pronto como sea posible en la secuencia de inicio de su aplicación, inicialice un `Core` utilizando los detalles de configuración que identifican su aplicación RUM:

{% tabs %}
{% tab label="C++" %}

```cpp
// Configure the SDK with your client token and unified service tagging values
datadog::CoreConfig config("<client_token>", "<service>", "<env>");

// Provide the SDK with the path to a storage directory owned by your application
config.SetApplicationStoragePath("<app-storage-dir>");

// Create the core with your initial tracking consent value
auto core = datadog::Core::Create(config, datadog::TrackingConsent::Granted);
```
{% /tab %}
{% tab label="C" %}

```c
/* Configure the SDK with your client token and unified service tagging values */
dd_core_config_t* config = dd_core_config_create("<client_token>", "<service>", "<env>");

/* Provide the SDK with the path to a storage directory owned by your application */
dd_core_config_set_application_storage_path(config, "<app-storage-dir>");

/* Create the core with your initial tracking consent value */
dd_core_t* core = dd_core_create(config, DD_TRACKING_CONSENT_GRANTED);

/* The core keeps its own copy of the config, so destroy the config after creating the core */
dd_core_config_destroy(config);
```

**Nota**: La API de C requiere una limpieza explícita:

```c
/* Free all resources held by the core when finished */
dd_core_destroy(core);
```
{% /tab %}
{% /tabs %}

<!-- Begin duplicated sections for site values -->

<!-- We can't use region-param in code snippets here because Cdocs outputs a UUID placeholder which Chroma fragments into multiple spans, preventing browser-side JS from performing string replacement. -->

<!-- us1 is the default; it doesn't need a "Configure Datadog site" section -->

{% site-region region="us3" %}
#### Configure el sitio de Datadog {% #configure-datadog-site %}
Use `SetSite` para configurar el SDK con su sitio de Datadog.
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::us3);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_US3);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="us5" %}
#### Configure el sitio de Datadog {% #configure-datadog-site-1 %}
Use `SetSite` para configurar el SDK con su sitio de Datadog.
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::us5);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_US5);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="eu" %}
#### Configure el sitio de Datadog {% #configure-datadog-site-2 %}
Use `SetSite` para configurar el SDK con su sitio de Datadog.
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::eu1);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_EU1);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="ap1" %}
#### Configure el sitio de Datadog {% #configure-datadog-site-3 %}
Use `SetSite` para configurar el SDK con su sitio de Datadog.
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::ap1);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_AP1);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="ap2" %}
#### Configure el sitio de Datadog {% #configure-datadog-site-4 %}
Use `SetSite` para configurar el SDK con su sitio de Datadog.
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::ap2);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_AP2);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="gov" %}
#### Configure el sitio de Datadog {% #configure-datadog-site-5 %}
Use `SetSite` para configurar el SDK con su sitio de Datadog.
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::us1_fed);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_US1_FED);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="gov2" %}
#### Configure el sitio de Datadog {% #configure-datadog-site-6 %}
Use `SetSite` para configurar el SDK con su sitio de Datadog.
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::us2_fed);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_US2_FED);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

<!-- End duplicated sections for site values -->

#### Configure una ruta de almacenamiento de la aplicación {% #configure-an-application-storage-path %}

El SDK requiere una ruta de almacenamiento de la aplicación, que debe ser un directorio existente utilizado exclusivamente por su aplicación. El SDK crea un subdirectorio `.datadog/` dentro de ese directorio y almacena todos los archivos transitorios en él.

#### Otras opciones {% #other-options %}

Para obtener información sobre otras opciones de configuración del SDK, consulte [Configuración avanzada][5].

Puede ajustar la tasa de muestreo de la sesión con `SetSessionSampleRate`, pero Datadog recomienda usar [filtros de retención][8] para controlar el volumen retenido. Para obtener más detalles, consulte [Administrar sesiones][9].

{% /step %}

{% step title="Configure el consentimiento de seguimiento (cumplimiento del RGPD)" %}

Para el cumplimiento del RGPD, el SDK requiere un valor de consentimiento de seguimiento durante la inicialización. Su aplicación puede establecer este valor en cualquiera de los siguientes:

1. `Pending`: El SDK comienza a recopilar datos y a almacenarlos localmente, pero no los envía a Datadog.
2. `Granted`: El SDK envía todos los datos pendientes y futuros a Datadog.
3. `NotGranted`: El SDK elimina todos los datos pendientes y no recopila más datos.

El valor de consentimiento de seguimiento puede actualizarse en cualquier momento, siempre que Core siga existiendo:

{% tabs %}
{% tab label="C++" %}

```cpp
core->SetTrackingConsent(datadog::TrackingConsent::Pending);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_set_tracking_consent(core, DD_TRACKING_CONSENT_PENDING);
```
{% /tab %}
{% /tabs %}

{% /step %}

{% step title="Habilite RUM para comenzar a enviar datos" %}

Después de configurar el core, registre la función RUM e inicie el core. Consulte [Habilitar el módulo Datadog RUM][4] para obtener instrucciones.

{% /step %}

{% /stepper %}

[1]: /es/real_user_monitoring/
[2]: https://github.com/DataDog/dd-sdk-cpp/releases
[3]: /es/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration
[4]: /es/real_user_monitoring/setup/enable_rum/?platform=cpp
[5]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=cpp
[6]: /es/error_tracking/
[7]: /es/product_analytics/
[8]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[9]: /es/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=cpp
