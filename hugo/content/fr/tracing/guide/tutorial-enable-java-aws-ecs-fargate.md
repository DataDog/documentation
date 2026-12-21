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
  text: Dépôt du code source de la bibliothèque de traçage
title: Tutoriel - Activation du traçage pour une application Java sur Amazon ECS avec
  Fargate
---
## Présentation {#overview}

Ce tutoriel vous présente les étapes à suivre pour activer le traçage d'une application Java d'exemple installée dans un cluster AWS Elastic Container Service (ECS) avec Fargate. Dans ce scénario, le Datadog Agent est également installé dans le cluster.

Pour d'autres scénarios, notamment sur un host, dans un conteneur, sur d'autres infrastructures cloud et sur des applications écrites dans d'autres langages, consultez les autres [tutoriels d'activation du traçage][1]. Certains de ces autres tutoriels, par exemple ceux utilisant des conteneurs ou EKS, détaillent les différences observées dans Datadog entre l'instrumentation automatique et personnalisée. Ce tutoriel passe directement à un exemple entièrement instrumenté de manière personnalisée.

Ce tutoriel aborde également des sujets AWS de niveau intermédiaire ; vous devez donc avoir une certaine connaissance des réseaux et des applications AWS. Si vous connaissez moins bien AWS et cherchez à apprendre les bases de la configuration de Datadog APM, suivez plutôt l'un des tutoriels sur les hosts ou les conteneurs.

Consultez [Traçage des applications Java][2] pour obtenir une documentation générale et complète sur la configuration du traçage pour Java.

### Prérequis {#prerequisites}

- Un compte Datadog et une [clé d'API d'organisation][3]
- Git
- Docker
- Terraform
- Amazon ECS
- un référentiel Amazon ECR pour héberger des images
- Un utilisateur AWS IAM avec l'autorisation `AdministratorAccess`. Vous devez ajouter le profil à votre fichier d'identifiants local en utilisant les clés d'accès et les clés d'accès secrètes. Pour plus d'informations, consultez [Utilisation du fichier d'identifiants AWS et des profils d'identification][20].

## Installez l'application Java d'exemple {#install-the-sample-java-application}

L'exemple de code pour ce tutoriel se trouve sur GitHub, à l'adresse [github.com/DataDog/apm-tutorial-java-host][9]. Pour commencer, clonez le référentiel :

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-java-host.git
{{< /code-block >}}

Le référentiel contient une application Java multi-service préconfigurée pour s'exécuter à l'intérieur de conteneurs Docker. Les fichiers `docker-compose`YAML  pour créer les conteneurs sont situés dans le répertoire `docker`. Ce tutoriel utilise le fichier `service-docker-compose-ECS.yaml`, qui construit des conteneurs pour l'application.

Dans chacun des répertoires `notes` et `calendar`, il existe deux ensembles de Dockerfiles pour construire les applications, soit avec Maven, soit avec Gradle. Ce tutoriel utilise la compilation avec Maven, mais si vous connaissez mieux Gradle, vous pouvez l'utiliser à la place en adaptant les commandes de compilation en conséquence.

L'application d'exemple est une application Java multiservice simple avec deux API, l'une pour un service `notes` et l'autre pour un service `calendar`. Le service `notes` possède des points de terminaison `GET`, `POST`, `PUT` et `DELETE` pour les notes stockées dans une base de données H2 en mémoire. Le service `calendar` peut recevoir une requête et renvoyer une date aléatoire à utiliser dans une note. Les deux applications ont leurs propres images Docker associées, et vous les déployez sur Amazon ECS en tant que services distincts, chacun avec ses propres tâches et conteneurs respectifs. ECS extrait les images d'ECR, un référentiel pour les images d'application vers lequel vous publiez les images après la construction.

### Configuration initiale d'ECS {#initial-ecs-setup}

L'application nécessite une configuration initiale, notamment l'ajout de votre profil AWS (déjà configuré avec les autorisations appropriées pour créer un cluster ECS et lire depuis ECR), de la région AWS et du référentiel Amazon ECR.

Ouvrez `terraform/Fargate/global_constants/variables.tf`. Remplacez les valeurs de variable ci-dessous par vos informations de compte AWS correctes :

```
output "aws_profile" {
    value = "<AWS_PROFILE>"
    sensitive = true
}

output "aws_region" {
    value = "<AWS_REGION>"
    sensitive = true
}

output "aws_ecr_repository" {
    value = "<AWS_ECR_REPOSITORY_URL>"
    sensitive = true
}
```

### Construire et envoyer les images de l'application {#build-and-upload-the-application-images}

Si vous connaissez mal Amazon ECR, un registre d'images de conteneurs, consultez [Utilisation d'Amazon ECR avec l'AWS CLI][17].

Dans le répertoire `/docker` du projet exemple, exécutez les commandes suivantes :

1. Authentifiez-vous auprès d'ECR en fournissant votre nom d'utilisateur et votre mot de passe dans cette commande :
   {{< code-block lang="sh" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>{{< /code-block >}}

2. Construisez une image Docker pour les applications d'exemple, en adaptant le paramètre de plateforme à la vôtre :
   {{< code-block lang="sh" >}}
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-ECS.yaml build{{< /code-block >}}

3. Taguez les conteneurs avec la destination ECR :
   {{< code-block lang="sh" >}}
docker tag docker_notes:latest <ECR_REGISTRY_URL>:notes
docker tag docker_calendar:latest <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

4. Téléversez le conteneur vers le registre ECR :
   {{< code-block lang="sh" >}}
docker push <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

Votre application (sans le traçage activé) est conteneurisée et disponible pour qu'ECS puisse la récupérer.


### Déployer l'application {#deploy-the-application}

Démarrez l'application et envoyez quelques requêtes sans traçage. Une fois que vous aurez vu comment l'application fonctionne, vous l'instrumenterez à l'aide du SDK et du Datadog Agent.

Pour commencer, utilisez un script Terraform pour déployer sur Amazon ECS :

1. Depuis le répertoire `terraform/Fargate/Uninstrumented`, exécutez les commandes suivantes :

   ```sh
   terraform init
   terraform apply
   terraform state show 'aws_alb.application_load_balancer'
   ```

   **Remarque** : si la commande `terraform apply` renvoie un message de bloc CIDR, le script pour obtenir votre adresse IP n'a pas fonctionné sur votre machine locale. Pour corriger cela, définissez la valeur manuellement dans le fichier `terraform/Fargate/Uninstrumented/security.tf`. Dans le bloc `ingress` de `load_balancer_security_group`, commentez la ligne `cidr_blocks` actuellement décommentée, décommentez la ligne d'exemple et remplacez son adresse par l'adresse IPv4 de votre machine.

2. Notez le nom DNS de l'équilibreur de charge. Vous utiliserez ce domaine de base dans les appels API vers l'application d'exemple. Attendez quelques minutes que les instances démarrent.

3. Ouvrez un autre terminal et envoyez des requêtes API pour tester l'application. L'application de notes est une API REST qui stocke les données dans une base de données H2 en mémoire s'exécutant dans le même conteneur. Envoyez-lui quelques commandes :

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[]`

   `curl -X POST 'BASE_DOMAIN:8080/notes?desc=hello'`
   : `{"id":1,"description":"hello"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes?id=1'`
   : `{"id":1,"description":"hello"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   `[{"id":1,"description":"hello"}]`

   `curl -X PUT 'BASE_DOMAIN:8080/notes?id=1&desc=UpdatedNote'`
   : `{"id":1,"description":"UpdatedNote"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[{"id":1,"description":"UpdatedNote"}]`

   `curl -X POST 'BASE_DOMAIN:8080/notes?desc=NewestNote&add_date=y'`
   : `{"id":2,"description":"NewestNote with date 12/02/2022."}`

      Cette commande appelle les services `notes` et `calendar`.

4. Après avoir vérifié que l'application fonctionne, exécutez la commande suivante pour l'arrêter et nettoyer les ressources AWS afin de pouvoir activer le traçage :
   {{< code-block lang="sh" >}}
terraform destroy{{< /code-block >}}

## Activer le traçage {#enable-tracing}

Maintenant que vous disposez d'une application Java fonctionnelle, configurez-la pour activer le traçage.

1. Modifiez le Dockerfile pour ajouter le paquet de traçage Java dont l'application a besoin pour générer des traces. Ouvrez le fichier `notes/dockerfile.notes.maven` et décommentez la ligne qui télécharge `dd-java-agent` :

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. Dans le même fichier `notes/dockerfile.notes.maven`, commentez la ligne `ENTRYPOINT`, qui lance l'application sans traçage. Décommentez ensuite la ligne `ENTRYPOINT`, qui exécute l'application avec le traçage activé :

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/notes-0.0.1-SNAPSHOT.jar"]
   ```

   Répétez cette étape avec l'autre service, `calendar`. Ouvrez `calendar/dockerfile.calendar.maven` et commentez la ligne `ENTRYPOINT`, qui lance l'application sans traçage. Décommentez ensuite la ligne `ENTRYPOINT`, qui exécute l'application avec le traçage activé :

   ```
   ENTRYPOINT ["java", "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/calendar-0.0.1-SNAPSHOT.jar"]
   ```

   Désormais, les deux services bénéficieront d'une instrumentation automatique.

   <div class="alert alert-warning">Les options de ces exemples de commandes, en particulier le taux d'échantillonnage, ne sont pas nécessairement adaptées aux environnements autres que celui de ce tutoriel. Pour plus d'informations sur ce qu'il faut utiliser dans votre environnement réel, lisez <a href="#tracing-configuration">Configuration du traçage</a>.</div>

3. L'instrumentation automatique est pratique, mais vous souhaitez parfois des spans plus précis. L'API Java DD Trace de Datadog vous permet de spécifier des spans dans votre code à l'aide d'annotations ou de code. Ajoutez quelques annotations au code pour tracer certaines méthodes d'exemple.

   Ouvrez `/notes/src/main/java/com/datadog/example/notes/NotesHelper.java`. Cet exemple contient déjà du code commenté qui illustre les différentes manières de configurer le traçage personnalisé sur le code.

4. Décommentez les lignes qui importent les bibliothèques pour prendre en charge le traçage manuel :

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

5. Décommentez les lignes qui tracent manuellement les deux processus publics. Celles-ci illustrent l'utilisation des annotations `@Trace` pour spécifier des aspects tels que `operationName` et `resourceName` dans une trace :
   ```java
   @Trace(operationName = "traceMethod1", resourceName = "NotesHelper.doLongRunningProcess")
   // ...
   @Trace(operationName = "traceMethod2", resourceName = "NotesHelper.anotherProcess")
   ```

6. Vous pouvez également créer un span distinct pour un bloc de code spécifique dans l'application. Dans le span, ajoutez des balises pour les noms du service et de la ressource ainsi que des balises de gestion des erreurs. Ces balises génèrent un graphique en flammes affichant le span et les métriques dans les visualisations Datadog. Décommentez les lignes qui tracent manuellement la méthode privée :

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

7. Mettez à jour votre build Maven en ouvrant `notes/pom.xml` et en décommentant les lignes configurant les dépendances pour le traçage manuel. La bibliothèque `dd-trace-api` est utilisée pour les annotations `@Trace`, et `opentracing-util` et `opentracing-api` sont utilisées pour la création manuelle de spans.

8. Ajoutez le Datadog Agent à chacune des définitions de tâche `notes` et `calendar`, en ajoutant un Agent dans un conteneur à côté de chaque tâche AWS plutôt que de l'installer ailleurs. Ouvrez `terraform/Fargate/Instrumented/main.tf` et constatez que cet exemple contient déjà les configurations de base nécessaires pour exécuter le Datadog Agent sur ECS Fargate et collecter des traces : la clé d'API (que vous configurez à l'étape suivante), l'activation d'ECS Fargate et l'activation de l'APM. La définition est fournie à la fois dans la tâche `notes` et la tâche `calendar`.

9. Fournissez une valeur à la variable de clé d'API. Ouvrez `terraform/Fargate/global_constants/variables.tf`, décommentez la section `output "datadog_api_key"` et fournissez la clé d'API Datadog de votre organisation.

10. [Universal Service Tags][10] identifient les services suivis à travers différentes versions et environnements de déploiement afin qu'ils puissent être corrélés dans Datadog, et que vous puissiez les utiliser pour effectuer des recherches et des filtrages. Les trois variables d'environnement utilisées pour Unified Service Tagging sont `DD_SERVICE`, `DD_ENV` et `DD_VERSION`. Pour les applications déployées sur ECS, ces variables d'environnement sont définies dans la définition de tâche pour les conteneurs.

    Pour ce tutoriel, le fichier `/terraform/Fargate/Instrumented/main.tf` contient déjà ces variables d'environnement définies pour les applications de notes et de calendrier, par exemple pour `notes` :

    ```yaml
    ...

       name : "notes",
       image : "${module.settings.aws_ecr_repository}:notes",
       essential : true,
       portMappings : [
         {
           containerPort : 8080,
           hostPort : 8080
         }
       ],
       memory : 512,
       cpu : 256,
       environment : [
         {
           name : "CALENDAR_HOST",
           value : "calendar.apmlocaljava"
         },
         {
           name : "DD_SERVICE",
           value : "notes"
         },
         {
           name : "DD_ENV",
           value : "dev"
         },
         {
           name : "DD_VERSION",
           value : "0.0.1"
         }
       ],
       dockerLabels : {
         "com.datadoghq.tags.service" : "notes",
         "com.datadoghq.tags.env" : "dev",
         "com.datadoghq.tags.version" : "0.0.1"
       },
       ...
    ```
    And for `calendar`:

    ```yaml
     ...
        name : "calendar",
        image : "${module.settings.aws_ecr_repository}:calendar",
        essential : true,
        environment : [
          {
            name : "DD_SERVICE",
            value : "calendar"
          },
          {
            name : "DD_ENV",
            value : "dev"
          },
          {
            name : "DD_VERSION",
            value : "0.0.1"
          }
       ],
       dockerLabels : {
         "com.datadoghq.tags.service" : "calendar",
         "com.datadoghq.tags.env" : "dev",
         "com.datadoghq.tags.version" : "0.0.1"
       },
      ...
     ```

    You can also see that Docker labels for the same Universal Service Tags `service`, `env`, and `version` values are set. This allows you also to get Docker metrics once your application is running.

### Configuration du traçage {#tracing-configuration}

Le SDK Java utilise l'agent intégré et la prise en charge de la surveillance de Java. L'indicateur `-javaagent:../dd-java-agent.jar` dans le Dockerfile indique à la JVM où trouver le SDK Java afin qu'il puisse s'exécuter en tant qu'Agent Java. Apprenez-en davantage sur les Agents Java sur [https://www.baeldung.com/java-instrumentation][7].

L'indicateur `dd.trace.sample.rate` définit le taux d'échantillonnage pour cette application. La commande ENTRYPOINT dans le Dockerfile définit sa valeur sur `1`, ce qui signifie que 100 % de toutes les requêtes de service sont envoyées au backend Datadog pour analyse et affichage. Pour une application de test à faible volume, cela convient. Ne faites pas cela en production ou dans tout environnement à haut volume, car cela entraîne un très grand volume de données. Au lieu de cela, échantillonnez certaines de vos requêtes. Choisissez une valeur entre 0 et 1. Par exemple, `-Ddd.trace.sample.rate=0.1` envoie des traces pour 10 % de vos requêtes à Datadog. Lisez-en plus sur les [paramètres de configuration du traçage][14] et les [mécanismes d'échantillonnage][15].

Notez que l'indicateur de taux d'échantillonnage dans les commandes apparaît _avant_ l'indicateur `-jar`. C'est parce qu'il s'agit d'un paramètre pour la machine virtuelle Java, et non pour votre application. Assurez-vous de spécifier l'indicateur au bon endroit lorsque vous ajoutez l'Agent Java à votre application.

### Reconstruire et téléverser l'image de l'application {#rebuild-and-upload-the-application-image}

Reconstruisez l'image avec le traçage activé en utilisant les [mêmes étapes qu'auparavant](#build-and-upload-the-application-images) :
{{< code-block lang="sh" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-ECS.yaml build
docker tag docker_notes:latest <ECR_REGISTRY_URL>:notes
docker tag docker_calendar:latest <ECR_REGISTRY_URL>:calendar
docker push <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

Votre application multiservice avec traçage activé est conteneurisée et disponible pour être extraite par ECS.

## Lancer l'application pour voir les traces {#launch-the-app-to-see-traces}

Redéployez l'application et testez l'API :

1. Redéployez l'application sur Amazon ECS en utilisant les [mêmes commandes terraform qu'auparavant](#deploy-the-application), mais avec la version instrumentée des fichiers de configuration. Depuis le répertoire `terraform/Fargate/Instrumented`, exécutez les commandes suivantes :

   ```sh
   terraform init
   terraform apply
   terraform state show 'aws_alb.application_load_balancer'
   ```

2. Notez le nom DNS de l'équilibreur de charge. Vous utiliserez ce domaine de base dans les appels API vers l'application exemple.

3. Patientez quelques minutes le temps que les instances démarrent. Patientez quelques minutes pour vous assurer que les conteneurs des applications sont prêts. Exécutez quelques commandes curl pour tester l'application instrumentée :

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[]`

   `curl -X POST 'BASE_DOMAIN:8080/notes?desc=hello'`
   : `{"id":1,"description":"hello"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes?id=1'`
   : `{"id":1,"description":"hello"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[{"id":1,"description":"hello"}]`

   `curl -X PUT 'BASE_DOMAIN:8080/notes?id=1&desc=UpdatedNote'`
   : `{"id":1,"description":"UpdatedNote"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[{"id":1,"description":"hello"}]`

   `curl -X POST 'BASE_DOMAIN:8080/notes?desc=NewestNote&add_date=y'`
   : `{"id":2,"description":"NewestNote with date 12/02/2022."}`
   : Cette commande appelle à la fois les services `notes` et `calendar`.

4. Patientez quelques instants, puis accédez à [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11] dans Datadog, où vous pouvez voir une liste de traces correspondant à vos appels API :

   {{< img src="tracing/guide/tutorials/tutorial-java-container-traces2.png" alt="Traces de l'application exemple dans APM Trace Explorer" style="width:100%;" >}}

   `h2` est la base de données en mémoire intégrée pour ce tutoriel, et `notes` est l'application Spring Boot. La liste des traces affiche tous les spans, leur heure de début, la ressource suivie par chaque span et la durée de chacun.

Si vous ne voyez pas de traces après plusieurs minutes, effacez tout filtre dans le champ Traces Search (il filtre parfois sur une variable d'environnement telle que `ENV` que vous n'utilisez pas).

### Examiner une trace {#examine-a-trace}

Sur la page Traces, cliquez sur une trace `POST /notes` pour voir un graphique en flammes qui montre combien de temps chaque span a pris et quels autres spans se sont produits avant qu'un span ne soit terminé. La barre en haut du graphique est le span que vous avez sélectionné sur l'écran précédent (dans ce cas, le point d'entrée initial dans l'application de notes).

La largeur d'une barre indique la durée du span qu'elle représente. Une barre à une profondeur inférieure représente un span qui se termine pendant la durée de vie d'une barre à une profondeur supérieure.

Dans Trace Explorer, cliquez sur l'une des requêtes `GET` pour voir un graphique en flammes comme celui-ci :

{{< img src="tracing/guide/tutorials/tutorial-java-container-custom-flame.png" alt="Un graphique en flammes pour une trace GET avec une instrumentation personnalisée." style="width:100%;" >}}

Le `privateMethod` autour duquel vous avez créé un span manuel apparaît comme un bloc séparé des autres appels et est mis en évidence par une couleur différente. Les autres méthodes où vous avez utilisé l'annotation `@Trace` apparaissent sous le même service et la même couleur que la requête `GET`, qui est l'application `notes`. L'instrumentation personnalisée est utile lorsque certaines parties clés du code doivent être mises en évidence et surveillées.

Pour plus d'informations, lisez [Custom Instrumentation][12].

Le traçage d'un seul service est un excellent début, mais la véritable valeur du traçage réside dans la visualisation du flux des requêtes à travers vos services. C'est ce qu'on appelle le _traçage distribué_. Cliquez sur la trace du dernier appel API, celui qui a ajouté une date à la note, pour voir une trace distribuée entre les deux services :

{{< img src="tracing/guide/tutorials/tutorial-java-container-distributed.png" alt="Un graphique de flammes pour une trace distribuée." style="width:100%;" >}}

Notez que vous n'avez rien changé dans l'application `notes`. Datadog instrumente automatiquement à la fois la bibliothèque `okHttp` utilisée pour effectuer l'appel HTTP de `notes` vers `calendar`, et la bibliothèque Jetty utilisée pour écouter les requêtes HTTP dans `notes` et `calendar`. Cela permet de transmettre les informations de trace d'une application à l'autre et de capturer une trace distribuée.

Lorsque vous avez terminé votre exploration, nettoyez toutes les ressources et supprimez les déploiements :

```sh
aws ecs delete-service --cluster apm-tutorial-ec2-java --service datadog-agent --profile <PROFILE> --region <REGION>
terraform destroy
```

## Dépannage {#troubleshooting}

Si vous ne recevez pas les traces comme prévu, activez le mode débogage pour le traceur Java. Lisez [Activer le mode débogage][13] pour en savoir plus.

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
[17]: https://docs.aws.amazon.com/AmazonECR/latest/userguide/getting-started-cli.html
[18]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md#create-and-provide-a-secret-that-contains-your-datadog-api-and-app-keys
[20]: https://docs.aws.amazon.com/sdk-for-java/latest/developer-guide/credentials-profiles.html