<!--
C/C++/Rust (ddprof) profiler setup — self-contained.
Includes its own Requirements, Installation, and Configuration sections.
-->

{% alert level="danger" %}
`ddprof` est en Preview. Datadog recommande d'évaluer le profileur dans un environnement non sensible avant de le déployer en production.
{% /alert %}

Le profileur natif pour les langages compilés (`ddprof`) utilise des API au niveau du système d'exploitation pour collecter les données de profilage. Il est idéalement adapté aux applications écrites dans des langages compilés, tels que C, C++ ou Rust.
Les profils envoyés depuis `ddprof` apparaissent sous le runtime _native_ dans l'application Web Datadog.

## Prérequis {% #requirements %}

Pour obtenir un résumé des versions minimales et recommandées du runtime et du traceur pour tous les langages, consultez [Versions des langages et traceurs pris en charge][1].

Systèmes d'exploitation pris en charge
: Linux (glibc ou musl)

Architecture prise en charge
: Processeurs `amd64` ou `arm64`

Serverless
: `ddprof` n'est pas pris en charge sur les plateformes serverless, telles qu'AWS Lambda.

Paramètres du système d'exploitation
: Le paramètre `perf_event_paranoid` du noyau est inférieur ou égal à 2 (voir [Dépannage][2])

Informations de débogage
: Les symboles doivent être disponibles. Le profileur ne peut pas fournir de noms de fonctions lisibles si le tableau des symboles a été supprimé.

## Installation {% #installation %}

Le profileur peut être utilisé soit comme un exécutable autonome, soit comme une bibliothèque. Passez aux [instructions d'installation de la bibliothèque](#library) si vous souhaitez l'utiliser comme une bibliothèque.

### Autonome {% #standalone %}

1. Téléchargez la dernière [`ddprof` version][3]. Par exemple, voici une façon de récupérer la dernière version pour une plateforme `amd64` (également appelée `x86_64`) :

   ```bash
   curl -Lo ddprof-linux.tar.xz https://github.com/DataDog/ddprof/releases/latest/download/ddprof-amd64-linux.tar.xz
   tar xvf ddprof-linux.tar.xz
   mv ddprof/bin/ddprof INSTALLATION_TARGET
   ```

   Où `INSTALLATION_TARGET` spécifie l'emplacement où vous souhaitez stocker le binaire `ddprof`. Les exemples qui suivent supposent que `INSTALLATION_TARGET` est défini sur `./ddprof`.

   Utilisez `arm64` au lieu de `amd64` pour la plateforme `aarch64`.

2. Modifiez l'appel de votre service pour inclure le profileur. Votre commande habituelle est transmise en tant que derniers arguments à l'exécutable `ddprof`.

   {% tabs %}

   {% tab label="Variables d'environnement" %}
   ```bash
   export DD_ENV=prod
   export DD_SERVICE=my-web-app
   export DD_VERSION=1.0.3
   ./ddprof myapp --arg1 --arg2
   ```

   {% alert %}
   Si vous lancez habituellement votre application à l'aide d'une commande intégrée au shell, par exemple :

   ```bash
   exec myapp --arg1 --arg2
   ```

   Dans ce cas, vous devez plutôt appeler `ddprof` avec cette commande intégrée :

   ```bash
   export DD_ENV=prod
   export DD_SERVICE=my-web-app
   export DD_VERSION=1.0.3
   exec ./ddprof myapp --arg1 --arg2
   ```
   {% /alert %}
   {% /tab %}

   {% tab label="Paramètres" %}
   ```bash
   ./ddprof --environment prod --service my-web-app --service_version 1.0.3 myapp --arg1 --arg2
   ```

   {% alert %}
   Si vous lancez habituellement votre application à l'aide d'une commande intégrée au shell, par exemple :

   ```bash
   exec myapp --arg1
   ```

   Dans ce cas, vous devez plutôt appeler `ddprof` avec cette commande intégrée :

   ```bash
   exec ./ddprof --environment prod --service my-web-app --service_version 1.0.3 myapp --arg1 --arg2
   ```
   {% /alert %}
   {% /tab %}

   {% /tabs %}

3. Quelques minutes après le démarrage de votre application, vos profils apparaissent sur la [page Datadog APM > Profiler][4]. Si ce n'est pas le cas, consultez le guide de [dépannage][5].

### Bibliothèque {% #library %}

La bibliothèque expose une API C.

1. Téléchargez une version de [ddprof][3] avec prise en charge de la bibliothèque (v0.8.0 ou ultérieure) et extrayez l'archive tar. Par exemple :

   ```bash
   curl -Lo ddprof-linux.tar.xz https://github.com/DataDog/ddprof/releases/latest/download/ddprof-amd64-linux.tar.xz
   tar xvf ddprof-linux.tar.xz --directory /tmp
   ```

2. Dans votre code, démarrez le profileur en utilisant l'interface `ddprof_start_profiling()`, définie dans l'en-tête `_dd_profiling.h_` fourni par la version. Le profileur s'arrête automatiquement lorsque votre programme se ferme. Pour arrêter le profileur manuellement, utilisez `ddprof_stop_profiling(ms)` avec le paramètre `ms` indiquant, en millisecondes, la durée maximale pendant laquelle la fonction peut bloquer. Voici un exemple autonome (`profiler_demo.c`) en C :

   ```cpp
   #include <stdlib.h>
   #include "dd_profiling.h"

   int foo(void) {
     int n = 0;
     for (int i = 0; i < 1000; i++) {
       n += 1;
     }
     return n;
   }

   int main(void) {
     // Initialize and start the Datadog profiler. Uses agent defaults if not
     // specified
     setenv("DD_ENV", "prod", 1);
     setenv("DD_SERVICE", "c_testservice", 1);
     setenv("DD_VERSION", "1.0.3", 1);
     ddprof_start_profiling();

     // Do some work
     for (int i = 0; i < 1e6; i++) {
       foo();
     }
     return 0;
   }
   ```

3. Transmettez les sous-répertoires `include` et `lib` du répertoire extrait à votre système de compilation et effectuez l'édition de liens avec `libdd_profiling`. Pour l'exemple ci-dessus :

   ```bash
   gcc -I/tmp/ddprof/include -L/tmp/ddprof/lib profiler_demo.c -o profiler_demo -ldd_profiling
   ```

### Déploiement de la bibliothèque partagée {% #deploying-the-shared-library %}

La bibliothèque partagée doit être présente dans le chemin de recherche des bibliothèques du système. Sinon, l'application ne pourra pas démarrer. En utilisant l'exemple précédent :

```bash
./profiler_demo
./profiler_demo: error while loading shared libraries: libdd_profiling.so: cannot open shared object file: No such file or directory
```

Évitez cela en effectuant une liaison avec la bibliothèque statique.

#### Installation de la bibliothèque {% #installing-the-library %}

Ajoutez la bibliothèque au chemin de recherche en la copiant dans n'importe quel répertoire de recherche existant. Pour connaître vos répertoires de recherche sur les systèmes Linux, exécutez :

```bash
ld --verbose | grep SEARCH_DIR | tr -s ' ;' \\n
```

#### Ajout d'un répertoire de recherche {% #appending-a-search-directory %}

Utilisez la variable d'environnement `LD_LIBRARY_PATH` pour ajouter des chemins de recherche supplémentaires à l'éditeur de liens à l'exécution. Par exemple, en utilisant la disposition de répertoire précédente :

```bash
export LD_LIBRARY_PATH=$LD_LIBRARY_PATH:/tmp/ddprof/lib
```

## Configuration {% #configuration %}

Les paramètres `environment`, `service` et `service_version` sont recommandés, car ils sont utilisés par l'interface utilisateur de profilage.

Consultez la [liste complète des paramètres][6] ou utilisez la ligne de commande.

```bash
ddprof --help
```

### Journalisation {% #logging %}

Vous pouvez configurer la journalisation vers l'un de plusieurs points de terminaison :
- `stdout` affiche les logs sur la sortie standard (par défaut).
- `stderr` affiche les logs sur la sortie d'erreur standard.
- `syslog` envoie les logs à syslog, en s'efforçant de respecter la spécification de la RFC 3164.
- `disable` désactive complètement les logs.
- Toute autre valeur est interprétée comme un chemin de fichier ; un `/` initial indique un chemin absolu.

### Global {% #global %}

Si vous souhaitez instrumenter tous les processus en cours d'exécution, vous pouvez essayer l'option `--global`.
Le mode global est destiné à des fins de débogage. Cela nécessite des autorisations élevées. Selon votre configuration, cela peut nécessiter d'exécuter le programme en tant que root, d'accorder `CAP_PERFMON` ou `CAP_SYSADMIN`, ou de définir `perf_event_paranoid` sur `-1`.

```bash
./ddprof --environment staging --global --service_version full-host-profile
```

Dans la plupart des configurations, il s'agit de tous les processus visibles dans l'espace de noms PID du profileur.

[1]: /fr/profiler/enabling/supported_versions/
[2]: /fr/profiler/profiler_troubleshooting
[3]: https://github.com/DataDog/ddprof/releases
[4]: https://app.datadoghq.com/profiling
[5]: /fr/profiler/profiler_troubleshooting/ddprof/
[6]: https://github.com/DataDog/ddprof/blob/main/docs/Commands.md
