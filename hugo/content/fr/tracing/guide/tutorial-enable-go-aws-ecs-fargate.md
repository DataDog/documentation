---
further_reading:
- link: /tracing/trace_collection/library_config/go/
  tag: Documentation
  text: Options de configuration supplémentaires du SDK
- link: /tracing/trace_collection/dd_libraries/go/
  tag: Documentation
  text: Instructions détaillées de configuration du SDK
- link: /tracing/trace_collection/compatibility/go/
  tag: Documentation
  text: Frameworks Go pris en charge pour l'instrumentation automatique
- link: /tracing/trace_collection/custom_instrumentation/go/
  tag: Documentation
  text: Configuration manuelle des traces et des spans
- link: /tracing/trace_pipeline/ingestion_mechanisms/
  tag: Documentation
  text: Mécanismes d'ingestion
- link: https://github.com/DataDog/dd-trace-Go
  tag: Code source
  text: Référentiel de code source de la bibliothèque de traçage
title: Tutoriel - Activation du traçage pour une application Go sur Amazon ECS avec
  Fargate
---
## Présentation {#overview}

Ce tutoriel vous guide à travers les étapes d'activation du traçage sur un exemple d'application Go installé dans un cluster sur AWS Elastic Container Service (ECS) avec Fargate. Dans ce scénario, le Datadog Agent est également installé dans le cluster.

Pour d'autres scénarios, notamment l'application et l'Agent sur un host, l'application dans un conteneur et l'Agent sur un host, l'application et l'Agent sur une infrastructure cloud, ainsi que pour les applications écrites dans d'autres langages, consultez les autres [tutoriels d'activation du traçage][1]. Certains de ces autres tutoriels, par exemple ceux utilisant des conteneurs ou EKS, détaillent les différences observées dans Datadog entre l'instrumentation automatique et personnalisée. Ce tutoriel passe directement à un exemple entièrement instrumenté de manière personnalisée.

Ce tutoriel aborde également des sujets AWS de niveau intermédiaire ; il nécessite donc que vous ayez une certaine familiarité avec le réseau et les applications AWS. Si vous n'êtes pas très familier avec AWS et que vous essayez d'apprendre les bases de la configuration de Datadog APM, utilisez plutôt l'un des tutoriels sur les hosts ou les conteneurs.

Consultez [Traçage d'applications Go][2] pour obtenir une documentation complète et générale sur la configuration du traçage pour Go.  {{% tracing-go-v2 %}}

### Prérequis {#prerequisites}

- Un compte Datadog et une [clé d'API d'organisation][3]
- Git
- Docker
- Terraform
- Amazon ECS
- un référentiel Amazon ECR pour héberger des images
- Un utilisateur AWS IAM avec l'autorisation `AdministratorAccess`. Vous devez ajouter le profil à votre fichier d'informations d'identification local en utilisant la clé d'accès et la clé d'accès secrète. Pour plus d'informations, lisez [Configuration du SDK AWS pour Go V2][4].

## Installez l'application Go exemple {#install-the-sample-go-application}

Ensuite, installez une application exemple à tracer. L'exemple de code pour ce tutoriel se trouve sur [github.com/DataDog/apm-tutorial-golang.git][5]. Clonez le dépôt git en exécutant :

{{< code-block lang="shell" >}}
git clone https://github.com/DataDog/apm-tutorial-golang.git
{{< /code-block >}}

Le dépôt contient une application Go multi-services préconfigurée pour s'exécuter à l'intérieur de conteneurs Docker. Les fichiers YAML `docker-compose` pour créer les conteneurs sont situés dans le répertoire `docker`. Ce tutoriel utilise le fichier `service-docker-compose-ECS.yaml`, qui génère des conteneurs pour les services `notes` et `calendar` qui composent l'application exemple.

De plus, ce tutoriel utilise plusieurs fichiers de configuration dans le répertoire `terraform/Fargate` pour créer l'environnement permettant de déployer l'application exemple sur ECS avec Fargate.

### Configuration initiale d'ECS {#initial-ecs-setup}

L'application nécessite une configuration initiale, notamment l'ajout de votre profil AWS (déjà configuré avec les autorisations appropriées pour créer un cluster ECS et lire depuis ECR), de la région AWS et du référentiel Amazon ECR.

Ouvrez `terraform/Fargate/global_constants/variables.tf`. Remplacez les valeurs de variable ci-dessous par vos informations de compte AWS correctes :

```tf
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

Laissez la section `datadog_api_key` commentée pour le moment. Vous configurerez Datadog plus tard dans le tutoriel.

### Générer et téléverser les images de l'application {#build-and-upload-the-application-images}

Si vous n'êtes pas familier avec Amazon ECR, un registre pour les images de conteneur, il peut être utile de lire [Utilisation d'Amazon ECR avec l'interface de ligne de commande AWS][6].

Dans le répertoire `/docker` du projet exemple, exécutez les commandes suivantes :

1. Authentifiez-vous auprès d'ECR en fournissant votre nom d'utilisateur et votre mot de passe dans cette commande :
   {{< code-block lang="shell" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>{{< /code-block >}}

2. Générez une image Docker pour les applications exemples, en ajustant le paramètre de plateforme pour qu'il corresponde au vôtre :
   {{< code-block lang="shell" >}}
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-ECS.yaml build{{< /code-block >}}

3. Taguez les conteneurs avec la destination ECR :
   {{< code-block lang="shell" >}}
docker tag docker_notes:latest <ECR_REGISTRY_URL>:notes
docker tag docker_calendar:latest <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

4. Téléversez le conteneur vers le registre ECR :
   {{< code-block lang="shell" >}}
docker push <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

Votre application (sans traçage activé) est conteneurisée et disponible pour qu'ECS puisse la récupérer.

### Déployer l'application {#deploy-the-application}

Démarrez l'application et envoyez quelques requêtes sans traçage. Après avoir vu comment l'application fonctionne, vous l'instrumenterez à l'aide du SDK et du Datadog Agent.

Pour commencer, utilisez un script Terraform pour déployer sur Amazon ECS :

1. Depuis le répertoire `terraform/Fargate/deployment`, exécutez les commandes suivantes :

   ```shell
   terraform init
   terraform apply
   terraform state show 'aws_alb.application_load_balancer'
   ```

   **Remarque** : si la commande `terraform apply` renvoie un message concernant un bloc CIDR, le script permettant d'obtenir votre adresse IP n'a pas fonctionné sur votre machine locale. Pour corriger cela, définissez la valeur manuellement dans le fichier `terraform/Fargate/deployment/security.tf`. À l'intérieur du bloc `ingress` du `load_balancer_security_group`, changez la ligne `cidr_blocks` qui est commentée et mettez à jour la ligne d'exemple désormais décommentée avec l'adresse IP4 de votre machine.

2. Notez le nom DNS de l'équilibreur de charge. Vous utiliserez ce domaine de base dans les appels API vers l'application d'exemple. Attendez quelques minutes que les instances démarrent.

3. Ouvrez un autre terminal et envoyez des requêtes API pour tester l'application. L'application de notes est une API REST qui stocke les données dans une base de données H2 en mémoire s'exécutant dans le même conteneur. Envoyez-lui quelques commandes :

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[]`

   `curl -X POST 'BASE_DOMAIN:8080/notes?desc=hello'`
   : `{"id":1,"description":"hello"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes?id=1'`
   : `{"id":1,"description":"hello"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[{"id":1,"description":"hello"}]`

   `curl -X PUT 'BASE_DOMAIN:8080/notes/1?desc=UpdatedNote'`
   : `{"id":1,"description":"UpdatedNote"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[{"id":1,"description":"UpdatedNote"}]`

   `curl -X POST 'BASE_DOMAIN:8080/notes?desc=NewestNote&add_date=y'`
   : `{"id":2,"description":"NewestNote with date 12/02/2022."}`

      Cette commande appelle à la fois les services `notes` et `calendar`.

4. Après avoir constaté que l'application fonctionne, exécutez la commande suivante pour l'arrêter et nettoyer les ressources AWS afin de pouvoir activer le traçage :
   {{< code-block lang="shell" >}}
terraform destroy{{< /code-block >}}


## Activer le traçage {#enable-tracing}

Ensuite, configurez l'application Go pour activer le traçage.

Pour activer la prise en charge du traçage :

1. Décommentez les importations suivantes dans `apm-tutorial-golang/cmd/notes/main.go` :

   {{< code-block lang="go" filename="cmd/notes/main.go">}}
     sqltrace "github.com/DataDog/dd-trace-go/contrib/database/sql/v2"
     chitrace "github.com/DataDog/dd-trace-go/contrib/go-chi/chi/v2"
     httptrace "github.com/DataDog/dd-trace-go/contrib/net/http/v2"
     "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
   {{< /code-block >}}

1. Dans la fonction `main()`, décommentez les lignes suivantes :

   {{< code-block lang="go" filename="cmd/notes/main.go" >}}
   tracer.Start()
   defer tracer.Stop(){{< /code-block >}}

   {{< code-block lang="go" filename="cmd/notes/main.go" >}}
   client = httptrace.WrapClient(client, httptrace.RTWithResourceNamer(func(req *http.Request) string {
      return fmt.Sprintf("%s %s", req.Method, req.URL.Path)
   })){{< /code-block >}}

   {{< code-block lang="go" filename="cmd/notes/main.go" >}}
   r.Use(chitrace.Middleware(chitrace.WithService("notes"))){{< /code-block >}}

1. Dans `setupDB()`, décommentez les lignes suivantes :
   {{< code-block lang="go" filename="cmd/notes/main.go" >}}
   sqltrace.Register("sqlite3", &sqlite3.SQLiteDriver{}, sqltrace.WithService("db"))
   db, err := sqltrace.Open("sqlite3", "file::memory:?cache=shared"){{< /code-block >}}

   {{< code-block lang="go" filename="cmd/notes/main.go" >}}
   db, err := sql.Open("sqlite3", "file::memory:?cache=shared"){{< /code-block >}}

1. Les étapes ci-dessus ont activé le traçage automatique avec des bibliothèques entièrement prises en charge. Dans les cas où le code ne relève pas d'une bibliothèque prise en charge, vous pouvez créer des spans manuellement.

   Ouvrez `notes/notesController.go`. Cet exemple contient déjà du code commenté qui illustre les différentes manières de configurer un traçage personnalisé sur le code.

1. La fonction `makeSpanMiddleware` dans `notes/notesController.go` génère un middleware qui enveloppe une requête dans un span avec le nom fourni. Décommentez les lignes suivantes :

   {{< code-block lang="go" disable_copy="true" filename="notes/notesController.go" collapsible="true" >}}
   r.Get("/notes", nr.GetAllNotes)                // GET /notes
   r.Post("/notes", nr.CreateNote)                // POST /notes
   r.Get("/notes/{noteID}", nr.GetNoteByID)       // GET /notes/123
   r.Put("/notes/{noteID}", nr.UpdateNoteByID)    // PUT /notes/123
   r.Delete("/notes/{noteID}", nr.DeleteNoteByID) // DELETE /notes/123{{< /code-block >}}

   {{< code-block lang="go" disable_copy="true" filename="notes/notesController.go" collapsible="true" >}}
   r.Get("/notes", makeSpanMiddleware("GetAllNotes", nr.GetAllNotes))               // GET /notes
   r.Post("/notes", makeSpanMiddleware("CreateNote", nr.CreateNote))                // POST /notes
   r.Get("/notes/{noteID}", makeSpanMiddleware("GetNote", nr.GetNoteByID))          // GET /notes/123
   r.Put("/notes/{noteID}", makeSpanMiddleware("UpdateNote", nr.UpdateNoteByID))    // PUT /notes/123
   r.Delete("/notes/{noteID}", makeSpanMiddleware("DeleteNote", nr.DeleteNoteByID)) // DELETE /notes/123{{< /code-block >}}

   Supprimez également le commentaire autour de l'importation suivante :

   {{< code-block lang="go" disable_copy="true" filename="notes/notesController.go" collapsible="true" >}}
    "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
   {{< /code-block >}}

1. La fonction `doLongRunningProcess` crée des spans enfants à partir d'un contexte parent. Supprimez les commentaires pour l'activer :
   {{< code-block lang="go" filename="notes/notesHelper.go" disable_copy="true" collapsible="true" >}}
   func doLongRunningProcess(ctx context.Context) {
    childSpan, ctx := tracer.StartSpanFromContext(ctx, "traceMethod1")
    childSpan.SetTag(ext.ResourceName, "NotesHelper.doLongRunningProcess")
    defer childSpan.Finish()

    time.Sleep(300 * time.Millisecond)
    log.Println("Hello from the long running process in Notes")
    privateMethod1(ctx)
  }{{< /code-block >}}

1. La fonction `privateMethod1` montre comment créer un service complètement distinct à partir d'un contexte. Supprimez les commentaires pour l'activer :

   {{< code-block lang="go" filename="notes/notesHelper.go" disable_copy="true" collapsible="true" >}}
func privateMethod1(ctx context.Context) {
   childSpan, _ := tracer.StartSpanFromContext(ctx, "manualSpan1",
      tracer.SpanType("web"),
      tracer.ServiceName("noteshelper"),
   )
   childSpan.SetTag(ext.ResourceName, "privateMethod1")
   defer childSpan.Finish()

   time.Sleep(30 * time.Millisecond)
   log.Println("Hello from the custom privateMethod1 in Notes")
}
{{< /code-block >}}

   Pour plus d'informations sur le traçage personnalisé, consultez [Go Custom Instrumentation][7].

1. Ouvrez `terraform/Fargate/deployment/main.tf`. L'application exemple contient déjà les configurations de base nécessaires pour exécuter le Datadog Agent sur ECS Fargate et collecter des traces : la clé d'API (que vous configurez à l'étape suivante), l'activation d'ECS Fargate et l'activation de l'APM. La définition est fournie dans la tâche `notes` et la tâche `calendar`.

1. Fournissez une valeur pour la variable de clé d'API. Ouvrez `terraform/Fargate/global_constants/variables.tf`, décommentez la section `output "datadog_api_key"` et fournissez la clé d'API Datadog de votre organisation.

1. [Universal Service Tags][8] identifient les services tracés à travers différentes versions et environnements de déploiement afin qu'ils puissent être corrélés dans Datadog et que vous puissiez les utiliser pour effectuer des recherches et des filtrages. Les trois variables d'environnement utilisées pour Unified Service Tagging sont `DD_SERVICE`, `DD_ENV` et `DD_VERSION`. Pour les applications déployées sur ECS, ces variables d'environnement sont définies dans la définition de tâche pour les conteneurs.

   Pour ce tutoriel, les variables d'environnement sont déjà définies dans le fichier `/terraform/Fargate/deployment/main.tf` pour les applications de notes et de calendrier. Par exemple, pour `notes` :

   ```yaml
   {
    ...

      name : "notes-task",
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
          value : "calendar.apmlocalgo"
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
    },

    ...
   ```
   Et pour `calendar` :

   ```yaml
   ...

      name : "calendar-task",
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

   Vous pouvez également voir que les étiquettes Docker pour les mêmes valeurs de balises de service universel `service`, `env` et `version` sont définies. Cela vous permet également d'obtenir des métriques Docker une fois que votre application est en cours d'exécution.

### Reconstruire et téléverser l'image de l'application {#rebuild-and-upload-the-application-image}

Reconstruisez l'image avec le traçage activé en utilisant les [mêmes étapes qu'auparavant](#build-and-upload-the-application-images) :

{{< code-block lang="shell" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-ECS.yaml build
docker tag docker_notes:latest <ECR_REGISTRY_URL>:notes
docker tag docker_calendar:latest <ECR_REGISTRY_URL>:calendar
docker push <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

Votre application multiservice avec le traçage activé est conteneurisée et disponible pour être extraite par ECS.

## Lancer l'application pour voir les traces {#launch-the-app-to-see-traces}

Redéployez l'application et testez l'API :

1. Redéployez l'application sur Amazon ECS en utilisant les [mêmes commandes Terraform qu'auparavant](#deploy-the-application), mais avec la version instrumentée des fichiers de configuration. Depuis le répertoire `terraform/Fargate/deployment`, exécutez les commandes suivantes :

   ```shell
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

   `curl -X PUT 'BASE_DOMAIN:8080/notes/1?desc=UpdatedNote'`
   : `{"id":1,"description":"UpdatedNote"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[{"id":1,"description":"hello"}]`

   `curl -X POST 'BASE_DOMAIN:8080/notes?desc=NewestNote&add_date=y'`
   : `{"id":2,"description":"NewestNote with date 12/02/2022."}`
   : Cette commande appelle à la fois les services `notes` et `calendar`.

4. Patientez quelques instants et consultez votre interface utilisateur Datadog. Accédez à [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][9]. La liste des traces affiche quelque chose comme ceci :
   {{< img src="tracing/guide/tutorials/tutorial-go-host-traces2.png" alt="La vue des traces affiche les données de trace provenant du host." style="width:100%;" >}}

   Il existe des entrées pour la base de données (`db`) et l'application `notes`. La liste des traces affiche tous les spans, leur heure de début, la ressource suivie par chaque span et leur durée.

Si vous ne voyez pas de traces, effacez tout filtre dans le champ {{< ui >}}Traces{{< /ui >}}Search (il filtre parfois sur une variable d'environnement telle que `ENV` que vous n'utilisez pas).

### Examiner une trace {#examine-a-trace}

Sur la page Traces, cliquez sur une trace `POST /notes` pour afficher un graphique en flamme montrant la durée de chaque span et les autres spans survenus avant sa fin. La barre en haut du graphique représente le span que vous avez sélectionné sur l'écran précédent (dans ce cas, le point d'entrée initial dans l'application de notes).

La largeur d'une barre indique le temps nécessaire à son exécution. Une barre située à un niveau inférieur représente un span qui se termine pendant la durée d'un span représenté par une barre située à un niveau supérieur.

Le graphique en flamme pour une trace `POST` ressemble à ceci :

{{< img src="tracing/guide/tutorials/tutorial-go-host-post-flame.png" alt="Un graphique en flamme pour une trace POST." style="width:100%;" >}}

Une trace `GET /notes` ressemble à ceci :

{{< img src="tracing/guide/tutorials/tutorial-go-host-get-flame.png" alt="Un graphique en flamme pour une trace GET." style="width:100%;" >}}

Pour plus d'informations, consultez [Instrumentation personnalisée][7].

Le traçage d'une seule application est un excellent début, mais sa véritable valeur réside dans la visualisation du flux des requêtes à travers vos services. C'est ce qu'on appelle le _traçage distribué_. Cliquez sur la trace du dernier appel API, celui qui a ajouté une date à la note, pour voir une trace distribuée entre les deux services :

{{< img src="tracing/guide/tutorials/tutorial-go-host-distributed.png" alt="Un graphique en flamme pour une trace distribuée." style="width:100%;" >}}

Ce graphique en flamme combine les interactions de plusieurs applications :
- Le premier span est une requête POST envoyée par l'utilisateur et traitée par le routeur `chi` via la bibliothèque `go-chi` prise en charge.
- Le deuxième span est une fonction `createNote` qui a été tracée manuellement par la fonction `makeSpanMiddleware`. La fonction a créé un span à partir du contexte de la requête HTTP.
- Le span suivant est la requête envoyée par l'application de notes à l'aide de la bibliothèque `http` prise en charge et du client initialisé dans le fichier `main.go`. Cette requête GET est envoyée à l'application de calendrier. Les spans de l'application de calendrier apparaissent en bleu car il s'agit d'un service distinct.
- Dans l'application de calendrier, un routeur `go-chi` gère la requête GET et la fonction `GetDate` est tracée manuellement avec son propre span sous la requête GET.
- Enfin, l'appel violet `db` constitue un service distinct issu de la bibliothèque `sql` prise en charge. Il apparaît au même niveau que la requête `GET /Calendar` car tous deux sont appelés par le span parent `CreateNote`.

Lorsque vous avez terminé votre exploration, libérez toutes les ressources et supprimez les déploiements :

{{< code-block lang="shell" >}}
terraform destroy
{{< /code-block >}}

## Dépannage {#troubleshooting}

Si vous ne recevez pas les traces comme prévu, configurez le mode débogage pour le traceur Go. Lisez [Activer le mode débogage][10] pour en savoir plus.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tracing/guide/#enabling-tracing-tutorials
[2]: /fr/tracing/trace_collection/dd_libraries/go/
[3]: /fr/account_management/api-app-keys/
[4]: https://aws.github.io/aws-sdk-go-v2/docs/configuring-sdk/#specifying-credentials
[5]: https://github.com/DataDog/apm-tutorial-golang
[6]: https://docs.aws.amazon.com/AmazonECR/latest/userguide/getting-started-cli.html
[7]: /fr/tracing/trace_collection/custom_instrumentation/go/
[8]: /fr/getting_started/tagging/unified_service_tagging/
[9]: https://app.datadoghq.com/apm/traces
[10]: /fr/tracing/troubleshooting/tracer_debug_logs/?code-lang=go
[11]: /fr/tracing/trace_collection/custom_instrumentation/go/migration