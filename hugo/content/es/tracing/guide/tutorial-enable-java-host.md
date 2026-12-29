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
  text: Repositorio de código abierto de la biblioteca de rastreo
title: 'Tutorial: habilitación del rastreo para una aplicación Java en el mismo servidor
  que el Datadog Agent'
---
## Descripción general {#overview}

Este tutorial explica los pasos para habilitar el rastreo en una aplicación Java de ejemplo instalada en un servidor. En este escenario, usted instala un Datadog Agent en el mismo servidor que la aplicación.

Para otros escenarios, incluidas las aplicaciones en contenedores o en infraestructura en la nube, el Agent en un contenedor y las aplicaciones escritas en diferentes lenguajes, consulte los otros [tutoriales de habilitación del rastreo][1].

Consulte [Rastreo de aplicaciones Java][2] para obtener documentación general y completa sobre la configuración del rastreo para Java.

### Requisitos previos {#prerequisites}

- Una cuenta de Datadog y una [clave de API de la organización][3]
- Git
- Curl
- Un servidor Linux físico o virtual con acceso root al usar sudo
- JDK compatible con Java 11 (no solo un JRE) en el servidor. En este tutorial, usted compilará y desplegará en la misma máquina.

## Instale el Agent {#install-the-agent}

Si no ha instalado un Datadog Agent en su máquina, vaya a [{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Agent{{< /ui >}}][5] y seleccione su sistema operativo. Por ejemplo, en la mayoría de las plataformas Linux, puede instalar el Agent ejecutando el siguiente script, reemplazando `<YOUR_API_KEY>` con su [clave de API de Datadog][3]:

{{< code-block lang="shell" >}}
DD_AGENT_MAJOR_VERSION=7 DD_API_KEY=<YOUR_API_KEY> DD_SITE="datadoghq.com" bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)" 
{{< /code-block >}}

Para enviar datos a un sitio de Datadog distinto de `datadoghq.com`, reemplace la variable de entorno `DD_SITE` con [su sitio de Datadog][6].

Verifique que el Agent se esté ejecutando y enviando datos a Datadog. Para ello, vaya a [{{< ui >}}Events{{< /ui >}} > {{< ui >}}Explorer{{< /ui >}}][8], filtre opcionalmente por la faceta `Datadog`Source  y busque un evento que confirme la instalación del Agent en el servidor:

{{< img src="tracing/guide/tutorials/tutorial-python-host-agent-verify.png" alt="Event Explorer muestra un mensaje de Datadog que indica que el Agent se instaló en un servidor." style="width:70%;" >}}

<div class="alert alert-info">Si después de unos minutos no ve su servidor en Datadog (en <strong>Infrastructure > Mapa de servidores</strong>), asegúrese de haber utilizado la clave de API correcta para su organización, disponible en <a href="https://app.datadoghq.com/organization-settings/api-keys"><strong>Organization Settings > API Keys</strong></a>.</div>


## Instale y ejecute una aplicación Java de muestra {#install-and-run-a-sample-java-application}

A continuación, instale una aplicación de muestra para rastrear. El código de muestra para este tutorial se puede encontrar en [github.com/DataDog/apm-tutorial-java-host][9]. Clone el repositorio de git ejecutando:

{{< code-block lang="shell" >}}
git clone https://github.com/DataDog/apm-tutorial-java-host.git
{{< /code-block >}}

Compile la aplicación de muestra utilizando Maven o Gradle, con el que se sienta más cómodo. Navegue al directorio `notes` dentro de `apm-tutorial-java-host` y ejecute uno de los siguientes:

{{< tabs >}}

{{% tab "Maven" %}}

```sh
./mvnw clean package
```

{{% /tab %}}

{{% tab "Gradle" %}}

```sh
./gradlew clean bootJar
```

Esto utiliza el complemento Jar de Spring Boot para crear un único archivo Jar que contiene todos los archivos necesarios para ejecutar la aplicación Java.

{{% /tab %}}

{{< /tabs >}}

Inicie la aplicación ejecutando:

{{< tabs >}}

{{% tab "Maven" %}}

```sh
java -jar target/notes-0.0.1-SNAPSHOT.jar
```

{{% /tab %}}

{{% tab "Gradle" %}}

```sh
java -jar build/libs/notes-0.0.1-SNAPSHOT.jar
```

{{% /tab %}}

{{< /tabs >}}

Alternativamente, si su sistema operativo lo admite, puede compilar y ejecutar la aplicación utilizando los siguientes scripts proporcionados en el directorio `scripts`:

{{< tabs >}}

{{% tab "Maven" %}}

```sh
sh ./scripts/mvn_run.sh
```

{{% /tab %}}

{{% tab "Gradle" %}}

```sh
sh ./scripts/gradle_run.sh
```

{{% /tab %}}

{{< /tabs >}}

La aplicación de `notes_app` de muestra es una API REST básica que almacena datos en una base de datos en memoria. Abra otra terminal y utilice `curl` para enviar algunas solicitudes de API:

`curl localhost:8080/notes`
: Devuelve `[]` porque todavía no hay nada en la base de datos

`curl -X POST 'localhost:8080/notes?desc=hello'`
: Agrega una nota con la descripción `hello` y un valor de ID de `1`. Devuelve `{"id":1,"description":"hello"}`.

`curl localhost:8080/notes/1`
: Devuelve la nota cuyo `id` tiene el valor `1`: `{"id":1,"description":"hello"}`

`curl -X POST 'localhost:8080/notes?desc=otherNote'`
: Agrega una nota con la descripción `otherNote` y un valor de ID de `2`. Devuelve `{"id":2,"description":"otherNote"}`

`curl localhost:8080/notes`
: Devuelve el contenido de la base de datos: `[{"id":1,"description":"hello"},{"id";2,"description":"otherNote"}]`

Ejecute más llamadas a la API para ver la aplicación en acción. Cuando termine, presione Ctrl+C para detener la aplicación.

## Instale el rastreo de Datadog {#install-datadog-tracing}

A continuación, descargue el SDK de Java (a veces llamado Agent de Java). Desde el directorio `apm-tutorial-java-host`, ejecute:

{{< code-block lang="sh" >}}
curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
{{< /code-block >}}

Si su sistema operativo no es compatible con curl, puede ir directamente a `'https://dtdg.co/latest-java-tracer' ` para descargar el archivo `dd-java-agent.jar`.

## Inicie la aplicación Java con instrumentación automática {#launch-the-java-application-with-automatic-instrumentation}

Para comenzar a generar y recopilar trazas, reinicie la aplicación de muestra con indicadores adicionales que hagan que los datos de rastreo se envíen a Datadog.

<div class="alert alert-warning">Los indicadores en estos comandos de ejemplo, particularmente la tasa de muestreo, no son necesariamente apropiados para entornos fuera de este tutorial. Para obtener información sobre qué usar en su entorno real, consulte <a href="#tracing-configuration">Configuración del rastreo</a>.</div>


{{< tabs >}}

{{% tab "Maven" %}}

Desde el directorio `notes`, ejecute:

```sh
java -javaagent:../dd-java-agent.jar -Ddd.trace.sample.rate=1 -Ddd.service=notes -Ddd.env=dev -jar -Ddd.version=0.0.1 target/notes-0.0.1-SNAPSHOT.jar
```

O use el script proporcionado:

```sh
sh ./scripts/mvn_instrumented_run.sh
```

{{% /tab %}}

{{% tab "Gradle" %}}

Desde el directorio `notes`, ejecute:

```sh
java -javaagent:../dd-java-agent.jar -Ddd.trace.sample.rate=1 -Ddd.service=notes -Ddd.env=dev -jar -Ddd.version=0.0.1 build/libs/notes-0.0.1-SNAPSHOT.jar
```

O use el script proporcionado:

```sh
sh ./scripts/gradle_instrumented_run.sh
```

{{% /tab %}}

{{< /tabs >}}


Use `curl` para volver a enviar solicitudes a la aplicación:

`curl localhost:8080/notes`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

Espere unos momentos y revise la interfaz de Datadog. Vaya a [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11]. La lista de trazas muestra algo como esto:

{{< img src="tracing/guide/tutorials/tutorial-java-host-traces_cropped.png" alt="La vista de trazas muestra datos de traza provenientes del servidor." style="width:100%;" >}}

`h2` es la base de datos en memoria integrada para este tutorial, y `notes` es la aplicación de Spring Boot. La lista de trazas muestra todos los tramos, cuándo comenzaron, qué recurso se rastreó con cada tramo y cuánto tiempo tomó.

Si no ve trazas, elimine los filtros del campo Traces Search (a veces filtra por una variable de entorno como `ENV` que usted no utiliza).

### Examine una traza {#examine-a-trace}

En la página Traces, haga clic en una traza `POST /notes` y verá un gráfico de llama que muestra cuánto duró cada tramo y qué otros tramos ocurrieron antes de que se completara. La barra en la parte superior del gráfico es el tramo que seleccionó en la pantalla anterior (en este caso, el punto de entrada inicial a la aplicación de notas).

El ancho de una barra indica cuánto tiempo tomó completarse. Una barra a una profundidad menor representa un tramo que se completa durante el tiempo de vida de una barra a una profundidad mayor.

El gráfico de llama para una traza `POST` se ve más o menos así:

{{< img src="tracing/guide/tutorials/tutorial-java-host-post-flame.png" alt="Un gráfico de llama para una traza POST." style="width:100%;" >}}

Una traza `GET /notes` se ve más o menos así:

{{< img src="tracing/guide/tutorials/tutorial-java-host-get-flame.png" alt="Un gráfico de llama para una traza GET." style="width:100%;" >}}


### Configuración de rastreo {#tracing-configuration}

El SDK de Java utiliza el agente integrado y el soporte de monitoreo de Java. La bandera `-javaagent:../dd-java-agent.jar` le indica a la JVM dónde encontrar el SDK de Java para que pueda ejecutarse como un Agent de Java. Obtenga más información sobre los Agents de Java en [https://www.baeldung.com/java-instrumentation][7].

Además de la bandera `javaagent`, que habilita el Agent de Java, los comandos de inicio especifican tres configuraciones de [Unified Service Tagging][10] para identificar de forma única su aplicación dentro de Datadog. Especifique siempre las etiquetas `env`, `service` y `version` para cada aplicación monitoreada.

Y finalmente, la bandera `dd.trace.sample.rate` establece la tasa de muestreo para esta aplicación. Los comandos de inicio anteriores establecen su valor en `1`, lo que significa que el 100% de todas las solicitudes al servicio `notes` se envían al backend de Datadog para su análisis y visualización. Para una aplicación de prueba de bajo volumen, esto está bien. No haga esto en producción ni en ningún entorno de alto volumen, porque esto resulta en un volumen de datos muy grande. En su lugar, muestree algunas de sus solicitudes. Elija un valor entre 0 y 1. Por ejemplo, `-Ddd.trace.sample.rate=0.1` envía trazas del 10% de sus solicitudes a Datadog. Lea más sobre [los ajustes de configuración del rastreo][14] y [los mecanismos de muestreo][15].

Note que las banderas en los comandos aparecen _antes_ de la bandera `-jar`. Eso es porque estos son parámetros para la máquina virtual de Java, no para su aplicación. Asegúrese de que cuando agregue el Agent de Java a su aplicación, especifique las banderas en la ubicación correcta.


## Agregue instrumentación manual a la aplicación Java {#add-manual-instrumentation-to-the-java-application}

La instrumentación automática es conveniente, pero a veces usted desea tramos más detallados. La API de Java DD Trace de Datadog le permite especificar tramos dentro de su código usando anotaciones o código.

Los siguientes pasos le muestran cómo agregar anotaciones al código para rastrear algunos métodos de ejemplo.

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

3. Quite los comentarios de las líneas que rastrean manualmente los dos procesos públicos. Estas muestran el uso de las anotaciones `@Trace` para especificar aspectos como `operationName` y `resourceName` en una traza:
   ```java
   @Trace(operationName = "traceMethod1", resourceName = "NotesHelper.doLongRunningProcess")
   // ...
   @Trace(operationName = "traceMethod2", resourceName = "NotesHelper.anotherProcess")
   ```

4. También puede crear un tramo separado para un bloque de código específico en la aplicación. Dentro del tramo, agregue etiquetas de nombre de servicio y recurso y etiquetas de manejo de errores. Estas etiquetas dan como resultado un gráfico de llama que muestra el tramo y las métricas en las visualizaciones de Datadog. Quite los comentarios de las líneas que rastrean manualmente el método privado:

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

5. Actualice la configuración de su script de compilación y compile la aplicación:
{{< tabs >}}
{{% tab "Maven" %}}
   1. Abra `notes/pom.xml` y quite los comentarios de las líneas que configuran las dependencias para el rastreo manual. La biblioteca `dd-trace-api` se utiliza para las anotaciones `@Trace`, y `opentracing-util` y `opentracing-api` se utilizan para la creación manual de tramos.
   1. Ejecute:
      ```sh
      ./mvnw clean package

      java -javaagent:../dd-java-agent.jar -Ddd.trace.sample.rate=1 -Ddd.service=notes -Ddd.env=dev -jar -Ddd.version=0.0.1 target/notes-0.0.1-SNAPSHOT.jar
      ```
      Or use the script:
      ```sh
      sh ./scripts/mvn_instrumented_run.sh
      ```
{{% /tab %}}
{{% tab "Gradle" %}}
  1. Abra `notes/build.gradle` y quite los comentarios de las líneas que configuran las dependencias para el rastreo manual. La biblioteca `dd-trace-api` se utiliza para las anotaciones `@Trace`, y `opentracing-util` y `opentracing-api` se utilizan para la creación manual de tramos.
  1. Ejecute:
      ```sh
      ./gradlew clean bootJar

      java -javaagent:../dd-java-agent.jar -Ddd.trace.sample.rate=1 -Ddd.service=notes -Ddd.env=dev -jar -Ddd.version=0.0.1 build/libs/notes-0.0.1-SNAPSHOT.jar
      ```
      Or use the script:
      ```sh
      sh ./scripts/gradle_instrumented_run.sh
      ```
{{% /tab %}}
{{< /tabs >}}

6. Vuelva a enviar algunas solicitudes HTTP, específicamente algunas solicitudes `GET`.
7. En Trace Explorer, haga clic en una de las nuevas solicitudes `GET` y vea un gráfico de llama como este:

   {{< img src="tracing/guide/tutorials/tutorial-java-host-custom-flame.png" alt="Un gráfico de llama para una traza GET con instrumentación personalizada." style="width:100%;" >}}

   Observe el mayor nivel de detalle en la traza de pila ahora que la función `getAll` tiene rastreo personalizado.

   El `privateMethod` alrededor del cual creó un tramo manual ahora aparece como un bloque separado de las otras llamadas y está resaltado con un color diferente. Los otros métodos donde utilizó la anotación `@Trace` se muestran bajo el mismo servicio y color que la solicitud `GET`, que es la aplicación `notes`. La instrumentación personalizada es valiosa cuando hay partes clave del código que se deben destacar y monitorear.

Para obtener más información, lea [Instrumentación personalizada][12].

## Agregue una segunda aplicación para ver trazas distribuidas {#add-a-second-application-to-see-distributed-traces}

Rastrear una sola aplicación es un buen comienzo, pero el valor real del rastreo es ver el flujo de las solicitudes a través de sus servicios. Esto se llama _rastreo distribuido_.

El proyecto de muestra incluye una segunda aplicación llamada `calendar` que devuelve una fecha aleatoria cada vez que se invoca. El punto de conexión `POST` en la aplicación Notes tiene un segundo parámetro de consulta llamado `add_date`. Cuando se establece en `y`, Notes llama a la aplicación de calendario para obtener una fecha que agregar a la nota.

1. Vaya al directorio `/calendar` en el repositorio de ejemplo, compile y ejecute la aplicación de calendario:
{{< tabs >}}

{{% tab "Maven" %}}

Ejecute:

```sh
./mvnw clean package

java -javaagent:../dd-java-agent.jar -Ddd.trace.sample.rate=1 -Ddd.service=calendar -Ddd.env=dev -jar -Ddd.version=0.0.1 target/calendar-0.0.1-SNAPSHOT.jar
```

O utilice el script:

```sh
sh ./scripts/mvn_instrumented_run.sh
```

{{% /tab %}}

{{% tab "Gradle" %}}

Ejecute:

```sh
./gradlew bootJar

java -javaagent:../dd-java-agent.jar -Ddd.trace.sample.rate=1 -Ddd.service=calendar -Ddd.env=dev -jar -Ddd.version=0.0.1 build/libs/calendar-0.0.1-SNAPSHOT.jar
```

O utilice el script:

```sh
sh ./scripts/gradle_instrumented_run.sh
```

{{% /tab %}}

{{< /tabs >}}


2. Envíe una solicitud POST con el parámetro `add_date`:

`curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'`
: `{"id":1,"description":"hello_again with date 2022-11-06"}`


3. En Trace Explorer, haga clic en esta última traza `notes` para ver una traza distribuida entre los dos servicios:

   {{< img src="tracing/guide/tutorials/tutorial-java-host-distributed.png" alt="Un gráfico de llama para una traza distribuida." style="width:100%;" >}}

Tenga en cuenta que no cambió nada en la aplicación `notes`. Datadog instrumenta automáticamente tanto la biblioteca `okHttp` utilizada para realizar la llamada HTTP de `notes` a `calendar`, como la biblioteca Jetty utilizada para escuchar las solicitudes HTTP en `notes` y `calendar`. Esto permite transmitir la información de la traza de una aplicación a otra y capturar una traza distribuida.


## Solución de problemas {#troubleshooting}

Si no está recibiendo trazas como se espera, configure el modo de depuración para el rastreador de Java. Lea [Habilitar modo de depuración][13] para obtener más información.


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
[10]: /es/getting_started/tagging/unified_service_tagging/#non-containerized-environment
[11]: https://app.datadoghq.com/apm/traces
[12]: /es/tracing/trace_collection/custom_instrumentation/java/
[13]: /es/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode
[14]: /es/tracing/trace_collection/library_config/java/
[15]: /es/tracing/trace_pipeline/ingestion_mechanisms/?tab=java