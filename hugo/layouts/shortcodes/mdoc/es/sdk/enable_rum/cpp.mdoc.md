<!--
This partial contains instructions for enabling RUM with the C++ SDK.
-->

Después de [inicializar el SDK de C++](/real_user_monitoring/setup/install/), registre la función RUM y llame a `Start()` para habilitar el módulo RUM y comenzar a enviar datos:

{% tabs %}
{% tab label="C++" %}

```cpp
// Configure and register RUM
datadog::RumConfig rum_config("<rum_application_id>");
auto rum = datadog::Rum::Register(core, rum_config);

// Start the core to begin collecting and uploading data
core->Start();
```
{% /tab %}
{% tab label="C" %}

```c
/* Configure and register RUM */
dd_rum_config_t* rum_config = dd_rum_config_create("<rum_application_id>");
dd_rum_t* rum = dd_rum_init(core, rum_config);

/* RUM keeps its own copy of the config, so destroy the config after registering RUM */
dd_rum_config_destroy(rum_config);

/* Start the core to begin collecting and uploading data */
dd_core_start(core);
```

**Nota**: La API de C requiere una limpieza explícita:

```c
/* Free all resources when finished */
dd_rum_destroy(rum);
dd_core_destroy(core);
```
{% /tab %}
{% /tabs %}

El SDK de C++ no instrumenta su aplicación automáticamente. Después de registrar RUM, registre vistas, acciones, recursos y errores con la API de RUM.

### Revise la salida de diagnóstico {% #check-diagnostic-output %}

De forma predeterminada, el SDK registra advertencias y errores de diagnóstico en `stderr`. Para confirmar que el SDK está enviando datos, aumente la verbosidad de esta salida en su `CoreConfig`:

{% tabs %}
{% tab label="C++" %}

```cpp
config.SetDiagnosticThreshold(datadog::DiagnosticLevel::Debug);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_diagnostic_threshold(config, DD_DIAGNOSTIC_LEVEL_DEBUG);
```
{% /tab %}
{% /tabs %}

Después de que el SDK esté configurado correctamente y se otorgue el consentimiento de seguimiento, debería ver una salida de consola periódica. Una salida como esta indica que el SDK está cargando datos:

```
[DATADOG DEBUG] Initiating HTTP request
[DATADOG DEBUG] Batch upload OK; will delete and continue this upload cycle
[DATADOG STATUS] Upload cycle finished with all uploads successful
[DATADOG DEBUG] Scheduled next upload cycle for feature
```

**Nota**: Revierta el cambio del umbral de diagnóstico antes de compilar para la versión Release. Para obtener más información sobre el registro de diagnóstico, consulte [Configuración avanzada][1].

[1]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=cpp#diagnostic-logging
