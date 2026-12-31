---
description: Tutoriel étape par étape pour activer le traçage distribué d'une application
  Java conteneurisée avec le Datadog Agent sur le host.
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
  text: Dépôt du code open source de la bibliothèque de traçage
title: Tutoriel - Activation du traçage pour une application Java dans un conteneur
  et un Agent sur un host
---
## Présentation {#overview}

Ce tutoriel vous guide à travers les étapes permettant d'activer le traçage d'une application Java de démonstration installée dans un conteneur. Dans ce scénario, le Datadog Agent est installé sur un host.

Pour d'autres scénarios, notamment l'application et l'Agent sur un host, l'application et l'Agent dans des conteneurs ou une infrastructure cloud, ainsi que les applications écrites dans d'autres langages, consultez les autres [tutoriels d'activation du traçage][1].

Consultez [Traçage d'applications Java][2] pour obtenir une documentation complète et générale sur la configuration du traçage pour Java.

### Prérequis {#prerequisites}

- Un compte Datadog et une [clé d'API d'organisation][3]
- Git
- Docker version 20.10 ou ultérieure
- Curl

## Installer l'Agent {#install-the-agent}

Si vous n'avez pas installé le Datadog Agent sur votre machine, installez-le maintenant.

1. Accédez à [{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Agent{{< /ui >}}][5] et sélectionnez votre système d'exploitation. Par exemple, sur la plupart des plateformes Linux, vous pouvez installer l'Agent en exécutant le script suivant, en remplaçant `<YOUR_API_KEY>` par votre [clé d'API Datadog][3] :

   {{< code-block lang="shell" >}}
DD_AGENT_MAJOR_VERSION=7 DD_API_KEY=<YOUR_API_KEY> DD_SITE="datadoghq.com" bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
   {{< /code-block >}}

   Pour envoyer des données vers un site Datadog autre que `datadoghq.com`, remplacez la variable d'environnement `DD_SITE` par [votre site Datadog][6].

2. Assurez-vous que votre Agent est configuré pour recevoir des données de trace depuis des conteneurs. Ouvrez son [fichier de configuration][15] et assurez-vous que `apm_config:` n'est pas commenté, et que `apm_non_local_traffic` n'est pas commenté et est défini sur `true`.

3. Démarrez le service de l'Agent sur le host. La commande [dépend du système d'exploitation][14], par exemple :

   **MacOS** : `launchctl start com.datadoghq.agent`<br/>
   **Linux** : `sudo service datadog-agent start`

4. Vérifiez que l'Agent est en cours d'exécution et envoie des données à Datadog en accédant à [{{< ui >}}Events{{< /ui >}} > {{< ui >}}Explorer{{< /ui >}}][8], en filtrant éventuellement par la facette `Datadog` Source et en recherchant un événement qui confirme l'installation de l'Agent sur le host :

   {{< img src="tracing/guide/tutorials/tutorial-python-host-agent-verify.png" alt="Event Explorer affichant un message de Datadog indiquant que l'Agent a été installé sur un host." style="width:70%;" >}}

<div class="alert alert-info">Si après quelques minutes vous ne voyez pas votre host dans Datadog (sous {{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Host map{{< /ui >}}), assurez-vous d'avoir utilisé la clé d'API correcte pour votre organisation, disponible sur <a href="https://app.datadoghq.com/organization-settings/api-keys">{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}API Keys{{< /ui >}}</a>.</div>


## Installez l'exemple d'application Java conteneurisée avec Docker {#install-the-sample-dockerized-java-application}

L'exemple de code pour ce tutoriel se trouve sur GitHub à l'adresse [github.com/Datadog/apm-tutorial-java-host][9]. Pour commencer, clonez le dépôt :

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-java-host.git
{{< /code-block >}}

Le dépôt contient une application Java multiservice préconfigurée pour être exécutée dans des conteneurs Docker. L'exemple d'application est une application de notes basique avec une API REST pour ajouter et modifier des données.

Pour ce tutoriel, les fichiers `docker-compose` YAML se trouvent dans le dossier `apm-tutorial-java-host/docker`. Les instructions qui suivent supposent que votre Agent s'exécute sur un host Linux, et utilisent donc le fichier `service-docker-compose-linux.yaml`. Si votre Agent se trouve sur un host macOS ou Windows, suivez les mêmes instructions mais utilisez le fichier `service-docker-compose.yaml` à la place. Le fichier Linux contient des paramètres Docker spécifiques à Linux qui sont décrits dans les commentaires du fichier.

Dans chacun des répertoires `notes` et `calendar`, il existe deux ensembles de Dockerfiles pour créer les applications, soit avec Maven, soit avec Gradle. Ce tutoriel utilise la compilation avec Maven, mais si vous êtes plus familier avec Gradle, vous pouvez l'utiliser à la place en modifiant les commandes de compilation en conséquence.

### Démarrage et test de l'exemple d'application {#starting-and-exercising-the-sample-application}

1. Construisez le conteneur de l'application en exécutant la commande suivante depuis le répertoire `/docker` :

   {{< code-block lang="sh" >}}
docker-compose -f service-docker-compose-linux.yaml build notes
{{< /code-block >}}

2. Démarrez le conteneur :

   {{< code-block lang="sh" >}}
docker-compose -f service-docker-compose-linux.yaml up notes
{{< /code-block >}}

   Vous pouvez vérifier qu'il est en cours d'exécution en affichant les conteneurs avec la commande `docker ps`.

3. Ouvrez un autre terminal et envoyez des requêtes API pour tester l'application. L'application `notes` est une API REST qui stocke les données dans une base de données H2 en mémoire s'exécutant dans le même conteneur. Envoyez-lui quelques commandes :

`curl 'localhost:8080/notes'`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

### Arrêter l'application {#stop-the-application}

Une fois que vous avez vu l'application s'exécuter, arrêtez-la afin de pouvoir activer le traçage.

1. Arrêtez les conteneurs :
   {{< code-block lang="sh" >}}
docker-compose -f service-docker-compose-linux.yaml down
{{< /code-block >}}

2. Supprimez les conteneurs :
   {{< code-block lang="sh" >}}
docker-compose -f service-docker-compose-linux.yaml rm
{{< /code-block >}}

## Activer le traçage {#enable-tracing}

Maintenant que vous disposez d'une application Java fonctionnelle, configurez-la pour activer le traçage.

1. Ajoutez le package de traçage Java à votre projet. Ouvrez le fichier `notes/dockerfile.notes.maven` et décommentez la ligne qui télécharge `dd-java-agent` :

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. Dans le même fichier `notes/dockerfile.notes.maven`, commentez la ligne `ENTRYPOINT` pour une exécution sans traçage. Décommentez ensuite la ligne `ENTRYPOINT`, qui exécute l'application avec le traçage activé :

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/notes-0.0.1-SNAPSHOT.jar"]
   ```

   Cela instrumente automatiquement l'application avec les services Datadog.

   <div class="alert alert-danger">Les indicateurs de ces exemples de commandes, en particulier le taux d'échantillonnage, ne sont pas nécessairement appropriés pour des environnements en dehors de ce tutoriel. Pour savoir quels paramètres utiliser dans votre environnement, consultez <a href="#tracing-configuration">Configuration du traçage</a>.</div>

3. [Universal Service Tags][10] identifient les services tracés dans différentes versions et différents environnements de déploiement, ce qui permet de les corréler dans Datadog et de les utiliser pour effectuer des recherches et des filtrages. Les trois variables d'environnement utilisées pour Unified Service Tagging sont `DD_SERVICE`, `DD_ENV` et `DD_VERSION`. Pour les applications déployées avec Docker, ces variables d'environnement peuvent être ajoutées dans le Dockerfile ou le fichier `docker-compose`.
   Pour ce tutoriel, le fichier `service-docker-compose-linux.yaml` définit déjà ces variables d'environnement :

   ```yaml
     environment:
       - DD_SERVICE=notes
       - DD_ENV=dev
       - DD_VERSION=0.0.1
   ```

4. Vous pouvez également constater que les étiquettes Docker pour les mêmes valeurs de `service`, `env` et `version` des Universal Service Tags sont définies dans le Dockerfile. Cela vous permet également d'obtenir des métriques Docker une fois que votre application est en cours d'exécution.

   ```yaml
     labels:
       - com.datadoghq.tags.service="notes"
       - com.datadoghq.tags.env="dev"
       - com.datadoghq.tags.version="0.0.1"
   ```

## Configurer le conteneur pour envoyer des traces à l'Agent {#configure-the-container-to-send-traces-to-the-agent}

1. Ouvrez le fichier compose pour les conteneurs, `docker/service-docker-compose-linux.yaml`.

2. Dans la section du conteneur `notes`, ajoutez la variable d'environnement `DD_AGENT_HOST` et indiquez le nom de host de l'Agent. Pour Docker 20.10 et les versions ultérieures, utilisez `host.docker.internal` pour indiquer qu'il s'agit du host qui exécute également Docker :
   ```yaml
       environment:
        - DD_AGENT_HOST=host.docker.internal
   ```
   Si votre version de Docker est antérieure à 20.10, exécutez la commande suivante et utilisez l'adresse IP renvoyée partout où `host.docker.internal` est configuré :
   ```sh
   docker network inspect bridge --format='{{(index .IPAM.Config 0).Gateway}}'
   ```

3. **On Linux**: Observe that the YAML also specifies an `extra_hosts`, which allows communication on Docker's internal network. If your Docker is older than 20.10, remove this `extra_hosts` configuration line.

The `notes` section of your compose file should look something like this:

   ```yaml
     notes:
       container_name: notes
       restart: always
       build:
         context: ../
         dockerfile: notes/dockerfile.notes.maven
       ports:
         - 8080:8080
       extra_hosts:                             # Linux only
         - "host.docker.internal:host-gateway"  # Linux only
       labels:
         - com.datadoghq.tags.service="notes"
         - com.datadoghq.tags.env="dev"
         - com.datadoghq.tags.version="0.0.1"
       environment:
         - DD_SERVICE=notes
         - DD_ENV=dev
         - DD_VERSION=0.0.1
         - DD_AGENT_HOST=host.docker.internal
   ```

## Lancer les conteneurs pour voir le traçage automatique {#launch-the-containers-to-see-automatic-tracing}

Maintenant que le SDK est installé et que l'Agent est en cours d'exécution, redémarrez votre application pour commencer à recevoir des traces. Exécutez les commandes suivantes :

```
docker-compose -f service-docker-compose.yaml build notes
docker-compose -f service-docker-compose.yaml up notes
```

Une fois l'application lancée, envoyez-lui quelques requêtes curl :

`curl localhost:8080/notes`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

Attendez quelques instants et accédez à [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11] dans Datadog, où vous pouvez voir une liste de traces correspondant à vos appels API :

{{< img src="tracing/guide/tutorials/tutorial-java-container-traces2.png" alt="Traces de l'application exemple dans APM Trace Explorer" style="width:100%;" >}}

`h2` est la base de données en mémoire intégrée pour ce tutoriel, et `notes` est l'application Spring Boot. La liste des traces affiche tous les spans, leur heure de début, la ressource suivie par le span et sa durée.

Si vous ne voyez pas de traces après quelques minutes, vérifiez que l'Agent est en cours d'exécution. Effacez tout filtre dans le champ Traces Search (il filtre parfois sur une variable d'environnement telle que `ENV` que vous n'utilisez pas).

### Examiner une trace {#examine-a-trace}

Sur la page Traces, cliquez sur une trace `POST /notes` pour voir un graphique en flammes qui montre la durée de chaque span et quels autres spans se sont produits avant qu'un span ne soit terminé. La barre en haut du graphique est le span que vous avez sélectionné sur l'écran précédent (dans ce cas, le point d'entrée initial dans l'application de notes).

La largeur d'une barre indique le temps nécessaire à son exécution. Une barre à une profondeur inférieure représente un span qui se termine pendant la durée de vie d'une barre à une profondeur supérieure.

Le graphique en flammes pour une trace `POST` ressemble à ceci :

{{< img src="tracing/guide/tutorials/tutorial-java-container-post-flame.png" alt="Un graphique en flammes pour une trace POST." style="width:100%;" >}}

Une trace `GET /notes` ressemble à ceci :

{{< img src="tracing/guide/tutorials/tutorial-java-container-get-flame.png" alt="Un graphique en flammes pour une trace GET." style="width:100%;" >}}

### Configuration du traçage {#tracing-configuration}

Le SDK Java utilise les fonctionnalités intégrées de Java pour les agents et la surveillance. L'indicateur `-javaagent:../dd-java-agent.jar` dans le Dockerfile indique à la JVM où trouver le SDK Java afin qu'il puisse s'exécuter en tant qu'Agent Java. Pour en savoir plus sur les Agents Java, consultez [https://www.baeldung.com/java-instrumentation][7].

L'indicateur `dd.trace.sample.rate` définit le taux d'échantillonnage pour cette application. La commande ENTRYPOINT dans le Dockerfile définit sa valeur sur `1`, ce qui signifie que 100 % de toutes les requêtes adressées au service `notes` sont envoyées au backend Datadog pour analyse et affichage. Pour une application de test à faible volume, cela convient. Ne faites pas cela en production ou dans un environnement à fort trafic, car cela entraîne un volume de données très important. Au lieu de cela, échantillonnez certaines de vos requêtes. Choisissez une valeur comprise entre 0 et 1. Par exemple, `-Ddd.trace.sample.rate=0.1` envoie des traces pour 10 % de vos requêtes à Datadog. Pour en savoir plus, consultez les [paramètres de configuration du traçage][17] et les [mécanismes d'échantillonnage][16].

Notez que l'indicateur de taux d'échantillonnage dans la commande apparaît _avant_ l'indicateur `-jar`. C'est parce qu'il s'agit d'un paramètre pour la machine virtuelle Java, et non pour votre application. Assurez-vous, lorsque vous ajoutez l'Agent Java à votre application, de spécifier l'indicateur au bon endroit.


## Ajouter une instrumentation manuelle à l'application Java {#add-manual-instrumentation-to-the-java-application}

L'instrumentation automatique est pratique, mais vous souhaitez parfois des spans plus précis. L'API Java DD Trace de Datadog vous permet de spécifier des spans dans votre code à l'aide d'annotations ou de code.

Les étapes suivantes vous guident dans l'ajout d'annotations au code pour tracer quelques méthodes données en exemple.

1. Ouvrez `/notes/src/main/java/com/datadog/example/notes/NotesHelper.java`. Cet exemple contient déjà du code commenté qui illustre les différentes manières de configurer un traçage personnalisé dans le code.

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

3. Décommentez les lignes qui tracent manuellement les deux processus publics. Celles-ci démontrent l'utilisation des annotations `@Trace` pour spécifier des aspects tels que `operationName` et `resourceName` dans une trace :
   ```java
   @Trace(operationName = "traceMethod1", resourceName = "NotesHelper.doLongRunningProcess")
   // ...
   @Trace(operationName = "traceMethod2", resourceName = "NotesHelper.anotherProcess")
   ```

4. Vous pouvez également créer un span distinct pour un bloc de code spécifique dans l'application. Au sein du span, ajoutez des balises de nom de service et de ressource ainsi que des balises de gestion des erreurs. Ces balises génèrent un graphique en flammes affichant le span et les métriques dans les visualisations Datadog. Décommentez les lignes qui tracent manuellement la méthode privée :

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

5. Mettez à jour votre build Maven en ouvrant `notes/pom.xml` et en décommentant les lignes configurant les dépendances pour le traçage manuel. La bibliothèque `dd-trace-api` est utilisée pour les annotations `@Trace`, et `opentracing-util` et `opentracing-api` sont utilisées pour la création manuelle de spans.

6. Reconstruisez les conteneurs (sur Linux, utilisez `service-docker-compose-linux.yaml`) :

   ```sh
   docker-compose -f service-docker-compose.yaml build notes
   docker-compose -f service-docker-compose.yaml up notes
   ```

7. Renvoyez quelques requêtes HTTP, en particulier certaines requêtes `GET`.
5. Dans Trace Explorer, cliquez sur l'une des nouvelles requêtes `GET` et observez un graphique en flammes comme celui-ci :

   {{< img src="tracing/guide/tutorials/tutorial-java-container-custom-flame.png" alt="Un graphique en flammes pour une trace GET avec instrumentation personnalisée." style="width:100%;" >}}

   Notez le niveau de détail plus élevé dans la trace de pile maintenant que la fonction `getAll` dispose d'un traçage personnalisé.

Pour plus d'informations, lisez [Custom Instrumentation][12].

## Ajouter une seconde application pour voir les traces distribuées {#add-a-second-application-to-see-distributed-traces}

Le traçage d'une seule application est un excellent début, mais la véritable valeur du traçage réside dans la visualisation du flux des requêtes à travers vos services. C'est ce qu'on appelle _le traçage distribué_.

Le projet exemple inclut une seconde application appelée `calendar` qui renvoie une date aléatoire à chaque fois qu'elle est invoquée. L'endpoint `POST` dans l'application Notes possède un second paramètre de requête nommé `add_date`. Lorsqu'il est défini sur `y`, Notes appelle l'application calendrier pour obtenir une date à ajouter à la note.

1. Configurez l'application calendrier pour le traçage en ajoutant `dd-java-agent` à la commande de démarrage dans le Dockerfile, comme vous l'avez fait précédemment pour l'application notes. Ouvrez `calendar/Dockerfile.calendar.maven` et constatez qu'il télécharge déjà `dd-java-agent` :
   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. Dans le même fichier `calendar/dockerfile.calendar.maven`, commentez la ligne `ENTRYPOINT` pour une exécution sans traçage. Décommentez ensuite la ligne `ENTRYPOINT`, qui exécute l'application avec le traçage activé :

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/calendar-0.0.1-SNAPSHOT.jar"]
   ```

   <div class="alert alert-danger">Encore une fois, les indicateurs, en particulier le taux d'échantillonnage, ne sont pas nécessairement appropriés pour des environnements en dehors de ce tutoriel. Pour plus d'informations sur ce qu'il faut utiliser dans votre environnement réel, lisez <a href="#tracing-configuration">Configuration du traçage</a>.</div>

3. Ouvrez `docker/service-docker-compose-linux.yaml` et décommentez les variables d'environnement pour le service `calendar` afin de configurer le host de l'Agent et les balises de service unifiées pour l'application et pour Docker. Comme vous l'avez fait avec le conteneur `notes`, définissez la valeur `DD_AGENT_HOST` pour qu'elle corresponde à ce que votre Docker exige, et supprimez `extra_hosts` si vous n'êtes pas sous Linux :

   ```yaml
     calendar:
       container_name: calendar
       restart: always
       build:
         context: ../
         dockerfile: calendar/dockerfile.calendar.maven
       ports:
         - 9090:9090
       labels:
         - com.datadoghq.tags.service="calendar"
         - com.datadoghq.tags.env="dev"
         - com.datadoghq.tags.version="0.0.1"
       environment:
         - DD_SERVICE=calendar
         - DD_ENV=dev
         - DD_VERSION=0.0.1
         - DD_AGENT_HOST=host.docker.internal
       extra_hosts:                            # Linux only
         - "host.docker.internal:host-gateway" # Linux only
   ```

4. Dans la section du service `notes`, décommentez la variable d'environnement `CALENDAR_HOST` et l'entrée `calendar` dans `depends_on` pour établir les connexions nécessaires entre les deux applications :

   ```yaml
     notes:
     ...
       environment:
         - DD_SERVICE=notes
         - DD_ENV=dev
         - DD_VERSION=0.0.1
         - DD_AGENT_HOST=host.docker.internal
         - CALENDAR_HOST=calendar
       depends_on:
         - calendar
   ```

5. Construisez l'application multi-services en redémarrant les conteneurs. Tout d'abord, arrêtez tous les conteneurs en cours d'exécution :
   ```
   docker-compose -f service-docker-compose-linux.yaml down
   ```

   Ensuite, exécutez les commandes suivantes pour les démarrer :
   ```
   docker-compose -f service-docker-compose-linux.yaml build
   docker-compose -f service-docker-compose-linux.yaml up

   ```

6. Envoyez une requête POST avec le paramètre `add_date` :

`curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'`
: `{"id":1,"description":"hello_again with date 2022-11-06"}`


7. Dans le Trace Explorer, cliquez sur cette dernière trace pour voir une trace distribuée entre les deux services :

   {{< img src="tracing/guide/tutorials/tutorial-java-container-distributed.png" alt="Un graphique en flammes pour une trace distribuée." style="width:100%;" >}}

Notez que vous n'avez rien modifié dans l'application `notes`. Datadog instrumente automatiquement à la fois la bibliothèque `okHttp` utilisée pour effectuer l'appel HTTP de `notes` vers `calendar`, et la bibliothèque Jetty utilisée pour écouter les requêtes HTTP dans `notes` et `calendar`. Cela permet de transmettre les informations de trace d'une application à l'autre et de capturer une trace distribuée.

## Dépannage {#troubleshooting}

Si vous ne recevez pas les traces comme prévu, configurez le mode débogage pour le traceur Java. Lisez [Activer le mode débogage][13] pour en savoir plus.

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
[10]: /fr/getting_started/tagging/unified_service_tagging/
[11]: https://app.datadoghq.com/apm/traces
[12]: /fr/tracing/trace_collection/custom_instrumentation/java/
[13]: /fr/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode
[14]: /fr/agent/configuration/agent-commands/?tab=agentv6v7#start-the-agent
[15]: /fr/agent/configuration/agent-configuration-files/?tab=agentv6v7
[16]: /fr/tracing/trace_pipeline/ingestion_mechanisms/?tab=java
[17]: /fr/tracing/trace_collection/library_config/java/