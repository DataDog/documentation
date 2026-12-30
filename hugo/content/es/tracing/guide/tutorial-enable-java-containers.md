---
further_reading:
- link: /tracing/trace_collection/library_config/java/
  tag: Documentación
  text: Opciones de configuración adicionales del SDK
- link: /tracing/trace_collection/dd_libraries/java/
  tag: Documentación
  text: Instrucciones detalladas de configuración del SDK
- link: /tracing/trace_collection/compatibility/java/
  tag: Documentación
  text: Frameworks de Java compatibles para la instrumentación automática
- link: /tracing/trace_collection/custom_instrumentation/java/
  tag: Documentación
  text: Configuración manual de trazas y tramos
- link: https://github.com/DataDog/dd-trace-java
  tag: Código fuente
  text: Repositorio de código abierto de la biblioteca de trazas
title: 'Tutorial: Habilitación del rastreo para una aplicación Java y el Datadog Agent
  en Containers'
---
## Descripción general {#overview}

Este tutorial le muestra los pasos para habilitar el rastreo en una aplicación Java de ejemplo instalada en un contenedor. En este escenario, el Datadog Agent también está instalado en un contenedor.

Para otros escenarios, como la aplicación y el Agent en un servidor, la aplicación en un contenedor y el Agent en un servidor, la aplicación y el Agent en una infraestructura en la nube, o aplicaciones escritas en otros lenguajes, consulte los otros [tutoriales sobre cómo habilitar el rastreo][1].

Consulte [Rastreo de aplicaciones Java][2] para obtener documentación general y completa sobre la configuración del rastreo para Java.

### Requisitos previos {#prerequisites}

- Una cuenta de Datadog y una [clave de API de la organización][3]
- Git
- Docker
- Curl

## Instale la aplicación Java de ejemplo en Docker {#install-the-sample-dockerized-java-application}

El código de ejemplo para este tutorial se encuentra en GitHub, en [github.com/DataDog/apm-tutorial-java-host][9]. Para comenzar, clone el repositorio:

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-java-host.git
{{< /code-block >}}

El repositorio contiene una aplicación Java de múltiples servicios preconfigurada para ejecutarse dentro de contenedores Docker. La aplicación de ejemplo es una aplicación de notas básica con una API REST para agregar y cambiar datos. Los archivos `docker-compose` YAML se encuentran en el directorio `docker`.

Este tutorial utiliza el archivo `all-docker-compose.yaml`, el cual crea contenedores tanto para la aplicación como para el Datadog Agent.

En cada uno de los directorios `notes` y `calendar`, hay dos conjuntos de Dockerfiles para crear las aplicaciones, ya sea con Maven o con Gradle. Este tutorial utiliza la compilación de Maven, pero si está más familiarizado con Gradle, puede usarlo en su lugar con los cambios correspondientes en los comandos de compilación.

### Inicio y prueba de la aplicación de ejemplo {#starting-and-exercising-the-sample-application}

1. Cree el contenedor de la aplicación ejecutando lo siguiente desde el directorio `/docker`:

   {{< code-block lang="sh" >}}
docker-compose -f all-docker-compose.yaml build notes
{{< /code-block >}}

   Si la compilación se bloquea, salga con `Ctrl+C` y vuelva a ejecutar el comando.

2. Inicie el contenedor:

   {{< code-block lang="sh" >}}
docker-compose -f all-docker-compose.yaml up notes
{{< /code-block >}}

   Puede verificar que se está ejecutando viendo los contenedores en ejecución con el comando `docker ps`.

3. Abra otra terminal y envíe solicitudes de API para probar la aplicación. La aplicación de notas es una API REST que almacena datos en una base de datos H2 en memoria que se ejecuta en el mismo contenedor. Envíele algunos comandos:

`curl localhost:8080/notes`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

### Detenga la aplicación {#stop-the-application}

Después de ver la aplicación en ejecución, deténgala para que pueda habilitar el rastreo en ella.

1. Detenga los contenedores:
   {{< code-block lang="sh" >}}
docker-compose -f all-docker-compose.yaml down
{{< /code-block >}}

2. Elimine los contenedores:
   {{< code-block lang="sh" >}}
docker-compose -f all-docker-compose.yaml rm
{{< /code-block >}}

## Habilite el rastreo {#enable-tracing}

Ahora que tiene una aplicación Java funcional, configúrela para habilitar el rastreo.

1. Agregue el paquete de rastreo de Java a su proyecto. Como el Agent se ejecuta en un contenedor, asegúrese de que los Dockerfiles estén configurados correctamente; no es necesario instalar nada. Abra el archivo `notes/dockerfile.notes.maven` y quite el comentario de la línea que descarga `dd-java-agent`:

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. Dentro del mismo archivo `notes/dockerfile.notes.maven`, comente la línea `ENTRYPOINT` para ejecutar sin rastreo. Luego, quite el comentario de la línea `ENTRYPOINT`, la cual ejecuta la aplicación con el rastreo habilitado:

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/notes-0.0.1-SNAPSHOT.jar"]
   ```

   Esto instrumenta automáticamente la aplicación con los servicios de Datadog.

   <div class="alert alert-warning">Las banderas en estos comandos de ejemplo, particularmente la tasa de muestreo, no son necesariamente apropiadas para entornos fuera de este tutorial. Para obtener información sobre qué usar en su entorno real, lea <a href="#tracing-configuration">Configuración de rastreo</a>.</div>

3. [Universal Service Tags][10] identifican los servicios rastreados a través de diferentes versiones y entornos de implementación para que puedan correlacionarse dentro de Datadog, y para que pueda usarlos para buscar y filtrar. Las tres variables de entorno utilizadas para Unified Service Tagging son `DD_SERVICE`, `DD_ENV` y `DD_VERSION`. Para aplicaciones implementadas con Docker, estas variables de entorno se pueden agregar dentro del Dockerfile o del archivo `docker-compose`.
   Para este tutorial, el archivo `all-docker-compose.yaml` ya tiene definidas estas variables de entorno:

   ```yaml
     environment:
       - DD_SERVICE=notes
       - DD_ENV=dev
       - DD_VERSION=0.0.1
   ```

4. También puede ver que las etiquetas de Docker para los mismos valores de Universal Service Tags `service`, `env` y `version` están configuradas en el Dockerfile. Esto también le permite obtener métricas de Docker una vez que su aplicación esté en ejecución.

   ```yaml
     labels:
       - com.datadoghq.tags.service="notes"
       - com.datadoghq.tags.env="dev"
       - com.datadoghq.tags.version="0.0.1"
   ```

## Agregue el contenedor del Agent {#add-the-agent-container}

Para incluir el Agent en la compilación, agregue el Datadog Agent a la sección de servicios del archivo `all-docker-compose.yaml`:

1. Quite el comentario de la configuración del Agent y especifique su propia [clave de API de Datadog][3] y [sitio][6]:
   ```yaml
     datadog-agent:
       container_name: datadog-agent
       image: "registry.datadoghq.com/agent:latest"
       pid: host
       environment:
         - DD_API_KEY=<DD_API_KEY_HERE>
         - DD_SITE=datadoghq.com  # Default. Change to eu.datadoghq.com, us3.datadoghq.com, us5.datadoghq.com as appropriate for your org
         - DD_APM_ENABLED=true
         - DD_APM_NON_LOCAL_TRAFFIC=true
       volumes:
         - /var/run/docker.sock:/var/run/docker.sock
         - /proc/:/host/proc/:ro
         - /sys/fs/cgroup:/host/sys/fs/cgroup:ro
   ```

3. Quite el comentario de los campos `depends_on` para `datadog-agent` en el contenedor `notes`.

2. Observe que en la sección del servicio `notes`, la variable de entorno `DD_AGENT_HOST` está configurada con el nombre de servidor del contenedor del Agent. Su sección de contenedor `notes` se ve así:
   ```yaml
   notes:
     container_name: notes
     restart: always
     build:
       context: ../
       dockerfile: notes/dockerfile.notes.maven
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
     # - CALENDAR_HOST=calendar
     depends_on:
     # - calendar
       - datadog-agent
   ```
   Configurará las secciones y variables `calendar` más adelante en este tutorial.


## Inicie los contenedores para ver el rastreo automático {#launch-the-containers-to-see-automatic-tracing}

Ahora que el SDK está instalado, reinicie su aplicación y comience a recibir trazas. Ejecute los siguientes comandos:

```
docker-compose -f all-docker-compose.yaml build notes
docker-compose -f all-docker-compose.yaml up notes
```

Puede saber que el Agent está funcionando observando la salida continua en la terminal, o abriendo el [Events Explorer][8] en Datadog y viendo el evento de inicio del Agent:

{{< img src="tracing/guide/tutorials/tutorial-python-container-agent-start-event.png" alt="Evento de inicio del Agent mostrado en el Events Explorer" style="width:100%;" >}}

Con la aplicación en ejecución, envíele algunas solicitudes curl:

`curl localhost:8080/notes`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

Espere unos momentos y vaya a [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11] en Datadog, donde podrá ver una lista de trazas correspondientes a sus llamadas a la API:

{{< img src="tracing/guide/tutorials/tutorial-java-container-traces2.png" alt="Trazas de la aplicación de ejemplo en APM Trace Explorer" style="width:100%;" >}}

`h2` es la base de datos en memoria integrada para este tutorial, y `notes` es la aplicación de Spring Boot. La lista de trazas muestra todos los tramos, cuándo comenzaron, qué recurso se rastreó con cada tramo y cuánto tiempo tomó cada uno.

Si no ve trazas después de varios minutos, borre cualquier filtro en el campo Traces Search (a veces filtra por una variable de entorno como `ENV` que no está utilizando).

### Examine una traza {#examine-a-trace}

En la página Traces, haga clic en una traza `POST /notes` para ver un gráfico de llama que muestra cuánto tiempo tomó cada tramo y qué otros tramos ocurrieron antes de que se completara ese tramo. La barra en la parte superior del gráfico es el tramo que seleccionó en la pantalla anterior (en este caso, el punto de entrada inicial a la aplicación de notas).

El ancho de una barra indica cuánto tiempo tomó completarse. Una barra a una profundidad menor representa un tramo que se completa durante el tiempo de vida de una barra a una profundidad mayor.

El gráfico de llama para una traza `POST` se ve más o menos así:

{{< img src="tracing/guide/tutorials/tutorial-java-container-post-flame.png" alt="Un gráfico de llama para una traza POST." style="width:100%;" >}}

Una traza `GET /notes` se ve más o menos así:

{{< img src="tracing/guide/tutorials/tutorial-java-container-get-flame.png" alt="Un gráfico de llama para una traza GET." style="width:100%;" >}}

### Configuración de rastreo {#tracing-configuration}

El SDK de Java utiliza el agente integrado y el soporte de monitoreo de Java. La bandera `-javaagent:../dd-java-agent.jar` en el Dockerfile le indica a la JVM dónde encontrar el SDK de Java para que pueda ejecutarse como un Agent de Java. Obtenga más información sobre los Agents de Java en [https://www.baeldung.com/java-instrumentation][7].

La bandera `dd.trace.sample.rate` establece la tasa de muestreo para esta aplicación. El comando ENTRYPOINT en el Dockerfile establece su valor en `1`, lo que significa que el 100% de todas las solicitudes al servicio `notes` se envían al backend de Datadog para su análisis y visualización. Para una aplicación de prueba de bajo volumen, esto está bien. No haga esto en producción ni en ningún entorno de alto volumen, porque genera un volumen de datos muy grande. En su lugar, muestree algunas de sus solicitudes. Elija un valor entre 0 y 1. Por ejemplo, `-Ddd.trace.sample.rate=0.1` envía trazas del 10% de sus solicitudes a Datadog. Lea más sobre [ajustes de configuración del rastreo][14] y [mecanismos de muestreo][15].

Observe que la bandera de tasa de muestreo en el comando aparece _antes_ de la bandera `-jar`. Eso es porque este es un parámetro para la máquina virtual de Java, no para su aplicación. Asegúrese de que, al agregar el Agent de Java a su aplicación, especifique la bandera en la ubicación correcta.

## Agregue instrumentación manual a la aplicación Java {#add-manual-instrumentation-to-the-java-application}

La instrumentación automática es conveniente, pero a veces usted desea tramos más detallados. La API de Java DD Trace de Datadog le permite especificar tramos dentro de su código mediante anotaciones o código.

Los siguientes pasos le muestran cómo agregar anotaciones al código para rastrear algunos métodos de muestra.

1. Abra `/notes/src/main/java/com/datadog/example/notes/NotesHelper.java`. Este ejemplo ya contiene código comentado que demuestra las diferentes formas de configurar el rastreo personalizado en el código.

2. Quite los comentarios de las líneas que importan bibliotecas para admitir el rastreo manual:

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

3. Quite los comentarios de las líneas que rastrean manualmente los dos procesos públicos. Estas demuestran el uso de anotaciones `@Trace` para especificar aspectos como `operationName` y `resourceName` en un rastreo:
   ```java
   @Trace(operationName = "traceMethod1", resourceName = "NotesHelper.doLongRunningProcess")
   // ...
   @Trace(operationName = "traceMethod2", resourceName = "NotesHelper.anotherProcess")
   ```

4. También puede crear un tramo separado para un bloque de código específico en la aplicación. Dentro del tramo, agregue etiquetas de nombre de servicio y recurso y etiquetas de manejo de errores. Estas etiquetas generan un gráfico de llama que muestra el tramo y las métricas en las visualizaciones de Datadog. Quite los comentarios de las líneas que rastrean manualmente el método privado:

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
   Y también las líneas que establecen etiquetas en los errores:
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

5. Actualice su compilación de Maven abriendo `notes/pom.xml` y quitando los comentarios de las líneas que configuran las dependencias para el rastreo manual. La biblioteca `dd-trace-api` se utiliza para las anotaciones `@Trace`, y `opentracing-util` y `opentracing-api` se utilizan para la creación manual de tramos.

6. Vuelva a crear los contenedores:

   ```sh
   docker-compose -f all-docker-compose.yaml build notes
   docker-compose -f all-docker-compose.yaml up notes
   ```

7. Vuelva a enviar algunas solicitudes HTTP, específicamente algunas solicitudes `GET`.
8. En Trace Explorer, haga clic en una de las nuevas solicitudes `GET` y vea un gráfico de llama como este:

   {{< img src="tracing/guide/tutorials/tutorial-java-container-custom-flame.png" alt="Un gráfico de llama para una traza GET con instrumentación personalizada." style="width:100%;" >}}

   Observe el mayor nivel de detalle en la traza de pila ahora que la función `getAll` tiene rastreo personalizado.

   El `privateMethod` alrededor del cual creó un tramo manual ahora aparece como un bloque separado de las otras llamadas y está resaltado con un color diferente. Los otros métodos donde utilizó la anotación `@Trace` se muestran bajo el mismo servicio y color que la solicitud `GET`, que es la aplicación `notes`. La instrumentación personalizada es valiosa cuando hay partes clave del código que se deben resaltar y monitorear.

Para obtener más información, lea [Instrumentación personalizada][12].

## Agregue una segunda aplicación para ver trazas distribuidas {#add-a-second-application-to-see-distributed-traces}

Rastrear una sola aplicación es un gran comienzo, pero el verdadero valor del rastreo está en ver el flujo de las solicitudes a través de sus servicios. Esto se llama _rastreo distribuido_.

El proyecto de muestra incluye una segunda aplicación llamada `calendar` que devuelve una fecha aleatoria cada vez que se invoca. El punto de conexión `POST` en la aplicación Notes tiene un segundo parámetro de consulta llamado `add_date`. Cuando se establece en `y`, Notes llama a la aplicación de calendario para obtener una fecha que agregar a la nota.

1. Configure la aplicación de calendario para el rastreo agregando `dd-java-agent` al comando de inicio en el Dockerfile, tal como lo hizo anteriormente para la aplicación de notas. Abra `calendar/Dockerfile.calendar.maven` y vea que ya está descargando `dd-java-agent`:

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. Dentro del mismo archivo `calendar/dockerfile.calendar.maven`, comente la línea `ENTRYPOINT` para ejecutar sin rastreo. Luego, quite el comentario de la línea `ENTRYPOINT`, la cual ejecuta la aplicación con el rastreo habilitado:

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/calendar-0.0.1-SNAPSHOT.jar"]
   ```

   <div class="alert alert-warning">Nuevamente, las banderas, particularmente la tasa de muestreo, no son necesariamente apropiadas para entornos fuera de este tutorial. Para obtener información sobre qué usar en su entorno real, lea <a href="#tracing-configuration">Configuración de rastreo</a>.</div>

3. Abra `docker/all-docker-compose.yaml` y quite los comentarios de las variables de entorno para el servicio `calendar` a fin de configurar el servidor del Agent y Unified Service Tags para la aplicación y para Docker:

   ```yaml
     calendar:
       container_name: calendar
       restart: always
       build:
         context: ../
         dockerfile: calendar/dockerfile.calendar.maven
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
   ```

4. En la sección del servicio `notes`, quite los comentarios de la variable de entorno `CALENDAR_HOST` y la entrada `calendar` en `depends_on` para realizar las conexiones necesarias entre las dos aplicaciones:

   ```yaml
     notes:
     ...
       environment:
         - DD_SERVICE=notes
         - DD_ENV=dev
         - DD_VERSION=0.0.1
         - DD_AGENT_HOST=datadog-agent
         - CALENDAR_HOST=calendar
       depends_on:
         - calendar
         - datadog-agent
   ```

5. Compile la aplicación de servicios múltiples reiniciando los contenedores. Primero, detenga todos los contenedores en ejecución:
   ```
   docker-compose -f all-docker-compose.yaml down
   ```

   Luego, ejecute los siguientes comandos para iniciarlos:
   ```
   docker-compose -f all-docker-compose.yaml build
   docker-compose -f all-docker-compose.yaml up
   ```

6. Después de que todos los contenedores estén activos, envíe una solicitud POST con el parámetro `add_date`:

`curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'`
: `{"id":1,"description":"hello_again with date 2022-11-06"}`


7. En Trace Explorer, haga clic en esta traza más reciente para ver una traza distribuida entre los dos servicios:

   {{< img src="tracing/guide/tutorials/tutorial-java-container-distributed.png" alt="Un gráfico de llama para una traza distribuida." style="width:100%;" >}}

Tenga en cuenta que no cambió nada en la aplicación `notes`. Datadog instrumenta automáticamente tanto la biblioteca `okHttp` utilizada para realizar la llamada HTTP de `notes` a `calendar`, como la biblioteca Jetty utilizada para escuchar solicitudes HTTP en `notes` y `calendar`. Esto permite que la información de la traza se pase de una aplicación a la otra, capturando una traza distribuida.

## Solución de problemas {#troubleshooting}

Si no está recibiendo trazas como se espera, configure el modo de depuración para el rastreador de Java. Lea [Habilitar modo de depuración][13] para obtener más información.
## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tracing/guide/#enabling-tracing-tutorials
[2]: /es/tracing/trace_collection/dd_libraries/java/
[3]: /es/account_management/api-app-keys/
[4]: /es/tracing/trace_collection/compatibility/java/
[6]: /es/getting_started/site/
[8]: https://app.datadoghq.com/event/explorer
[7]: https://www.baeldung.com/java-instrumentation
[9]: https://github.com/DataDog/apm-tutorial-java-host
[10]: /es/getting_started/tagging/unified_service_tagging/
[11]: https://app.datadoghq.com/apm/traces
[12]: /es/tracing/trace_collection/custom_instrumentation/java/
[13]: /es/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode
[14]: /es/tracing/trace_collection/library_config/java/
[15]: /es/tracing/trace_pipeline/ingestion_mechanisms/?tab=java