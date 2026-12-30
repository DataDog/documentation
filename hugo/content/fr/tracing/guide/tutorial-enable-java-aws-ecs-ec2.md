---
description: Tutoriel étape par étape pour activer le traçage distribué pour une application
  Java déployée sur Amazon ECS en utilisant le type de lancement EC2.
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
  text: Référentiel de code source ouvert de la bibliothèque de traçage
title: Tutoriel - Activation du traçage pour une application Java sur Amazon ECS avec
  EC2
---
## Présentation {#overview}

Ce tutoriel vous guide à travers les étapes permettant d'activer le traçage d'un exemple d'application Java installée dans un cluster sur AWS Elastic Container Service (ECS). Dans ce scénario, le Datadog Agent est également installé dans le cluster.

Pour d'autres scénarios, notamment sur un host, dans un conteneur, sur une autre infrastructure cloud et pour des applications écrites dans d'autres langages, consultez les autres [tutoriels d'activation du traçage][1]. Certains de ces autres tutoriels, par exemple ceux utilisant des conteneurs ou EKS, détaillent les différences observées dans Datadog entre l'instrumentation automatique et personnalisée. Ce tutoriel passe directement à un exemple d'application entièrement instrumentée de manière personnalisée.

Ce tutoriel aborde également des sujets AWS de niveau intermédiaire ; il suppose donc une certaine familiarité avec les réseaux et les applications AWS. Si vous n'êtes pas aussi familier avec AWS et que vous essayez d'apprendre les bases de la configuration de Datadog APM, utilisez plutôt l'un des tutoriels sur les hosts ou les conteneurs.

Consultez [Traçage des applications Java][2] pour obtenir une documentation complète et générale sur la configuration du traçage pour Java.

### Prérequis {#prerequisites}

- Un compte Datadog et une [clé d'API d'organisation][3]
- Git
- Docker
- Terraform
- Amazon ECS
- un référentiel AWS ECR pour héberger des images
- Un utilisateur AWS IAM avec l'autorisation `AdministratorAccess`. Vous devez ajouter le profil à votre fichier local d'identifiants à l'aide de la clé d'accès et de la clé d'accès secrète. Pour plus d'informations, lisez [Utilisation du fichier d'identifiants AWS et des profils d'identification][20].

## Installer l'exemple d'application Java {#install-the-sample-java-application}

L'exemple de code pour ce tutoriel se trouve sur GitHub, à l'adresse [github.com/DataDog/apm-tutorial-java-host][9]. Pour commencer, clonez le référentiel :

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-java-host.git
{{< /code-block >}}

Le référentiel contient une application Java multi-services préconfigurée pour s'exécuter dans des conteneurs Docker. Les fichiers YAML `docker-compose` pour créer les conteneurs sont situés dans le répertoire `docker`. Ce tutoriel utilise le fichier `service-docker-compose-ECS.yaml`, qui construit des conteneurs pour l'application.

Dans chacun des répertoires `notes` et `calendar`, il existe deux ensembles de Dockerfiles pour créer les applications, soit avec Maven, soit avec Gradle. Ce tutoriel utilise la compilation avec Maven, mais si vous connaissez mieux Gradle, vous pouvez l'utiliser à la place en modifiant les commandes de compilation en conséquence.

L'exemple d'application est une application Java multi-services simple avec deux API, l'une pour un service `notes` et l'autre pour un service `calendar`. Le service `notes` possède des points de terminaison `GET`, `POST`, `PUT` et `DELETE` pour les notes stockées dans une base de données H2 en mémoire. Le service `calendar` peut recevoir une requête et renvoyer une date aléatoire à utiliser dans une note. Les deux applications disposent chacune d'une image Docker. Vous les déployez sur Amazon ECS en tant que services distincts, chacun avec ses propres tâches et conteneurs. ECS récupère les images depuis ECR, un dépôt d'images d'application dans lequel vous publiez les images après les avoir créées.

### Configuration initiale d'ECS {#initial-ecs-setup}

L'application nécessite une configuration initiale, notamment l'ajout de votre profil AWS (déjà configuré avec les autorisations appropriées pour créer un cluster ECS et lire depuis ECR), de la région AWS et du référentiel AWS ECR.

Ouvrez `terraform/EC2/global_constants/variables.tf`. Remplacez les valeurs des variables ci-dessous par vos informations de compte AWS correctes :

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

### Créer et envoyer les images de l'application {#build-and-upload-the-application-images}

Si vous connaissez mal Amazon ECR, un registre d'images de conteneurs, il peut être utile de lire [Utilisation d'Amazon ECR avec l'AWS CLI][17].

Dans le répertoire `/docker` du projet exemple, exécutez les commandes suivantes :

1. Authentifiez-vous auprès d'ECR en fournissant votre nom d'utilisateur et votre mot de passe dans cette commande :
   {{< code-block lang="sh" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>{{< /code-block >}}

2. Générez une image Docker pour les applications d'exemple, en adaptant le paramètre de plateforme à la vôtre :
   {{< code-block lang="sh" >}}
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-ECS.yaml build{{< /code-block >}}

3. Taguez les conteneurs avec la destination ECR :
   {{< code-block lang="sh" >}}
docker tag docker_notes:latest <ECR_REGISTRY_URL>:notes
docker tag docker_calendar:latest <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

4. Envoyez le conteneur vers le registre ECR :
   {{< code-block lang="sh" >}}
docker push <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

Votre application (sans traçage activé) est conteneurisée et disponible pour qu'ECS puisse la récupérer.


### Déployer l'application {#deploy-the-application}

Démarrez l'application et envoyez quelques requêtes sans traçage. Une fois que vous aurez vu comment l'application fonctionne, vous l'instrumenterez à l'aide du SDK et du Datadog Agent.

Pour commencer, utilisez un script Terraform pour déployer sur Amazon ECS :

1. Depuis le répertoire `terraform/EC2/deployment`, exécutez les commandes suivantes :

   ```sh
   terraform init
   terraform apply
   terraform state show 'aws_alb.application_load_balancer'
   ```

   **Remarque** : si la commande `terraform apply` renvoie un message de bloc CIDR, le script permettant d'obtenir votre adresse IP n'a pas fonctionné sur votre machine locale. Pour corriger cela, définissez la valeur manuellement dans le fichier `terraform/EC2/deployment/security.tf`. Dans le bloc `ingress` du `load_balancer_security_group`, intervertissez les lignes `cidr_blocks` commentée et décommentée, puis mettez à jour la ligne d'exemple désormais décommentée avec l'adresse IPv4 de votre machine.

2. Notez le nom DNS de l'équilibreur de charge. Vous utiliserez ce domaine de base dans les appels API vers l'exemple d'application. Attendez quelques minutes que les instances démarrent.

3. Ouvrez un autre terminal et envoyez des requêtes API pour tester l'application. L'application de notes est une API REST qui stocke les données dans une base de données H2 en mémoire s'exécutant dans le même conteneur. Envoyez-lui quelques commandes :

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
   : `[{"id":1,"description":"UpdatedNote"}]`

   `curl -X POST 'BASE_DOMAIN:8080/notes?desc=NewestNote&add_date=y'`
   : `{"id":2,"description":"NewestNote with date 12/02/2022."}`

      Cette commande appelle à la fois les services `notes` et `calendar`.

4. Une fois que vous aurez vu l'application en cours d'exécution, exécutez la commande suivante pour l'arrêter et nettoyer les ressources AWS afin de pouvoir activer le traçage :
   {{< code-block lang="sh" >}}
terraform destroy{{< /code-block >}}

## Activer le traçage {#enable-tracing}

Maintenant que vous disposez d'une application Java fonctionnelle, configurez-la pour activer le traçage.

1. Ajoutez le package de traçage Java à votre projet. Comme l'Agent s'exécute sur des instances EC2, assurez-vous que les Dockerfiles sont correctement configurés ; vous n'avez rien à installer. Ouvrez le fichier `notes/dockerfile.notes.maven` et décommentez la ligne qui télécharge `dd-java-agent` :

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. Dans le même fichier `notes/dockerfile.notes.maven`, commentez la ligne `ENTRYPOINT` qui permet l'exécution sans traçage. Décommentez ensuite la ligne `ENTRYPOINT`, qui exécute l'application avec le traçage activé :

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/notes-0.0.1-SNAPSHOT.jar"]
   ```

   Répétez cette étape avec l'autre service, `calendar`. Ouvrez `calendar/dockerfile.calendar.maven` et commentez la ligne `ENTRYPOINT` pour une exécution sans traçage. Décommentez ensuite la ligne `ENTRYPOINT`, qui exécute l'application avec le traçage activé :

   ```
   ENTRYPOINT ["java", "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/calendar-0.0.1-SNAPSHOT.jar"]
   ```

   Désormais, les deux services bénéficieront d'une instrumentation automatique.

   <div class="alert alert-danger">Les options de ces commandes d'exemple, en particulier le taux d'échantillonnage, ne conviennent pas nécessairement à des environnements autres que celui de ce tutoriel. Pour plus d'informations sur ce qu'il convient d'utiliser dans votre environnement réel, lisez <a href="#tracing-configuration">Configuration du traçage</a>.</div>

3. L'instrumentation automatique est pratique, mais vous souhaitez parfois des spans plus précis. L'API Java DD Trace de Datadog vous permet de spécifier des spans dans votre code à l'aide d'annotations ou de code. Ajoutez quelques annotations au code pour tracer certaines méthodes d'exemple.

   Ouvrez `/notes/src/main/java/com/datadog/example/notes/NotesHelper.java`. Cet exemple contient déjà du code commenté qui illustre les différentes manières de configurer un traçage personnalisé sur le code.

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

6. Vous pouvez également créer un span distinct pour un bloc de code spécifique dans l'application. Au sein du span, ajoutez des balises de nom de service et de ressource ainsi que des balises de gestion des erreurs. Ces balises génèrent un graphique en flammes affichant le span et les métriques dans les visualisations Datadog. Décommentez les lignes qui tracent manuellement la méthode privée :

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

7. Mettez à jour votre build Maven en ouvrant `notes/pom.xml` et en décommentant les lignes configurant les dépendances pour le traçage manuel. La bibliothèque `dd-trace-api` est utilisée pour les annotations `@Trace`, et `opentracing-util` et `opentracing-api` sont utilisés pour la création manuelle de spans.

8. [Les balises de service universelles][10] identifient les services tracés dans différentes versions et différents environnements de déploiement, ce qui permet de les corréler dans Datadog et de les utiliser pour effectuer des recherches et appliquer des filtres. Les trois variables d'environnement utilisées pour Unified Service Tagging sont `DD_SERVICE`, `DD_ENV` et `DD_VERSION`. Pour les applications déployées sur ECS, ces variables d'environnement sont définies dans la définition de tâche pour les conteneurs.

   Pour ce tutoriel, le fichier `/terraform/EC2/deployment/main.tf` contient déjà ces variables d'environnement définies pour les applications notes et calendrier, par exemple pour `notes` :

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
          value : "localhost"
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
   Et pour `calendar` :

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

   Vous pouvez également constater que les étiquettes Docker pour les mêmes valeurs de balises de service universelles `service`, `env` et `version` sont définies. Cela vous permet également d'obtenir des métriques Docker une fois que votre application est en cours d'exécution.

### Configuration du traçage {#tracing-configuration}

Le SDK Java utilise l'agent intégré et la prise en charge de la surveillance de Java. L'indicateur `-javaagent:../dd-java-agent.jar` dans le Dockerfile indique à la JVM où trouver le SDK Java afin que celui-ci puisse s'exécuter en tant qu'agent Java. Apprenez-en davantage sur les agents Java sur [https://www.baeldung.com/java-instrumentation][7].

L'indicateur `dd.trace.sample.rate` définit le taux d'échantillonnage pour cette application. La commande ENTRYPOINT dans le Dockerfile définit sa valeur sur `1`, ce qui signifie que 100 % de toutes les requêtes de service sont envoyées au backend Datadog pour analyse et affichage. Pour une application de test à faible volume, cela convient. Ne faites pas cela en production ou dans tout environnement à haut volume, car cela entraîne un très grand volume de données. Au lieu de cela, échantillonnez certaines de vos requêtes. Choisissez une valeur entre 0 et 1. Par exemple, `-Ddd.trace.sample.rate=0.1` envoie des traces pour 10 % de vos requêtes à Datadog. Découvrez-en davantage sur les [paramètres de configuration du traçage][14] et les [mécanismes d'échantillonnage][15].

Notez que l'indicateur de taux d'échantillonnage dans les commandes apparaît _avant_ l'indicateur `-jar`. C'est parce qu'il s'agit d'un paramètre pour la machine virtuelle Java, et non pour votre application. Assurez-vous, lorsque vous ajoutez l'agent Java à votre application, de spécifier l'indicateur au bon endroit.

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

## Déployer l'Agent sur ECS {#deploy-the-agent-on-ecs}

Ensuite, déployez le Datadog Agent pour collecter les données de trace de votre application instrumentée. Pour un environnement ECS, il n'est pas nécessaire de télécharger quoi que ce soit pour exécuter l'Agent. Suivez plutôt ces étapes pour créer une définition de tâche du Datadog Agent, la charger sur AWS et créer un service de l'Agent sur votre cluster à l'aide de cette définition de tâche.

1. Ouvrez `terraform/EC2/dd_agent_task_definition.json`, qui fournit une configuration de base pour exécuter l'Agent avec le traçage APM activé. Fournissez votre clé d'API d'organisation Datadog et votre site Datadog selon le cas :

   ```yaml
   ...
   "environment": [
     {
       "name": "DD_API_KEY",
       "value": "<API_KEY_HERE>"
     },
     {
       "name": "DD_SITE",
       "value": "datadoghq.com"
     },
     ...
   ```

2. Enregistrez la définition de tâche de l'Agent, en remplaçant le profil et la région par vos informations. Depuis le dossier `terraform/EC2`, exécutez :

   ```sh
   aws ecs register-task-definition --cli-input-json file://dd_agent_task_definition.json --profile <AWS_PROFILE> --region <AWS_REGION>
   ```

   À partir de la sortie, notez la valeur `taskDefinitionArn`, qui est utilisée à l'étape suivante.

3. Créez le service de l'Agent sur le cluster en exécutant cette commande, en fournissant l'ARN de la définition de tâche de l'étape précédente, votre profil AWS et votre région AWS :

   ```sh
   aws ecs create-service --cluster apm-tutorial-ec2-java --task-definition <TASK_DEFINITION_ARN> --launch-type EC2 --scheduling-strategy DAEMON --service-name datadog-agent --profile <PROFILE> --region <AWS_REGION>
   ```

## Lancer l'application pour voir les traces {#launch-the-app-to-see-traces}

Redéployez l'application et testez l'API :

1. Redéployez l'application sur Amazon ECS en utilisant les [mêmes commandes Terraform qu'auparavant](#deploy-the-application). Depuis le répertoire `terraform/EC2/deployment`, exécutez les commandes suivantes :

   ```sh
   terraform init
   terraform apply
   terraform state show 'aws_alb.application_load_balancer'
   ```

2. Notez le nom DNS de l'équilibreur de charge. Vous utiliserez ce domaine de base dans les appels API vers l'exemple d'application.

3. Attendez quelques minutes que les instances démarrent. Attendez quelques minutes pour vous assurer que les conteneurs des applications sont prêts. Exécutez quelques commandes curl pour tester l'application instrumentée :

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

4. Patientez quelques instants et accédez à [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11] dans Datadog, où vous pouvez voir une liste de traces correspondant à vos appels d'API :

   {{< img src="tracing/guide/tutorials/tutorial-java-container-traces2.png" alt="Traces de l'application exemple dans APM Trace Explorer" style="width:100%;" >}}

   `h2` est la base de données en mémoire intégrée pour ce tutoriel, et `notes` est l'application Spring Boot. La liste des traces affiche tous les spans, leur heure de début, la ressource suivie par chaque span et la durée de chacun.

Si vous ne voyez pas de traces après plusieurs minutes, effacez tout filtre dans le champ Traces Search (il filtre parfois sur une variable d'environnement telle que `ENV` que vous n'utilisez pas).

### Examiner une trace {#examine-a-trace}

Sur la page Traces, cliquez sur une trace `POST /notes` pour afficher un graphique en flammes qui montre la durée de chaque span et les autres spans qui se sont produits avant la fin de celui-ci. La barre en haut du graphique correspond au span que vous avez sélectionné sur l'écran précédent (dans ce cas, le point d'entrée initial dans l'application de notes).

La largeur d'une barre indique la durée nécessaire à son exécution. Une barre à une profondeur inférieure représente un span qui se termine pendant la durée de vie d'une barre à une profondeur supérieure.

Dans Trace Explorer, cliquez sur l'une des requêtes `GET` et observez un graphique en flammes comme celui-ci :

{{< img src="tracing/guide/tutorials/tutorial-java-container-custom-flame.png" alt="Un graphique en flammes pour une trace GET avec instrumentation personnalisée." style="width:100%;" >}}

Le `privateMethod` autour duquel vous avez créé un span manuel apparaît comme un bloc distinct des autres appels et est mis en évidence par une couleur différente. Les autres méthodes pour lesquelles vous avez utilisé l'annotation `@Trace` apparaissent dans le même service et avec la même couleur que la requête `GET` de l'application `notes`. L'instrumentation personnalisée est utile lorsque certaines parties clés du code doivent être mises en évidence et surveillées.

Pour plus d'informations, lisez [Instrumentation personnalisée][12].

Le traçage d'un seul service est un excellent début, mais la véritable valeur du traçage réside dans la visualisation du flux des requêtes à travers vos services. C'est ce qu'on appelle le _traçage distribué_. Cliquez sur la trace du dernier appel API, celui qui a ajouté une date à la note, pour voir une trace distribuée entre les deux services :

{{< img src="tracing/guide/tutorials/tutorial-java-container-distributed.png" alt="Un graphique en flamme pour une trace distribuée." style="width:100%;" >}}

Notez que vous n'avez rien changé dans l'application `notes`. Datadog instrumente automatiquement la bibliothèque `okHttp` utilisée pour effectuer l'appel HTTP de `notes` vers `calendar`, ainsi que la bibliothèque Jetty utilisée pour écouter les requêtes HTTP dans `notes` et `calendar`. Cela permet de transmettre les informations de trace d'une application à l'autre et de capturer une trace distribuée.

Une fois l'exploration terminée, nettoyez toutes les ressources et supprimez les déploiements :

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
[20]: https://docs.aws.amazon.com/sdk-for-java/latest/developer-guide/credentials.html