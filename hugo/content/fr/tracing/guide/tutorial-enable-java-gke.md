---
description: Tutoriel étape par étape pour activer le traçage distribué d'une application
  Java déployée sur Google Kubernetes Engine avec Datadog APM.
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
title: Tutoriel - Activer le traçage pour une application Java sur Google Kubernetes
  Engine
---
## Présentation {#overview}

Ce tutoriel vous guide à travers les étapes permettant d'activer le traçage sur un exemple d'application Java installée dans un cluster sur Google Kubernetes Engine (GKE). Dans ce scénario, le Datadog Agent est également installé dans le cluster.

Pour d'autres scénarios, notamment sur un host, dans un conteneur, sur une autre infrastructure cloud et pour des applications écrites dans d'autres langages, consultez les autres [tutoriels d'activation du traçage][1].

Consultez [Tracing Java Applications][2] pour une documentation générale et complète sur la configuration du traçage pour Java.

### Prérequis {#prerequisites}

- Un compte Datadog et une [clé d'API d'organisation][3]
- Git
- Kubectl
- GCloud - Définissez la variable d'environnement `USE_GKE_GCLOUD_AUTH_PLUGIN` et configurez des propriétés supplémentaires pour votre projet GCloud en exécutant ces commandes :
  {{< code-block lang="sh" >}}
export USE_GKE_GCLOUD_AUTH_PLUGIN=True
gcloud config set project <PROJECT_NAME>
gcloud config set compute/zone <COMPUTE_ZONE>
gcloud config set compute/region <COMPUTE_REGION>{{< /code-block >}}
- Helm - Installez en exécutant ces commandes :
  {{< code-block lang="sh" >}}
curl -fsSL -o get_helm.sh https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3
chmod 700 get_helm.sh
./get_helm.sh{{< /code-block >}}
  Configurez Helm en exécutant ces commandes :
  {{< code-block lang="sh" >}}
helm repo add datadog-crds https://helm.datadoghq.com
helm repo add kube-state-metrics https://prometheus-community.github.io/helm-charts
helm repo add datadog https://helm.datadoghq.com
helm repo update{{< /code-block >}}

## Installez l'exemple d'application Java Kubernetes {#install-the-sample-kubernetes-java-application}

L'exemple de code pour ce tutoriel se trouve sur GitHub, à l'adresse [github.com/DataDog/apm-tutorial-java-host][9]. Pour commencer, clonez le dépôt :

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-java-host.git
{{< /code-block >}}

Le dépôt contient une application Java multi-services préconfigurée pour s'exécuter au sein d'un cluster Kubernetes. L'application exemple est une application de notes basique dotée d'une API REST pour ajouter et modifier des données. Les fichiers YAML `docker-compose` permettant de créer les conteneurs pour les pods Kubernetes se trouvent dans le répertoire `docker`. Ce tutoriel utilise le fichier `service-docker-compose-k8s.yaml`, qui génère des conteneurs pour l'application.

Dans chacun des répertoires `notes` et `calendar`, il existe deux ensembles de Dockerfiles pour générer les applications, soit avec Maven, soit avec Gradle. Ce tutoriel utilise la génération Maven, mais si vous êtes plus familier avec Gradle, vous pouvez l'utiliser à la place avec les modifications correspondantes apportées aux commandes de génération.

Les fichiers de configuration Kubernetes pour l'application `notes`, l'application `calendar` et le Datadog Agent se trouvent dans le répertoire `kubernetes`.

Le processus d'obtention de l'application exemple implique de générer les images à partir du dossier `docker`, de les envoyer vers un registre et de créer des ressources Kubernetes à partir du dossier `kubernetes`.

### Démarrage du cluster {#starting-the-cluster}

1. Si vous ne disposez pas déjà d'un cluster GKE que vous souhaitez réutiliser, créez-en un en exécutant la commande suivante, en remplaçant `<VARIABLES>` par les valeurs que vous souhaitez utiliser :

   {{< code-block lang="sh" >}}
gcloud container clusters create <CLUSTER_NAME> --num-nodes=1 --network=<NETWORK> --subnetwork=<SUBNETWORK>{{< /code-block >}}

   **Remarque** : Pour obtenir la liste des réseaux et sous-réseaux disponibles, utilisez la commande suivante :
   {{< code-block lang="sh" >}}
gcloud compute networks subnets list{{< /code-block >}}

2. Connectez-vous au cluster en exécutant :

   {{< code-block lang="sh" >}}
gcloud container clusters get-credentials <CLUSTER_NAME>
gcloud config set container/cluster <CLUSTER_NAME>{{< /code-block >}}

3. Pour faciliter la communication avec les applications qui seront déployées, [modifiez les règles de pare-feu du réseau][17] afin de vous assurer que le cluster GKE autorise le trafic TCP sur les ports `30080` et `30090`.

### Générer et envoyer l'image de l'application {#build-and-upload-the-application-image}

Si vous n'êtes pas familiarisé avec Google Container Registry (GCR), il peut être utile de lire le [Guide de démarrage rapide pour Container Registry][16].

Dans le répertoire `/docker` du projet exemple, exécutez les commandes suivantes :

1. Authentifiez-vous auprès de GCR en exécutant :
   {{< code-block lang="sh" >}}
gcloud auth configure-docker{{< /code-block >}}

2. Générez une image Docker pour l'application exemple, en ajustant le paramètre de plateforme pour qu'il corresponde au vôtre :
   {{< code-block lang="sh" >}}
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build notes{{< /code-block >}}

3. Taguez le conteneur avec la destination GCR :
   {{< code-block lang="sh" >}}
docker tag docker-notes:latest gcr.io/<PROJECT_ID>/notes-tutorial:notes{{< /code-block >}}

4. Envoyez le conteneur vers le registre GCR :
   {{< code-block lang="sh" >}}
docker push gcr.io/<PROJECT_ID>/notes-tutorial:notes{{< /code-block >}}

Votre application est conteneurisée et les clusters GKE peuvent la récupérer.

### Configurer l'application localement et la déployer {#configure-the-application-locally-and-deploy}

1. Ouvrez `kubernetes/notes-app.yaml` et mettez à jour l'entrée `image` avec l'URL de l'image GCR vers laquelle vous avez envoyé le conteneur à l'étape 4 ci-dessus :
   {{< code-block lang="yaml" >}}
    spec:
      containers:
        - name: notes-app
          image: gcr.io/<PROJECT_ID>/notes-tutorial:notes
          imagePullPolicy: Always
{{< /code-block >}}

2. Depuis le répertoire `/kubernetes`, exécutez la commande suivante pour déployer l'application `notes` :
   {{< code-block lang="sh" >}}
kubectl create -f notes-app.yaml{{< /code-block >}}

3. Pour tester l'application, vous devez connaître son adresse IP externe afin d'appeler son API REST. Tout d'abord, recherchez le pod `notes-app-deploy` dans la liste générée par la commande suivante, et notez son nœud :

   {{< code-block lang="sh" >}}
kubectl get pods -o wide{{< /code-block >}}

   {{< img src="tracing/guide/tutorials/tutorial-java-gke-pods.png" alt="Sortie de la commande kubectl affichant le pod notes-app-deploy et le nom du nœud associé" style="width:100%;" >}}

   Recherchez ensuite ce nom de nœud dans la sortie de la commande suivante, et notez la valeur de l'adresse IP externe :

      {{< code-block lang="sh" >}}
kubectl get nodes -o wide{{< /code-block >}}

   {{< img src="tracing/guide/tutorials/tutorial-java-gke-external-ip.png" alt="Sortie de la commande kubectl affichant la valeur de l'adresse IP externe pour le nœud" style="width:100%;" >}}

   Dans les exemples présentés, `notes-app` s'exécute sur le nœud `gke-java-tracing-gke-default-pool-ccbd5526-dd3d`, qui possède une adresse IP externe de `35.196.6.199`.

3. Ouvrez un autre terminal et envoyez des requêtes API pour tester l'application. L'application de notes est une API REST qui stocke les données dans une base de données H2 en mémoire s'exécutant dans le même conteneur. Envoyez-lui quelques commandes :

`curl '<EXTERNAL_IP>:30080/notes'`
: `[]`

`curl -X POST '<EXTERNAL_IP>:30080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl '<EXTERNAL_IP>:30080/notes?id=1'`
: `{"id":1,"description":"hello"}`

`curl '<EXTERNAL_IP>:30080/notes'`
: `[{"id":1,"description":"hello"}]`

4. Une fois que vous avez vu l'application s'exécuter, arrêtez-la afin de pouvoir activer le traçage sur celle-ci :
   {{< code-block lang="sh" >}}
kubectl delete -f notes-app.yaml{{< /code-block >}}

## Activer le traçage {#enable-tracing}

Maintenant que vous disposez d'une application Java fonctionnelle, configurez-la pour activer le traçage.

1. Ajoutez le package de traçage Java à votre projet. Comme l'Agent s'exécute dans un cluster GKE, assurez-vous que les Dockerfiles sont correctement configurés : vous n'avez rien à installer. Ouvrez le fichier `notes/dockerfile.notes.maven` et décommentez la ligne qui télécharge `dd-java-agent` :

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. Dans le même fichier `notes/dockerfile.notes.maven`, commentez la ligne `ENTRYPOINT`, qui permet d'exécuter l'application sans traçage. Décommentez ensuite la ligne `ENTRYPOINT`, qui exécute l'application avec le traçage activé :

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/notes-0.0.1-SNAPSHOT.jar"]
   ```

   Cela instrumente automatiquement l'application avec les services Datadog.

   <div class="alert alert-danger">Les options de ces exemples de commandes, en particulier le taux d'échantillonnage, ne sont pas nécessairement adaptées aux environnements autres que celui de ce tutoriel. Pour plus d'informations sur ce qu'il faut utiliser dans votre environnement réel, lisez <a href="#tracing-configuration">Configuration du traçage</a>.</div>

3. Les [Universal Service Tags][10] identifient les services tracés dans différentes versions et différents environnements de déploiement, ce qui permet de les mettre en relation dans Datadog et d'utiliser ces tags pour effectuer des recherches et appliquer des filtres. Les trois variables d'environnement utilisées pour Unified Service Tagging sont `DD_SERVICE`, `DD_ENV` et `DD_VERSION`. Pour les applications déployées avec Kubernetes, ces variables d'environnement peuvent être ajoutées dans le fichier YAML de déploiement, spécifiquement pour l'objet de déploiement, la spécification du pod et le modèle de conteneur de pod.

   Pour ce tutoriel, les variables d'environnement de l'application de notes sont déjà définies dans le fichier `kubernetes/notes-app.yaml` pour l'objet de déploiement, la spécification du pod et le modèle de conteneur du pod, par exemple :

   ```yaml
   ...
   spec:
     replicas: 1
     selector:
       matchLabels:
         name: notes-app-pod
         app: java-tutorial-app
     template:
       metadata:
         name: notes-app-pod
         labels:
           name: notes-app-pod
           app: java-tutorial-app
           tags.datadoghq.com/env: "dev"
           tags.datadoghq.com/service: "notes"
           tags.datadoghq.com/version: "0.0.1"
      ...
   ```

### Reconstruire et envoyer l'image de l'application {#rebuild-and-upload-the-application-image}

Reconstruisez l'image avec le traçage activé en utilisant les [mêmes étapes qu'auparavant](#build-and-upload-the-application-image) dans le répertoire `docker` :
{{< code-block lang="sh" >}}
gcloud auth configure-docker
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build notes
docker tag docker-notes:latest gcr.io/<PROJECT_ID>/notes-tutorial:notes
docker push gcr.io/<PROJECT_ID>/notes-tutorial:notes{{< /code-block >}}

Votre application avec le traçage activé est conteneurisée et disponible pour être extraite par les clusters GKE.

## Installer et exécuter l'Agent à l'aide de Helm {#install-and-run-the-agent-using-helm}

Ensuite, déployez l'Agent sur GKE pour collecter les données de trace de votre application instrumentée :

1. Ouvrez `kubernetes/datadog-values.yaml` pour consulter la configuration minimale requise pour l'Agent et l'APM sur GKE. Ce fichier de configuration est utilisé par la commande que vous exécutez ensuite.

2. Depuis le répertoire `/kubernetes`, exécutez la commande suivante en insérant votre clé d'API et le nom de votre cluster :
   {{< code-block lang="sh" >}}
helm upgrade -f datadog-values.yaml --install --debug latest --set datadog.apiKey=<DD_API_KEY> --set datadog.clusterName=<CLUSTER_NAME> --set datadog.site=datadoghq.com datadog/datadog{{< /code-block >}}

   Pour des déploiements plus sécurisés qui n'exposent pas la clé d'API, lisez [ce guide sur l'utilisation des secrets][18]. De plus, si vous utilisez un [site Datadog][6] autre que `us1`, remplacez `datadoghq.com` par votre site.
## Lancer l'application pour voir le traçage automatique {#launch-the-app-to-see-automatic-tracing}

En suivant [les mêmes étapes qu'auparavant](#configure-the-application-locally-and-deploy), déployez l'application `notes` avec `kubectl create -f notes-app.yaml` et trouvez l'adresse IP externe du nœud sur lequel elle s'exécute.

Exécutez quelques commandes curl pour tester l'application :

`curl '<EXTERNAL_IP>:30080/notes'`
: `[]`

`curl -X POST '<EXTERNAL_IP>:30080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl '<EXTERNAL_IP>:30080/notes?id=1'`
: `{"id":1,"description":"hello"}`

`curl '<EXTERNAL_IP>:30080/notes'`
: `[{"id":1,"description":"hello"}]`


Attendez quelques instants, puis accédez à [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11] dans Datadog, où vous pourrez voir une liste de traces correspondant à vos appels d'API :

{{< img src="tracing/guide/tutorials/tutorial-java-container-traces2.png" alt="Traces de l'application exemple dans APM Trace Explorer" style="width:100%;" >}}

`h2` est la base de données en mémoire intégrée pour ce tutoriel, et `notes` est l'application Spring Boot. La liste des traces affiche tous les spans, leur heure de début, la ressource suivie par chaque span et leur durée.

Si vous ne voyez pas de traces après plusieurs minutes, effacez tout filtre dans le champ Traces Search (il arrive que ce champ filtre sur une variable d'environnement telle que `ENV` que vous n'utilisez pas).

### Examiner une trace {#examine-a-trace}

Sur la page Traces, cliquez sur une trace `POST /notes` pour voir un graphique en flamme qui montre combien de temps a duré chaque span et quels autres spans se sont produits avant qu'un span ne se termine. La barre en haut du graphique correspond au span que vous avez sélectionné sur l'écran précédent (dans ce cas, le point d'entrée initial dans l'application de notes).

La largeur d'une barre indique le temps nécessaire à son exécution. Une barre à une profondeur inférieure représente un span qui se termine pendant la durée de vie d'une barre à une profondeur supérieure.

Le graphique en flammes pour une trace `POST` ressemble à ceci :

{{< img src="tracing/guide/tutorials/tutorial-java-container-post-flame.png" alt="Un graphique en flammes pour une trace POST." style="width:100%;" >}}

Une trace `GET /notes` ressemble à ceci :

{{< img src="tracing/guide/tutorials/tutorial-java-container-get-flame.png" alt="Un graphique en flammes pour une trace GET." style="width:100%;" >}}

### Configuration du traçage {#tracing-configuration}

Le SDK Java utilise l'agent intégré et la prise en charge de la surveillance de Java. L'indicateur `-javaagent:../dd-java-agent.jar` dans le Dockerfile indique à la JVM où trouver le SDK Java afin qu'il puisse s'exécuter en tant qu'Agent Java. Apprenez-en davantage sur les Agents Java sur [https://www.baeldung.com/java-instrumentation][7].

L'indicateur `dd.trace.sample.rate` définit le taux d'échantillonnage pour cette application. La commande ENTRYPOINT dans le Dockerfile définit sa valeur sur `1`, ce qui signifie que 100 % de toutes les requêtes adressées au service `notes` sont envoyées au backend Datadog pour analyse et affichage. Pour une application de test à faible volume, cela convient. Ne faites pas cela en production ou dans tout environnement à haut volume, car cela entraîne un très grand volume de données. Au lieu de cela, échantillonnez certaines de vos requêtes. Choisissez une valeur entre 0 et 1. Par exemple, `-Ddd.trace.sample.rate=0.1` envoie des traces pour 10 % de vos requêtes à Datadog. En savoir plus sur les [paramètres de configuration du traçage][14] et les [mécanismes d'échantillonnage][15].

Notez que l'indicateur de taux d'échantillonnage dans la commande apparaît _avant_ l'indicateur `-jar`. C'est parce qu'il s'agit d'un paramètre pour la machine virtuelle Java, et non pour votre application. Assurez-vous, lorsque vous ajoutez l'Agent Java à votre application, de spécifier l'indicateur au bon endroit.

## Ajouter une instrumentation manuelle à l'application Java {#add-manual-instrumentation-to-the-java-application}

L'instrumentation automatique est pratique, mais vous souhaitez parfois des spans plus précis. L'API Java DD Trace de Datadog vous permet de spécifier des spans dans votre code à l'aide d'annotations ou de code.

Les étapes suivantes vous guident dans la modification des scripts de build pour télécharger le SDK Java et l'ajout d'annotations au code pour tracer certaines méthodes d'exemple.

1. Supprimez les déploiements d'application actuels :
   {{< code-block lang="sh" >}}
kubectl delete -f notes-app.yaml{{< /code-block >}}

2. Ouvrez `/notes/src/main/java/com/datadog/example/notes/NotesHelper.java`. Cet exemple contient déjà du code commenté qui illustre les différentes manières de configurer un traçage personnalisé dans le code.

3. Décommentez les lignes qui importent les bibliothèques pour prendre en charge le traçage manuel :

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

4. Décommentez les lignes qui tracent manuellement les deux processus publics. Celles-ci illustrent l'utilisation des annotations `@Trace` pour spécifier des aspects tels que `operationName` et `resourceName` dans une trace :
   ```java
   @Trace(operationName = "traceMethod1", resourceName = "NotesHelper.doLongRunningProcess")
   // ...
   @Trace(operationName = "traceMethod2", resourceName = "NotesHelper.anotherProcess")
   ```

5. Vous pouvez également créer un span distinct pour un bloc de code spécifique dans l'application. Au sein du span, ajoutez des balises de nom de service et de ressource ainsi que des balises de gestion des erreurs. Ces balises génèrent un graphique en flammes affichant le span et les métriques dans les visualisations Datadog. Décommentez les lignes qui effectuent le traçage manuel de la méthode privée :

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
   Décommentez également les lignes qui définissent les balises d'erreur :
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

6. Mettez à jour votre build Maven en ouvrant `notes/pom.xml` et en décommentant les lignes configurant les dépendances pour le traçage manuel. La bibliothèque `dd-trace-api` est utilisée pour les annotations `@Trace`, et `opentracing-util` et `opentracing-api` sont utilisés pour la création manuelle de spans.

7. Reconstruisez l'application et envoyez-la vers GCR en suivant les [mêmes étapes qu'auparavant](#build-and-upload-the-application-image), en exécutant ces commandes dans le répertoire `docker` :

   {{< code-block lang="sh" >}}
gcloud auth configure-docker
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build notes
docker tag docker-notes:latest  gcr.io/<PROJECT_NAME>/notes-tutorial:notes
docker push gcr.io/<PROJECT_NAME>/notes-tutorial:notes
{{< /code-block >}}

8. En utilisant [les mêmes étapes qu'auparavant](#configure-the-application-locally-and-deploy), déployez l'application `notes` avec `kubectl create -f notes-app.yaml` et trouvez l'adresse IP externe du nœud sur lequel elle s'exécute.

9. Renvoyez quelques requêtes HTTP, spécifiquement certaines requêtes `GET`.
10. Dans Trace Explorer, cliquez sur l'une des nouvelles requêtes `GET` et observez un graphique en flammes comme celui-ci :

    {{< img src="tracing/guide/tutorials/tutorial-java-container-custom-flame.png" alt="Un graphique en flammes pour une trace GET avec instrumentation personnalisée." style="width:100%;" >}}

    Note the higher level of detail in the stack trace now that the `getAll` function has custom tracing.

    The `privateMethod` around which you created a manual span now shows up as a separate block from the other calls and is highlighted by a different color. The other methods where you used the `@Trace` annotation show under the same service and color as the `GET` request, which is the `notes` application. Custom instrumentation is valuable when there are key parts of the code that need to be highlighted and monitored.

Pour plus d'informations, lisez [Instrumentation personnalisée][12].

## Ajouter une seconde application pour voir les traces distribuées {#add-a-second-application-to-see-distributed-traces}

Le traçage d'une seule application est un excellent début, mais la véritable valeur du traçage réside dans la visualisation du flux des requêtes à travers vos services. C'est ce qu'on appelle le _traçage distribué_.

Le projet d'exemple inclut une seconde application appelée `calendar` qui renvoie une date aléatoire lorsqu'elle est invoquée. L'endpoint `POST` de l'application Notes possède un second paramètre de requête nommé `add_date`. Lorsqu'il est défini sur `y`, Notes appelle l'application calendrier pour obtenir une date à ajouter à la note.

1. Configurez l'application `calendar` pour le traçage en ajoutant `dd-java-agent` à la commande de démarrage dans le Dockerfile, comme vous l'avez fait précédemment pour l'application notes. Ouvrez `calendar/dockerfile.calendar.maven` et constatez qu'il télécharge déjà `dd-java-agent` :

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. Dans le même fichier `calendar/dockerfile.calendar.maven`, commentez la ligne `ENTRYPOINT` pour une exécution sans traçage. Décommentez ensuite la ligne `ENTRYPOINT`, qui exécute l'application avec le traçage activé :

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/calendar-0.0.1-SNAPSHOT.jar"]
   ```

   <div class="alert alert-danger">Là encore, les indicateurs, en particulier celui du taux d'échantillonnage, ne sont pas nécessairement adaptés aux environnements autres que celui de ce tutoriel. Pour plus d'informations sur ce qu'il faut utiliser dans votre environnement réel, lisez <a href="#tracing-configuration">Configuration du traçage</a>.</div>

3. Compilez les deux applications et publiez-les sur GCR. Depuis le répertoire `docker`, exécutez :
   {{< code-block lang="sh" >}}
gcloud auth configure-docker
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build calendar
docker tag docker-calendar:latest  gcr.io/<PROJECT_NAME>/calendar-tutorial:calendar
docker push gcr.io/<PROJECT_NAME>/calendar-tutorial:calendar{{< /code-block >}}

4. Ouvrez `kubernetes/calendar-app.yaml` et mettez à jour l'entrée `image` avec l'URL de l'image GCR de l'application `calendar` que vous avez publiée à l'étape précédente :
   {{< code-block lang="yaml" >}}
    spec:
      containers:
        - name: calendar-app
          image: gcr.io/<PROJECT_ID>/calendar-tutorial:calendar
          imagePullPolicy: Always
{{< /code-block >}}

5. Depuis le répertoire `kubernetes`, déployez les applications `notes` et `calendar`, désormais avec une instrumentation personnalisée, sur le cluster :
   {{< code-block lang="sh" >}}
kubectl create -f notes-app.yaml
kubectl create -f calendar-app.yaml{{< /code-block >}}

6. Utilisez la même méthode que précédemment pour trouver l'adresse IP externe de l'application `notes`.

7. Envoyez une requête POST avec le paramètre `add_date` :

`curl -X POST '<EXTERNAL_IP>:30080/notes?desc=hello_again&add_date=y'`
: `{"id":1,"description":"hello_again with date 2022-11-06"}`

8. Dans Trace Explorer, cliquez sur cette dernière trace pour voir une trace distribuée entre les deux services :

   {{< img src="tracing/guide/tutorials/tutorial-java-container-distributed.png" alt="Un graphique en flammes pour une trace distribuée." style="width:100%;" >}}

   Notez que vous n'avez rien modifié dans l'application `notes`. Datadog instrumente automatiquement à la fois la bibliothèque `okHttp` utilisée pour effectuer l'appel HTTP de `notes` vers `calendar` et la bibliothèque Jetty utilisée pour recevoir les requêtes HTTP dans `notes` et `calendar`. Cela permet de transmettre les informations de trace d'une application à l'autre et de capturer ainsi une trace distribuée.

9. Une fois l'exploration terminée, supprimez toutes les ressources et les déploiements :
   {{< code-block lang="sh" >}}
kubectl delete -f notes-app.yaml
kubectl delete -f calendar-app.yaml{{< /code-block >}}

   Consultez [la documentation de GKE][19] pour plus d'informations sur la suppression du cluster.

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
[16]: https://cloud.google.com/container-registry/docs/quickstart
[17]: https://cloud.google.com/kubernetes-engine/docs/how-to/private-clusters#add_firewall_rules
[18]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md#create-and-provide-a-secret-that-contains-your-datadog-api-and-app-keys
[19]: https://cloud.google.com/kubernetes-engine/docs/how-to/deleting-a-cluster