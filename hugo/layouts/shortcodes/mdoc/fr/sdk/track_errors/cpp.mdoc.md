## Rapports d'erreurs automatisés {% #automated-error-reporting %}

Pour signaler des plantages (tels que `SIGSEGV`/`SIGABRT` sur Linux/macOS, ou des exceptions structurées sur Windows), enregistrez la fonctionnalité `CrashReporting` avant de démarrer le noyau :

{% tabs %}
{% tab label="C++" %}

```cpp
#include "datadog.hpp"

datadog::CoreConfig config("<client_token>", "<service_name>", "<environment>");
auto core = datadog::Core::Create(config, datadog::TrackingConsent::Granted);
auto crash_reporting = datadog::CrashReporting::Register(core);

datadog::RumConfig rum_config("<rum_application_id>");
auto rum = datadog::Rum::Register(core, rum_config);

core->Start();
```
{% /tab %}
{% tab label="C (FFI)" %}

```c
#include "datadog.h"

dd_core_config_t* config =
    dd_core_config_create("<client_token>", "<service_name>", "<environment>");
dd_core_t* core = dd_core_create(config, DD_TRACKING_CONSENT_GRANTED);
dd_core_config_destroy(config);
dd_crash_reporting_t* crash_reporting = dd_crash_reporting_init(core, NULL);

dd_rum_config_t* rum_config = dd_rum_config_create("<rum_application_id>");
dd_rum_t* rum = dd_rum_init(core, rum_config);
dd_rum_config_destroy(rum_config);

dd_core_start(core);
```
{% /tab %}
{% /tabs %}

### Modes de signalement des plantages {% #crash-reporting-modes %}

Le mode de signalement des plantages est défini lors de la compilation à l'aide de la variable CMake `DD_CRASH_MODE`.

#### Dans le processus (par défaut) {% #in-process-default %}

Le mode par défaut, `inprocess`, capture la trace de pile du thread qui a planté et la stocke localement pour la téléverser au prochain lancement :

```cmake
set(DD_CRASH_MODE "inprocess" CACHE STRING "")
```

Pour des traces de pile précises sur Linux et macOS, compilez votre application avec `-fno-omit-frame-pointer`. Le gestionnaire exécuté dans le processus parcourt la pile d'appels à l'aide de pointeurs de trame et, sans cet indicateur, les traces de pile peuvent être incomplètes ou inexactes.

#### Désactivé (noop) {% #disabled-noop %}

Pour désactiver complètement le signalement des plantages sans supprimer les appels à l'API de votre code, définissez `DD_CRASH_MODE` sur `noop` :

```cmake
set(DD_CRASH_MODE "noop" CACHE STRING "")
```

## Rapports d'erreurs manuels {% #manual-error-reporting %}

Signalez des erreurs personnalisées dans le contexte de la vue actuelle avec `AddError`. Le champ `source` indique l'origine de l'erreur : utilisez `Source` pour les bugs dans le code de l'application, `Network` pour les problèmes de connectivité et `Custom` comme catégorie générique. Les paramètres `type` et `stack_trace` sont facultatifs.

{% tabs %}
{% tab label="C++" %}

```cpp
rum->AddError(datadog::RumErrorSource::Source,
              "Failed to deserialize save data",
              "SerializationError");
```

{% /tab %}
{% tab label="C" %}

```c
dd_rum_add_error(rum, DD_RUM_ERROR_SOURCE_SOURCE,
                 "Failed to deserialize save data",
                 "SerializationError", NULL, NULL);
```

{% /tab %}
{% /tabs %}

Pour les attributs collectés, consultez [Données collectées][1].

## Téléverser les symboles de débogage pour obtenir des traces de pile désobfusquées {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

Les rapports de plantage contiennent des adresses mémoire brutes. Pour obtenir des noms de fonctions et des numéros de ligne lisibles, téléversez vers Datadog les symboles de débogage générés lors de la compilation de votre application :

1. Compilez votre application avec les symboles de débogage activés.
2. Suivez les instructions fournies dans l'application sur la page [{% ui %}RUM Debug Symbols{% /ui %}][2] pour téléverser les fichiers de symboles de chaque version compilée que vous distribuez.
3. Après le téléversement, Datadog fait automatiquement correspondre les rapports de plantage entrants aux symboles correspondants.

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=cpp#error
[2]: https://app.datadoghq.com/source-code/setup/rum
