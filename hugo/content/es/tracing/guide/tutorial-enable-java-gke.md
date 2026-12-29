---
description: Tutorial paso a paso para habilitar el rastreo distribuido para una aplicación
  Java implementada en Google Kubernetes Engine con Datadog APM.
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
  text: Repositorio de código abierto de la biblioteca de rastreo
title: 'Tutorial: Habilitación del rastreo para una aplicación Java en Google Kubernetes
  Engine'
---
## Descripción general {#overview}

Este tutorial lo guía a través de los pasos para habilitar el rastreo en una aplicación Java de muestra instalada en un clúster en Google Kubernetes Engine (GKE). En este escenario, el Datadog Agent también está instalado en el clúster.

Para otros escenarios, como los de un servidor, un contenedor, otra infraestructura en la nube y aplicaciones escritas en otros lenguajes, consulte los demás [tutoriales para habilitar el rastreo][1].

Consulte [Rastreo de aplicaciones Java][2] para obtener documentación general y completa sobre la configuración del rastreo para Java.

### Requisitos previos {#prerequisites}

- Una cuenta de Datadog y una [clave de API de organización][3]
- Git
- Kubectl
- GCloud: establezca la variable de entorno `USE_GKE_GCLOUD_AUTH_PLUGIN` y configure propiedades adicionales para su proyecto de GCloud ejecutando estos comandos:
  {{< code-block lang="sh" >}}
export USE_GKE_GCLOUD_AUTH_PLUGIN=True
gcloud config set project <PROJECT_NAME>
gcloud config set compute/zone <COMPUTE_ZONE>
gcloud config set compute/region <COMPUTE_REGION>{{< /code-block >}}
- Helm: instálelo ejecutando estos comandos:
  {{< code-block lang="sh" >}}
curl -fsSL -o get_helm.sh https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3
chmod 700 get_helm.sh
./get_helm.sh{{< /code-block >}}
  Configure Helm ejecutando estos comandos:
  {{< code-block lang="sh" >}}
helm repo add datadog-crds https://helm.datadoghq.com
helm repo add kube-state-metrics https://prometheus-community.github.io/helm-charts
helm repo add datadog https://helm.datadoghq.com
helm repo update{{< /code-block >}}

## Instale la aplicación Java de muestra de Kubernetes {#install-the-sample-kubernetes-java-application}

El código de muestra para este tutorial se encuentra en GitHub, en [github.com/DataDog/apm-tutorial-java-host][9]. Para comenzar, clone el repositorio:

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-java-host.git
{{< /code-block >}}

El repositorio contiene una aplicación Java de servicios múltiples preconfigurada para ejecutarse dentro de un clúster de Kubernetes. La aplicación de muestra es una aplicación de notas básica con una API REST para agregar y cambiar datos. Los archivos YAML `docker-compose` para crear los contenedores para los pods de Kubernetes se encuentran en el directorio `docker`. Este tutorial utiliza el archivo `service-docker-compose-k8s.yaml`, que crea los contenedores de la aplicación.

En cada uno de los directorios `notes` y `calendar`, hay dos conjuntos de Dockerfiles para compilar las aplicaciones, ya sea con Maven o con Gradle. Este tutorial utiliza la compilación de Maven, pero si está más familiarizado con Gradle, puede usarlo en su lugar con los cambios correspondientes en los comandos de compilación.

Los archivos de configuración de Kubernetes para la aplicación `notes`, la aplicación `calendar` y el Datadog Agent se encuentran en el directorio `kubernetes`.

El proceso para obtener la aplicación de muestra implica compilar las imágenes desde la carpeta `docker`, cargarlas en un registro y crear recursos de Kubernetes desde la carpeta `kubernetes`.

### Iniciar el clúster {#starting-the-cluster}

1. Si aún no tiene un clúster de GKE que desee reutilizar, cree uno ejecutando el siguiente comando, reemplazando `<VARIABLES>` con los valores que desea utilizar:

   {{< code-block lang="sh" >}}
gcloud container clusters create <CLUSTER_NAME> --num-nodes=1 --network=<NETWORK> --subnetwork=<SUBNETWORK>{{< /code-block >}}

   **Nota**: Para obtener una lista de las redes y subredes disponibles, utilice el siguiente comando:
   {{< code-block lang="sh" >}}
gcloud compute networks subnets list{{< /code-block >}}

2. Conéctese al clúster ejecutando:

   {{< code-block lang="sh" >}}
gcloud container clusters get-credentials <CLUSTER_NAME>
gcloud config set container/cluster <CLUSTER_NAME>{{< /code-block >}}

3. Para facilitar la comunicación con las aplicaciones que se implementarán, [edite las reglas de firewall de la red][17] para asegurarse de que el clúster de GKE permita el tráfico TCP en los puertos `30080` y `30090`.

### Compile y cargue la imagen de la aplicación {#build-and-upload-the-application-image}

Si no está familiarizado con Google Container Registry (GCR), podría ser útil leer [Inicio rápido para Container Registry][16].

En el directorio `/docker` del proyecto de muestra, ejecute los siguientes comandos:

1. Autentíquese con GCR ejecutando:
   {{< code-block lang="sh" >}}
gcloud auth configure-docker{{< /code-block >}}

2. Compile una imagen de Docker para la aplicación de muestra, ajustando la configuración de la plataforma para que coincida con la suya:
   {{< code-block lang="sh" >}}
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build notes{{< /code-block >}}

3. Etiquete el contenedor con el destino de GCR:
   {{< code-block lang="sh" >}}
docker tag docker-notes:latest gcr.io/<PROJECT_ID>/notes-tutorial:notes{{< /code-block >}}

4. Cargue el contenedor en el registro de GCR:
   {{< code-block lang="sh" >}}
docker push gcr.io/<PROJECT_ID>/notes-tutorial:notes{{< /code-block >}}

Su aplicación está contenerizada y disponible para que los clústeres de GKE la extraigan.

### Configure la aplicación localmente y despliéguela {#configure-the-application-locally-and-deploy}

1. Abra `kubernetes/notes-app.yaml` y actualice la entrada `image` con la URL de la imagen de GCR, donde envió el contenedor en el paso 4 anterior:
   {{< code-block lang="yaml" >}}
    spec:
      containers:
        - name: notes-app
          image: gcr.io/<PROJECT_ID>/notes-tutorial:notes
          imagePullPolicy: Always
{{< /code-block >}}

2. Desde el directorio `/kubernetes`, ejecute el siguiente comando para desplegar la aplicación `notes`:
   {{< code-block lang="sh" >}}
kubectl create -f notes-app.yaml{{< /code-block >}}

3. Para probar la aplicación, necesita conocer su dirección IP externa para llamar a su API REST. Primero, busque el pod `notes-app-deploy` en la lista que genera el siguiente comando y anote su nodo:

   {{< code-block lang="sh" >}}
kubectl get pods -o wide{{< /code-block >}}

   {{< img src="tracing/guide/tutorials/tutorial-java-gke-pods.png" alt="Salida del comando kubectl que muestra el pod notes-app-deploy y el nombre de nodo asociado" style="width:100%;" >}}

   Luego busque ese nombre de nodo en la salida del siguiente comando y anote el valor de la IP externa:

      {{< code-block lang="sh" >}}
kubectl get nodes -o wide{{< /code-block >}}

   {{< img src="tracing/guide/tutorials/tutorial-java-gke-external-ip.png" alt="Salida del comando kubectl que muestra el valor de la IP externa para el nodo" style="width:100%;" >}}

   En los ejemplos mostrados, el pod `notes-app` se ejecuta en el nodo `gke-java-tracing-gke-default-pool-ccbd5526-dd3d`, que tiene una dirección IP externa de `35.196.6.199`.

3. Abra otra terminal y envíe solicitudes de API para probar la aplicación. La aplicación de notas es una API REST que almacena datos en una base de datos H2 en memoria que se ejecuta en el mismo contenedor. Envíele algunos comandos:

`curl '<EXTERNAL_IP>:30080/notes'`
: `[]`

`curl -X POST '<EXTERNAL_IP>:30080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl '<EXTERNAL_IP>:30080/notes?id=1'`
: `{"id":1,"description":"hello"}`

`curl '<EXTERNAL_IP>:30080/notes'`
: `[{"id":1,"description":"hello"}]`

4. Después de haber visto la aplicación en ejecución, deténgala para que pueda habilitar el rastreo en ella:
   {{< code-block lang="sh" >}}
kubectl delete -f notes-app.yaml{{< /code-block >}}

## Habilitar el rastreo {#enable-tracing}

Ahora que tiene una aplicación Java funcional, configúrela para habilitar el rastreo.

1. Agregue el paquete de rastreo de Java a su proyecto. Debido a que el Agent se ejecuta en un clúster de GKE, asegúrese de que los Dockerfiles estén configurados correctamente; no es necesario instalar nada. Abra el archivo `notes/dockerfile.notes.maven` y quite el comentario de la línea que descarga `dd-java-agent`:

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. Dentro del mismo archivo `notes/dockerfile.notes.maven`, comente la línea `ENTRYPOINT` para ejecutar sin rastreo. Luego, quite el comentario de la línea `ENTRYPOINT`, la cual ejecuta la aplicación con el rastreo habilitado:

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/notes-0.0.1-SNAPSHOT.jar"]
   ```

   Esto instrumenta automáticamente la aplicación con los servicios de Datadog.

   <div class="alert alert-danger">Las banderas en estos comandos de ejemplo, particularmente la tasa de muestreo, no son necesariamente apropiadas para entornos fuera de este tutorial. Para obtener información sobre qué usar en su entorno real, lea <a href="#tracing-configuration">Configuración de rastreo</a>.</div>

3. [Universal Service Tags][10] identifican los servicios rastreados a través de diferentes versiones y entornos de implementación para que puedan correlacionarse dentro de Datadog, y para que usted pueda usarlos para buscar y filtrar. Las tres variables de entorno utilizadas para Unified Service Tagging son `DD_SERVICE`, `DD_ENV` y `DD_VERSION`. Para las aplicaciones implementadas con Kubernetes, se pueden agregar estas variables de entorno al archivo YAML de implementación, específicamente al objeto de implementación, la especificación del pod y la plantilla del contenedor del pod.

   En este tutorial, el archivo `kubernetes/notes-app.yaml` ya define estas variables de entorno para la aplicación de notas en el objeto de implementación, la especificación del pod y la plantilla del contenedor del pod, por ejemplo:

   ```yaml
   ...
   spec:
     replicas: 1
     selector:
       matchLabels:
         name: notes-app-pod
         app: java-tutorial-app
     template:
       metadata:
         name: notes-app-pod
         labels:
           name: notes-app-pod
           app: java-tutorial-app
           tags.datadoghq.com/env: "dev"
           tags.datadoghq.com/service: "notes"
           tags.datadoghq.com/version: "0.0.1"
      ...
   ```

### Reconstruya y cargue la imagen de la aplicación {#rebuild-and-upload-the-application-image}

Recompile la imagen con el rastreo habilitado usando los [mismos pasos que antes](#build-and-upload-the-application-image) en el directorio `docker`:
{{< code-block lang="sh" >}}
gcloud auth configure-docker
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build notes
docker tag docker-notes:latest gcr.io/<PROJECT_ID>/notes-tutorial:notes
docker push gcr.io/<PROJECT_ID>/notes-tutorial:notes{{< /code-block >}}

Su aplicación con el rastreo habilitado está contenerizada y disponible para que los clústeres de GKE la extraigan.

## Instale y ejecute el Agent usando Helm {#install-and-run-the-agent-using-helm}

A continuación, implemente el Agent en GKE para recopilar los datos de rastreo de su aplicación instrumentada:

1. Abra `kubernetes/datadog-values.yaml` para ver la configuración mínima requerida para el Agent y APM en GKE. El comando que ejecutará a continuación utiliza este archivo de configuración.

2. Desde el directorio `/kubernetes`, ejecute el siguiente comando, insertando su clave de API y el nombre del clúster:
   {{< code-block lang="sh" >}}
helm upgrade -f datadog-values.yaml --install --debug latest --set datadog.apiKey=<DD_API_KEY> --set datadog.clusterName=<CLUSTER_NAME> --set datadog.site=datadoghq.com datadog/datadog{{< /code-block >}}

   Para implementaciones más seguras que no expongan la clave de API, lea [esta guía sobre el uso de secretos][18]. Además, si utiliza un [sitio de Datadog][6] distinto a `us1`, reemplace `datadoghq.com` con su sitio.
## Inicie la aplicación para ver el rastreo automático {#launch-the-app-to-see-automatic-tracing}

Usando [los mismos pasos que antes](#configure-the-application-locally-and-deploy), implemente la aplicación `notes` con `kubectl create -f notes-app.yaml` y encuentre la dirección IP externa del nodo en el que se ejecuta.

Ejecute algunos comandos curl para probar la aplicación:

`curl '<EXTERNAL_IP>:30080/notes'`
: `[]`

`curl -X POST '<EXTERNAL_IP>:30080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl '<EXTERNAL_IP>:30080/notes?id=1'`
: `{"id":1,"description":"hello"}`

`curl '<EXTERNAL_IP>:30080/notes'`
: `[{"id":1,"description":"hello"}]`


Espere unos momentos y vaya a [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11] en Datadog, donde podrá ver una lista de trazas correspondientes a sus llamadas a la API:

{{< img src="tracing/guide/tutorials/tutorial-java-container-traces2.png" alt="Trazas de la aplicación de muestra en APM Trace Explorer" style="width:100%;" >}}

`h2` es la base de datos en memoria integrada para este tutorial, y `notes` es la aplicación de Spring Boot. La lista de trazas muestra todos los tramos, cuándo comenzaron, qué recurso se rastreó con cada tramo y cuánto duró cada uno.

Si no ve trazas después de varios minutos, borre cualquier filtro en el campo Traces Search (a veces filtra por una variable de entorno como `ENV` que no está utilizando).

### Examine una traza {#examine-a-trace}

En la página Traces, haga clic en una traza `POST /notes` para ver un gráfico de llamas que muestra cuánto duró cada tramo y qué otros tramos ocurrieron antes de que se completara. La barra en la parte superior del gráfico es el tramo que seleccionó en la pantalla anterior (en este caso, el punto de entrada inicial a la aplicación de notas).

El ancho de una barra indica cuánto tardó en completarse. Una barra a un nivel más profundo representa un tramo que se completa durante la duración de una barra a un nivel menos profundo.

El gráfico de llamas de una traza `POST` se ve más o menos así:

{{< img src="tracing/guide/tutorials/tutorial-java-container-post-flame.png" alt="Un gráfico de llamas de una traza POST." style="width:100%;" >}}

Una traza `GET /notes` se ve más o menos así:

{{< img src="tracing/guide/tutorials/tutorial-java-container-get-flame.png" alt="Un gráfico de llamas de una traza GET." style="width:100%;" >}}

### Configuración de seguimiento {#tracing-configuration}

El SDK de Java utiliza el Agent integrado de Java y sus funciones de monitoreo. La opción `-javaagent:../dd-java-agent.jar` en el Dockerfile le indica a la JVM dónde encontrar el SDK de Java para que pueda ejecutarse como un Java Agent. Obtenga más información sobre los Java Agents en [https://www.baeldung.com/java-instrumentation][7].

La opción `dd.trace.sample.rate` establece la tasa de muestreo para esta aplicación. El comando ENTRYPOINT en el Dockerfile establece su valor en `1`, lo que significa que el 100% de todas las solicitudes al servicio `notes` se envían al backend de Datadog para su análisis y visualización. Para una aplicación de prueba de bajo volumen, esto está bien. No haga esto en producción ni en entornos de alto volumen, porque genera un volumen de datos muy grande. En su lugar, muestree algunas de sus solicitudes. Elija un valor entre 0 y 1. Por ejemplo, `-Ddd.trace.sample.rate=0.1` envía trazas del 10% de sus solicitudes a Datadog. Lea más sobre [los ajustes de configuración del seguimiento][14] y [los mecanismos de muestreo][15].

Observe que la opción de tasa de muestreo en el comando aparece _antes_ de la opción `-jar`. Eso es porque este es un parámetro para la máquina virtual de Java, no para su aplicación. Asegúrese de que, al agregar el Java Agent a su aplicación, especifique la opción en la ubicación correcta.

## Agregue instrumentación manual a la aplicación Java {#add-manual-instrumentation-to-the-java-application}

La instrumentación automática es conveniente, pero a veces desea tramos más detallados. La API de Java DD Trace de Datadog le permite especificar tramos dentro de su código mediante anotaciones o código.

Los siguientes pasos lo guían a través de la modificación de los scripts de compilación para descargar el SDK de Java y agregar algunas anotaciones al código para realizar el seguimiento en algunos métodos de muestra.

1. Elimine las implementaciones de la aplicación actual:
   {{< code-block lang="sh" >}}
kubectl delete -f notes-app.yaml{{< /code-block >}}

2. Abra `/notes/src/main/java/com/datadog/example/notes/NotesHelper.java`. Este ejemplo ya contiene código comentado que demuestra las diferentes formas de configurar el seguimiento personalizado en el código.

3. Quite los comentarios de las líneas que importan bibliotecas para admitir el seguimiento manual:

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

4. Quite los comentarios de las líneas que realizan el seguimiento manual de los dos procesos públicos. Estas demuestran el uso de anotaciones `@Trace` para especificar aspectos como `operationName` y `resourceName` en una traza:
   ```java
   @Trace(operationName = "traceMethod1", resourceName = "NotesHelper.doLongRunningProcess")
   // ...
   @Trace(operationName = "traceMethod2", resourceName = "NotesHelper.anotherProcess")
   ```

5. También puede crear un tramo separado para un bloque de código específico en la aplicación. Dentro del tramo, agregue etiquetas para los nombres del servicio y del recurso, así como etiquetas para el manejo de errores. Estas etiquetas dan como resultado un gráfico de llamas que muestra el tramo y las métricas en las visualizaciones de Datadog. Quite los comentarios de las líneas que rastrean manualmente el método privado:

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

6. Actualice su compilación de Maven abriendo `notes/pom.xml` y quitando los comentarios de las líneas que configuran las dependencias para el rastreo manual. La biblioteca `dd-trace-api` se utiliza para las anotaciones `@Trace`, y `opentracing-util` y `opentracing-api` se utilizan para la creación manual de tramos.

7. Recompile la aplicación y súbala a GCR siguiendo los [mismos pasos que antes](#build-and-upload-the-application-image), ejecutando estos comandos en el directorio `docker`:

   {{< code-block lang="sh" >}}
gcloud auth configure-docker
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build notes
docker tag docker-notes:latest  gcr.io/<PROJECT_NAME>/notes-tutorial:notes
docker push gcr.io/<PROJECT_NAME>/notes-tutorial:notes
{{< /code-block >}}

8. Usando [los mismos pasos que antes](#configure-the-application-locally-and-deploy), implemente la aplicación `notes` con `kubectl create -f notes-app.yaml` y busque la dirección IP externa del nodo en el que se ejecuta.

9. Vuelva a enviar algunas solicitudes HTTP, específicamente algunas solicitudes `GET`.
10. En Trace Explorer, haga clic en una de las nuevas solicitudes `GET` y vea un gráfico de llamas como este:

    {{< img src="tracing/guide/tutorials/tutorial-java-container-custom-flame.png" alt="Un gráfico de llamas de una traza GET con instrumentación personalizada." style="width:100%;" >}}

    Note the higher level of detail in the stack trace now that the `getAll` function has custom tracing.

    The `privateMethod` around which you created a manual span now shows up as a separate block from the other calls and is highlighted by a different color. The other methods where you used the `@Trace` annotation show under the same service and color as the `GET` request, which is the `notes` application. Custom instrumentation is valuable when there are key parts of the code that need to be highlighted and monitored.

Para obtener más información, lea [Instrumentación personalizada][12].

## Agregue una segunda aplicación para ver trazas distribuidas {#add-a-second-application-to-see-distributed-traces}

Rastrear una sola aplicación es un gran comienzo, pero el verdadero valor del rastreo es ver el flujo de las solicitudes a través de sus servicios. Esto se llama _rastreo distribuido_.

El proyecto de muestra incluye una segunda aplicación llamada `calendar` que devuelve una fecha aleatoria cada vez que se invoca. El punto de conexión `POST` en la aplicación Notes tiene un segundo parámetro de consulta llamado `add_date`. Cuando se establece en `y`, Notes llama a la aplicación de calendario para obtener una fecha que agregar a la nota.

1. Configure la aplicación `calendar` para el rastreo agregando `dd-java-agent` al comando de inicio en el Dockerfile, tal como lo hizo anteriormente para la aplicación de notas. Abra `calendar/dockerfile.calendar.maven` y vea que ya está descargando `dd-java-agent`:

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. Dentro del mismo archivo `calendar/dockerfile.calendar.maven`, comente la línea `ENTRYPOINT` para ejecutar sin rastreo. Luego, quite el comentario de la línea `ENTRYPOINT`, la cual ejecuta la aplicación con el rastreo habilitado:

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/calendar-0.0.1-SNAPSHOT.jar"]
   ```

   <div class="alert alert-danger">Nuevamente, las opciones, en particular la tasa de muestreo, no son necesariamente apropiadas para entornos fuera de este tutorial. Para obtener información sobre qué usar en su entorno real, lea <a href="#tracing-configuration">Configuración de rastreo</a>.</div>

3. Compile ambas aplicaciones y publíquelas en GCR. Desde el directorio `docker`, ejecute:
   {{< code-block lang="sh" >}}
gcloud auth configure-docker
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build calendar
docker tag docker-calendar:latest  gcr.io/<PROJECT_NAME>/calendar-tutorial:calendar
docker push gcr.io/<PROJECT_NAME>/calendar-tutorial:calendar{{< /code-block >}}

4. Abra `kubernetes/calendar-app.yaml` y actualice la entrada `image` con la URL de la imagen de GCR, donde envió la aplicación `calendar` en el paso anterior:
   {{< code-block lang="yaml" >}}
    spec:
      containers:
        - name: calendar-app
          image: gcr.io/<PROJECT_ID>/calendar-tutorial:calendar
          imagePullPolicy: Always
{{< /code-block >}}

5. Desde el directorio `kubernetes`, implemente las aplicaciones `notes` y `calendar`, ahora con instrumentación personalizada, en el clúster:
   {{< code-block lang="sh" >}}
kubectl create -f notes-app.yaml
kubectl create -f calendar-app.yaml{{< /code-block >}}

6. Usando el método que utilizó anteriormente, encuentre la IP externa de la aplicación `notes`.

7. Envíe una solicitud POST con el parámetro `add_date`:

`curl -X POST '<EXTERNAL_IP>:30080/notes?desc=hello_again&add_date=y'`
: `{"id":1,"description":"hello_again with date 2022-11-06"}`

8. En Trace Explorer, haga clic en esta trace más reciente para ver una trace distribuida entre los dos servicios:

   {{< img src="tracing/guide/tutorials/tutorial-java-container-distributed.png" alt="Un flame chart de una trace distribuida." style="width:100%;" >}}

   Tenga en cuenta que no cambió nada en la aplicación `notes`. Datadog instrumenta automáticamente tanto la biblioteca `okHttp` utilizada para realizar la llamada HTTP de `notes` a `calendar` como la biblioteca Jetty utilizada para escuchar solicitudes HTTP en `notes` y `calendar`. Esto permite que la información de la trace pase de una aplicación a otra y que se capture una trace distribuida.

9. Cuando termine de explorar, libere todos los recursos y elimine los deployments:
   {{< code-block lang="sh" >}}
kubectl delete -f notes-app.yaml
kubectl delete -f calendar-app.yaml{{< /code-block >}}

   Consulte [la documentación de GKE][19] para obtener información sobre cómo eliminar el clúster.

## Solución de problemas {#troubleshooting}

Si no recibe traces como esperaba, configure el modo de depuración para el tracer de Java. Lea [Habilitar modo de depuración][13] para obtener más información.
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
[16]: https://cloud.google.com/container-registry/docs/quickstart
[17]: https://cloud.google.com/kubernetes-engine/docs/how-to/private-clusters#add_firewall_rules
[18]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md#create-and-provide-a-secret-that-contains-your-datadog-api-and-app-keys
[19]: https://cloud.google.com/kubernetes-engine/docs/how-to/deleting-a-cluster