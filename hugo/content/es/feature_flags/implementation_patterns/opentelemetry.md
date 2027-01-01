---
description: Agregue Feature Flags de Datadog a una aplicación que utiliza OpenTelemetry
  para el rastreo.
further_reading:
- link: /feature_flags/server/
  tag: Documentación
  text: Feature Flags del lado del servidor
- link: /opentelemetry/instrument/code_based_instrumentation/
  tag: Documentación
  text: Soporte de la API de OpenTelemetry
- link: /remote_configuration/
  tag: Documentación
  text: Remote Configuration
title: Feature Flags con OpenTelemetry
---
## Descripción general {#overview}

Puede agregar [Feature Flags de Datadog][1] a una aplicación que utiliza [OpenTelemetry (OTel)][2] para el rastreo. Datadog admite dos opciones de integración. En ambos casos, los marcadores se evalúan correctamente y su código de instrumentación de la API de OpenTelemetry existente permanece igual.

Elija una opción de integración según su objetivo:

- **Agregar Feature Flags al rastreo de OpenTelemetry existente:** Utilice la [Opción B](#option-b-run-the-datadog-sdk-alongside-opentelemetry) para mantener el proveedor de rastreo y el exportador existentes.
- **Recopilar rastreos con Datadog:** Utilice la [Opción A](#option-a-register-the-datadog-sdk-as-the-tracerprovider) para reemplazar el proveedor de rastreo de OpenTelemetry con la integración de rastreo de Datadog.

Para adjuntar evaluaciones de marcadores a los rastreos de Datadog, configure la integración de rastreo de Datadog y habilite el [enriquecimiento de rastreos de APM][4] para un SDK compatible. La configuración de marcadores puede seguir utilizando la entrega sin agente con cualquiera de las opciones.

## Requisitos previos {#prerequisites}

Utilice las versiones del SDK y las credenciales que se encuentran en las [guías de inicio para servidores][1]. Si su organización utiliza un sitio distinto a `datadoghq.com`, configure `DD_SITE`.

Siga la guía de instalación de [Server-Side Feature Flags][1] de Datadog para su lenguaje.

## Opción A: Registre el SDK de Datadog como TracerProvider {#option-a-register-the-datadog-sdk-as-the-tracerprovider}

En esta opción, el SDK de Datadog reemplaza al SDK de OTel como `TracerProvider`. Su código de instrumentación de la API de OpenTelemetry existente —spans, atributos, eventos y propagación de contexto— permanece igual.

La Opción A requiere la integración de rastreo de Datadog del lenguaje además de su proveedor de Feature Flags. Configure la entrega de rastreos utilizando las instrucciones de configuración de esa integración.

<div class="alert alert-warning">Elimine cualquier inicialización existente del TracerProvider y exportador de OpenTelemetry para evitar rastreos duplicados.</div>

{{< tabs >}}
{{% tab ".NET" %}}

{{< code-block lang="bash" filename=".env" >}}
DD_TRACE_OTEL_ENABLED=true
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_METRICS_OTEL_ENABLED=true
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
{{< /code-block >}}

{{< code-block lang="csharp" filename="Program.cs" >}}
using OpenFeature;
using Datadog.FeatureFlags.OpenFeature;

// Register the Datadog OpenFeature provider
var ffProvider = new DatadogProvider();
await Api.Instance.SetProviderAsync(ffProvider);

var client = Api.Instance.GetClient("my-service");

// Your existing OpenTelemetry API calls continue to work unchanged
{{< /code-block >}}

Para obtener más detalles, consulte [Soporte de la API de OpenTelemetry para .NET](/opentelemetry/instrument/code_based_instrumentation/traces/?prog_lang=dot_net).

{{% /tab %}}
{{% tab "Go" %}}

{{< code-block lang="bash" filename=".env" >}}
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_METRICS_OTEL_ENABLED=true
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
{{< /code-block >}}

{{< code-block lang="go" filename="main.go" >}}
import (
    "log"

    ddotel "github.com/DataDog/dd-trace-go/v2/ddtrace/opentelemetry"
    "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
    ddopenfeature "github.com/DataDog/dd-trace-go/v2/openfeature"
    "github.com/open-feature/go-sdk/openfeature"
    "go.opentelemetry.io/otel"
)

func main() {
    tracer.Start()
    defer tracer.Stop()

    // Register the Datadog SDK as the OpenTelemetry TracerProvider
    otelProvider := ddotel.NewTracerProvider()
    defer otelProvider.Shutdown()
    otel.SetTracerProvider(otelProvider)

    // Register the Datadog OpenFeature provider
    flagProvider, err := ddopenfeature.NewDatadogProvider(ddopenfeature.ProviderConfig{})
    if err != nil {
        log.Fatalf("Failed to create provider: %v", err)
    }
    if ddProvider, ok := flagProvider.(*ddopenfeature.DatadogProvider); ok {
        defer ddProvider.Shutdown()
    }

    if err := openfeature.SetProviderAndWait(flagProvider); err != nil {
        log.Fatalf("Failed to set provider: %v", err)
    }

    client := openfeature.NewClient("my-service")

    // Your existing OpenTelemetry API calls continue to work unchanged
}
{{< /code-block >}}

Para más detalles, consulte [Soporte de la API de OpenTelemetry para Go](/opentelemetry/instrument/code_based_instrumentation/traces/?prog_lang=go).

{{% /tab %}}
{{% tab "Java" %}}

Para el rastreo en Java, configure [Java APM](/tracing/trace_collection/dd_libraries/java/) y cargue `dd-java-agent` 1.69.0 o posterior con `-javaagent`. Configure `DD_TRACE_OTEL_ENABLED=true` para usar el soporte de la API de OpenTelemetry del agente de Java. Habilite [el enriquecimiento de rastreos de APM](/feature_flags/guide/apm_trace_enrichment/) para adjuntar las evaluaciones de marcadores a esos rastreos:

{{< code-block lang="bash" filename=".env" >}}
DD_TRACE_OTEL_ENABLED=true
DD_EXPERIMENTAL_FLAGGING_PROVIDER_SPAN_ENRICHMENT_ENABLED=true
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
DD_VERSION=<YOUR_APP_VERSION>
{{< /code-block >}}

Inicie la aplicación con el agente de Java:

```bash
java -javaagent:/path/to/dd-java-agent.jar -jar your-application.jar
```

{{< code-block lang="java" filename="Main.java" >}}
import dev.openfeature.sdk.OpenFeatureAPI;
import dev.openfeature.sdk.Client;
import com.datadog.openfeature.Provider;

// Register the Datadog OpenFeature provider
OpenFeatureAPI api = OpenFeatureAPI.getInstance();
api.setProviderAndWait(new Provider());
Client client = api.getClient("my-app");

/* Your existing OpenTelemetry API calls continue to work unchanged */
{{< /code-block >}}

**Nota**: Para el rastreo, dependa solo de la API de OpenTelemetry, no del SDK de OpenTelemetry. Para más detalles, consulte [Soporte de la API de OpenTelemetry para Java](/opentelemetry/instrument/code_based_instrumentation/traces/?prog_lang=java). Para emitir métricas de evaluación de marcadores, también necesita las dependencias de métricas del SDK de OpenTelemetry y del exportador OTLP; consulte [Configurar métricas de evaluación de marcadores del lado del servidor](/feature_flags/guide/server_flag_evaluation_metrics/).

{{% /tab %}}
{{% tab "Node.js" %}}

{{< code-block lang="bash" filename=".env" >}}
DD_TRACE_OTEL_ENABLED=true
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_METRICS_OTEL_ENABLED=true
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
{{< /code-block >}}

{{< code-block lang="javascript" filename="app.js" >}}
import tracer from 'dd-trace';
import { OpenFeature } from '@openfeature/server-sdk';
import * as otel from '@opentelemetry/api';

tracer.init({
});

// Register the Datadog SDK as the OpenTelemetry TracerProvider
const provider = new tracer.TracerProvider();
provider.register();

// Register the Datadog OpenFeature provider
OpenFeature.setProvider(tracer.openfeature);

// Your existing @opentelemetry/api calls continue to work unchanged:
const otelTracer = otel.trace.getTracer('my-service');
otelTracer.startActiveSpan('my-operation', (span) => { ... });
{{< /code-block >}}

Para más detalles, consulte [Soporte de la API de OpenTelemetry para Node.js](/opentelemetry/instrument/code_based_instrumentation/traces/?prog_lang=node_js).

{{% /tab %}}
{{% tab "Python" %}}

{{< code-block lang="bash" filename=".env" >}}
DD_TRACE_OTEL_ENABLED=true
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_METRICS_OTEL_ENABLED=true
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
{{< /code-block >}}

{{< code-block lang="python" filename="app.py" >}}
from ddtrace import tracer
from openfeature import api
from ddtrace.openfeature import DataDogProvider

tracer.configure()

# Register the Datadog OpenFeature provider
provider = DataDogProvider()
api.set_provider(provider)
client = api.get_client()

# Your existing OpenTelemetry API calls continue to work unchanged
{{< /code-block >}}

Para más detalles, consulte [Soporte de la API de OpenTelemetry para Python](/opentelemetry/instrument/code_based_instrumentation/traces/?prog_lang=python).

{{% /tab %}}
{{% tab "Ruby" %}}

{{< code-block lang="bash" filename=".env" >}}
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_METRICS_OTEL_ENABLED=true
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
{{< /code-block >}}

{{< code-block lang="ruby" filename="app.rb" >}}
require 'datadog'
require 'opentelemetry/sdk'
require 'datadog/opentelemetry'
require 'open_feature/sdk'
require 'datadog/open_feature/provider'

# Register the Datadog OpenFeature provider
OpenFeature::SDK.set_provider_and_wait(Datadog::OpenFeature::Provider.new)

client = OpenFeature::SDK.build_client

# Your existing OpenTelemetry API calls continue to work unchanged
{{< /code-block >}}

Para más detalles, consulte [Soporte de la API de OpenTelemetry para Ruby](/opentelemetry/instrument/code_based_instrumentation/traces/?prog_lang=ruby).

{{% /tab %}}
{{% tab "PHP" %}}

**Nota**: El adaptador de OpenFeature requiere PHP 8 o posterior.

{{< code-block lang="bash" filename=".env" >}}
DD_TRACE_OTEL_ENABLED=true
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_METRICS_OTEL_ENABLED=true
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
{{< /code-block >}}

{{< code-block lang="php" filename="app.php" >}}
<?php

require_once __DIR__ . '/vendor/autoload.php';

use DDTrace\OpenFeature\DataDogProvider;
use OpenFeature\OpenFeatureAPI;

// Register the Datadog OpenFeature provider
$api = OpenFeatureAPI::getInstance();
$api->setProvider(new DataDogProvider());

$client = $api->getClient('my-service');

// Your existing OpenTelemetry API calls continue to work unchanged
{{< /code-block >}}

Para más detalles, consulte [Soporte de la API de OpenTelemetry para PHP](/opentelemetry/instrument/code_based_instrumentation/traces/?prog_lang=php).

{{% /tab %}}
{{< /tabs >}}

## Opción B: Ejecutar el SDK de Datadog junto con OpenTelemetry {#option-b-run-the-datadog-sdk-alongside-opentelemetry}

En esta opción, su SDK de OTel existente sigue siendo el `TracerProvider` para el rastreo. Agregue el SDK de Datadog para la entrega de marcadores sin agente. La inicialización, los exportadores y la instrumentación de su SDK de OTel permanecen sin cambios.

{{< tabs >}}
{{% tab ".NET" %}}

{{< code-block lang="bash" filename=".env" >}}
DD_APM_TRACING_ENABLED=false
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_METRICS_OTEL_ENABLED=true
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
{{< /code-block >}}

{{< code-block lang="csharp" filename="Program.cs" >}}
using OpenFeature;
using Datadog.FeatureFlags.OpenFeature;

// Register the Datadog OpenFeature provider
var provider = new DatadogProvider();
await Api.Instance.SetProviderAsync(provider);

var client = Api.Instance.GetClient("my-service");

// Your existing OpenTelemetry SDK initialization stays unchanged
{{< /code-block >}}

{{% /tab %}}
{{% tab "Go" %}}

{{< code-block lang="bash" filename=".env" >}}
DD_APM_TRACING_ENABLED=false
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_METRICS_OTEL_ENABLED=true
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
{{< /code-block >}}

{{< code-block lang="go" filename="main.go" >}}
import (
    "log"

    ddopenfeature "github.com/DataDog/dd-trace-go/v2/openfeature"
    "github.com/open-feature/go-sdk/openfeature"
)

func main() {
    // Register the Datadog OpenFeature provider
    flagProvider, err := ddopenfeature.NewDatadogProvider(ddopenfeature.ProviderConfig{})
    if err != nil {
        log.Fatalf("Failed to create provider: %v", err)
    }
    if ddProvider, ok := flagProvider.(*ddopenfeature.DatadogProvider); ok {
        defer ddProvider.Shutdown()
    }

    if err := openfeature.SetProviderAndWait(flagProvider); err != nil {
        log.Fatalf("Failed to set provider: %v", err)
    }

    client := openfeature.NewClient("my-service")

    // Your existing OpenTelemetry SDK initialization stays unchanged
}
{{< /code-block >}}

{{% /tab %}}
{{% tab "Java" %}}

{{< code-block lang="bash" filename=".env" >}}
DD_APM_TRACING_ENABLED=false
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
DD_VERSION=<YOUR_APP_VERSION>
{{< /code-block >}}

**Nota**: Para emitir métricas de evaluación de marcadores, agregue las dependencias de métricas del SDK de OpenTelemetry y del exportador OTLP; consulte [Configurar métricas de evaluación de marcadores del lado del servidor](/feature_flags/guide/server_flag_evaluation_metrics/).

{{< code-block lang="java" filename="Main.java" >}}
import dev.openfeature.sdk.OpenFeatureAPI;
import dev.openfeature.sdk.Client;
import com.datadog.openfeature.Provider;

// Register the Datadog OpenFeature provider
OpenFeatureAPI api = OpenFeatureAPI.getInstance();
api.setProviderAndWait(new Provider());
Client client = api.getClient("my-app");

/* Your existing OpenTelemetry SDK initialization stays unchanged */
{{< /code-block >}}

{{% /tab %}}
{{% tab "Node.js" %}}

{{< code-block lang="bash" filename=".env" >}}
DD_APM_TRACING_ENABLED=false
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_METRICS_OTEL_ENABLED=true
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
{{< /code-block >}}

{{< code-block lang="javascript" filename="app.js" >}}
import tracer from 'dd-trace';
import { OpenFeature } from '@openfeature/server-sdk';

tracer.init({
  plugins: false,
});

// Register the Datadog OpenFeature provider
OpenFeature.setProvider(tracer.openfeature);

// Your existing OpenTelemetry SDK initialization stays unchanged
{{< /code-block >}}

{{% /tab %}}
{{% tab "Python" %}}

{{< code-block lang="bash" filename=".env" >}}
DD_APM_TRACING_ENABLED=false
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_METRICS_OTEL_ENABLED=true
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
{{< /code-block >}}

{{< code-block lang="python" filename="app.py" >}}
from openfeature import api
from ddtrace.openfeature import DataDogProvider

# Register the Datadog OpenFeature provider
provider = DataDogProvider()
api.set_provider(provider)
client = api.get_client()

# Your existing OpenTelemetry SDK initialization stays unchanged
{{< /code-block >}}

{{% /tab %}}
{{% tab "Ruby" %}}

{{< code-block lang="bash" filename=".env" >}}
DD_APM_TRACING_ENABLED=false
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_METRICS_OTEL_ENABLED=true
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
{{< /code-block >}}

{{< code-block lang="ruby" filename="app.rb" >}}
require 'datadog'
require 'open_feature/sdk'
require 'datadog/open_feature/provider'

# Register the Datadog OpenFeature provider
OpenFeature::SDK.set_provider_and_wait(Datadog::OpenFeature::Provider.new)

client = OpenFeature::SDK.build_client

# Your existing OpenTelemetry SDK initialization stays unchanged
{{< /code-block >}}

{{% /tab %}}
{{% tab "PHP" %}}

**Nota**: El adaptador de OpenFeature requiere PHP 8 o posterior.

{{< code-block lang="bash" filename=".env" >}}
DD_APM_TRACING_ENABLED=false
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_METRICS_OTEL_ENABLED=true
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
{{< /code-block >}}

{{< code-block lang="php" filename="app.php" >}}
<?php

require_once __DIR__ . '/vendor/autoload.php';

use DDTrace\OpenFeature\DataDogProvider;
use OpenFeature\OpenFeatureAPI;

// Register the Datadog OpenFeature provider
$api = OpenFeatureAPI::getInstance();
$api->setProvider(new DataDogProvider());

$client = $api->getClient('my-service');

// Your existing OpenTelemetry SDK initialization stays unchanged
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

## Evaluar marcadores {#evaluate-feature-flags}

Después de inicializar el proveedor, evalúe los marcadores con el cliente de OpenFeature. La evaluación de marcadores utiliza una configuración almacenada en caché localmente, por lo que las evaluaciones no realizan solicitudes de red.

{{< tabs >}}
{{% tab ".NET" %}}

{{< code-block lang="csharp" >}}
using OpenFeature.Model;

var evalCtx = EvaluationContext.Builder()
    .SetTargetingKey("user-123")
    .Set("companyID", "acme-corp")
    .Build();

var isEnabled = await client.GetBooleanValueAsync("my-flag", false, evalCtx);
{{< /code-block >}}

{{% /tab %}}
{{% tab "Go" %}}

{{< code-block lang="go" >}}
evalCtx := openfeature.NewEvaluationContext(
    "user-123",
    map[string]interface{}{
        "companyID": "acme-corp",
    },
)

enabled, err := client.BooleanValue(context.Background(), "my-flag", false, evalCtx)
{{< /code-block >}}

{{% /tab %}}
{{% tab "Java" %}}

{{< code-block lang="java" >}}
import dev.openfeature.sdk.EvaluationContext;
import dev.openfeature.sdk.MutableContext;

EvaluationContext context = new MutableContext("user-123")
    .add("companyID", "acme-corp");

boolean isEnabled = client.getBooleanValue("my-flag", false, context);
{{< /code-block >}}

{{% /tab %}}
{{% tab "Node.js" %}}

{{< code-block lang="javascript" >}}
import { OpenFeature } from '@openfeature/server-sdk';

const client = OpenFeature.getClient();

const evaluationContext = {
  targetingKey: req.session?.userID ?? 'unknown',
  companyID: req.session?.companyID,
};

const isEnabled = await client.getBooleanValue(
  'my-flag',
  false,
  evaluationContext,
);
{{< /code-block >}}

{{% /tab %}}
{{% tab "Python" %}}

{{< code-block lang="python" >}}
from openfeature.evaluation_context import EvaluationContext

eval_ctx = EvaluationContext(
    targeting_key="user-123",
    attributes={"companyID": "acme-corp"},
)

is_enabled = client.get_boolean_value("my-flag", False, eval_ctx)
{{< /code-block >}}

{{% /tab %}}
{{% tab "Ruby" %}}

{{< code-block lang="ruby" >}}
context = OpenFeature::SDK::EvaluationContext.new(
  targeting_key: 'user-123',
  companyID: 'acme-corp',
)

is_enabled = client.fetch_boolean_value(
  flag_key: 'my-flag',
  default_value: false,
  evaluation_context: context,
)
{{< /code-block >}}

{{% /tab %}}
{{% tab "PHP" %}}

{{< code-block lang="php" >}}
use OpenFeature\implementation\flags\Attributes;
use OpenFeature\implementation\flags\EvaluationContext;

$context = new EvaluationContext(
    'user-123',
    new Attributes(['companyID' => 'acme-corp'])
);

$isEnabled = $client->getBooleanValue('my-flag', false, $context);
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

En ambas opciones de integración, los marcadores se evalúan de la misma manera. Las configuraciones de los marcadores utilizan la entrega sin agente de forma predeterminada. La entrega mediante Agent sigue siendo una fuente opcional.

Para obtener instrucciones de configuración completas, getters tipados, requisitos de contexto de evaluación y patrones de prueba, consulte la [documentación del SDK del lado del servidor][1] de su lenguaje.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/feature_flags/server/
[2]: https://opentelemetry.io/
[4]: /es/feature_flags/guide/apm_trace_enrichment/