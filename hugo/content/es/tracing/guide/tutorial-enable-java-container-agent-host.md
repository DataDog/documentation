---
description: Tutorial paso a paso para habilitar la traza distribuida para una aplicación
  Java en contenedores con el Datadog Agent en el servidor.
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
  text: Configuración manual de trazas y spans
- link: https://github.com/DataDog/dd-trace-java
  tag: Código fuente
  text: Repositorio de código abierto de la biblioteca de trazas
title: Tutorial - Habilitación de la traza para una aplicación Java en un contenedor
  y un Agent en un servidor
---
## Descripción general {#overview}

Este tutorial le muestra los pasos para habilitar la traza en una aplicación Java de ejemplo instalada en un contenedor. En este escenario, el Datadog Agent está instalado en un servidor.

Para otros escenarios, incluidos la aplicación y el Agent en un servidor, la aplicación y el Agent en contenedores o infraestructura en la nube, y aplicaciones escritas en diferentes lenguajes, consulte los otros [tutoriales sobre cómo habilitar la traza][1].

Consulte [Traza de aplicaciones Java][2] para obtener documentación completa y general sobre la configuración de la traza para Java.

### Requisitos previos {#prerequisites}

- Una cuenta de Datadog y una [clave de API de la organización][3]
- Git
- Docker versión 20.10 o superior
- Curl

## Instale el Agent {#install-the-agent}

Si no ha instalado un Datadog Agent en su máquina, instálelo ahora.

1. Vaya a [{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Agent{{< /ui >}}][5] y seleccione su sistema operativo. Por ejemplo, en la mayoría de las plataformas Linux, puede instalar el Agent ejecutando el siguiente script, reemplazando `<YOUR_API_KEY>` con su [clave de API de Datadog][3]:

   {{< code-block lang="shell" >}}
DD_AGENT_MAJOR_VERSION=7 DD_API_KEY=<YOUR_API_KEY> DD_SITE="datadoghq.com" bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
   {{< /code-block >}}

   Para enviar datos a un sitio de Datadog distinto de `datadoghq.com`, reemplace la variable de entorno `DD_SITE` con [su sitio de Datadog][6].

2. Asegúrese de que su Agent esté configurado para recibir datos de traza de los contenedores. Abra su [archivo de configuración][15] y asegúrese de que `apm_config:` no esté comentado y que `apm_non_local_traffic` no esté comentado y esté configurado en `true`.

3. Inicie el servicio del Agent en el servidor. El comando [depende del sistema operativo][14], por ejemplo:

   **MacOS**: `launchctl start com.datadoghq.agent`<br/>
   **Linux**: `sudo service datadog-agent start`

4. Verifique que el Agent se esté ejecutando y enviando datos a Datadog yendo a [{{< ui >}}Events{{< /ui >}} > {{< ui >}}Explorer{{< /ui >}}][8], filtrando opcionalmente por la faceta `Datadog`Fuente  y buscando un evento que confirme la instalación del Agent en el servidor:

   {{< img src="tracing/guide/tutorials/tutorial-python-host-agent-verify.png" alt="Event Explorer que muestra un mensaje de Datadog indicando que el Agent se instaló en un servidor." style="width:70%;" >}}

<div class="alert alert-info">Si después de unos minutos no ve su servidor en Datadog (en {{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Host map{{< /ui >}}), asegúrese de haber utilizado la clave de API correcta para su organización, disponible en <a href="https://app.datadoghq.com/organization-settings/api-keys">{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}API Keys{{< /ui >}}</a>.</div>


## Instale la aplicación Java de ejemplo en contenedores Docker {#install-the-sample-dockerized-java-application}

El código de ejemplo para este tutorial se encuentra en GitHub en [github.com/Datadog/apm-tutorial-java-host][9]. Para comenzar, clone el repositorio:

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-java-host.git
{{< /code-block >}}

El repositorio contiene una aplicación Java de servicios múltiples preconfigurada para ejecutarse dentro de contenedores Docker. La aplicación de ejemplo es una aplicación básica de notas con una API REST para agregar y cambiar datos.

Para este tutorial, los archivos `docker-compose` YAML se encuentran en la carpeta `apm-tutorial-java-host/docker`. Las instrucciones que siguen asumen que su Agent se está ejecutando en un servidor Linux, por lo que utilizan el archivo `service-docker-compose-linux.yaml`. Si su Agent está en un servidor macOS o Windows, siga las mismas instrucciones, pero utilice el archivo `service-docker-compose.yaml` en su lugar. El archivo Linux contiene configuraciones de Docker específicas para Linux que se describen en los comentarios dentro del archivo.

En cada uno de los directorios `notes` y `calendar`, hay dos conjuntos de Dockerfiles para compilar las aplicaciones, ya sea con Maven o con Gradle. Este tutorial utiliza la compilación de Maven, pero si está más familiarizado con Gradle, puede usarlo en su lugar con los cambios correspondientes en los comandos de compilación.

### Inicio y prueba de la aplicación de ejemplo {#starting-and-exercising-the-sample-application}

1. Construya el contenedor de la aplicación ejecutando lo siguiente desde dentro del directorio `/docker`:

   {{< code-block lang="sh" >}}
docker-compose -f service-docker-compose-linux.yaml build notes
{{< /code-block >}}

2. Inicie el contenedor:

   {{< code-block lang="sh" >}}
docker-compose -f service-docker-compose-linux.yaml up notes
{{< /code-block >}}

   Puede verificar que se está ejecutando viendo los contenedores con el comando `docker ps`.

3. Abra otra terminal y envíe solicitudes de API para probar la aplicación. La aplicación `notes` es una API REST que almacena datos en una base de datos H2 en memoria que se ejecuta en el mismo contenedor. Envíele algunos comandos:

`curl 'localhost:8080/notes'`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

### Detenga la aplicación {#stop-the-application}

Después de ver la aplicación en ejecución, deténgala para poder habilitar la traza.

1. Detenga los contenedores:
   {{< code-block lang="sh" >}}
docker-compose -f service-docker-compose-linux.yaml down
{{< /code-block >}}

2. Elimine los contenedores:
   {{< code-block lang="sh" >}}
docker-compose -f service-docker-compose-linux.yaml rm
{{< /code-block >}}

## Habilite la traza {#enable-tracing}

Ahora que tiene una aplicación Java funcional, configúrela para habilitar la traza.

1. Agregue el paquete de trazas de Java a su proyecto. Abra el archivo `notes/dockerfile.notes.maven` y quite el comentario de la línea que descarga `dd-java-agent`:

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. En el mismo archivo `notes/dockerfile.notes.maven`, comente la línea `ENTRYPOINT` para ejecutar la aplicación sin trazas. Luego quite el comentario de la línea `ENTRYPOINT`, que ejecuta la aplicación con la traza habilitada:

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/notes-0.0.1-SNAPSHOT.jar"]
   ```

   Esto instrumenta automáticamente la aplicación con los servicios de Datadog.

   <div class="alert alert-danger">Las banderas en estos comandos de ejemplo, particularmente la tasa de muestreo, no son necesariamente apropiadas para entornos fuera de este tutorial. Para obtener información sobre qué usar en su entorno real, lea <a href="#tracing-configuration">Configuración de la traza</a>.</div>

3. [Universal Service Tags][10] identifican los servicios rastreados en diferentes versiones y entornos de implementación para que puedan correlacionarse dentro de Datadog, y para que pueda usarlos para buscar y filtrar. Las tres variables de entorno utilizadas para Unified Service Tagging son `DD_SERVICE`, `DD_ENV` y `DD_VERSION`. Para las aplicaciones implementadas con Docker, estas variables de entorno se pueden agregar dentro del Dockerfile o del archivo `docker-compose`.
   Para este tutorial, el archivo `service-docker-compose-linux.yaml` ya tiene definidas estas variables de entorno:

   ```yaml
     environment:
       - DD_SERVICE=notes
       - DD_ENV=dev
       - DD_VERSION=0.0.1
   ```

4. También puede ver que las etiquetas de Docker para los mismos valores de `service`, `env` y `version` de Universal Service Tags están configuradas en el Dockerfile. Esto le permite también obtener métricas de Docker una vez que su aplicación esté en ejecución.

   ```yaml
     labels:
       - com.datadoghq.tags.service="notes"
       - com.datadoghq.tags.env="dev"
       - com.datadoghq.tags.version="0.0.1"
   ```

## Configure el contenedor para enviar trazas al Agent {#configure-the-container-to-send-traces-to-the-agent}

1. Abra el archivo de Compose para los contenedores, `docker/service-docker-compose-linux.yaml`.

2. En la sección del contenedor `notes`, agregue la variable de entorno `DD_AGENT_HOST` y especifique el nombre de servidor del Agent. Para Docker 20.10 y versiones posteriores, use `host.docker.internal` para indicar que se trata del servidor que también ejecuta Docker:
   ```yaml
       environment:
        - DD_AGENT_HOST=host.docker.internal
   ```
   Si su versión de Docker es anterior a la 20.10, ejecute el siguiente comando y utilice la IP devuelta en cualquier lugar configurado para `host.docker.internal`:
   ```sh
   docker network inspect bridge --format='{{(index .IPAM.Config 0).Gateway}}'
   ```

3. **On Linux**: Observe that the YAML also specifies an `extra_hosts`, which allows communication on Docker's internal network. If your Docker is older than 20.10, remove this `extra_hosts` configuration line.

The `notes` section of your compose file should look something like this:

   ```yaml
     notes:
       container_name: notes
       restart: always
       build:
         context: ../
         dockerfile: notes/dockerfile.notes.maven
       ports:
         - 8080:8080
       extra_hosts:                             # Linux only
         - "host.docker.internal:host-gateway"  # Linux only
       labels:
         - com.datadoghq.tags.service="notes"
         - com.datadoghq.tags.env="dev"
         - com.datadoghq.tags.version="0.0.1"
       environment:
         - DD_SERVICE=notes
         - DD_ENV=dev
         - DD_VERSION=0.0.1
         - DD_AGENT_HOST=host.docker.internal
   ```

## Inicie los contenedores para ver la traza automática {#launch-the-containers-to-see-automatic-tracing}

Ahora que el SDK está instalado y el Agent se está ejecutando, reinicie su aplicación para comenzar a recibir trazas. Ejecute los siguientes comandos:

```
docker-compose -f service-docker-compose.yaml build notes
docker-compose -f service-docker-compose.yaml up notes
```

Con la aplicación ejecutándose, envíele algunas solicitudes curl:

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

`h2` es la base de datos en memoria integrada para este tutorial, y `notes` es la aplicación de Spring Boot. La lista de trazas muestra todos los tramos, cuándo comenzaron, qué recurso se rastreó con el tramo y cuánto tiempo tomó.

Si no ve trazas después de varios minutos, verifique que el Agent esté ejecutándose. Borre cualquier filtro en el campo Traces Search (a veces filtra por una variable de entorno como `ENV` que usted no está utilizando).

### Examine una traza {#examine-a-trace}

En la página Traces, haga clic en una traza `POST /notes` para ver un gráfico de llama que muestra cuánto tiempo tomó cada tramo y qué otros tramos ocurrieron antes de que un tramo se completara. La barra en la parte superior del gráfico es el tramo que seleccionó en la pantalla anterior (en este caso, el punto de entrada inicial a la aplicación de notas).

El ancho de una barra indica cuánto tiempo tomó completarse. Una barra a una profundidad menor representa un tramo que se completa durante el tiempo de vida de una barra a una profundidad mayor.

El gráfico de llama para una traza `POST` se ve más o menos así:

{{< img src="tracing/guide/tutorials/tutorial-java-container-post-flame.png" alt="Un gráfico de llama para una traza POST." style="width:100%;" >}}

Una traza `GET /notes` se ve más o menos así:

{{< img src="tracing/guide/tutorials/tutorial-java-container-get-flame.png" alt="Un gráfico de llama para una traza GET." style="width:100%;" >}}

### Configuración de rastreo {#tracing-configuration}

El SDK de Java utiliza el soporte de monitoreo y agente integrado de Java. La opción `-javaagent:../dd-java-agent.jar` en el Dockerfile le indica a la JVM dónde encontrar el SDK de Java para que pueda ejecutarse como un Java Agent. Obtenga más información sobre los Java Agents en [https://www.baeldung.com/java-instrumentation][7].

La opción `dd.trace.sample.rate` establece la tasa de muestreo para esta aplicación. El comando ENTRYPOINT en el Dockerfile establece su valor en `1`, lo que significa que el 100% de todas las solicitudes al servicio `notes` se envían al backend de Datadog para su análisis y visualización. Para una aplicación de prueba de bajo volumen, esto está bien. No haga esto en producción ni en ningún entorno de alto volumen, porque genera un volumen de datos muy grande. En su lugar, muestree algunas de sus solicitudes. Elija un valor entre 0 y 1. Por ejemplo, `-Ddd.trace.sample.rate=0.1` envía trazas del 10% de sus solicitudes a Datadog. Lea más sobre los [ajustes de configuración del rastreo][17] y los [mecanismos de muestreo][16].

Note que la opción de tasa de muestreo en el comando aparece _antes_ de la opción `-jar`. Eso se debe a que este es un parámetro de la máquina virtual de Java, no de su aplicación. Asegúrese de que, cuando agregue el Java Agent a su aplicación, especifique la opción en el lugar correcto.


## Agregue instrumentación manual a la aplicación Java {#add-manual-instrumentation-to-the-java-application}

La instrumentación automática es conveniente, pero a veces se necesitan tramos más detallados. La API DD Trace de Java de Datadog le permite especificar tramos dentro de su código mediante anotaciones o código.

Los siguientes pasos le indican cómo agregar anotaciones al código para rastrear algunos métodos de ejemplo.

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

3. Quite los comentarios de las líneas que rastrean manualmente los dos procesos públicos. Estas muestran cómo usar anotaciones `@Trace` para especificar aspectos como `operationName` y `resourceName` en una traza:
   ```java
   @Trace(operationName = "traceMethod1", resourceName = "NotesHelper.doLongRunningProcess")
   // ...
   @Trace(operationName = "traceMethod2", resourceName = "NotesHelper.anotherProcess")
   ```

4. También puede crear un tramo independiente para un bloque de código específico en la aplicación. Dentro del tramo, agregue etiquetas para el nombre del servicio y del recurso, así como etiquetas para el manejo de errores. Estas etiquetas generan un gráfico de llama que muestra el tramo y las métricas en las visualizaciones de Datadog. Quite los comentarios de las líneas que rastrean manualmente el método privado:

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
   Quite también los comentarios de las líneas que establecen etiquetas para los errores:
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

6. Recompile los contenedores (en Linux use `service-docker-compose-linux.yaml`):

   ```sh
   docker-compose -f service-docker-compose.yaml build notes
   docker-compose -f service-docker-compose.yaml up notes
   ```

7. Vuelva a enviar algunas solicitudes HTTP, específicamente algunas solicitudes `GET`.
5. En Trace Explorer, haga clic en una de las nuevas solicitudes `GET` y vea un gráfico de llama como este:

   {{< img src="tracing/guide/tutorials/tutorial-java-container-custom-flame.png" alt="Un gráfico de llama para una traza GET con instrumentación personalizada." style="width:100%;" >}}

   Observe el mayor nivel de detalle en la traza de pila ahora que la función `getAll` tiene rastreo personalizado.

Para obtener más información, lea [Instrumentación personalizada][12].

## Agregue una segunda aplicación para ver trazas distribuidas {#add-a-second-application-to-see-distributed-traces}

Rastrear una sola aplicación es un buen comienzo, pero el valor real del rastreo está en ver el flujo de las solicitudes a través de sus servicios. Esto se llama _rastreo distribuido_.

El proyecto de muestra incluye una segunda aplicación llamada `calendar` que devuelve una fecha aleatoria cada vez que se invoca. El punto de conexión `POST` en la aplicación Notes tiene un segundo parámetro de consulta llamado `add_date`. Cuando se establece en `y`, Notes llama a la aplicación de calendario para obtener una fecha que agregar a la nota.

1. Configure la aplicación de calendario para el rastreo agregando `dd-java-agent` al comando de inicio en el Dockerfile, tal como lo hizo anteriormente para la aplicación de notas. Abra `calendar/Dockerfile.calendar.maven` y vea que ya está descargando `dd-java-agent`:
   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. Dentro del mismo archivo `calendar/dockerfile.calendar.maven`, comente la línea `ENTRYPOINT` para ejecutar sin rastreo. Luego quite el comentario de la línea `ENTRYPOINT`, que ejecuta la aplicación con el rastreo habilitado:

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/calendar-0.0.1-SNAPSHOT.jar"]
   ```

   <div class="alert alert-danger">Nuevamente, las opciones, en particular la tasa de muestreo, no son necesariamente apropiadas para entornos fuera de este tutorial. Para obtener información sobre qué usar en su entorno real, lea <a href="#tracing-configuration">Configuración de rastreo</a>.</div>

3. Abra `docker/service-docker-compose-linux.yaml` y quite los comentarios de las variables de entorno para el servicio `calendar` a fin de configurar el servidor del Agent y Unified Service Tags para la aplicación y Docker. Como hizo con el contenedor `notes`, establezca el valor `DD_AGENT_HOST` para que coincida con lo que requiere su Docker, y elimine `extra_hosts` si no está en Linux:

   ```yaml
     calendar:
       container_name: calendar
       restart: always
       build:
         context: ../
         dockerfile: calendar/dockerfile.calendar.maven
       ports:
         - 9090:9090
       labels:
         - com.datadoghq.tags.service="calendar"
         - com.datadoghq.tags.env="dev"
         - com.datadoghq.tags.version="0.0.1"
       environment:
         - DD_SERVICE=calendar
         - DD_ENV=dev
         - DD_VERSION=0.0.1
         - DD_AGENT_HOST=host.docker.internal
       extra_hosts:                            # Linux only
         - "host.docker.internal:host-gateway" # Linux only
   ```

4. En la sección del servicio `notes`, quite los comentarios de la variable de entorno `CALENDAR_HOST` y la entrada `calendar` en `depends_on` para realizar las conexiones necesarias entre las dos aplicaciones:

   ```yaml
     notes:
     ...
       environment:
         - DD_SERVICE=notes
         - DD_ENV=dev
         - DD_VERSION=0.0.1
         - DD_AGENT_HOST=host.docker.internal
         - CALENDAR_HOST=calendar
       depends_on:
         - calendar
   ```

5. Construya la aplicación de servicios múltiples reiniciando los contenedores. Primero, detenga todos los contenedores en ejecución:
   ```
   docker-compose -f service-docker-compose-linux.yaml down
   ```

   Luego ejecute los siguientes comandos para iniciarlos:
   ```
   docker-compose -f service-docker-compose-linux.yaml build
   docker-compose -f service-docker-compose-linux.yaml up

   ```

6. Envíe una solicitud POST con el parámetro `add_date`:

`curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'`
: `{"id":1,"description":"hello_again with date 2022-11-06"}`


7. En Trace Explorer, haga clic en esta última traza para ver una traza distribuida entre los dos servicios:

   {{< img src="tracing/guide/tutorials/tutorial-java-container-distributed.png" alt="Un gráfico de llama de una traza distribuida." style="width:100%;" >}}

Tenga en cuenta que no cambió nada en la aplicación `notes`. Datadog instrumenta automáticamente tanto la biblioteca `okHttp` utilizada para realizar la llamada HTTP de `notes` a `calendar`, como la biblioteca Jetty utilizada para escuchar las solicitudes HTTP en `notes` y `calendar`. Esto permite transmitir la información de la traza de una aplicación a otra y capturar una traza distribuida.

## Solución de problemas {#troubleshooting}

Si no está recibiendo trazas como se esperaba, configure el modo de depuración para el tracer de Java. Lea [Habilitar modo de depuración][13] para obtener más información.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tracing/guide/#enabling-tracing-tutorials
[2]: /es/tracing/trace_collection/dd_libraries/java/
[3]: /es/account_management/api-app-keys/
[4]: /es/tracing/trace_collection/compatibility/java/
[5]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[6]: /es/getting_started/site/
[7]: https://www.baeldung.com/java-instrumentation
[8]: https://app.datadoghq.com/event/explorer
[9]: https://github.com/DataDog/apm-tutorial-java-host
[10]: /es/getting_started/tagging/unified_service_tagging/
[11]: https://app.datadoghq.com/apm/traces
[12]: /es/tracing/trace_collection/custom_instrumentation/java/
[13]: /es/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode
[14]: /es/agent/configuration/agent-commands/?tab=agentv6v7#start-the-agent
[15]: /es/agent/configuration/agent-configuration-files/?tab=agentv6v7
[16]: /es/tracing/trace_pipeline/ingestion_mechanisms/?tab=java
[17]: /es/tracing/trace_collection/library_config/java/