---
description: Tutorial paso a paso para habilitar el rastreo distribuido para una aplicación
  Java desplegada en Amazon EKS con Datadog APM.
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
title: 'Tutorial: habilitación del rastreo para una aplicación Java en AWS Elastic
  Kubernetes Service'
---
## Descripción general {#overview}

Este tutorial lo guía a través de los pasos para habilitar el rastreo en una aplicación Java de muestra instalada en un clúster en AWS Elastic Kubernetes Service (EKS). En este escenario, el Datadog Agent también está instalado en el clúster.

Para otros escenarios, incluyendo en un servidor, en un contenedor, en otra infraestructura en la nube y en aplicaciones escritas en otros lenguajes, consulte los otros [tutoriales de habilitación de rastreo][1].

Consulte [Rastreo de aplicaciones Java][2] para obtener documentación completa y general sobre la configuración del rastreo para Java.

### Requisitos previos {#prerequisites}

- Una cuenta de Datadog y una [clave de API de organización][3]
- Git
- Kubectl
- eksctl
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

## Instale la aplicación Java de muestra en Kubernetes {#install-the-sample-kubernetes-java-application}

El código de muestra para este tutorial se encuentra en GitHub, en [github.com/DataDog/apm-tutorial-java-host][9]. Para comenzar, clone el repositorio:

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-java-host.git
{{< /code-block >}}

El repositorio contiene una aplicación Java de servicios múltiples preconfigurada para ejecutarse dentro de un clúster de Kubernetes. La aplicación de muestra es una aplicación de notas básica con una API REST para agregar y cambiar datos. Los archivos YAML `docker-compose` para crear los contenedores para los pods de Kubernetes se encuentran en el directorio `docker`. Este tutorial utiliza el archivo `service-docker-compose-k8s.yaml`, que crea contenedores para la aplicación.

En cada uno de los directorios `notes` y `calendar`, hay dos conjuntos de Dockerfiles para compilar las aplicaciones, ya sea con Maven o con Gradle. Este tutorial utiliza la compilación de Maven, pero si está más familiarizado con Gradle, puede usarlo en su lugar con los cambios correspondientes en los comandos de compilación.

Los archivos de configuración de Kubernetes para la aplicación `notes`, la aplicación `calendar` y el Datadog Agent se encuentran en el directorio `kubernetes`.

El proceso para obtener la aplicación de muestra implica compilar las imágenes desde la carpeta `docker`, cargarlas en un registro y crear recursos de Kubernetes desde la carpeta `kubernetes`.

### Inicio del clúster {#starting-the-cluster}

Si aún no tiene un clúster de EKS que desee reutilizar, cree uno ejecutando el siguiente comando, reemplazando `<CLUSTER_NAME>` con el nombre que desea usar:

{{< code-block lang="sh" >}}
eksctl create cluster --name <CLUSTER_NAME>{{< /code-block >}}

Esto crea un clúster de EKS con un grupo de nodos administrado donde puede implementar pods. Lea [la documentación de eksctl sobre la creación de clústeres][16] para obtener más información sobre la resolución de problemas y la configuración. Si está utilizando un clúster creado de otra manera (por ejemplo, mediante la consola web de AWS), asegúrese de que el clúster esté conectado a su archivo `kubeconfig` local como se describe en la documentación de eksctl.

La creación de los clústeres puede tardar de 15 a 20 minutos en completarse. Continúe con otros pasos mientras espera a que finalice la creación del clúster.

### Compilación y carga de la imagen de la aplicación {#build-and-upload-the-application-image}

Si no está familiarizado con Amazon ECR, un registro para imágenes de EKS, podría ser útil leer [Uso de Amazon ECR con la CLI de AWS][17].

En el directorio `/docker` del proyecto de muestra, ejecute los siguientes comandos:

1. Autentíquese con ECR proporcionando su nombre de usuario y contraseña en este comando:
   {{< code-block lang="sh" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>{{< /code-block >}}

2. Cree una imagen de Docker para la aplicación de muestra y ajuste la configuración de la plataforma para que coincida con la suya:
   {{< code-block lang="sh" >}}
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build notes{{< /code-block >}}

3. Etiquete el contenedor con el destino de ECR:
   {{< code-block lang="sh" >}}
docker tag docker-notes:latest <ECR_REGISTRY_URL>:notes{{< /code-block >}}

4. Suba el contenedor al registro de ECR:
   {{< code-block lang="sh" >}}
docker push <ECR_REGISTRY_URL>:notes{{< /code-block >}}

Su aplicación está contenerizada y disponible para que los clústeres de EKS la extraigan.

### Actualice las políticas de seguridad de entrada del clúster de AWS {#update-aws-cluster-inbound-security-policies}

Para comunicarse con las aplicaciones de muestra, asegúrese de que las reglas de seguridad del clúster estén configuradas con los puertos `30080` y `30090` abiertos.

1. Abra la consola de AWS y navegue hasta su clúster desplegado dentro del servicio EKS.

2. En la consola del clúster, seleccione la pestaña de redes y haga clic en su grupo de seguridad del clúster.

3. En la configuración de su grupo de seguridad, edite las reglas de entrada. Agregue una regla que permita tráfico TCP personalizado, un rango de puertos de `30060` a `30100` y una fuente de `0.0.0.0/0`.

4. Guarde la regla.

### Configuración local e implementación de la aplicación {#configure-the-application-locally-and-deploy}

1. Abra `kubernetes/notes-app.yaml` y actualice la entrada `image` con la URL de la imagen de ECR, donde envió el contenedor anteriormente:
   {{< code-block lang="yaml" >}}
    spec:
      containers:
        - name: notes-app
          image: <ECR_REGISTRY_URL>:notes
          imagePullPolicy: Always
{{< /code-block >}}

2. Desde el directorio `/kubernetes`, ejecute el siguiente comando para desplegar la aplicación `notes`:
   {{< code-block lang="sh" >}}
kubectl create -f notes-app.yaml{{< /code-block >}}

3. Para probar la aplicación, necesita encontrar su dirección IP externa para llamar a su API REST. Primero, encuentre el pod `notes-app-deploy` en la lista que arroja el siguiente comando y anote su nodo:

   {{< code-block lang="sh" >}}
kubectl get pods -o wide{{< /code-block >}}

   {{< img src="tracing/guide/tutorials/tutorial-java-eks-pods.png" alt="Resultado del comando kubectl que muestra el pod notes-app-deploy y el nombre de su nodo asociado" style="width:100%;" >}}

   Luego encuentre ese nombre de nodo en el resultado del siguiente comando y anote el valor de la IP externa:

      {{< code-block lang="sh" >}}
kubectl get nodes -o wide{{< /code-block >}}

   {{< img src="tracing/guide/tutorials/tutorial-java-eks-external-ip.png" alt="Resultado del comando kubectl que muestra el valor de la IP externa para el nodo" style="width:100%;" >}}

   En los ejemplos mostrados, `notes-app` se está ejecutando en el nodo `ip-192-189-63-129.ec2.internal`, el cual tiene una IP externa de `34.230.7.210`.

3. Abra otra terminal y envíe solicitudes de API para probar la aplicación. La aplicación de notas es una API REST que almacena datos en una base de datos H2 en memoria que se ejecuta en el mismo contenedor. Envíele algunos comandos:

`curl '<EXTERNAL_IP>:30080/notes'`
: `[]`

`curl -X POST '<EXTERNAL_IP>:30080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl '<EXTERNAL_IP>:30080/notes?id=1'`
: `{"id":1,"description":"hello"}`

`curl '<EXTERNAL_IP>:30080/notes'`
: `[{"id":1,"description":"hello"}]`

4. Después de ver la aplicación en ejecución, deténgala para que pueda habilitar el rastreo en ella:
   {{< code-block lang="sh" >}}
kubectl delete -f notes-app.yaml{{< /code-block >}}

## Habilitar rastreo {#enable-tracing}

Ahora que tiene una aplicación Java funcional, configúrela para habilitar el rastreo.

1. Agregue el paquete de rastreo de Java a su proyecto. Debido a que el Agent se ejecuta en un clúster de EKS, asegúrese de que los Dockerfiles estén configurados correctamente; no es necesario instalar nada. Abra el archivo `notes/dockerfile.notes.maven` y quite el comentario de la línea que descarga `dd-java-agent`:

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. Dentro del mismo archivo `notes/dockerfile.notes.maven`, comente la línea `ENTRYPOINT` para ejecutar sin rastreo. Luego quite el comentario de la línea `ENTRYPOINT`, la cual ejecuta la aplicación con el rastreo habilitado:

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/notes-0.0.1-SNAPSHOT.jar"]
   ```

   Esto instrumenta automáticamente la aplicación con los servicios de Datadog.

   <div class="alert alert-danger">Las banderas en estos comandos de ejemplo, particularmente la tasa de muestreo, no son necesariamente apropiadas para entornos fuera de este tutorial. Para obtener información sobre qué usar en su entorno real, lea <a href="#tracing-configuration">Configuración de rastreo</a>.</div>

3. [Universal Service Tags][10] identifican los servicios rastreados en diferentes versiones y entornos de implementación para que puedan correlacionarse dentro de Datadog y usted pueda usarlos para buscar y filtrar. Las tres variables de entorno utilizadas para Unified Service Tagging son `DD_SERVICE`, `DD_ENV` y `DD_VERSION`. Para aplicaciones implementadas con Kubernetes, estas variables de entorno se pueden agregar dentro del archivo YAML de implementación, específicamente para el objeto de implementación, la especificación del pod y la plantilla del contenedor del pod.

   Para este tutorial, el archivo `kubernetes/notes-app.yaml` ya tiene estas variables de entorno definidas para la aplicación de notas para el objeto de implementación, la especificación del pod y la plantilla del contenedor del pod, por ejemplo:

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

### Vuelva a construir y cargue la imagen de la aplicación {#rebuild-and-upload-the-application-image}

Vuelva a construir la imagen con el rastreo habilitado siguiendo los [mismos pasos que antes](#build-and-upload-the-application-image):
{{< code-block lang="sh" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build notes
docker tag docker-notes:latest <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:notes{{< /code-block >}}

Su aplicación con el rastreo habilitado está contenerizada y disponible para que los clústeres de EKS la extraigan.

## Instale y ejecute el Agent usando Helm {#install-and-run-the-agent-using-helm}

A continuación, implemente el Agent en EKS para recopilar los datos de rastreo de su aplicación instrumentada.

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


Espere unos momentos y vaya a [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11] en Datadog, donde puede ver una lista de trazas correspondientes a sus llamadas a la API:

{{< img src="tracing/guide/tutorials/tutorial-java-container-traces2.png" alt="Trazas de la aplicación de ejemplo en APM Trace Explorer" style="width:100%;" >}}

`h2` es la base de datos en memoria integrada para este tutorial, y `notes` es la aplicación de Spring Boot. La lista de trazas muestra todos los tramos, cuándo comenzaron, qué recurso se rastreó con cada tramo y cuánto tiempo tomó.

Si no ve trazas después de varios minutos, borre cualquier filtro en el campo Traces Search (a veces filtra por una variable de entorno como `ENV` que no está utilizando).

### Examine una traza {#examine-a-trace}

En la página de trazas, haga clic en una traza `POST /notes` para ver un gráfico de llama que muestra cuánto tiempo tomó cada tramo y qué otros tramos ocurrieron antes de que se completara un tramo. La barra en la parte superior del gráfico es el tramo que seleccionó en la pantalla anterior (en este caso, el punto de entrada inicial a la aplicación de notas).

El ancho de una barra indica cuánto tiempo tardó en completarse. Una barra a menor profundidad representa un tramo que se completa durante la vida útil de una barra a mayor profundidad.

El gráfico de llama de una traza `POST` se ve más o menos así:

{{< img src="tracing/guide/tutorials/tutorial-java-container-post-flame.png" alt="Un gráfico de llama de una traza POST." style="width:100%;" >}}

Una traza `GET /notes` se ve más o menos así:

{{< img src="tracing/guide/tutorials/tutorial-java-container-get-flame.png" alt="Un gráfico de llama de una traza GET." style="width:100%;" >}}

### Configuración de rastreo {#tracing-configuration}

El SDK de Java utiliza el soporte de agente y monitoreo integrado de Java. La bandera `-javaagent:../dd-java-agent.jar` en el Dockerfile le indica a la JVM dónde encontrar el SDK de Java para que pueda ejecutarse como un Agent de Java. Obtenga más información sobre los Agents de Java en [https://www.baeldung.com/java-instrumentation][7].

La bandera `dd.trace.sample.rate` establece la tasa de muestreo para esta aplicación. El comando ENTRYPOINT en el Dockerfile establece su valor en `1`, lo que significa que el 100% de todas las solicitudes al servicio `notes` se envían al backend de Datadog para su análisis y visualización. Para una aplicación de prueba de bajo volumen, esto está bien. No haga esto en producción ni en ningún entorno de alto volumen, porque esto resulta en un volumen de datos muy grande. En su lugar, muestree algunas de sus solicitudes. Elija un valor entre 0 y 1. Por ejemplo, `-Ddd.trace.sample.rate=0.1` envía rastreos del 10% de sus solicitudes a Datadog. Lea más sobre [configuración de rastreo][14] y [mecanismos de muestreo][15].

Observe que la bandera de tasa de muestreo en el comando aparece _antes_ de la bandera `-jar`. Eso es porque este es un parámetro para la máquina virtual de Java, no para su aplicación. Asegúrese de que, al agregar el Agent de Java a su aplicación, especifique la bandera en la ubicación correcta.

## Agregue instrumentación manual a la aplicación Java {#add-manual-instrumentation-to-the-java-application}

La instrumentación automática es conveniente, pero a veces usted desea tramos más detallados. La Java DD Trace API de Datadog le permite especificar tramos dentro de su código mediante anotaciones o código.

Los siguientes pasos lo guían a través de la modificación de los scripts de compilación para descargar el SDK de Java y agregar algunas anotaciones al código para rastrear algunos métodos de muestra.

1. Elimine los despliegues actuales de la aplicación:
   {{< code-block lang="sh" >}}
kubectl delete -f notes-app.yaml{{< /code-block >}}

2. Abra `/notes/src/main/java/com/datadog/example/notes/NotesHelper.java`. Este ejemplo ya contiene código comentado que demuestra las diferentes formas de configurar el rastreo personalizado en el código.

3. Descomente las líneas que importan bibliotecas para admitir el rastreo manual:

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

4. Descomente las líneas que rastrean manualmente los dos procesos públicos. Estas líneas demuestran el uso de anotaciones `@Trace` para especificar aspectos como `operationName` y `resourceName` en una traza:
   ```java
   @Trace(operationName = "traceMethod1", resourceName = "NotesHelper.doLongRunningProcess")
   // ...
   @Trace(operationName = "traceMethod2", resourceName = "NotesHelper.anotherProcess")
   ```

5. También puede crear un tramo separado para un bloque de código específico en la aplicación. Dentro del tramo, agregue etiquetas de nombre de servicio y recurso y etiquetas de manejo de errores. Estas etiquetas dan como resultado un gráfico de llama que muestra el tramo y las métricas en las visualizaciones de Datadog. Descomente las líneas que rastrean manualmente el método privado:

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

6. Actualice su compilación de Maven abriendo `notes/pom.xml` y descomentando las líneas que configuran las dependencias para el rastreo manual. La biblioteca `dd-trace-api` se utiliza para las anotaciones `@Trace`, y `opentracing-util` y `opentracing-api` se utilizan para la creación manual de tramos.

7. Recompile la aplicación y súbala a ECR siguiendo los [mismos pasos que antes](#build-and-upload-the-application-image), ejecutando estos comandos:

   {{< code-block lang="sh" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build notes
docker tag docker-notes:latest <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:notes
{{< /code-block >}}

8. Usando [los mismos pasos que antes](#configure-the-application-locally-and-deploy), despliegue la aplicación `notes` con `kubectl create -f notes-app.yaml` y encuentre la dirección IP externa del nodo en el que se ejecuta.

9. Vuelva a enviar algunas solicitudes HTTP, específicamente algunas solicitudes `GET`.
10. En Trace Explorer, haga clic en una de las nuevas solicitudes `GET` y vea un gráfico de llama como este:

    {{< img src="tracing/guide/tutorials/tutorial-java-container-custom-flame.png" alt="Un gráfico de llama para una traza GET con instrumentación personalizada." style="width:100%;" >}}

    Note the higher level of detail in the stack trace now that the `getAll` function has custom tracing.

    The `privateMethod` around which you created a manual span now shows up as a separate block from the other calls and is highlighted by a different color. The other methods where you used the `@Trace` annotation show under the same service and color as the `GET` request, which is the `notes` application. Custom instrumentation is valuable when there are key parts of the code that need to be highlighted and monitored.

Para obtener más información, lea [Instrumentación personalizada][12].

## Agregue una segunda aplicación para ver trazas distribuidas {#add-a-second-application-to-see-distributed-traces}

Rastrear una sola aplicación es un buen punto de partida, pero el valor del rastreo está en ver cómo fluyen las solicitudes a través de sus servicios. Esto se llama _rastreo distribuido_.

El proyecto de muestra incluye una segunda aplicación llamada `calendar` que devuelve una fecha aleatoria cada vez que se invoca. El punto de conexión `POST` en la aplicación Notes tiene un segundo parámetro de consulta llamado `add_date`. Cuando se establece en `y`, Notes llama a la aplicación de calendario para obtener una fecha para agregar a la nota.

1. Configure la aplicación `calendar` para el rastreo agregando `dd-java-agent` al comando de inicio en el Dockerfile, como hizo anteriormente para la aplicación de notas. Abra `calendar/dockerfile.calendar.maven` y vea que ya está descargando `dd-java-agent`:

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. Dentro del mismo archivo `calendar/dockerfile.calendar.maven`, comente la línea `ENTRYPOINT` para ejecutar sin rastreo. Luego quite el comentario de la línea `ENTRYPOINT`, la cual ejecuta la aplicación con el rastreo habilitado:

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/calendar-0.0.1-SNAPSHOT.jar"]
   ```

   <div class="alert alert-danger">Nuevamente, las banderas, particularmente la tasa de muestreo, no son necesariamente apropiadas para entornos fuera de este tutorial. Para obtener información sobre qué usar en su entorno real, lea <a href="#tracing-configuration">Configuración de rastreo</a>.</div>

3. Compile ambas aplicaciones y publíquelas en ECR. Desde el directorio `docker`, ejecute:
   {{< code-block lang="sh" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build calendar
docker tag docker-calendar:latest <ECR_REGISTRY_URL>:calendar
docker push <ECR_REGISTRY_URL>:calendar
{{< /code-block >}}

4. Abra `kubernetes/calendar-app.yaml` y actualice la entrada `image` con la URL de la imagen de ECR, donde envió la aplicación `calendar` en el paso anterior:
   {{< code-block lang="yaml" >}}
    spec:
      containers:
        - name: calendar-app
          image: <ECR_REGISTRY_URL>:calendar
          imagePullPolicy: Always
{{< /code-block >}}

5. Implemente ambas aplicaciones, `notes` y `calendar`, ahora con instrumentación personalizada, en el clúster:
   {{< code-block lang="sh" >}}
kubectl create -f notes-app.yaml
kubectl create -f calendar-app.yaml{{< /code-block >}}

6. Usando el método que utilizó anteriormente, encuentre la IP externa de la aplicación `notes`.

7. Envíe una solicitud POST con el parámetro `add_date`:

`curl -X POST '<EXTERNAL_IP>:30080/notes?desc=hello_again&add_date=y'`
: `{"id":1,"description":"hello_again with date 2022-11-06"}`

8. En Trace Explorer, haga clic en esta última traza para ver una traza distribuida entre los dos servicios:

   {{< img src="tracing/guide/tutorials/tutorial-java-container-distributed.png" alt="Un gráfico de llama para una traza distribuida." style="width:100%;" >}}

   Tenga en cuenta que no cambió nada en la aplicación `notes`. Datadog instrumenta automáticamente tanto la biblioteca `okHttp` utilizada para realizar la llamada HTTP desde `notes` a `calendar` como la biblioteca Jetty utilizada para escuchar solicitudes HTTP en `notes` y `calendar`. Esto permite pasar la información de la traza de una aplicación a otra y capturar una traza distribuida.

9. Cuando termine de explorar, limpie todos los recursos y elimine las implementaciones:
   {{< code-block lang="sh" >}}
kubectl delete -f notes-app.yaml
kubectl delete -f calendar-app.yaml{{< /code-block >}}

   Consulte [la documentación de EKS][19] para obtener información sobre cómo eliminar el clúster.

## Solución de problemas {#troubleshooting}

Si no está recibiendo trazas como esperaba, configure el modo de depuración para el rastreador de Java. Lea [Habilitar el modo de depuración][13] para obtener más información.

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
[16]: https://eksctl.io/usage/creating-and-managing-clusters/
[17]: https://docs.aws.amazon.com/AmazonECR/latest/userguide/getting-started-cli.html
[18]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md#create-and-provide-a-secret-that-contains-your-datadog-api-and-app-keys
[19]: https://docs.aws.amazon.com/eks/latest/userguide/delete-cluster.html