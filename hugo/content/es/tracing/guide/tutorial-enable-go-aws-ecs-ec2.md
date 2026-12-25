---
description: Tutorial paso a paso para habilitar el rastreo distribuido de una aplicación
  Go implementada en Amazon ECS mediante el tipo de lanzamiento EC2.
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
  text: Repositorio de código fuente abierto de la biblioteca de rastreo
title: 'Tutorial: Habilitación del rastreo para una aplicación Go en Amazon ECS con
  EC2'
---
## Descripción general {#overview}

Este tutorial lo guía a través de los pasos para habilitar el rastreo en una aplicación Go de muestra instalada en un clúster de AWS Elastic Container Service (ECS). En este escenario, el Datadog Agent también está instalado en el clúster.

Para otros escenarios, como la aplicación y el Agent en un servidor, la aplicación en un contenedor y el Agent en un servidor, la aplicación y el Agent en infraestructura en la nube, y aplicaciones escritas en otros lenguajes, consulte los otros [tutoriales sobre cómo habilitar el rastreo][1]. Algunos de esos otros tutoriales, por ejemplo, los que utilizan contenedores o EKS, explican paso a paso las diferencias observadas en Datadog entre la instrumentación automática y la personalizada. Este tutorial pasa directamente a un ejemplo con instrumentación totalmente personalizada.

Este tutorial también utiliza temas de AWS de nivel intermedio, por lo que requiere que tenga cierta familiaridad con las redes y aplicaciones de AWS. Si no está tan familiarizado con AWS y está tratando de aprender los conceptos básicos de la configuración de Datadog APM, utilice uno de los tutoriales para servidores o contenedores en su lugar.

Consulte [Rastreo de aplicaciones Go][2] para obtener documentación general y completa sobre la configuración del rastreo para Go.  {{% tracing-go-v2 %}}

### Requisitos previos {#prerequisites}

- Una cuenta de Datadog y una [clave de API de la organización][3]
- Git
- Docker
- Terraform
- Amazon ECS
- un repositorio de Amazon ECR para alojar imágenes
- Un usuario de AWS IAM con permiso `AdministratorAccess`. Debe agregar el perfil a su archivo de credenciales local utilizando las claves de acceso y las claves de acceso secretas. Para obtener más información, lea [Configuración del AWS SDK para Go V2][4].

## Instale la aplicación Go de ejemplo {#install-the-sample-go-application}

A continuación, instale una aplicación de ejemplo para rastrearla. El código de ejemplo para este tutorial se puede encontrar en [github.com/DataDog/apm-tutorial-golang.git][5]. Clone el repositorio de git ejecutando:

{{< code-block lang="shell" >}}
git clone https://github.com/DataDog/apm-tutorial-golang.git
{{< /code-block >}}

El repositorio contiene una aplicación Go de múltiples servicios preconfigurada para ejecutarse dentro de contenedores Docker. Los archivos YAML `docker-compose` para crear los contenedores se encuentran en el directorio `docker`. Este tutorial utiliza el archivo `service-docker-compose-ECS.yaml`, que crea contenedores para los servicios `notes` y `calendar` que conforman la aplicación de ejemplo.

### Configuración inicial de ECS {#initial-ecs-setup}

La aplicación requiere una configuración inicial, que incluye agregar su perfil de AWS (ya configurado con los permisos correctos para crear un clúster de ECS y leer desde ECR), la región de AWS y el repositorio de Amazon ECR.

Abra `terraform/EC2/global_constants/variables.tf`. Reemplace los valores de las variables a continuación con la información correcta de su cuenta de AWS:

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

Deje la sección `datadog_api_key` comentada por ahora. Configurará Datadog más adelante en el tutorial.

### Compilar y cargar las imágenes de la aplicación {#build-and-upload-the-application-images}

Si no está familiarizado con Amazon ECR, un registro para imágenes de contenedor, podría ser útil leer [Uso de Amazon ECR con la AWS CLI][6].

En el directorio `/docker` del proyecto de ejemplo, ejecute los siguientes comandos:

1. Autentíquese en ECR proporcionando su nombre de usuario y contraseña en este comando:
   {{< code-block lang="shell" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>{{< /code-block >}}

2. Cree una imagen de Docker para las aplicaciones de ejemplo, ajustando la configuración de la plataforma para que coincida con la suya:
   {{< code-block lang="shell" >}}
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-ECS.yaml build{{< /code-block >}}

3. Etiquete los contenedores con el destino de ECR:
   {{< code-block lang="shell" >}}
docker tag docker_notes:latest <ECR_REGISTRY_URL>:notes
docker tag docker_calendar:latest <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

4. Suba el contenedor al registro de ECR:
   {{< code-block lang="shell" >}}
docker push <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

Su aplicación (sin el rastreo habilitado) está contenerizada y disponible para que ECS la extraiga.

### Despliegue la aplicación {#deploy-the-application}

Inicie la aplicación y envíe algunas solicitudes sin rastreo. Después de ver cómo funciona la aplicación, la instrumentará utilizando el SDK y Datadog Agent.

Para comenzar, utilice un script de Terraform para implementar en Amazon ECS:

1. Desde el directorio `terraform/EC2/deployment`, ejecute los siguientes comandos:

   ```shell
   terraform init
   terraform apply
   terraform state show 'aws_alb.application_load_balancer'
   ```

   **Nota**: Si el comando `terraform apply` devuelve un mensaje de bloque CIDR, el script para obtener su dirección IP no funcionó en su máquina local. Para solucionar esto, establezca el valor manualmente en el archivo `terraform/EC2/deployment/security.tf`. Dentro del bloque `ingress` del `load_balancer_security_group`, cambie qué línea `cidr_blocks` está comentada y actualice la línea de ejemplo que ahora no está comentada con la dirección IP4 de su máquina.

2. Tome nota del nombre DNS del balanceador de carga. Utilizará ese dominio base en las llamadas a la API de la aplicación de ejemplo. Espere unos minutos a que las instancias se inicien.

3. Abra otra terminal y envíe solicitudes a la API para probar la aplicación. La aplicación de notas es una API REST que almacena datos en una base de datos H2 en memoria que se ejecuta en el mismo contenedor. Envíele algunos comandos:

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

      Este comando invoca tanto al servicio `notes` como al `calendar`.

4. Después de ver la aplicación en ejecución, ejecute el siguiente comando para detenerla y limpiar los recursos de AWS para que pueda habilitar el rastreo:
   {{< code-block lang="shell" >}}
terraform destroy{{< /code-block >}}


## Habilitar rastreo {#enable-tracing}

A continuación, configure la aplicación Go para habilitar el rastreo.

Para habilitar el soporte de rastreo:

1. Para habilitar el rastreo automático, quite los comentarios de las siguientes importaciones en `apm-tutorial-golang/cmd/notes/main.go`:

   {{< code-block lang="go" filename="cmd/notes/main.go">}}
     sqltrace "github.com/DataDog/dd-trace-go/contrib/database/sql/v2"
     chitrace "github.com/DataDog/dd-trace-go/contrib/go-chi/chi/v2"
     httptrace "github.com/DataDog/dd-trace-go/contrib/net/http/v2"
     "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
   {{< /code-block >}}

1. En la función `main()`, quite los comentarios de las siguientes líneas:

   {{< code-block lang="go" filename="cmd/notes/main.go">}}
   tracer.Start()
   defer tracer.Stop(){{< /code-block >}}

   {{< code-block lang="go" >}}
   client = httptrace.WrapClient(client, httptrace.RTWithResourceNamer(func(req *http.Request) string {
      return fmt.Sprintf("%s %s", req.Method, req.URL.Path)
   }))
   {{< /code-block >}}

   {{< code-block lang="go" filename="cmd/notes/main.go">}}
   r.Use(chitrace.Middleware(chitrace.WithService("notes"))){{< /code-block >}}

1. En `setupDB()`, quite los comentarios de las siguientes líneas:
   {{< code-block lang="go" filename="cmd/notes/main.go">}}
   sqltrace.Register("sqlite3", &sqlite3.SQLiteDriver{}, sqltrace.WithService("db"))
   db, err := sqltrace.Open("sqlite3", "file::memory:?cache=shared"){{< /code-block >}}

   {{< code-block lang="go" filename="cmd/notes/main.go">}}
   db, err := sql.Open("sqlite3", "file::memory:?cache=shared"){{< /code-block >}}

1. Los pasos anteriores habilitaron el rastreo automático con bibliotecas totalmente compatibles. En los casos en que el código no pertenezca a una biblioteca compatible, puede crear tramos manualmente.

   Abra `notes/notesController.go`. Este ejemplo ya contiene código comentado que demuestra las diferentes formas de configurar el rastreo personalizado en el código.

1. La función `makeSpanMiddleware` en `notes/notesController.go` genera un middleware que envuelve una solicitud en un tramo con el nombre proporcionado. Quite los comentarios de las siguientes líneas:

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
     r.Delete("/notes/{noteID}", makeSpanMiddleware("DeleteNote", nr.DeleteNoteByID)) // DELETE /notes/123
   {{< /code-block >}}

   También quite los comentarios de la siguiente importación:

   {{< code-block lang="go" disable_copy="true" filename="notes/notesController.go" collapsible="true" >}}
   "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer" // 2.x
   {{< /code-block >}}

1. La función `doLongRunningProcess` crea tramos secundarios a partir de un contexto principal. Quite los comentarios para habilitarlo:
   {{< code-block lang="go" filename="notes/notesHelper.go" disable_copy="true" collapsible="true" >}}
   func doLongRunningProcess(ctx context.Context) {
    childSpan, ctx := tracer.StartSpanFromContext(ctx, "traceMethod1")
    childSpan.SetTag(ext.ResourceName, "NotesHelper.doLongRunningProcess")
    defer childSpan.Finish()

    time.Sleep(300 * time.Millisecond)
    log.Println("Hello from the long running process in Notes")
    privateMethod1(ctx)
  }{{< /code-block >}}

1. La función `privateMethod1` demuestra cómo crear un servicio completamente separado a partir de un contexto. Quite los comentarios para habilitarlo:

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
   }{{< /code-block >}}

   Para obtener más información sobre el rastreo personalizado, consulte [Go Custom Instrumentation][7].

1. [Universal Service Tags][8] identifican los servicios rastreados en diferentes versiones y entornos de implementación para que puedan correlacionarse dentro de Datadog y para que pueda usar esas etiquetas para buscar y filtrar. Las tres variables de entorno utilizadas para Unified Service Tagging son `DD_SERVICE`, `DD_ENV` y `DD_VERSION`. Para las aplicaciones implementadas en ECS, estas variables de entorno se establecen dentro de la definición de tarea para los contenedores.

   Para este tutorial, el archivo `/terraform/EC2/deployment/main.tf` ya tiene estas variables de entorno definidas para las aplicaciones de notas y calendario. Por ejemplo, para `notes`:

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
   Y para `calendar`:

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

   También puede ver que se configuran etiquetas de Docker con los mismos valores de Universal Service Tags `service`, `env` y `version`. Esto también le permite obtener métricas de Docker una vez que su aplicación esté en ejecución.

### Volver a construir y cargar la imagen de la aplicación {#rebuild-and-upload-the-application-image}

Vuelva a construir la imagen con el rastreo habilitado siguiendo los [mismos pasos que antes](#build-and-upload-the-application-images):

{{< code-block lang="shell" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-ECS.yaml build
docker tag docker_notes:latest <ECR_REGISTRY_URL>:notes
docker tag docker_calendar:latest <ECR_REGISTRY_URL>:calendar
docker push <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

Su aplicación de múltiples servicios con el rastreo habilitado está contenerizada y disponible para que ECS la extraiga.

## Implemente el Agent en ECS {#deploy-the-agent-on-ecs}

A continuación, implemente el Datadog Agent para recopilar los datos de rastreo de su aplicación instrumentada. Para un entorno de ECS, no es necesario descargar nada para ejecutar el Agent. En su lugar, siga estos pasos para crear una definición de tarea del Datadog Agent, cargar la definición de tarea en AWS y crear un servicio del Agent en su clúster utilizando esa definición de tarea.

1. Abra `terraform/EC2/dd_agent_task_definition.json`, que proporciona una configuración básica para ejecutar el Agent con el rastreo de APM habilitado. Proporcione su clave de API de la organización de Datadog y su sitio de Datadog según corresponda:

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

2. Registre la definición de tarea del Agent, reemplazando el perfil y la región con su información. Desde la carpeta `terraform/EC2`, ejecute:

   {{< code-block lang="shell" >}}
   aws ecs register-task-definition --cli-input-json file://dd_agent_task_definition.json --profile <AWS_PROFILE> --region <AWS_REGION>{{< /code-block >}}

   Del resultado, tome nota del valor `taskDefinitionArn`, que se utiliza en el siguiente paso.

3. Cree el servicio del Agent en el clúster ejecutando este comando, proporcionando el ARN de la definición de tarea del paso anterior, su perfil de AWS y su región de AWS:

   {{< code-block lang="shell" >}}
   aws ecs create-service --cluster apm-tutorial-ec2-go --task-definition <TASK_DEFINITION_ARN> --launch-type EC2 --scheduling-strategy DAEMON --service-name datadog-agent --profile <PROFILE> --region <AWS_REGION>{{< /code-block >}}

## Inicie la aplicación para ver los rastreos {#launch-the-app-to-see-traces}

Vuelva a implementar la aplicación y pruebe la API:

1. Vuelva a implementar la aplicación en Amazon ECS utilizando los [mismos comandos de Terraform que antes](#deploy-the-application), pero con la versión instrumentada de los archivos de configuración. Desde el directorio `terraform/EC2/deployment`, ejecute los siguientes comandos:

   ```shell
   terraform init
   terraform apply
   terraform state show 'aws_alb.application_load_balancer'
   ```

2. Tome nota del nombre DNS del balanceador de carga. Utilizará ese dominio base en las llamadas a la API de la aplicación de ejemplo.

3. Espere unos minutos a que las instancias se inicien. Espere unos minutos para asegurarse de que los contenedores de las aplicaciones estén listos. Ejecute algunos comandos curl para probar la aplicación instrumentada:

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
   : Este comando llama a los servicios `notes` y `calendar`.

4. Espere unos momentos y revise la interfaz de usuario de Datadog. Navegue a [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][9]. La lista Traces muestra algo como esto:
   {{< img src="tracing/guide/tutorials/tutorial-go-host-traces2.png" alt="La vista Traces muestra los datos de traza que provienen del servidor." style="width:100%;" >}}

   Hay entradas para la base de datos (`db`) y la aplicación `notes`. La lista de trazas muestra todos los tramos, cuándo comenzaron, qué recurso se rastreó con cada tramo y cuánto tiempo tomó.

Si no ve trazas, borre cualquier filtro en el campo {{< ui >}}Traces{{< /ui >}}Search  (a veces filtra por una variable de entorno como `ENV` que usted no está usando).

### Examine una traza {#examine-a-trace}

En la página Traces, haga clic en una traza `POST /notes` para ver un gráfico de llamas que muestra cuánto duró cada tramo y qué otros tramos ocurrieron antes de que se completara. La barra en la parte superior del gráfico es el tramo que seleccionó en la pantalla anterior (en este caso, el punto de entrada inicial a la aplicación de notas).

El ancho de una barra indica cuánto tiempo tomó completarse. Una barra a una profundidad menor representa un tramo que se completa durante el tiempo de vida de una barra a una profundidad mayor.

El gráfico de llamas para una traza `POST` se ve más o menos así:

{{< img src="tracing/guide/tutorials/tutorial-go-host-post-flame.png" alt="Un gráfico de llamas para una traza POST." style="width:100%;" >}}

Una traza `GET /notes` se ve más o menos así:

{{< img src="tracing/guide/tutorials/tutorial-go-host-get-flame.png" alt="Un gráfico de llamas para una traza GET." style="width:100%;" >}}

Para obtener más información, lea [Instrumentación personalizada][7].

Rastrear una sola aplicación es un gran comienzo, pero el verdadero valor del rastreo es ver cómo fluyen las solicitudes a través de sus servicios. Esto se llama _rastreo distribuido_. Haga clic en la traza de la última llamada a la API, la que agregó una fecha a la nota, para ver una traza distribuida entre los dos servicios:

{{< img src="tracing/guide/tutorials/tutorial-go-host-distributed.png" alt="Un gráfico de llamas para una traza distribuida." style="width:100%;" >}}

Este gráfico de llamas combina interacciones de múltiples aplicaciones:
- El primer tramo es una solicitud POST enviada por el usuario y manejada por el enrutador `chi` a través de la biblioteca `go-chi` compatible.
- El segundo tramo es una función `createNote` que la función `makeSpanMiddleware` rastreó manualmente. La función creó un tramo a partir del contexto de la solicitud HTTP.
- El siguiente tramo es la solicitud enviada por la aplicación de notas utilizando la biblioteca `http` compatible y el cliente inicializado en el archivo `main.go`. Esta solicitud GET se envía a la aplicación de calendario. Los tramos de la aplicación de calendario aparecen en azul porque pertenecen a un servicio independiente.
- Dentro de la aplicación de calendario, un enrutador `go-chi` maneja la solicitud GET y la función `GetDate` se rastrea manualmente con su propio tramo bajo la solicitud GET.
- Finalmente, la llamada morada `db` constituye un servicio independiente de la biblioteca compatible `sql`. Aparece al mismo nivel que la solicitud `GET /Calendar` porque ambas son llamadas por el tramo principal `CreateNote`.

Cuando termine de explorar, limpie todos los recursos y elimine las implementaciones:

{{< code-block lang="shell" >}}
terraform destroy
{{< /code-block >}}

## Solución de problemas {#troubleshooting}

Si no está recibiendo trazas como se espera, configure el modo de depuración para el rastreador de Go. Lea [Habilitar el modo de depuración][10] para obtener más información.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tracing/guide/#enabling-tracing-tutorials
[2]: /es/tracing/trace_collection/dd_libraries/go/
[3]: /es/account_management/api-app-keys/
[4]: https://aws.github.io/aws-sdk-go-v2/docs/configuring-sdk/#specifying-credentials
[5]: https://github.com/DataDog/apm-tutorial-golang
[6]: https://docs.aws.amazon.com/AmazonECR/latest/userguide/getting-started-cli.html
[7]: /es/tracing/trace_collection/custom_instrumentation/go/
[8]: /es/getting_started/tagging/unified_service_tagging/
[9]: https://app.datadoghq.com/apm/traces
[10]: /es/tracing/troubleshooting/tracer_debug_logs/?code-lang=go
[11]: /es/tracing/trace_collection/custom_instrumentation/go/migration