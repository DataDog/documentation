---
description: Apprenez à migrer les indicateurs de fonctionnalité de LaunchDarkly vers
  Datadog Feature Flags.
further_reading:
- link: /feature_flags/
  tag: Documentation
  text: Présentation des Feature Flags
- link: /feature_flags/client/
  tag: Documentation
  text: Feature Flags côté client
- link: /feature_flags/server/
  tag: Documentation
  text: Feature Flags côté serveur
title: Migrer vos Feature Flags depuis LaunchDarkly
---
## Présentation {#overview}

Ce guide vous accompagne tout au long du processus de migration des indicateurs de fonctionnalité de LaunchDarkly vers [Datadog Feature Flags][1]. Suivez ces étapes générales :

1. [Installez le fournisseur Datadog Feature Flags.](#install-sdk)
2. [Créez un indicateur de fonctionnalité dans Datadog et vérifiez son fonctionnement.](#set-up-flag)
3. [Identifiez les indicateurs de fonctionnalité critiques dans LaunchDarkly.](#identify-critical-flags)
4. [Pour tous les indicateurs non critiques, supprimez le code existant.](#remove-non-critical-flags)
5. [Pour les indicateurs critiques, créez une valeur de repli dans un wrapper.](#create-fallback-values)
6. [Recréez les indicateurs de fonctionnalité critiques dans Datadog.](#recreate-critical-flags)
7. [Faites basculer les indicateurs existants vers la nouvelle application.](#switch-to-new-app)

## Processus de migration {#migration-process}

### 1. Installer le fournisseur Datadog Feature Flags {#install-sdk}

Datadog Feature Flags repose sur la norme [OpenFeature][2], qui fournit des API d'indicateurs de fonctionnalité indépendantes des fournisseurs. Vous devez installer à la fois le SDK OpenFeature et le fournisseur Datadog pour votre plateforme.

Suivez les instructions d'installation pour votre plateforme :

### SDK côté client {#client-side-sdks}

{{< card-grid card_width="200px" >}}
  {{< image-card href="/feature_flags/client/android/" src="integrations_logos/android_large.svg" alt="Android" >}}
  {{< image-card href="/feature_flags/client/android/" src="integrations_logos/android_tv_large.svg" alt="Android TV" >}}
  {{< image-card href="/feature_flags/client/angular/" src="integrations_logos/angular_large.svg" alt="Angular" >}}
  {{< image-card href="/feature_flags/client/flutter/" src="integrations_logos/flutter_large.svg" alt="Dart et Flutter" >}}
  {{< image-card href="/feature_flags/client/ios/" src="integrations_logos/ios_large.svg" alt="iOS" >}}
  {{< image-card href="/feature_flags/client/javascript/" src="integrations_logos/javascript_large.svg" alt="JavaScript" >}}
  {{< image-card href="/feature_flags/client/react/" src="integrations_logos/react_large.svg" alt="React" >}}
  {{< image-card href="/feature_flags/client/reactnative/" src="integrations_logos/react-native_large.svg" alt="React Native" >}}
  {{< image-card href="/feature_flags/client/ios/" src="integrations_logos/tv_os_large.svg" alt="tvOS" >}}
  {{< image-card href="/feature_flags/client/unity/" src="integrations_logos/rum-unity_large.svg" alt="Unity" >}}
{{< /card-grid >}}

### SDK côté serveur {#server-side-sdks}

{{< card-grid card_width="200px" >}}
  {{< image-card href="/feature_flags/server/dotnet/" src="integrations_logos/dotnet_text.png" alt=".NET" >}}
  {{< image-card href="/feature_flags/server/go/" src="integrations_logos/go-metro.png" alt="Go" >}}
  {{< image-card href="/feature_flags/server/java/" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/feature_flags/server/nodejs/" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/feature_flags/server/php/" src="integrations_logos/php.png" alt="PHP" >}}
  {{< image-card href="/feature_flags/server/python/" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/feature_flags/server/ruby/" src="integrations_logos/ruby.png" alt="Ruby" >}}
{{< /card-grid >}}

Après l'installation, assurez-vous d'avoir initialisé le fournisseur Datadog avec vos identifiants et configuré un contexte d'évaluation qui inclut les attributs utilisateur pour le ciblage.

### 2. Configurer et vérifier un nouvel indicateur {#set-up-flag}

1. Créez un indicateur dans Datadog en accédant à {{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Feature Flags{{< /ui >}}, puis en cliquant sur {{< ui >}}Create Flag{{< /ui >}}.
2. Implémentez l'indicateur dans le code de votre application (consultez les exemples de code sous ces étapes).
3. Testez l'indicateur dans votre environnement de développement local pour vous assurer qu'il fonctionne comme prévu.
4. Déployez l'application dans vos environnements de préproduction ou de test et vérifiez le fonctionnement de l'indicateur.
5. Une fois l'indicateur vérifié, déployez l'application dans votre environnement de production et testez-le à nouveau.

{{< tabs >}}
{{% tab "SDK côté client" %}}

{{% collapse-content title="Android & Android TV" level="h4" expanded=false id="set-up-flag-android" %}}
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

{{% collapse-content title="iOS & tvOS" level="h4" expanded=false id="set-up-flag-ios" %}}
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

{{% collapse-content title="JavaScript (navigateur)" level="h4" expanded=false id="set-up-flag-javascript" %}}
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

{{% tab "SDK côté serveur" %}}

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

### 3. Identifier les indicateurs critiques dans LaunchDarkly {#identify-critical-flags}

1. Dressez une liste de tous les indicateurs de fonctionnalité actuellement utilisés dans votre application.
2. Classez les indicateurs comme critiques ou non critiques en fonction de leur importance et de leur impact sur le fonctionnement de votre application.
3. Les indicateurs désactivés ou déployés à 100 % peuvent être classés comme non critiques.

### 4. Supprimer le code des indicateurs non critiques {#remove-non-critical-flags}

1. Pour les indicateurs non critiques identifiés à l'étape précédente, supprimez leur code de votre application et de LaunchDarkly. Ils ne sont plus pertinents.
2. Testez minutieusement votre application pour vous assurer que la suppression de ces indicateurs n'introduit aucune régression ni aucun comportement inattendu.

### 5. Créer des valeurs de repli pour les indicateurs critiques {#create-fallback-values}

Implémentez une fonction enveloppe qui permet d'utiliser les valeurs des indicateurs LaunchDarkly en cas de problème lors de la récupération de l'indicateur Datadog.

<div class="alert alert-info">Les SDK de LaunchDarkly et de Datadog Feature Flags utilisent des méthodes fortement typées pour évaluer les indicateurs (par exemple, <code>getBooleanValue</code>, <code>getStringValue</code>, <code>getIntegerValue</code>). Les exemples ci-dessous illustrent l'évaluation des indicateurs booléens. Vous devrez créer des fonctions enveloppes similaires pour chaque type d'indicateur utilisé dans votre application.</div>

{{< tabs >}}
{{% tab "SDK côté client" %}}

{{% collapse-content title="Android & Android TV" level="h4" expanded=false id="fallback-android" %}}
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

{{% collapse-content title="iOS & tvOS" level="h4" expanded=false id="fallback-ios" %}}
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

{{% collapse-content title="JavaScript (navigateur)" level="h4" expanded=false id="fallback-javascript" %}}
Remplacez `YOUR_DD_SITE` par votre site Datadog : {{< region-param key="dd_site" code="true" >}}.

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

{{% tab "SDK côté serveur" %}}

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

### 6. Recréer les indicateurs critiques dans Datadog {#recreate-critical-flags}

<div class="alert alert-info">Datadog peut vous aider à migrer vos indicateurs. Contactez le <a href="https://docs.datadoghq.com/help/">Support</a> pour obtenir de l'aide.</div>

Vous pouvez recréer les indicateurs critiques manuellement ou à l'aide de Datadog Flag Migration CLI.

#### Option 1 : utiliser Flag Migration CLI {#option-1-use-the-flag-migration-cli}

[Datadog Flag Migration CLI][13] automatise la migration des définitions d'indicateurs, des règles de ciblage et des variations de LaunchDarkly vers Datadog. Consultez [Migrer des indicateurs avec Flag Migration CLI][14] pour commencer.

#### Option 2 : recréer les indicateurs manuellement {#option-2-recreate-flags-manually}

1. Dans l'interface utilisateur Datadog, recréez les indicateurs critiques de LaunchDarkly en accédant à {{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Feature Flags{{< /ui >}}.
2. Assurez-vous que les configurations des indicateurs — telles que les pourcentages de déploiement, les règles de ciblage et les variations — sont reproduites avec précision dans le nouveau service.
3. Pour les règles de ciblage complexes, utilisez les attributs de contexte d'évaluation pour implémenter une logique équivalente.

### 7. Basculer les indicateurs existants vers la nouvelle application {#switch-to-new-app}

1. Une fois que vous avez vérifié que les indicateurs Datadog fonctionnent correctement, faites utiliser à votre application la fonction qui vérifie les indicateurs dans Datadog plutôt que ceux de LaunchDarkly.
2. Supprimez le mécanisme de repli et le code des indicateurs LaunchDarkly après avoir confirmé que les indicateurs Datadog fonctionnent comme prévu en production.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/feature_flags/
[2]: https://openfeature.dev/
[3]: /fr/feature_flags/client/javascript/
[4]: /fr/feature_flags/server/nodejs/
[5]: /fr/feature_flags/server/python/
[6]: /fr/feature_flags/server/java/
[7]: /fr/feature_flags/server/go/
[8]: /fr/feature_flags/server/dotnet/
[9]: /fr/feature_flags/server/ruby/
[10]: /fr/feature_flags/client/react/
[11]: /fr/feature_flags/client/android/
[12]: /fr/feature_flags/client/ios/
[13]: https://github.com/DataDog/dd-flag-migration
[14]: /fr/feature_flags/guide/migrate_flags_with_cli/