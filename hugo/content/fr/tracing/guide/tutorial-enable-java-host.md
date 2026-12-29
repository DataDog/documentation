---
further_reading:
- link: /tracing/trace_collection/library_config/java/
  tag: Documentation
  text: Options de configuration supplémentaires du SDK
- link: /tracing/trace_collection/dd_libraries/java/
  tag: Documentation
  text: Instructions détaillées de configuration du SDK
- link: /tracing/trace_collection/compatibility/java/
  tag: Documentation
  text: Frameworks Java pris en charge pour l'instrumentation automatique
- link: /tracing/trace_collection/custom_instrumentation/java/
  tag: Documentation
  text: Configuration manuelle des traces et des spans
- link: https://github.com/DataDog/dd-trace-java
  tag: Code source
  text: Dépôt de code open source de la bibliothèque de traçage
title: Tutoriel - Activation du traçage pour une application Java sur le même host
  que le Datadog Agent
---
## Présentation {#overview}

Ce tutoriel vous guide à travers les étapes d'activation du traçage sur une application Java d'exemple installée sur un host. Dans ce scénario, vous installez un Datadog Agent sur le même host que l'application.

Pour d'autres scénarios, notamment les applications dans des conteneurs ou sur une infrastructure cloud, l'Agent dans un conteneur et les applications écrites dans différents langages, consultez les autres [tutoriels d'activation du traçage][1].

Consultez [Traçage des applications Java][2] pour une documentation générale et complète sur la configuration du traçage pour Java.

### Prérequis {#prerequisites}

- Un compte Datadog et une [clé d'API d'organisation][3]
- Git
- Curl
- Un host Linux physique ou virtuel avec un accès root lors de l'utilisation de sudo
- Un JDK compatible Java 11 (pas seulement un JRE) sur l'host. Dans ce tutoriel, vous compilez et déployez l'application sur la même machine.

## Installer l'Agent {#install-the-agent}

Si vous n'avez pas installé de Datadog Agent sur votre machine, accédez à [{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Agent{{< /ui >}}][5] et sélectionnez votre système d'exploitation. Par exemple, sur la plupart des plateformes Linux, vous pouvez installer l'Agent en exécutant le script suivant, en remplaçant `<YOUR_API_KEY>` par votre [clé d'API Datadog][3] :

{{< code-block lang="shell" >}}
DD_AGENT_MAJOR_VERSION=7 DD_API_KEY=<YOUR_API_KEY> DD_SITE="datadoghq.com" bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)" 
{{< /code-block >}}

Pour envoyer des données vers un site Datadog autre que `datadoghq.com`, remplacez la variable d'environnement `DD_SITE` par [votre site Datadog][6].

Vérifiez que l'Agent est en cours d'exécution et qu'il envoie des données à Datadog en accédant à [{{< ui >}}Events{{< /ui >}} > {{< ui >}}Explorer{{< /ui >}}][8], en filtrant éventuellement par la facette Source `Datadog`, et en recherchant un événement qui confirme l'installation de l'Agent sur l'host :

{{< img src="tracing/guide/tutorials/tutorial-python-host-agent-verify.png" alt="Event Explorer affichant un message de Datadog indiquant que l'Agent a été installé sur un host." style="width:70%;" >}}

<div class="alert alert-info">Si après quelques minutes vous ne voyez pas votre host dans Datadog (sous <strong>Infrastructure > Hostmap</strong>), assurez-vous d'avoir utilisé la bonne clé d'API pour votre organisation, disponible sous <a href="https://app.datadoghq.com/organization-settings/api-keys"><strong>Organization Settings > API Keys</strong></a>.</div>


## Installer et exécuter un exemple d'application Java {#install-and-run-a-sample-java-application}

Ensuite, installez un exemple d'application à tracer. L'exemple de code pour ce tutoriel est disponible sur [github.com/DataDog/apm-tutorial-java-host][9]. Clonez le dépôt git en exécutant :

{{< code-block lang="shell" >}}
git clone https://github.com/DataDog/apm-tutorial-java-host.git
{{< /code-block >}}

Compilez l'exemple d'application avec Maven ou Gradle, selon votre préférence. Accédez au répertoire `notes` dans `apm-tutorial-java-host` et exécutez l'une des commandes suivantes :

{{< tabs >}}

{{% tab "Maven" %}}

```sh
./mvnw clean package
```

{{% /tab %}}

{{% tab "Gradle" %}}

```sh
./gradlew clean bootJar
```

Ceci utilise le plugin Jar de Spring Boot pour créer un fichier Jar unique contenant tous les fichiers nécessaires à l'exécution de l'application Java.

{{% /tab %}}

{{< /tabs >}}

Démarrez l'application en exécutant :

{{< tabs >}}

{{% tab "Maven" %}}

```sh
java -jar target/notes-0.0.1-SNAPSHOT.jar
```

{{% /tab %}}

{{% tab "Gradle" %}}

```sh
java -jar build/libs/notes-0.0.1-SNAPSHOT.jar
```

{{% /tab %}}

{{< /tabs >}}

Sinon, si votre système d'exploitation le prend en charge, vous pouvez compiler et exécuter l'application à l'aide des scripts suivants fournis dans le répertoire `scripts` :

{{< tabs >}}

{{% tab "Maven" %}}

```sh
sh ./scripts/mvn_run.sh
```

{{% /tab %}}

{{% tab "Gradle" %}}

```sh
sh ./scripts/gradle_run.sh
```

{{% /tab %}}

{{< /tabs >}}

L'exemple d'application `notes_app` est une API REST de base qui stocke des données dans une base de données en mémoire. Ouvrez un autre terminal et utilisez `curl` pour envoyer quelques requêtes API :

`curl localhost:8080/notes`
: Renvoie `[]` car il n'y a encore rien dans la base de données

`curl -X POST 'localhost:8080/notes?desc=hello'`
: Ajoute une note avec la description `hello` et une valeur d'ID de `1`. Renvoie `{"id":1,"description":"hello"}`.

`curl localhost:8080/notes/1`
: Renvoie la note avec la valeur `id` de `1`: `{"id":1,"description":"hello"}`

`curl -X POST 'localhost:8080/notes?desc=otherNote'`
: Ajoute une note avec la description `otherNote` et une valeur d'ID de `2`. Renvoie `{"id":2,"description":"otherNote"}`

`curl localhost:8080/notes`
: Renvoie le contenu de la base de données : `[{"id":1,"description":"hello"},{"id";2,"description":"otherNote"}]`

Exécutez davantage d'appels API pour voir l'application en action. Lorsque vous avez terminé, tapez Ctrl+C pour arrêter l'application.

## Installer le traçage Datadog {#install-datadog-tracing}

Ensuite, téléchargez le SDK Java (parfois appelé Agent Java). Depuis votre répertoire `apm-tutorial-java-host`, exécutez :

{{< code-block lang="sh" >}}
curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
{{< /code-block >}}

Si votre système d'exploitation ne prend pas en charge curl, vous pouvez accéder directement à `'https://dtdg.co/latest-java-tracer' ` pour télécharger le fichier `dd-java-agent.jar`.

## Lancer l'application Java avec l'instrumentation automatique {#launch-the-java-application-with-automatic-instrumentation}

Pour commencer à générer et à collecter des traces, redémarrez l'exemple d'application avec des options supplémentaires qui permettent d'envoyer les données de traçage à Datadog.

<div class="alert alert-warning">Les options de ces exemples de commandes, en particulier le taux d'échantillonnage, ne sont pas nécessairement adaptées aux environnements autres que celui de ce tutoriel. Pour plus d'informations sur ce qu'il faut utiliser dans votre environnement réel, lisez <a href="#tracing-configuration">Configuration du traçage</a>.</div>


{{< tabs >}}

{{% tab "Maven" %}}

Depuis le répertoire `notes`, exécutez :

```sh
java -javaagent:../dd-java-agent.jar -Ddd.trace.sample.rate=1 -Ddd.service=notes -Ddd.env=dev -jar -Ddd.version=0.0.1 target/notes-0.0.1-SNAPSHOT.jar
```

Ou utilisez le script fourni :

```sh
sh ./scripts/mvn_instrumented_run.sh
```

{{% /tab %}}

{{% tab "Gradle" %}}

Depuis le répertoire `notes`, exécutez :

```sh
java -javaagent:../dd-java-agent.jar -Ddd.trace.sample.rate=1 -Ddd.service=notes -Ddd.env=dev -jar -Ddd.version=0.0.1 build/libs/notes-0.0.1-SNAPSHOT.jar
```

Ou utilisez le script fourni :

```sh
sh ./scripts/gradle_instrumented_run.sh
```

{{% /tab %}}

{{< /tabs >}}


Utilisez `curl` pour envoyer à nouveau des requêtes à l'application :

`curl localhost:8080/notes`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

Patientez quelques instants et consultez votre interface utilisateur Datadog. Accédez à [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11]. La liste des traces affiche quelque chose comme ceci :

{{< img src="tracing/guide/tutorials/tutorial-java-host-traces_cropped.png" alt="La vue Traces affiche les données de trace provenant du host." style="width:100%;" >}}

`h2` est la base de données en mémoire intégrée pour ce tutoriel, et `notes` est l'application Spring Boot. La liste des traces affiche tous les spans, leur heure de début, la ressource suivie par chaque span et leur durée.

Si vous ne voyez pas de traces, supprimez tous les filtres du champ Traces Search (il applique parfois un filtre sur une variable d'environnement telle que `ENV` que vous n'utilisez pas).

### Examiner une trace {#examine-a-trace}

Sur la page Traces, cliquez sur une trace `POST /notes` pour afficher un graphique en flammes indiquant la durée de chaque span et les autres spans survenus avant la fin de celui-ci. La barre en haut du graphique représente le span que vous avez sélectionné sur l'écran précédent (dans ce cas, le point d'entrée initial dans l'application de notes).

La largeur d'une barre indique le temps nécessaire à l'exécution du span. Une barre à un niveau inférieur représente un span qui se termine pendant la durée d'un span représenté par une barre à un niveau supérieur.

Le graphique en flammes d'une trace `POST` ressemble à ceci :

{{< img src="tracing/guide/tutorials/tutorial-java-host-post-flame.png" alt="Un graphique en flammes pour une trace POST." style="width:100%;" >}}

Une trace `GET /notes` ressemble à ceci :

{{< img src="tracing/guide/tutorials/tutorial-java-host-get-flame.png" alt="Un graphique en flammes pour une trace GET." style="width:100%;" >}}


### Configuration du traçage {#tracing-configuration}

Le SDK Java utilise l'agent intégré et la prise en charge de la surveillance de Java. L'indicateur `-javaagent:../dd-java-agent.jar` indique à la JVM où trouver le SDK Java afin qu'il puisse s'exécuter en tant qu'Agent Java. Pour en savoir plus sur les agents Java, consultez [https://www.baeldung.com/java-instrumentation][7].

En plus de l'indicateur `javaagent`, qui active l'Agent Java, les commandes de lancement spécifient trois paramètres de [Unified Service Tagging][10] pour identifier de manière unique votre application au sein de Datadog. Spécifiez toujours les tags `env`, `service` et `version` pour chaque application surveillée.

Enfin, l'indicateur `dd.trace.sample.rate` définit le taux d'échantillonnage de cette application. Les commandes de lancement ci-dessus définissent sa valeur sur `1`, ce qui signifie que 100 % de toutes les requêtes vers le service `notes` sont envoyées au backend Datadog pour analyse et affichage. Pour une application de test à faible volume, cela convient. Ne faites pas cela en production ni dans un environnement à fort volume, car cela génère un très grand volume de données. Au lieu de cela, échantillonnez certaines de vos requêtes. Choisissez une valeur entre 0 et 1. Par exemple, `-Ddd.trace.sample.rate=0.1` envoie des traces pour 10 % de vos requêtes à Datadog. En savoir plus sur les [paramètres de configuration du tracing][14] et les [mécanismes d'échantillonnage][15].

Notez que les indicateurs dans les commandes apparaissent _avant_ l'indicateur `-jar`. Ces paramètres s'appliquent à la machine virtuelle Java, et non à votre application. Assurez-vous, lorsque vous ajoutez l'Agent Java à votre application, de spécifier les indicateurs au bon endroit.


## Ajouter une instrumentation manuelle à l'application Java {#add-manual-instrumentation-to-the-java-application}

L'instrumentation automatique est pratique, mais vous souhaitez parfois des spans plus précis. L'API Java DD Trace de Datadog vous permet de spécifier des spans dans votre code à l'aide d'annotations ou de code.

Les étapes suivantes vous guident dans l'ajout d'annotations au code pour tracer quelques méthodes d'exemple.

1. Ouvrez `/notes/src/main/java/com/datadog/example/notes/NotesHelper.java`. Cet exemple contient déjà du code commenté qui illustre différentes façons de configurer un traçage personnalisé dans le code.

2. Décommentez les lignes qui importent les bibliothèques pour prendre en charge le traçage manuel :

   ```java
   import datadog.trace.api.Trace;
   import datadog.trace.api.DDTags;
   import io.opentracing.Scope;
   import io.opentracing.Span;
   import io.opentracing.Tracer;
   import io.opentracing.tag.Tags;
   import io.opentracing.util.GlobalTracer;
   import java.io.PrintWriter;
   import java.io.StringWriter
   ```

3. Décommentez les lignes qui tracent manuellement les deux processus publics. Ces lignes illustrent l'utilisation des annotations `@Trace` pour définir des éléments tels que `operationName` et `resourceName` dans une trace :
   ```java
   @Trace(operationName = "traceMethod1", resourceName = "NotesHelper.doLongRunningProcess")
   // ...
   @Trace(operationName = "traceMethod2", resourceName = "NotesHelper.anotherProcess")
   ```

4. Vous pouvez également créer un span distinct pour un bloc de code spécifique dans l'application. Au sein du span, ajoutez des balises de nom de service et de ressource ainsi que des balises de gestion des erreurs. Ces balises génèrent un graphique en flamme affichant le span et les métriques dans les visualisations Datadog. Décommentez les lignes qui tracent manuellement la méthode privée :

   ```java
           Tracer tracer = GlobalTracer.get();
           // Tags can be set when creating the span
           Span span = tracer.buildSpan("manualSpan1")
               .withTag(DDTags.SERVICE_NAME, "NotesHelper")
               .withTag(DDTags.RESOURCE_NAME, "privateMethod1")
               .start();
           try (Scope scope = tracer.activateSpan(span)) {
               // Tags can also be set after creation
               span.setTag("postCreationTag", 1);
               Thread.sleep(30);
               Log.info("Hello from the custom privateMethod1");
   ```
   Ainsi que les lignes qui définissent des balises sur les erreurs :
   ```java
        } catch (Exception e) {
            // Set error on span
            span.setTag(Tags.ERROR, true);
            span.setTag(DDTags.ERROR_MSG, e.getMessage());
            span.setTag(DDTags.ERROR_TYPE, e.getClass().getName());

            final StringWriter errorString = new StringWriter();
            e.printStackTrace(new PrintWriter(errorString));
            span.setTag(DDTags.ERROR_STACK, errorString.toString());
            Log.info(errorString.toString());
        } finally {
            span.finish();
        }
   ```

5. Mettez à jour la configuration de votre script de build et compilez l'application :
{{< tabs >}}
{{% tab "Maven" %}}
   1. Ouvrez `notes/pom.xml` et décommentez les lignes configurant les dépendances pour le traçage manuel. La bibliothèque `dd-trace-api` est utilisée pour les annotations `@Trace`, et `opentracing-util` et `opentracing-api` sont utilisés pour la création manuelle de spans.
   1. Exécutez :
      ```sh
      ./mvnw clean package

      java -javaagent:../dd-java-agent.jar -Ddd.trace.sample.rate=1 -Ddd.service=notes -Ddd.env=dev -jar -Ddd.version=0.0.1 target/notes-0.0.1-SNAPSHOT.jar
      ```
      Or use the script:
      ```sh
      sh ./scripts/mvn_instrumented_run.sh
      ```
{{% /tab %}}
{{% tab "Gradle" %}}
  1. Ouvrez `notes/build.gradle` et décommentez les lignes configurant les dépendances pour le traçage manuel. La bibliothèque `dd-trace-api` est utilisée pour les annotations `@Trace`, et `opentracing-util` et `opentracing-api` sont utilisés pour la création manuelle de spans.
  1. Exécutez :
      ```sh
      ./gradlew clean bootJar

      java -javaagent:../dd-java-agent.jar -Ddd.trace.sample.rate=1 -Ddd.service=notes -Ddd.env=dev -jar -Ddd.version=0.0.1 build/libs/notes-0.0.1-SNAPSHOT.jar
      ```
      Or use the script:
      ```sh
      sh ./scripts/gradle_instrumented_run.sh
      ```
{{% /tab %}}
{{< /tabs >}}

6. Renvoyez quelques requêtes HTTP, plus précisément des requêtes `GET`.
7. Dans Trace Explorer, cliquez sur l'une des nouvelles requêtes `GET` et observez un graphique en flamme comme celui-ci :

   {{< img src="tracing/guide/tutorials/tutorial-java-host-custom-flame.png" alt="Un graphique en flamme pour une trace GET avec instrumentation personnalisée." style="width:100%;" >}}

   Notez le niveau de détail plus élevé dans la trace de pile maintenant que la fonction `getAll` dispose d'un traçage personnalisé.

   Le `privateMethod` autour duquel vous avez créé un span manuellement apparaît désormais comme un bloc distinct des autres appels et est mis en évidence par une couleur différente. Les autres méthodes où vous avez utilisé l'annotation `@Trace` apparaissent sous le même service et la même couleur que la requête `GET`, qui est l'application `notes`. L'instrumentation personnalisée est utile lorsque certaines parties clés du code doivent être mises en évidence et surveillées.

Pour plus d'informations, lisez [Instrumentation personnalisée][12].

## Ajouter une seconde application pour voir les traces distribuées {#add-a-second-application-to-see-distributed-traces}

Le traçage d'une seule application est un excellent début, mais la véritable valeur du traçage réside dans la visualisation du flux des requêtes à travers vos services. C'est ce qu'on appelle le _traçage distribué_.

Le projet d'exemple inclut une seconde application appelée `calendar` qui renvoie une date aléatoire à chaque fois qu'elle est invoquée. L'endpoint `POST` dans l'application Notes possède un second paramètre de requête nommé `add_date`. Lorsqu'il est défini sur `y`, Notes appelle l'application de calendrier pour obtenir une date à ajouter à la note.

1. Accédez au répertoire `/calendar` dans le dépôt d'exemple, puis compilez et exécutez l'application de calendrier :
{{< tabs >}}

{{% tab "Maven" %}}

Exécutez :

```sh
./mvnw clean package

java -javaagent:../dd-java-agent.jar -Ddd.trace.sample.rate=1 -Ddd.service=calendar -Ddd.env=dev -jar -Ddd.version=0.0.1 target/calendar-0.0.1-SNAPSHOT.jar
```

Ou utilisez le script :

```sh
sh ./scripts/mvn_instrumented_run.sh
```

{{% /tab %}}

{{% tab "Gradle" %}}

Exécutez :

```sh
./gradlew bootJar

java -javaagent:../dd-java-agent.jar -Ddd.trace.sample.rate=1 -Ddd.service=calendar -Ddd.env=dev -jar -Ddd.version=0.0.1 build/libs/calendar-0.0.1-SNAPSHOT.jar
```

Ou utilisez le script :

```sh
sh ./scripts/gradle_instrumented_run.sh
```

{{% /tab %}}

{{< /tabs >}}


2. Envoyez une requête POST avec le paramètre `add_date` :

`curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'`
: `{"id":1,"description":"hello_again with date 2022-11-06"}`


3. Dans Trace Explorer, cliquez sur cette dernière trace `notes` pour voir une trace distribuée entre les deux services :

   {{< img src="tracing/guide/tutorials/tutorial-java-host-distributed.png" alt="Un graphique en flamme pour une trace distribuée." style="width:100%;" >}}

Notez que vous n'avez rien modifié dans l'application `notes`. Datadog instrumente automatiquement la bibliothèque `okHttp` utilisée pour effectuer l'appel HTTP de `notes` vers `calendar`, ainsi que la bibliothèque Jetty utilisée pour écouter les requêtes HTTP dans `notes` et `calendar`. Cela permet aux informations de trace d'être transmises d'une application à l'autre, capturant ainsi une trace distribuée.


## Dépannage {#troubleshooting}

Si vous ne recevez pas les traces comme prévu, activez le mode débogage pour le traceur Java. Lisez [Activer le mode débogage][13] pour en savoir plus.


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tracing/guide/#enabling-tracing-tutorials
[2]: /fr/tracing/trace_collection/dd_libraries/java/
[3]: /fr/account_management/api-app-keys/
[4]: /fr/tracing/trace_collection/compatibility/java/
[5]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[6]: /fr/getting_started/site/
[7]: https://www.baeldung.com/java-instrumentation
[8]: https://app.datadoghq.com/event/explorer
[9]: https://github.com/DataDog/apm-tutorial-java-host
[10]: /fr/getting_started/tagging/unified_service_tagging/#non-containerized-environment
[11]: https://app.datadoghq.com/apm/traces
[12]: /fr/tracing/trace_collection/custom_instrumentation/java/
[13]: /fr/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode
[14]: /fr/tracing/trace_collection/library_config/java/
[15]: /fr/tracing/trace_pipeline/ingestion_mechanisms/?tab=java