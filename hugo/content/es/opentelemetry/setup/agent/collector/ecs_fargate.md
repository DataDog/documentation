---
aliases:
- /es/opentelemetry/setup/ddot_collector/install/ecs_fargate/
code_lang: ecs_fargate
code_lang_weight: 6
further_reading:
- link: /opentelemetry/setup/agent/custom_components
  tag: Documentación
  text: Agregar componentes al Collector del Agent
title: Configurar el Collector del Agent en ECS Fargate
type: multi-code-lang
---
## Descripción general {#overview}

Implemente el Collector del Agent en Amazon ECS Fargate. El Collector del Agent es el OpenTelemetry Collector que se ejecuta junto al Datadog Agent como un proceso independiente. Debido a que ECS Fargate no admite implementaciones basadas en servidores, el Datadog Agent se ejecuta como un contenedor sidecar en la misma tarea de ECS que su aplicación.

<div class="alert alert-info">
  <strong>¿Necesita componentes adicionales de OpenTelemetry?</strong> Si necesita componentes más allá de los incluidos en el paquete predeterminado, siga <a href="/opentelemetry/setup/agent/custom_components">Agregar componentes al Collector del Agent</a> para extender las capacidades del Datadog Agent. Para obtener una lista de los componentes incluidos de forma predeterminada, consulte <a href="/opentelemetry/agent/#opentelemetry-collector-components">Componentes del Collector de OpenTelemetry</a>.
</div>

## Requisitos {#requirements}

Para completar esta guía, necesita lo siguiente:

**Una cuenta de Datadog**:
1. [Cree una cuenta de Datadog][1] si no tiene una.
1. Busque o cree su [clave de API de Datadog][2].

**AWS**:
- Una cuenta de AWS con acceso a Amazon ECS Fargate.
- La [AWS CLI][3] configurada con permisos para crear y administrar definiciones de tareas y servicios de ECS.

**Red**: {{% otel-network-requirements %}}

## Instale el Datadog Agent con el OpenTelemetry Collector {#install-the-datadog-agent-with-opentelemetry-collector}

<div class="alert alert-info">Esta instalación es necesaria tanto para las configuraciones de Datadog SDK + Collector del Agent como para las de SDK de OpenTelemetry upstream + Collector del Agent. En esta ruta, el Collector del Agent recibe y reenvía métricas y registros de OTLP.</div>

### Crear una definición de tarea de ECS {#create-an-ecs-task-definition}

En ECS Fargate, el Datadog Agent y su aplicación se ejecutan como contenedores dentro de la misma tarea de ECS. Cree una definición de tarea de ECS que incluya ambos contenedores.

<div class="alert alert-info">
  La imagen del Datadog Agent debe ser <code>public.ecr.aws/datadog/agent:latest-full</code>. La <code>latest-full</code> imagen incluye el Collector del Agent. La imagen estándar <code>latest</code> no lo incluye.
</div>

Utilice la siguiente definición de tarea como punto de partida:

{{< code-block lang="json" filename="task-definition.json" collapsible="true" >}}
{
    "family": "<TASK_FAMILY>",
    "containerDefinitions": [
        {
            "name": "datadog-agent",
            "image": "public.ecr.aws/datadog/agent:latest-full",
            "essential": true,
            "cpu": 0,
            "environment": [
                {
                    "name": "ECS_FARGATE",
                    "value": "true"
                },
                {
                    "name": "DD_LOGS_ENABLED",
                    "value": "true"
                },
                {
                    "name": "DD_OTELCOLLECTOR_ENABLED",
                    "value": "true"
                },
                {
                    "name": "DD_OTELCOLLECTOR_INSTALLATION_METHOD",
                    "value": "ecs-fargate"
                },
                {
                    "name": "DD_SITE",
                    "value": "<DATADOG_SITE>"
                },
                {
                    "name": "DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL",
                    "value": "true"
                }
            ],
            "secrets": [
                {
                    "name": "DD_API_KEY",
                    "valueFrom": "<DD_API_KEY_SECRET_ARN>"
                }
            ],
            "logConfiguration": {
                "logDriver": "awslogs",
                "options": {
                    "awslogs-group": "/ecs/<TASK_FAMILY>",
                    "awslogs-create-group": "true",
                    "awslogs-region": "<AWS_REGION>",
                    "awslogs-stream-prefix": "ecs"
                }
            },
            "mountPoints": [],
            "portMappings": [],
            "volumesFrom": []
        },
        {
            "name": "<APP_CONTAINER_NAME>",
            "image": "<APP_IMAGE>",
            "essential": true,
            "cpu": 0,
            "environment": [
                {
                    "name": "OTEL_SERVICE_NAME",
                    "value": "<SERVICE_NAME>"
                },
                {
                    "name": "OTEL_RESOURCE_ATTRIBUTES",
                    "value": "service.version=<VERSION>,deployment.environment.name=<ENV>"
                }
            ],
            "logConfiguration": {
                "logDriver": "awslogs",
                "options": {
                    "awslogs-group": "/ecs/<TASK_FAMILY>",
                    "awslogs-create-group": "true",
                    "awslogs-region": "<AWS_REGION>",
                    "awslogs-stream-prefix": "ecs"
                }
            },
            "mountPoints": [],
            "portMappings": [],
            "volumesFrom": []
        }
    ],
    "executionRoleArn": "<EXECUTION_ROLE_ARN>",
    "networkMode": "awsvpc",
    "volumes": [],
    "requiresCompatibilities": [
        "FARGATE"
    ],
    "cpu": "256",
    "memory": "512"
}
{{< /code-block >}}

Reemplace los siguientes marcadores de posición:
- `<TASK_FAMILY>`: Un nombre para su familia de definiciones de tareas de ECS.
- `<DD_API_KEY_SECRET_ARN>`: El ARN del secreto de AWS Secrets Manager o del parámetro de SSM Parameter Store que contiene su clave de API de Datadog. El rol de ejecución de tareas debe tener permiso de `secretsmanager:GetSecretValue` (Secrets Manager) o `ssm:GetParameters` (SSM) para recuperar el secreto.
- `<DATADOG_SITE>`: Su [sitio de Datadog][4]. Su sitio es {{< region-param key="dd_site" code="true" >}}. (Asegúrese de que el {{< ui >}}DATADOG SITE{{< /ui >}} correcto esté seleccionado a la derecha.)
- `<AWS_REGION>`: La región de AWS donde se ejecutan sus tareas de ECS (por ejemplo, `us-east-1`).
- `<APP_CONTAINER_NAME>`: El nombre de su contenedor de aplicación.
- `<APP_IMAGE>`: La imagen de su contenedor de aplicación.
- `<SERVICE_NAME>`: El nombre de su servicio.
- `<VERSION>`: La versión de su servicio.
- `<ENV>`: Su entorno de implementación (por ejemplo, `production`).
- `<EXECUTION_ROLE_ARN>`: El ARN de su rol de IAM de ejecución de tareas de ECS.

### Configure la detección de recursos de ECS {#configure-ecs-resource-detection}

El procesador `infraattributes` en el Collector del Agent enriquece su telemetría con etiquetas de infraestructura de ECS cuando el atributo de recurso `aws.ecs.task.arn` está presente. Para proporcionar este atributo, agregue el detector de recursos de ECS a su SDK de OpenTelemetry.

El detector de recursos de ECS completa automáticamente los siguientes atributos:
- `aws.ecs.task.arn`
- `aws.ecs.launchtype` (establecido en `fargate`)
- `cloud.provider`

Consulte la documentación del SDK de OpenTelemetry de su lenguaje para agregar el detector de recursos de ECS. Por ejemplo:
- **Go**: [go.opentelemetry.io/contrib/detectors/aws/ecs][5]
- **Todos los lenguajes**: Consulte la [documentación del detector de recursos de ECS][6] en el repositorio contrib de OpenTelemetry Collector.

### Utilice una configuración personalizada del Collector {#use-a-custom-collector-configuration}

La configuración predeterminada del Collector del Agent admite la ingesta OTLP estándar. Para personalizar la canalización, por ejemplo, para agregar un procesador que elimine métricas específicas, proporcione su propio `otel-config.yaml`.

El Collector del Agent siempre carga su configuración desde una ruta fija dentro del contenedor: `/etc/datadog-agent/otel-config.yaml`. Debido a que ECS Fargate no admite volúmenes de servidor, cree una imagen personalizada que incluya su configuración en esta ruta:

1. Cree su archivo `otel-config.yaml` con la canalización que necesita.
1. Cree un `Dockerfile` que copie su configuración en la imagen del Datadog Agent:

   {{< code-block lang="dockerfile" filename="Dockerfile" collapsible="true" >}}
FROM public.ecr.aws/datadog/agent:latest-full
COPY otel-config.yaml /etc/datadog-agent/otel-config.yaml
{{< /code-block >}}

1. Cree la imagen y envíela a un registro de contenedores al que su tarea de ECS pueda acceder, como Amazon ECR:

   {{< code-block lang="bash" >}}
docker build -t <YOUR_REGISTRY>/datadog-agent-ddot:<TAG> .
docker push <YOUR_REGISTRY>/datadog-agent-ddot:<TAG>
{{< /code-block >}}

1. En su definición de tarea, establezca el campo `image` del contenedor `datadog-agent` en su imagen personalizada en lugar de `public.ecr.aws/datadog/agent:latest-full`.

Repita este proceso para cada actualización de versión del Agent para mantener la versión del Collector del Agent compatible con el resto de la imagen.

<div class="alert alert-info">
  El punto de entrada del Datadog Agent siempre inicia el Collector del Agent con <code>--config /etc/datadog-agent/otel-config.yaml</code>. Pasar una configuración mediante una variable de entorno, como un proveedor de configuración de OpenTelemetry Collector, <code>env:</code> no es compatible con ECS Fargate.
</div>

Para agregar componentes de OpenTelemetry no incluidos de forma predeterminada, consulte [Agregar componentes al Collector del Agent][11].

## Envíe su telemetría a Datadog {#send-your-telemetry-to-datadog}

Para enviar sus datos de telemetría a Datadog:

1. [Instrumente su aplicación](#instrument-the-application)
2. [Configure la aplicación](#configure-the-application)
3. [Correlacione los datos de observabilidad](#correlate-observability-data)
4. [Ejecute su aplicación](#run-the-application)

### Instrumente la aplicación {#instrument-the-application}

Instrumente su aplicación [usando la API de OpenTelemetry][7].

{{% collapse-content title="Ejemplo de aplicación instrumentada con la API de OpenTelemetry" level="p" %}}
Como ejemplo, puede usar la [aplicación de muestra Calendar][8] que ya está instrumentada para usted. El siguiente código instrumenta el método [CalendarService.getDate()][9] usando las anotaciones y la API de OpenTelemetry:
   {{< code-block lang="java" filename="CalendarService.java" disable_copy="true" collapsible="false" >}}
@WithSpan(kind = SpanKind.CLIENT)
public String getDate() {
    Span span = Span.current();
    span.setAttribute("peer.service", "random-date-service");
    ...
}
{{< /code-block >}}
{{% /collapse-content %}}

### Configure la aplicación {#configure-the-application}

Debido a que el Collector del Agent se ejecuta en un contenedor sidecar en la misma tarea de ECS, su aplicación envía datos OTLP a `localhost`. Agregue las siguientes variables de entorno a su contenedor de aplicación en la definición de tarea:

{{< code-block lang="json" filename="task-definition.json" disable_copy="true" collapsible="true" >}}
{
    "name": "OTEL_EXPORTER_OTLP_ENDPOINT",
    "value": "http://localhost:4317"
},
{
    "name": "OTEL_EXPORTER_OTLP_PROTOCOL",
    "value": "grpc"
}
{{< /code-block >}}

### Correlacione los datos de observabilidad {#correlate-observability-data}

[Unified service tagging][10] vincula los datos de observabilidad en Datadog para que pueda navegar a través de métricas, trazas y registros con etiquetas consistentes.

Las variables de entorno `OTEL_SERVICE_NAME` y `OTEL_RESOURCE_ATTRIBUTES` en la definición de tarea anterior configuran el etiquetado de servicio unificado.

### Ejecute la aplicación {#run-the-application}

1. Registre la definición de tarea con AWS:

   {{< code-block lang="bash" >}}
aws ecs register-task-definition --cli-input-json file://task-definition.json
{{< /code-block >}}

1. Si no tiene un clúster de ECS, cree uno:

   {{< code-block lang="bash" >}}
aws ecs create-cluster --cluster-name <CLUSTER_NAME>
{{< /code-block >}}

1. Cree un servicio de ECS para ejecutar la tarea:

   {{< code-block lang="bash" >}}
aws ecs create-service \
  --cluster <CLUSTER_NAME> \
  --service-name <SERVICE_NAME> \
  --task-definition <TASK_FAMILY> \
  --desired-count 1 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[<SUBNET_IDS>],securityGroups=[<SECURITY_GROUP_IDS>],assignPublicIp=ENABLED}"
{{< /code-block >}}

   Reemplace `<CLUSTER_NAME>` con el nombre de su clúster de ECS, `<SERVICE_NAME>` con un nombre para su servicio de ECS, `<SUBNET_IDS>` con sus ID de subred (separados por comas) y `<SECURITY_GROUP_IDS>` con sus ID de grupo de seguridad.

   Si está actualizando un servicio existente a una nueva revisión de definición de tarea, ejecute:

   {{< code-block lang="bash" >}}
aws ecs update-service \
  --cluster <CLUSTER_NAME> \
  --service <SERVICE_NAME> \
  --task-definition <TASK_FAMILY>
{{< /code-block >}}

Después de que la tarea se inicie, el etiquetado de servicio unificado estará completamente habilitado para sus métricas, trazas y registros.

### Validar la implementación {#validate-the-deployment}

1. Verifique que su tarea de ECS se esté ejecutando y que ambos contenedores estén en estado `RUNNING`:

   ```shell
   aws ecs describe-tasks \
     --cluster <CLUSTER_NAME> \
     --tasks <TASK_ID> \
     --query "tasks[0].containers[*].{name:name,status:lastStatus}" \
     --output table

Use Datadog to explore the observability data for your application.

### Registros {#logs}

Visualice los registros para monitorear y solucionar problemas de las operaciones del sistema y de la aplicación.

{{< img src="/opentelemetry/embedded_collector/logs.png" alt="Visualice los registros desde el Log Explorer." style="width:100%;" >}}

### Trazas {#traces}

Visualice las trazas y los spans para observar el estado y el rendimiento de las solicitudes procesadas por su aplicación, con métricas de infraestructura correlacionadas en la misma traza.

{{< img src="/opentelemetry/embedded_collector/traces.png" alt="Visualice las trazas desde el Trace Explorer." style="width:100%;" >}}

### Métricas de tiempo de ejecución {#runtime-metrics}

Monitoree las métricas de tiempo de ejecución (JVM) de sus aplicaciones.

{{< img src="/opentelemetry/embedded_collector/metrics.png" alt="Visualice las métricas de JVM desde el JVM Metrics dashboard" style="width:100%;" >}}

### Métricas de estado del Collector {#collector-health-metrics}

Visualice las métricas del Collector del Agent para hacer un seguimiento del estado del Collector.

{{< img src="/opentelemetry/embedded_collector/dashboard.png" alt="Visualice las métricas de estado del Collector desde el OTel dashboard." style="width:100%;" >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.datadoghq.com/free-datadog-trial/
[2]: https://app.datadoghq.com/organization-settings/api-keys/
[3]: https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html
[4]: /es/getting_started/site
[5]: https://pkg.go.dev/go.opentelemetry.io/contrib/detectors/aws/ecs#NewResourceDetector
[6]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/resourcedetectionprocessor/internal/aws/ecs/documentation.md
[7]: /es/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
[8]: https://github.com/DataDog/opentelemetry-examples/tree/main/apps/rest-services/java/calendar
[9]: https://github.com/DataDog/opentelemetry-examples/blob/main/apps/rest-services/java/calendar/src/main/java/com/otel/service/CalendarService.java#L27-L48
[10]: /es/getting_started/tagging/unified_service_tagging
[11]: /es/opentelemetry/setup/agent/custom_components