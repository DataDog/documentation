<!--
Java profiler setup — self-contained.
Runtime filter (jvm | graalvm_native_image) is declared by the parent page.
-->

Le profileur est fourni avec les SDK Datadog. Si vous utilisez déjà [APM pour collecter des traces][1] pour votre application, vous pouvez ignorer l'installation de la bibliothèque et passer directement à l'activation du profileur.

## Prérequis {% #requirements %}

Pour obtenir un résumé des versions minimales et recommandées du runtime et du traceur pour tous les langages, consultez [Versions de langages et de traceurs prises en charge][2].

<!-- JVM -->
{% if equals($runtime, "jvm") %}

{% tabs %}

{% tab label="Linux" %}

**Types de profils disponibles** :
- CPU
- Temps écoulé (latence)
- Allocations
- Tas actif (détection de fuites de mémoire)
- Profilage des exceptions
- Profilage des E/S

| Distribution du JDK | Version minimale | Remarques |
|------------------|-----------------|-------|
| OpenJDK | 8u352+, 11.0.17+, 17.0.5+, 21+ | Comprend les versions d'Amazon Corretto, d'Azul Zulu, d'Eclipse Temurin, de BellSoft Liberica et d'autres distributions basées sur OpenJDK |
| Oracle JDK | 8u351+, 11.0.17+, 17.0.5+, 21+ | |
| OpenJ9 JDK | 8u372+, 11.0.18+, 17.0.6+ | Inclut Eclipse OpenJ9, IBM JDK et IBM Semeru Runtime |
| Azul Platform Prime | 23.05.0.0+ | |

{% /tab %}

{% tab label="Windows" %}

**Types de profils disponibles** :
- CPU
- Allocations
- Profilage des E/S
- Exception

| Distribution du JDK | Version minimale | Remarques |
|------------------|-----------------|-------|
| OpenJDK | 8u282+, 11.0.17+, 17.0.5+, 21.0.3+ | Comprend les versions d'Amazon Corretto, d'Azul Zulu, d'Eclipse Temurin, de BellSoft Liberica et d'autres distributions basées sur OpenJDK |
| Oracle JDK | 11.0.17+, 17.0.5+, 21.0.3+ | JFR peut nécessiter une licence commerciale. Oracle JDK 8u40+ pris en charge avec des fonctionnalités limitées (profilage CPU uniquement) |
| Azul Zulu | 8u212+, 11.0.17+, 17.0.5+, 21.0.3+ | |
| GraalVM | 17.0.11+, 21.0.3+ | Mode JIT et native-image (AOT) |

{% /tab %}

{% /tabs %}

- Tous les langages basés sur la JVM, tels que Java, Scala, Groovy, Kotlin et Clojure, sont pris en charge.
- Le profileur prend uniquement en charge les versions LTS du JDK activement maintenues et les versions les plus récentes du JDK en disponibilité générale (GA).
- Continuous Profiler n'est pas pris en charge sur les plateformes serverless.

{% /if %}
<!-- end JVM -->

<!-- GraalVM Native Image -->
{% if equals($runtime, "graalvm_native_image") %}

{% alert level="warning" %}
La prise en charge du profileur Datadog pour GraalVM native-image est en version préliminaire. Datadog recommande d'évaluer le profileur dans un environnement non sensible avant tout déploiement en production.
{% /alert %}

Version minimale
: GraalVM 17+

Plateformes prises en charge
: Linux, Windows, macOS

Types de profils disponibles
: CPU, Allocations

{% /if %}
<!-- end GraalVM Native Image -->

## Installation {% #installation %}

Pour commencer à profiler des applications :

1. Installez et exécutez Datadog Agent v6+. Datadog recommande d'utiliser [Datadog Agent v7+][3]. Si l'APM n'est pas activé pour configurer votre application afin d'envoyer des données à Datadog, définissez la variable d'environnement `DD_APM_ENABLED` sur `true` et le port sur `8126/TCP` dans votre Agent.

<!-- JVM -->
{% if equals($runtime, "jvm") %}

2. Téléchargez `dd-java-agent.jar`, qui contient les fichiers de classe de l'Agent Java :

   {% tabs %}

   {% tab label="Wget" %}
   ```shell
   wget -O dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```
   {% /tab %}

   {% tab label="cURL" %}
   ```shell
   curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```
   {% /tab %}

   {% tab label="Dockerfile" %}
   ```dockerfile
   ADD 'https://dtdg.co/latest-java-tracer' dd-java-agent.jar
   ```
   {% /tab %}

   {% /tabs %}

3. Activez le profileur et spécifiez votre service, votre environnement et votre version :

   {% tabs %}

   {% tab label="Arguments de commande" %}
   ```shell
   java \
       -javaagent:dd-java-agent.jar \
       -Ddd.service=<YOUR_SERVICE> \
       -Ddd.env=<YOUR_ENVIRONMENT> \
       -Ddd.version=<YOUR_VERSION> \
       -Ddd.profiling.enabled=true \
       -jar <YOUR_SERVICE>.jar <YOUR_SERVICE_FLAGS>
   ```
   {% /tab %}

   {% tab label="Variables d'environnement" %}
   ```shell
   export DD_SERVICE=<YOUR_SERVICE>
   export DD_ENV=<YOUR_ENV>
   export DD_VERSION=<YOUR_VERSION>
   export DD_PROFILING_ENABLED=true
   java \
       -javaagent:dd-java-agent.jar \
       -jar <YOUR_SERVICE>.jar <YOUR_SERVICE_FLAGS>
   ```
   {% /tab %}

   {% /tabs %}

   {% alert %}
   L'argument `-javaagent` doit être placé avant `-jar`. Cela l'ajoute en tant qu'option JVM plutôt qu'en tant qu'argument d'application. Pour plus d'informations, consultez la [documentation Oracle][4].
   {% /alert %}

4. Facultatif : configurez [Source Code Integration][5] pour relier vos données de profilage à vos dépôts Git.

5. Après quelques minutes, vos profils apparaissent sur la [page Datadog APM > Profiler][6]. Si ce n'est pas le cas, consultez le guide de [dépannage][10].

Pour plus d'informations sur les types de profils disponibles, consultez [Types de profils][7].

{% alert %}
Pour les applications GraalVM native-image, basculez le filtre **Runtime** ci-dessus sur **GraalVM Native Image**.
{% /alert %}

{% /if %}
<!-- end JVM -->

<!-- GraalVM Native Image -->
{% if equals($runtime, "graalvm_native_image") %}

2. Suivez les [instructions de configuration du traceur][8] pour générer votre image native GraalVM avec l'instrumentation du profileur Java Datadog.

3. Exécutez avec le profilage activé :

   ```shell
   export DD_SERVICE=<YOUR_SERVICE>
   export DD_ENV=<YOUR_ENV>
   export DD_VERSION=<YOUR_VERSION>
   export DD_PROFILING_ENABLED=true
   export DD_PROFILING_DIRECTALLOCATION_ENABLED=true
   ./my_service
   ```

4. Après quelques minutes, vos profils apparaissent sur la [page Datadog APM > Profiler][6].

### Limitations {% #limitations %}

- Seul le profilage basé sur JFR est pris en charge pour les applications GraalVM native-image.
- Les profilages du temps écoulé et du tas actif ne sont pas disponibles.

{% /if %}
<!-- end GraalVM Native Image -->

## Configuration {% #configuration %}

En plus des variables d'environnement, de service et de version indiquées dans les étapes d'installation, vous pouvez appliquer des tags personnalisés aux profils importés avec `DD_TAGS` (une liste de paires `<key>:<value>` séparées par des virgules, telle que `layer:api, team:intake`).

<!-- JVM -->
{% if equals($runtime, "jvm") %}
Pour des options de configuration supplémentaires, consultez la [Référence de configuration][9] dans le guide de dépannage.
{% /if %}
<!-- end JVM -->

<!-- GraalVM Native Image -->
{% if equals($runtime, "graalvm_native_image") %}
Pour les options de configuration du type de profil, consultez la [Référence de configuration][9] dans le guide de dépannage du profileur Java.
{% /if %}
<!-- end GraalVM Native Image -->



[1]: /fr/tracing/trace_collection/
[2]: /fr/profiler/enabling/supported_versions/
[3]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[4]: https://docs.oracle.com/javase/7/docs/technotes/tools/solaris/java.html
[5]: /fr/integrations/guide/source-code-integration/?tab=java
[6]: https://app.datadoghq.com/profiling
[7]: /fr/profiler/profile_types/?tab=java
[8]: /fr/tracing/trace_collection/compatibility/java/?tab=graalvm#setup
[9]: /fr/profiler/profiler_troubleshooting/java/#configuration-reference
[10]: /fr/profiler/profiler_troubleshooting/java/
