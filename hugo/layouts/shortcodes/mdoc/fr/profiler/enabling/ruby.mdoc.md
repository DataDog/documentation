<!--
Ruby profiler setup — self-contained.
-->

Le profileur est fourni avec les SDK Datadog. Si vous utilisez déjà [l'APM pour collecter des traces][1] pour votre application, vous pouvez ignorer l'installation de la bibliothèque et passer directement à l'activation du profileur.

## Prérequis {% #requirements %}

Pour obtenir un résumé des versions minimales et recommandées du runtime et du traceur pour tous les langages, consultez [Versions des langages et traceurs pris en charge][2].

Le profileur Datadog nécessite Ruby 2.5+ (la version 3.2.3 ou ultérieure de Ruby est recommandée). JRuby et TruffleRuby ne sont pas pris en charge.

Les systèmes d'exploitation et architectures suivants sont pris en charge :
- Linux (GNU libc) x86-64, aarch64
- Alpine Linux (musl libc) x86-64, aarch64

La gem `datadog` inclut des extensions natives qui sont compilées lors de l'installation de la gem. Installez un compilateur C (tel que `gcc`) et `make` sur le système qui exécute `bundle install`.

Les versions de la gem `datadog` antérieures à 2.30 nécessitent également l'installation de l'utilitaire système [`pkg-config`][4] ou [`pkgconf`][5].
Cela n'est plus nécessaire sur les versions modernes.

Continuous Profiler n'est pas pris en charge sur les plateformes serverless, telles qu'AWS Lambda. De plus, l'[instrumentation APM en une étape][6] ne peut pas être utilisée pour configurer le profileur Ruby.

## Installation {% #installation %}

Pour commencer à profiler des applications :

1. Assurez-vous que Datadog Agent v6+ est installé et en cours d'exécution. Datadog recommande d'utiliser [Datadog Agent v7+][3].

2. Ajoutez la gem `datadog` à votre fichier `Gemfile` ou `gems.rb` et installez-la avec `bundle install` :

    ```ruby
    gem 'datadog', '~> 2.30'
    ```

3. Activez le profileur :

   {% tabs %}

   {% tab label="Variables d'environnement" %}
   ```shell
   export DD_PROFILING_ENABLED=true
   export DD_ENV=prod
   export DD_SERVICE=my-web-app
   export DD_VERSION=1.0.3
   ```
   {% /tab %}

   {% tab label="Dans le code" %}
   ```ruby
   Datadog.configure do |c|
     c.profiling.enabled = true
     c.env = 'prod'
     c.service = 'my-web-app'
     c.version = '1.0.3'
   end
   ```

   {% alert %}
   Pour les applications Rails, créez un fichier `config/initializers/datadog.rb` avec la configuration de code ci-dessus.
   {% /alert %}
   {% /tab %}

   {% /tabs %}

4. Ajoutez la commande `ddprofrb exec` à la commande de démarrage de votre application Ruby :

    ```shell
    bundle exec ddprofrb exec ruby myapp.rb
    ```

    Rails example:

    ```shell
    bundle exec ddprofrb exec bin/rails s
    ```

    {% alert %}
    If starting the application with `ddprofrb exec` is not an option (for example, when using the Phusion Passenger web server), you can alternatively start the profiler by adding the following to your application entry point (such as `config.ru`, for a web application):

    ```ruby
    require 'datadog/profiling/preload'
    ```
    {% /alert %}

5. Facultatif : configurez [Source Code Integration][7] pour associer vos données de profilage à vos dépôts Git.

6. Après quelques minutes, vos profils apparaissent sur la [page Datadog APM > Profiler][8]. S'ils n'apparaissent pas, consultez le guide de [Dépannage][9].

## Configuration {% #configuration %}

Ces paramètres s'appliquent à la dernière version du profileur.

Vous pouvez configurer le profileur à l'aide des variables d'environnement suivantes :

| Variable d'environnement                          | Type    | Description                                                                                                                             |
| --------------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `DD_PROFILING_ENABLED`                        | Booléen | Si défini sur `true`, active le profileur. Par défaut : `false`.                                                                            |
| `DD_PROFILING_ALLOCATION_ENABLED`             | Booléen | Définissez sur `true` pour activer le profilage des allocations. Nécessite que le profileur soit déjà activé. Par défaut : `false`.                      |
| `DD_PROFILING_MAX_FRAMES`                     | Entier | Profondeur maximale de la trace d'appels (pile) collectée par le profileur. Les piles plus profondes que cette valeur sont tronquées. Par défaut : `400`.               |
| `DD_PROFILING_EXPERIMENTAL_HEAP_ENABLED`      | Booléen | Définissez sur `true` pour activer le profilage des objets vivants dans le tas. Nécessite également que le profilage des allocations soit activé. Par défaut : `false`.     |
| `DD_PROFILING_EXPERIMENTAL_HEAP_SIZE_ENABLED` | Booléen | Définissez sur `true` pour activer le profilage de la taille des objets vivants dans le tas. Nécessite également que le profilage des objets vivants dans le tas soit activé. La valeur par défaut est la même que celle de `DD_PROFILING_EXPERIMENTAL_HEAP_ENABLED`. |
| `DD_PROFILING_NO_SIGNALS_WORKAROUND_ENABLED`  | Booléen | Cette fonctionnalité s'active automatiquement si nécessaire, mais vous pouvez forcer son activation ou sa désactivation. Consultez [Dépannage du profileur][10] pour plus de détails. |
| `DD_PROFILING_PREVIEW_OTEL_CONTEXT_ENABLED`   | Chaîne | Définissez sur `only` lors de l'utilisation du profilage directement avec `opentelemetry-sdk`, ou `true` pour la détection automatique du contexte correct à lire. Par défaut : `false`. |
| `DD_ENV`                                      | Chaîne | Le nom de l'[environnement][11], par exemple : `production`.                                                                                  |
| `DD_SERVICE`                                  | Chaîne | Le nom du [service][11], par exemple : `web-backend`.                                                                                     |
| `DD_VERSION`                                  | Chaîne | La [version][11] de votre service.                                                                                                      |
| `DD_TAGS`                                     | Chaîne | Étiquettes à appliquer à un profil téléversé. Doit être une liste de `<key>:<value>` séparés par des virgules, telle que : `layer:api, team:intake`.          |

Sinon, vous pouvez définir les paramètres du profileur dans le code avec ces fonctions, à l'intérieur d'un bloc `Datadog.configure`. Les paramètres fournis dans le code prévalent sur ceux fournis en tant que variables d'environnement.

| Variable d'environnement                                  | Type    | Description                                                                                                                             |
| ----------------------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `c.profiling.enabled`                                 | Booléen | Si défini sur `true`, active le profileur. Par défaut : `false`.                                                                            |
| `c.profiling.allocation_enabled`                      | Booléen | Définissez sur `true` pour activer le profilage des allocations. Nécessite que le profileur soit déjà activé. Par défaut : `false`.                      |
| `c.profiling.advanced.max_frames`                     | Entier | Profondeur maximale de la trace d'appels (pile) collectée par le profileur. Les piles plus profondes que cette valeur sont tronquées. Par défaut : `400`.               |
| `c.profiling.advanced.experimental_heap_enabled`      | Booléen | Définissez sur `true` pour activer le profilage des objets vivants dans le tas. Nécessite également que le profilage des allocations soit activé. Par défaut : `false`.     |
| `c.profiling.advanced.experimental_heap_size_enabled` | Booléen | Définissez sur `true` pour activer le profilage de la taille des objets vivants dans le tas. Nécessite également que le profilage des objets vivants dans le tas soit activé. La valeur par défaut est la même que celle de `c.profiling.advanced.experimental_heap_enabled`. |
| `c.profiling.advanced.no_signals_workaround_enabled`  | Booléen | Cette fonctionnalité s'active automatiquement si nécessaire, mais vous pouvez forcer son activation ou sa désactivation. Consultez [Dépannage du profileur][10] pour plus de détails. |
| `c.profiling.advanced.preview_otel_context_enabled`   | Chaîne  | Définissez sur `only` si vous utilisez le profilage directement avec `opentelemetry-sdk`, ou sur `true` pour détecter automatiquement le contexte à partir duquel lire les données. Par défaut : `false`. |
| `c.env`                                               | Chaîne  | Le nom de l'[environnement][11], par exemple : `production`.                                                                                  |
| `c.service`                                           | Chaîne  | Le nom du [service][11], par exemple : `web-backend`.                                                                                     |
| `c.version`                                           | Chaîne  | La [version][11] de votre service.                                                                                                      |
| `c.tags`                                              | Hash    | Étiquettes à appliquer à un profil téléversé.                                                                                                   |

[1]: /fr/tracing/trace_collection/
[2]: /fr/profiler/enabling/supported_versions/
[3]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[4]: https://www.freedesktop.org/wiki/Software/pkg-config/
[5]: https://github.com/pkgconf/pkgconf
[6]: /fr/tracing/trace_collection/automatic_instrumentation/single-step-apm/
[7]: /fr/integrations/guide/source-code-integration/?tab=ruby
[8]: https://app.datadoghq.com/profiling
[9]: /fr/profiler/profiler_troubleshooting/ruby/
[10]: /fr/profiler/profiler_troubleshooting/ruby/#unexpected-failures-or-errors-from-ruby-gems-that-use-native-extensions
[11]: /fr/getting_started/tagging/unified_service_tagging
