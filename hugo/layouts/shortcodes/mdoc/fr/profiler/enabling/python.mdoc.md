<!--
Python profiler setup — self-contained.
-->

Le profileur est fourni avec les SDK Datadog. Si vous utilisez déjà [APM pour collecter des traces][1] pour votre application, vous pouvez ignorer l'installation de la bibliothèque et passer directement à l'activation du profileur.

## Prérequis {% #requirements %}

Pour obtenir un résumé des versions minimales et recommandées du runtime et du traceur pour tous les langages, lisez [Versions de langages et de traceurs prises en charge][2].

- Vérifiez que vos versions de Python et du SDK sont compatibles en consultant les [Prérequis de compatibilité Python][4].
- Certaines fonctionnalités dépendent de versions de Python plus récentes que la version minimale requise pour le SDK. Pour plus de détails, lisez [Types de profils][5].
- L'installation nécessite la version 18 ou supérieure de pip.
- La prise en charge de Continuous Profiler est en Preview pour certaines plateformes sans serveur, telles qu'[AWS Lambda][6].

## Installation {% #installation %}

Pour commencer à profiler des applications :

1. Assurez-vous que Datadog Agent v6+ est installé et en cours d'exécution. Datadog recommande d'utiliser [Datadog Agent v7+][3].

2. Installez `ddtrace`, qui fournit à la fois des fonctionnalités de traçage et de profilage :

   ```shell
   pip install ddtrace
   ```

   Si vous utilisez une plateforme pour laquelle la distribution binaire `ddtrace` n'est pas disponible, installez d'abord un environnement de développement. Par exemple, sur Alpine Linux :

   ```shell
   apk install gcc musl-dev linux-headers
   ```

3. Activez le profileur et spécifiez votre service, votre environnement et votre version :

   ```shell
   DD_PROFILING_ENABLED=true \
   DD_ENV=prod \
   DD_SERVICE=my-web-app \
   DD_VERSION=1.0.3 \
   ddtrace-run python app.py
   ```

   Pour contrôler manuellement le cycle de vie du profileur, utilisez l'objet `ddtrace.profiling.Profiler` :

   ```python
   from ddtrace.profiling import Profiler

   prof = Profiler(
       env="prod",  # if not specified, falls back to environment variable DD_ENV
       service="my-web-app",  # if not specified, falls back to environment variable DD_SERVICE
       version="1.0.3",   # if not specified, falls back to environment variable DD_VERSION
   )
   prof.start()  # Should be as early as possible, eg before other imports, to ensure everything is profiled
   ```

4. Facultatif : configurez [Source Code Integration][7] pour connecter vos données de profilage à vos dépôts Git.

5. Après quelques minutes, vos profils apparaissent sur la [page Datadog APM > Profiler][8]. Si ce n'est pas le cas, consultez le guide de [dépannage][9].

### Mises en garde {% #caveats %}

Lorsque votre processus effectue un fork à l'aide de `os.fork`, le profileur est automatiquement redémarré
dans le processus enfant avec les versions de Python prises en charge. Aucun redémarrage manuel n'est requis.

## Configuration {% #configuration %}

Vous pouvez configurer le profileur à l'aide des [variables d'environnement][10].

### Provenance du code {% #code-provenance %}

Le profileur Python prend en charge la génération de rapports sur la provenance du code, ce qui permet de
savoir quelle bibliothèque exécute le code. Bien que cette fonctionnalité soit
activée par défaut, vous pouvez la désactiver en définissant
`DD_PROFILING_ENABLE_CODE_PROVENANCE=0`.

[1]: /fr/tracing/trace_collection/
[2]: /fr/profiler/enabling/supported_versions/
[3]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[4]: /fr/tracing/trace_collection/compatibility/python
[5]: /fr/profiler/profile_types/?tab=python
[6]: /fr/serverless/aws_lambda/profiling/
[7]: /fr/integrations/guide/source-code-integration/?tab=python
[8]: https://app.datadoghq.com/profiling
[9]: /fr/profiler/profiler_troubleshooting/python/
[10]: https://ddtrace.readthedocs.io/en/stable/configuration.html#configuration
