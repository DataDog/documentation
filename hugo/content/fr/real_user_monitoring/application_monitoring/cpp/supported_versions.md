---
description: Compilateurs, systèmes d'exploitation et architectures pris en charge
  pour le SDK C++ de Datadog.
further_reading:
- link: /real_user_monitoring/application_monitoring/cpp/advanced_configuration/
  tag: Documentation
  text: Configuration avancée de RUM C / C++
- link: https://github.com/DataDog/dd-sdk-cpp
  tag: Code source
  text: Code source de dd-sdk-cpp
- link: /real_user_monitoring
  tag: Documentation
  text: Découvrir comment explorer vos données RUM
title: Versions prises en charge pour la surveillance C / C++
---
## Présentation {#overview}

Le SDK C++ de Datadog prend en charge les applications C et C++ natives sur Linux, macOS et Windows. Les compilations du SDK sont testées avec différentes chaînes d'outils de compilation et architectures de processeur 64 bits.

Le SDK est construit avec CMake et s'intègre officiellement à CMake 3.21 ou version ultérieure. Les applications utilisant d'autres systèmes de compilation peuvent être liées directement aux binaires précompilés du SDK.

## Prise en charge des compilateurs {#compiler-support}

Les compilations du SDK C++ sont officiellement testées sur ces systèmes d'exploitation, compilateurs et architectures :

| Plateforme | Chaîne d'outils de compilation | Compilé sur |
|----------|------------------------------------|-----------------------------------------|
| Linux    | GCC 11, GCC 13, Clang 15, Clang 20 | Ubuntu 22.04 (x86_64)                   |
| macOS    | AppleClang 15 (Xcode 15.3)         | macOS 14 Sonoma (arm64)                 |
| Windows  | MSVC 2022 (v17.14, toolset v143)   | Windows Server 2022 (x86_64) |

Les autres compilateurs prenant en charge C++17 devraient fonctionner, mais ne sont pas officiellement validés en CI.

L'API C est compatible avec C99 et peut être utilisée par des applications sans prise en charge du langage C++.

## Dépendances {#dependencies}

Pour une liste complète des composants tiers, consultez [`LICENSE-3rdparty.csv`][2] dans le dépôt du SDK.

### libcurl {#libcurl}

Le SDK utilise libcurl pour le transport HTTP. Sous Linux et macOS, le SDK est lié par défaut à la bibliothèque libcurl fournie par le système. Vous pouvez remplacer ce comportement pour inclure une version statique de libcurl en définissant l'option CMake `DD_HTTP_USE_SYSTEM_LIBCURL=OFF`. Sous Windows, libcurl est toujours compilé à partir du code source dans le cadre de la compilation du SDK.

<!--CRASHPAD--
### Crashpad 

When built with `DD_CRASH_MODE=crashpad`, the SDK's Crash Reporting functionality uses Crashpad, and a crashpad handler executable must be included with your application. See [Crash Reporting][3] for more details.
--CRASHPAD-->

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/setup/install/?platform=cpp
[2]: https://github.com/DataDog/dd-sdk-cpp/blob/main/LICENSE-3rdparty.csv
[3]: /fr/real_user_monitoring/application_monitoring/cpp/error_tracking