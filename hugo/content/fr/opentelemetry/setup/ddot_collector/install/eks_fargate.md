---
code_lang: eks_fargate
code_lang_weight: 7
further_reading:
- link: /opentelemetry/setup/ddot_collector/custom_components
  tag: Documentation
  text: Ajouter des composants au collecteur de l'Agent
title: Configurer le collecteur de l'Agent sur EKS Fargate
type: multi-code-lang
---
## Présentation {#overview}

Déployez le collecteur de l'Agent sur Amazon EKS Fargate. Le collecteur de l'Agent est le collecteur OpenTelemetry qui s'exécute aux côtés du Datadog Agent en tant que processus distinct. Comme EKS Fargate ne prend pas en charge les DaemonSets, le Datadog Agent s'exécute en tant que conteneur sidecar dans chaque pod d'application.

<div class="alert alert-info">
  <strong>Besoin de composants OpenTelemetry supplémentaires?</strong> Si vous avez besoin de composants autres que ceux inclus dans le package par défaut, suivez <a href="/opentelemetry/setup/ddot_collector/custom_components">Ajouter des composants au collecteur de l'Agent</a> pour étendre les capacités du Datadog Agent. Pour obtenir une liste des composants inclus par défaut, consultez <a href="/opentelemetry/agent/#opentelemetry-collector-components">Composants du collecteur OpenTelemetry</a>.
</div>

## Prérequis {#requirements}

Pour compléter ce guide, vous avez besoin des éléments suivants :

**Compte Datadog** :
1. [Créez un compte Datadog][1] si vous n'en avez pas.
1. Trouvez ou créez votre [clé Datadog API][2].

**Logiciels** :
- Un cluster EKS avec un [profil Fargate][3] configuré.
- [kubectl][4]

**Réseau** : {{% otel-network-requirements %}}

## Installer le Datadog Agent avec le Collector OpenTelemetry {#install-the-datadog-agent-with-opentelemetry-collector}

<div class="alert alert-info">Cette installation est requise pour les configurations avec le SDK Datadog et le collecteur de l'Agent, ainsi que pour celles avec le SDK OpenTelemetry en amont et le collecteur de l'Agent. Dans cette configuration, le collecteur de l'Agent reçoit et transmet les métriques et les logs OTLP.</div>

### Configurez la clé Datadog API {#set-up-datadog-api-key}

Stockez la clé d'API Datadog en tant que secret Kubernetes :

```shell
kubectl create secret generic datadog-secret \
  --from-literal api-key=<DD_API_KEY>
```

Remplacez `<DD_API_KEY>` par votre clé Datadog API réelle.

### Ajouter le Datadog Agent en tant que conteneur sidecar à la spécification de votre pod {#add-the-datadog-agent-sidecar-to-your-pod-spec}

Ajoutez le Datadog Agent en tant que conteneur sidecar dans la spécification du pod de votre application. Les conteneurs de l'Agent et de l'application partagent le même espace de noms réseau du pod, l'application envoie donc les données OTLP à `localhost`.

<div class="alert alert-info">
  L'image du Datadog Agent doit être <code>public.ecr.aws/datadog/agent:latest-full</code>. L' <code>latest-full</code> image inclut le collecteur de l'Agent. L'image standard <code>latest</code> ne l'inclut pas.
</div>

{{< code-block lang="yaml" filename="deployment.yaml" collapsible="true" >}}
apiVersion: apps/v1
kind: Deployment
metadata:
  name: <SERVICE>
spec:
  selector:
    matchLabels:
      app: <SERVICE>
  template:
    metadata:
      labels:
        app: <SERVICE>
    spec:
      containers:
        - name: <SERVICE>
          image: <APP_IMAGE>
          env:
            - name: OTEL_EXPORTER_OTLP_ENDPOINT
              value: "http://localhost:4317"
            - name: OTEL_EXPORTER_OTLP_PROTOCOL
              value: "grpc"
            - name: OTEL_SERVICE_NAME
              value: "<SERVICE>"
            - name: OTEL_RESOURCE_ATTRIBUTES
              value: "service.version=<VERSION>,deployment.environment.name=<ENV>"
        - name: datadog-agent
          image: public.ecr.aws/datadog/agent:latest-full
          env:
            - name: DD_API_KEY
              valueFrom:
                secretKeyRef:
                  name: datadog-secret
                  key: api-key
            - name: DD_SITE
              value: "<DATADOG_SITE>"
            - name: DD_OTELCOLLECTOR_ENABLED
              value: "true"
            - name: DD_OTELCOLLECTOR_INSTALLATION_METHOD
              value: "eks-fargate"
            - name: DD_EKS_FARGATE
              value: "true"
            - name: DD_LOGS_ENABLED
              value: "true"
            - name: DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL
              value: "true"
{{< /code-block >}}

Remplacez les espaces réservés suivants :
- `<SERVICE>` : le nom de votre service.
- `<APP_IMAGE>` : l'image du conteneur de votre application.
- `<VERSION>` : la version de votre service.
- `<ENV>` : votre environnement de déploiement (par exemple, `production`).
- `<DATADOG_SITE>` : votre [site Datadog][5]. Votre site est {{< region-param key="dd_site" code="true" >}}. (Assurez-vous que le {{< ui >}}DATADOG SITE{{< /ui >}} correct est sélectionné sur la droite.)

### Configurer la détection des ressources EKS {#configure-eks-resource-detection}

Le processeur `infraattributes` du collecteur de l'Agent enrichit votre télémétrie avec des tags d'infrastructure EKS lorsque des attributs de ressource Kubernetes sont présents. Ajoutez le détecteur de ressources EKS à votre SDK OpenTelemetry, ou configurez le processeur `resourcedetection` dans la configuration de votre collecteur.

**Utilisation du SDK OpenTelemetry (recommandé)** : ajoutez le détecteur de ressources AWS EKS à votre application. Cela fournit des attributs tels que `cloud.provider`, `cloud.platform`, `k8s.cluster.name` et des métadonnées spécifiques à Fargate.

**Utilisation du processeur `resourcedetection` du collecteur** : si vous contrôlez la configuration du collecteur, ajoutez les détecteurs `eks` et `env` :

{{< code-block lang="yaml" filename="otel-config.yaml" collapsible="true" >}}
processors:
  resourcedetection:
    detectors: [env, eks]
    timeout: 2s
    override: false
{{< /code-block >}}

Ajoutez `resourcedetection` à vos processeurs de pipeline aux côtés de `infraattributes` :

{{< code-block lang="yaml" filename="otel-config.yaml" collapsible="true" >}}
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [resourcedetection, infraattributes]
      exporters: [datadog, datadog/connector]
    metrics:
      receivers: [otlp, datadog/connector]
      processors: [resourcedetection, infraattributes, cumulativetodelta]
      exporters: [datadog]
    logs:
      receivers: [otlp]
      processors: [resourcedetection, infraattributes]
      exporters: [datadog]
{{< /code-block >}}

## Envoyez votre télémétrie à Datadog {#send-your-telemetry-to-datadog}

Pour envoyer vos données de télémétrie à Datadog :

1. [Instrumentez votre application](#instrument-the-application)
2. [Corréler les données d'observabilité](#correlate-observability-data)
3. [Exécuter votre application](#run-the-application)

### Instrumentez l'application {#instrument-the-application}

Instrumentez votre application [en utilisant l'API OpenTelemetry][6].

{{% collapse-content title="Exemple d'application instrumentée avec l'API OpenTelemetry" level="p" %}}
À titre d'exemple, vous pouvez utiliser l'[exemple d'application Calendar][7] qui est déjà instrumenté pour vous. Le code suivant instrumente la méthode [CalendarService.getDate()][8] en utilisant les annotations et l'API OpenTelemetry :
   {{< code-block lang="java" filename="CalendarService.java" disable_copy="true" collapsible="false" >}}
@WithSpan(kind = SpanKind.CLIENT)
public String getDate() {
    Span span = Span.current();
    span.setAttribute("peer.service", "random-date-service");
    ...
}
{{< /code-block >}}
{{% /collapse-content %}}

### Corrélez les données d'observabilité{#correlate-observability-data}

Le [tagging unifié des services][9] relie les données d'observabilité dans Datadog afin que vous puissiez naviguer entre les métriques, les traces et les logs avec des tags cohérents.

Dans les environnements conteneurisés, définissez `env`, `service` et `version` à l'aide des variables d'environnement des attributs de ressource OpenTelemetry. Le collecteur de l'Agent détecte cette configuration de tagging et l'applique aux données qu'il collecte à partir des conteneurs.

Les variables d'environnement `OTEL_SERVICE_NAME` et `OTEL_RESOURCE_ATTRIBUTES` dans le manifeste de déploiement ci-dessus configurent le tagging unifié des services.

### Exécutez l'application {#run-the-application}

Appliquez le manifeste de déploiement mis à jour :

```shell
kubectl apply -f deployment.yaml
```

Une fois les pods mis à jour et en cours d'exécution, le tagging unifié des services est entièrement activé pour vos métriques, traces et logs.

### Valider le déploiement {#validate-the-deployment}

1. Vérifiez que tous les conteneurs du pod sont en cours d'exécution :

   ```shell
   kubectl get pods -l app=<SERVICE>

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

Affichez les métriques du collecteur de l'Agent pour surveiller son bon fonctionnement.

{{< img src="/opentelemetry/embedded_collector/dashboard.png" alt="Affichez les métriques de santé du Collector depuis le dashboard OTel." style="width:100%;" >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.datadoghq.com/free-datadog-trial/
[2]: https://app.datadoghq.com/organization-settings/api-keys/
[3]: https://docs.aws.amazon.com/eks/latest/userguide/fargate-profile.html
[4]: https://kubernetes.io/docs/tasks/tools/#kubectl
[5]: /fr/getting_started/site
[6]: /fr/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
[7]: https://github.com/DataDog/opentelemetry-examples/tree/main/apps/rest-services/java/calendar
[8]: https://github.com/DataDog/opentelemetry-examples/blob/main/apps/rest-services/java/calendar/src/main/java/com/otel/service/CalendarService.java#L27-L48
[9]: /fr/getting_started/tagging/unified_service_tagging