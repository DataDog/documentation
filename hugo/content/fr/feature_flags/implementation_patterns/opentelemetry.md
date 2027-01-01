---
description: Ajoutez Datadog Feature Flags à une application qui utilise OpenTelemetry
  pour le traçage.
further_reading:
- link: /feature_flags/server/
  tag: Documentation
  text: Feature Flags côté serveur
- link: /opentelemetry/instrument/code_based_instrumentation/
  tag: Documentation
  text: Assistance pour l'API OpenTelemetry
- link: /remote_configuration/
  tag: Documentation
  text: Remote Configuration
title: Feature Flags avec OpenTelemetry
---
## Présentation {#overview}

Vous pouvez ajouter [Datadog Feature Flags][1] à une application qui utilise [OpenTelemetry (OTel)][2] pour le traçage. Datadog prend en charge deux options d'intégration. Dans les deux cas, les indicateurs de fonctionnalité s'évaluent correctement et votre code d'instrumentation API OpenTelemetry existant reste inchangé.

Choisissez une option d'intégration en fonction de votre objectif :

- **Ajouter des Feature Flags au traçage OpenTelemetry existant :** Utilisez [l'option B](#option-b-run-the-datadog-sdk-alongside-opentelemetry) pour conserver le fournisseur de traçage et l'exportateur existants.
- **Collecter des traces avec Datadog :** Utilisez [l'option A](#option-a-register-the-datadog-sdk-as-the-tracerprovider) pour remplacer le fournisseur de traçage OpenTelemetry par l'intégration de traçage Datadog.

Pour joindre les évaluations de Feature Flags aux traces Datadog, configurez l'intégration de traçage Datadog et activez [l'enrichissement des traces APM][4] pour un SDK pris en charge. La configuration des Feature Flags peut continuer à utiliser la diffusion sans agent avec l'une ou l'autre option.

## Prérequis {#prerequisites}

Utilisez les versions du SDK et les identifiants indiqués dans les [guides de démarrage côté serveur][1]. Si votre organisation utilise un site autre que `datadoghq.com`, définissez `DD_SITE`.

Suivez le guide d'installation des [Server-Side Feature Flags][1] de Datadog pour votre langage.

## Option A : Enregistrez le SDK Datadog en tant que TracerProvider {#option-a-register-the-datadog-sdk-as-the-tracerprovider}

Dans cette option, le SDK Datadog remplace le SDK OTel en tant que `TracerProvider`. Votre code d'instrumentation API OpenTelemetry existant — spans, attributs, événements et propagation de contexte — reste inchangé.

L'option A nécessite l'intégration de traçage Datadog du langage en plus de son fournisseur de Feature Flags. Configurez l'acheminement des traces en suivant les instructions de configuration de cette intégration.

<div class="alert alert-warning">Supprimez toute initialisation existante de TracerProvider et d'exportateur OpenTelemetry pour éviter les traces en double.</div>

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

Pour plus de détails, consultez [la prise en charge de l'API OpenTelemetry pour .NET](/opentelemetry/instrument/code_based_instrumentation/traces/?prog_lang=dot_net).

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

Pour plus de détails, consultez [la prise en charge de l'API OpenTelemetry pour Go](/opentelemetry/instrument/code_based_instrumentation/traces/?prog_lang=go).

{{% /tab %}}
{{% tab "Java" %}}

Pour le traçage Java, configurez [Java APM](/tracing/trace_collection/dd_libraries/java/) et chargez `dd-java-agent` 1.69.0 ou une version ultérieure avec `-javaagent`. Définissez `DD_TRACE_OTEL_ENABLED=true` pour utiliser la prise en charge de l'API OpenTelemetry de l'agent Java. Activez [l'enrichissement des traces APM](/feature_flags/guide/apm_trace_enrichment/) pour joindre les évaluations de Feature Flags à ces traces :

{{< code-block lang="bash" filename=".env" >}}
DD_TRACE_OTEL_ENABLED=true
DD_EXPERIMENTAL_FLAGGING_PROVIDER_SPAN_ENRICHMENT_ENABLED=true
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
DD_VERSION=<YOUR_APP_VERSION>
{{< /code-block >}}

Démarrez l'application avec l'agent Java :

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

**Remarque** : Pour le traçage, dépendez uniquement de l'API OpenTelemetry, et non du SDK OpenTelemetry. Pour plus de détails, consultez [la prise en charge de l'API OpenTelemetry pour Java](/opentelemetry/instrument/code_based_instrumentation/traces/?prog_lang=java). Pour émettre des métriques d'évaluation des indicateurs de fonctionnalité, vous avez également besoin des dépendances du SDK de métriques OpenTelemetry et de l'exportateur OTLP ; consultez [Configurer les métriques d'évaluation des indicateurs de fonctionnalité côté serveur](/feature_flags/guide/server_flag_evaluation_metrics/).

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

Pour plus de détails, consultez [la prise en charge de l'API OpenTelemetry pour Node.js](/opentelemetry/instrument/code_based_instrumentation/traces/?prog_lang=node_js).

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

Pour plus de détails, consultez [la prise en charge de l'API OpenTelemetry pour Python](/opentelemetry/instrument/code_based_instrumentation/traces/?prog_lang=python).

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

Pour plus de détails, consultez [la prise en charge de l'API OpenTelemetry pour Ruby](/opentelemetry/instrument/code_based_instrumentation/traces/?prog_lang=ruby).

{{% /tab %}}
{{% tab "PHP" %}}

**Remarque** : L'adaptateur OpenFeature nécessite PHP 8 ou une version ultérieure.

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

Pour plus de détails, consultez [la prise en charge de l'API OpenTelemetry pour PHP](/opentelemetry/instrument/code_based_instrumentation/traces/?prog_lang=php).

{{% /tab %}}
{{< /tabs >}}

## Option B : Exécutez le SDK Datadog parallèlement à OpenTelemetry {#option-b-run-the-datadog-sdk-alongside-opentelemetry}

Dans cette option, votre SDK OTel existant reste le `TracerProvider` pour le traçage. Ajoutez le SDK Datadog pour la diffusion des indicateurs de fonctionnalité sans agent. L'initialisation, les exportateurs et l'instrumentation de votre SDK OTel restent inchangés.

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

**Remarque** : Pour émettre des métriques d'évaluation des indicateurs de fonctionnalité, ajoutez les dépendances du SDK de métriques OpenTelemetry et de l'exportateur OTLP ; consultez [Configurer les métriques d'évaluation des indicateurs de fonctionnalité côté serveur](/feature_flags/guide/server_flag_evaluation_metrics/).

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

**Remarque** : L'adaptateur OpenFeature nécessite PHP 8 ou une version ultérieure.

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

## Évaluer les indicateurs de fonctionnalité {#evaluate-feature-flags}

Une fois le fournisseur initialisé, évaluez les Feature Flags avec le client OpenFeature. L'évaluation des Feature Flags utilise une configuration mise en cache localement, de sorte que les évaluations n'effectuent pas de requêtes réseau.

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

Dans les deux options d'intégration, les indicateurs de fonctionnalité s'évaluent de la même manière. Les configurations des Feature Flags utilisent la diffusion sans agent par défaut. La diffusion par agent reste une source optionnelle.

Pour obtenir des instructions de configuration complètes, des getters typés, les exigences de contexte d'évaluation et des modèles de test, consultez la [documentation du SDK côté serveur][1] de votre langage.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/feature_flags/server/
[2]: https://opentelemetry.io/
[4]: /fr/feature_flags/guide/apm_trace_enrichment/