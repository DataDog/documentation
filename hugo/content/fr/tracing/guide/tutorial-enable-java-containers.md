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
  text: Dépôt de code source de la bibliothèque de traçage
title: Tutoriel - Activation du traçage pour une application Java et le Datadog Agent
  dans des Containers
---
## Présentation {#overview}

Ce tutoriel vous guide à travers les étapes d'activation du traçage pour une application Java d'exemple installée dans un conteneur. Dans ce scénario, le Datadog Agent est également installé dans un conteneur.

Pour d'autres scénarios, notamment l'application et l'Agent sur un host, l'application dans un conteneur et l'Agent sur un host, l'application et l'Agent sur une infrastructure cloud, ainsi que pour les applications écrites dans d'autres langages, consultez les autres [tutoriels d'activation du traçage][1].

Consultez [Tracing Java Applications][2] pour obtenir une documentation complète et générale sur la configuration du traçage pour Java.

### Prérequis {#prerequisites}

- Un compte Datadog et une [clé d'API d'organisation][3]
- Git
- Docker
- Curl

## Installez l'exemple d'application Java conteneurisée {#install-the-sample-dockerized-java-application}

L'exemple de code pour ce tutoriel se trouve sur GitHub, à l'adresse [github.com/DataDog/apm-tutorial-java-host][9]. Pour commencer, clonez le dépôt :

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-java-host.git
{{< /code-block >}}

Le dépôt contient une application Java multi-service préconfigurée pour être exécutée dans des conteneurs Docker. L'exemple d'application est une application de notes basique avec une API REST pour ajouter et modifier des données. Les fichiers `docker-compose` YAML se trouvent dans le répertoire `docker`.

Ce tutoriel utilise le fichier `all-docker-compose.yaml`, qui crée des conteneurs à la fois pour l'application et pour le Datadog Agent.

Dans chacun des répertoires `notes` et `calendar`, il existe deux ensembles de Dockerfiles pour créer les applications, soit avec Maven, soit avec Gradle. Ce tutoriel utilise la compilation avec Maven, mais si vous connaissez mieux Gradle, vous pouvez l'utiliser à la place en modifiant les commandes de compilation en conséquence.

### Démarrage et test de l'exemple d'application {#starting-and-exercising-the-sample-application}

1. Créez le conteneur de l'application en exécutant la commande suivante depuis le répertoire `/docker` :

   {{< code-block lang="sh" >}}
docker-compose -f all-docker-compose.yaml build notes
{{< /code-block >}}

   Si la compilation reste bloquée, quittez avec `Ctrl+C` et relancez la commande.

2. Démarrez le conteneur :

   {{< code-block lang="sh" >}}
docker-compose -f all-docker-compose.yaml up notes
{{< /code-block >}}

   Vous pouvez vérifier qu'il est en cours d'exécution en affichant les conteneurs actifs avec la commande `docker ps`.

3. Ouvrez un autre terminal et envoyez des requêtes API pour tester l'application. L'application de notes est une API REST qui stocke les données dans une base de données H2 en mémoire exécutée dans le même conteneur. Envoyez-lui quelques commandes :

`curl localhost:8080/notes`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

### Arrêter l'application {#stop-the-application}

Une fois que vous avez vu l'application en cours d'exécution, arrêtez-la afin de pouvoir activer le traçage sur celle-ci.

1. Arrêtez les conteneurs :
   {{< code-block lang="sh" >}}
docker-compose -f all-docker-compose.yaml down
{{< /code-block >}}

2. Supprimez les conteneurs :
   {{< code-block lang="sh" >}}
docker-compose -f all-docker-compose.yaml rm
{{< /code-block >}}

## Activer le traçage {#enable-tracing}

Maintenant que vous disposez d'une application Java fonctionnelle, configurez-la pour activer le traçage.

1. Ajoutez le package de traçage Java à votre projet. Puisque l'Agent s'exécute dans un conteneur, il suffit de vérifier que les Dockerfiles sont correctement configurés ; vous n'avez rien à installer. Ouvrez le fichier `notes/dockerfile.notes.maven` et décommentez la ligne qui télécharge `dd-java-agent` :

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. Dans le même fichier `notes/dockerfile.notes.maven`, commentez la ligne `ENTRYPOINT` pour une exécution sans traçage. Décommentez ensuite la ligne `ENTRYPOINT`, qui exécute l'application avec le traçage activé :

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/notes-0.0.1-SNAPSHOT.jar"]
   ```

   Cela instrumente automatiquement l'application avec les services Datadog.

   <div class="alert alert-warning">Les options utilisées dans ces exemples de commandes, notamment le taux d'échantillonnage, ne conviennent pas nécessairement aux environnements autres que celui de ce tutoriel. Pour plus d'informations sur ce qu'il faut utiliser dans votre environnement réel, lisez <a href="#tracing-configuration">Configuration du traçage</a>.</div>

3. [Universal Service Tags][10] identifient les services tracés à travers différentes versions et environnements de déploiement afin qu'ils puissent être corrélés au sein de Datadog, et afin que vous puissiez les utiliser pour effectuer des recherches et des filtrages. Les trois variables d'environnement utilisées pour Unified Service Tagging sont `DD_SERVICE`, `DD_ENV` et `DD_VERSION`. Pour les applications déployées avec Docker, ces variables d'environnement peuvent être ajoutées dans le Dockerfile ou le fichier `docker-compose`.
   Pour ce tutoriel, ces variables d'environnement sont déjà définies dans le fichier `all-docker-compose.yaml` :

   ```yaml
     environment:
       - DD_SERVICE=notes
       - DD_ENV=dev
       - DD_VERSION=0.0.1
   ```

4. Vous pouvez également voir que les étiquettes Docker pour les mêmes valeurs de `service`, `env` et `version` des Universal Service Tags sont définies dans le Dockerfile. Cela vous permet également d'obtenir des métriques Docker une fois que votre application est en cours d'exécution.

   ```yaml
     labels:
       - com.datadoghq.tags.service="notes"
       - com.datadoghq.tags.env="dev"
       - com.datadoghq.tags.version="0.0.1"
   ```

## Ajouter le conteneur de l'Agent {#add-the-agent-container}

Ajoutez le Datadog Agent dans la section services de votre fichier `all-docker-compose.yaml` pour l'inclure dans la compilation :

1. Décommentez la configuration de l'Agent et spécifiez votre propre [clé d'API Datadog][3] et votre [site][6] :
   ```yaml
     datadog-agent:
       container_name: datadog-agent
       image: "registry.datadoghq.com/agent:latest"
       pid: host
       environment:
         - DD_API_KEY=<DD_API_KEY_HERE>
         - DD_SITE=datadoghq.com  # Default. Change to eu.datadoghq.com, us3.datadoghq.com, us5.datadoghq.com as appropriate for your org
         - DD_APM_ENABLED=true
         - DD_APM_NON_LOCAL_TRAFFIC=true
       volumes:
         - /var/run/docker.sock:/var/run/docker.sock
         - /proc/:/host/proc/:ro
         - /sys/fs/cgroup:/host/sys/fs/cgroup:ro
   ```

3. Décommentez les champs `depends_on` pour `datadog-agent` dans le conteneur `notes`.

2. Observez que dans la section du service `notes`, la variable d'environnement `DD_AGENT_HOST` est définie sur le nom de host du conteneur de l'Agent. Votre section de conteneur `notes` ressemble à ceci :
   ```yaml
   notes:
     container_name: notes
     restart: always
     build:
       context: ../
       dockerfile: notes/dockerfile.notes.maven
     ports:
       - 8080:8080
     labels:
       - com.datadoghq.tags.service="notes"
       - com.datadoghq.tags.env="dev"
       - com.datadoghq.tags.version="0.0.1"
     environment:
       - DD_SERVICE=notes
       - DD_ENV=dev
       - DD_VERSION=0.0.1
       - DD_AGENT_HOST=datadog-agent
     # - CALENDAR_HOST=calendar
     depends_on:
     # - calendar
       - datadog-agent
   ```
   Vous configurerez les sections et variables `calendar` plus tard dans ce tutoriel.


## Lancer les conteneurs pour observer le traçage automatique {#launch-the-containers-to-see-automatic-tracing}

Maintenant que le SDK est installé, redémarrez votre application et commencez à recevoir des traces. Exécutez les commandes suivantes :

```
docker-compose -f all-docker-compose.yaml build notes
docker-compose -f all-docker-compose.yaml up notes
```

Vous pouvez vérifier que l'Agent fonctionne en observant la sortie continue dans le terminal, ou en ouvrant l'[Events Explorer][8] dans Datadog et en consultant l'événement de démarrage de l'Agent :

{{< img src="tracing/guide/tutorials/tutorial-python-container-agent-start-event.png" alt="Événement de démarrage de l'Agent affiché dans l'Events Explorer" style="width:100%;" >}}

Une fois l'application en cours d'exécution, envoyez-lui quelques requêtes curl :

`curl localhost:8080/notes`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

Patientez quelques instants et accédez à [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11] dans Datadog, où vous pouvez voir une liste de traces correspondant à vos appels d'API :

{{< img src="tracing/guide/tutorials/tutorial-java-container-traces2.png" alt="Traces de l'application exemple dans APM Trace Explorer" style="width:100%;" >}}

`h2` est la base de données en mémoire intégrée pour ce tutoriel, et `notes` est l'application Spring Boot. La liste des traces affiche tous les spans, leur heure de début, la ressource suivie avec chaque span et la durée de l'opération.

Si vous ne voyez pas de traces après plusieurs minutes, effacez tout filtre dans le champ Traces Search (il peut filtrer sur une variable d'environnement telle que `ENV` que vous n'utilisez pas).

### Examiner une trace {#examine-a-trace}

Sur la page Traces, cliquez sur une trace `POST /notes` pour voir un graphique en flamme qui montre combien de temps a duré chaque span et quels autres spans se sont produits avant la fin d'un span. La barre en haut du graphique est le span que vous avez sélectionné sur l'écran précédent (dans ce cas, le point d'entrée initial dans l'application de notes).

La largeur d'une barre indique le temps nécessaire pour terminer l'opération. Une barre à un niveau inférieur représente un span qui se termine pendant la durée de vie d'une barre à un niveau supérieur.

Le graphique en flamme pour une trace `POST` ressemble à ceci :

{{< img src="tracing/guide/tutorials/tutorial-java-container-post-flame.png" alt="Un graphique en flamme pour une trace POST." style="width:100%;" >}}

Une `GET /notes` trace ressemble à ceci :

{{< img src="tracing/guide/tutorials/tutorial-java-container-get-flame.png" alt="Un graphique en flamme pour une trace GET." style="width:100%;" >}}

### Configuration du traçage {#tracing-configuration}

Le SDK Java utilise l'agent intégré et la prise en charge de la surveillance de Java. L'indicateur `-javaagent:../dd-java-agent.jar` dans le Dockerfile indique à la JVM où trouver le SDK Java afin qu'il puisse s'exécuter en tant qu'Agent Java. Apprenez-en davantage sur les Agents Java sur [https://www.baeldung.com/java-instrumentation][7].

L'indicateur `dd.trace.sample.rate` définit le taux d'échantillonnage pour cette application. La commande ENTRYPOINT dans le Dockerfile définit sa valeur sur `1`, ce qui signifie que 100 % de toutes les requêtes adressées au service `notes` sont envoyées au backend Datadog pour analyse et affichage. Pour une application de test à faible volume, cela convient. N'utilisez pas ce réglage en production ni dans un environnement à fort volume, car il génère un très grand volume de données. Au lieu de cela, échantillonnez certaines de vos requêtes. Choisissez une valeur comprise entre 0 et 1. Par exemple, `-Ddd.trace.sample.rate=0.1` envoie des traces pour 10 % de vos requêtes à Datadog. Pour en savoir plus, consultez les [paramètres de configuration du traçage][14] et les [mécanismes d'échantillonnage][15].

Notez que l'indicateur de taux d'échantillonnage dans la commande apparaît _avant_ l'indicateur `-jar`. En effet, il s'agit d'un paramètre de la machine virtuelle Java, et non de votre application. Assurez-vous, lorsque vous ajoutez l'Agent Java à votre application, de spécifier l'indicateur au bon endroit.

## Ajouter une instrumentation manuelle à l'application Java {#add-manual-instrumentation-to-the-java-application}

L'instrumentation automatique est pratique, mais vous souhaitez parfois des spans plus précis. L'API Java DD Trace de Datadog vous permet de spécifier des spans dans votre code à l'aide d'annotations ou de code.

Les étapes suivantes vous guident dans l'ajout d'annotations au code pour tracer quelques méthodes d'exemple.

1. Ouvrez `/notes/src/main/java/com/datadog/example/notes/NotesHelper.java`. Cet exemple contient déjà du code commenté qui illustre les différentes manières de configurer le traçage personnalisé dans le code.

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

3. Décommentez les lignes qui tracent manuellement les deux processus publics. Celles-ci illustrent l'utilisation des annotations `@Trace` pour spécifier des aspects tels que `operationName` et `resourceName` dans une trace :
   ```java
   @Trace(operationName = "traceMethod1", resourceName = "NotesHelper.doLongRunningProcess")
   // ...
   @Trace(operationName = "traceMethod2", resourceName = "NotesHelper.anotherProcess")
   ```

4. Vous pouvez également créer un span distinct pour un bloc de code spécifique dans l'application. Ajoutez au span des tags indiquant le nom du service et de la ressource, ainsi que des tags de gestion des erreurs. Ces tags génèrent un graphique en flamme affichant le span et les métriques dans les visualisations Datadog. Décommentez les lignes qui tracent manuellement la méthode privée :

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
   Ainsi que les lignes qui définissent des tags sur les erreurs :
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

5. Mettez à jour votre build Maven en ouvrant `notes/pom.xml` et en décommentant les lignes configurant les dépendances pour le traçage manuel. La bibliothèque `dd-trace-api` est utilisée pour les annotations `@Trace`, et `opentracing-util` et `opentracing-api` sont utilisés pour la création manuelle de spans.

6. Reconstruisez les conteneurs :

   ```sh
   docker-compose -f all-docker-compose.yaml build notes
   docker-compose -f all-docker-compose.yaml up notes
   ```

7. Renvoyez quelques requêtes HTTP, notamment des requêtes `GET`.
8. Dans Trace Explorer, cliquez sur l'une des nouvelles requêtes `GET` et observez un graphique en flamme comme celui-ci :

   {{< img src="tracing/guide/tutorials/tutorial-java-container-custom-flame.png" alt="Un graphique en flamme pour une trace GET avec instrumentation personnalisée." style="width:100%;" >}}

   Notez le niveau de détail plus élevé dans la trace de pile maintenant que la fonction `getAll` dispose d'un traçage personnalisé.

   Le `privateMethod` autour duquel vous avez créé un span manuel apparaît désormais comme un bloc distinct des autres appels et est mis en évidence par une couleur différente. Les autres méthodes où vous avez utilisé l'annotation `@Trace` apparaissent dans le même service et avec la même couleur que la requête `GET`, qui est l'application `notes`. L'instrumentation personnalisée est utile lorsque certaines parties clés du code doivent être mises en évidence et surveillées.

Pour plus d'informations, consultez [Instrumentation personnalisée][12].

## Ajouter une seconde application pour voir les traces distribuées {#add-a-second-application-to-see-distributed-traces}

Tracer une seule application est un excellent début, mais la véritable valeur du traçage réside dans la visualisation du flux des requêtes à travers vos services. C'est ce qu'on appelle le _traçage distribué_.

Le projet d'exemple inclut une seconde application appelée `calendar` qui renvoie une date aléatoire à chaque invocation. L'endpoint `POST` dans l'application Notes possède un second paramètre de requête nommé `add_date`. Lorsqu'il est défini sur `y`, Notes appelle l'application de calendrier pour obtenir une date à ajouter à la note.

1. Configurez l'application de calendrier pour le traçage en ajoutant `dd-java-agent` à la commande de démarrage dans le Dockerfile, comme vous l'avez fait précédemment pour l'application Notes. Ouvrez `calendar/Dockerfile.calendar.maven` et constatez qu'il télécharge déjà `dd-java-agent` :

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. Dans le même fichier `calendar/dockerfile.calendar.maven`, commentez la ligne `ENTRYPOINT` pour une exécution sans traçage. Décommentez ensuite la ligne `ENTRYPOINT`, qui exécute l'application avec le traçage activé :

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/calendar-0.0.1-SNAPSHOT.jar"]
   ```

   <div class="alert alert-warning">Encore une fois, les indicateurs, en particulier le taux d'échantillonnage, ne sont pas nécessairement appropriés pour des environnements en dehors de ce tutoriel. Pour plus d'informations sur ce qu'il faut utiliser dans votre environnement réel, lisez <a href="#tracing-configuration">Configuration du traçage</a>.</div>

3. Ouvrez `docker/all-docker-compose.yaml` et décommentez les variables d'environnement pour le service `calendar` afin de configurer le host de l'Agent et les balises de service unifiées pour l'application et pour Docker :

   ```yaml
     calendar:
       container_name: calendar
       restart: always
       build:
         context: ../
         dockerfile: calendar/dockerfile.calendar.maven
       labels:
         - com.datadoghq.tags.service="calendar"
         - com.datadoghq.tags.env="dev"
         - com.datadoghq.tags.version="0.0.1"
       environment:
         - DD_SERVICE=calendar
         - DD_ENV=dev
         - DD_VERSION=0.0.1
         - DD_AGENT_HOST=datadog-agent
      ports:
        - 9090:9090
      depends_on:
        - datadog-agent
   ```

4. Dans la section du service `notes`, décommentez la variable d'environnement `CALENDAR_HOST` et l'entrée `calendar` dans `depends_on` pour établir les connexions nécessaires entre les deux applications :

   ```yaml
     notes:
     ...
       environment:
         - DD_SERVICE=notes
         - DD_ENV=dev
         - DD_VERSION=0.0.1
         - DD_AGENT_HOST=datadog-agent
         - CALENDAR_HOST=calendar
       depends_on:
         - calendar
         - datadog-agent
   ```

5. Construisez l'application multiservice en redémarrant les conteneurs. Tout d'abord, arrêtez tous les conteneurs en cours d'exécution :
   ```
   docker-compose -f all-docker-compose.yaml down
   ```

   Exécutez ensuite les commandes suivantes pour les démarrer :
   ```
   docker-compose -f all-docker-compose.yaml build
   docker-compose -f all-docker-compose.yaml up
   ```

6. Une fois tous les conteneurs opérationnels, envoyez une requête POST avec le paramètre `add_date` :

`curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'`
: `{"id":1,"description":"hello_again with date 2022-11-06"}`


7. Dans Trace Explorer, cliquez sur la trace la plus récente pour voir une trace distribuée entre les deux services :

   {{< img src="tracing/guide/tutorials/tutorial-java-container-distributed.png" alt="Un graphique en flamme pour une trace distribuée." style="width:100%;" >}}

Notez que vous n'avez rien modifié dans l'application `notes`. Datadog instrumente automatiquement à la fois la bibliothèque `okHttp` utilisée pour effectuer l'appel HTTP de `notes` vers `calendar` et la bibliothèque Jetty utilisée pour écouter les requêtes HTTP dans `notes` et `calendar`. Cela permet de transmettre les informations de trace d'une application à l'autre et de capturer ainsi une trace distribuée.

## Dépannage {#troubleshooting}

Si vous ne recevez pas les traces comme prévu, configurez le mode débogage pour le traceur Java. Lisez [Activer le mode débogage][13] pour en savoir plus.
## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tracing/guide/#enabling-tracing-tutorials
[2]: /fr/tracing/trace_collection/dd_libraries/java/
[3]: /fr/account_management/api-app-keys/
[4]: /fr/tracing/trace_collection/compatibility/java/
[6]: /fr/getting_started/site/
[8]: https://app.datadoghq.com/event/explorer
[7]: https://www.baeldung.com/java-instrumentation
[9]: https://github.com/DataDog/apm-tutorial-java-host
[10]: /fr/getting_started/tagging/unified_service_tagging/
[11]: https://app.datadoghq.com/apm/traces
[12]: /fr/tracing/trace_collection/custom_instrumentation/java/
[13]: /fr/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode
[14]: /fr/tracing/trace_collection/library_config/java/
[15]: /fr/tracing/trace_pipeline/ingestion_mechanisms/?tab=java