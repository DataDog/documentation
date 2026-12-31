---
description: Tutoriel pas à pas pour activer le traçage distribué d'une application
  Go exécutée sur le même host que le Datadog Agent.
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
  text: Dépôt du code source de la bibliothèque de traçage open source
- link: /tracing/trace_collection/proxy_setup/apigateway
  tag: Documentation
  text: Instrumentation d'Amazon API Gateway
title: Tutoriel - Activation du traçage pour une application Go sur le même host que
  le Datadog Agent
---
## Présentation {#overview}

Ce tutoriel vous explique comment activer le traçage d'un exemple d'application Go installé sur un host. Dans ce scénario, vous installez un Datadog Agent sur le même host que l'application.

Pour d'autres scénarios, notamment les applications dans des conteneurs ou sur une infrastructure cloud, l'Agent dans un conteneur et les applications écrites dans d'autres langages, consultez les autres [tutoriels d'activation du traçage][1].

Consultez [Traçage d'applications Go][2] pour obtenir une documentation générale et détaillée sur la configuration du traçage Go.

### Prérequis {#prerequisites}

- Un compte Datadog et une [clé d'API d'organisation][3]
- Un host Linux physique ou virtuel avec un accès root lors de l'utilisation de `sudo`. Le host doit répondre aux exigences suivantes :
  - Git
  - Curl
  - Go version 1.18+
  - Make et GCC

## Installer l'Agent {#install-the-agent}

Si vous n'avez pas installé de Datadog Agent sur votre machine, accédez à [{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Agent{{< /ui >}}][5] et sélectionnez votre système d'exploitation. Par exemple, sur la plupart des plateformes Linux, vous pouvez installer l'Agent en exécutant le script suivant, en remplaçant `<YOUR_API_KEY>` par votre [clé d'API Datadog][3] :

{{< code-block lang="shell" >}}
DD_AGENT_MAJOR_VERSION=7 DD_API_KEY=<YOUR_API_KEY> DD_SITE="datadoghq.com" bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"{{< /code-block >}}

Pour envoyer des données vers un site Datadog autre que `datadoghq.com`, remplacez la variable d'environnement `DD_SITE` par [votre site Datadog][6].

Vérifiez que l'Agent est en cours d'exécution et qu'il envoie des données à Datadog en accédant à [{{< ui >}}Events{{< /ui >}} > {{< ui >}}Explorer{{< /ui >}}][8], en filtrant éventuellement par la facette Source `Datadog`, et en recherchant un événement confirmant l'installation de l'Agent sur le host :

{{< img src="tracing/guide/tutorials/tutorial-python-host-agent-verify.png" alt="Event Explorer affichant un message de Datadog indiquant que l'Agent a été installé sur un host." style="width:70%;" >}}

<div class="alert alert-info">Si, après quelques minutes, vous ne voyez pas votre host dans Datadog (sous <strong>Infrastructure > Hostmap</strong>), assurez-vous d'avoir utilisé la clé d'API correcte pour votre organisation, disponible sous <a href="https://app.datadoghq.com/organization-settings/api-keys"><strong>Organization Settings > API Keys</strong></a>.</div>

## Installer et exécuter un exemple d'application Go {#install-and-run-a-sample-go-application}

Ensuite, installez un exemple d'application à tracer. L'exemple de code pour ce tutoriel est disponible sur [github.com/DataDog/apm-tutorial-golang.git][9]. Clonez le dépôt git en exécutant :

{{< code-block lang="shell" >}}
git clone https://github.com/DataDog/apm-tutorial-golang.git
{{< /code-block >}}

Compilez l'exemple d'application à l'aide de la commande suivante. La commande peut prendre un certain temps lors de sa première exécution :

{{< code-block lang="shell" >}}
make runNotes
{{< /code-block >}}

L'exemple d'application `notes` est une API REST basique qui stocke des données dans une base de données en mémoire. Utilisez `curl` pour envoyer quelques requêtes API :

`curl localhost:8080/notes`
: Renvoie `[]` car la base de données est encore vide

`curl -X POST 'localhost:8080/notes?desc=hello'`
: Ajoute une note avec la description `hello` et une valeur d'ID de `1`. Renvoie `{"id":1,"description":"hello"}`.

`curl localhost:8080/notes/1`
: Renvoie la note dont la valeur de `id` est `1`: `{"id":1,"description":"hello"}`

`curl -X POST 'localhost:8080/notes?desc=otherNote'`
: Ajoute une note avec la description `otherNote` et une valeur d'ID de `2`. Renvoie `{"id":2,"description":"otherNote"}`

`curl localhost:8080/notes`
: Renvoie le contenu de la base de données : `[{"id":1,"description":"hello"},{"id";2,"description":"otherNote"}]`

Exécutez d'autres appels API pour voir l'application en action. Lorsque vous avez terminé, exécutez la commande suivante pour quitter l'application :

{{< code-block lang="shell" >}}
make exitNotes
{{< /code-block >}}

## Installer le traçage Datadog {#install-datadog-tracing}

{{% tracing-go-v2 %}}

Ensuite, installez le traceur Go. Depuis votre répertoire `apm-tutorial-golang`, exécutez :

{{< code-block lang="shell" >}}
go get github.com/DataDog/dd-trace-go/v2/ddtrace
{{< /code-block >}}

Maintenant que le SDK a été ajouté à `go.mod`, activez la prise en charge du traçage.

Décommentez les importations suivantes dans `apm-tutorial-golang/cmd/notes/main.go` :
{{< code-block lang="go" filename="cmd/notes/main.go" >}}
  sqltrace "github.com/DataDog/dd-trace-go/contrib/database/sql/v2"
  chitrace "github.com/DataDog/dd-trace-go/contrib/go-chi/chi/v2" 
  httptrace "github.com/DataDog/dd-trace-go/contrib/net/http/v2"
  "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
  "fmt"
{{< /code-block >}}

Modifiez l'importation :

{{< code-block lang="go" >}}
_ "github.com/mattn/go-sqlite3"
{{< /code-block >}}

par :
{{< code-block lang="go" >}}
"github.com/mattn/go-sqlite3"
{{< /code-block >}}

Dans la fonction `main()`, décommentez les lignes suivantes :

{{< code-block lang="go" filename="cmd/notes/main.go">}}
tracer.Start()
defer tracer.Stop()
{{< /code-block >}}

{{< code-block lang="go" filename="cmd/notes/main.go">}}
client = httptrace.WrapClient(client, httptrace.RTWithResourceNamer(func(req *http.Request) string {
		return fmt.Sprintf("%s %s", req.Method, req.URL.Path)
	}))
{{< /code-block >}}

{{< code-block lang="go" filename="cmd/notes/main.go">}}
r.Use(chitrace.Middleware(chitrace.WithService("notes")))
{{< /code-block >}}

Dans `setupDB()`, décommentez les lignes suivantes :

{{< code-block lang="go" filename="cmd/notes/main.go">}}
sqltrace.Register("sqlite3", &sqlite3.SQLiteDriver{}, sqltrace.WithService("db"))
db, err := sqltrace.Open("sqlite3", "file::memory:?cache=shared")
{{< /code-block >}}

Commentez la ligne suivante :
{{< code-block lang="go" filename="cmd/notes/main.go">}}
db, err := sql.Open("sqlite3", "file::memory:?cache=shared")
{{< /code-block >}}

Une fois ces modifications effectuées, exécutez :
{{< code-block lang="shell" >}}
go mod tidy
{{< /code-block >}}

## Lancer l'application Go et explorer l'instrumentation automatique {#launch-the-go-application-and-explore-automatic-instrumentation}

Pour commencer à générer et à collecter des traces, relancez l'application avec `make runNotes`.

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

Il existe des entrées pour la base de données (`db`) et l'application `notes`. La liste des traces affiche tous les spans, leur heure de début, la ressource suivie par chaque span et leur durée.

Si vous ne voyez pas de traces, effacez tout filtre dans le champ {{< ui >}}Traces{{< /ui >}} Search (il filtre parfois sur une variable d'environnement telle que `ENV` que vous n'utilisez pas).

### Examiner une trace {#examine-a-trace}

Sur la page Traces, cliquez sur une trace `POST /notes` pour afficher un graphique en flamme qui indique la durée de chaque span et les autres spans qui se sont produits avant la fin de ce span. La barre en haut du graphique correspond au span que vous avez sélectionné sur l'écran précédent (dans ce cas, le point d'entrée initial dans l'application de notes).

La largeur d'une barre indique le temps qu'a pris le span correspondant. Une barre située à une profondeur inférieure représente un span qui se termine pendant la durée de vie d'une barre située à une profondeur supérieure.

Le graphique en flamme pour une trace `POST` ressemble à ceci :

{{< img src="tracing/guide/tutorials/tutorial-go-host-post-flame.png" alt="Un graphique en flamme pour une trace POST." style="width:100%;" >}}

Une trace `GET /notes` ressemble à ceci :

{{< img src="tracing/guide/tutorials/tutorial-go-host-get-flame.png" alt="Un graphique en flamme pour une trace GET." style="width:100%;" >}}

## Configuration du traçage {#tracing-configuration}

Vous pouvez configurer le SDK pour ajouter des tags à la télémétrie qu'il envoie à Datadog. Les tags aident à regrouper, filtrer et afficher les données de manière significative dans les dashboards et les graphiques. Pour ajouter des tags, spécifiez des variables d'environnement lors de l'exécution de l'application. Le projet `Makefile` inclut les variables d'environnement `DD_ENV`, `DD_SERVICE` et `DD_VERSION`, qui sont définies pour activer le [Unified Service Tagging][17] :

{{< code-block lang="go" filename="Makefile" disable_copy="true" collapsible="true" >}}
run: build
  DD_TRACE_SAMPLE_RATE=1 DD_SERVICE=notes DD_ENV=dev DD_VERSION=0.0.1 ./cmd/notes/notes &
{{< /code-block >}}

<div class="alert alert-danger">La <code>Makefile</code> définit également la <code>DD_TRACE_SAMPLE_RATE</code> variable d'environnement sur <code>1</code>, ce qui représente un taux d'échantillonnage de 100 %. Un taux d'échantillonnage de 100 % garantit que toutes les requêtes adressées au service de notes sont envoyées au backend Datadog pour analyse et affichage aux fins de ce tutoriel. Dans un environnement de production réel ou à fort volume, vous ne spécifieriez pas un taux aussi élevé. La définition d'un taux d'échantillonnage élevé avec cette variable dans l'application remplace la configuration de l'Agent et entraîne l'envoi d'un très grand volume de données à Datadog. Pour la plupart des cas d'utilisation, laissez l'Agent déterminer automatiquement le taux d'échantillonnage.</div>

Pour plus d'informations sur les options de configuration disponibles, consultez [Configurer le SDK Go][14].

### Utiliser l'instrumentation automatique {#use-automatic-instrumentation}

Datadog dispose de plusieurs bibliothèques entièrement prises en charge pour Go qui permettent un traçage automatique lorsqu'elles sont implémentées dans le code. Dans le fichier `cmd/notes/main.go`, les bibliothèques `go-chi`, `sql` et `http` sont définies comme alias des bibliothèques Datadog correspondantes : `chitrace`, `sqltrace` et `httptrace`, respectivement :

{{< code-block lang="go" filename="main.go" disable_copy="true" collapsible="true" >}}
import (
  ...
  sqltrace "github.com/DataDog/dd-trace-go/contrib/database/sql/v2"
  chitrace "github.com/DataDog/dd-trace-go/contrib/go-chi/chi/v2"
  httptrace "github.com/DataDog/dd-trace-go/contrib/net/http/v2"
  ...
)
{{< /code-block >}}

Dans `cmd/notes/main.go`, les bibliothèques Datadog sont initialisées avec l'option `WithService`. Par exemple, la bibliothèque `chitrace` est initialisée comme suit :

{{< code-block lang="go" filename="main.go" disable_copy="true" collapsible="true" >}}
r := chi.NewRouter()
r.Use(middleware.Logger)
r.Use(chitrace.Middleware(chitrace.WithService("notes")))
r.Mount("/", nr.Register())
{{< /code-block >}}

L'utilisation de `chitrace.WithService("notes")` garantit que tous les éléments tracés par la bibliothèque sont associés au nom de service `notes`.

Le fichier `main.go` contient davantage d'exemples d'implémentation pour chacune de ces bibliothèques. Pour obtenir une liste détaillée des bibliothèques, consultez [Go Compatibility Requirements][16].

### Utiliser le traçage personnalisé avec le contexte {#use-custom-tracing-with-context}

Si le code ne relève pas d'une bibliothèque prise en charge, vous pouvez créer des spans manuellement.

Décommentez la fonction `makeSpanMiddleware` dans `notes/notesController.go`. Il génère un middleware qui enveloppe une requête dans un span portant le nom fourni. Pour utiliser cette fonction, commentez les lignes suivantes :

{{< code-block lang="go" filename="notes/notesController.go" disable_copy="true" collapsible="true" >}}
  r.Get("/notes", nr.GetAllNotes)                // GET /notes
  r.Post("/notes", nr.CreateNote)                // POST /notes
  r.Get("/notes/{noteID}", nr.GetNoteByID)       // GET /notes/123
  r.Put("/notes/{noteID}", nr.UpdateNoteByID)    // PUT /notes/123
  r.Delete("/notes/{noteID}", nr.DeleteNoteByID) // DELETE /notes/123
{{< /code-block >}}

Décommentez les lignes suivantes :

{{< code-block lang="go" filename="notes/notesController.go" disable_copy="true" collapsible="true" >}}
  r.Get("/notes", makeSpanMiddleware("GetAllNotes", nr.GetAllNotes))               // GET /notes
  r.Post("/notes", makeSpanMiddleware("CreateNote", nr.CreateNote))                // POST /notes
  r.Get("/notes/{noteID}", makeSpanMiddleware("GetNote", nr.GetNoteByID))          // GET /notes/123
  r.Put("/notes/{noteID}", makeSpanMiddleware("UpdateNote", nr.UpdateNoteByID))    // PUT /notes/123
  r.Delete("/notes/{noteID}", makeSpanMiddleware("DeleteNote", nr.DeleteNoteByID)) // DELETE /notes/123
{{< /code-block >}}

Décommentez également l'importation suivante :

{{< code-block lang="go" filename="notes/notesController.go" disable_copy="true" collapsible="true" >}}
"github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
{{< /code-block >}}

Il existe plusieurs exemples de traçage personnalisé dans l'application exemple. Voici quelques exemples supplémentaires. Supprimez les commentaires pour activer ces spans :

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

La fonction `privateMethod1` montre comment créer un service entièrement distinct à partir d'un contexte :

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

Décommentez les importations suivantes :

{{< code-block lang="go" filename="notes/notesHelper.go" disable_copy="true" collapsible="true" >}}
  "github.com/DataDog/dd-trace-go/v2/ddtrace/ext"
  "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
{{< /code-block >}}

Lancez l'application avec `make runNotes` et essayez à nouveau les commandes `curl` pour observer les spans et les traces personnalisées que vous venez de configurer :

`curl localhost:8080/notes`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

{{< img src="tracing/guide/tutorials/privatemethod1.png" alt="Un graphique en flammes affichant des traces personnalisées pour privteMethod1 et doLongRunningProcess" style="width:100%;" >}}

Pour plus d'informations sur le traçage personnalisé, consultez [Go Custom Instrumentation][12].

## Examiner les traces distribuées {#examine-distributed-traces}

Tracer une seule application est un excellent début, mais la véritable valeur du traçage réside dans la visualisation du flux des requêtes à travers vos services. C'est ce qu'on appelle le _traçage distribué_.

Le projet d'exemple inclut une seconde application appelée `calendar` qui renvoie une date aléatoire chaque fois qu'elle est invoquée. L'endpoint `POST` dans l'application de notes possède un second paramètre de requête nommé `add_date`. Lorsqu'il est défini sur `y`, l'application de notes appelle l'application de calendrier pour obtenir une date à ajouter à la note.

Pour activer le traçage dans l'application de calendrier, décommentez les lignes suivantes dans `cmd/calendar/main.go` :

{{< code-block lang="go" filename="cmd/calendar/main.go" disable_copy="true" collapsible="true" >}}
  chitrace "github.com/DataDog/dd-trace-go/contrib/go-chi/chi/v2"
  "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
{{< /code-block >}}

{{< code-block lang="go" filename="cmd/calendar/main.go" disable_copy="true" collapsible="true" >}}
  tracer.Start()
  defer tracer.Stop()
{{< /code-block >}}

{{< code-block lang="go" filename="cmd/calendar/main.go" disable_copy="true" collapsible="true" >}}
  r.Use(chitrace.Middleware(chitrace.WithService("calendar")))
{{< /code-block >}}

1. Si l'application de notes est toujours en cours d'exécution, utilisez `make exitNotes` pour l'arrêter.
1. Exécutez `make run` pour démarrer l'application d'exemple.
1. Envoyez une requête POST avec le paramètre `add_date` :
   {{< code-block lang="shell">}}curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'{{< /code-block >}}

1. Dans {{< ui >}}Trace Explorer{{< /ui >}}, cliquez sur cette dernière trace `notes` pour voir une trace distribuée entre les deux services :
   {{< img src="tracing/guide/tutorials/tutorial-go-host-distributed.png" alt="Un graphique en flammes pour une trace distribuée." style="width:100%;" >}}

Ce graphique en flammes combine les interactions de plusieurs applications :
- Le premier span est une requête POST envoyée par l'utilisateur et traitée par le routeur `chi` via la bibliothèque `go-chi` prise en charge.
- Le deuxième span est une fonction `createNote` qui a été tracée manuellement par la fonction `makeSpanMiddleware`. La fonction a créé un span à partir du contexte de la requête HTTP.
- Le span suivant correspond à la requête envoyée par l'application de notes à l'aide de la bibliothèque `http` prise en charge et du client initialisé dans le fichier `main.go`. Cette requête GET est envoyée à l'application de calendrier. Les spans de l'application de calendrier apparaissent en bleu car il s'agit d'un service distinct.
- Au sein de l'application de calendrier, un routeur `go-chi` traite la requête GET et la fonction `GetDate` est tracée manuellement avec son propre span sous la requête GET.
- Enfin, l'appel `db` en violet constitue un service distinct, instrumenté par la bibliothèque `sql` prise en charge. Il apparaît au même niveau que la requête `GET /Calendar` car tous deux sont appelés par le span parent `CreateNote`.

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