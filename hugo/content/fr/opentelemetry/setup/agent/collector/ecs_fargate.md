---
aliases:
- /fr/opentelemetry/setup/ddot_collector/install/ecs_fargate/
code_lang: ecs_fargate
code_lang_weight: 6
further_reading:
- link: /opentelemetry/setup/agent/custom_components
  tag: Documentation
  text: Ajouter des composants au collecteur de l'Agent
title: Configurer le collecteur de l'Agent sur ECS Fargate
type: multi-code-lang
---
## Présentation {#overview}

Déployez le collecteur de l'Agent sur Amazon ECS Fargate. Le collecteur de l'Agent est le collecteur OpenTelemetry qui s'exécute aux côtés du Datadog Agent en tant que processus distinct. Comme ECS Fargate ne prend pas en charge les déploiements basés sur le host, le Datadog Agent s'exécute en tant que conteneur sidecar dans la même tâche ECS que votre application.

<div class="alert alert-info">
  <strong>Besoin de composants OpenTelemetry supplémentaires?</strong> Si vous avez besoin de composants autres que ceux inclus dans le package par défaut, suivez <a href="/opentelemetry/setup/agent/custom_components">Ajouter des composants au collecteur de l'Agent</a> pour étendre les capacités du Datadog Agent. Pour obtenir une liste des composants inclus par défaut, consultez <a href="/opentelemetry/agent/#opentelemetry-collector-components">Composants du collecteur OpenTelemetry</a>.
</div>

## Prérequis {#requirements}

Pour compléter ce guide, vous avez besoin des éléments suivants :

**Compte Datadog** :
1. [Créez un compte Datadog][1] si vous n'en avez pas.
1. Trouvez ou créez votre [clé Datadog API][2].

**AWS** :
- Un compte AWS avec accès à Amazon ECS Fargate.
- L'[AWS CLI][3] configuré avec les autorisations nécessaires pour créer et gérer les définitions de tâches et les services ECS.

**Réseau** : {{% otel-network-requirements %}}

## Installer le Datadog Agent avec le Collector OpenTelemetry {#install-the-datadog-agent-with-opentelemetry-collector}

<div class="alert alert-info">Cette installation est requise pour les configurations SDK Datadog + collecteur de l'Agent et SDK OpenTelemetry en amont + collecteur de l'Agent. Dans ce parcours, le collecteur de l'Agent reçoit et transfère les métriques et logs OTLP.</div>

### Créer une définition de tâche ECS {#create-an-ecs-task-definition}

Sur ECS Fargate, le Datadog Agent et votre application s'exécutent en tant que conteneurs au sein de la même tâche ECS. Créez une définition de tâche ECS qui inclut les deux conteneurs.

<div class="alert alert-info">
  L'image du Datadog Agent doit être <code>public.ecr.aws/datadog/agent:latest-full</code>. Le <code>latest-full</code> L'image inclut le collecteur de l'Agent. L'image standard <code>latest</code> ne l'inclut pas.
</div>

Utilisez la définition de tâche suivante comme point de départ :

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

Remplacez les espaces réservés suivants :
- `<TASK_FAMILY>` : un nom pour votre famille de définitions de tâche ECS.
- `<DD_API_KEY_SECRET_ARN>` : l'ARN du secret AWS Secrets Manager ou du paramètre SSM Parameter Store qui contient votre clé d'API Datadog. Le rôle d'exécution de tâche doit disposer de l'autorisation `secretsmanager:GetSecretValue` (Secrets Manager) ou `ssm:GetParameters` (SSM) pour récupérer le secret.
- `<DATADOG_SITE>` : votre [site Datadog][4]. Votre site est {{< region-param key="dd_site" code="true" >}}. (Assurez-vous que le {{< ui >}}DATADOG SITE{{< /ui >}} correct est sélectionné sur la droite.)
- `<AWS_REGION>` : la région AWS où vos tâches ECS s'exécutent (par exemple, `us-east-1`).
- `<APP_CONTAINER_NAME>` : le nom de votre conteneur d'application.
- `<APP_IMAGE>` : l'image de votre conteneur d'application.
- `<SERVICE_NAME>` : le nom de votre service.
- `<VERSION>` : la version de votre service.
- `<ENV>` : votre environnement de déploiement (par exemple, `production`).
- `<EXECUTION_ROLE_ARN>` : l'ARN de votre rôle IAM d'exécution de tâche ECS.

### Configurer la détection des ressources ECS {#configure-ecs-resource-detection}

Le processeur `infraattributes` du collecteur de l'Agent enrichit votre télémétrie avec des tags d'infrastructure ECS lorsque l'attribut de ressource `aws.ecs.task.arn` est présent. Pour fournir cet attribut, ajoutez le détecteur de ressources ECS à votre SDK OpenTelemetry.

Le détecteur de ressources ECS remplit automatiquement les attributs suivants :
- `aws.ecs.task.arn`
- `aws.ecs.launchtype` (défini sur `fargate`)
- `cloud.provider`

Consultez la documentation du SDK OpenTelemetry de votre langage pour ajouter le détecteur de ressources ECS. Par exemple :
- **Go** : [go.opentelemetry.io/contrib/detectors/aws/ecs][5]
- **Tous les langages** : Consultez la [documentation du détecteur de ressources ECS][6] dans le dépôt contrib du collecteur OpenTelemetry.

### Utiliser une configuration personnalisée du collecteur {#use-a-custom-collector-configuration}

La configuration par défaut du collecteur de l'Agent prend en charge l'ingestion OTLP standard. Pour personnaliser le pipeline, par exemple pour ajouter un processeur qui supprime des métriques spécifiques, fournissez votre propre `otel-config.yaml`.

Le collecteur de l'Agent charge toujours sa configuration à partir d'un chemin fixe à l'intérieur du conteneur : `/etc/datadog-agent/otel-config.yaml`. Comme ECS Fargate ne prend pas en charge les volumes du host, construisez une image personnalisée qui inclut votre configuration à ce chemin :

1. Créez votre fichier `otel-config.yaml` avec le pipeline dont vous avez besoin.
1. Créez un `Dockerfile` qui copie votre configuration dans l'image du Datadog Agent :

   {{< code-block lang="dockerfile" filename="Dockerfile" collapsible="true" >}}
FROM public.ecr.aws/datadog/agent:latest-full
COPY otel-config.yaml /etc/datadog-agent/otel-config.yaml
{{< /code-block >}}

1. Construisez l'image et envoyez-la vers un registre de conteneurs auquel votre tâche ECS peut accéder, tel qu'Amazon ECR :

   {{< code-block lang="bash" >}}
docker build -t <YOUR_REGISTRY>/datadog-agent-ddot:<TAG> .
docker push <YOUR_REGISTRY>/datadog-agent-ddot:<TAG>
{{< /code-block >}}

1. Dans votre définition de tâche, définissez le champ `image` du conteneur `datadog-agent` sur votre image personnalisée au lieu de `public.ecr.aws/datadog/agent:latest-full`.

Répétez ce processus pour chaque mise à jour de version de l'Agent afin de maintenir la version du collecteur de l'Agent compatible avec le reste de l'image.

<div class="alert alert-info">
  Le point d'entrée du Datadog Agent démarre toujours le collecteur de l'Agent avec <code>--config /etc/datadog-agent/otel-config.yaml</code>. La transmission d'une configuration via une variable d'environnement, telle qu'un fournisseur de configuration <code>env:</code> OpenTelemetry Collector, n'est pas prise en charge sur ECS Fargate.
</div>

Pour ajouter des composants OpenTelemetry non inclus par défaut, consultez [Ajouter des composants au collecteur de l'Agent][11].

## Envoyez votre télémétrie à Datadog {#send-your-telemetry-to-datadog}

Pour envoyer vos données de télémétrie à Datadog :

1. [Instrumentez votre application](#instrument-the-application)
2. [Configurez l'application](#configure-the-application)
3. [Corrélez les données d'observabilité](#correlate-observability-data)
4. [Exécutez votre application](#run-the-application)

### Instrumentez l'application {#instrument-the-application}

Instrumentez votre application [en utilisant l'API OpenTelemetry][7].

{{% collapse-content title="Exemple d'application instrumentée avec l'API OpenTelemetry" level="p" %}}
À titre d'exemple, vous pouvez utiliser l'[exemple d'application Calendrier][8] qui est déjà instrumenté pour vous. Le code suivant instrumente la méthode [CalendarService.getDate()][9] en utilisant les annotations et l'API OpenTelemetry :
   {{< code-block lang="java" filename="CalendarService.java" disable_copy="true" collapsible="false" >}}
@WithSpan(kind = SpanKind.CLIENT)
public String getDate() {
    Span span = Span.current();
    span.setAttribute("peer.service", "random-date-service");
    ...
}
{{< /code-block >}}
{{% /collapse-content %}}

### Configurez l'application {#configure-the-application}

Comme le collecteur de l'Agent s'exécute dans un conteneur sidecar au sein de la même tâche ECS, votre application envoie des données OTLP à `localhost`. Ajoutez les variables d'environnement suivantes au conteneur de votre application dans la définition de tâche :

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

### Corrélez les données d'observabilité{#correlate-observability-data}

[Unified service tagging][10] relie les données d'observabilité dans Datadog afin que vous puissiez naviguer entre les métriques, les traces et les logs avec des tags cohérents.

Les variables d'environnement `OTEL_SERVICE_NAME` et `OTEL_RESOURCE_ATTRIBUTES` dans la définition de tâche ci-dessus configurent le marquage unifié des services.

### Exécutez l'application {#run-the-application}

1. Enregistrez la définition de tâche auprès d'AWS :

   {{< code-block lang="bash" >}}
aws ecs register-task-definition --cli-input-json file://task-definition.json
{{< /code-block >}}

1. Si vous n'avez pas de cluster ECS, créez-en un :

   {{< code-block lang="bash" >}}
aws ecs create-cluster --cluster-name <CLUSTER_NAME>
{{< /code-block >}}

1. Créez un service ECS pour exécuter la tâche :

   {{< code-block lang="bash" >}}
aws ecs create-service \
  --cluster <CLUSTER_NAME> \
  --service-name <SERVICE_NAME> \
  --task-definition <TASK_FAMILY> \
  --desired-count 1 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[<SUBNET_IDS>],securityGroups=[<SECURITY_GROUP_IDS>],assignPublicIp=ENABLED}"
{{< /code-block >}}

   Remplacez `<CLUSTER_NAME>` par le nom de votre cluster ECS, `<SERVICE_NAME>` par un nom pour votre service ECS, `<SUBNET_IDS>` par vos ID de sous-réseau (séparés par des virgules) et `<SECURITY_GROUP_IDS>` par vos ID de groupe de sécurité.

   Si vous mettez à jour un service existant vers une nouvelle révision de définition de tâche, exécutez :

   {{< code-block lang="bash" >}}
aws ecs update-service \
  --cluster <CLUSTER_NAME> \
  --service <SERVICE_NAME> \
  --task-definition <TASK_FAMILY>
{{< /code-block >}}

Une fois la tâche démarrée, le marquage unifié des services est entièrement activé pour vos métriques, traces et logs.

### Valider le déploiement {#validate-the-deployment}

1. Vérifiez que votre tâche ECS est en cours d'exécution et que les deux conteneurs sont dans l'état `RUNNING` :

   ```shell
   aws ecs describe-tasks \
     --cluster <CLUSTER_NAME> \
     --tasks <TASK_ID> \
     --query "tasks[0].containers[*].{name:name,status:lastStatus}" \
     --output table

Use Datadog to explore the observability data for your application.

### Logs {#logs}

Consultez les logs pour surveiller et diagnostiquer les opérations de l'application et du système.

{{< img src="/opentelemetry/embedded_collector/logs.png" alt="Affichez les logs depuis le Log Explorer." style="width:100%;" >}}

### Traces {#traces}

Affichez les traces et les spans pour observer l'état et les performances des requêtes traitées par votre application, avec des métriques d'infrastructure corrélées dans la même trace.

{{< img src="/opentelemetry/embedded_collector/traces.png" alt="Affichez les traces depuis le Trace Explorer." style="width:100%;" >}}

### Métriques runtime {#runtime-metrics}

Surveillez les métriques runtime (JVM) pour vos applications.

{{< img src="/opentelemetry/embedded_collector/metrics.png" alt="Affichez les métriques JVM depuis le dashboard des métriques JVM." style="width:100%;" >}}

### Métriques de santé du Collector {#collector-health-metrics}

Affichez les métriques du collecteur de l'Agent pour surveiller son état de fonctionnement.

{{< img src="/opentelemetry/embedded_collector/dashboard.png" alt="Affichez les métriques de santé du Collector depuis le dashboard OTel." style="width:100%;" >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.datadoghq.com/free-datadog-trial/
[2]: https://app.datadoghq.com/organization-settings/api-keys/
[3]: https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html
[4]: /fr/getting_started/site
[5]: https://pkg.go.dev/go.opentelemetry.io/contrib/detectors/aws/ecs#NewResourceDetector
[6]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/resourcedetectionprocessor/internal/aws/ecs/documentation.md
[7]: /fr/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
[8]: https://github.com/DataDog/opentelemetry-examples/tree/main/apps/rest-services/java/calendar
[9]: https://github.com/DataDog/opentelemetry-examples/blob/main/apps/rest-services/java/calendar/src/main/java/com/otel/service/CalendarService.java#L27-L48
[10]: /fr/getting_started/tagging/unified_service_tagging
[11]: /fr/opentelemetry/setup/agent/custom_components