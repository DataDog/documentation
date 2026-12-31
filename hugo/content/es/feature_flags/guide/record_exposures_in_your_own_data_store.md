---
description: Utilice el ExposureHook de Datadog para registrar las exposiciones de
  los marcadores en sus propios registros, almacén de datos o canalización de análisis
  y, opcionalmente, deje de enviar exposiciones a Datadog.
further_reading:
- link: /feature_flags/concepts/experiments/
  tag: Documentación
  text: Feature Flags y experimentos
- link: /experiments/concepts/exposure_sql/
  tag: Documentación
  text: Modelos SQL de exposición
- link: /experiments/holdouts/#analyze-holdouts-with-your-own-exposure-data
  tag: Documentación
  text: Analice los grupos de control con sus propios datos de exposición
title: Registre las exposiciones de Feature Flag en su propio almacén de datos
---
## Descripción general {#overview}

Los SDK de Feature Flags de Datadog envían _exposiciones_ a Datadog: registros de qué sujeto recibió qué variante de un marcador y cuándo. También puede registrar estas exposiciones en su propio sistema, como sus registros, un almacén de datos o una canalización de análisis. Puede hacer esto en lugar de enviar exposiciones a Datadog, o además de hacerlo.

Cada SDK compatible incluye un `ExposureHook`, un [OpenFeature hook][1] que llama a su código después de cada evaluación de un marcador. El hook le indica si la evaluación es una exposición y si es nueva. Utiliza la misma decisión que el SDK emplea cuando envía exposiciones a Datadog, por lo que sus registros coinciden con lo que registra Datadog.

## SDK compatibles {#supported-sdks}

| SDK | Versión mínima |
| --- | --- |
| [.NET][12] | `Datadog.FeatureFlags.OpenFeature` 2.3.3, con el rastreador .NET de Datadog 3.59.0 |
| [Android][14] | `dd-sdk-android-flags` y `dd-sdk-android-flags-openfeature` 3.17.0 |
| [Browser][4] (JavaScript, React, Angular) | `@datadog/openfeature-browser` 2.3.0 |
| [Flutter][13] (Dart) | `datadog_flags` 1.2.0 o `datadog_flags_flutter` 1.2.0, con `openfeature_dart_client_sdk` 0.0.1 |
| [Go][3] | `dd-trace-go` 2.12.0 |
| [Java][2] | `dd-java-agent` y `dd-openfeature` 1.68.0 |
| [Node.js][9] | `dd-trace` 6.24.0 (6.x) o 5.135.0 (5.x) |
| [Python][11] | `ddtrace` 4.18.0 |
| [Ruby][10] | `datadog` 2.49.0, con `openfeature-sdk` 0.5.1 |

## Cómo identifica el SDK las exposiciones {#how-the-sdk-identifies-exposures}

Una evaluación es una exposición cuando tiene éxito y selecciona una asignación que registra exposiciones, como un experimento o un grupo de control. Una evaluación fallida no es una exposición, incluida una evaluación que un hook posterior marca como fallida.

El SDK desduplica las exposiciones para cada marcador y sujeto. Registra una exposición nuevamente solo cuando cambia la asignación, variante o división del sujeto. Una evaluación repetida con el mismo resultado es un _acierto de caché_.

## Registrar exposiciones con ExposureHook {#record-exposures-with-exposurehook}

Cree un `ExposureHook` con una devolución de llamada y regístrelo en OpenFeature. La devolución de llamada se ejecuta para cada evaluación completada, incluidas las evaluaciones que dan error, las evaluaciones que no son exposiciones y las repeticiones. Use `shouldSend()` para conservar solo las exposiciones nuevas.

La devolución de llamada se ejecuta en el hilo de evaluación, dentro de su solicitud. No escriba en su almacén de datos ni realice otras operaciones de E/S bloqueantes en la devolución de llamada. Copie los valores que necesite en una cola en segundo plano y escríbalos en su almacén de datos desde esa cola. Un error en la devolución de llamada no afecta la evaluación del marcador.

{{< tabs >}}
{{% tab ".NET" %}}

{{< code-block lang="csharp" >}}
using System.Collections.Concurrent;
using Datadog.FeatureFlags.OpenFeature;
using OpenFeature;

var exposures = new BlockingCollection<ExposureRecord>(10_000);

Api.Instance.AddHooks(new ExposureHook(evaluation =>
{
    if (!evaluation.ShouldSend)
    {
        return;
    }
    // ExposureRecord is your application's own type.
    // TryAdd drops the record when the queue is full, so the evaluation continues without waiting.
    exposures.TryAdd(new ExposureRecord(
        DateTimeOffset.UtcNow,
        evaluation.TargetingKey,
        evaluation.FlagKey,
        evaluation.AllocationKey,
        evaluation.Variant,
        evaluation.Features));
}));
// A background thread takes records from `exposures` and writes them to your data store.
{{< /code-block >}}

Evalúe los marcadores a través de un cliente de OpenFeature. Una llamada directa a un método `Resolve...ValueAsync` del proveedor no ejecuta hooks, por lo que el SDK no registra ninguna exposición. Para pasar los errores de la devolución de llamada a su registro, proporcione al hook un `ILogger` como segundo argumento.

Para recibir evaluaciones de los métodos sincrónicos experimentales del proveedor, agregue el hook con `Api.Instance.AddHooks`.

{{% /tab %}}
{{% tab "Android" %}}

{{< code-block lang="kotlin" >}}
import com.datadog.android.flags.openfeature.ExposureHook
import dev.openfeature.kotlin.sdk.OpenFeatureAPI
import java.util.concurrent.ArrayBlockingQueue

val exposures = ArrayBlockingQueue<ExposureRecord>(10_000)

OpenFeatureAPI.addHooks(
    listOf(
        ExposureHook { evaluation ->
            if (evaluation.shouldSend()) {
                // ExposureRecord is your application's own type.
                // offer() drops the record when the queue is full, so the evaluation continues without waiting.
                exposures.offer(
                    ExposureRecord(
                        timestamp = System.currentTimeMillis(),
                        subject = evaluation.targetingKey,
                        flag = evaluation.flagKey,
                        allocation = evaluation.allocationKey,
                        variant = evaluation.variant,
                        features = evaluation.features
                    )
                )
            }
        }
    )
)
// A background worker takes records from `exposures` and writes them to your data store.
{{< /code-block >}}

Evalúe los marcadores a través de un cliente de OpenFeature. Una llamada directa a un método `get...Evaluation` del proveedor no registra ninguna exposición.

El SDK mantiene su caché de exposición en la memoria. El caché se restablece cuando la aplicación se reinicia y cuando el consentimiento de seguimiento cambia de `NOT_GRANTED` a `PENDING` o `GRANTED`. Después de un restablecimiento, la siguiente evaluación de cada marcador para cada sujeto es una nueva exposición.

{{% /tab %}}
{{% tab "Navegador" %}}

{{< code-block lang="javascript" >}}
import { ExposureHook } from '@datadog/openfeature-browser'
import { OpenFeature } from '@openfeature/web-sdk'

const MAX_QUEUED_EXPOSURES = 10_000
const exposures = []

OpenFeature.addHooks(
  new ExposureHook((evaluation) => {
    if (!evaluation.shouldSend()) return
    // The queue is full. Drop the record instead of letting memory grow.
    if (exposures.length >= MAX_QUEUED_EXPOSURES) return
    exposures.push({
      timestamp: new Date().toISOString(),
      subject: evaluation.targetingKey,
      flag: evaluation.flagKey,
      allocation: evaluation.allocation,
      variant: evaluation.variant,
      features: evaluation.getFeatures(),
    })
  })
)
// Send the records in `exposures` to your own endpoint in batches, outside the callback.
{{< /code-block >}}

El SDK del navegador mantiene su caché de exposición entre cargas de página. Cuando una recarga de página le da a un sujeto el mismo resultado, la evaluación es un acierto de caché.

{{% /tab %}}
{{% tab "Flutter" %}}

{{< code-block lang="dart" >}}
import 'package:datadog_flags/datadog_flags.dart';
import 'package:openfeature_dart_client_sdk/openfeature_dart_client_sdk.dart';

const maxQueuedExposures = 10000;
final exposures = <Map<String, Object?>>[];

OpenFeatureAPI.instance.addHooks([
  ExposureHook((evaluation) {
    if (!evaluation.shouldSend) return;
    // The queue is full. Drop the record instead of letting memory grow.
    if (exposures.length >= maxQueuedExposures) return;
    exposures.add({
      'timestamp': DateTime.now().toUtc().toIso8601String(),
      'subject': evaluation.targetingKey,
      'flag': evaluation.flagKey,
      'allocation': evaluation.allocationKey,
      'variant': evaluation.variant,
      'features': evaluation.features,
    });
  }),
]);
// Send the records in `exposures` to your own endpoint in batches, outside the callback.
{{< /code-block >}}

Con `datadog_flags_flutter`, importe `package:datadog_flags_flutter/datadog_flags_flutter.dart`, que exporta `ExposureHook`.

El SDK mantiene su caché de exposición en la memoria. Después de que la aplicación se reinicia, la primera evaluación de cada asignación es una nueva exposición.

El SDK captura las excepciones del callback y las escribe en el registro de desarrollador de Dart bajo el nombre `datadog_flags`.

{{% /tab %}}
{{% tab "Go" %}}

{{< code-block lang="go" >}}
import ddopenfeature "github.com/DataDog/dd-trace-go/v2/openfeature"

exposures := make(chan ExposureRecord, 10000)

client.AddHooks(ddopenfeature.NewExposureHook(func(e ddopenfeature.ExposureEvaluation) {
    if !e.ShouldSend() {
        return
    }
    allocation, _ := e.AllocationKey()
    // ExposureRecord is your application's own type.
    record := ExposureRecord{
        Timestamp:  time.Now(),
        Subject:    e.Context.TargetingKey(),
        Flag:       e.Details.FlagKey,
        Allocation: allocation,
        Variant:    e.Details.Variant,
        Features:   e.Features(),
    }
    select {
    case exposures <- record:
    default:
        // The queue is full. Drop the record instead of blocking the evaluation.
    }
}))
// A background goroutine reads from `exposures` and writes the records to your data store.
{{< /code-block >}}

Cree el hook una vez y reutilícelo. El callback puede ejecutarse simultáneamente, así que asegúrese de que sea seguro llamarlo desde más de una goroutine.

No cambie `e.Details.Value`. Para los marcadores de objeto, el valor puede compartir datos con el proveedor. Cópielo antes de cambiarlo o procesarlo en segundo plano.

{{% /tab %}}
{{% tab "Java" %}}

{{< code-block lang="java" >}}
import com.datadog.openfeature.ExposureHook;
import dev.openfeature.sdk.OpenFeatureAPI;

BlockingQueue<ExposureRecord> exposures = new LinkedBlockingQueue<>(10_000);

OpenFeatureAPI.getInstance().addHooks(new ExposureHook(evaluation -> {
    if (!evaluation.shouldSend()) {
        return;
    }
    // ExposureRecord is your application's own type.
    exposures.offer(new ExposureRecord(
        Instant.now(),
        evaluation.getTargetingKey(),
        evaluation.getFlagKey(),
        evaluation.getAllocationKey(),
        evaluation.getVariant(),
        evaluation.getFeatures()));
}));
// A background thread takes records from `exposures` and writes them to your data store.
{{< /code-block >}}

<div class="alert alert-info">El ejemplo requiere la versión 1.69.0 o posterior. En la versión 1.68.x, importe <code>datadog.trace.api.openfeature.ExposureHook</code>, lea la clave del marcador, la variante y la clave de segmentación de <code>getDetails()</code> y <code>getContext()</code>, y lea la clave de asignación con <code>getDetails().getFlagMetadata().getString("allocationKey")</code>.</div>

Evalúe los marcadores a través de un cliente de OpenFeature. Si llama al proveedor de Datadog directamente, el SDK no registra ninguna exposición.

{{% /tab %}}
{{% tab "Node.js" %}}

{{< code-block lang="javascript" >}}
const tracer = require('dd-trace').init()
const { OpenFeature } = require('@openfeature/server-sdk')
const { ExposureHook } = require('dd-trace/openfeature/exposure-hook')

const MAX_QUEUED_EXPOSURES = 10_000
const exposures = []

OpenFeature.addHooks(
  new ExposureHook((evaluation) => {
    if (!evaluation.shouldSend()) return
    // The queue is full. Drop the record instead of letting memory grow.
    if (exposures.length >= MAX_QUEUED_EXPOSURES) return
    exposures.push({
      timestamp: new Date().toISOString(),
      subject: evaluation.targetingKey,
      flag: evaluation.flagKey,
      allocation: evaluation.allocation,
      variant: evaluation.variant,
      features: evaluation.getFeatures(),
    })
  })
)

await OpenFeature.setProviderAndWait(tracer.openfeature)
// A background task writes the records in `exposures` to your data store.
{{< /code-block >}}

{{% /tab %}}
{{% tab "Python" %}}

{{< code-block lang="python" >}}
import queue
import time

from openfeature import api

from ddtrace.openfeature import DataDogProvider
from ddtrace.openfeature import ExposureHook

exposures = queue.Queue(maxsize=10_000)

def record(evaluation):
    if not evaluation.should_send:
        return
    try:
        exposures.put_nowait({
            "timestamp": time.time(),
            "subject": evaluation.targeting_key,
            "flag": evaluation.flag_key,
            "allocation": evaluation.allocation_key,
            "variant": evaluation.variant,
            "features": dict(evaluation.features),
        })
    except queue.Full:
        # Drop the record instead of blocking the evaluation.
        pass

api.set_provider(DataDogProvider())
api.add_hooks([ExposureHook(record)])
# A background thread takes records from `exposures` and writes them to your data store.
{{< /code-block >}}

Evalúe los marcadores a través de un cliente de OpenFeature. Si llama al proveedor de Datadog directamente, no se ejecutan hooks y el SDK no registra ninguna exposición.

{{% /tab %}}
{{% tab "Ruby" %}}

{{< code-block lang="ruby" >}}
require 'datadog'
require 'open_feature/sdk'
require 'datadog/open_feature/provider'

exposure_hook = Datadog::OpenFeature::ExposureHook.new do |evaluation|
  next unless evaluation.should_send?

  # ExposureQueue is your application's own queue.
  ExposureQueue.push(
    timestamp: Time.now.utc,
    subject: evaluation.targeting_key,
    flag: evaluation.flag_key,
    allocation: evaluation.allocation_key,
    variant: evaluation.variant,
    features: evaluation.features,
  )
end

OpenFeature::SDK.configure do |config|
  config.set_provider(Datadog::OpenFeature::Provider.new)
  config.hooks << exposure_hook
end
# A background thread takes records from ExposureQueue and writes them to your data store.
{{< /code-block >}}

Registre el hook en la API de OpenFeature, en un cliente o en una evaluación individual. Evalúe los marcadores a través de un cliente de OpenFeature. Una llamada directa a un método `fetch_*_value` del proveedor no ejecuta hooks, por lo que el SDK no registra ninguna exposición.

{{% /tab %}}
{{< /tabs >}}

### Lo que recibe el callback {#what-the-callback-receives}

Cada evaluación que recibe el callback tiene estos miembros:

Es exposición
: `true` cuando la evaluación tuvo éxito y seleccionó una asignación que registra exposiciones. Se incluyen las repeticiones.

Es acierto de caché
: `true` cuando el sujeto ya recibió la misma asignación, variante y división para este marcador.

Debe enviar
: `true` para una exposición nueva o modificada: una exposición que no es un acierto de caché. Estas son las exposiciones que el SDK envía a Datadog.

Características de la división
: Las características asociadas con la división seleccionada, como los [campos del grupo de control](#holdout-fields). Vacías cuando la división no tiene ninguna.

Evaluación
: La clave del marcador, la variante, la clave de asignación y el contexto de evaluación, incluida la clave de segmentación.

Detalles de evaluación
: Los detalles de evaluación de OpenFeature, incluidos los metadatos del marcador. Disponible en los SDK que enumeran un miembro en la siguiente tabla.

La siguiente tabla enumera los nombres de los miembros para cada SDK:

| SDK | Es exposición | Es acierto de caché | Debe enviar | Características de la división | Evaluación | Detalles de evaluación |
| --- | --- | --- | --- | --- | --- | --- |
| .NET | `IsExposure` | `IsCacheHit` | `ShouldSend` | `Features` | `FlagKey`, `Variant`, `AllocationKey`, `TargetingKey` y `Context` | No disponible |
| Android | `isExposure` | `isCacheHit` | `shouldSend()` | `features` | `flagKey`, `variant`, `allocationKey`, `targetingKey` y `evaluationContext` | No disponible |
| Navegador | `isExposure()` | `isCacheHit()` | `shouldSend()` | `getFeatures()` | `flagKey`, `variant`, `allocation`, `targetingKey` y `context` | `details` |
| Flutter | `isExposure` | `isCacheHit` | `shouldSend` | `features` | `flagKey`, `variant`, `allocationKey`, `targetingKey` y `evaluationContext` | No disponible |
| Go | `IsExposure()` | `IsCacheHit()` | `ShouldSend()` | `Features()` | `Details.FlagKey`, `Details.Variant`, `AllocationKey()` y `Context` | `Details` |
| Java | `isExposure()` | `isCacheHit()` | `shouldSend()` | `getFeatures()` | `getFlagKey()`, `getVariant()`, `getAllocationKey()`, `getTargetingKey()` y `getContext()` | `getDetails()` |
| Node.js | `isExposure()` | `isCacheHit()` | `shouldSend()` | `getFeatures()` | `flagKey`, `variant`, `allocation`, `targetingKey` y `context` | `details` |
| Python | `is_exposure` | `is_cache_hit` | `should_send` | `features` | `flag_key`, `variant`, `allocation_key`, `targeting_key` y `evaluation_context` | `details` |
| Ruby | `exposure?` | `cache_hit?` | `should_send?` | `features` | `flag_key`, `variant`, `allocation_key`, `targeting_key` y `evaluation_context` | `evaluation_details` |

En Java, `getFlagKey()`, `getVariant()`, `getAllocationKey()` y `getTargetingKey()` requieren la versión 1.69.0 o posterior.

Si usa `isExposure()` en lugar de `shouldSend()`, deduplique los registros usted mismo.

## Características de split {#split-features}

Las características de split son valores que Datadog adjunta a un split de un flag. El hook los devuelve como un mapa de solo lectura. Los valores son cadenas, números o booleanos.

Los mismos valores también se encuentran en los metadatos del flag de la evaluación, bajo claves que comienzan con `__dd_feature.` seguidas de la clave de la característica, como `__dd_feature.holdout.key`. Un hook que usa solo la API de OpenFeature puede leerlos allí. Léalos en la etapa `finally` del hook y omita las evaluaciones que tengan un código de error.

<div class="alert alert-warning">Las <code>__dd_feature.&lt;key&gt;</code> entradas son los únicos metadatos de flag destinados a su código. Otras claves de metadatos de flag que comienzan con <code>__dd_</code> son internas del SDK y pueden cambiar sin previo aviso.</div>

### Campos de holdout {#holdout-fields}

Cuando un flag forma parte de un [holdout][5], el split seleccionado contiene estas características de split:

| Característica | Valor |
| --- | --- |
| `holdout.key` | La clave del holdout. |
| `holdout.assignment_group` | `status_quo` o `all_shipped`. |
| `holdout.should_include_in_holdout_analysis` | `true` cuando la exposición se contabiliza en el análisis principal del holdout. `false` antes de que un [covered experiment][5] lance una variante que no sea de control. |

## Campos a registrar {#fields-to-record}

Para analizar exposiciones en Datadog Experiments con un [Exposure SQL Model][6], registre al menos estos campos para cada exposición:

| Campo | Fuente |
| --- | --- |
| Marca de tiempo | La hora de la evaluación. |
| Sujeto | La clave de segmentación del contexto de evaluación. |
| Clave de flag | Los detalles de la evaluación. |
| Clave de asignación | Java: `getAllocationKey()`, o la clave de metadatos de flag `allocationKey` en 1.68.x. Go: `AllocationKey()`. Node.js y navegador: `allocation`. Ruby y Python: `allocation_key`. .NET: `AllocationKey`. Android y Flutter: `allocationKey`. |
| Variante | Los detalles de la evaluación. |
| `holdout.key`, `holdout.assignment_group`, `holdout.should_include_in_holdout_analysis` | Las características de split, para los flags de un holdout. |

Para asignar estas columnas a un holdout, consulte [Analizar holdouts con sus propios datos de exposición][7].

## Dejar de enviar datos a Datadog {#stop-sending-data-to-datadog}

Puede dejar de enviar exposiciones a Datadog y aun así registrarlas usted mismo. La caché de exposición y `ExposureHook` siguen funcionando, y `shouldSend()` ofrece los mismos resultados.

### SDK de servidor {#server-sdks}

Establezca esta variable de entorno en su aplicación antes de que se inicie:

{{< code-block lang="bash" >}}
DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false
{{< /code-block >}}

Esta configuración se aplica a los SDK de Java, Go, Node.js, Ruby, Python y .NET. En Ruby, también puede establecer `c.feature_flags.exposures_datadog_logging_enabled = false` en un bloque `Datadog.configure`.

Esta configuración detiene solo las exposiciones enviadas a Datadog. No detiene los eventos de evaluación de flags agregados. Para detener también esos eventos, establezca:

{{< code-block lang="bash" >}}
DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false
{{< /code-block >}}

Los proveedores de Java, Go y Ruby también aceptan una opción que evita que un solo proveedor registre exposiciones, por lo que `ExposureHook` no recibe ninguna de sus exposiciones. Consulte las páginas de los SDK de [Java][15], [Go][16] y [Ruby][17].

### SDK para Android {#android-sdk}

Establezca `trackExposures(false)` en el `FlagsConfiguration` que pasa a `Flags.enable()`:

{{< code-block lang="kotlin" >}}
val config = FlagsConfiguration.Builder()
    .trackExposures(false)
    .build()
Flags.enable(config)
{{< /code-block >}}

`FlagsClient.Builder` también tiene `trackExposures(false)`. Desactiva las exposiciones para ese cliente: sus evaluaciones no son exposiciones, por lo que `ExposureHook` informa `isExposure` como `false` para ellas.

### SDK para navegador {#browser-sdk}

Establezca `trackExposures` en `false` cuando cree el proveedor:

{{< code-block lang="javascript" >}}
const provider = new DatadogProvider({
  // ...
  trackExposures: false,
})
{{< /code-block >}}

`trackExposures` reemplaza la opción obsoleta `enableExposureLogging`. Cuando ambos están configurados, `trackExposures` tiene prioridad. Para detener también la telemetría de evaluación de flags agregada, establezca `enableFlagEvaluationTracking` en `false`.

### SDK para Flutter {#flutter-sdk}

Establezca `trackExposures` en `false` en la configuración que pasa a `DatadogProvider.fromConfiguration()`:

{{< code-block lang="dart" >}}
final provider = DatadogProvider.fromConfiguration(
  DatadogFlagsConfiguration(
    datadogConfig: datadogConfig,
    trackExposures: false,
  ),
);
{{< /code-block >}}

Para detener también la telemetría de evaluación de flags agregada, establezca `trackEvaluations` en `false`.

## Limitaciones {#limitations}

- **OpenFeature MultiProvider**:
  - Java: Use el SDK de OpenFeature 1.23.0 o posterior. Con un SDK anterior, un proveedor de Datadog dentro de un `MultiProvider` no envía exposiciones a Datadog, y `shouldSend()` es `true` para cada exposición.
  - Go y navegador: Con un `MultiProvider`, el SDK no registra exposiciones y no llama a la función de devolución de llamada `ExposureHook`. La evaluación de flags no se ve afectada. Registre el proveedor de Datadog directamente con OpenFeature. En el navegador, también puede envolverlo en `DatadogDevtools`, el wrapper del proveedor para la [Datadog Browser SDK developer extension][8].
- **Ruby**:
  - Bajo un proveedor compuesto, como `OpenFeature::MetaProvider`, el SDK no registra exposiciones. `ExposureHook` omite la devolución de llamada y registra una advertencia. Registre el proveedor de Datadog directamente con OpenFeature.
  - Con una versión de `openfeature-sdk` anterior a 0.5.1, se evalúan los flags y no se ejecuta ningún hook. El SDK no registra exposiciones y no llama a la devolución de llamada `ExposureHook`.
- **.NET**:
  - Dentro de un `MultiProvider` de OpenFeature, los hooks del proveedor se ejecutan antes que los hooks `after` de su cliente. Cuando uno de esos hooks hace que la evaluación falle, el SDK ya ha registrado la exposición y la ha puesto en cola para Datadog, y `ExposureHook` informa que la evaluación falló. Con una estrategia que puede devolver el resultado de otro proveedor, como `ComparisonStrategy`, el SDK puede registrar una exposición para un valor que su aplicación no recibe.
  - Si envuelve `DatadogProvider` en su propio proveedor, devuelva su `GetProviderHooks()` desde su proveedor envolvente y pase su `FlagMetadata` sin cambios. De lo contrario, el SDK no envía exposiciones y las decisiones de exposición `ExposureHook` no son confiables.
- **Android**: Bajo un proveedor compuesto, como `MultiProvider`, el SDK no registra exposiciones. Registre el proveedor de Datadog directamente con OpenFeature.
- **Flutter**: `ExposureHook` maneja las evaluaciones de `DatadogProvider`, o de un proveedor que lo envuelve y devuelve su `hooks` y `metadata`. Omite las evaluaciones de otros proveedores y registra una advertencia. Registre `DatadogProvider` directamente con OpenFeature.
- **Versión del agente de Java**: Las funcionalidades de Split requieren `dd-java-agent` 1.68.0 o posterior. Con un agente anterior, `getFeatures()` está vacío.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://openfeature.dev/docs/reference/concepts/hooks
[2]: /es/feature_flags/server/java/
[3]: /es/feature_flags/server/go/
[4]: /es/feature_flags/client/javascript/
[5]: /es/experiments/holdouts/
[6]: /es/experiments/concepts/exposure_sql/
[7]: /es/experiments/holdouts/#analyze-holdouts-with-your-own-exposure-data
[8]: /es/feature_flags/browser_developer_extension/
[9]: /es/feature_flags/server/nodejs/
[10]: /es/feature_flags/server/ruby/
[11]: /es/feature_flags/server/python/
[12]: /es/feature_flags/server/dotnet/
[13]: /es/feature_flags/client/flutter/
[14]: /es/feature_flags/client/android/
[15]: /es/feature_flags/server/java/#configure-evaluation-telemetry-and-exposures
[16]: /es/feature_flags/server/go/#configure-evaluation-telemetry-and-exposures
[17]: /es/feature_flags/server/ruby/#configure-evaluation-telemetry-and-exposures