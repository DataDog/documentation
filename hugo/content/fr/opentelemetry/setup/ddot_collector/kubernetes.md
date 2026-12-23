---
aliases:
- /fr/opentelemetry/setup/ddot_collector/install/kubernetes_standalone/
description: Déployez le collecteur DDOT sur Kubernetes avec l'opérateur OpenTelemetry
  ou le chart Helm du collecteur OpenTelemetry, et vérifiez que vos données atteignent
  Datadog.
further_reading:
- link: /opentelemetry/setup/ddot_collector/#opentelemetry-collector-components
  tag: Documentation
  text: Composants du collecteur OpenTelemetry inclus dans le collecteur DDOT
title: Installer le collecteur DDOT sur Kubernetes
---
{{< callout header="faux" btn_hidden="true" >}}
Le collecteur DDOT est en préversion.
{{< /callout >}}

## Présentation {#overview}

Déployez le collecteur Datadog OpenTelemetry (DDOT) sur Kubernetes avec l'opérateur OpenTelemetry ou le chart Helm du collecteur OpenTelemetry. Une fois l'installation terminée, un collecteur s'exécute sur chaque nœud, reçoit l'OTLP de vos applications et envoie votre télémétrie à Datadog. Datadog recommande également d'[ajouter le Datadog Agent](#install-the-core-datadog-agent-alongside-ddot).

Pour installer le collecteur et instrumenter une application avec le script d'installation de Datadog, consultez le [guide de démarrage rapide Kubernetes][73].

Vous exécutez déjà le collecteur OpenTelemetry amont ? Pour passer au collecteur DDOT en modifiant son image, consultez [Migrer vers le collecteur DDOT][72].

## Prérequis {#requirements}

**Compte Datadog** :
1. [Créez un compte Datadog][1] si vous n'en avez pas.
1. Trouvez ou créez votre [clé Datadog API][2].

**Logiciel** :
- Un cluster Kubernetes (v1.29+)
- [Helm (v4+)][54]
- [kubectl][5]

**Politique de cluster** : Le collecteur publie ses ports OTLP sur chaque nœud avec `hostPort`, et la collecte des logs de conteneurs lit les fichiers du nœud avec des volumes `hostPath`. Le [standard de sécurité des pods de base][70] de Kubernetes n'autorise ni l'un ni l'autre, exécutez donc le collecteur dans un namespace qui les autorise.

**Réseau** : Les pods d'application atteignent le collecteur sur ces ports :

| Protocole | Transport | Port |
|:---------|:----------|-----:|
| gRPC     | TCP       | 4317 |
| HTTP     | TCP       | 4318 |

## Installer le collecteur DDOT {#install-the-ddot-collector}

Les commandes de ce guide utilisent votre namespace actuel. Créez le collecteur et son secret de clé d'API dans le même namespace. cert-manager, si vous l'installez, est déployé dans son propre namespace `cert-manager`.

### Choisir une méthode d'installation {#choose-an-installation-method}

Choisissez l'une de ces méthodes d'installation :

- [OpenTelemetry Operator][55] : Gère le collecteur en tant que ressource Kubernetes et le maintient en cours d'exécution tel que vous l'avez déclaré. L'Operator peut également injecter des SDK dans vos pods.
- [Chart Helm][4] : Installe le collecteur à partir d'un fichier de valeurs, sans l'Operator.

{{< tabs >}}
{{% tab "Opérateur" %}}
### Installez l'opérateur OpenTelemetry {#install-the-opentelemetry-operator}

L'installation par défaut de l'OpenTelemetry Operator utilise [cert-manager][64] pour gérer le certificat TLS du webhook d'admission de l'Operator. Si cert-manager n'est pas installé dans votre cluster, installez-le :

```shell
helm repo add jetstack https://charts.jetstack.io
helm repo update
helm install cert-manager jetstack/cert-manager --version v1.21.3 \
     --namespace cert-manager --create-namespace \
     --set crds.enabled=true --wait
```

Installez l'OpenTelemetry Operator avec le [chart Helm OpenTelemetry Operator][1] :

```shell
helm repo add open-telemetry https://open-telemetry.github.io/opentelemetry-helm-charts
helm repo update
helm install opentelemetry-operator open-telemetry/opentelemetry-operator   \
     --version {{< version key="otel_operator_chart_version" >}}                                                      \
     --set "manager.createRbacPermissions=true"                             \
     --set "manager.collectorImage.repository=datadog/ddot-collector"       \
     --set "manager.collectorImage.tag={{< version key="ddot_version" >}}"
```

{{% site-region region="gov,gov2" %}}
<div class="alert alert-info">
Pour FED, définissez le tag sur <code>{{% version key="ddot_version" %}}-fips</code> pour utiliser l'image DDOT conforme FIPS.
Consultez <a href="/agent/configuration/fips-compliance/">la conformité FIPS</a>.
</div>
{{% /site-region %}}

Attendez que l'Operator soit prêt avant de continuer :

```shell
kubectl rollout status deployment/opentelemetry-operator --timeout=5m
```

[1]: https://github.com/open-telemetry/opentelemetry-helm-charts/blob/main/charts/opentelemetry-operator/README.md
[64]: https://cert-manager.io/docs/installation/
{{% /tab %}}
{{% tab "Helm" %}}
### Ajoutez le dépôt Helm OpenTelemetry {#add-the-opentelemetry-helm-repository}

Ajoutez le dépôt Helm OpenTelemetry :

```shell
helm repo add open-telemetry https://open-telemetry.github.io/opentelemetry-helm-charts
helm repo update
```

{{% /tab %}}
{{< /tabs >}}

### Stocker votre clé d'API Datadog {#store-your-datadog-api-key}

1. Obtenez la [clé d'API][2] Datadog.
1. Confirmez que le **SITE DATADOG** sélectionné à droite (Valeur actuelle : **{{< region-param key="dd_site_name" >}}**) correspond à votre [site Datadog][52].
1. Stockez la clé d'API en tant que secret Kubernetes :
   ```shell
   kubectl create secret generic datadog-secret \
     --from-literal api-key=<DD_API_KEY>        \
     --from-literal site={{< region-param key="dd_site" >}}
   ```
   Replace `<DD_API_KEY>` with your Datadog API key.

### Configure the Collector 

Set `DD_HOSTNAME` so that each node reports a consistent hostname. The Operator example on this page builds it from the `K8S_NODE_NAME` and `K8S_CLUSTER_NAME` variables:

```yaml
- name: K8S_CLUSTER_NAME
  value: <CLUSTER_NAME>
- name: K8S_NODE_NAME
  valueFrom:
    fieldRef:
      fieldPath: spec.nodeName
- name: DD_HOSTNAME
  value: $(K8S_NODE_NAME)-$(K8S_CLUSTER_NAME)
```

Keep `K8S_CLUSTER_NAME` and `K8S_NODE_NAME` above `DD_HOSTNAME`, because Kubernetes expands variable references only from variables defined earlier in the list. The Collector Helm chart already defines `OTEL_K8S_NODE_NAME` before your `extraEnvs`, so the Helm example sets `DD_HOSTNAME` to `$(OTEL_K8S_NODE_NAME)-$(K8S_CLUSTER_NAME)` without defining a node name variable. Replace `<CLUSTER_NAME>` with your cluster's name. Datadog uses the same `<NODE_NAME>-<CLUSTER_NAME>` name for the node's Kubernetes metrics, so each node appears as one host.

{{< tabs >}}
{{% tab "Opérateur" %}}
Après avoir déployé l'opérateur OTel, créez la ressource `OpenTelemetryCollector` qui déclenche le déploiement du collecteur.

1. Utilisez le fichier `node-collector.yaml` pour spécifier votre configuration de daemonset `OpenTelemetryCollector` :

{{< code-block lang="yaml" filename="node-collector.yaml" collapsible="true" >}}
apiVersion: opentelemetry.io/v1beta1
kind: OpenTelemetryCollector
metadata:
  name: node-collector
spec:
  # Deploy 1 instance per node, that will collect telemetry from that node's pods
  mode: daemonset
  config:
    exporters:
      datadog:
        api:
          key: ${env:DD_API_KEY}
          site: ${env:DD_SITE}
        sending_queue:
          batch:
            flush_timeout: 10s
    extensions:
      datadog:
        api:
          key: ${env:DD_API_KEY}
          site: ${env:DD_SITE}
        deployment_type: daemonset
        hostname: ${env:DD_HOSTNAME}
    service:
      telemetry:
        resource:
          k8s.cluster.name: ${env:K8S_CLUSTER_NAME}
      extensions: ['datadog']
  env:
    - name: DD_API_KEY
      valueFrom:
        secretKeyRef:
          key: api-key
          name: datadog-secret
    - name: DD_SITE
      valueFrom:
        secretKeyRef:
          key: site
          name: datadog-secret
    - name: DD_OTELCOLLECTOR_CONVERTER_FEATURES
      value: datadog,ddflare,pprof,zpages,prometheus,infraattributes
    - name: K8S_CLUSTER_NAME
      value: <CLUSTER_NAME>
    - name: K8S_NODE_NAME
      valueFrom:
        fieldRef:
          fieldPath: spec.nodeName
    - name: DD_HOSTNAME
      value: $(K8S_NODE_NAME)-$(K8S_CLUSTER_NAME)
{{< /code-block >}}

Remplacez `<CLUSTER_NAME>` par le nom de votre cluster.

L'[extension Datadog][74] signale le collecteur à Fleet Automation. Son `hostname` correspond à `DD_HOSTNAME`, de sorte que le collecteur et sa télémétrie apparaissent sous le même host.

Cette configuration envoie la télémétrie avec l'exportateur Datadog, ce que Datadog recommande pour le collecteur DDOT. Pour conserver un pipeline HTTP OTLP existant, consultez [Migrer vers le collecteur DDOT](/opentelemetry/migrate/upstream_to_ddot_collector/).

2. Ajoutez un récepteur OTLP, le connecteur Datadog et le processeur cluster-name, et définissez un pipeline pour chaque signal. Publiez les ports OTLP sur le nœud avec `hostPort` afin que les pods d'application puissent atteindre l'instance du collecteur s'exécutant sur le même nœud.

Le connecteur Datadog calcule les métriques de trace APM à partir de vos traces. Datadog a besoin de ces métriques pour afficher les requêtes, les erreurs et la latence de votre service. Le processeur `resource/add-cluster-name` ajoute `k8s.cluster.name` à toute la télémétrie, que Datadog associe au tag `kube_cluster_name`.

{{< code-block lang="yaml" filename="node-collector.yaml" collapsible="true" >}}
# [...]
spec:
  # [...]
  # Publish the OTLP ports on the node's network interface
  ports:
    - name: otlp-grpc
      port: 4317
      protocol: TCP
      hostPort: 4317
    - name: otlp-http
      port: 4318
      protocol: TCP
      hostPort: 4318
  config:
    receivers:
      otlp:
        protocols:
          grpc:
            endpoint: 0.0.0.0:4317
          http:
            endpoint: 0.0.0.0:4318
    processors:
      infraattributes:
        cardinality: 2
      resource/add-cluster-name:
        attributes:
          - key: k8s.cluster.name
            value: ${env:K8S_CLUSTER_NAME}
            action: upsert
    connectors:
      datadog/connector:
        traces:
          compute_top_level_by_span_kind: true
          peer_tags_aggregation: true
          compute_stats_by_span_kind: true
    # [...]
    service:
      # [...]
      pipelines:
        logs:
          receivers: ['otlp']
          processors: ['resource/add-cluster-name', 'infraattributes']
          exporters: ['datadog']
        metrics:
          receivers: ['otlp', 'datadog/connector']
          processors: ['resource/add-cluster-name', 'infraattributes']
          exporters: ['datadog']
        traces:
          receivers: ['otlp']
          processors: ['resource/add-cluster-name', 'infraattributes']
          exporters: ['datadog', 'datadog/connector']
{{< /code-block >}}

3. (Facultatif) Collectez les métriques du host et de kubelet, puis ajoutez un contrôle d'état :

<div class="alert alert-warning">Les métriques du host et de kubelet envoient plus de données à Datadog et peuvent augmenter votre facture. Consultez la <a href="https://www.datadoghq.com/pricing/">page de tarification</a>.</div>

{{< code-block lang="yaml" filename="node-collector.yaml" collapsible="true" >}}
spec:
  config:
    receivers:
      host_metrics:
        collection_interval: 15s
        scrapers:
          cpu: {}
          load: {}
          memory: {}
          network: {}
          disk: {}
      kubelet_stats:
        auth_type: serviceAccount
        collection_interval: 15s
        endpoint: ${env:K8S_NODE_NAME}:10250
        node: ${env:K8S_NODE_NAME}
        metric_groups:
          - pod
          - container
          - volume
    extensions:
      health_check:
        endpoint: "${env:K8S_POD_IP}:13133"
    # [...]
    service:
      # [...]
      # datadog is declared in step 1
      extensions: ['datadog', 'health_check']
      pipelines:
        metrics:
          receivers: ['host_metrics', 'otlp', 'kubelet_stats', 'datadog/connector']
          # [...]
  env:
    # [...]
    - name: K8S_POD_IP
      valueFrom:
        fieldRef:
          apiVersion: v1
          fieldPath: status.podIP
    # K8S_NODE_NAME is defined in step 1
{{< /code-block >}}

4. (Facultatif) Collectez les logs des conteneurs à partir du système de fichiers du nœud :

<div class="alert alert-warning">Les logs de conteneur envoient plus de données à Datadog et peuvent augmenter votre facture. Consultez la <a href="https://www.datadoghq.com/pricing/">page de tarification</a>.</div>

Le récepteur `filelog` lit les logs des conteneurs à partir du nœud. Comme l'Opérateur ne monte pas automatiquement les chemins des hosts, ajoutez les répertoires de logs en tant que volumes en lecture seule :

{{< code-block lang="yaml" filename="node-collector.yaml" collapsible="true" >}}
spec:
  config:
    receivers:
      filelog:
        include:
          - /var/log/pods/*/*/*.log
        # Exclude the Collector's own logs to avoid a feedback loop
        exclude:
          - /var/log/pods/*_node-collector-collector-*_*/otc-container/*.log
        start_at: end
        include_file_path: true
        include_file_name: false
        retry_on_failure:
          enabled: true
        operators:
          - id: container-parser
            type: container
            max_log_size: 102400
    # [...]
    service:
      # [...]
      pipelines:
        logs:
          receivers: ['otlp', 'filelog']
          # [...]
  # Mount the node's log directories into the Collector pod (read-only)
  volumes:
    - name: varlogpods
      hostPath:
        path: /var/log/pods
    - name: varlibdockercontainers
      hostPath:
        path: /var/lib/docker/containers
  volumeMounts:
    - name: varlogpods
      mountPath: /var/log/pods
      readOnly: true
    - name: varlibdockercontainers
      mountPath: /var/lib/docker/containers
      readOnly: true
{{< /code-block >}}

{{% collapse-content title="Compléter node-collector.yaml avec les métriques du host, les métriques de kubelet et les logs de conteneur facultatifs" level="p" %}}
Votre fichier `node-collector.yaml` devrait ressembler à ceci :
{{< code-block lang="yaml" filename="node-collector.yaml" collapsible="false" >}}
apiVersion: opentelemetry.io/v1beta1
kind: OpenTelemetryCollector
metadata:
  name: node-collector
spec:
  # Deploy 1 instance per node, that will collect telemetry from that node's pods
  mode: daemonset
  # Publish the OTLP ports on the node's network interface
  ports:
    - name: otlp-grpc
      port: 4317
      protocol: TCP
      hostPort: 4317
    - name: otlp-http
      port: 4318
      protocol: TCP
      hostPort: 4318
  config:
    receivers:
      otlp:
        protocols:
          grpc:
            endpoint: 0.0.0.0:4317
          http:
            endpoint: 0.0.0.0:4318
      host_metrics:
        collection_interval: 15s
        scrapers:
          cpu: {}
          load: {}
          memory: {}
          network: {}
          disk: {}
      kubelet_stats:
        auth_type: serviceAccount
        collection_interval: 15s
        endpoint: ${env:K8S_NODE_NAME}:10250
        node: ${env:K8S_NODE_NAME}
        metric_groups:
          - pod
          - container
          - volume
      filelog:
        include:
          - /var/log/pods/*/*/*.log
        exclude:
          - /var/log/pods/*_node-collector-collector-*_*/otc-container/*.log
        start_at: end
        include_file_path: true
        include_file_name: false
        retry_on_failure:
          enabled: true
        operators:
          - id: container-parser
            type: container
            max_log_size: 102400
    processors:
      infraattributes:
        cardinality: 2
      resource/add-cluster-name:
        attributes:
          - key: k8s.cluster.name
            value: ${env:K8S_CLUSTER_NAME}
            action: upsert
    connectors:
      datadog/connector:
        traces:
          compute_top_level_by_span_kind: true
          peer_tags_aggregation: true
          compute_stats_by_span_kind: true
    exporters:
      datadog:
        api:
          key: ${env:DD_API_KEY}
          site: ${env:DD_SITE}
        sending_queue:
          batch:
            flush_timeout: 10s
    extensions:
      datadog:
        api:
          key: ${env:DD_API_KEY}
          site: ${env:DD_SITE}
        deployment_type: daemonset
        hostname: ${env:DD_HOSTNAME}
      health_check:
        endpoint: "${env:K8S_POD_IP}:13133"
    service:
      telemetry:
        resource:
          k8s.cluster.name: ${env:K8S_CLUSTER_NAME}
      extensions: ['datadog', 'health_check']
      pipelines:
        logs:
          receivers: ['otlp', 'filelog']
          processors: ['resource/add-cluster-name', 'infraattributes']
          exporters: ['datadog']
        metrics:
          receivers: ['host_metrics', 'otlp', 'kubelet_stats', 'datadog/connector']
          processors: ['resource/add-cluster-name', 'infraattributes']
          exporters: ['datadog']
        traces:
          receivers: ['otlp']
          processors: ['resource/add-cluster-name', 'infraattributes']
          exporters: ['datadog', 'datadog/connector']
  env:
    - name: DD_API_KEY
      valueFrom:
        secretKeyRef:
          key: api-key
          name: datadog-secret
    - name: DD_SITE
      valueFrom:
        secretKeyRef:
          key: site
          name: datadog-secret
    - name: DD_OTELCOLLECTOR_CONVERTER_FEATURES
      value: datadog,ddflare,pprof,zpages,prometheus,infraattributes
    - name: K8S_CLUSTER_NAME
      value: <CLUSTER_NAME>
    - name: K8S_NODE_NAME
      valueFrom:
        fieldRef:
          fieldPath: spec.nodeName
    - name: DD_HOSTNAME
      value: $(K8S_NODE_NAME)-$(K8S_CLUSTER_NAME)
    - name: K8S_POD_IP
      valueFrom:
        fieldRef:
          apiVersion: v1
          fieldPath: status.podIP
  # Mount the node's log directories for the filelog receiver (read-only)
  volumes:
    - name: varlogpods
      hostPath:
        path: /var/log/pods
    - name: varlibdockercontainers
      hostPath:
        path: /var/lib/docker/containers
  volumeMounts:
    - name: varlogpods
      mountPath: /var/log/pods
      readOnly: true
    - name: varlibdockercontainers
      mountPath: /var/lib/docker/containers
      readOnly: true
{{< /code-block >}}

Remplacez `<CLUSTER_NAME>` par le nom de votre cluster.

{{% /collapse-content %}}

[74]: /fr/opentelemetry/integrations/datadog_extension/

{{% /tab %}}
{{% tab "Helm" %}}
Utilisez un fichier YAML pour spécifier les paramètres du chart Helm pour le [Collector chart][1].

1. Créez un fichier `node-collector-values.yaml` vide :

```shell
touch node-collector-values.yaml
```

<div class="alert alert-info">Les paramètres non spécifiés utilisent les valeurs par défaut de <a href="https://github.com/open-telemetry/opentelemetry-helm-charts/blob/main/charts/opentelemetry-collector/values.yaml">values.yaml</a>.</div>

2. Choisissez le mode daemonset et utilisez DDOT comme collector :

{{< code-block lang="yaml" filename="node-collector-values.yaml" collapsible="true" >}}
mode: daemonset
image:
  repository: datadog/ddot-collector
  tag: {{< version key="ddot_version" >}}
ports:
  jaeger-compact:
    enabled: false
  jaeger-grpc:
    enabled: false
  jaeger-thrift:
    enabled: false
  zipkin:
    enabled: false
{{< /code-block >}}

{{% site-region region="gov,gov2" %}}
<div class="alert alert-info">Pour FED, définissez <code>tag: {{% version key="ddot_version" %}}-fips</code> pour utiliser l'image DDOT conforme FIPS. Consultez <a href="/agent/configuration/fips-compliance/">la conformité FIPS</a>.</div>
{{% /site-region %}}

<div class="alert alert-info">Le Helm chart du Collector publie les ports OTLP sur chaque nœud par défaut (<code>hostPort: 4317</code> pour gRPC et <code>hostPort: 4318</code> pour HTTP), afin que les pods d'application puissent atteindre l'instance du Collector s'exécutant sur le même nœud. Consultez <a href="#instrument-your-application">Instrumenter votre application</a>.</div>

3. Configurez l'exportateur Datadog et le secret de la clé d'API :

{{< code-block lang="yaml" filename="node-collector-values.yaml" collapsible="true" >}}
config:
  exporters:
    datadog:
      api:
        key: ${env:DD_API_KEY}
        site: ${env:DD_SITE}
      sending_queue:
        batch:
          flush_timeout: 10s
  extensions:
    datadog:
      api:
        key: ${env:DD_API_KEY}
        site: ${env:DD_SITE}
      deployment_type: daemonset
      hostname: ${env:DD_HOSTNAME}
  service:
    # Keep the chart's default health_check extension
    extensions: ['health_check', 'datadog']
extraEnvs:
  - name: DD_API_KEY
    valueFrom:
      secretKeyRef:
        key: api-key
        name: datadog-secret
  - name: DD_SITE
    valueFrom:
      secretKeyRef:
        key: site
        name: datadog-secret
  - name: DD_OTELCOLLECTOR_CONVERTER_FEATURES
    value: datadog,ddflare,pprof,zpages,prometheus,infraattributes
  - name: K8S_CLUSTER_NAME
    value: <CLUSTER_NAME>
  # The chart defines OTEL_K8S_NODE_NAME before extraEnvs
  - name: DD_HOSTNAME
    value: $(OTEL_K8S_NODE_NAME)-$(K8S_CLUSTER_NAME)
{{< /code-block >}}

Cette configuration envoie la télémétrie avec l'exportateur Datadog, ce que Datadog recommande pour le collecteur DDOT. Pour conserver un pipeline OTLP HTTP existant, consultez [Migrer vers le collecteur DDOT](/opentelemetry/migrate/upstream_to_ddot_collector/).

Remplacez `<CLUSTER_NAME>` par le nom de votre cluster.

4. (Facultatif) Collectez les métriques du host, les métriques de kubelet et les logs de conteneur avec les préréglages du chart :

<div class="alert alert-warning">Les métriques du host, les métriques de kubelet et les logs de conteneur envoient plus de données à Datadog et peuvent augmenter votre facture. Consultez la <a href="https://www.datadoghq.com/pricing/">page de tarification</a>.</div>

{{< code-block lang="yaml" filename="node-collector-values.yaml" collapsible="true" >}}
presets:
  hostMetrics:
    enabled: true
  kubeletMetrics:
    enabled: true
  logsCollection:
    enabled: true
    includeCollectorLogs: false
{{< /code-block >}}

5. Définissez des pipelines pour les signaux souhaités, avec un récepteur OTLP :

{{< code-block lang="yaml" filename="node-collector-values.yaml" collapsible="true" >}}
config:
  # [...]
  receivers:
    otlp:
      protocols:
        grpc:
          endpoint: 0.0.0.0:4317
        http:
          endpoint: 0.0.0.0:4318
  service:
    pipelines:
      logs:
        receivers: ['otlp']
        exporters: ['datadog']
      metrics:
        receivers: ['otlp']
        exporters: ['datadog']
      traces:
        receivers: ['otlp']
        exporters: ['datadog']
    telemetry:
      resource:
        k8s.cluster.name: ${env:K8S_CLUSTER_NAME}
{{< /code-block >}}

6. Ajoutez le connecteur Datadog et le processeur cluster-name aux pipelines.

Le connecteur Datadog calcule les métriques de trace APM à partir de vos traces. Datadog a besoin de ces métriques pour afficher les requêtes, les erreurs et la latence de votre service. Le processeur `resource/add-cluster-name` ajoute `k8s.cluster.name` à toute la télémétrie, que Datadog associe au tag `kube_cluster_name`.

{{< code-block lang="yaml" filename="node-collector-values.yaml" collapsible="true" >}}
config:
  # [...]
  processors:
    infraattributes:
      cardinality: 2
    resource/add-cluster-name:
      attributes:
        - key: k8s.cluster.name
          value: ${env:K8S_CLUSTER_NAME}
          action: upsert
  connectors:
    datadog/connector:
      traces:
        compute_top_level_by_span_kind: true
        peer_tags_aggregation: true
        compute_stats_by_span_kind: true
  service:
    pipelines:
      logs:
        # [...]
        processors: ['resource/add-cluster-name', 'infraattributes']
      metrics:
        receivers: ['otlp', 'datadog/connector']
        processors: ['resource/add-cluster-name', 'infraattributes']
        # [...]
      traces:
        # [...]
        processors: ['resource/add-cluster-name', 'infraattributes']
        exporters: ['datadog', 'datadog/connector']
{{< /code-block >}}

{{% collapse-content title="Compléter node-collector-values.yaml avec les métriques du host, les métriques de kubelet et les logs de conteneur facultatifs" level="p" %}}
Votre fichier `node-collector-values.yaml` devrait ressembler à ceci :
{{< code-block lang="yaml" filename="node-collector-values.yaml" collapsible="false" >}}
mode: daemonset
image:
  repository: datadog/ddot-collector
  tag: {{< version key="ddot_version" >}}
presets:
  hostMetrics: # Add an hostmetrics receiver to the metrics pipeline
    enabled: true
  kubeletMetrics: # Add a kubeletstats receiver to the metrics pipeline
    enabled: true
  logsCollection: # Add a filelog receiver to the logs pipeline
    enabled: true
    includeCollectorLogs: false
config:
  connectors:
    datadog/connector:
      traces:
        compute_top_level_by_span_kind: true
        peer_tags_aggregation: true
        compute_stats_by_span_kind: true
  exporters:
    datadog:
      api:
        key: ${env:DD_API_KEY}
        site: ${env:DD_SITE}
      sending_queue:
        batch:
          flush_timeout: 10s
  extensions:
    datadog:
      api:
        key: ${env:DD_API_KEY}
        site: ${env:DD_SITE}
      deployment_type: daemonset
      hostname: ${env:DD_HOSTNAME}
  processors:
    infraattributes:
      cardinality: 2
    resource/add-cluster-name:
      attributes:
        - key: k8s.cluster.name
          value: ${env:K8S_CLUSTER_NAME}
          action: upsert
  receivers:
    otlp:
      protocols:
        grpc:
          endpoint: 0.0.0.0:4317
        http:
          endpoint: 0.0.0.0:4318
  service:
    extensions:
      - health_check
      - datadog
    pipelines:
      logs:
        receivers:
          - otlp
        processors:
          - resource/add-cluster-name
          - infraattributes
        exporters:
          - datadog
      metrics:
        receivers:
          - otlp
          - datadog/connector
        processors:
          - resource/add-cluster-name
          - infraattributes
        exporters:
          - datadog
      traces:
        receivers:
          - otlp
        processors:
          - resource/add-cluster-name
          - infraattributes
        exporters:
          - datadog
          - datadog/connector
    telemetry:
      resource:
        k8s.cluster.name: ${env:K8S_CLUSTER_NAME}
extraEnvs:
  - name: DD_API_KEY
    valueFrom:
      secretKeyRef:
        key: api-key
        name: datadog-secret
  - name: DD_SITE
    valueFrom:
      secretKeyRef:
        key: site
        name: datadog-secret
  - name: DD_OTELCOLLECTOR_CONVERTER_FEATURES
    value: datadog,ddflare,pprof,zpages,prometheus,infraattributes
  - name: K8S_CLUSTER_NAME
    value: <CLUSTER_NAME>
  # The chart defines OTEL_K8S_NODE_NAME before extraEnvs
  - name: DD_HOSTNAME
    value: $(OTEL_K8S_NODE_NAME)-$(K8S_CLUSTER_NAME)
ports:
  jaeger-compact:
    enabled: false
  jaeger-grpc:
    enabled: false
  jaeger-thrift:
    enabled: false
  zipkin:
    enabled: false
{{< /code-block >}}

{{% /collapse-content %}}

[1]: https://github.com/open-telemetry/opentelemetry-helm-charts/blob/main/charts/opentelemetry-collector/README.md
{{% /tab %}}
{{< /tabs >}}

### Déployer le Collector {#deploy-the-collector}

{{< tabs >}}
{{% tab "Opérateur" %}}
Appliquez le fichier `node-collector.yaml` pour créer la ressource `OpenTelemetryCollector`. Le Datadog Operator déploie le Collector en tant que DaemonSet, en exécutant une instance par nœud :

```shell
kubectl apply -f node-collector.yaml
```

Attendez que le collecteur s'exécute sur chaque nœud :

```shell
kubectl rollout status daemonset/node-collector-collector --timeout=5m
```
{{% /tab %}}
{{% tab "Helm" %}}
Installez le Helm chart OpenTelemetry Collector avec votre fichier de valeurs :

```shell
helm install node-collector open-telemetry/opentelemetry-collector --version {{< version key="otel_collector_chart_version" >}} -f node-collector-values.yaml
```

Attendez que le collecteur s'exécute sur chaque nœud :

```shell
kubectl rollout status daemonset/node-collector-opentelemetry-collector-agent --timeout=5m
```

Pour appliquer des modifications ultérieures, exécutez `helm upgrade node-collector open-telemetry/opentelemetry-collector --version {{% version key="otel_collector_chart_version" %}} -f node-collector-values.yaml`.
{{% /tab %}}
{{< /tabs >}}

## Instrumentez votre application {#instrument-your-application}

Instrumentez votre application avec un SDK DDOT ou un SDK OpenTelemetry amont. Chacun des deux envoie les données OTLP au collecteur sur le nœud de l'application, qui expose les ports OTLP sur le nœud.

### SDK DDOT {#ddot-sdk}

Configurez le SDK DDOT pour votre langage, comme décrit dans [Activer l'exportation OTLP et la sémantique OpenTelemetry][66]. Définissez `OTEL_EXPORTER_OTLP_ENDPOINT` sur le collecteur sur le nœud, comme dans l'exemple [SDK OpenTelemetry amont](#upstream-opentelemetry-sdk). Passez ensuite à [Vérifier la configuration](#verify-the-setup).

### SDK OpenTelemetry amont {#upstream-opentelemetry-sdk}

Instrumentez votre application avec un [SDK OpenTelemetry amont][12]. Ajoutez ces variables à la liste `env` de votre conteneur d'application. Si votre application définit déjà `OTEL_EXPORTER_OTLP_ENDPOINT`, mettez  à jour pour qu'il pointe vers ce collecteur. Les variables envoient OTLP via HTTP au collecteur sur le nœud, et définissent les tags `service`, `env` et `version` sur vos données :

{{< code-block lang="yaml" filename="deployment.yaml" collapsible="true" >}}
env:
  - name: HOST_IP
    valueFrom:
      fieldRef:
        fieldPath: status.hostIP
  - name: OTEL_EXPORTER_OTLP_ENDPOINT
    value: 'http://$(HOST_IP):4318'
  - name: OTEL_EXPORTER_OTLP_PROTOCOL
    value: 'http/protobuf'
  - name: OTEL_SERVICE_NAME
    value: '<SERVICE>'
  - name: OTEL_RESOURCE_ATTRIBUTES
    value: 'service.version=<VERSION>,deployment.environment.name=<ENV>'
{{< /code-block >}}

Remplacez `<SERVICE>`, `<VERSION>` et `<ENV>` par le nom de votre service, sa version et son environnement. Pour envoyer OTLP via gRPC à la place, utilisez le port `4317` et définissez `OTEL_EXPORTER_OTLP_PROTOCOL` sur `grpc`. Redéployez votre application pour appliquer les changements.

Pour savoir comment Datadog utilise ces tags, consultez [Unified service tagging][14].

## Vérifiez la configuration {#verify-the-setup}

Si les pods du Collector ne sont pas en cours d'exécution, consultez [Dépannage](#troubleshooting).

Une fois que votre application envoie des données de télémétrie, vérifiez leur présence dans Datadog. Les données peuvent mettre jusqu'à cinq minutes à apparaître. Remplacez `<SERVICE>`, `<ENV>` et `<CLUSTER_NAME>` par les valeurs de votre configuration.

| Vérifier | Où regarder | Ce que vous voyez |
|---|---|---|
| Services | [Catalog][58] : définissez l'environnement sur `<ENV>` et recherchez `<SERVICE>`. | La page de service, avec les requêtes, les erreurs et la latence. |
| Traces | [Trace Explorer][59] : recherchez `service:<SERVICE> env:<ENV>`. | Les traces de votre service. |
| Hosts | [Host List][60] | Chaque nœud, en tant que `<NODE_NAME>-<CLUSTER_NAME>`. Avec `DD_HOSTNAME` défini comme dans l'exemple de configuration et sans Datadog Agent sur le nœud, chaque nœud apparaît une fois. |
| Métriques | [Metrics Explorer][61] : affichez le graphique de `avg:k8s.pod.cpu.usage{kube_cluster_name:<CLUSTER_NAME>}`. | Si vous avez activé les métriques kubelet (le récepteur `kubelet_stats` ou le préréglage `kubeletMetrics`) : utilisation du processeur par les pods de votre cluster. |
| Logs de votre application | [Log Explorer][62] : recherchez `service:<SERVICE> env:<ENV>`. | Si votre application envoie des logs via OTLP : les logs de votre service. |
| Logs de conteneur | [Log Explorer][62] : recherchez `kube_namespace:<NAMESPACE>`, où `<NAMESPACE>` est l'espace de noms de votre application. | Si vous avez activé la collecte des logs de conteneur (le récepteur `filelog` ou le préréglage `logsCollection`) : les logs des conteneurs dans cet espace de noms. Avec les configurations d'exemple, ces logs ne possèdent pas les tags `service` et `env`. |

## Ajouter le Datadog Agent (recommandé) {#install-the-core-datadog-agent-alongside-ddot}

Datadog recommande d'exécuter le Datadog Agent parallèlement au DDOT Collector. Certaines fonctionnalités Datadog en ont besoin. Pour savoir lesquelles, consultez [Feature Compatibility][68]. Pour ajouter le Datadog Agent, installez-le séparément avec le [Datadog Operator][57].

Le DDOT Collector collecte déjà certaines des données que le Datadog Agent peut collecter, et il utilise des ports hôtes sur chaque nœud. Avant de déployer le Datadog Agent, vérifiez ces paramètres dans la ressource `DatadogAgent` :

- **Logs de conteneur** : si le collecteur collecte les logs de conteneur, comme dans les exemples de configuration, laissez la collecte des logs de conteneur désactivée dans le Datadog Agent. Si les deux les collectent, Datadog reçoit chaque log de conteneur deux fois et vous payez pour les deux copies. Pour collecter les logs de conteneur avec le Datadog Agent à la place, supprimez le récepteur `filelog` (OpenTelemetry Operator) ou désactivez le préréglage `logsCollection` (Helm).
- **Ports OTLP** : n'activez pas l'endpoint OTLP du Datadog Agent ni le collecteur de l'Agent sur les ports hôtes `4317` ou `4318`. Le DDOT Collector utilise ces ports hôtes sur chaque nœud. Kubernetes ne peut pas planifier deux pods qui utilisent le même port de host sur un nœud, le pod du Datadog Agent reste donc `Pending`.
- **Nom du cluster** : définissez `spec.global.clusterName` sur le même `<CLUSTER_NAME>` que celui que vous utilisez pour le Collector. Lorsqu'un nom de cluster est défini, le Datadog Agent rapporte `<NODE_NAME>-<CLUSTER_NAME>` comme alias de host pour le nœud. C'est le même nom de host que celui utilisé par le collecteur.

Par défaut, le chart Helm du Datadog Operator surveille les ressources `DatadogAgent` uniquement dans l'espace de nommage où le Datadog Operator est installé (`watchNamespaces: []`). Vous pouvez créer la ressource `DatadogAgent` dans un espace de nommage différent, par exemple pour la séparer de la ressource `OpenTelemetryCollector`. Si vous le faites, définissez `watchNamespaces` pour lister les deux espaces de nommage. La liste remplace la valeur par défaut, incluez donc l'espace de nommage du Datadog Operator :

```shell
helm upgrade datadog-operator datadog/datadog-operator \
  -n <DATADOG_OPERATOR_NAMESPACE> \
  --reuse-values \
  --set 'watchNamespaces={<DATADOG_OPERATOR_NAMESPACE>,<DATADOG_AGENT_NAMESPACE>}'
```

Si le Datadog Operator ne surveille pas l'espace de nommage où vous créez la ressource `DatadogAgent`, il ignore la ressource.

## Dépannage {#troubleshooting}

### L'installation d'OpenTelemetry Operator échoue avec `no matches for kind "Certificate"` {#the-opentelemetry-operator-install-fails-with-no-matches-for-kind-certificate}

Vérifiez que cert-manager et ses définitions de ressources personnalisées sont installés. Installez ensuite à nouveau OpenTelemetry Operator.

### `kubectl apply -f node-collector.yaml` échoue avec `failed calling webhook` {#kubectl-apply-f-node-collectoryaml-fails-with-failed-calling-webhook}

Vérifiez qu'OpenTelemetry Operator est prêt avec `kubectl rollout status deployment/opentelemetry-operator --timeout=5m`, puis appliquez à nouveau le fichier. Si cela échoue toujours, vérifiez le certificat du webhook d'OpenTelemetry Operator et le chemin réseau vers le webhook.

### Le pod d'OpenTelemetry Collector affiche `CreateContainerConfigError` {#the-opentelemetry-collector-pod-shows-createcontainerconfigerror}

Cette erreur signifie généralement qu'OpenTelemetry Collector ne peut pas lire son secret de clé d'API. Vérifiez que `datadog-secret` existe dans le même espace de noms que le collecteur, avec les clés `api-key` et `site` :

```shell
kubectl describe secret datadog-secret
```

### Le pod du collecteur OpenTelemetry se termine avec `unable to reliably determine the host name` {#the-opentelemetry-collector-pod-exits-with-unable-to-reliably-determine-the-host-name}

Vérifiez que `DD_HOSTNAME` est défini, comme décrit dans [Configurer le Collector](#configure-the-collector). Le collecteur se termine avec cette erreur lorsqu'il ne peut pas détecter de nom de host, par exemple sur un nœud sans métadonnées de fournisseur cloud.

### Aucune donnée dans Datadog {#no-data-in-datadog}

Recherchez les erreurs d'exportation dans les logs du collecteur. Une `403` signifie généralement que la clé d'API ou le site est incorrect. Remplacez `<DAEMONSET_NAME>` par `node-collector-collector` pour l'opérateur, ou `node-collector-opentelemetry-collector-agent` pour Helm :

```shell
kubectl logs daemonset/<DAEMONSET_NAME> | grep -iE "403|forbidden|exporting failed"
```

## Désinstallez {#uninstall}

Supprimez le collecteur et les composants que vous avez installés pour celui-ci :

{{< tabs >}}
{{% tab "Opérateur" %}}

<div class="alert alert-warning">La désinstallation d'OpenTelemetry Operator supprime également ses définitions de ressources personnalisées. Cela supprime chaque <code>OpenTelemetryCollector</code> et <code>Instrumentation</code> ressource dans le cluster, pas seulement celles de ce guide. Si d'autres équipes utilisent OpenTelemetry Operator dans ce cluster, consultez-les avant de le désinstaller.</div>

Supprimez la ressource `OpenTelemetryCollector`, puis désinstallez OpenTelemetry Operator :

```shell
kubectl delete -f node-collector.yaml
helm uninstall opentelemetry-operator
kubectl delete secret opentelemetry-operator-controller-manager-service-cert
```

Si vous avez installé cert-manager pour ce guide et que rien d'autre dans votre cluster ne l'utilise, désinstallez-le également. Les définitions de ressources personnalisées de cert-manager et l'espace de noms `cert-manager` subsistent. Pour les supprimer, consultez le [guide de désinstallation de cert-manager][65].

```shell
helm uninstall cert-manager --namespace cert-manager
```

[65]: https://cert-manager.io/docs/installation/helm/#uninstalling

{{% /tab %}}
{{% tab "Helm" %}}

Désinstallez la release du Collector :

```shell
helm uninstall node-collector
```

{{% /tab %}}
{{< /tabs >}}

Supprimez ensuite le secret de la clé d'API :

```shell
kubectl delete secret datadog-secret
```

Si vous avez également installé le Datadog Agent, supprimez la ressource `DatadogAgent` et le Datadog Operator séparément.

## Étapes suivantes {#next-steps}

- **Instrumenter davantage d'applications** : [SDK DDOT][66] ou [SDK OpenTelemetry en amont][12].
- **Vérifier les noms de host et les tags** : [Hostnames and Tagging][67].
- **Comparer les configurations** : [Feature Compatibility][68].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.datadoghq.com/free-datadog-trial/
[2]: https://app.datadoghq.com/organization-settings/api-keys/
[4]: https://opentelemetry.io/docs/platforms/kubernetes/helm/collector/
[5]: https://kubernetes.io/docs/tasks/tools/#kubectl
[12]: /fr/opentelemetry/instrument/upstream_otel_sdks/
[14]: /fr/getting_started/tagging/unified_service_tagging
[52]: /fr/getting_started/site/
[54]: https://helm.sh
[55]: https://opentelemetry.io/docs/platforms/kubernetes/operator/
[57]: /fr/getting_started/containers/datadog_operator/
[58]: https://app.datadoghq.com/software
[59]: https://app.datadoghq.com/apm/traces
[60]: https://app.datadoghq.com/infrastructure
[61]: https://app.datadoghq.com/metric/explorer
[62]: https://app.datadoghq.com/logs
[66]: /fr/opentelemetry/instrument/ddot_sdks/#enable-otlp-trace-export
[67]: /fr/opentelemetry/config/hostname_tagging/
[68]: /fr/opentelemetry/compatibility/
[70]: https://kubernetes.io/docs/concepts/security/pod-security-standards/#baseline
[72]: /fr/opentelemetry/migrate/upstream_to_ddot_collector/
[73]: /fr/opentelemetry/getting_started/kubernetes/?tab=ddot