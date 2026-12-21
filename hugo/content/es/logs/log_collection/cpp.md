---
description: Recopile registros de sus aplicaciones C y C++ utilizando el SDK de C++
  de Datadog.
further_reading:
- link: https://github.com/DataDog/dd-sdk-cpp
  tag: Código fuente
  text: Código fuente para dd-sdk-cpp
- link: logs/explorer
  tag: Documentación
  text: Aprenda a explorar sus registros
site_support_id: cpp_log_collection
title: Log Collection de C / C++
---
## Descripción general {#overview}

Envíe registros a Datadog desde sus aplicaciones C y C++ con la [biblioteca `dd-sdk-cpp` de Datadog][1] y utilice las siguientes funciones:

* Registre en Datadog en formato JSON de forma nativa.
* Agregue atributos personalizados a cada registro enviado.
* Registre direcciones IP de clientes reales.
* Uso de red optimizado con publicaciones automáticas por lotes.

## Configuración {#setup}

1. Declare el SDK de C++ como una dependencia en su sistema de compilación.

{{< tabs >}}
{{% tab "CMake (FetchContent)" %}}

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

Reemplace `<version>` con una etiqueta de versión de los [GitHub Releases][4] del SDK (por ejemplo, `0.3.0`), o utilice el SHA de confirmación completo para la versión elegida.

Para agregar el SDK como una dependencia para su aplicación, pase su objetivo de CMake a `datadog_enable()`:

```cmake
datadog_enable(my-app)
```

Para obtener información más detallada sobre la configuración de CMake, consulte [Configuración de compilación avanzada][5].

[4]: https://github.com/DataDog/dd-sdk-cpp/releases
[5]: /es/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration

{{% /tab %}}
{{% tab "CMake (find_package)" %}}

Si utiliza CMake pero prefiere binarios del SDK precompilados, utilice el comando `find_package()` de CMake.

- Descargue el archivo de versión para su plataforma desde los [GitHub Releases][4] del SDK y luego extráigalo en un directorio de su proyecto (por ejemplo, `external/datadog-sdk/`).
- En su `CMakeLists.txt`, agregue ese directorio a `CMAKE_PREFIX_PATH` y llame a `find_package`:

```cmake
list(APPEND CMAKE_PREFIX_PATH external/datadog-sdk)
find_package(Datadog REQUIRED)
```

Para agregar el SDK como una dependencia para su aplicación, pase su objetivo de CMake a `datadog_enable()`:

```cmake
datadog_enable(my-app)
```

Para obtener información más detallada sobre la configuración de CMake, consulte [Configuración de compilación avanzada][5].

[4]: https://github.com/DataDog/dd-sdk-cpp/releases
[5]: /es/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration

{{% /tab %}}
{{% tab "Otros sistemas de compilación" %}}

Si no está utilizando CMake, descargue los binarios precompilados o compile el SDK desde el código fuente. Luego, indique a su compilador y enlazador dónde encontrar los encabezados y las bibliotecas correspondientes. Por ejemplo, en un `Makefile`:

```makefile
INCLUDES = -Iexternal/datadog-sdk/include
LDFLAGS  = -Lexternal/datadog-sdk/lib
LDLIBS   = -lddsdkcpp -lcurl -luuid
```

Para obtener información más detallada sobre la configuración de compilación, consulte [Configuración de compilación avanzada][5].

[5]: /es/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration

{{% /tab %}}
{{< /tabs >}}

2. Inicialice el SDK de Datadog con el contexto de su aplicación y su [token de cliente de Datadog][2]. Por razones de seguridad, debe usar un token de cliente: no puede usar [claves de API de Datadog][3] para configurar la biblioteca `dd-sdk-cpp`, ya que quedarían expuestas en el lado del cliente en el binario de su aplicación.

Para obtener más información sobre cómo configurar un token de cliente, consulte la [documentación del token de cliente][2].

En el código de su aplicación, incluya los encabezados del SDK correspondientes:

{{< tabs >}}
{{% tab "C++" %}}

```cpp
#include "datadog.hpp"
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
#include "datadog.h"
```
{{% /tab %}}
{{< /tabs >}}

Cree un `Core` lo antes posible en la secuencia de inicio de su aplicación:

{{< tabs >}}
{{% tab "C++" %}}

```cpp
datadog::CoreConfig config("<client_token>", "<service>", "<env>");
config.SetApplicationStoragePath("<app-storage-dir>");
auto core = datadog::Core::Create(config, datadog::TrackingConsent::Granted);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_t* config = dd_core_config_create("<client_token>", "<service>", "<env>");
dd_core_config_set_application_storage_path(config, "<app-storage-dir>");
dd_core_t* core = dd_core_create(config, DD_TRACKING_CONSENT_GRANTED);

/* The core keeps its own copy of the config, so destroy the config after creating the core */
dd_core_config_destroy(config);
```

La API de C requiere una limpieza explícita:

```c
/* Free all resources held by the core when finished */
dd_core_destroy(core);
```
{{% /tab %}}
{{< /tabs >}}

{{< site-region region="us3" >}}
#### Configure el sitio de Datadog {#configure-datadog-site}

Use `SetSite` para configurar el SDK con su sitio de Datadog.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::us3);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_US3);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="us5" >}}
#### Configure el sitio de Datadog {#configure-datadog-site-1}

Use `SetSite` para configurar el SDK con su sitio de Datadog.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::us5);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_US5);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="eu" >}}
#### Configure el sitio de Datadog {#configure-datadog-site-2}

Use `SetSite` para configurar el SDK con su sitio de Datadog.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::eu1);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_EU1);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="ap1" >}}
#### Configure el sitio de Datadog {#configure-datadog-site-3}

Use `SetSite` para configurar el SDK con su sitio de Datadog.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::ap1);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_AP1);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="ap2" >}}
#### Configure el sitio de Datadog {#configure-datadog-site-4}

Use `SetSite` para configurar el SDK con su sitio de Datadog.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::ap2);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_AP2);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="gov" >}}
#### Configure el sitio de Datadog {#configure-datadog-site-5}

Use `SetSite` para configurar el SDK con su sitio de Datadog.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::us1_fed);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_US1_FED);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="gov2" >}}
#### Configure el sitio de Datadog {#configure-datadog-site-6}

Use `SetSite` para configurar el SDK con su sitio de Datadog.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::us2_fed);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_US2_FED);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

El `<app-storage-dir>` debe ser un directorio existente utilizado exclusivamente por su aplicación. El SDK crea un subdirectorio `.datadog/` dentro de él para almacenar todos los datos transitorios.

Para cumplir con el GDPR, el SDK requiere un valor de consentimiento de seguimiento durante la inicialización. El consentimiento de seguimiento puede ser uno de los siguientes valores:

- `Pending`: El SDK comienza a recopilar datos y a almacenarlos localmente, pero no los envía a Datadog. El SDK espera el nuevo valor de consentimiento de seguimiento para decidir qué hacer con los datos almacenados.
- `Granted`: El SDK envía todos los datos pendientes y futuros a Datadog.
- `NotGranted`: El SDK elimina todos los datos pendientes y no recopila más datos.

Para actualizar el consentimiento de seguimiento después de que se inicialice el SDK:

{{< tabs >}}
{{% tab "C++" %}}

```cpp
core->SetTrackingConsent(datadog::TrackingConsent::Pending);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_set_tracking_consent(core, DD_TRACKING_CONSENT_PENDING);
```
{{% /tab %}}
{{< /tabs >}}

Para obtener información sobre otras opciones de configuración del SDK, consulte [Configuración avanzada][6].

3. Habilite la función Logging e inicie el SDK:

{{< tabs >}}
{{% tab "C++" %}}

```cpp
auto logging = datadog::Logging::Register(core);
core->Start();
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logging_t* logging = dd_logging_init(core);
dd_core_start(core);
```

La API de C requiere una limpieza explícita:

```c
/* Free all resources when finished */
dd_logging_destroy(logging);
dd_core_destroy(core);
```
{{% /tab %}}
{{< /tabs >}}

4. Cree y configure un `Logger`:

{{< tabs >}}
{{% tab "C++" %}}

```cpp
auto logger = logging->CreateLogger(
    datadog::LoggerConfig()
        .SetName("<logger_name>")
        .SetRemoteLogThreshold(datadog::LogLevel::Info)
);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logger_config_t* logger_config = dd_logger_config_create();
dd_logger_config_set_name(logger_config, "<logger_name>");
dd_logger_config_set_remote_log_threshold(logger_config, DD_LOG_LEVEL_INFO);
dd_logger_t* logger = dd_logger_create(logging, logger_config);

/* The logger keeps its own copy of the config, so destroy the config after creating the logger */
dd_logger_config_destroy(logger_config);
```

La API de C requiere una limpieza explícita:

```c
/* Free the logger when finished */
dd_logger_destroy(logger);
```
{{% /tab %}}
{{< /tabs >}}

5. Envíe una entrada de registro personalizada a Datadog con uno de los siguientes métodos:

{{< tabs >}}
{{% tab "C++" %}}

```cpp
logger->Debug("A debug message.");
logger->Info("Some relevant information.");
logger->Notice("Have you noticed?");
logger->Warn("An important warning.");
logger->Error("An error occurred!");
logger->Critical("Something critical happened!");
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logger_debug(logger, "A debug message.", NULL, NULL);
dd_logger_info(logger, "Some relevant information.", NULL, NULL);
dd_logger_notice(logger, "Have you noticed?", NULL, NULL);
dd_logger_warn(logger, "An important warning.", NULL, NULL);
dd_logger_error(logger, "An error occurred!", NULL, NULL);
dd_logger_critical(logger, "Something critical happened!", NULL, NULL);
```
{{% /tab %}}
{{< /tabs >}}

6. (Opcional) Adjunte contexto de error a una entrada de registro usando `LogError`. Esto es útil para registrar un error o una excepción capturados junto con un mensaje de diagnóstico. `LogError` tiene tres campos opcionales: `message`, `kind` y `stack`.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
datadog::LogError err;
err.message = "connection timed out";
err.kind    = "NetworkError";
err.stack   = "<stack trace>";
logger->Error("Failed to fetch config", err);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_log_error_t err = {0};
err.message = "connection timed out";
err.kind    = "NetworkError";
err.stack   = "<stack trace>";
dd_logger_error(logger, "Failed to fetch config", &err, NULL);
```

Todos los campos `dd_log_error_t` son opcionales. Establezca los campos no utilizados en `NULL`.
{{% /tab %}}
{{< /tabs >}}

7. (Opcional) Proporcione atributos junto con su mensaje de registro para añadir contexto al registro emitido. Los atributos deben pasarse como un objeto, y cada propiedad con nombre se incluye en el evento de registro resultante.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
datadog::Attribute attrs = datadog::Attribute::Object(1);
attrs.SetObjectProperty("context", datadog::Attribute::String("onboarding flow"));
logger->Info("Clicked OK", {}, attrs);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_attribute_t attrs = dd_attribute_object(1);
dd_attribute_t context = dd_attribute_string("onboarding flow");
dd_attribute_object_property_set(&attrs, "context", &context);
dd_attribute_free(&context);

dd_logger_info(logger, "Clicked OK", NULL, &attrs);
dd_attribute_free(&attrs);
```
{{% /tab %}}
{{< /tabs >}}

## Registro avanzado {#advanced-logging}

### Inicialización del registrador {#logger-initialization}

Los siguientes métodos en `LoggerConfig` se pueden utilizar al crear un registrador:

| Método | Descripción |
|--------|-------------|
| `SetName()` | Valor para el atributo `logger.name` adjunto a todos los registros de este registrador. |
| `SetService()` | Sobrescriba el `service` [atributo estándar][7] para este registrador. El valor predeterminado es el servicio establecido en la inicialización del SDK. |
| `SetRemoteLogThreshold()` | Nivel de registro mínimo enviado a Datadog. Los registros por debajo de este nivel se descartan. |
| `SetRemoteSampleRate()` | Porcentaje de eventos de registro para cargar (0.0-100.0; predeterminado: 100.0). |
| `SetEnrichWithRumContext()` | Adjunte el contexto de la vista activa de RUM y de la sesión a cada evento de registro (predeterminado: `true`). |

### Configuración global {#global-configuration}

Utilice los siguientes métodos para agregar o eliminar etiquetas y atributos que se adjuntan a todos los registros enviados por un registrador determinado.

#### Global tags {#global-tags}

##### Agregar etiquetas {#add-tags}

Utilice `AddTag` para agregar una etiqueta a todos los registros enviados por un registrador específico:

{{< tabs >}}
{{% tab "C++" %}}

```cpp
// This adds a tag "build_type:release"
logger->AddTag("build_type", "release");
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logger_add_tag_kv(logger, "build_type", "release");
```
{{% /tab %}}
{{< /tabs >}}

El `<TAG_VALUE>` debe ser un `String`. Para obtener más información, consulte [Introducción a las etiquetas][8].

##### Eliminar etiquetas {#remove-tags}

Utilice `RemoveTagsWithKey` para eliminar todas las etiquetas con una clave determinada de los registros enviados por un registrador específico:

{{< tabs >}}
{{% tab "C++" %}}

```cpp
// This removes all tags with key "build_type"
logger->RemoveTagsWithKey("build_type");
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logger_remove_tags_with_key(logger, "build_type");
```
{{% /tab %}}
{{< /tabs >}}

#### Atributos globales {#global-attributes}

##### Agregar atributos {#add-attributes}

Use `AddAttribute` para agregar un atributo persistente a todos los registros enviados por un registrador específico:

{{< tabs >}}
{{% tab "C++" %}}

```cpp
// This adds an attribute "version_code" with an integer value for this logger instance.
logger->AddAttribute("version_code", datadog::Attribute::Int(42));
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_attribute_t ver = dd_attribute_int(42);
dd_logger_add_attribute(logger, "version_code", &ver);
dd_attribute_free(&ver);
```
{{% /tab %}}
{{< /tabs >}}

Los atributos también se pueden agregar globalmente a todas las instancias del registrador mediante una llamada a `AddAttribute` en el objeto de la funcionalidad `Logging`:

{{< tabs >}}
{{% tab "C++" %}}

```cpp
// This adds an attribute "version_name" with a string value in all logger instances.
logging->AddAttribute("version_name", datadog::Attribute::String("1.2.3"));
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_attribute_t ver = dd_attribute_string("1.2.3");
dd_logging_add_attribute(logging, "version_name", &ver);
dd_attribute_free(&ver);
```
{{% /tab %}}
{{< /tabs >}}

El `<ATTRIBUTE_VALUE>` puede ser cualquier tipo de `Attribute`: cadena, entero, doble, booleano, objeto anidado o matriz anidada.

##### Eliminar atributos {#remove-attributes}

Use `RemoveAttribute` para dejar de adjuntar un atributo a futuros registros de un registrador específico:

{{< tabs >}}
{{% tab "C++" %}}

```cpp
// This removes the attribute "version_code" from all further logs sent from this logger instance.
logger->RemoveAttribute("version_code");
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logger_remove_attribute(logger, "version_code");
```
{{% /tab %}}
{{< /tabs >}}

Para eliminar un atributo global de todas las instancias del registrador:

{{< tabs >}}
{{% tab "C++" %}}

```cpp
// This removes the attribute "version_name" from all further logs sent from all logger instances.
logging->RemoveAttribute("version_name");
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logging_remove_attribute(logging, "version_name");
```
{{% /tab %}}
{{< /tabs >}}

## Recopilación por lotes {#batch-collection}

Todos los registros se almacenan en lotes en el dispositivo local, y el SDK intenta cargar periódicamente lotes de datos mediante HTTP. Si la red no está disponible o si una carga falla, los lotes se conservan hasta que puedan enviarse correctamente.

Los datos del disco se descartan automáticamente si son demasiado antiguos para limitar el uso de disco del SDK.

Antes de que los datos se carguen en Datadog, se almacenan en texto plano en el directorio de almacenamiento de la aplicación que configuró.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-sdk-cpp
[2]: /es/account_management/api-app-keys/#client-tokens
[3]: /es/account_management/api-app-keys/#api-keys
[4]: https://github.com/DataDog/dd-sdk-cpp/releases
[5]: /es/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration
[6]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=cpp
[7]: /es/logs/log_configuration/attributes_naming_convention/
[8]: /es/getting_started/tagging/