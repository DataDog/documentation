---
description: Configure los Feature Flags de Datadog para aplicaciones Go.
further_reading:
- link: /feature_flags/server/
  tag: Documentación
  text: Feature Flags del lado del servidor
- link: /tracing/trace_collection/dd_libraries/go/
  tag: Documentación
  text: Traza de Go
- link: /feature_flags/guide/server_flag_evaluation_metrics/
  tag: Guía
  text: Configure las métricas de evaluación de marcadores del lado del servidor
- link: /feature_flags/guide/apm_trace_enrichment/
  tag: Guía
  text: Configure el enriquecimiento de trazas de APM para Feature Flags
- link: /feature_flags/concepts/flag_graphs/
  tag: Concepto
  text: Gráficos de Feature Flag
title: Feature Flags de Go
---
## Descripción general {#overview}

El SDK de Go de Datadog recibe la configuración de flags directamente de Datadog de forma predeterminada y evalúa las flags localmente. No se requiere el inicio del Datadog Agent ni del tracer. El proveedor implementa [OpenFeature][1].

## Primeros pasos {#getting-started}

Utilice `dd-trace-go` 2.12.0 o posterior y un runtime de Go compatible con esa versión. Cree una flag booleana llamada `my-flag`. Habilite su canal de distribución **Server** y habilítela en el entorno de destino.

Instale el proveedor y el SDK de OpenFeature:

```bash
go get github.com/DataDog/dd-trace-go/v2/openfeature@v2.12.0
go get github.com/open-feature/go-sdk/openfeature
```

Establezca la [clave de API][3] de la aplicación y el entorno de la flag antes del inicio:

```bash
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'
```

Si su organización utiliza un sitio distinto a `datadoghq.com`, establezca `DD_SITE`. Para el sitio seleccionado, utilice {{< region-param key="dd_site" code="true" >}}.

Registre el proveedor y evalúe la flag:

```go
package main

import (
    "context"
    "log"

    ddopenfeature "github.com/DataDog/dd-trace-go/v2/openfeature"
    "github.com/open-feature/go-sdk/openfeature"
)

func main() {
    provider, err := ddopenfeature.NewDatadogProvider(ddopenfeature.ProviderConfig{})
    if err != nil {
        log.Fatal(err)
    }
    defer openfeature.Shutdown()

    if err := openfeature.SetProviderAndWait(provider); err != nil {
        log.Print(err)
        return
    }
    client := openfeature.NewClient("my-service")
    enabled, err := client.BooleanValue(context.Background(), "my-flag", false,
        openfeature.NewEvaluationContext("user-123", nil))
    if err != nil {
        log.Print(err)
    }
    log.Println(enabled)
}
```

No se requiere `tracer.Start()`, la habilitación de Feature Flags ni la configuración de la fuente para una nueva instalación. Mantenga el proveedor durante el tiempo de vida de la aplicación y ciérrelo cuando la aplicación finalice. Para una configuración de Agent existente, siga [Migrar una configuración existente de Remote Configuration][8].

## Opciones de inicialización {#initialization-options}

`SetProviderAndWait` espera a que llegue la primera configuración. El tiempo de espera del proveedor es de 10 segundos de forma predeterminada. Para establecer una fecha límite para la aplicación, utilice `SetProviderWithContextAndWait`:

```go
ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
defer cancel()
err := openfeature.SetProviderWithContextAndWait(ctx, provider)
```

Utilice `openfeature.SetProvider(provider)` para la inicialización en segundo plano. Las evaluaciones devuelven los valores predeterminados proporcionados por el llamador hasta que llega la configuración.

## Use la entrega del Agent {#use-agent-delivery}

Para mantener la entrega del Agent, configure Datadog Agent 7.55 o posterior con [Remote Configuration][2] y una clave de API. Establezca esta variable de aplicación antes del inicio:

```bash
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
```

Registre el proveedor como se muestra arriba. Si la aplicación utiliza APM, mantenga el inicio y el apagado del tracer. Inicie el Agent antes que la aplicación. Consulte [Disponibilidad del Agent][6].

Con la entrega Agentless, el SDK envía las exposiciones a experimentos y los eventos agregados de evaluación de flags a través de un relay local compatible cuando está disponible. De lo contrario, utiliza la ingesta directa por HTTPS con la clave de API de la aplicación. La métrica `feature_flag.evaluations` OTLP requiere una [configuración de métricas][4] independiente.

## Crear un cliente {#create-a-client}

Cree un cliente de OpenFeature para evaluar marcadores. Puede crear múltiples clientes con diferentes nombres para diferentes partes de su aplicación:

{{< code-block lang="go" >}}
// Create a client for your application
client := openfeature.NewClient("my-service")
{{< /code-block >}}

## Establezca el contexto de evaluación {#set-the-evaluation-context}

Defina un contexto de evaluación que identifique al usuario o entidad para la segmentación de marcadores. El contexto de evaluación incluye atributos utilizados para determinar qué variaciones de marcador deben devolverse:

<div class="alert alert-warning">Datadog Feature Flags requiere que los atributos del contexto de evaluación sean valores primitivos planos: cadenas, números y booleanos. No pase objetos o arreglos anidados; no son compatibles y pueden causar que los datos de exposición se descarten.</div>

{{< code-block lang="go" >}}
evalCtx := openfeature.NewEvaluationContext(
    "user-123", // Targeting key (typically user ID)
    map[string]interface{}{
        "email":   "user@example.com",
        "country": "US",
        "tier":    "premium",
        "age":     25,
    },
)
{{< /code-block >}}

La clave de segmentación se utiliza para una distribución de tráfico consistente (lanzamientos porcentuales). Los atributos adicionales permiten reglas de segmentación, como "habilitar para usuarios en EE. UU." o "habilitar para usuarios de nivel premium" en el ejemplo anterior.

## Controle la telemetría de evaluación de flags y la participación en experimentos {#control-flag-evaluation-telemetry-and-experiment-participation}

Ambos controles requieren `dd-trace-go/v2` versión `2.12.0` o posterior. Son independientes y están deshabilitados de forma predeterminada. Consulte [Exclusión de la evaluación de flags y de Experimentation][10] para conocer el comportamiento compartido.

Establezca estas variables antes de construir el proveedor:

```bash
export DD_FEATURE_FLAGS_EVALUATION_TELEMETRY_PER_SUBJECT_OPT_OUT_ENABLED=true
export DD_FEATURE_FLAGS_EXPERIMENTATION_OPT_OUT_MODE=immediate
```

Registre el proveedor durante el inicio. Pase ambas preferencias con la evaluación de cada sujeto:

```go
import (
    "context"
    "log"

    ddopenfeature "github.com/DataDog/dd-trace-go/v2/openfeature"
    "github.com/open-feature/go-sdk/openfeature"
)

provider, err := ddopenfeature.NewDatadogProvider(ddopenfeature.ProviderConfig{})
if err != nil {
    log.Fatal(err)
}
if err := openfeature.SetProviderAndWait(provider); err != nil {
    log.Printf("Feature Flags initialization failed: %v", err)
}
client := openfeature.NewClient("my-service")

evalCtx := openfeature.NewEvaluationContext("user-123", map[string]any{
    "dd_evaluation_telemetry_opt_out": true,
    "dd_experimentation_opt_out_at": "2026-10-30T12:00:00Z",
})
enabled, err := client.BooleanValue(context.Background(), "new-checkout", false, evalCtx)
```

Coloque la inicialización en la función de inicio de la aplicación. Reemplace la marca de tiempo de ejemplo con la preferencia almacenada del sujeto.

Para la configuración programática, establezca `ProviderConfig.EnableEvaluationTelemetryOptOutParameter` en un `*bool`. Establezca `ProviderConfig.ExperimentationOptOutMode` en `ExperimentationOptOutImmediate`, `ExperimentationOptOutFutureExperimentsOnly` o `ExperimentationOptOutDisabled`. Los valores explícitos anulan el entorno. Un puntero booleano nulo y `ExperimentationOptOutDefault` utilizan el entorno.

Utilice `future_experiments_only` para retener las asignaciones activadas estrictamente antes de la marca de tiempo almacenada. El modo de solo experimentos futuros verifica la activación de la asignación, no la inscripción previa. Las marcas de tiempo de sujeto no válidas devuelven el valor predeterminado con `INVALID_CONTEXT` en cualquiera de los modos habilitados. Los metadatos de activación no válidos devuelven `PARSE_ERROR` para la flag afectada cuando un sujeto que ha optado por no participar utiliza el modo de solo experimentos futuros.

La exclusión voluntaria de telemetría suprime los nuevos eventos de evaluación, las métricas de evaluación y las anotaciones automáticas de tramos de flags. Las exposiciones permanecen habilitadas para las asignaciones elegibles. Proporcione un contexto independiente para cada solicitud. Para reanudar la telemetría, proporcione el booleano `false` o elimine el atributo. Para permitir Experimentation de nuevo, elimine la marca de tiempo. Consulte [Configurar los SDK de servidor][11] para saber cómo se aplican los valores de contexto heredados.

## Evalúe marcadores {#evaluate-flags}

Después de configurar el proveedor y crear un cliente, puede evaluar marcadores en toda su aplicación. La evaluación de marcadores es local y rápida: el SDK utiliza datos de configuración almacenados en caché localmente, por lo que no se producen solicitudes de red durante la evaluación.

Cada marcador se identifica mediante una clave (una cadena única) y se puede evaluar con un método tipado que devuelve un valor del tipo esperado. Si el marcador no existe o no se puede evaluar, el SDK devuelve el valor predeterminado proporcionado.

### Marcadores booleanos {#boolean-flags}

Utilice `BooleanValue` para Feature Flags que representen condiciones de encendido/apagado o verdadero/falso:

{{< code-block lang="go" >}}
ctx := context.Background()

enabled, err := client.BooleanValue(ctx, "new-checkout-flow", false, evalCtx)
if err != nil {
    log.Printf("Error evaluating flag: %v", err)
}

if enabled {
    showNewCheckout()
} else {
    showLegacyCheckout()
}
{{< /code-block >}}

### Marcadores de cadena {#string-flags}

Utilice `StringValue` para Feature Flags que seleccionen entre múltiples variantes o cadenas de configuración:

{{< code-block lang="go" >}}
theme, err := client.StringValue(ctx, "ui-theme", "light", evalCtx)
if err != nil {
    log.Printf("Error evaluating flag: %v", err)
}

switch theme {
case "dark":
    setDarkTheme()
case "light":
    setLightTheme()
default:
    setLightTheme()
}
{{< /code-block >}}

### Marcadores numéricos {#numeric-flags}

Para Feature Flags numéricos, utilice `IntValue` o `FloatValue`. Estos son apropiados cuando una funcionalidad depende de un parámetro numérico como un límite, porcentaje o multiplicador:

{{< code-block lang="go" >}}
maxItems, err := client.IntValue(ctx, "cart-max-items", 20, evalCtx)
if err != nil {
    log.Printf("Error evaluating flag: %v", err)
}

discountRate, err := client.FloatValue(ctx, "discount-rate", 0.0, evalCtx)
if err != nil {
    log.Printf("Error evaluating flag: %v", err)
}
{{< /code-block >}}

### Marcadores de objeto {#object-flags}

Para datos estructurados, use `ObjectValue`. Esto devuelve un valor que puede ser afirmado como tipo a mapas u otros tipos complejos:

{{< code-block lang="go" >}}
config, err := client.ObjectValue(ctx, "feature-config", map[string]interface{}{
    "maxRetries": 3,
    "timeout":    30,
}, evalCtx)
if err != nil {
    log.Printf("Error evaluating flag: %v", err)
}

// Type assert to access the configuration
if configMap, ok := config.(map[string]interface{}); ok {
    maxRetries := configMap["maxRetries"]
    timeout := configMap["timeout"]
    // Use configuration values
}
{{< /code-block >}}

### Detalles de evaluación de marcadores {#flag-evaluation-details}

Cuando necesite algo más que el valor del Feature Flag, use los métodos `*ValueDetails`. Estos devuelven tanto el valor evaluado como los metadatos que explican la evaluación:

{{< code-block lang="go" >}}
details, err := client.BooleanValueDetails(ctx, "new-feature", false, evalCtx)
if err != nil {
    log.Printf("Error evaluating flag: %v", err)
}

fmt.Printf("Value: %v\n", details.Value)
fmt.Printf("Variant: %s\n", details.Variant)
fmt.Printf("Reason: %s\n", details.Reason)
fmt.Printf("Error: %v\n", details.Error())
{{< /code-block >}}

Los detalles del marcador le ayudan a depurar el comportamiento de evaluación y a entender por qué un usuario recibió un valor determinado.

## Configure los tiempos de espera de sondeo e inicialización {#configure-polling-and-initialization-timeouts}

Consulte [Fuentes de configuración de los SDK de servidor][12] para obtener información sobre puntos finales personalizados, selección de fuentes y migración. El polling Agentless tiene un valor predeterminado de 30 segundos, con un tiempo de espera de solicitud de 5 segundos. Go recurre a esos valores predeterminados para valores no válidos; los límites superiores admitidos son 3600 segundos para el sondeo y 300 segundos para las solicitudes.

Establezca `DD_EXPERIMENTAL_FLAGGING_PROVIDER_INITIALIZATION_TIMEOUT_MS` en un número positivo de milisegundos para cambiar la espera de inicialización predeterminada de 10 segundos. Una fecha límite pasada a `SetProviderWithContextAndWait` tiene prioridad.

## Eventos de evaluación y privacidad {#evaluation-events-and-privacy}

Go envía eventos agregados de evaluación de flags EVP de forma predeterminada. Establezca `DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false` para deshabilitar solo estos eventos. En el modo Agentless, tanto los eventos de evaluación como las exposiciones a experimentos prefieren un relay local compatible. Pueden recurrir a la ingesta directa con `DD_API_KEY` y `DD_SITE` de la aplicación.

Consulte [Eventos de evaluación del lado del servidor y privacidad][9] para conocer el cálculo del hash de las claves de segmentación, la recopilación de contexto y los límites de entrega directa. La entrega de eventos es independiente de la métrica `feature_flag.evaluations`OTLP .

## Registre exposiciones en su propio almacén de datos {#record-exposures-in-your-own-data-store}

Use `ddopenfeature.NewExposureHook` para registrar exposiciones en sus propios registros, almacén de datos o canalización de análisis. Llama a su código después de cada evaluación de flag con la misma decisión de exposición que el proveedor utiliza para Datadog. Para dejar de enviar exposiciones a Datadog, establezca `DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false`. Consulte [Registre exposiciones de Feature Flag en su propio almacén de datos][7].

## Configure la telemetría de evaluación y las exposiciones {#configure-evaluation-telemetry-and-exposures}

Ambas opciones están habilitadas de forma predeterminada y se aplican solo al proveedor que usted configure.

| Opción de proveedor | Cuando se establece en `false` |
| --- | --- |
| `EvaluationTelemetryEnabled` | El proveedor no envía eventos de evaluación de flags, no registra ninguna métrica `feature_flag.evaluations` y no agrega datos de evaluación de flags a los tramos de APM. |
| `ExposuresEnabled` | Las evaluaciones a través del proveedor no se registran como exposiciones. El proveedor no envía exposiciones a Datadog y no informa ninguna a los hooks creados con `ddopenfeature.NewExposureHook`. Estas evaluaciones no cuentan para la deduplicación de exposiciones para otros proveedores. |

Las dos opciones son independientes. Ninguna cambia los valores de las flags ni la asignación. El proveedor las lee cuando se crea.

Establezca las opciones en `ProviderConfig`. Cada una toma un `*bool`. Un puntero nulo mantiene el valor predeterminado:

```go
evaluationTelemetry := false
exposures := false

provider, err := ddopenfeature.NewDatadogProvider(ddopenfeature.ProviderConfig{
    EvaluationTelemetryEnabled: &evaluationTelemetry,
    ExposuresEnabled:           &exposures,
})
if err != nil {
    log.Fatal(err)
}
```

Para un control a nivel de proceso, utilice estas variables de entorno:

- `DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false` deja de enviar exposiciones a Datadog. A diferencia de establecer `ExposuresEnabled` en `false`, sigue registrando exposiciones, y los hooks creados con `ddopenfeature.NewExposureHook` aún las reciben.
- `DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false` detiene solo los eventos de evaluación de flags.

### Registre la exposición en una evaluación posterior {#record-the-exposure-at-a-later-evaluation}

Algunas aplicaciones asignan una variante antes de que el sujeto la experimente. Por ejemplo, una aplicación elige qué versión de una notificación enviar, y el sujeto ve esa versión cuando abre la notificación. Para registrar la exposición solo en la evaluación posterior, registre un segundo proveedor bajo su propio dominio de OpenFeature con ambas opciones establecidas en `false`. Mantenga el proveedor predeterminado para todas las demás evaluaciones:

```go
noExposures := false

provider, err := ddopenfeature.NewDatadogProvider(ddopenfeature.ProviderConfig{})
if err != nil {
    log.Fatal(err)
}
noExposuresProvider, err := ddopenfeature.NewDatadogProvider(ddopenfeature.ProviderConfig{
    EvaluationTelemetryEnabled: &noExposures,
    ExposuresEnabled:           &noExposures,
})
if err != nil {
    log.Fatal(err)
}

if err := openfeature.SetProviderAndWait(provider); err != nil {
    log.Fatal(err)
}
if err := openfeature.SetNamedProviderAndWait("no-exposures", noExposuresProvider); err != nil {
    log.Fatal(err)
}

client := openfeature.NewClient("my-service")
noExposuresClient := openfeature.NewClient("no-exposures")
evalCtx := openfeature.NewEvaluationContext("user-123", nil)

// When sending the notification: the variant, with no exposure or evaluation telemetry.
planned, err := noExposuresClient.StringValue(ctx, "digest-subject-line", "control", evalCtx)

// When the subject opens the notification: the same variant, and the exposure.
seen, err := client.StringValue(ctx, "digest-subject-line", "control", evalCtx)
```

- Ambos proveedores utilizan la misma configuración de flag, por lo que para la misma flag, clave de segmentación y atributos, devuelven la misma variante.
- Las evaluaciones a través del cliente `no-exposures` no marcan al sujeto como expuesto, por lo que la evaluación posterior a través del cliente predeterminado aún registra la exposición.
- Los resultados del experimento cuentan solo las exposiciones registradas. Si un sujeto experimenta una variante sin una evaluación a través del proveedor predeterminado, el sujeto no aparece en los resultados. Use el cliente `no-exposures` solo para evaluaciones que ocurran antes de una evaluación que registre la exposición.
- Con Remote Configuration, ambos proveedores reciben las mismas actualizaciones de configuración. Con la entrega Agentless, cada proveedor realiza sondeos según su propio horario, por lo que los dos proveedores pueden tener configuraciones diferentes brevemente justo después de un cambio de flag.

## Pruebas {#testing}

Puede realizar pruebas contra un entorno de prueba de Datadog dedicado con el `DatadogProvider` real, o cambiarlo por el proveedor en memoria de OpenFeature para controlar los valores de Feature Flags directamente en el código de prueba. Esta sección muestra el enfoque en memoria, que mantiene las pruebas herméticas y sin conexión. El proveedor en memoria se incluye en el módulo `go-sdk` ascendente bajo `github.com/open-feature/go-sdk/openfeature/memprovider`, por lo que no se requiere ninguna dependencia adicional.

Registre el proveedor en memoria bajo un **cliente con nombre** en lugar del proveedor global predeterminado. El proveedor predeterminado es global para el proceso, lo que interrumpe `t.Parallel()` y filtra el estado de Feature Flags entre pruebas. Un cliente con nombre limita el contexto del proveedor a cada prueba.

{{< code-block lang="go" >}}
package checkout

import (
    "context"
    "testing"

    "github.com/open-feature/go-sdk/openfeature"
    "github.com/open-feature/go-sdk/openfeature/memprovider"
)

func TestNewCheckoutFlow(t *testing.T) {
    cases := []struct {
        name string
        tier string
        want bool
    }{
        {"premium user sees new flow", "premium", true},
        {"free user sees legacy", "free", false},
    }

    for _, tc := range cases {
        t.Run(tc.name, func(t *testing.T) {
            evalByTier := func(flag memprovider.InMemoryFlag, flatCtx openfeature.FlattenedContext) (any, openfeature.ProviderResolutionDetail) {
                if flatCtx["tier"] == "premium" {
                    return flag.Variants["on"], openfeature.ProviderResolutionDetail{Reason: openfeature.TargetingMatchReason, Variant: "on"}
                }
                return flag.Variants[flag.DefaultVariant], openfeature.ProviderResolutionDetail{Reason: openfeature.DefaultReason, Variant: flag.DefaultVariant}
            }

            provider := memprovider.NewInMemoryProvider(map[string]memprovider.InMemoryFlag{
                "new-checkout-flow": {
                    State:            memprovider.Enabled,
                    DefaultVariant:   "off",
                    Variants:         map[string]any{"on": true, "off": false},
                    ContextEvaluator: &evalByTier,
                },
            })

            name := "test-" + t.Name()
            if err := openfeature.SetNamedProviderAndWait(name, provider); err != nil {
                t.Fatal(err)
            }
            t.Cleanup(func() {
                _ = openfeature.SetNamedProviderAndWait(name, openfeature.NoopProvider{})
            })

            client := openfeature.NewClient(name)
            got, err := client.BooleanValue(context.Background(), "new-checkout-flow", false, openfeature.NewEvaluationContext("user-1", map[string]any{"tier": tc.tier}))
            if err != nil {
                t.Fatal(err)
            }
            if got != tc.want {
                t.Errorf("got %v, want %v", got, tc.want)
            }
        })
    }
}
{{< /code-block >}}

`ContextEvaluator` se define como `*func(...)` — un puntero a una función. Defina el evaluador en una variable local y pase su dirección con `&`, como se muestra arriba. Omita `ContextEvaluator` por completo para devolver siempre `DefaultVariant`.

[1]: https://openfeature.dev/
[2]: /es/agent/remote_config/
[3]: /es/account_management/api-app-keys/#api-keys
[4]: /es/feature_flags/guide/server_flag_evaluation_metrics/
[5]: /es/feature_flags/concepts/flag_graphs/
[6]: /es/feature_flags/concepts/configuration_sources/#agent-availability
[7]: /es/feature_flags/guide/record_exposures_in_your_own_data_store/

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[8]: /es/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup
[9]: /es/feature_flags/guide/server_evaluation_events/
[10]: /es/feature_flags/concepts/opt_out/
[11]: /es/feature_flags/concepts/opt_out/#configure-server-sdks
[12]: /es/feature_flags/concepts/configuration_sources/