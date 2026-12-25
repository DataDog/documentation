---
description: Tutoriel étape par étape pour activer le traçage distribué pour une application
  Go et le Datadog Agent s'exécutant dans des conteneurs distincts.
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
  text: Dépôt de code source de la bibliothèque de traçage
title: Tutoriel - Activation du traçage pour une application Go et le Datadog Agent
  dans des conteneurs
---
## Présentation {#overview}

Ce tutoriel vous guide à travers les étapes permettant d'activer le traçage sur un exemple d'application Go installée dans un conteneur. Dans ce scénario, le Datadog Agent est également installé dans un conteneur.

Pour d'autres scénarios, notamment l'application et l'Agent sur un host, l'application et l'Agent sur une infrastructure cloud, ainsi que les applications écrites dans d'autres langages, consultez les autres [tutoriels d'activation du traçage][1].

Consultez [Traçage d'applications Go][2] pour obtenir une documentation complète et générale sur la configuration du traçage pour Go. {{% tracing-go-v2 %}}

### Prérequis {#prerequisites}

- Un compte Datadog et une [clé d'API d'organisation][3]
- Git
- Docker
- Curl
- Go version 1.18+
- Make et GCC

## Installer l'exemple d'application Go conteneurisée {#install-the-sample-containerized-go-application}

L'exemple de code pour ce tutoriel se trouve sur GitHub, à l'adresse [github.com/DataDog/apm-tutorial-golang.git][9]. Pour commencer, clonez le dépôt Git :

{{< code-block lang="shell" >}}
git clone https://github.com/DataDog/apm-tutorial-golang.git
{{< /code-block >}}

Le dépôt contient une application Go multi-services préconfigurée pour être exécutée dans des conteneurs Docker. L'application exemple se compose d'une application de notes de base et d'une application de calendrier, chacune dotée d'une API REST pour ajouter et modifier des données. Les fichiers YAML `docker-compose` sont situés dans le répertoire `docker`.

Ce tutoriel utilise le fichier `all-docker-compose.yaml`, qui construit des conteneurs pour les applications de notes et de calendrier ainsi que pour le Datadog Agent.

### Démarrage et test de l'application exemple {#starting-and-exercising-the-sample-application}

1. Construisez les conteneurs de l'application en exécutant :
   {{< code-block lang="shell" >}}
   docker-compose -f all-docker-compose.yaml build{{< /code-block >}}

1. Démarrez les conteneurs :

   {{< code-block lang="shell" >}}
   docker-compose -f all-docker-compose.yaml up -d{{< /code-block >}}

1. Vérifiez que les conteneurs sont en cours d'exécution avec la commande `docker ps`. Vous devriez voir quelque chose comme ceci :
   {{< code-block lang="shell" disable_copy="true" >}}
   CONTAINER ID   IMAGE                                  COMMAND                  CREATED              STATUS                          PORTS                    NAMES
   0a4704ebed09   docker-notes                           "./cmd/notes/notes"      About a minute ago   Up About a minute               0.0.0.0:8080->8080/tcp   notes
   9c428d7f7ad1   docker-calendar                        "./cmd/calendar/cale…"   About a minute ago   Up About a minute               0.0.0.0:9090->9090/tcp   calendar
   b2c2bafa6b36   registry.datadoghq.com/agent:latest    "/bin/entrypoint.sh"     About a minute ago   Up About a minute (unhealthy)   8125/udp, 8126/tcp       datadog-ag
   {{< /code-block >}}

1. L'application `notes` exemple est une API REST de base qui stocke les données dans une base de données en mémoire. Utilisez `curl` pour envoyer quelques requêtes API :

   `curl localhost:8080/notes`
   : Renvoie `[]` car il n'y a encore rien dans la base de données

   `curl -X POST 'localhost:8080/notes?desc=hello'`
   : Ajoute une note avec la description `hello` et une valeur d'ID de `1`. Renvoie `{"id":1,"description":"hello"}`

   `curl localhost:8080/notes/1`
   : Renvoie la note dont la valeur `id` est `1` : `{"id":1,"description":"hello"}`

   `curl -X POST 'localhost:8080/notes?desc=otherNote'`
   : Ajoute une note avec la description `otherNote` et une valeur d'ID de `2`. Renvoie `{"id":2,"description":"otherNote"}`

   `curl localhost:8080/notes`
   : Renvoie le contenu de la base de données : `[{"id":1,"description":"hello"},{"id";2,"description":"otherNote"}]`

1. Exécutez d'autres appels API pour voir l'application en action. Une fois terminé, arrêtez et supprimez les conteneurs et assurez-vous qu'ils ont bien été supprimés :
   {{< code-block lang="shell" >}}
   docker-compose -f all-docker-compose.yaml down
   docker-compose -f all-docker-compose.yaml rm{{< /code-block >}}

## Activer le traçage {#enable-tracing}

Ensuite, configurez l'application Go pour activer le traçage. Comme l'Agent s'exécute dans un conteneur, il n'est pas nécessaire d'installer quoi que ce soit.

Pour activer la prise en charge du traçage, décommentez les importations suivantes dans `apm-tutorial-golang/cmd/notes/main.go` :

{{< code-block lang="go" filename="cmd/notes/main.go" >}}
    sqltrace "github.com/DataDog/dd-trace-go/contrib/database/sql/v2"
    chitrace "github.com/DataDog/dd-trace-go/contrib/go-chi/chi/v2"
    httptrace "github.com/DataDog/dd-trace-go/contrib/net/http/v2" 
    "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer" 
{{< /code-block >}}

Dans la fonction `main()`, décommentez les lignes suivantes :

{{< code-block lang="go" filename="cmd/notes/main.go" >}}
tracer.Start()
defer tracer.Stop()
{{< /code-block >}}

{{< code-block lang="go" filename="cmd/notes/main.go" >}}
client = httptrace.WrapClient(client, httptrace.RTWithResourceNamer(func(req *http.Request) string {
   return fmt.Sprintf("%s %s", req.Method, req.URL.Path)
}))
{{< /code-block >}}

{{< code-block lang="go" filename="cmd/notes/main.go" >}}
r.Use(chitrace.Middleware(chitrace.WithService("notes")))
{{< /code-block >}}

Dans `setupDB()`, décommentez les lignes suivantes :

{{< code-block lang="go" filename="cmd/notes/main.go" >}}
sqltrace.Register("sqlite3", &sqlite3.SQLiteDriver{}, sqltrace.WithService("db"))
db, err := sqltrace.Open("sqlite3", "file::memory:?cache=shared")
{{< /code-block >}}

Décommentez la ligne suivante :
{{< code-block lang="go" filename="cmd/notes/main.go" >}}
db, err := sql.Open("sqlite3", "file::memory:?cache=shared")
{{< /code-block >}}

## Ajouter le conteneur de l'Agent {#add-the-agent-container}

Ajoutez le Datadog Agent dans la section services de votre fichier `all-docker-compose.yaml` pour ajouter l'Agent à votre build :

1. Décommentez la configuration de l'Agent et spécifiez votre propre [clé d'API Datadog][3] :
   {{< code-block lang="yaml" filename="docker/all-docker-compose.yaml">}}
     datadog-agent:
     container_name: datadog-agent
     image: "registry.datadoghq.com/agent:latest"
     pid: host
     environment:
       - DD_API_KEY=<DD_API_KEY_HERE>
       - DD_APM_ENABLED=true
       - DD_APM_NON_LOCAL_TRAFFIC=true
     volumes:
       - /var/run/docker.sock:/var/run/docker.sock
       - /proc/:/host/proc/:ro
       - /sys/fs/cgroup:/host/sys/fs/cgroup:ro
   {{< /code-block >}}

1. Décommentez les champs `depends_on` pour `datadog-agent` dans le conteneur `notes`.

1. Observez que dans la section de service `notes`, la variable d'environnement `DD_AGENT_HOST` est définie sur le nom de host du conteneur de l'Agent. Votre section de conteneur `notes` devrait ressembler à ceci :
   {{< code-block lang="yaml" filename="docker/all-docker-compose.yaml">}}
   notes:
    container_name: notes
    restart: always
    build:
      context: ../
      dockerfile: ../dockerfile.notes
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
#     - CALENDAR_HOST=calendar
    depends_on:
#     - calendar
      - datadog-agent
   {{< /code-block >}}
   Vous configurerez les sections et variables `calendar` plus tard dans ce tutoriel.

## Lancer les conteneurs pour explorer l'instrumentation automatique {#launch-the-containers-to-explore-automatic-instrumentation}

Maintenant que le SDK est installé, lancez vos conteneurs d'application et commencez à recevoir des traces. Exécutez les commandes suivantes :

{{< code-block lang="shell" >}}
docker-compose -f all-docker-compose.yaml build
docker-compose -f all-docker-compose.yaml up -d{{< /code-block >}}

Pour commencer à générer et à collecter des traces, lancez à nouveau l'application avec `make run`.

Vous pouvez vérifier que l'Agent fonctionne en observant la sortie continue dans le terminal ou en ouvrant [Events Explorer][8] dans Datadog pour y voir l'événement de démarrage de l'Agent :

{{< img src="tracing/guide/tutorials/tutorial-python-container-agent-start-event.png" alt="Événement de démarrage de l'Agent affiché dans Events Explorer" style="width:100%;" >}}

Utilisez `curl` pour envoyer à nouveau des requêtes à l'application :

`curl localhost:8080/notes`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

Patientez quelques instants et consultez votre interface utilisateur Datadog. Accédez à [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11]. La liste Traces affiche quelque chose comme ceci :

{{< img src="tracing/guide/tutorials/tutorial-go-host-traces2.png" alt="La vue Traces affiche les données de trace provenant du host." style="width:100%;" >}}

Il existe des entrées pour la base de données (`db`) et l'application `notes`. La liste des traces affiche tous les spans, leur heure de début, la ressource suivie par chaque span et le temps nécessaire à leur exécution.

Si vous ne voyez pas de traces, effacez tout filtre dans le champ {{< ui >}}Traces{{< /ui >}} Search (parfois, il filtre sur une variable d'environnement telle que `ENV` que vous n'utilisez pas).

### Examiner une trace {#examine-a-trace}

Sur la page Traces, cliquez sur une trace `POST /notes`, et vous verrez un graphique en flammes qui montre combien de temps chaque span a pris et quels autres spans se sont produits avant qu'un span ne soit terminé. La barre en haut du graphique est le span que vous avez sélectionné sur l'écran précédent (dans ce cas, le point d'entrée initial dans l'application de notes).

La largeur d'une barre indique le temps nécessaire à l'exécution du span qu'elle représente. Une barre à une profondeur inférieure représente un span qui se termine pendant la durée de vie d'une barre à une profondeur supérieure.

Le graphique en flammes pour une trace `POST` ressemble à ceci :

{{< img src="tracing/guide/tutorials/tutorial-go-host-post-flame.png" alt="Un graphique en flammes pour une trace POST." style="width:100%;" >}}

Une trace `GET /notes` ressemble à ceci :

{{< img src="tracing/guide/tutorials/tutorial-go-host-get-flame.png" alt="Un graphique en flammes pour une trace GET." style="width:100%;" >}}

## Configuration du traçage {#tracing-configuration}

Vous pouvez configurer le SDK pour ajouter des tags à la télémétrie qu'il envoie à Datadog. Les tags aident à regrouper, filtrer et afficher les données de manière significative dans les dashboards et les graphiques. Pour ajouter des tags, spécifiez des variables d'environnement lors de l'exécution de l'application. Le projet `Makefile` inclut les variables d'environnement `DD_ENV`, `DD_SERVICE` et `DD_VERSION`, qui sont définies pour activer [Unified Service Tagging][17] :

{{< code-block lang="go" filename="docker/all-docker-compose.yaml" disable_copy="true" >}}
environment:
  - DD_API_KEY=<DD_API_KEY_HERE>
  - DD_APM_ENABLED=true
  - DD_APM_NON_LOCAL_TRAFFIC=true
{{< /code-block >}}

Pour plus d'informations sur les options de configuration disponibles, consultez [Configuring the Go SDK][14].

### Utiliser l'instrumentation automatique {#use-automatic-instrumentation}

Datadog dispose de plusieurs bibliothèques entièrement prises en charge pour Go qui permettent un traçage automatique lorsqu'elles sont implémentées dans le code. Dans le fichier `cmd/notes/main.go`, vous pouvez voir que les bibliothèques `go-chi`, `sql` et `http` sont utilisées comme alias des bibliothèques Datadog correspondantes : `chitrace`, `sqltrace` et `httptrace`, respectivement :

{{< code-block lang="go" filename="cmd/notes/main.go" disable_copy="true" collapsible="true" >}}
import (
  ...
  
  sqltrace "github.com/DataDog/dd-trace-go/contrib/database/sql/v2"
  chitrace "github.com/DataDog/dd-trace-go/contrib/go-chi/chi/v2"
  httptrace "github.com/DataDog/dd-trace-go/contrib/net/http/v2"
  ...
)
{{< /code-block >}}

Dans `cmd/notes/main.go`, les bibliothèques Datadog sont initialisées avec l'option `WithService`. Par exemple, la bibliothèque `chitrace` est initialisée comme suit :

{{< code-block lang="go" filename="cmd/notes/main.go" disable_copy="true" collapsible="true" >}}
r := chi.NewRouter()
r.Use(middleware.Logger)
r.Use(chitrace.Middleware(chitrace.WithService("notes")))
r.Mount("/", nr.Register())
{{< /code-block >}}

L'utilisation de `chitrace.WithService("notes")` garantit que tous les éléments tracés par la bibliothèque relèvent du nom de service `notes`.

Le fichier `main.go` contient davantage d'exemples d'implémentation pour chacune de ces bibliothèques. Pour une liste exhaustive des bibliothèques, consultez [Exigences de compatibilité Go][16].

### Utiliser le traçage personnalisé avec le contexte {#use-custom-tracing-with-context}

Dans les cas où le code ne relève pas d'une bibliothèque prise en charge, vous pouvez créer des spans manuellement.

Supprimez les commentaires autour de la fonction `makeSpanMiddleware` dans `notes/notesController.go`. Il génère un middleware qui enveloppe une requête dans un span portant le nom fourni. Pour utiliser cette fonction, commentez les lignes suivantes :

{{< code-block lang="go" filename="notes/notesController.go" disable_copy="true" collapsible="true" >}}
r.Get("/notes", nr.GetAllNotes)                // GET /notes
r.Post("/notes", nr.CreateNote)                // POST /notes
r.Get("/notes/{noteID}", nr.GetNoteByID)       // GET /notes/123
r.Put("/notes/{noteID}", nr.UpdateNoteByID)    // PUT /notes/123
r.Delete("/notes/{noteID}", nr.DeleteNoteByID) // DELETE /notes/123
{{< /code-block >}}

Supprimez les commentaires autour des lignes suivantes :

{{< code-block lang="go" disable_copy="true" filename="notes/notesController.go" collapsible="true" >}}
r.Get("/notes", makeSpanMiddleware("GetAllNotes", nr.GetAllNotes))               // GET /notes
r.Post("/notes", makeSpanMiddleware("CreateNote", nr.CreateNote))                // POST /notes
r.Get("/notes/{noteID}", makeSpanMiddleware("GetNote", nr.GetNoteByID))          // GET /notes/123
r.Put("/notes/{noteID}", makeSpanMiddleware("UpdateNote", nr.UpdateNoteByID))    // PUT /notes/123
r.Delete("/notes/{noteID}", makeSpanMiddleware("DeleteNote", nr.DeleteNoteByID)) // DELETE /notes/123
{{< /code-block >}}

Supprimez également le commentaire autour de l'importation suivante :

{{< code-block lang="go" filename="notes/notesController.go" disable_copy="true" collapsible="true" >}}
"github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
{{< /code-block >}}

Il existe plusieurs exemples de traçage personnalisé dans l'application d'exemple. Voici quelques exemples supplémentaires. Supprimez les commentaires pour activer ces spans :

La fonction `doLongRunningProcess` crée des spans enfants à partir d'un contexte parent :

{{< code-block lang="go" filename="notes/notesHelper.go" disable_copy="true" collapsible="true" >}}
func doLongRunningProcess(ctx context.Context) {
	childSpan, ctx := tracer.StartSpanFromContext(ctx, "traceMethod1")
	childSpan.SetTag(ext.ResourceName, "NotesHelper.doLongRunningProcess")
	defer childSpan.Finish()

	time.Sleep(300 * time.Millisecond)
	log.Println("Hello from the long running process in Notes")
	privateMethod1(ctx)
}
{{< /code-block >}}

La fonction `privateMethod1` montre comment créer un service complètement distinct à partir d'un contexte :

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

Pour plus d'informations sur le traçage personnalisé, consultez [Instrumentation personnalisée Go][12].

## Ajouter une seconde application pour voir les traces distribuées {#add-a-second-application-to-see-distributed-traces}

Le traçage d'une seule application est un excellent début, mais la véritable valeur du traçage réside dans la visualisation du flux des requêtes à travers vos services. C'est ce qu'on appelle le _traçage distribué_.

Le projet d'exemple comprend une seconde application appelée `calendar` qui renvoie une date aléatoire à chaque appel. L'endpoint `POST` de l'application de notes possède un second paramètre de requête nommé `add_date`. Lorsqu'il est défini sur `y`, l'application de notes appelle l'application de calendrier pour obtenir une date à ajouter à la note.

Pour activer le traçage dans l'application de calendrier :

1. Décommentez les lignes suivantes dans `cmd/calendar/main.go` :
   {{< code-block lang="go" filename="cmd/calendar/main.go" disable_copy="true" collapsible="true" >}}
   chitrace "github.com/DataDog/dd-trace-go/contrib/go-chi/chi/v2" // 2.x
    "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer" // 2.x
   {{< /code-block >}}

   {{< code-block lang="go" filename="cmd/calendar/main.go" disable_copy="true" collapsible="true" >}}
   tracer.Start()
   defer tracer.Stop()
   {{< /code-block >}}

   {{< code-block lang="go" filename="cmd/calendar/main.go" disable_copy="true" collapsible="true" >}}
   r.Use(chitrace.Middleware(chitrace.WithService("calendar")))
   {{< /code-block >}}

1. Ouvrez `docker/all-docker-compose.yaml` et décommentez le service `calendar` pour configurer le host de l'Agent et les balises de service unifiées pour l'application et pour Docker :
   {{< code-block lang="yaml" filename="docker/all-docker-compose.yaml" >}}
   calendar:
     container_name: calendar
     restart: always
     build:
       context: ../
       dockerfile: ../dockerfile.calendar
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
   {{< /code-block >}}
1. Dans la section du service `notes`, décommentez la variable d'environnement `CALENDAR_HOST` et l'entrée `calendar` dans `depends_on` pour établir les connexions nécessaires entre les deux applications. Votre service de notes devrait ressembler à ceci :
   {{< code-block lang="yaml" filename="docker/all-docker-compose.yaml" >}}
   notes:
     container_name: notes
     restart: always
     build:
       context: ../
       dockerfile: ../dockerfile.notes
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
       - CALENDAR_HOST=calendar
     depends_on:
       - calendar
       - datadog-agent
   {{< /code-block >}}

1. Arrêtez tous les conteneurs en cours d'exécution :
   {{< code-block lang="shell" >}}
   docker-compose -f all-docker-compose.yaml down{{< /code-block >}}

1. Démarrez vos conteneurs d'application :
   {{< code-block lang="shell" >}}
   docker-compose -f all-docker-compose.yaml build
   docker-compose -f all-docker-compose.yaml up -d{{< /code-block >}}

1. Envoyez une requête POST avec le paramètre `add_date` :
   {{< code-block lang="go">}}curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'{{< /code-block >}}

1. Dans le Trace Explorer, cliquez sur cette dernière trace `notes` pour voir une trace distribuée entre les deux services :
   {{< img src="tracing/guide/tutorials/tutorial-go-host-distributed.png" alt="Un graphique en flammes pour une trace distribuée." style="width:100%;" >}}

Ce graphique en flammes combine les interactions de plusieurs applications :
- Le premier span est une requête POST envoyée par l'utilisateur et gérée par le routeur `chi` via la bibliothèque `go-chi` prise en charge.
- Le deuxième span est une fonction `createNote` qui a été tracée manuellement par la fonction `makeSpanMiddleware`. La fonction a créé un span à partir du contexte de la requête HTTP.
- Le span suivant est la requête envoyée par l'application de notes à l'aide de la bibliothèque `http` prise en charge et du client initialisé dans le fichier `main.go`. Cette requête GET est envoyée à l'application de calendrier. Les spans de l'application de calendrier apparaissent en bleu car il s'agit d'un service distinct.
- Dans l'application de calendrier, un routeur `go-chi` gère la requête GET et la fonction `GetDate` est tracée manuellement avec son propre span sous la requête GET.
- Enfin, l'appel `db` violet constitue un service à part entière issu de la bibliothèque `sql` prise en charge. Il apparaît au même niveau que la requête `GET /Calendar` car tous deux sont appelés par le span parent `CreateNote`.

## Dépannage {#troubleshooting}

Si vous ne recevez pas les traces comme prévu, configurez le mode débogage pour le traceur Go. Lisez [Activer le mode débogage][13] pour en savoir plus.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tracing/guide/#enabling-tracing-tutorials
[2]: /fr/tracing/trace_collection/dd_libraries/go/
[3]: /fr/account_management/api-app-keys/
[4]: /fr/tracing/trace_collection/compatibility/go/
[5]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[6]: /fr/getting_started/site/
[7]: https://www.baeldung.com/go-instrumentation
[8]: https://app.datadoghq.com/event/explorer
[9]: https://github.com/DataDog/apm-tutorial-golang
[10]: /fr/getting_started/tagging/unified_service_tagging/#non-containerized-environment
[11]: https://app.datadoghq.com/apm/traces
[12]: /fr/tracing/trace_collection/custom_instrumentation/go/
[13]: /fr/tracing/troubleshooting/tracer_debug_logs/?code-lang=go
[14]: /fr/tracing/trace_collection/library_config/go/
[15]: /fr/tracing/trace_pipeline/ingestion_mechanisms/?tab=Go
[16]: /fr/tracing/trace_collection/compatibility/go/#library-compatibility
[17]: /fr/getting_started/tagging/unified_service_tagging/
[18]: /fr/tracing/trace_collection/custom_instrumentation/go/migration