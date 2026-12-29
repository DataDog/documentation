<!--
This partial contains advanced configuration instructions for the C++ SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Si aún no ha configurado el SDK de C++, siga las [instrucciones de configuración en la aplicación][1] o consulte la [documentación de configuración de RUM C++][2].

## Seguimiento de operaciones {% #track-operations %}

Las operaciones le permiten medir flujos de trabajo de varios pasos (como inicio de sesión, pago o carga de archivos) que pueden abarcar varias vistas. El SDK emite eventos cuando una operación comienza y termina; Datadog los agrega para generar métricas de duración y tasa de éxito.

{% alert level="info" %}
La API de operaciones está en versión preliminar y puede cambiar en futuras versiones.
{% /alert %}

{% tabs %}
{% tab label="C++" %}

```cpp
rum->StartOperation("user_login");

if (login_succeeded) {
    rum->SucceedOperation("user_login");
} else {
    rum->FailOperation("user_login", datadog::RumOperationFailureReason::Error);
}
```

{% /tab %}
{% tab label="C" %}

```c
dd_rum_start_operation(rum, "user_login", NULL, NULL);

if (login_succeeded) {
    dd_rum_succeed_operation(rum, "user_login", NULL, NULL);
} else {
    dd_rum_fail_operation(rum, "user_login", DD_RUM_FAILURE_REASON_ERROR, NULL, NULL);
}
```

{% /tab %}
{% /tabs %}

Para obtener todos los detalles, consulte [Monitoreo de operaciones][3].

## Registro de diagnóstico {% #diagnostic-logging %}

De forma predeterminada, el SDK imprime advertencias y errores en `stderr`. Tanto el umbral como el controlador son configurables.

El **umbral** controla qué niveles de gravedad se emiten. Los niveles por debajo del umbral se descartan silenciosamente:

{% tabs %}
{% tab label="C++" %}

```cpp
// Emit all messages (debug, status, warning, error)
config.SetDiagnosticThreshold(datadog::DiagnosticLevel::Debug);

// Emit only errors
config.SetDiagnosticThreshold(datadog::DiagnosticLevel::Error);
```

{% /tab %}
{% tab label="C" %}

```c
/* Emit all messages (debug, status, warning, error) */
dd_core_config_set_diagnostic_threshold(config, DD_DIAGNOSTIC_LEVEL_DEBUG);

/* Emit only errors */
dd_core_config_set_diagnostic_threshold(config, DD_DIAGNOSTIC_LEVEL_ERROR);
```

{% /tab %}
{% /tabs %}

El **controlador** determina qué sucede cuando se emite un mensaje. Proporcione un callback para dirigir los mensajes del SDK a su propio sistema de registro. El campo `text` en el mensaje solo es válido durante la invocación del controlador; cópielo si necesita almacenarlo de forma persistente.

{% tabs %}
{% tab label="C++" %}

```cpp
config.SetDiagnosticHandler([&](const datadog::DiagnosticMessage& message) {
    my_logger.write(message.text);
});

// Pass nullptr to suppress all diagnostic output
config.SetDiagnosticHandler(nullptr);
```

{% /tab %}
{% tab label="C" %}

```c
void my_handler(const dd_diagnostic_message_t* message, void* userdata) {
    my_logger_t* logger = (my_logger_t*)userdata;
    my_logger_write(logger, message->text);
}

/* Wire up the handler and supply a context pointer */
dd_core_config_set_diagnostic_handler(config, my_handler);
dd_core_config_set_diagnostic_handler_userdata(config, &my_logger);

/* Pass NULL to suppress all diagnostic output */
dd_core_config_set_diagnostic_handler(config, NULL);
```

{% /tab %}
{% /tabs %}

## Ruta de almacenamiento de la aplicación {% #application-storage-path %}

{% alert level="warning" %}
La ruta de almacenamiento que configure debe ser un directorio utilizado exclusivamente por su aplicación. El SDK asume la propiedad del subdirectorio `.datadog/` que crea allí y, durante el funcionamiento normal, crea y elimina archivos libremente dentro de él.
{% /alert %}

Si no se llama a `SetApplicationStoragePath`, el SDK utiliza el directorio de trabajo actual de forma predeterminada. Esto no se recomienda; el SDK emite una advertencia de diagnóstico al iniciarse si no se configura una ruta explícitamente.

Para aceptar el directorio de trabajo actual y suprimir la advertencia, pase `"."` explícitamente:

{% tabs %}
{% tab label="C++" %}

```cpp
// Recommended: use a dedicated directory owned by your application
config.SetApplicationStoragePath("/var/data/myapp");

// Accepted: explicitly use the current working directory
config.SetApplicationStoragePath(".");
```

{% /tab %}
{% tab label="C" %}

```c
/* Recommended: use a dedicated directory owned by your application */
dd_core_config_set_application_storage_path(config, "/var/data/myapp");

/* Accepted: explicitly use the current working directory */
dd_core_config_set_application_storage_path(config, ".");
```

{% /tab %}
{% /tabs %}

## Referencia de configuración del SDK {% #sdk-configuration-reference %}

### Parámetros requeridos {% #required-parameters %}

Los siguientes parámetros son necesarios para inicializar el SDK. Los tres primeros se pasan a `CoreConfig`; `application_id` se pasa a `RumConfig`.

| Parámetro | Descripción |
| --- | --- |
| `client_token` | El token de cliente asociado con su aplicación RUM. |
| `service` | Nombre de la aplicación o servicio, utilizado para el etiquetado unificado de servicios. |
| `env` | Entorno de despliegue, como `prod` o `staging`. |
| `application_id` | El ID de su aplicación RUM. |

### Parámetros adicionales {% #additional-parameters %}

`CoreConfig` acepta estos parámetros opcionales:

| Parámetro | Descripción |
| --- | --- |
| `version` | Cadena de versión de la aplicación, utilizada para filtrar sesiones por versión publicada y realizar un seguimiento de las tasas de error entre versiones. Se establece con `SetVersion()`. |
| `variant` | Variante o configuración de compilación, como `free` o `pro`. Se adjunta a todos los eventos como metadatos. |
| `site` | Centro de datos de Datadog para su organización. El valor predeterminado es `us1`. Consulte [Introducción a los sitios de Datadog][4] para ver los valores disponibles. |

### Ajuste de carga {% #upload-tuning %}

Estos parámetros controlan cómo el SDK agrupa y carga los datos de eventos. Los valores predeterminados funcionan bien para la mayoría de las aplicaciones; modifíquelos para entornos con recursos limitados o para ajustar la latencia de carga.

| Parámetro | Opciones | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `batch_size` | `Small`, `Medium`, `Large` | `Medium` | Controla qué tan pronto se considera que un lote de eventos está listo para cargarse. Los lotes más pequeños generan solicitudes HTTP más frecuentes y de menor tamaño; los lotes más grandes generan menos solicitudes, pero de mayor tamaño. |
| `upload_frequency` | `Frequent`, `Average`, `Rare` | `Average` | Controla la frecuencia con la que se inician los ciclos de carga. Los ciclos de carga más frecuentes reducen el tiempo entre el registro de un evento y su envío a Datadog. |
| `batch_processing_level` | `Low`, `Medium`, `High` | `Medium` | Número máximo de lotes procesados en un solo ciclo de carga. Valores más altos aumentan el rendimiento, pero pueden producir ráfagas de solicitudes HTTP. |

{% tabs %}
{% tab label="C++" %}

```cpp
config.SetBatchSize(datadog::BatchSize::Small);
config.SetUploadFrequency(datadog::UploadFrequency::Frequent);
config.SetBatchProcessingLevel(datadog::BatchProcessingLevel::High);
```

{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_batch_size(config, DD_BATCH_SIZE_SMALL);
dd_core_config_set_upload_frequency(config, DD_UPLOAD_FREQUENCY_FREQUENT);
dd_core_config_set_batch_processing_level(config, DD_BATCH_PROCESSING_LEVEL_HIGH);
```

{% /tab %}
{% /tabs %}

## Enriquecer datos de RUM {% #enrich-rum-data %}

Para agregar contexto personalizado, información del usuario y más a sus eventos de RUM, consulte [Enriquecer datos de RUM][5].

[1]: https://app.datadoghq.com/rum/application/create
[2]: /es/real_user_monitoring/setup/install/?platform=cpp
[3]: /es/real_user_monitoring/track_critical_operations/
[4]: /es/getting_started/site/
[5]: /es/real_user_monitoring/enrich_rum_data/
