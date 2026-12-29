---
description: Collectez les logs de vos applications C et C++ à l'aide du SDK C++ de
  Datadog.
further_reading:
- link: https://github.com/DataDog/dd-sdk-cpp
  tag: Code source
  text: Code source de dd-sdk-cpp
- link: logs/explorer
  tag: Documentation
  text: Apprendre à explorer vos logs
site_support_id: cpp_log_collection
title: Log Collection C / C++
---
## Présentation {#overview}

Envoyez des logs à Datadog depuis vos applications C et C++ avec la [bibliothèque `dd-sdk-cpp` de Datadog][1] et utilisez les fonctionnalités suivantes :

* Envoyez des logs à Datadog au format JSON nativement.
* Ajoutez des attributs personnalisés à chaque log envoyé.
* Enregistrez les adresses IP réelles des clients.
* Utilisation réseau optimisée avec des envois groupés automatiques.

## Configuration {#setup}

1. Ajoutez le SDK C++ en le déclarant comme dépendance dans votre système de compilation.

{{< tabs >}}
{{% tab "CMake (FetchContent)" %}}

L'utilisation du module `FetchContent` de CMake télécharge et compile le SDK à partir de la source, garantissant la compatibilité binaire et vous donnant un contrôle total sur la configuration de la compilation.

Dans le `CMakeLists.txt` de votre projet, utilisez le module `FetchContent` de CMake pour télécharger et compiler le SDK dans le cadre de votre projet :

```cmake
include(FetchContent)
FetchContent_Declare(
    Datadog
    GIT_REPOSITORY https://github.com/DataDog/dd-sdk-cpp.git
    GIT_TAG        <version>
)
FetchContent_MakeAvailable(Datadog)
```

Remplacez `<version>` par un tag de version provenant des [GitHub Releases][4] du SDK (par exemple, `0.3.0`), ou utilisez le SHA complet du commit pour la version choisie.

Pour ajouter le SDK en tant que dépendance pour votre application, passez sa cible CMake à `datadog_enable()` :

```cmake
datadog_enable(my-app)
```

Pour plus de détails sur la configuration de CMake, consultez [Configuration avancée de la compilation][5].

[4]: https://github.com/DataDog/dd-sdk-cpp/releases
[5]: /fr/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration

{{% /tab %}}
{{% tab "CMake (find_package)" %}}

Si vous utilisez CMake mais préférez des binaires du SDK précompilés, utilisez la commande `find_package()` de CMake.

- Téléchargez l'archive de version pour votre plateforme depuis les [GitHub Releases][4] du SDK, puis extrayez-la dans un répertoire de votre projet (par exemple, `external/datadog-sdk/`).
- Dans votre `CMakeLists.txt`, ajoutez ce répertoire à `CMAKE_PREFIX_PATH` et appelez `find_package` :

```cmake
list(APPEND CMAKE_PREFIX_PATH external/datadog-sdk)
find_package(Datadog REQUIRED)
```

Pour ajouter le SDK en tant que dépendance pour votre application, transmettez sa cible CMake à `datadog_enable()` :

```cmake
datadog_enable(my-app)
```

Pour plus de détails sur la configuration de CMake, consultez [Configuration avancée de la compilation][5].

[4]: https://github.com/DataDog/dd-sdk-cpp/releases
[5]: /fr/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration

{{% /tab %}}
{{% tab "Autres systèmes de compilation" %}}

Si vous n'utilisez pas CMake, téléchargez des binaires précompilés ou compilez le SDK à partir de la source. Indiquez ensuite à votre compilateur et à votre éditeur de liens les en-têtes et les bibliothèques appropriés. Par exemple, dans un `Makefile` :

```makefile
INCLUDES = -Iexternal/datadog-sdk/include
LDFLAGS  = -Lexternal/datadog-sdk/lib
LDLIBS   = -lddsdkcpp -lcurl -luuid
```

Pour plus de détails sur la configuration de la compilation, consultez [Configuration avancée de la compilation][5].

[5]: /fr/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration

{{% /tab %}}
{{< /tabs >}}

2. Initialisez le SDK Datadog avec le contexte de votre application et votre [jeton client Datadog][2]. Pour des raisons de sécurité, vous devez utiliser un jeton client : vous ne pouvez pas utiliser de [clés d'API Datadog][3] pour configurer la bibliothèque `dd-sdk-cpp`, car elles seraient exposées côté client dans le binaire de votre application.

Pour plus d'informations sur la configuration d'un jeton client, consultez la [documentation sur le jeton client][2].

Dans le code de votre application, incluez les en-têtes appropriés du SDK :

{{< tabs >}}
{{% tab "C++" %}}

```cpp
#include "datadog.hpp"
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
#include "datadog.h"
```
{{% /tab %}}
{{< /tabs >}}

Créez un `Core` le plus tôt possible dans la séquence de démarrage de votre application :

{{< tabs >}}
{{% tab "C++" %}}

```cpp
datadog::CoreConfig config("<client_token>", "<service>", "<env>");
config.SetApplicationStoragePath("<app-storage-dir>");
auto core = datadog::Core::Create(config, datadog::TrackingConsent::Granted);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_t* config = dd_core_config_create("<client_token>", "<service>", "<env>");
dd_core_config_set_application_storage_path(config, "<app-storage-dir>");
dd_core_t* core = dd_core_create(config, DD_TRACKING_CONSENT_GRANTED);

/* The core keeps its own copy of the config, so destroy the config after creating the core */
dd_core_config_destroy(config);
```

L'API C nécessite un nettoyage explicite :

```c
/* Free all resources held by the core when finished */
dd_core_destroy(core);
```
{{% /tab %}}
{{< /tabs >}}

{{< site-region region="us3" >}}
#### Configurer le site Datadog {#configure-datadog-site}

Utilisez `SetSite` pour configurer le SDK avec votre site Datadog.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::us3);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_US3);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="us5" >}}
#### Configurer le site Datadog {#configure-datadog-site-1}

Utilisez `SetSite` pour configurer le SDK avec votre site Datadog.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::us5);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_US5);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="eu" >}}
#### Configurer le site Datadog {#configure-datadog-site-2}

Utilisez `SetSite` pour configurer le SDK avec votre site Datadog.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::eu1);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_EU1);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="ap1" >}}
#### Configurer le site Datadog {#configure-datadog-site-3}

Utilisez `SetSite` pour configurer le SDK avec votre site Datadog.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::ap1);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_AP1);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="ap2" >}}
#### Configurer le site Datadog {#configure-datadog-site-4}

Utilisez `SetSite` pour configurer le SDK avec votre site Datadog.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::ap2);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_AP2);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="gov" >}}
#### Configurer le site Datadog {#configure-datadog-site-5}

Utilisez `SetSite` pour configurer le SDK avec votre site Datadog.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::us1_fed);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_US1_FED);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="gov2" >}}
#### Configurer le site Datadog {#configure-datadog-site-6}

Utilisez `SetSite` pour configurer le SDK avec votre site Datadog.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::us2_fed);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_US2_FED);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

Le `<app-storage-dir>` doit être un répertoire existant utilisé exclusivement par votre application. Le SDK crée un sous-répertoire `.datadog/` à l'intérieur pour stocker toutes les données transitoires.

Pour la conformité au RGPD, le SDK nécessite une valeur de consentement de suivi lors de l'initialisation. Voici les différentes valeurs possibles pour le consentement au suivi :

- `Pending` : Le SDK commence à collecter des données et à les stocker localement, mais ne les envoie pas à Datadog. Le SDK attend la nouvelle valeur de consentement de suivi pour décider quoi faire des données stockées.
- `Granted` : Le SDK envoie toutes les données en attente et futures à Datadog.
- `NotGranted` : Le SDK supprime toutes les données en attente et ne collecte plus aucune donnée.

Pour mettre à jour le consentement de suivi après l'initialisation du SDK :

{{< tabs >}}
{{% tab "C++" %}}

```cpp
core->SetTrackingConsent(datadog::TrackingConsent::Pending);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_set_tracking_consent(core, DD_TRACKING_CONSENT_PENDING);
```
{{% /tab %}}
{{< /tabs >}}

Pour plus d'informations sur les autres options de configuration du SDK, consultez [Configuration avancée][6].

3. Activez la fonctionnalité Logging et démarrez le SDK :

{{< tabs >}}
{{% tab "C++" %}}

```cpp
auto logging = datadog::Logging::Register(core);
core->Start();
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logging_t* logging = dd_logging_init(core);
dd_core_start(core);
```

L'API C nécessite un nettoyage explicite :

```c
/* Free all resources when finished */
dd_logging_destroy(logging);
dd_core_destroy(core);
```
{{% /tab %}}
{{< /tabs >}}

4. Créez et configurez un `Logger` :

{{< tabs >}}
{{% tab "C++" %}}

```cpp
auto logger = logging->CreateLogger(
    datadog::LoggerConfig()
        .SetName("<logger_name>")
        .SetRemoteLogThreshold(datadog::LogLevel::Info)
);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logger_config_t* logger_config = dd_logger_config_create();
dd_logger_config_set_name(logger_config, "<logger_name>");
dd_logger_config_set_remote_log_threshold(logger_config, DD_LOG_LEVEL_INFO);
dd_logger_t* logger = dd_logger_create(logging, logger_config);

/* The logger keeps its own copy of the config, so destroy the config after creating the logger */
dd_logger_config_destroy(logger_config);
```

L'API C nécessite un nettoyage explicite :

```c
/* Free the logger when finished */
dd_logger_destroy(logger);
```
{{% /tab %}}
{{< /tabs >}}

5. Envoyez une entrée de log personnalisée à Datadog avec l'une des méthodes suivantes :

{{< tabs >}}
{{% tab "C++" %}}

```cpp
logger->Debug("A debug message.");
logger->Info("Some relevant information.");
logger->Notice("Have you noticed?");
logger->Warn("An important warning.");
logger->Error("An error occurred!");
logger->Critical("Something critical happened!");
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logger_debug(logger, "A debug message.", NULL, NULL);
dd_logger_info(logger, "Some relevant information.", NULL, NULL);
dd_logger_notice(logger, "Have you noticed?", NULL, NULL);
dd_logger_warn(logger, "An important warning.", NULL, NULL);
dd_logger_error(logger, "An error occurred!", NULL, NULL);
dd_logger_critical(logger, "Something critical happened!", NULL, NULL);
```
{{% /tab %}}
{{< /tabs >}}

6. (Facultatif) Associez un contexte d'erreur à une entrée de log à l'aide de `LogError`. Ceci est utile pour enregistrer une erreur ou une exception interceptée avec un message de diagnostic. `LogError` comporte trois champs facultatifs : `message`, `kind` et `stack`.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
datadog::LogError err;
err.message = "connection timed out";
err.kind    = "NetworkError";
err.stack   = "<stack trace>";
logger->Error("Failed to fetch config", err);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_log_error_t err = {0};
err.message = "connection timed out";
err.kind    = "NetworkError";
err.stack   = "<stack trace>";
dd_logger_error(logger, "Failed to fetch config", &err, NULL);
```

Tous les champs `dd_log_error_t` sont facultatifs. Définissez les champs inutilisés sur `NULL`.
{{% /tab %}}
{{< /tabs >}}

7. (Facultatif) Fournissez des attributs avec votre message de log pour ajouter du contexte au log émis. Les attributs doivent être transmis sous forme d'objet, et chaque propriété nommée est incluse dans l'événement de log résultant.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
datadog::Attribute attrs = datadog::Attribute::Object(1);
attrs.SetObjectProperty("context", datadog::Attribute::String("onboarding flow"));
logger->Info("Clicked OK", {}, attrs);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_attribute_t attrs = dd_attribute_object(1);
dd_attribute_t context = dd_attribute_string("onboarding flow");
dd_attribute_object_property_set(&attrs, "context", &context);
dd_attribute_free(&context);

dd_logger_info(logger, "Clicked OK", NULL, &attrs);
dd_attribute_free(&attrs);
```
{{% /tab %}}
{{< /tabs >}}

## Journalisation avancée {#advanced-logging}

### Initialisation du logger {#logger-initialization}

Les méthodes suivantes de `LoggerConfig` peuvent être utilisées lors de la création d'un logger :

| Méthode | Description |
|--------|-------------|
| `SetName()` | Valeur de l'attribut `logger.name` attaché à tous les logs de ce logger. |
| `SetService()` | Remplacer l'[attribut standard][7] `service` de ce logger. Par défaut, il s'agit du service défini lors de l'initialisation du SDK. |
| `SetRemoteLogThreshold()` | Niveau de log minimal envoyé à Datadog. Les logs inférieurs à ce niveau sont ignorés. |
| `SetRemoteSampleRate()` | Pourcentage d'événements de log à envoyer (0,0–100,0 ; par défaut : 100,0). |
| `SetEnrichWithRumContext()` | Joindre la vue RUM active et le contexte de session à chaque événement de log (par défaut : `true`). |

### Configuration globale {#global-configuration}

Utilisez les méthodes suivantes pour ajouter ou supprimer des tags et des attributs joints à tous les logs envoyés par un logger donné.

#### Tags globaux {#global-tags}

##### Ajouter des tags {#add-tags}

Utilisez `AddTag` pour ajouter un tag à tous les logs envoyés par un logger spécifique :

{{< tabs >}}
{{% tab "C++" %}}

```cpp
// This adds a tag "build_type:release"
logger->AddTag("build_type", "release");
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logger_add_tag_kv(logger, "build_type", "release");
```
{{% /tab %}}
{{< /tabs >}}

Le `<TAG_VALUE>` doit être un `String`. Pour plus d'informations, consultez [Débuter avec les tags][8].

##### Supprimer des tags {#remove-tags}

Utilisez `RemoveTagsWithKey` pour supprimer tous les tags avec une clé donnée des logs envoyés par un logger spécifique :

{{< tabs >}}
{{% tab "C++" %}}

```cpp
// This removes all tags with key "build_type"
logger->RemoveTagsWithKey("build_type");
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logger_remove_tags_with_key(logger, "build_type");
```
{{% /tab %}}
{{< /tabs >}}

#### Attributs globaux {#global-attributes}

##### Ajouter des attributs {#add-attributes}

Utilisez `AddAttribute` pour ajouter un attribut persistant à tous les logs envoyés par un logger spécifique :

{{< tabs >}}
{{% tab "C++" %}}

```cpp
// This adds an attribute "version_code" with an integer value for this logger instance.
logger->AddAttribute("version_code", datadog::Attribute::Int(42));
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_attribute_t ver = dd_attribute_int(42);
dd_logger_add_attribute(logger, "version_code", &ver);
dd_attribute_free(&ver);
```
{{% /tab %}}
{{< /tabs >}}

Les attributs peuvent également être ajoutés globalement à toutes les instances de logger en appelant `AddAttribute` sur l'objet de fonctionnalité `Logging` :

{{< tabs >}}
{{% tab "C++" %}}

```cpp
// This adds an attribute "version_name" with a string value in all logger instances.
logging->AddAttribute("version_name", datadog::Attribute::String("1.2.3"));
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_attribute_t ver = dd_attribute_string("1.2.3");
dd_logging_add_attribute(logging, "version_name", &ver);
dd_attribute_free(&ver);
```
{{% /tab %}}
{{< /tabs >}}

Le `<ATTRIBUTE_VALUE>` peut être de n'importe quel type `Attribute` : chaîne, entier, double, booléen, ou un objet ou tableau imbriqué.

##### Supprimer des attributs {#remove-attributes}

Utilisez `RemoveAttribute` pour arrêter d'attacher un attribut aux futurs logs d'un logger spécifique :

{{< tabs >}}
{{% tab "C++" %}}

```cpp
// This removes the attribute "version_code" from all further logs sent from this logger instance.
logger->RemoveAttribute("version_code");
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logger_remove_attribute(logger, "version_code");
```
{{% /tab %}}
{{< /tabs >}}

Pour supprimer un attribut global de toutes les instances de logger :

{{< tabs >}}
{{% tab "C++" %}}

```cpp
// This removes the attribute "version_name" from all further logs sent from all logger instances.
logging->RemoveAttribute("version_name");
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logging_remove_attribute(logging, "version_name");
```
{{% /tab %}}
{{< /tabs >}}

## Collecte par lots {#batch-collection}

Tous les logs sont stockés par lots sur l'appareil local et le SDK tente périodiquement d'envoyer ces lots de données via HTTP. Si le réseau n'est pas disponible ou si un envoi échoue, les lots sont conservés jusqu'à ce qu'ils puissent être envoyés avec succès.

Les données sur le disque sont automatiquement supprimées lorsqu'elles deviennent trop anciennes, afin de limiter l'espace disque utilisé par le SDK.

Avant que les données ne soient envoyées à Datadog, elles sont stockées en texte clair dans le répertoire de stockage de l'application que vous avez configuré.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-sdk-cpp
[2]: /fr/account_management/api-app-keys/#client-tokens
[3]: /fr/account_management/api-app-keys/#api-keys
[4]: https://github.com/DataDog/dd-sdk-cpp/releases
[5]: /fr/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration
[6]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=cpp
[7]: /fr/logs/log_configuration/attributes_naming_convention/
[8]: /fr/getting_started/tagging/