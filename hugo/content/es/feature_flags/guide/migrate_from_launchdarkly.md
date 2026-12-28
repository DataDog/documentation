---
description: Aprenda a migrar marcadores de LaunchDarkly a Datadog Feature Flags.
further_reading:
- link: /feature_flags/
  tag: Documentación
  text: Descripción general de Feature Flags
- link: /feature_flags/client/
  tag: Documentación
  text: Feature Flags del lado del cliente
- link: /feature_flags/server/
  tag: Documentación
  text: Feature Flags del lado del servidor
title: Migre sus Feature Flags desde LaunchDarkly
---
## Descripción general {#overview}

Esta guía lo lleva a través del proceso de migración de marcadores de LaunchDarkly a [Datadog Feature Flags][1]. Siga estos pasos generales:

1. [Instale el proveedor de Datadog Feature Flags.](#install-sdk)
2. [Cree un marcador en Datadog y verifique su funcionalidad.](#set-up-flag)
3. [Identifique los marcadores críticos en LaunchDarkly.](#identify-critical-flags)
4. [Para todos los marcadores no críticos, elimine el código existente.](#remove-non-critical-flags)
5. [Para los marcadores críticos, cree un valor de respaldo en un envoltorio.](#create-fallback-values)
6. [Recree los marcadores críticos en Datadog.](#recreate-critical-flags)
7. [Cambie los marcadores existentes a la nueva aplicación.](#switch-to-new-app)

## Proceso de migración {#migration-process}

### 1. Instale el proveedor de Datadog Feature Flags {#install-sdk}

Datadog Feature Flags se basa en el estándar [OpenFeature][2], que proporciona API de marcadores independientes del proveedor. Necesita instalar tanto el SDK de OpenFeature como el proveedor de Datadog para su plataforma.

Siga las instrucciones de instalación para su plataforma:

### SDK del lado del cliente {#client-side-sdks}

{{< card-grid card_width="200px" >}}
  {{< image-card href="/feature_flags/client/android/" src="integrations_logos/android_large.svg" alt="Android" >}}
  {{< image-card href="/feature_flags/client/android/" src="integrations_logos/android_tv_large.svg" alt="Android TV" >}}
  {{< image-card href="/feature_flags/client/angular/" src="integrations_logos/angular_large.svg" alt="Angular" >}}
  {{< image-card href="/feature_flags/client/flutter/" src="integrations_logos/flutter_large.svg" alt="Dart y Flutter" >}}
  {{< image-card href="/feature_flags/client/ios/" src="integrations_logos/ios_large.svg" alt="iOS" >}}
  {{< image-card href="/feature_flags/client/javascript/" src="integrations_logos/javascript_large.svg" alt="JavaScript" >}}
  {{< image-card href="/feature_flags/client/react/" src="integrations_logos/react_large.svg" alt="React" >}}
  {{< image-card href="/feature_flags/client/reactnative/" src="integrations_logos/react-native_large.svg" alt="React Native" >}}
  {{< image-card href="/feature_flags/client/ios/" src="integrations_logos/tv_os_large.svg" alt="tvOS" >}}
  {{< image-card href="/feature_flags/client/unity/" src="integrations_logos/rum-unity_large.svg" alt="Unity" >}}
{{< /card-grid >}}

### SDKs del lado del servidor {#server-side-sdks}

{{< card-grid card_width="200px" >}}
  {{< image-card href="/feature_flags/server/dotnet/" src="integrations_logos/dotnet_text.png" alt=".NET" >}}
  {{< image-card href="/feature_flags/server/go/" src="integrations_logos/go-metro.png" alt="Go" >}}
  {{< image-card href="/feature_flags/server/java/" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/feature_flags/server/nodejs/" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/feature_flags/server/php/" src="integrations_logos/php.png" alt="PHP" >}}
  {{< image-card href="/feature_flags/server/python/" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/feature_flags/server/ruby/" src="integrations_logos/ruby.png" alt="Ruby" >}}
{{< /card-grid >}}

Después de la instalación, asegúrese de haber inicializado el proveedor de Datadog con sus credenciales y de haber configurado un contexto de evaluación que incluya atributos de usuario para la segmentación.

### 2. Configure y verifique un nuevo marcador {#set-up-flag}

1. Cree un marcador en Datadog navegando a {{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Feature Flags{{< /ui >}} y luego haciendo clic en {{< ui >}}Create Flag{{< /ui >}}.
2. Implemente el marcador en el código de su aplicación (vea los ejemplos de código debajo de estos pasos).
3. Pruebe el marcador en su entorno de desarrollo local para asegurarse de que funcione como se espera.
4. Despliegue la aplicación en sus entornos de ensayo o prueba y verifique la funcionalidad del marcador.
5. Una vez verificado el marcador, despliegue la aplicación en su entorno de producción y pruébelo nuevamente.

{{< tabs >}}
{{% tab "SDK del lado del cliente" %}}

{{% collapse-content title="Android y Android TV" level="h4" expanded=false id="set-up-flag-android" %}}
{{< code-block lang="kotlin" >}}
import com.datadog.android.flags.FlagsClient
import com.datadog.android.flags.EvaluationContext

val flagsClient = FlagsClient.Builder().build()

// Set evaluation context
flagsClient.setEvaluationContext(
    EvaluationContext(
        targetingKey = "user-123",
        attributes = mapOf(
            "country" to "US",
            "tier" to "premium"
        )
    )
)

// Evaluate flag
val showNewFeature = flagsClient.resolveBooleanValue(
    flagKey = "show-new-feature",
    defaultValue = false
)

if (showNewFeature) {
    // Feature is enabled
}
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="iOS y tvOS" level="h4" expanded=false id="set-up-flag-ios" %}}
{{< code-block lang="swift" >}}
import DatadogFlags

let flagsClient = FlagsClient.create()

// Set evaluation context
flagsClient.setEvaluationContext(
    FlagsEvaluationContext(
        targetingKey: "user-123",
        attributes: [
            "country": .string("US"),
            "tier": .string("premium")
        ]
    )
)

// Evaluate flag
let showNewFeature = flagsClient.getBooleanValue(
    key: "show-new-feature",
    defaultValue: false
)

if showNewFeature {
    // Feature is enabled
}
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="JavaScript (navegador)" level="h4" expanded=false id="set-up-flag-javascript" %}}
{{< code-block lang="javascript" >}}
const client = OpenFeature.getClient();

// Context is set on the provider, not passed to getBooleanValue
const showNewFeature = client.getBooleanValue(
    'show-new-feature',
    false  // default value
);

if (showNewFeature) {
    // Feature is enabled
}
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="React" level="h4" expanded=false id="set-up-flag-react" %}}
{{< code-block lang="jsx" >}}
import { useBooleanFlagValue } from '@openfeature/react-sdk';

function MyComponent() {
    const showNewFeature = useBooleanFlagValue('show-new-feature', false);

    if (showNewFeature) {
        return <NewFeature />;
    }

    return <OldFeature />;
}
{{< /code-block >}}
{{% /collapse-content %}}

{{% /tab %}}

{{% tab "SDK del lado del servidor" %}}

{{% collapse-content title=".NET" level="h4" expanded=false id="set-up-flag-dotnet" %}}
{{< code-block lang="csharp" >}}
using OpenFeature;
using OpenFeature.Model;

var client = Api.Instance.GetClient("my-service");

var evalCtx = EvaluationContext.Builder()
    .SetTargetingKey("user-123")
    .Set("country", "US")
    .Set("tier", "premium")
    .Build();

var showNewFeature = await client.GetBooleanValueAsync(
    "show-new-feature",
    false,
    evalCtx
);

if (showNewFeature)
{
    // Feature is enabled
}
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="Go" level="h4" expanded=false id="set-up-flag-go" %}}
{{< code-block lang="go" >}}
import (
    "context"
    "github.com/open-feature/go-sdk/openfeature"
)

client := openfeature.NewClient("my-service")

ctx := openfeature.NewEvaluationContext(
    "user-123",
    map[string]interface{}{
        "country": "US",
        "tier": "premium",
    },
)

showNewFeature, _ := client.BooleanValue(
    context.Background(),
    "show-new-feature",
    false,
    ctx,
)
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="Java" level="h4" expanded=false id="set-up-flag-java" %}}
{{< code-block lang="java" >}}
import dev.openfeature.sdk.Client;
import dev.openfeature.sdk.EvaluationContext;
import dev.openfeature.sdk.MutableContext;
import dev.openfeature.sdk.OpenFeatureAPI;

Client client = OpenFeatureAPI.getInstance().getClient();

EvaluationContext context = new MutableContext("user-123")
    .add("email", "user@example.com")
    .add("tier", "premium");

boolean showNewFeature = client.getBooleanValue(
    "show-new-feature",
    false,
    context
);
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="Node.js" level="h4" expanded=false id="set-up-flag-nodejs" %}}
{{< code-block lang="javascript" >}}
const client = OpenFeature.getClient();

const evaluationContext = {
    targetingKey: req.session?.userID,
    companyID: req.session?.companyID,
    country: user.country
};

const showNewFeature = client.getBooleanValue(
    'show-new-feature',
    false,
    evaluationContext
);
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="Python" level="h4" expanded=false id="set-up-flag-python" %}}
{{< code-block lang="python" >}}
from openfeature import api
from openfeature.evaluation_context import EvaluationContext

client = api.get_client()

eval_ctx = EvaluationContext(
    targeting_key="user-123",
    attributes={
        "country": "US",
        "tier": "premium"
    }
)

show_new_feature = client.get_boolean_value(
    "show-new-feature",
    False,
    eval_ctx
)
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="Ruby" level="h4" expanded=false id="set-up-flag-ruby" %}}
{{< code-block lang="ruby" >}}
require 'openfeature/sdk'

client = OpenFeature::SDK.build_client

context = OpenFeature::SDK::EvaluationContext.new(
    targeting_key: 'user-123',
    country: 'US',
    tier: 'premium'
)

show_new_feature = client.fetch_boolean_value(
    flag_key: 'show-new-feature',
    default_value: false,
    evaluation_context: context
)

if show_new_feature
    # Feature is enabled
end
{{< /code-block >}}
{{% /collapse-content %}}

{{% /tab %}}
{{< /tabs >}}

### 3. Identifique los marcadores críticos en LaunchDarkly {#identify-critical-flags}

1. Haga una lista de todos los marcadores que se utilizan actualmente en su aplicación.
2. Categorice los marcadores como críticos o no críticos según su importancia e impacto en la funcionalidad de su aplicación.
3. Los marcadores que están deshabilitados o que se han implementado al 100% pueden categorizarse como no críticos.

### 4. Elimine el código de los marcadores no críticos {#remove-non-critical-flags}

1. Para los marcadores no críticos identificados en el paso anterior, elimine el código de los marcadores de su aplicación y de LaunchDarkly. Ya no son relevantes.
2. Pruebe su aplicación exhaustivamente para asegurarse de que la eliminación de estos marcadores no introduzca regresiones ni comportamientos no deseados.

### 5. Cree valores de respaldo para los marcadores críticos {#create-fallback-values}

Implemente una función contenedora que proporcione un mecanismo de respaldo para usar los valores de los marcadores de LaunchDarkly si la aplicación experimenta problemas al obtener el marcador de Datadog.

<div class="alert alert-info">Los SDK de LaunchDarkly y Datadog Feature Flags utilizan métodos fuertemente tipados para la evaluación de marcadores (por ejemplo, <code>getBooleanValue</code>, <code>getStringValue</code>, <code>getIntegerValue</code>). Los ejemplos a continuación demuestran la evaluación de marcadores booleanos. Necesitará crear funciones contenedoras similares para cada tipo de marcador utilizado en su aplicación.</div>

{{< tabs >}}
{{% tab "SDK del lado del cliente" %}}

{{% collapse-content title="Android y Android TV" level="h4" expanded=false id="fallback-android" %}}
{{< code-block lang="kotlin" filename="FallbackWrapper.kt" >}}
import com.launchdarkly.sdk.LDContext
import com.launchdarkly.sdk.android.LDClient
import com.launchdarkly.sdk.android.LDConfig
import android.app.Application
import com.datadog.android.Datadog
import com.datadog.android.DatadogSite
import com.datadog.android.core.configuration.Configuration
import com.datadog.android.flags.Flags
import com.datadog.android.flags.FlagsClient
import com.datadog.android.flags.EvaluationContext
import com.datadog.android.privacy.TrackingConsent

class FallbackWrapper(
    private val application: Application,
    userId: String,
    evaluationContext: Map<String, String>
) {
    private val ldClient: LDClient
    private val ddClient: FlagsClient

    init {
        val ldConfig = LDConfig.Builder()
            .mobileKey("YOUR_LD_MOBILE_KEY")
            .build()

        val cb = LDContext.builder(userId)
        for ((key, value) in evaluationContext) {
            cb.set(key, value)
        }
        val ldContext = cb.build()
        ldClient = LDClient.init(application, ldConfig, ldContext, 5)

        val ddConfig = Configuration.Builder(
            clientToken = "YOUR_DD_CLIENT_TOKEN",
            env = "DD_ENV",
            variant = "APP_VARIANT_NAME"
        )
            .useSite(DatadogSite.US1)
            .build()

        Datadog.initialize(application, ddConfig, TrackingConsent.GRANTED)
        Flags.enable()

        ddClient = FlagsClient.Builder().build()
        ddClient.setEvaluationContext(
            EvaluationContext(
                targetingKey = userId,
                attributes = evaluationContext
            )
        )
    }

    fun getBooleanFlag(
        flagKey: String,
        defaultValue: Boolean
    ): Boolean {
        return try {
            ddClient.resolveBooleanValue(
                flagKey = flagKey,
                defaultValue = defaultValue
            )
        } catch (e: Exception) {
            println("Falling back to LaunchDarkly for flag: $flagKey")
            ldClient.boolVariation(flagKey, defaultValue)
        }
    }
}
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="iOS y tvOS" level="h4" expanded=false id="fallback-ios" %}}
{{< code-block lang="swift" filename="FallbackWrapper.swift" >}}
import Foundation
import LaunchDarkly
import DatadogFlags
import DatadogCore

class FallbackWrapper {
    private let ldClient: LDClient
    private let ddClient: FlagsClientProtocol

    init(userId: String, evaluationContext: [String: String] = [:]) {
        let ldConfig = LDConfig(mobileKey: "YOUR_LD_MOBILE_KEY", autoEnvAttributes: .enabled)
        var ldContextBuilder = LDContextBuilder(key: userId)
        for (key, value) in evaluationContext {
            ldContextBuilder.trySetValue(key, LDValue.string(value))
        }
        guard let ldContext = try? ldContextBuilder.build().get() else {
            fatalError("Invalid LaunchDarkly context")
        }
        LDClient.start(config: ldConfig, context: ldContext)

        self.ldClient = LDClient.get()!

        Datadog.initialize(
            with: Datadog.Configuration(
                clientToken: "<client token>",
                env: "<environment>",
                service: "<service name>"
            ),
            trackingConsent: .granted
        )

        Flags.enable()

        self.ddClient = FlagsClient.create()
        self.ddClient.setEvaluationContext(
            FlagsEvaluationContext(
                targetingKey: userId,
                attributes: evaluationContext.mapValues { .string($0) }
            )
        )
    }

    func getBooleanFlag(flagKey: String, defaultValue: Bool) -> Bool {
        let details = self.ddClient.getBooleanDetails(
            key: flagKey,
            defaultValue: defaultValue
        )

        if details.error == nil {
            return details.value
        }

        print("Falling back to LaunchDarkly for flag: \(flagKey)")
        return self.ldClient.boolVariation(forKey: flagKey, defaultValue: defaultValue)
    }
}
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="JavaScript (navegador)" level="h4" expanded=false id="fallback-javascript" %}}
Reemplace `YOUR_DD_SITE` con su sitio de Datadog: {{< region-param key="dd_site" code="true" >}}.

{{< code-block lang="javascript" filename="fallback-wrapper.js" >}}
import * as ld from 'launchdarkly-js-client-sdk';
import { OpenFeature } from '@openfeature/web-sdk';
import { DatadogProvider } from '@datadog/openfeature-browser';

class FallbackWrapper {
    ldClient;
    ddClient;
    async initialize(userId, evaluationContext = {}) {
        try {
            const ddProvider = new DatadogProvider({
                applicationId: 'YOUR_APP_ID',
                clientToken: 'YOUR_CLIENT_TOKEN',
                site: 'YOUR_DD_SITE',
                env: 'ENV_NAME',
            });

            await OpenFeature.setProviderAndWait(ddProvider, {
                targetingKey: userId,
                ...evaluationContext
            });

            this.ddClient = OpenFeature.getClient();
        } catch (e) {
            console.warn(`Unable to initialize Datadog feature flags client: ${e}. Flag evaluations will fall back to LaunchDarkly.`);
        }

        this.ldClient = ld.initialize('YOUR_LD_KEY', {
            key: userId,
            ...evaluationContext
        });
        await this.ldClient.waitForInitialization();
    }

    async getBooleanFeatureFlag(flagKey, defaultValue) {
        try {
            if (!this.ddClient) {
                throw new Error('Datadog feature flags client not initialized');
            }
            return this.ddClient.getBooleanValue(flagKey, defaultValue);
        } catch (e) {
            console.warn(`Falling back to LaunchDarkly for flag: ${flagKey}`);
            return this.ldClient.variation(flagKey, defaultValue);
        }
    }
}
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="React" level="h4" expanded=false id="fallback-react" %}}
{{< code-block lang="jsx" filename="FallbackWrapper.jsx" >}}
import * as React from 'react';
import { useLDClient } from 'launchdarkly-react-client-sdk';
import { useFlag } from '@openfeature/react-sdk';

export function useFeatureFlagWithFallback(flagKey, defaultValue) {
    const ldClient = useLDClient();

    const { value: ddFlagValue, errorMessage: ddError } = useFlag(flagKey, defaultValue);

    return React.useMemo(() => {
        if (ddError) {
            console.warn(`Falling back to LaunchDarkly for flag: ${flagKey}`);
            return ldClient.variation(flagKey, defaultValue);
        }

        return ddFlagValue;
    }, [ddFlagValue, ddError, ldClient]);
}
{{< /code-block >}}
{{% /collapse-content %}}

{{% /tab %}}

{{% tab "SDK del lado del servidor" %}}

{{% collapse-content title=".NET" level="h4" expanded=false id="fallback-dotnet" %}}
{{< code-block lang="csharp" filename="FallbackWrapper.cs" >}}
using OpenFeature;
using OpenFeature.Model;
using LaunchDarkly.Sdk;
using LaunchDarkly.Sdk.Server;

public class FallbackWrapper
{
    private readonly LdClient ldClient;
    private readonly IFeatureClient ddClient;

    public FallbackWrapper()
    {
        var config = Configuration.Builder("YOUR_LD_KEY").Build();
        ldClient = new LdClient(config);
        ddClient = Api.Instance.GetClient("my-service");
    }

    public async Task<bool> GetBooleanFlagAsync(
        string flagKey,
        string userId,
        Dictionary<string, string> evaluationContext,
        bool defaultValue)
    {
        try
        {
            var evalCtx = EvaluationContext.Builder()
                .SetTargetingKey(userId);

            foreach (var attr in evaluationContext)
            {
                evalCtx.Set(attr.Key, attr.Value);
            }

            return await ddClient.GetBooleanValueAsync(
                flagKey, defaultValue, evalCtx.Build());
        }
        catch (Exception e)
        {
            Console.WriteLine($"Falling back to LaunchDarkly for flag: {flagKey}");

            var cb = Context.Builder(userId);

            foreach (var attr in evaluationContext)
            {
                cb.Set(attr.Key, attr.Value);
            }

            return ldClient.BoolVariation(flagKey, cb.Build(), defaultValue);
        }
    }
}
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="Go" level="h4" expanded=false id="fallback-go" %}}
{{< code-block lang="go" filename="fallback_wrapper.go" >}}
package main

import (
    "context"
    "log"

    ld "github.com/launchdarkly/go-server-sdk/v6"
    "github.com/launchdarkly/go-sdk-common/v3/ldcontext"
    "github.com/open-feature/go-sdk/openfeature"
)

type FallbackWrapper struct {
    ldClient *ld.LDClient
    ddClient *openfeature.Client
}

func (fw *FallbackWrapper) GetBooleanFlag(
    ctx context.Context,
    flagKey string,
    userId string,
    evaluationContext map[string]string,
    defaultValue bool,
) bool {
    ofContext := openfeature.NewEvaluationContext(
        userId,
        evaluationContext,
    )

    ddValue, err := fw.ddClient.BooleanValue(ctx, flagKey, defaultValue, ofContext)
    if err != nil {
        log.Printf("Falling back to LaunchDarkly for flag: %s", flagKey)
        cb := ldcontext.NewBuilder(userId)

        for k, v := range evaluationContext {
            cb.SetString(k, v)
        }

        ldValue, _ := fw.ldClient.BoolVariation(flagKey, cb.Build(), defaultValue)
        return ldValue
    }

    return ddValue
}
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="Java" level="h4" expanded=false id="fallback-java" %}}
{{< code-block lang="java" filename="FallbackWrapper.java" >}}
import java.util.Map;
import com.launchdarkly.sdk.ContextBuilder;
import com.launchdarkly.sdk.LDContext;
import com.launchdarkly.sdk.server.LDClient;
import dev.openfeature.sdk.Client;
import dev.openfeature.sdk.EvaluationContext;
import dev.openfeature.sdk.MutableContext;
import dev.openfeature.sdk.OpenFeatureAPI;

public class FallbackWrapper {
    private final LDClient ldClient;
    private final Client ddClient;

    public FallbackWrapper(String ldKey) {
        this.ldClient = new LDClient(ldKey);
        this.ddClient = OpenFeatureAPI.getInstance().getClient();
    }

    public boolean getBooleanFlag(String flagKey, String userId, Map<String, String> evaluationContext, boolean defaultValue) {
        try {
            EvaluationContext context = new MutableContext(userId);
            for (Map.Entry<String, String> entry : evaluationContext.entrySet()) {
                context.add(entry.getKey(), entry.getValue());
            }

            return ddClient.getBooleanValue(flagKey, defaultValue, context);
        } catch (Exception e) {
            System.out.println("Falling back to LaunchDarkly for flag: " + flagKey);
            ContextBuilder cb = LDContext.builder(userId);

            for (Map.Entry<String, String> entry : evaluationContext.entrySet()) {
                cb.set(entry.getKey(), entry.getValue());
            }

            return ldClient.boolVariation(flagKey, cb.build(), defaultValue);
        }
    }
}
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="Node.js" level="h4" expanded=false id="fallback-nodejs" %}}
{{< code-block lang="javascript" filename="fallback-wrapper.js" >}}
import * as LaunchDarkly from '@launchdarkly/node-server-sdk';
import { OpenFeature } from '@openfeature/server-sdk';

const ldClient = LaunchDarkly.initialize('YOUR_LD_SDK_KEY');

export async function getBooleanFeatureFlag(flagKey, userId, attributes, defaultValue) {
    const ddClient = OpenFeature.getClient();
    try {
        const ddContext = {
            targetingKey: userId,
            ...attributes
        };
        return ddClient.getBooleanValue(flagKey, defaultValue, ddContext);
    } catch (e) {
        console.warn(`Falling back to LaunchDarkly for flag: ${flagKey}`);
        const ldContext = { key: userId, ...attributes };
        return ldClient.variation(flagKey, ldContext, defaultValue);
    }
}
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="Python" level="h4" expanded=false id="fallback-python" %}}
{{< code-block lang="python" filename="fallback_wrapper.py" >}}
import ldclient
from ldclient import Context
from openfeature import api
from openfeature.evaluation_context import EvaluationContext

def get_boolean_feature_flag(flag_key, user_id, evaluation_context, default_value):
    ld_client = ldclient.get()
    dd_client = api.get_client()

    try:
        dd_context = EvaluationContext(
            targeting_key=user_id,
            attributes=evaluation_context
        )

        return dd_client.get_boolean_value(flag_key, default_value, dd_context)
    except Exception as e:
        print(f"Falling back to LaunchDarkly for flag: {flag_key}")
        cb = Context.builder(user_id)

        for key, value in evaluation_context.items():
            cb.set(key, value)

        return ld_client.variation(flag_key, cb.build(), default_value)
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="Ruby" level="h4" expanded=false id="fallback-ruby" %}}
{{< code-block lang="ruby" filename="fallback_wrapper.rb" >}}
require 'ldclient-rb'
require 'openfeature/sdk'

class FallbackWrapper
    def initialize(ld_key)
        @ld_client = LaunchDarkly::LDClient.new(ld_key)
        @dd_client = OpenFeature::SDK.build_client
    end

    def get_boolean_flag(flag_key, user_id, evaluation_context, default_value)
        begin
            context_attrs = { targeting_key: user_id }
            context_attrs.merge!(evaluation_context)
            context = OpenFeature::SDK::EvaluationContext.new(context_attrs)

            @dd_client.fetch_boolean_value(
                flag_key: flag_key,
                default_value: default_value,
                evaluation_context: context
            )
        rescue => e
            puts "Falling back to LaunchDarkly for flag: #{flag_key}"
            ld_context_attrs = { key: user_id }
            ld_context_attrs.merge!(evaluation_context)
            ld_context = LaunchDarkly::LDContext.create(ld_context_attrs)
            @ld_client.variation(flag_key, ld_context, default_value)
        end
    end
end
{{< /code-block >}}
{{% /collapse-content %}}

{{% /tab %}}
{{< /tabs >}}

### 6. Recree los marcadores críticos en Datadog {#recreate-critical-flags}

<div class="alert alert-info">Datadog puede ayudar con la migración de marcadores. Contacte a <a href="https://docs.datadoghq.com/help/">Soporte</a> para obtener asistencia.</div>

Puede recrear los marcadores críticos de forma manual o con Datadog Flag Migration CLI.

#### Opción 1: Utilice Flag Migration CLI {#option-1-use-the-flag-migration-cli}

[Datadog Flag Migration CLI][13] automatiza la migración de definiciones de marcadores, reglas de segmentación y variaciones de LaunchDarkly a Datadog. Consulte [Migrar marcadores con Flag Migration CLI][14] para comenzar.

#### Opción 2: Recree los marcadores manualmente {#option-2-recreate-flags-manually}

1. En la interfaz de usuario de Datadog, recree los marcadores críticos de LaunchDarkly navegando a {{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Feature Flags{{< /ui >}}.
2. Asegúrese de que las configuraciones de los marcadores, como los porcentajes de despliegue, las reglas de segmentación y las variaciones, se repliquen con precisión en el nuevo servicio.
3. Para reglas de segmentación complejas, utilice los atributos de contexto de evaluación para implementar una lógica equivalente.

### 7. Cambie los marcadores existentes a la nueva aplicación {#switch-to-new-app}

1. Después de verificar que los marcadores de Datadog funcionan correctamente, cambie su aplicación para que utilice la función que verifica los marcadores en Datadog en lugar de los de LaunchDarkly.
2. Elimine el mecanismo de respaldo y el código de los marcadores de LaunchDarkly después de haber confirmado que los marcadores de Datadog funcionan como se espera en producción.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/feature_flags/
[2]: https://openfeature.dev/
[3]: /es/feature_flags/client/javascript/
[4]: /es/feature_flags/server/nodejs/
[5]: /es/feature_flags/server/python/
[6]: /es/feature_flags/server/java/
[7]: /es/feature_flags/server/go/
[8]: /es/feature_flags/server/dotnet/
[9]: /es/feature_flags/server/ruby/
[10]: /es/feature_flags/client/react/
[11]: /es/feature_flags/client/android/
[12]: /es/feature_flags/client/ios/
[13]: https://github.com/DataDog/dd-flag-migration
[14]: /es/feature_flags/guide/migrate_flags_with_cli/