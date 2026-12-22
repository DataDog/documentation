---
description: Tutorial paso a paso para habilitar el rastreo distribuido de una aplicación
  Java desplegada en Amazon ECS mediante el tipo de lanzamiento EC2.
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
title: 'Tutorial: habilitación del rastreo para una aplicación Java en Amazon ECS
  con EC2'
---
## Descripción general {#overview}

Este tutorial lo guía paso a paso para habilitar el rastreo en una aplicación Java de muestra instalada en un clúster de AWS Elastic Container Service (ECS). En este escenario, el Datadog Agent también está instalado en el clúster.

Para otros escenarios, como los que utilizan un servidor, un contenedor u otra infraestructura en la nube, o aplicaciones escritas en otros lenguajes, consulte los otros [tutoriales para habilitar el rastreo][1]. Algunos de esos otros tutoriales, por ejemplo, los que utilizan contenedores o EKS, explican las diferencias observadas en Datadog entre la instrumentación automática y la personalizada. Este tutorial pasa directamente a un ejemplo con instrumentación totalmente personalizada.

Este tutorial también utiliza temas de AWS de nivel intermedio, por lo que requiere que tenga cierta familiaridad con las redes y aplicaciones de AWS. Si no está tan familiarizado con AWS y está tratando de aprender los conceptos básicos de la configuración de Datadog APM, utilice en su lugar uno de los tutoriales para servidores o contenedores.

Consulte [Rastreo de aplicaciones Java][2] para obtener documentación general y completa sobre la configuración del rastreo para Java.

### Requisitos previos {#prerequisites}

- Una cuenta de Datadog y una [clave de API de organización][3]
- Git
- Docker
- Terraform
- Amazon ECS
- un repositorio de AWS ECR para alojar imágenes
- Un usuario de AWS IAM con permiso `AdministratorAccess`. Debe agregar el perfil a su archivo de credenciales local utilizando las claves de acceso y de acceso secreto. Para obtener más información, lea [Uso del archivo de credenciales y los perfiles de credenciales de AWS][20].

## Instale la aplicación Java de ejemplo {#install-the-sample-java-application}

El código de ejemplo para este tutorial se encuentra en GitHub, en [github.com/DataDog/apm-tutorial-java-host][9]. Para comenzar, clone el repositorio:

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-java-host.git
{{< /code-block >}}

El repositorio contiene una aplicación Java multiservicio preconfigurada para ejecutarse dentro de contenedores Docker. Los archivos YAML `docker-compose` para crear los contenedores se encuentran en el directorio `docker`. Este tutorial utiliza el archivo `service-docker-compose-ECS.yaml`, que crea contenedores para la aplicación.

En cada uno de los directorios `notes` y `calendar`, hay dos conjuntos de Dockerfiles para compilar las aplicaciones, ya sea con Maven o con Gradle. Este tutorial utiliza la compilación de Maven, pero si está más familiarizado con Gradle, puede usarlo en su lugar con los cambios correspondientes en los comandos de compilación.

La aplicación de ejemplo es una aplicación Java multiservicio sencilla con dos API, una para un servicio `notes` y otra para un servicio `calendar`. El servicio `notes` tiene endpoints `GET`, `POST`, `PUT` y `DELETE` para notas almacenadas en una base de datos H2 en memoria. El servicio `calendar` puede recibir una solicitud y devolver una fecha aleatoria para usarla en una nota. Ambas aplicaciones tienen sus propias imágenes de Docker asociadas, y usted las implementa en Amazon ECS como servicios separados, cada uno con sus propias tareas y sus respectivos contenedores. ECS extrae las imágenes de ECR, un repositorio para imágenes de aplicaciones en el que usted publica las imágenes después de crearlas.

### Configuración inicial de ECS {#initial-ecs-setup}

La aplicación requiere una configuración inicial, que incluye agregar su perfil de AWS (ya configurado con los permisos correctos para crear un clúster de ECS y leer desde ECR), la región de AWS y el repositorio de AWS ECR.

Abra `terraform/EC2/global_constants/variables.tf`. Reemplace los valores de las variables a continuación con la información correcta de su cuenta de AWS:

```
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

### Cree y cargue las imágenes de la aplicación {#build-and-upload-the-application-images}

Si no está familiarizado con Amazon ECR, un registro para imágenes de contenedor, podría ser útil leer [Uso de Amazon ECR con la CLI de AWS][17].

En el directorio `/docker` del proyecto de muestra, ejecute los siguientes comandos:

1. Autentíquese con ECR proporcionando su nombre de usuario y contraseña en este comando:
   {{< code-block lang="sh" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>{{< /code-block >}}

2. Cree una imagen de Docker para las aplicaciones de muestra, ajustando la configuración de la plataforma para que coincida con la suya:
   {{< code-block lang="sh" >}}
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-ECS.yaml build{{< /code-block >}}

3. Etiquete los contenedores con el destino de ECR:
   {{< code-block lang="sh" >}}
docker tag docker_notes:latest <ECR_REGISTRY_URL>:notes
docker tag docker_calendar:latest <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

4. Cargue el contenedor en el registro de ECR:
   {{< code-block lang="sh" >}}
docker push <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

Su aplicación (sin el rastreo habilitado) está contenerizada y disponible para que ECS la extraiga.


### Implemente la aplicación {#deploy-the-application}

Inicie la aplicación y envíe algunas solicitudes sin rastreo. Después de ver cómo funciona la aplicación, la instrumentará utilizando el SDK y el Datadog Agent.

Para comenzar, utilice un script de Terraform para implementar en Amazon ECS:

1. Desde el directorio `terraform/EC2/deployment`, ejecute los siguientes comandos:

   ```sh
   terraform init
   terraform apply
   terraform state show 'aws_alb.application_load_balancer'
   ```

   **Nota**: Si el comando `terraform apply` devuelve un mensaje de bloque CIDR, el script para obtener su dirección IP no funcionó en su máquina local. Para solucionar esto, establezca el valor manualmente en el archivo `terraform/EC2/deployment/security.tf`. Dentro del bloque `ingress` del `load_balancer_security_group`, cambie cuál de las líneas `cidr_blocks` está comentada y actualice la línea de ejemplo que dejó de estar comentada con la dirección IP4 de su máquina.

2. Tome nota del nombre DNS del balanceador de carga. Utilizará ese dominio base en las llamadas a la API para la aplicación de muestra. Espere unos minutos a que las instancias se inicien.

3. Abra otra terminal y envíe solicitudes de API para probar la aplicación. La aplicación de notas es una API REST que almacena datos en una base de datos H2 en memoria que se ejecuta en el mismo contenedor. Envíele algunos comandos:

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

      Este comando llama tanto al servicio `notes` como al `calendar`.

4. Después de ver la aplicación en ejecución, ejecute el siguiente comando para detenerla y limpiar los recursos de AWS para que pueda habilitar el rastreo:
   {{< code-block lang="sh" >}}
terraform destroy{{< /code-block >}}

## Habilitar rastreo {#enable-tracing}

Ahora que tiene una aplicación Java funcional, configúrela para habilitar el rastreo.

1. Agregue el paquete de rastreo de Java a su proyecto. Debido a que el Agent se ejecuta en instancias EC2, asegúrese de que los Dockerfiles estén configurados correctamente; no es necesario instalar nada. Abra el archivo `notes/dockerfile.notes.maven` y quite los comentarios de la línea que descarga `dd-java-agent`:

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. Dentro del mismo archivo `notes/dockerfile.notes.maven`, comente la línea `ENTRYPOINT` para ejecutar sin rastreo. Luego quite los comentarios de la línea `ENTRYPOINT`, la cual ejecuta la aplicación con el rastreo habilitado:

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/notes-0.0.1-SNAPSHOT.jar"]
   ```

   Repita este paso con el otro servicio, `calendar`. Abra `calendar/dockerfile.calendar.maven` y comente la línea `ENTRYPOINT` para ejecutar sin rastreo. Luego quite los comentarios de la línea `ENTRYPOINT`, la cual ejecuta la aplicación con el rastreo habilitado:

   ```
   ENTRYPOINT ["java", "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/calendar-0.0.1-SNAPSHOT.jar"]
   ```

   Ahora ambos servicios tendrán instrumentación automática.

   <div class="alert alert-danger">Los flags de estos comandos de ejemplo, en particular la tasa de muestreo, no son necesariamente adecuados para entornos fuera de este tutorial. Para obtener información sobre qué usar en su entorno real, lea <a href="#tracing-configuration">Configuración de rastreo</a>.</div>

3. La instrumentación automática es conveniente, pero a veces se necesitan spans más detallados. La Java DD Trace API de Datadog le permite especificar spans dentro de su código mediante anotaciones o código. Agregue algunas anotaciones al código para rastrear algunos métodos de ejemplo.

   Abra `/notes/src/main/java/com/datadog/example/notes/NotesHelper.java`. Este ejemplo ya contiene código comentado que demuestra las diferentes formas de configurar el rastreo personalizado en el código.

4. Quite los comentarios de las líneas que importan bibliotecas para admitir el rastreo manual:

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

5. Quite los comentarios de las líneas que rastrean manualmente los dos procesos públicos. Estos demuestran el uso de anotaciones `@Trace` para especificar aspectos como `operationName` y `resourceName` en una traza:
   ```java
   @Trace(operationName = "traceMethod1", resourceName = "NotesHelper.doLongRunningProcess")
   // ...
   @Trace(operationName = "traceMethod2", resourceName = "NotesHelper.anotherProcess")
   ```

6. También puede crear un tramo separado para un bloque de código específico en la aplicación. Dentro del tramo, agregue etiquetas de nombre de servicio y recurso y etiquetas de manejo de errores. Estas etiquetas dan como resultado un gráfico de llama que muestra el tramo y las métricas en las visualizaciones de Datadog. Quite los comentarios de las líneas que rastrean manualmente el método privado:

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

7. Actualice su compilación de Maven abriendo `notes/pom.xml` y quitando los comentarios de las líneas que configuran las dependencias para el rastreo manual. La biblioteca `dd-trace-api` se utiliza para las anotaciones `@Trace`, y `opentracing-util` y `opentracing-api` se utilizan para la creación manual de tramos.

8. [Universal Service Tags][10] permiten identificar los servicios rastreados en diferentes versiones y entornos de implementación para correlacionarlos en Datadog y usarlos para buscar y filtrar. Las tres variables de entorno utilizadas para Unified Service Tagging son `DD_SERVICE`, `DD_ENV` y `DD_VERSION`. Para las aplicaciones implementadas en ECS, estas variables de entorno se establecen dentro de la definición de tarea para los contenedores.

   Para este tutorial, el archivo `/terraform/EC2/deployment/main.tf` ya tiene estas variables de entorno definidas para las aplicaciones de notas y calendario, por ejemplo, para `notes`:

   ```yaml
   ...

      name : "notes",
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
          value : "localhost"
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
      ...
   ```
   Y para `calendar`:

   ```yaml
   ...
      name : "calendar",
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

   También puede ver que se establecen las etiquetas de Docker para los mismos valores `service`, `env` y `version` de Universal Service Tags. Esto le permite también obtener métricas de Docker una vez que su aplicación esté en ejecución.

### Configuración del rastreo {#tracing-configuration}

El SDK de Java utiliza el agente integrado y el soporte de monitoreo de Java. La bandera `-javaagent:../dd-java-agent.jar` en el Dockerfile le indica a la JVM dónde encontrar el SDK de Java para que pueda ejecutarse como un Java Agent. Obtenga más información sobre los Java Agents en [https://www.baeldung.com/java-instrumentation][7].

La bandera `dd.trace.sample.rate` establece la tasa de muestreo para esta aplicación. El comando ENTRYPOINT en el Dockerfile establece su valor en `1`, lo que significa que el 100% de todas las solicitudes de servicio se envían al backend de Datadog para su análisis y visualización. Para una aplicación de prueba de bajo volumen, esto está bien. No haga esto en producción ni en ningún entorno de alto volumen, porque esto resulta en un volumen de datos muy grande. En su lugar, muestree algunas de sus solicitudes. Elija un valor entre 0 y 1. Por ejemplo, `-Ddd.trace.sample.rate=0.1` envía rastreos para el 10% de sus solicitudes a Datadog. Lea más sobre [configuraciones de rastreo][14] y [mecanismos de muestreo][15].

Observe que la bandera de tasa de muestreo en los comandos aparece _antes_ de la bandera `-jar`. Eso es porque este es un parámetro para la máquina virtual de Java, no para su aplicación. Asegúrese de que cuando agregue el Java Agent a su aplicación, especifique la bandera en la ubicación correcta.

### Reconstruya y cargue la imagen de la aplicación {#rebuild-and-upload-the-application-image}

Reconstruya la imagen con el rastreo habilitado usando los [mismos pasos que antes](#build-and-upload-the-application-images):
{{< code-block lang="sh" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-ECS.yaml build
docker tag docker_notes:latest <ECR_REGISTRY_URL>:notes
docker tag docker_calendar:latest <ECR_REGISTRY_URL>:calendar
docker push <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

Su aplicación de múltiples servicios con rastreo habilitado está contenerizada y disponible para que ECS la extraiga.

## Implemente el Agent en ECS {#deploy-the-agent-on-ecs}

A continuación, implemente el Datadog Agent para recopilar los datos de rastreo de su aplicación instrumentada. Para un entorno de ECS, no es necesario descargar nada para ejecutar el Agent. En su lugar, siga estos pasos para crear una definición de tarea del Datadog Agent, cargar la definición de tarea en AWS y crear un servicio de Agent en su clúster usando esa definición de tarea.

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

   ```sh
   aws ecs register-task-definition --cli-input-json file://dd_agent_task_definition.json --profile <AWS_PROFILE> --region <AWS_REGION>
   ```

   De la salida, tome nota del valor `taskDefinitionArn`, el cual se utiliza en el siguiente paso.

3. Cree el servicio del Agent en el clúster ejecutando este comando, proporcionando el ARN de la definición de tarea del paso anterior, su perfil de AWS y su región de AWS:

   ```sh
   aws ecs create-service --cluster apm-tutorial-ec2-java --task-definition <TASK_DEFINITION_ARN> --launch-type EC2 --scheduling-strategy DAEMON --service-name datadog-agent --profile <PROFILE> --region <AWS_REGION>
   ```

## Inicie la aplicación para ver los rastreos {#launch-the-app-to-see-traces}

Vuelva a implementar la aplicación y pruebe la API:

1. Vuelva a implementar la aplicación en Amazon ECS utilizando los [mismos comandos de Terraform que antes](#deploy-the-application). Desde el directorio `terraform/EC2/deployment`, ejecute los siguientes comandos:

   ```sh
   terraform init
   terraform apply
   terraform state show 'aws_alb.application_load_balancer'
   ```

2. Tome nota del nombre DNS del balanceador de carga. Utilizará ese dominio base en las llamadas a la API para la aplicación de muestra.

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
   : Este comando llama tanto a los servicios `notes` como `calendar`.

4. Espere unos momentos y vaya a [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11] en Datadog, donde puede ver una lista de trazas correspondientes a sus llamadas a la API:

   {{< img src="tracing/guide/tutorials/tutorial-java-container-traces2.png" alt="Trazas de la aplicación de ejemplo en APM Trace Explorer" style="width:100%;" >}}

   `h2` es la base de datos en memoria integrada para este tutorial, y `notes` es la aplicación Spring Boot. La lista de trazas muestra todos los tramos, cuándo comenzaron, qué recurso se rastreó con cada tramo y cuánto tiempo tomó.

Si no ve trazas después de varios minutos, borre cualquier filtro en el campo Traces Search (a veces filtra por una variable de entorno como `ENV` que no está utilizando).

### Examine una traza {#examine-a-trace}

En la página Traces, haga clic en una traza `POST /notes` para ver un gráfico de llama que muestra cuánto tiempo tomó cada tramo y qué otros tramos ocurrieron antes de que se completara un tramo. La barra en la parte superior del gráfico es el tramo que seleccionó en la pantalla anterior (en este caso, el punto de entrada inicial a la aplicación de notas).

El ancho de una barra indica cuánto tiempo tomó completarse. Una barra a una profundidad menor representa un tramo que se completa durante el tiempo de vida de una barra a una profundidad mayor.

En Trace Explorer, haga clic en una de las solicitudes `GET` y vea un gráfico de llama como este:

{{< img src="tracing/guide/tutorials/tutorial-java-container-custom-flame.png" alt="Un gráfico de llama para una traza GET con instrumentación personalizada." style="width:100%;" >}}

El `privateMethod` alrededor del cual creó un tramo manual aparece como un bloque separado de las otras llamadas y está resaltado con un color diferente. Los otros métodos donde utilizó la anotación `@Trace` aparecen bajo el mismo servicio y color que la solicitud `GET`, que es la aplicación `notes`. La instrumentación personalizada es valiosa cuando hay partes clave del código que necesitan ser resaltadas y monitoreadas.

Para obtener más información, lea [Instrumentación personalizada][12].

Rastrear un solo servicio es un gran comienzo, pero el valor real del rastreo es ver el flujo de solicitudes a través de sus servicios. Esto se llama _rastreo distribuido_. Haga clic en la traza de la última llamada a la API, la que agregó una fecha a la nota, para ver una traza distribuida entre los dos servicios:

{{< img src="tracing/guide/tutorials/tutorial-java-container-distributed.png" alt="Un gráfico de llama para una traza distribuida." style="width:100%;" >}}

Tenga en cuenta que no cambió nada en la aplicación `notes`. Datadog instrumenta automáticamente tanto la biblioteca `okHttp` utilizada para realizar la llamada HTTP desde `notes` hasta `calendar` como la biblioteca Jetty utilizada para escuchar las solicitudes HTTP en `notes` y `calendar`. Esto permite transmitir la información de la traza de una aplicación a otra y capturar una traza distribuida.

Cuando termine de explorar, limpie todos los recursos y elimine los despliegues:

```sh
aws ecs delete-service --cluster apm-tutorial-ec2-java --service datadog-agent --profile <PROFILE> --region <REGION>
terraform destroy
```

## Solución de problemas {#troubleshooting}

Si no está recibiendo trazas como se espera, configure el modo de depuración para el trazador de Java. Lea [Habilitar el modo de depuración][13] para obtener más información.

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
[17]: https://docs.aws.amazon.com/AmazonECR/latest/userguide/getting-started-cli.html
[18]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md#create-and-provide-a-secret-that-contains-your-datadog-api-and-app-keys
[20]: https://docs.aws.amazon.com/sdk-for-java/latest/developer-guide/credentials.html