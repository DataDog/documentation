<!--
This partial contains setup instructions for the C++ SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Cette page décrit comment instrumenter vos applications C++ avec le SDK C++ de Datadog.

Le SDK C++ prend en charge le [Real User Monitoring (RUM)][1], le [Error Tracking][6] et le [Product Analytics][7].

## Prérequis {% #prerequisites %}

Avant de commencer, vous avez besoin de :

- Un compte Datadog avec RUM ou Error Tracking activé
- Un compilateur compatible C++17
- Si vous utilisez CMake : un projet défini à l'aide de CMake 3.21 ou version ultérieure

## Configuration {% #setup %}

{% stepper level="h3" %}

{% step title="Ajouter les dépendances" %}

Ajoutez les en-têtes publics du SDK aux chemins d'inclusion de votre projet et ajoutez le SDK en tant que dépendance de l'éditeur de liens.

{% tabs %}
{% tab label="CMake (FetchContent)" %}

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

Remplacez `<version>` par un tag de version issu des [GitHub Releases][2] du SDK (par exemple, `0.3.0`), ou utilisez le SHA complet du commit pour la version choisie.

Pour ajouter le SDK en tant que dépendance pour votre application, passez sa cible CMake à `datadog_enable()` :

```cmake
datadog_enable(my-app)
```

Pour des informations plus détaillées sur la configuration CMake, consultez [Configuration de build avancée][3].

{% /tab %}
{% tab label="CMake (find_package)" %}

Si vous utilisez CMake pour compiler votre application, mais que vous souhaitez utiliser des binaires SDK précompilés, utilisez la commande `find_package()` de CMake.

1. Téléchargez l'archive de la version correspondant à votre plateforme depuis les [GitHub Releases][2] du SDK, puis extrayez-la dans un répertoire de votre projet (par exemple, `external/datadog-sdk/`).

2. Dans votre `CMakeLists.txt`, ajoutez ce répertoire à `CMAKE_PREFIX_PATH` et appelez `find_package` :

```cmake
list(APPEND CMAKE_PREFIX_PATH external/datadog-sdk)
find_package(Datadog REQUIRED)
```

Pour ajouter le SDK en tant que dépendance de votre application, transmettez sa cible CMake à `datadog_enable()` :

```cmake
datadog_enable(my-app)
```

Pour des informations plus détaillées sur la configuration CMake, consultez [Configuration de build avancée][3].

{% /tab %}
{% tab label="Autres systèmes de compilation" %}

Si vous n'utilisez pas CMake, téléchargez des binaires précompilés ou compilez le SDK à partir du code source avec CMake. Puis indiquez à votre compilateur et à votre éditeur de liens les en-têtes et bibliothèques appropriés. Par exemple, dans un `Makefile` :

```makefile
INCLUDES = -Iexternal/datadog-sdk/include
LDFLAGS  = -Lexternal/datadog-sdk/lib
LDLIBS   = -lddsdkcpp -lcurl -luuid
```

<!--CRASHPAD--
If your SDK build uses Crashpad, you'll also need to ensure that the `crashpad_handler` executable is deployed alongside your application.
--CRASHPAD-->

Pour plus d'informations sur la configuration de la compilation, consultez [Configuration de build avancée][3].

{% /tab %}
{% /tabs %}

{% /step %}

{% step title="Initialiser le SDK" %}

Dans le code de votre application, incluez les en-têtes SDK appropriés :

{% tabs %}
{% tab label="C++" %}

```cpp
#include "datadog.hpp"
```
{% /tab %}
{% tab label="C" %}

```c
#include "datadog.h"
```
{% /tab %}
{% /tabs %}

Ensuite, le plus tôt possible dans la séquence de démarrage de votre application, initialisez un `Core` en utilisant les détails de configuration qui identifient votre application RUM :

{% tabs %}
{% tab label="C++" %}

```cpp
// Configure the SDK with your client token and unified service tagging values
datadog::CoreConfig config("<client_token>", "<service>", "<env>");

// Provide the SDK with the path to a storage directory owned by your application
config.SetApplicationStoragePath("<app-storage-dir>");

// Create the core with your initial tracking consent value
auto core = datadog::Core::Create(config, datadog::TrackingConsent::Granted);
```
{% /tab %}
{% tab label="C" %}

```c
/* Configure the SDK with your client token and unified service tagging values */
dd_core_config_t* config = dd_core_config_create("<client_token>", "<service>", "<env>");

/* Provide the SDK with the path to a storage directory owned by your application */
dd_core_config_set_application_storage_path(config, "<app-storage-dir>");

/* Create the core with your initial tracking consent value */
dd_core_t* core = dd_core_create(config, DD_TRACKING_CONSENT_GRANTED);

/* The core keeps its own copy of the config, so destroy the config after creating the core */
dd_core_config_destroy(config);
```

**Remarque** : L'API C nécessite un nettoyage explicite :

```c
/* Free all resources held by the core when finished */
dd_core_destroy(core);
```
{% /tab %}
{% /tabs %}

<!-- Begin duplicated sections for site values -->

<!-- We can't use region-param in code snippets here because Cdocs outputs a UUID placeholder which Chroma fragments into multiple spans, preventing browser-side JS from performing string replacement. -->

<!-- us1 is the default; it doesn't need a "Configure Datadog site" section -->

{% site-region region="us3" %}
#### Configurer le site Datadog {% #configure-datadog-site %}
Utilisez `SetSite` pour configurer le SDK avec votre site Datadog.
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::us3);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_US3);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="us5" %}
#### Configurer le site Datadog {% #configure-datadog-site-1 %}
Utilisez `SetSite` pour configurer le SDK avec votre site Datadog.
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::us5);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_US5);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="eu" %}
#### Configurer le site Datadog {% #configure-datadog-site-2 %}
Utilisez `SetSite` pour configurer le SDK avec votre site Datadog.
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::eu1);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_EU1);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="ap1" %}
#### Configurer le site Datadog {% #configure-datadog-site-3 %}
Utilisez `SetSite` pour configurer le SDK avec votre site Datadog.
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::ap1);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_AP1);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="ap2" %}
#### Configurer le site Datadog {% #configure-datadog-site-4 %}
Utilisez `SetSite` pour configurer le SDK avec votre site Datadog.
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::ap2);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_AP2);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="gov" %}
#### Configurer le site Datadog {% #configure-datadog-site-5 %}
Utilisez `SetSite` pour configurer le SDK avec votre site Datadog.
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::us1_fed);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_US1_FED);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="gov2" %}
#### Configurer le site Datadog {% #configure-datadog-site-6 %}
Utilisez `SetSite` pour configurer le SDK avec votre site Datadog.
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::us2_fed);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_US2_FED);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

<!-- End duplicated sections for site values -->

#### Configurer un chemin de stockage d'application {% #configure-an-application-storage-path %}

Le SDK nécessite un chemin de stockage d'application, qui doit être un répertoire existant utilisé exclusivement par votre application. Le SDK crée un sous-répertoire `.datadog/` dans ce répertoire et y stocke tous les fichiers temporaires.

#### Autres options {% #other-options %}

Pour plus d'informations sur les autres options de configuration du SDK, consultez la [Configuration avancée][5].

Vous pouvez ajuster le taux d'échantillonnage des sessions avec `SetSessionSampleRate`, mais Datadog recommande d'utiliser des [filtres de rétention][8] pour contrôler le volume conservé. Pour plus de détails, consultez [Gérer les sessions][9].

{% /step %}

{% step title="Configurer le consentement au suivi (conformité au RGPD)" %}

Pour la conformité au RGPD, le SDK nécessite une valeur de consentement au suivi lors de l'initialisation. Votre application peut définir cette valeur sur l'une des options suivantes :

1. `Pending` : Le SDK commence à collecter des données et à les stocker localement, mais ne les envoie pas à Datadog.
2. `Granted` : Le SDK envoie toutes les données en attente et futures à Datadog.
3. `NotGranted` : Le SDK supprime toutes les données en attente et ne collecte plus aucune donnée.

La valeur du consentement au suivi peut être mise à jour à tout moment, tant que le Core existe toujours :

{% tabs %}
{% tab label="C++" %}

```cpp
core->SetTrackingConsent(datadog::TrackingConsent::Pending);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_set_tracking_consent(core, DD_TRACKING_CONSENT_PENDING);
```
{% /tab %}
{% /tabs %}

{% /step %}

{% step title="Activer RUM pour commencer à envoyer des données" %}

Une fois le noyau configuré, enregistrez la fonctionnalité RUM et démarrez le noyau. Consultez [Activer le module Datadog RUM][4] pour obtenir des instructions.

{% /step %}

{% /stepper %}

[1]: /fr/real_user_monitoring/
[2]: https://github.com/DataDog/dd-sdk-cpp/releases
[3]: /fr/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration
[4]: /fr/real_user_monitoring/setup/enable_rum/?platform=cpp
[5]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=cpp
[6]: /fr/error_tracking/
[7]: /fr/product_analytics/
[8]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[9]: /fr/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=cpp
