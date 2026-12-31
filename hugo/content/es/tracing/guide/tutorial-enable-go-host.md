---
description: Tutorial paso a paso para habilitar la traza distribuida para una aplicación
  Go que se ejecuta en el mismo servidor que el Datadog Agent.
further_reading:
- link: /tracing/trace_collection/library_config/go/
  tag: Documentación
  text: Opciones de configuración adicionales del SDK
- link: /tracing/trace_collection/dd_libraries/go/
  tag: Documentación
  text: Instrucciones detalladas de configuración del SDK
- link: /tracing/trace_collection/compatibility/go/
  tag: Documentación
  text: Frameworks de Go compatibles para la instrumentación automática
- link: /tracing/trace_collection/custom_instrumentation/go/
  tag: Documentación
  text: Configuración manual de trazas y tramos
- link: /tracing/trace_pipeline/ingestion_mechanisms/
  tag: Documentación
  text: Mecanismos de ingesta
- link: https://github.com/DataDog/dd-trace-Go
  tag: Código fuente
  text: Repositorio de código abierto de la biblioteca de traza
- link: /tracing/trace_collection/proxy_setup/apigateway
  tag: Documentación
  text: Instrumentación de Amazon API Gateway
title: 'Tutorial: Habilitación de la traza para una aplicación Go en el mismo servidor
  que el Datadog Agent'
---
## Descripción general {#overview}

Este tutorial lo guía a través de los pasos para habilitar la traza en una aplicación Go de muestra instalada en un servidor. En este escenario, usted instala un Datadog Agent en el mismo servidor que la aplicación.

Para otros escenarios, incluyendo aplicaciones en contenedores o en infraestructura en la nube, Agent en un contenedor y aplicaciones escritas en diferentes lenguajes, consulte los otros [tutoriales de Habilitación de la traza][1].

Consulte [Traza de aplicaciones Go][2] para obtener documentación general y completa sobre la configuración de la traza para Go.

### Requisitos previos {#prerequisites}

- Una cuenta de Datadog y una [clave de API de la organización][3]
- Un servidor Linux físico o virtual con acceso root al usar `sudo`. El servidor tiene los siguientes requisitos:
  - Git
  - Curl
  - Go versión 1.18+
  - Make y GCC

## Instale el Agent {#install-the-agent}

Si no ha instalado un Datadog Agent en su máquina, vaya a [{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Agent{{< /ui >}}][5] y seleccione su sistema operativo. Por ejemplo, en la mayoría de las plataformas Linux, puede instalar el Agent ejecutando el siguiente script, reemplazando `<YOUR_API_KEY>` con su [clave de API de Datadog][3]:

{{< code-block lang="shell" >}}
DD_AGENT_MAJOR_VERSION=7 DD_API_KEY=<YOUR_API_KEY> DD_SITE="datadoghq.com" bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"{{< /code-block >}}

Para enviar datos a un sitio de Datadog distinto a `datadoghq.com`, reemplace la variable de entorno `DD_SITE` con [su sitio de Datadog][6].

Verifique que el Agent se esté ejecutando y enviando datos a Datadog; para ello, vaya a [{{< ui >}}Events{{< /ui >}} > {{< ui >}}Explorer{{< /ui >}}][8], filtre opcionalmente por la faceta Source `Datadog` y busque un evento que confirme la instalación del Agent en el servidor:

{{< img src="tracing/guide/tutorials/tutorial-python-host-agent-verify.png" alt="Event Explorer muestra un mensaje de Datadog que indica que el Agent se instaló en un servidor." style="width:70%;" >}}

<div class="alert alert-info">Si después de unos minutos no ve su servidor en Datadog (en <strong>Infrastructure > mapa de servidores</strong>), asegúrese de haber usado la clave de API correcta para su organización, disponible en <a href="https://app.datadoghq.com/organization-settings/api-keys"><strong>Organization Settings > API Keys</strong></a>.</div>

## Instale y ejecute una aplicación Go de ejemplo {#install-and-run-a-sample-go-application}

A continuación, instale una aplicación de ejemplo para rastrear. El código de ejemplo para este tutorial se puede encontrar en [github.com/DataDog/apm-tutorial-golang.git][9]. Clone el repositorio de git ejecutando:

{{< code-block lang="shell" >}}
git clone https://github.com/DataDog/apm-tutorial-golang.git
{{< /code-block >}}

Compile la aplicación de ejemplo usando el siguiente comando. El comando podría tardar un poco la primera vez que lo ejecute:

{{< code-block lang="shell" >}}
make runNotes
{{< /code-block >}}

La aplicación de ejemplo `notes` es una API REST básica que almacena datos en una base de datos en memoria. Use `curl` para enviar algunas solicitudes de API:

`curl localhost:8080/notes`
: Devuelve `[]` porque todavía no hay nada en la base de datos

`curl -X POST 'localhost:8080/notes?desc=hello'`
: Agrega una nota con la descripción `hello` y un valor de ID de `1`. Devuelve `{"id":1,"description":"hello"}`.

`curl localhost:8080/notes/1`
: Devuelve la nota cuyo valor de `id` es `1`: `{"id":1,"description":"hello"}`

`curl -X POST 'localhost:8080/notes?desc=otherNote'`
: Agrega una nota con la descripción `otherNote` y un valor de ID de `2`. Devuelve `{"id":2,"description":"otherNote"}`

`curl localhost:8080/notes`
: Devuelve el contenido de la base de datos: `[{"id":1,"description":"hello"},{"id";2,"description":"otherNote"}]`

Ejecute más llamadas a la API para ver la aplicación en acción. Cuando haya terminado, ejecute el siguiente comando para salir de la aplicación:

{{< code-block lang="shell" >}}
make exitNotes
{{< /code-block >}}

## Instale la funcionalidad de trazas de Datadog {#install-datadog-tracing}

{{% tracing-go-v2 %}}

A continuación, instale el rastreador de Go. Desde su directorio `apm-tutorial-golang`, ejecute:

{{< code-block lang="shell" >}}
go get github.com/DataDog/dd-trace-go/v2/ddtrace
{{< /code-block >}}

Ahora que se agregó el SDK a `go.mod`, habilite la compatibilidad con las trazas.

Quite los comentarios de las siguientes importaciones en `apm-tutorial-golang/cmd/notes/main.go`:
{{< code-block lang="go" filename="cmd/notes/main.go" >}}
  sqltrace "github.com/DataDog/dd-trace-go/contrib/database/sql/v2"
  chitrace "github.com/DataDog/dd-trace-go/contrib/go-chi/chi/v2" 
  httptrace "github.com/DataDog/dd-trace-go/contrib/net/http/v2"
  "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
  "fmt"
{{< /code-block >}}

Cambie la importación:

{{< code-block lang="go" >}}
_ "github.com/mattn/go-sqlite3"
{{< /code-block >}}

a:
{{< code-block lang="go" >}}
"github.com/mattn/go-sqlite3"
{{< /code-block >}}

En la función `main()`, quite los comentarios de las siguientes líneas:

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

En `setupDB()`, quite los comentarios de las siguientes líneas:

{{< code-block lang="go" filename="cmd/notes/main.go">}}
sqltrace.Register("sqlite3", &sqlite3.SQLiteDriver{}, sqltrace.WithService("db"))
db, err := sqltrace.Open("sqlite3", "file::memory:?cache=shared")
{{< /code-block >}}

Comente la siguiente línea:
{{< code-block lang="go" filename="cmd/notes/main.go">}}
db, err := sql.Open("sqlite3", "file::memory:?cache=shared")
{{< /code-block >}}

Una vez que haya realizado estos cambios, ejecute:
{{< code-block lang="shell" >}}
go mod tidy
{{< /code-block >}}

## Inicie la aplicación de Go y explore la instrumentación automática {#launch-the-go-application-and-explore-automatic-instrumentation}

Para comenzar a generar y recopilar trazas, inicie la aplicación nuevamente con `make runNotes`.

Use `curl` para enviar solicitudes a la aplicación nuevamente:

`curl localhost:8080/notes`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

Espere unos momentos y eche un vistazo a su interfaz de usuario de Datadog. Vaya a [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11]. La lista de trazas muestra algo como esto:

{{< img src="tracing/guide/tutorials/tutorial-go-host-traces2.png" alt="La vista de trazas muestra datos de trazas provenientes del servidor." style="width:100%;" >}}

Hay entradas para la base de datos (`db`) y la aplicación `notes`. La lista de trazas muestra todos los tramos, cuándo comenzaron, qué recurso se rastreó con cada tramo y cuánto tiempo tomó.

Si no ve trazas, borre cualquier filtro en el campo de búsqueda {{< ui >}}Traces{{< /ui >}} (a veces filtra por una variable de entorno como `ENV` que no está utilizando).

### Examine una traza {#examine-a-trace}

En la página Traces, haga clic en una traza `POST /notes` y verá un gráfico de llama que muestra cuánto tiempo tomó cada tramo y qué otros tramos ocurrieron antes de que se completara un tramo. La barra en la parte superior del gráfico es el tramo que seleccionó en la pantalla anterior (en este caso, el punto de entrada inicial a la aplicación de notas).

El ancho de una barra indica cuánto tiempo tomó completarse. Una barra a una profundidad menor representa un tramo que se completa durante el tiempo de vida de una barra a una profundidad mayor.

El gráfico de llama para una traza `POST` se ve más o menos así:

{{< img src="tracing/guide/tutorials/tutorial-go-host-post-flame.png" alt="Un gráfico de llama para una traza POST." style="width:100%;" >}}

Una traza `GET /notes` se ve más o menos así:

{{< img src="tracing/guide/tutorials/tutorial-go-host-get-flame.png" alt="Un gráfico de llama para una traza GET." style="width:100%;" >}}

## Configuración de trazas {#tracing-configuration}

Puede configurar el SDK para agregar etiquetas a la telemetría que envía a Datadog. Las etiquetas ayudan a agrupar, filtrar y mostrar datos de manera significativa en paneles y gráficos. Para agregar etiquetas, especifique variables de entorno al ejecutar la aplicación. El proyecto `Makefile` incluye las variables de entorno `DD_ENV`, `DD_SERVICE` y `DD_VERSION`, que se establecen para habilitar [Unified Service Tagging][17]:

{{< code-block lang="go" filename="Makefile" disable_copy="true" collapsible="true" >}}
run: build
  DD_TRACE_SAMPLE_RATE=1 DD_SERVICE=notes DD_ENV=dev DD_VERSION=0.0.1 ./cmd/notes/notes &
{{< /code-block >}}

<div class="alert alert-danger">El <code>Makefile</code> también establece la <code>DD_TRACE_SAMPLE_RATE</code> variable de entorno en <code>1</code>, lo que representa una tasa de muestreo del 100%. Una tasa de muestreo del 100% garantiza que todas las solicitudes al servicio de notas se envíen al backend de Datadog para su análisis y visualización para los fines de este tutorial. En un entorno de producción real o de alto volumen, no especificaría una tasa tan alta. Establecer una tasa de muestreo alta con esta variable en la aplicación anula la configuración del Agent y hace que se envíe un volumen muy grande de datos a Datadog. Para la mayoría de los casos de uso, permita que Agent determine automáticamente la tasa de muestreo.</div>

Para obtener más información sobre las opciones de configuración disponibles, consulte [Configuración del SDK de Go][14].

### Use la instrumentación automática {#use-automatic-instrumentation}

Datadog cuenta con varias bibliotecas totalmente compatibles para Go que permiten el rastreo automático cuando se implementan en el código. En el archivo `cmd/notes/main.go`, puede ver que las bibliotecas `go-chi`, `sql` y `http` usan como alias las bibliotecas correspondientes de Datadog: `chitrace`, `sqltrace` y `httptrace`, respectivamente:

{{< code-block lang="go" filename="main.go" disable_copy="true" collapsible="true" >}}
import (
  ...
  sqltrace "github.com/DataDog/dd-trace-go/contrib/database/sql/v2"
  chitrace "github.com/DataDog/dd-trace-go/contrib/go-chi/chi/v2"
  httptrace "github.com/DataDog/dd-trace-go/contrib/net/http/v2"
  ...
)
{{< /code-block >}}

En `cmd/notes/main.go`, las bibliotecas de Datadog se inicializan con la opción `WithService`. Por ejemplo, la biblioteca `chitrace` se inicializa de la siguiente manera:

{{< code-block lang="go" filename="main.go" disable_copy="true" collapsible="true" >}}
r := chi.NewRouter()
r.Use(middleware.Logger)
r.Use(chitrace.Middleware(chitrace.WithService("notes")))
r.Mount("/", nr.Register())
{{< /code-block >}}

El uso de `chitrace.WithService("notes")` garantiza que todos los elementos rastreados por la biblioteca queden bajo el nombre de servicio `notes`.

El archivo `main.go` contiene más ejemplos de implementación para cada una de estas bibliotecas. Para obtener una lista extensa de bibliotecas, consulte [Requisitos de compatibilidad de Go][16].

### Use el rastreo personalizado con contexto {#use-custom-tracing-with-context}

En los casos en que el código no pertenezca a una biblioteca compatible, puede crear tramos manualmente.

Elimine los comentarios alrededor de la función `makeSpanMiddleware` en `notes/notesController.go`. Genera un middleware que envuelve una solicitud en un tramo con el nombre proporcionado. Para usar esta función, comente las siguientes líneas:

{{< code-block lang="go" filename="notes/notesController.go" disable_copy="true" collapsible="true" >}}
  r.Get("/notes", nr.GetAllNotes)                // GET /notes
  r.Post("/notes", nr.CreateNote)                // POST /notes
  r.Get("/notes/{noteID}", nr.GetNoteByID)       // GET /notes/123
  r.Put("/notes/{noteID}", nr.UpdateNoteByID)    // PUT /notes/123
  r.Delete("/notes/{noteID}", nr.DeleteNoteByID) // DELETE /notes/123
{{< /code-block >}}

Elimine los comentarios alrededor de las siguientes líneas:

{{< code-block lang="go" filename="notes/notesController.go" disable_copy="true" collapsible="true" >}}
  r.Get("/notes", makeSpanMiddleware("GetAllNotes", nr.GetAllNotes))               // GET /notes
  r.Post("/notes", makeSpanMiddleware("CreateNote", nr.CreateNote))                // POST /notes
  r.Get("/notes/{noteID}", makeSpanMiddleware("GetNote", nr.GetNoteByID))          // GET /notes/123
  r.Put("/notes/{noteID}", makeSpanMiddleware("UpdateNote", nr.UpdateNoteByID))    // PUT /notes/123
  r.Delete("/notes/{noteID}", makeSpanMiddleware("DeleteNote", nr.DeleteNoteByID)) // DELETE /notes/123
{{< /code-block >}}

Elimine también el comentario alrededor de la siguiente importación:

{{< code-block lang="go" filename="notes/notesController.go" disable_copy="true" collapsible="true" >}}
"github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
{{< /code-block >}}

Hay varios ejemplos de rastreo personalizado en la aplicación de muestra. Aquí hay un par de ejemplos más. Elimine los comentarios para habilitar estos tramos:

La función `doLongRunningProcess` crea tramos secundarios a partir de un contexto principal:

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

La función `privateMethod1` demuestra cómo crear un servicio completamente separado a partir de un contexto:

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

Quite los comentarios de las siguientes importaciones:

{{< code-block lang="go" filename="notes/notesHelper.go" disable_copy="true" collapsible="true" >}}
  "github.com/DataDog/dd-trace-go/v2/ddtrace/ext"
  "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
{{< /code-block >}}

Inicie la aplicación con `make runNotes` y pruebe los comandos `curl` nuevamente para observar los tramos y rastreos personalizados que acaba de configurar:

`curl localhost:8080/notes`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

{{< img src="tracing/guide/tutorials/privatemethod1.png" alt="Un gráfico de llama que muestra rastreos personalizados para privteMethod1 y doLongRunningProcess" style="width:100%;" >}}

Para obtener más información sobre el rastreo personalizado, consulte [Instrumentación personalizada de Go][12].

## Examine los rastreos distribuidos {#examine-distributed-traces}

Rastrear una sola aplicación es un excelente comienzo, pero el verdadero valor del rastreo es ver el flujo de solicitudes a través de sus servicios. Esto se denomina _rastreo distribuido_.

El proyecto de muestra incluye una segunda aplicación llamada `calendar` que devuelve una fecha aleatoria cada vez que se invoca. El punto de conexión `POST` en la aplicación de notas tiene un segundo parámetro de consulta llamado `add_date`. Cuando se establece en `y`, la aplicación de notas llama a la aplicación de calendario para obtener una fecha que agregar a la nota.

Para habilitar el rastreo en la aplicación de calendario, quite los comentarios de las siguientes líneas en `cmd/calendar/main.go`:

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

1. Si la aplicación de notas aún se está ejecutando, use `make exitNotes` para detenerla.
1. Ejecute `make run` para iniciar la aplicación de muestra.
1. Envíe una solicitud POST con el parámetro `add_date`:
   {{< code-block lang="shell">}}curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'{{< /code-block >}}

1. En {{< ui >}}Trace Explorer{{< /ui >}}, haga clic en el rastreo `notes` más reciente para ver un rastreo distribuido entre los dos servicios:
   {{< img src="tracing/guide/tutorials/tutorial-go-host-distributed.png" alt="Un gráfico de llama para un rastreo distribuido." style="width:100%;" >}}

Este gráfico de llama combina interacciones de múltiples aplicaciones:
- El primer tramo es una solicitud POST enviada por el usuario y manejada por el enrutador `chi` a través de la biblioteca `go-chi` compatible.
- El segundo tramo es una función `createNote` que se rastreó manualmente mediante la función `makeSpanMiddleware`. La función creó un tramo a partir del contexto de la solicitud HTTP.
- El siguiente tramo es la solicitud enviada por la aplicación de notas utilizando la biblioteca `http` compatible y el cliente inicializado en el archivo `main.go`. Esta solicitud GET se envía a la aplicación de calendario. Los tramos de la aplicación de calendario aparecen en azul porque pertenecen a un servicio distinto.
- Dentro de la aplicación de calendario, un enrutador `go-chi` maneja la solicitud GET y la función `GetDate` se rastrea manualmente con su propio tramo bajo la solicitud GET.
- Finalmente, la llamada `db` de color morado constituye un servicio independiente de la biblioteca `sql` compatible. Aparece al mismo nivel que la solicitud `GET /Calendar` porque ambas se invocan desde el tramo principal `CreateNote`.

## Solución de problemas {#troubleshooting}

Si no recibe los rastreos esperados, configure el modo de depuración para el rastreador de Go. Lea [Habilitar modo de depuración][13] para obtener más información.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tracing/guide/#enabling-tracing-tutorials
[2]: /es/tracing/trace_collection/dd_libraries/go/
[3]: /es/account_management/api-app-keys/
[4]: /es/tracing/trace_collection/compatibility/go/
[5]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[6]: /es/getting_started/site/
[7]: https://www.baeldung.com/go-instrumentation
[8]: https://app.datadoghq.com/event/explorer
[9]: https://github.com/DataDog/apm-tutorial-golang
[10]: /es/getting_started/tagging/unified_service_tagging/#non-containerized-environment
[11]: https://app.datadoghq.com/apm/traces
[12]: /es/tracing/trace_collection/custom_instrumentation/go/
[13]: /es/tracing/troubleshooting/tracer_debug_logs/?code-lang=go
[14]: /es/tracing/trace_collection/library_config/go/
[15]: /es/tracing/trace_pipeline/ingestion_mechanisms/?tab=Go
[16]: /es/tracing/trace_collection/compatibility/go/#library-compatibility
[17]: /es/getting_started/tagging/unified_service_tagging/
[18]: /es/tracing/trace_collection/custom_instrumentation/go/migration