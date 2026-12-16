---
description: Configurez Error Tracking pour vos applications C et C++.
further_reading:
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: Documentation
  text: Débuter avec Error Tracking
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/explorer/
  tag: Documentation
  text: Visualiser les données d'Error Tracking dans l'Explorer
- link: https://www.datadoghq.com/blog/monitor-native-apps-datadog-rum/
  tag: Blog
  text: Surveiller les applications C et C++ avec Datadog RUM
title: Signalement des crashs et Error Tracking pour C / C++
---
## Présentation {#overview}

Activez le signalement des crashs pour vos applications C et C++ afin de faire apparaître, trier et déboguer les crashs dans [Error Tracking][1]. Sur Linux et macOS, le SDK C++ capture les signaux non gérés (tels que `SIGSEGV` et `SIGABRT`). Sur Windows, il capture les exceptions structurées non gérées. Dans les deux cas, le SDK stocke localement un rapport de crash avec la trace de pile du thread qui a planté pour un envoi au prochain lancement de l'application.

Les rapports de crash apparaissent dans [Error Tracking][1] et sont dédoublonnés et regroupés en problèmes pour vous aider à hiérarchiser et à résoudre les crashs les plus impactants.

## Configuration {#setup}

Si vous n'avez pas encore configuré le SDK RUM C++, suivez les [instructions de configuration dans l'application][2] ou consultez la [documentation de configuration de RUM C++][3].

Pour activer le signalement des crashs, consultez [Suivre les erreurs et les crashs][6].

### Modes de signalement des crashs {#crash-reporting-modes}

Le mode de signalement des crashs est défini au moment de la compilation à l'aide de la variable CMake `DD_CRASH_MODE`.

#### In-process (par défaut) {#in-process-default}

Le mode par défaut, `inprocess`, capture la trace de pile du thread qui a planté et la stocke localement pour un envoi au prochain lancement :

```cmake
set(DD_CRASH_MODE "inprocess" CACHE STRING "")
```

Pour obtenir des traces de pile précises sur Linux et macOS, compilez votre application avec `-fno-omit-frame-pointer`. Le gestionnaire in-process parcourt la pile d'appels à l'aide de pointeurs de frame, et sans cet indicateur, les traces de pile peuvent être incomplètes ou inexactes.

<!--CRASHPAD--
#### Crashpad {#crashpad}

Crashpad est un gestionnaire de crash hors processus qui offre une capture de crash plus robuste que le gestionnaire in-process. Comme il s'exécute en tant qu'exécutable distinct, il peut signaler des crashs que le gestionnaire in-process ne peut pas signaler, tels que les crashs causés par un dépassement de pile ou une corruption de tas.

Crashpad nécessite C++20 (le mode `inprocess` par défaut ne nécessite que C++17), et l'exécutable `crashpad_handler` doit être déployé avec votre application. Consultez [Configuration avancée de la compilation][5] pour les instructions de déploiement.

Pour activer Crashpad, définissez `DD_CRASH_MODE=crashpad` et configurez votre projet pour utiliser C++20 :

```cmake
set(DD_CRASH_MODE "crashpad" CACHE STRING "")
set(CMAKE_CXX_STANDARD 20)
```

Par défaut, le SDK recherche `crashpad_handler` dans le même répertoire que le binaire de votre application. Pour spécifier un emplacement différent, utilisez `SetHandlerExePath()` (C++) ou `dd_crash_reporting_config_set_handler_exe_path()` (C) :

{{< tabs >}}
{{% tab "C++" %}}

```cpp
datadog::CrashReportingConfig crash_config;
crash_config.SetHandlerExePath("/path/to/crashpad_handler");
auto crash_reporting = datadog::CrashReporting::Register(core, crash_config);
```

{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_crash_reporting_config_t* crash_config = dd_crash_reporting_config_create();
dd_crash_reporting_config_set_handler_exe_path(crash_config, "/path/to/crashpad_handler");
dd_crash_reporting_t* crash_reporting = dd_crash_reporting_init(core, crash_config);
dd_crash_reporting_config_destroy(crash_config);
```

{{% /tab %}}
{{< /tabs >}}
--CRASHPAD-->

#### Désactivé (noop) {#disabled-noop}

Pour désactiver complètement le signalement des crashs sans supprimer les appels d'API de votre code, définissez `DD_CRASH_MODE` sur `noop` :

```cmake
set(DD_CRASH_MODE "noop" CACHE STRING "")
```

### Symbolication {#symbolication}

Pour obtenir des noms de fonctions et des numéros de ligne compréhensibles dans vos rapports de crash, téléversez les symboles de débogage de votre application vers Datadog. Consultez [RUM Debug Symbols][4] pour les instructions de configuration.

## Testez votre implémentation {#test-your-implementation}

Pour vérifier que le signalement des crashs fonctionne :

1. Exécutez votre application avec le signalement des crashs activé.
2. Déclenchez un crash. Le moyen le plus simple est d'utiliser un appel système direct :

{{< tabs >}}
{{% tab "POSIX" %}}

```cpp
#include <signal.h>
raise(SIGSEGV);
```
{{% /tab %}}
{{% tab "Windows" %}}

```c
#include <windows.h>
RaiseException(EXCEPTION_ACCESS_VIOLATION, 0, 0, NULL);
```
{{% /tab %}}
{{< /tabs >}}

3. Relancez l'application. Le rapport de crash est envoyé lors du prochain lancement.
4. Après quelques secondes, accédez à [Error Tracking][1] dans Datadog pour confirmer que le rapport de crash apparaît.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[2]: https://app.datadoghq.com/rum/application/create
[3]: /fr/real_user_monitoring/setup/install/?platform=cpp
[4]: https://app.datadoghq.com/source-code/setup/rum
[5]: /fr/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration
[6]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=cpp