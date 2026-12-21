---
description: Tutorial paso a paso para habilitar el rastreo distribuido en una aplicación
  Go y Datadog Agent que se ejecutan en contenedores separados.
further_reading:
- link: /tracing/trace_collection/library_config/go/
  tag: Documentación
  text: Opciones de configuración adicionales del SDK
- link: /tracing/trace_collection/dd_libraries/go/
  tag: Documentación
  text: Instrucciones detalladas de configuración del SDK
- link: /tracing/trace_collection/compatibility/go/
  tag: Documentación
  text: Frameworks de Go compatibles para instrumentación automática
- link: /tracing/trace_collection/custom_instrumentation/go/
  tag: Documentación
  text: Configuración manual de trazas y tramos
- link: /tracing/trace_pipeline/ingestion_mechanisms/
  tag: Documentación
  text: Mecanismos de ingesta
- link: https://github.com/DataDog/dd-trace-Go
  tag: Código fuente
  text: Repositorio de código fuente abierto de la biblioteca de rastreo
title: 'Tutorial: habilitación del rastreo para una aplicación Go y Datadog Agent
  en contenedores'
---
## Descripción general {#overview}

Este tutorial muestra los pasos para habilitar el rastreo en una aplicación Go de muestra instalada en un contenedor. En este escenario, Datadog Agent también está instalado en un contenedor.

Para otros escenarios, incluidos aquellos en los que la aplicación y el Agent se ejecutan en un servidor o en infraestructura en la nube, así como aplicaciones escritas en otros lenguajes, consulte los demás [tutoriales para habilitar el rastreo][1].

Consulte [Rastreo de aplicaciones Go][2] para obtener documentación general detallada sobre la configuración del rastreo para Go. {{% tracing-go-v2 %}}

### Requisitos previos {#prerequisites}

- Una cuenta de Datadog y una [clave de API de organización][3]
- Git
- Docker
- Curl
- Go versión 1.18+
- Make y GCC

## Instale la aplicación Go contenedorizada de muestra {#install-the-sample-containerized-go-application}

El código de muestra para este tutorial se encuentra en GitHub, en [github.com/DataDog/apm-tutorial-golang.git][9]. Para comenzar, clone el repositorio de git:

{{< code-block lang="shell" >}}
git clone https://github.com/DataDog/apm-tutorial-golang.git
{{< /code-block >}}

El repositorio contiene una aplicación Go de servicios múltiples preconfigurada para ejecutarse dentro de contenedores Docker. La aplicación de ejemplo consiste en una aplicación de notas básica y una aplicación de calendario, cada una con una API REST para agregar y cambiar datos. Los archivos YAML `docker-compose` se encuentran en el directorio `docker`.

Este tutorial utiliza el archivo `all-docker-compose.yaml`, que crea contenedores tanto para las aplicaciones de notas y calendario como para Datadog Agent.

### Iniciar y probar la aplicación de ejemplo {#starting-and-exercising-the-sample-application}

1. Cree los contenedores de la aplicación ejecutando:
   {{< code-block lang="shell" >}}
   docker-compose -f all-docker-compose.yaml build{{< /code-block >}}

1. Inicie los contenedores:

   {{< code-block lang="shell" >}}
   docker-compose -f all-docker-compose.yaml up -d{{< /code-block >}}

1. Verifique que los contenedores se estén ejecutando con el comando `docker ps`. Debería ver algo como esto:
   {{< code-block lang="shell" disable_copy="true" >}}
   CONTAINER ID   IMAGE                                  COMMAND                  CREATED              STATUS                          PORTS                    NAMES
   0a4704ebed09   docker-notes                           "./cmd/notes/notes"      About a minute ago   Up About a minute               0.0.0.0:8080->8080/tcp   notes
   9c428d7f7ad1   docker-calendar                        "./cmd/calendar/cale…"   About a minute ago   Up About a minute               0.0.0.0:9090->9090/tcp   calendar
   b2c2bafa6b36   registry.datadoghq.com/agent:latest    "/bin/entrypoint.sh"     About a minute ago   Up About a minute (unhealthy)   8125/udp, 8126/tcp       datadog-ag
   {{< /code-block >}}

1. La aplicación de `notes` de ejemplo es una API REST básica que almacena datos en una base de datos en memoria. Use `curl` para enviar algunas solicitudes de API:

   `curl localhost:8080/notes`
   : Devuelve `[]` porque todavía no hay nada en la base de datos

   `curl -X POST 'localhost:8080/notes?desc=hello'`
   : Agrega una nota con la descripción `hello` y un valor de ID de `1`. Devuelve `{"id":1,"description":"hello"}`

   `curl localhost:8080/notes/1`
   : Devuelve la nota con el valor de `id` de `1`: `{"id":1,"description":"hello"}`

   `curl -X POST 'localhost:8080/notes?desc=otherNote'`
   : Agrega una nota con la descripción `otherNote` y un valor de ID de `2`. Devuelve `{"id":2,"description":"otherNote"}`

   `curl localhost:8080/notes`
   : Devuelve el contenido de la base de datos: `[{"id":1,"description":"hello"},{"id";2,"description":"otherNote"}]`

1. Ejecute más llamadas a la API para ver la aplicación en acción. Cuando termine, apague y elimine los contenedores y asegúrese de que se hayan eliminado:
   {{< code-block lang="shell" >}}
   docker-compose -f all-docker-compose.yaml down
   docker-compose -f all-docker-compose.yaml rm{{< /code-block >}}

## Habilitar el rastreo {#enable-tracing}

A continuación, configure la aplicación Go para habilitar el rastreo. Debido a que el Agent se ejecuta en un contenedor, no es necesario instalar nada.

Para habilitar el soporte de rastreo, quite los comentarios de las siguientes importaciones en `apm-tutorial-golang/cmd/notes/main.go`:

{{< code-block lang="go" filename="cmd/notes/main.go" >}}
    sqltrace "github.com/DataDog/dd-trace-go/contrib/database/sql/v2"
    chitrace "github.com/DataDog/dd-trace-go/contrib/go-chi/chi/v2"
    httptrace "github.com/DataDog/dd-trace-go/contrib/net/http/v2" 
    "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer" 
{{< /code-block >}}

En la función `main()`, quite los comentarios de las siguientes líneas:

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

En `setupDB()`, quite los comentarios de las siguientes líneas:

{{< code-block lang="go" filename="cmd/notes/main.go" >}}
sqltrace.Register("sqlite3", &sqlite3.SQLiteDriver{}, sqltrace.WithService("db"))
db, err := sqltrace.Open("sqlite3", "file::memory:?cache=shared")
{{< /code-block >}}

Quite los comentarios de la siguiente línea:
{{< code-block lang="go" filename="cmd/notes/main.go" >}}
db, err := sql.Open("sqlite3", "file::memory:?cache=shared")
{{< /code-block >}}

## Agregue el contenedor del Agent {#add-the-agent-container}

Agregue el Datadog Agent en la sección de servicios de su archivo `all-docker-compose.yaml` para añadir el Agent a su compilación:

1. Quite los comentarios de la configuración del Agent y especifique su propia [clave de API de Datadog][3]:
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

1. Quite los comentarios de los campos `depends_on` para `datadog-agent` en el contenedor `notes`.

1. Observe que en la sección del servicio `notes`, la variable de entorno `DD_AGENT_HOST` está configurada con el nombre de servidor del contenedor del Agent. Su sección de contenedor `notes` debería verse así:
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
   Configurará las secciones y variables `calendar` más adelante en este tutorial.

## Inicie los contenedores para explorar la instrumentación automática {#launch-the-containers-to-explore-automatic-instrumentation}

Ahora que el SDK está instalado, inicie los contenedores de su aplicación y comience a recibir trazas. Ejecute los siguientes comandos:

{{< code-block lang="shell" >}}
docker-compose -f all-docker-compose.yaml build
docker-compose -f all-docker-compose.yaml up -d{{< /code-block >}}

Para comenzar a generar y recopilar trazas, inicie la aplicación nuevamente con `make run`.

Puede saber que el Agent está funcionando observando la salida continua en la terminal, o abriendo el [Explorador de Eventos][8] en Datadog y viendo el evento de inicio del Agent:

{{< img src="tracing/guide/tutorials/tutorial-python-container-agent-start-event.png" alt="Evento de inicio del Agent mostrado en el Explorador de Eventos" style="width:100%;" >}}

Use `curl` para enviar solicitudes a la aplicación nuevamente:

`curl localhost:8080/notes`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

Espere unos momentos y eche un vistazo a su interfaz de usuario de Datadog. Navegue a [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11]. La lista de trazas muestra algo como esto:

{{< img src="tracing/guide/tutorials/tutorial-go-host-traces2.png" alt="La vista de trazas muestra datos de trazas provenientes del servidor." style="width:100%;" >}}

Hay entradas para la base de datos (`db`) y la aplicación `notes`. La lista de trazas muestra todos los tramos, cuándo comenzaron, qué recurso se rastreó con cada tramo y cuánto tiempo tomó.

Si no ve trazas, borre cualquier filtro en el campo {{< ui >}}Traces{{< /ui >}} Search (a veces filtra por una variable de entorno como `ENV` que no está usando).

### Examine una traza {#examine-a-trace}

En la página Traces, haga clic en una traza `POST /notes` y verá un gráfico de llama que muestra cuánto tiempo tomó cada tramo y qué otros tramos ocurrieron antes de que se completara. La barra en la parte superior del gráfico es el tramo que seleccionó en la pantalla anterior (en este caso, el punto de entrada inicial a la aplicación de notas).

El ancho de una barra indica cuánto tiempo tomó completarse. Una barra a una profundidad menor representa un tramo que se completa durante el tiempo de vida de una barra a una profundidad mayor.

El gráfico de llama para una traza `POST` se ve más o menos así:

{{< img src="tracing/guide/tutorials/tutorial-go-host-post-flame.png" alt="Un gráfico de llama para una traza POST." style="width:100%;" >}}

Una traza `GET /notes` se ve más o menos así:

{{< img src="tracing/guide/tutorials/tutorial-go-host-get-flame.png" alt="Un gráfico de llama para una traza GET." style="width:100%;" >}}

## Configuración de rastreo {#tracing-configuration}

Puede configurar el SDK para agregar etiquetas a la telemetría que envía a Datadog. Las etiquetas ayudan a agrupar, filtrar y mostrar datos de manera significativa en paneles y gráficos. Para agregar etiquetas, especifique variables de entorno al ejecutar la aplicación. El proyecto `Makefile` incluye las variables de entorno `DD_ENV`, `DD_SERVICE` y `DD_VERSION`, que se establecen para habilitar [Unified Service Tagging][17]:

{{< code-block lang="go" filename="docker/all-docker-compose.yaml" disable_copy="true" >}}
environment:
  - DD_API_KEY=<DD_API_KEY_HERE>
  - DD_APM_ENABLED=true
  - DD_APM_NON_LOCAL_TRAFFIC=true
{{< /code-block >}}

Para obtener más información sobre las opciones de configuración disponibles, consulte [Configuración del SDK de Go][14].

### Use la instrumentación automática {#use-automatic-instrumentation}

Datadog tiene varias bibliotecas totalmente compatibles para Go que permiten el rastreo automático cuando se implementan en el código. En el archivo `cmd/notes/main.go`, puede ver que a las bibliotecas `go-chi`, `sql` y `http` se les asignan como alias las bibliotecas correspondientes de Datadog: `chitrace`, `sqltrace` y `httptrace`, respectivamente:

{{< code-block lang="go" filename="cmd/notes/main.go" disable_copy="true" collapsible="true" >}}
import (
  ...
  
  sqltrace "github.com/DataDog/dd-trace-go/contrib/database/sql/v2"
  chitrace "github.com/DataDog/dd-trace-go/contrib/go-chi/chi/v2"
  httptrace "github.com/DataDog/dd-trace-go/contrib/net/http/v2"
  ...
)
{{< /code-block >}}

En `cmd/notes/main.go`, las bibliotecas de Datadog se inicializan con la opción `WithService`. Por ejemplo, la biblioteca `chitrace` se inicializa de la siguiente manera:

{{< code-block lang="go" filename="cmd/notes/main.go" disable_copy="true" collapsible="true" >}}
r := chi.NewRouter()
r.Use(middleware.Logger)
r.Use(chitrace.Middleware(chitrace.WithService("notes")))
r.Mount("/", nr.Register())
{{< /code-block >}}

El uso de `chitrace.WithService("notes")` garantiza que todos los elementos rastreados por la biblioteca queden bajo el nombre de servicio `notes`.

El archivo `main.go` contiene más ejemplos de implementación para cada una de estas bibliotecas. Para obtener una lista extensa de bibliotecas, consulte [Requisitos de compatibilidad de Go][16].

### Use rastreo personalizado con contexto {#use-custom-tracing-with-context}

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

{{< code-block lang="go" disable_copy="true" filename="notes/notesController.go" collapsible="true" >}}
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

Para obtener más información sobre el rastreo personalizado, consulte [Instrumentación personalizada de Go][12].

## Agregue una segunda aplicación para ver rastreos distribuidos {#add-a-second-application-to-see-distributed-traces}

Rastrear una sola aplicación es un gran comienzo, pero el verdadero valor del rastreo es ver el flujo de las solicitudes a través de sus servicios. Esto se llama _rastreo distribuido_.

El proyecto de muestra incluye una segunda aplicación llamada `calendar` que devuelve una fecha aleatoria cada vez que se invoca. El punto de conexión `POST` en la aplicación de notas tiene un segundo parámetro de consulta llamado `add_date`. Cuando se establece en `y`, la aplicación de notas llama a la aplicación de calendario para obtener una fecha que agregar a la nota.

Para habilitar el rastreo en la aplicación de calendario:

1. Quite el comentario de las siguientes líneas en `cmd/calendar/main.go`:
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

1. Abra `docker/all-docker-compose.yaml` y quite el comentario del servicio `calendar` para configurar el servidor del Agent y las etiquetas de servicio unificadas para la aplicación y para Docker:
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
1. En la sección del servicio `notes`, quite el comentario de la variable de entorno `CALENDAR_HOST` y la entrada `calendar` en `depends_on` para realizar las conexiones necesarias entre las dos aplicaciones. Su servicio de notas debería verse así:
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

1. Detenga todos los contenedores en ejecución:
   {{< code-block lang="shell" >}}
   docker-compose -f all-docker-compose.yaml down{{< /code-block >}}

1. Inicie los contenedores de su aplicación:
   {{< code-block lang="shell" >}}
   docker-compose -f all-docker-compose.yaml build
   docker-compose -f all-docker-compose.yaml up -d{{< /code-block >}}

1. Envíe una solicitud POST con el parámetro `add_date`:
   {{< code-block lang="go">}}curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'{{< /code-block >}}

1. En Trace Explorer, haga clic en esta última traza `notes` para ver una traza distribuida entre los dos servicios:
   {{< img src="tracing/guide/tutorials/tutorial-go-host-distributed.png" alt="Un gráfico de llama para una traza distribuida." style="width:100%;" >}}

Este gráfico de llama combina interacciones de múltiples aplicaciones:
- El primer tramo es una solicitud POST enviada por el usuario y manejada por el enrutador `chi` a través de la biblioteca `go-chi` compatible.
- El segundo tramo es una función `createNote` que se rastreó manualmente mediante la función `makeSpanMiddleware`. La función creó un tramo a partir del contexto de la solicitud HTTP.
- El siguiente tramo es la solicitud enviada por la aplicación de notas utilizando la biblioteca `http` compatible y el cliente inicializado en el archivo `main.go`. Esta solicitud GET se envía a la aplicación de calendario. Los tramos de la aplicación de calendario aparecen en azul porque pertenecen a un servicio distinto.
- Dentro de la aplicación de calendario, un enrutador `go-chi` maneja la solicitud GET y la función `GetDate` se rastrea manualmente con su propio tramo bajo la solicitud GET.
- Finalmente, la llamada `db` morada es un servicio independiente de la biblioteca `sql` compatible. Aparece al mismo nivel que la solicitud `GET /Calendar` porque ambas son llamadas por el tramo principal `CreateNote`.

## Solución de problemas {#troubleshooting}

Si no está recibiendo rastreos como se espera, configure el modo de depuración para el rastreador de Go. Lea [Habilitar modo de depuración][13] para obtener más información.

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