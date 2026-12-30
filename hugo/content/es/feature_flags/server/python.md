---
description: Configure los Feature Flags de Datadog para aplicaciones Python.
further_reading:
- link: /feature_flags/server/
  tag: Documentación
  text: Feature Flags del lado del servidor
- link: /tracing/trace_collection/dd_libraries/python/
  tag: Documentación
  text: Traza de Python
- link: /feature_flags/guide/server_flag_evaluation_metrics/
  tag: Guía
  text: Configure las métricas de evaluación de marcadores del lado del servidor
- link: /feature_flags/guide/apm_trace_enrichment/
  tag: Guía
  text: Configure el enriquecimiento de trazas de APM para Feature Flags
- link: /feature_flags/concepts/flag_graphs/
  tag: Concepto
  text: Gráficos de Feature Flag
- link: /feature_flags/concepts/configuration_sources/
  tag: Concepto
  text: Fuentes de configuración del SDK del servidor
title: Feature Flags de Python
---
## Descripción general {#overview}

El SDK de Python de Datadog recibe la configuración de flags directamente de Datadog de forma predeterminada y evalúa las flags localmente. No se requiere el Datadog Agent ni instrumentación de rastreo. El proveedor implementa [OpenFeature][1].

## Primeros pasos {#getting-started}

Use `ddtrace` 4.17.0 o posterior y `openfeature-sdk` 0.10.0 o posterior. Cree una flag booleana llamada `my-flag`. Habilite su canal de distribución **Server** y actívela en el entorno de destino.

Instale los SDK:

```bash
pip install 'ddtrace>=4.17.0' 'openfeature-sdk>=0.10.0'
```

Establezca la clave de API de la aplicación y el entorno de la flag antes del inicio:

```bash
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'
```

Si su organización utiliza un sitio distinto a `datadoghq.com`, establezca `DD_SITE`. Para el sitio seleccionado, use {{< region-param key="dd_site" code="true" >}}.

Registre el proveedor y evalúe la flag:

```python
from ddtrace.openfeature import DataDogProvider
from openfeature import api

api.set_provider_and_wait(DataDogProvider())
client = api.get_client()
enabled = client.get_boolean_value("my-flag", False)
print(enabled)
```

La inicialización del proveedor inicia el sondeo de configuración. No se requiere `ddtrace-run`, configuración de rastreo, habilitación de Feature Flags ni configuración de la fuente para una nueva instalación. Para una instalación existente del Agent, siga [Migrar una instalación existente de Remote Configuration][8].

## Opciones de inicialización {#initialization-options}

`set_provider_and_wait` espera la configuración inicial, con un tiempo de espera predeterminado del proveedor de 10 segundos. Maneje los errores de inicialización si la aplicación debe continuar con valores predeterminados. Use `api.set_provider(DataDogProvider())` para la inicialización en segundo plano.

## Establezca el contexto de evaluación {#set-the-evaluation-context}

Defina un contexto de evaluación que identifique al usuario o entidad para la segmentación de marcadores. El contexto de evaluación incluye atributos utilizados para determinar qué variaciones de marcador deben devolverse:

<div class="alert alert-warning">Datadog Feature Flags requiere que los atributos del contexto de evaluación sean valores primitivos planos: cadenas, números y booleanos. No pase objetos o arreglos anidados; no son compatibles y pueden causar que los datos de exposición se descarten.</div>

{{< code-block lang="python" >}}
from openfeature.evaluation_context import EvaluationContext

eval_ctx = EvaluationContext(
    targeting_key="user-123",  # Targeting key (typically user ID)
    attributes={
        "email": "user@example.com",
        "country": "US",
        "tier": "premium",
        "age": 25
    }
)
{{< /code-block >}}

La clave de segmentación se utiliza para una distribución de tráfico consistente (lanzamientos porcentuales). Los atributos adicionales permiten reglas de segmentación, como "habilitar para usuarios en EE. UU." o "habilitar para usuarios de nivel premium" en el ejemplo anterior.

## Evalúe marcadores {#evaluate-flags}

Después de configurar el proveedor y crear un cliente, puede evaluar marcadores en toda su aplicación. La evaluación de marcadores es local y rápida: el SDK utiliza datos de configuración almacenados en caché localmente, por lo que no se producen solicitudes de red durante la evaluación.

Cada marcador se identifica mediante una clave (una cadena única) y se puede evaluar con un método tipado que devuelve un valor del tipo esperado. Si el marcador no existe o no se puede evaluar, el SDK devuelve el valor predeterminado proporcionado.

### Marcadores booleanos {#boolean-flags}

Utilice `get_boolean_value` para Feature Flags que representen condiciones de encendido/apagado o verdadero/falso:

{{< code-block lang="python" >}}
enabled = client.get_boolean_value("new-checkout-flow", False, eval_ctx)

if enabled:
    show_new_checkout()
else:
    show_legacy_checkout()
{{< /code-block >}}

### Marcadores de cadena {#string-flags}

Utilice `get_string_value` para Feature Flags que seleccionen entre múltiples variantes o cadenas de configuración:

{{< code-block lang="python" >}}
theme = client.get_string_value("ui-theme", "light", eval_ctx)

if theme == "dark":
    set_dark_theme()
elif theme == "light":
    set_light_theme()
else:
    set_light_theme()
{{< /code-block >}}

### Marcadores numéricos {#numeric-flags}

Para Feature Flags numéricos, utilice `get_integer_value` o `get_float_value`. Estos son apropiados cuando una funcionalidad depende de un parámetro numérico como un límite, porcentaje o multiplicador:

{{< code-block lang="python" >}}
max_items = client.get_integer_value("cart-max-items", 20, eval_ctx)

discount_rate = client.get_float_value("discount-rate", 0.0, eval_ctx)
{{< /code-block >}}

### Marcadores de objeto {#object-flags}

Para datos estructurados, use `get_object_value`. Esto devuelve un diccionario con configuración compleja:

{{< code-block lang="python" >}}
config = client.get_object_value("feature-config", {
    "maxRetries": 3,
    "timeout": 30
}, eval_ctx)

max_retries = config.get("maxRetries", 3)
timeout = config.get("timeout", 30)
{{< /code-block >}}

### Detalles de evaluación de marcadores {#flag-evaluation-details}

Cuando necesite algo más que el valor del Feature Flag, use los métodos `*_details`. Estos devuelven tanto el valor evaluado como los metadatos que explican la evaluación:

{{< code-block lang="python" >}}
details = client.get_boolean_details("new-feature", False, eval_ctx)

print(f"Value: {details.value}")
print(f"Variant: {details.variant}")
print(f"Reason: {details.reason}")
print(f"Error Code: {details.error_code}")
print(f"Error Message: {details.error_message}")
{{< /code-block >}}

Los detalles del marcador le ayudan a depurar el comportamiento de evaluación y a entender por qué un usuario recibió un valor determinado.

### Evaluación sin contexto {#evaluation-without-context}

Puede evaluar Feature Flags sin proporcionar un contexto de evaluación. Esto es útil para Feature Flags globales que no requieren una segmentación específica del usuario:

{{< code-block lang="python" >}}
# Global feature flag - no context needed
maintenance_mode = client.get_boolean_value("maintenance-mode", False)

if maintenance_mode:
    return "Service temporarily unavailable"
{{< /code-block >}}

## Registre las exposiciones en su propio almacén de datos {#record-exposures-in-your-own-data-store}

Utilice `ExposureHook` de `ddtrace.openfeature` para registrar las exposiciones en sus propios registros, almacén de datos o canalización de análisis. Llama a su código después de cada evaluación de flag con la misma decisión de exposición que el proveedor utiliza para Datadog. Para dejar de enviar exposiciones a Datadog, establezca `DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false`. Consulte [Registrar exposiciones de Feature Flags en su propio almacén de datos][14] para conocer los requisitos mínimos del SDK y otros detalles.

## Esperando la inicialización del proveedor {#waiting-for-provider-initialization}

El registro bloqueante espera hasta 10 segundos para recibir la primera configuración y genera un error si se agota el tiempo de espera. El registro en segundo plano regresa antes de que se complete la inicialización. El proveedor puede recuperarse cuando la configuración llega más tarde. Utilice un controlador de eventos para observar el estado de disponibilidad después del registro en segundo plano:

{{< code-block lang="python" >}}
import threading
from openfeature import api
from openfeature.event import ProviderEvent
from ddtrace.openfeature import DataDogProvider

# Create an event to wait for readiness
ready_event = threading.Event()

def on_ready(event_details):
    ready_event.set()

# Register event handler
api.add_handler(ProviderEvent.PROVIDER_READY, on_ready)

# Set provider
provider = DataDogProvider()
api.set_provider(provider)

# Wait for background initialization to complete
if ready_event.wait(timeout=30):
    print("Provider is ready")
else:
    print("Provider initialization timed out")

# Create client and evaluate flags
client = api.get_client()
{{< /code-block >}}

El proveedor continúa realizando sondeos después de un tiempo de espera de inicialización. Las evaluaciones devuelven los valores predeterminados proporcionados por el llamador hasta que llega una configuración válida.

Establezca `DD_EXPERIMENTAL_FLAGGING_PROVIDER_INITIALIZATION_TIMEOUT_MS` en un número positivo de milisegundos para cambiar el tiempo de espera de inicialización.

## Configuración avanzada {#advanced-configuration}

Utilice [Server SDK Configuration Sources][6] como referencia canónica para la selección de fuentes y los ajustes operativos:

- [Configure la entrega sin agente][10], incluyendo el sondeo, el tiempo de espera de la solicitud y los ajustes del punto de conexión
- [Utilice un punto de conexión sin agente personalizado][7] para pruebas avanzadas, desarrollo local o un proxy gestionado por el operador
- [Usar la entrega a través del Agent][9] para recibir la configuración mediante Remote Configuration
- [Migre una configuración de Remote Configuration existente][8] y elimine el ajuste `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED` obsoleto

Con la entrega Agentless, Python envía las exposiciones de experimentos y los eventos de evaluación de flags agregados a través de un relay local compatible cuando está disponible. De lo contrario, utiliza la ingesta directa por HTTPS con la clave de API de la aplicación. [`serverless-init`][11] es un relay opcional.

## Eventos de evaluación y privacidad {#evaluation-events-and-privacy}

Python emite eventos de evaluación de flags EVP de forma predeterminada. Establezca `DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false` para deshabilitar esta ruta de eventos sin deshabilitar las exposiciones de experimentos ni la métrica OTLP `feature_flag.evaluations` independiente. Utilice `ddtrace` 4.16.0 o posterior para el comportamiento de privacidad y entrega directa en [Eventos de evaluación del lado del servidor y privacidad][13].

## Limpieza {#cleanup}

Cuando su aplicación finalice, apague la API de OpenFeature para limpiar los recursos:

{{< code-block lang="python" >}}
api.shutdown()
{{< /code-block >}}

## Pruebas {#testing}

Puede realizar pruebas en un entorno de prueba de Datadog dedicado con el proveedor real de Datadog, o cambiarlo por el `InMemoryProvider` de OpenFeature para controlar los valores de los Feature Flags directamente en el código de prueba. Esta sección muestra el enfoque en memoria, que mantiene las pruebas herméticas y sin conexión. `InMemoryProvider` se incluye con `openfeature-sdk`, por lo que no se requiere ninguna dependencia adicional.

La API de OpenFeature es un singleton global (`openfeature.api.set_provider` muta el estado a nivel de módulo). Use un fixture de pytest con alcance de `function` y llame a `api.shutdown()` en el teardown para que el estado de los Feature Flags no se filtre entre las pruebas.

{{< code-block lang="python" filename="test_flags.py" >}}
import pytest
from openfeature import api
from openfeature.evaluation_context import EvaluationContext
from openfeature.provider.in_memory_provider import InMemoryProvider, InMemoryFlag

@pytest.fixture
def client():
    flags = {
        "new-checkout-flow": InMemoryFlag(
            default_variant="off",
            variants={"on": True, "off": False},
        ),
        "ui-theme": InMemoryFlag(
            default_variant="light",
            variants={"light": "light", "dark": "dark"},
        ),
    }
    api.set_provider_and_wait(InMemoryProvider(flags))
    yield api.get_client()
    api.shutdown()

def test_boolean_flag_returns_default_variant(client):
    assert client.get_boolean_value("new-checkout-flow", True) is False

def test_string_flag_with_context(client):
    ctx = EvaluationContext(targeting_key="user-123")
    assert client.get_string_value("ui-theme", "dark", ctx) == "light"

def test_missing_flag_returns_default(client):
    assert client.get_boolean_value("does-not-exist", True) is True
{{< /code-block >}}

`InMemoryFlag` toma `default_variant` (un nombre de variante de cadena) y `variants` (un diccionario que asigna nombres de variantes a valores tipados). Pasar un valor como `default_variant` en lugar de un nombre de variante es un error común. Para la lógica de segmentación, pase una devolución de llamada `context_evaluator` que reciba el Feature Flag y un `EvaluationContext` y devuelva un objeto `FlagResolutionDetails` que contenga la variante elegida.

## Solución de problemas {#troubleshooting}

### La entrega Agentless no funciona {#agentless-delivery-not-working}

Verifique lo siguiente:

- `ddtrace` es la versión 4.17.0 o posterior y `openfeature-sdk` es la versión 0.10.0 o posterior.
- `DD_FEATURE_FLAGS_ENABLED` no está configurado o está establecido en `true`.
- `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE` no está configurado o está establecido en `agentless`.
- `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED` no está configurado. Establecerlo en `true` selecciona la entrega del Agent durante la ventana de migración cuando no se establece ninguna fuente explícita.
- El código de la aplicación registra `DataDogProvider` con la API de OpenFeature.
- `DD_API_KEY` y `DD_ENV` están configurados en el proceso de la aplicación.
- `DD_SITE` coincide con el sitio de la organización. El valor predeterminado es `datadoghq.com`.
- La aplicación puede realizar solicitudes HTTPS salientes a Datadog.

Establezca `DD_TRACE_DEBUG=true` y verifique si hay mensajes de autenticación, tiempo de espera o carga útil mal formada desde el punto de conexión sin agente de Feature Flags.

### La entrega del Agent no funciona {#agent-delivery-not-working}

Verifique lo siguiente:

- `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config` está configurado. Durante la ventana de migración, `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED=true` también selecciona Remote Configuration cuando no se establece ninguna fuente explícita.
- Datadog Agent es la versión 7.55 o posterior.
- [Remote Configuration][2] está habilitado en el Agent.
- El Agent tiene una clave de API válida para la organización de destino.
- `DD_SERVICE` y `DD_ENV` están configurados en el proceso de la aplicación.
- El SDK puede comunicarse con el Agent.
- El Agent estaba disponible cuando se inició la aplicación. Si los problemas continúan después de que el Agent esté disponible, reinicie la aplicación. Consulte [Disponibilidad del Agent][12].

[1]: https://openfeature.dev/
[2]: /es/agent/remote_config/
[3]: /es/account_management/api-app-keys/#api-keys
[4]: /es/feature_flags/guide/server_flag_evaluation_metrics/
[5]: /es/feature_flags/concepts/flag_graphs/
[6]: /es/feature_flags/concepts/configuration_sources/
[7]: /es/feature_flags/concepts/configuration_sources/#use-a-custom-agentless-endpoint
[8]: /es/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup
[9]: /es/feature_flags/concepts/configuration_sources/#use-agent-remote-configuration
[10]: /es/feature_flags/concepts/configuration_sources/#configure-agentless-delivery
[11]: /es/feature_flags/implementation_patterns/serverless/#send-feature-flag-telemetry
[12]: /es/feature_flags/concepts/configuration_sources/#agent-availability

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[13]: /es/feature_flags/guide/server_evaluation_events/
[14]: /es/feature_flags/guide/record_exposures_in_your_own_data_store/