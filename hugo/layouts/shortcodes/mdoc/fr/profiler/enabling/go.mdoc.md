<!--
Go profiler setup — self-contained.
-->

Le profileur est fourni avec les SDK Datadog. Si vous utilisez déjà [l'APM pour collecter des traces][1] pour votre application, vous pouvez ignorer l'installation de la bibliothèque et passer directement à l'activation du profileur.

## Prérequis {% #requirements %}

Pour obtenir un résumé des versions minimales et recommandées du runtime et du traceur pour tous les langages, consultez [Versions de langages et de traceurs prises en charge][2].

Le profileur Datadog nécessite l'une des deux dernières versions majeures de Go. Il s'agit des versions majeures de Go [prises en charge par le projet Go][4].

Pour [l'intégration des traces au profilage][5] et [le profilage des endpoints][6], utilisez la version `dd-trace-go` 1.51.0+.

Continuous Profiler n'est pas pris en charge sur les plateformes serverless, telles qu'AWS Lambda.

## Installation {% #installation %}

Pour commencer à profiler des applications :

1. Assurez-vous que Datadog Agent v6+ est installé et en cours d'exécution. Datadog recommande d'utiliser [Datadog Agent v7+][3].

2. Installez `dd-trace-go` :

    ```shell
    go get github.com/DataDog/dd-trace-go/v2/profiler
    ```

    {% alert %}
    If you are using v1 of the Go tracer,
    see the [migration guide][7]
    to upgrade to v2 and for all future updates and features.
    {% /alert %}

3. Importez le [profileur][8] et démarrez-le dans votre application :

    ```go
    import "github.com/DataDog/dd-trace-go/v2/profiler"
    ```

    ```go
    err := profiler.Start(
        profiler.WithService("<SERVICE_NAME>"),
        profiler.WithEnv("<ENVIRONMENT>"),
        profiler.WithVersion("<APPLICATION_VERSION>"),
        profiler.WithTags("<KEY1>:<VALUE1>", "<KEY2>:<VALUE2>"),
        profiler.WithProfileTypes(
          profiler.CPUProfile,
          profiler.HeapProfile,
          // The profiles below are disabled by default to keep overhead
          // low, but can be enabled as needed.

          // profiler.BlockProfile,
          // profiler.MutexProfile,
          // profiler.GoroutineProfile,
        ),
    )
    if err != nil {
        log.Fatal(err)
    }
    defer profiler.Stop()
    ```

    Optional: Enable the [timeline feature][9], see [prerequisites][10].

4. Facultatif : configurez [Source Code Integration][11] pour connecter vos données de profilage à vos dépôts Git.

5. Après quelques minutes, vos profils apparaissent sur la [page Datadog APM > Profiler][12]. Si ce n'est pas le cas, consultez le guide de [dépannage][13].

{% alert %}
Par défaut, seuls les profils CPU et Heap sont activés. Utilisez [profiler.WithProfileTypes][14] et les [types de profil][15]. Pour la documentation de l'ancienne version v1, consultez [profiler.WithProfileTypes][16] pour activer des [types de profil][17] supplémentaires.
{% /alert %}

Si vous instrumentez automatiquement votre application Go avec [Orchestrion][18], cela ajoute le code de Continuous Profiler à votre application. Pour activer le profileur au moment de l'exécution, définissez la variable d'environnement `DD_PROFILING_ENABLED=true`.

## Économiser jusqu'à 14 % de CPU en production avec PGO {% #save-up-to-14-cpu-in-production-with-pgo %}

À partir de [Go 1.21][19], le compilateur Go prend en charge l'optimisation guidée par profil (PGO). PGO permet des optimisations supplémentaires sur le code que les profils CPU des charges de travail en production identifient comme fréquemment exécuté. Ceci est compatible avec Datadog Go Continuous Profiler et peut être utilisé pour les builds de production.

Suivez [le guide de configuration PGO][20] pour le configurer.

## Configuration {% #configuration %}

Vous pouvez définir les paramètres du profileur dans le code avec ces fonctions :

| Fonction | Type          | Description                                                                                                  |
| ---------------- | ------------- | ------------------------------------------------------------------------------------------------------------ |
|  WithService     | Chaîne        | Le nom du [service][21] Datadog, par exemple, `my-web-app`.             |
|  WithEnv         | Chaîne        | Le nom de l'[environnement][21] Datadog, par exemple, `production`.         |
|  WithVersion     | Chaîne        | La version de votre application.                                                                             |
|  WithTags        | Liste de chaînes        | Une liste de tags à appliquer à un profil téléversé. Les tags doivent être au format `<KEY>:<VALUE>`. |

Vous pouvez aussi définir la configuration du profileur à l'aide de variables d'environnement :

| Variable d'environnement                             | Type          | Description                                                                                      |
| ------------------------------------------------ | ------------- | ------------------------------------------------------------------------------------------------ |
| `DD_ENV`                                         | Chaîne        | Le nom de l'[environnement][21], par exemple, `production`. |
| `DD_SERVICE`                                     | Chaîne        | Le nom du [service][21], par exemple, `web-backend`. |
| `DD_VERSION`                                     | Chaîne        | La [version][21] de votre service. |
| `DD_TAGS`                                        | Chaîne        | Tags à appliquer à un profil téléversé. Doit être une liste de `<key>:<value>` séparés par des virgules, comme : `layer:api,team:intake`.   |

### Affichage des appels de fonction C dans les profils CPU {% #showing-c-function-calls-in-cpu-profiles %}

Par défaut, le profileur CPU de Go affiche uniquement des informations détaillées pour le code Go. Si votre programme appelle du code C, le profil indique le temps passé à exécuter ce code, mais les piles d'appels n'affichent que les appels de fonctions Go.

Pour ajouter des informations détaillées sur les appels de fonction C aux profils CPU, vous pouvez choisir d'utiliser une bibliothèque telle que [ianlancetaylor/cgosymbolizer][22]. Pour utiliser cette bibliothèque :

1. Téléchargez le package :

    ```shell
    go get github.com/ianlancetaylor/cgosymbolizer@latest
    ```

2. Ajoutez l'importation suivante n'importe où dans votre programme :

    ```go
    import _ "github.com/ianlancetaylor/cgosymbolizer"
    ```

{% alert level="warning" %}
Cette bibliothèque est considérée comme expérimentale. Elle peut provoquer des interblocages (rares) dans les programmes qui utilisent des exceptions C++, ou qui utilisent des bibliothèques telles que `tcmalloc`, qui collectent également des piles d'appels.
{% /alert %}

[1]: /fr/tracing/trace_collection/
[2]: /fr/profiler/enabling/supported_versions/
[3]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[4]: https://go.dev/doc/devel/release
[5]: /fr/profiler/connect_traces_and_profiles/#identify-code-hotspots-in-slow-traces
[6]: /fr/profiler/connect_traces_and_profiles/#break-down-code-performance-by-api-endpoints
[7]: /fr/tracing/trace_collection/custom_instrumentation/go/migration
[8]: https://pkg.go.dev/github.com/DataDog/dd-trace-go/v2/profiler#pkg-constants
[9]: /fr/profiler/connect_traces_and_profiles/#span-execution-timeline-view
[10]: /fr/profiler/connect_traces_and_profiles/#prerequisites
[11]: /fr/integrations/guide/source-code-integration/?tab=go
[12]: https://app.datadoghq.com/profiling
[13]: /fr/profiler/profiler_troubleshooting/go/
[14]: https://pkg.go.dev/github.com/DataDog/dd-trace-go/v2/profiler#WithProfileTypes
[15]: https://pkg.go.dev/github.com/DataDog/dd-trace-go/v2/profiler#ProfileType
[16]: https://pkg.go.dev/gopkg.in/DataDog/dd-trace-go.v1/profiler#WithProfileTypes
[17]: https://pkg.go.dev/gopkg.in/DataDog/dd-trace-go.v1/profiler#ProfileType
[18]: /fr/tracing/trace_collection/automatic_instrumentation/dd_libraries/go
[19]: https://tip.golang.org/doc/go1.21
[20]: /fr/profiler/guide/save-cpu-in-production-with-go-pgo
[21]: /fr/getting_started/tagging/unified_service_tagging
[22]: https://pkg.go.dev/github.com/ianlancetaylor/cgosymbolizer#pkg-overview
