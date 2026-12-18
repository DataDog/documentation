---
aliases:
- /fr/opentelemetry/agent/migration/
- /fr/opentelemetry/guide/migrate/ddot_collector
further_reading:
- link: /opentelemetry/setup/ddot_collector/custom_components
  tag: Documentation
  text: Ajouter des composants au collecteur de l'Agent
- link: /opentelemetry/setup/ddot_collector/install/
  tag: Documentation
  text: Configurer le collecteur de l'Agent
title: Migrer vers le collecteur de l'Agent
---
Déplacez votre pipeline d'un collecteur OpenTelemetry (OTel) en amont vers le collecteur de l'Agent, le collecteur OpenTelemetry qui s'exécute aux côtés du Datadog Agent en tant que processus distinct. Le collecteur de l'Agent vous offre des fonctionnalités de l'Agent, telles que les intégrations et Live Containers, parallèlement à votre pipeline OpenTelemetry. Pour garder l'Agent hors de votre pipeline, [migrez plutôt vers le collecteur DDOT][12].

Pour migrer, configurez le collecteur de l'Agent et configurez vos applications pour qu'elles lui envoient leur télémétrie.

<div class="alert alert-info">
Le collecteur de l'Agent prend en charge le déploiement en tant que DaemonSet (en suivant le <a href="https://opentelemetry.io/docs/collector/deployment/agent/">modèle de déploiement de l'Agent</a>). Le déploiement <a href="https://opentelemetry.io/docs/collector/deployment/gateway/">passerelle</a> est disponible en avant-première. Si vous disposez d'une architecture de passerelle, migrez d'abord vos collecteurs DaemonSet à l'aide de ce guide. Migrez ensuite votre couche de passerelle avec <a href="https://docs.datadoghq.com/opentelemetry/setup/ddot_collector/install/kubernetes_gateway/?code-lang=kubernetes_gateway">Configurer le collecteur de l'Agent en tant que passerelle sur Kubernetes</a>.
</div>

## Prérequis {#prerequisites}

Avant de commencer le processus de migration, assurez-vous de disposer des éléments suivants :

- Un compte Datadog valide
- Une application instrumentée avec OpenTelemetry prête à envoyer des données de télémétrie
- Accès aux configurations actuelles de votre collecteur OpenTelemetry en amont
- Accès administratif à votre cluster Kubernetes (Kubernetes v1.29+ est requis)
  - **Remarque** : les environnements EKS Fargate ne sont pas pris en charge
- Helm v3+

## Examiner la configuration existante {#review-existing-configuration}

Avant de commencer, vérifiez si votre configuration existante est prise en charge par défaut :

1. Examinez le fichier de configuration de votre collecteur OpenTelemetry en amont (`otel-config.yaml`).
1. Comparez-le à la [liste des composants][1] inclus par défaut dans le Datadog Agent.
1. Si votre configuration utilise des composants non inclus par défaut dans l'Agent, suivez [Ajouter des composants au collecteur de l'Agent][4].
1. Si votre configuration utilise `span_name_as_resource_name` ou `span_name_remappings`, consultez le [guide de mappage des nouveaux noms d'opération][11]. Le collecteur de l'Agent active ces nouveaux mappages par défaut.

<div class="alert alert-info">Le collecteur de l'Agent peut utiliser des paramètres de configuration par défaut différents de ceux du collecteur OpenTelemetry en amont. Cela peut affecter le comportement de composants tels que le <code>filelogreceiver</code>. Examinez attentivement la configuration lors de la migration depuis le collecteur en amont.</div>

### Exemple de configuration {#example-configuration}

Voici deux exemples de fichiers de configuration du collecteur :

{{< tabs >}}
{{% tab "Composants personnalisés du collecteur" %}}

Cet exemple utilise un composant `metricstransform` personnalisé :

{{< code-block lang="yaml" filename="collector-config.yaml" disable_copy="true" collapsible="true" >}}
receivers:
  otlp:
    protocols:
      grpc:
         endpoint: 0.0.0.0:4317
      http:
         endpoint: 0.0.0.0:4318
exporters:
  datadog:
    api:
      key: ${env:DD_API_KEY}
      site: ${env:DD_SITE}
processors:
  infraattributes:
    cardinality: 2
  batch:
    timeout: 10s
  metricstransform:
    transforms:
      - include: system.cpu.usage
        action: insert
        new_name: host.cpu.utilization
  cumulativetodelta:
connectors:
  datadog/connector:
    traces:
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [infraattributes, batch]
      exporters: [datadog/connector, datadog]
    metrics:
      receivers: [otlp, datadog/connector]
      processors: [metricstransform, infraattributes, batch, cumulativetodelta]
      exporters: [datadog]
    logs:
      receivers: [otlp]
      processors: [infraattributes, batch]
      exporters: [datadog]
{{< /code-block >}}

Dans ce cas, suivez [Ajouter des composants au collecteur de l'Agent][4].

[4]: /fr/opentelemetry/setup/ddot_collector/custom_components
{{% /tab %}}

{{% tab "Composants d'Agent par défaut" %}}

Cet exemple utilise uniquement des composants inclus par défaut dans le Datadog Agent :

{{< code-block lang="yaml" filename="collector-config.yaml" disable_copy="true" collapsible="true" >}}
receivers:
  otlp:
    protocols:
      grpc:
         endpoint: 0.0.0.0:4317
      http:
         endpoint: 0.0.0.0:4318
exporters:
  datadog:
    api:
      key: ${env:DD_API_KEY}
      site: ${env:DD_SITE}
processors:
  infraattributes:
    cardinality: 2
  batch:
    timeout: 10s
  cumulativetodelta:
connectors:
  datadog/connector:
    traces:
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [infraattributes, batch]
      exporters: [datadog/connector, datadog]
    metrics:
      receivers: [otlp, datadog/connector]
      processors: [infraattributes, batch, cumulativetodelta]
      exporters: [datadog]
    logs:
      receivers: [otlp]
      processors: [infraattributes, batch]
      exporters: [datadog]
{{< /code-block >}}

Dans ce cas, vous pouvez procéder à l'installation du collecteur de l'Agent.

{{% /tab %}}
{{< /tabs >}}

## Installer le collecteur de l'Agent {#install-the-agent-with-opentelemetry-collector}

Suivez ces étapes pour installer le collecteur de l'Agent.

### Ajoutez le dépôt Helm Datadog{#add-the-datadog-helm-repository}

Pour ajouter le dépôt Datadog à vos dépôts Helm :

```shell
helm repo add datadog https://helm.datadoghq.com
helm repo update
```

### Configurez la clé Datadog API {#set-up-datadog-api-key}

1. Obtenez la [clé d'API Datadog][8].
1. Stockez la clé d'API en tant que secret Kubernetes :
   ```shell
   kubectl create secret generic datadog-secret \
     --from-literal api-key=<DD_API_KEY>
   ```
   Remplacez `<DD_API_KEY>` par votre clé Datadog API réelle.

### Configurez Datadog Agent{#configure-the-datadog-agent}

Utilisez un fichier YAML pour spécifier les paramètres du chart Helm du [Datadog Agent][4].

1. Créez un fichier `datadog-values.yaml` vide :
   ```shell
   touch datadog-values.yaml
   ```
   <div class="alert alert-info">Les paramètres non spécifiés utilisent les valeurs par défaut de <a href="https://github.com/DataDog/helm-charts/blob/main/charts/datadog/values.yaml">values.yaml</a>.</div>
1. Configurez le secret de la clé d'API Datadog :
   {{< code-block lang="yaml" filename="datadog-values.yaml" collapsible="true" >}}
datadog:
  site: <DATADOG_SITE>
  apiKeyExistingSecret: datadog-secret
   {{< /code-block >}}
   Définissez `<DATADOG_SITE>` sur votre [site Datadog][10]. Sinon, il utilise par défaut `datadoghq.com`, le site US1.

1. Activez le collecteur de l'Agent et configurez les ports essentiels :
   {{< code-block lang="yaml" filename="datadog-values.yaml" collapsible="true" >}}
datadog:
  ...
  otelCollector:
    enabled: true
    ports:
      - containerPort: "4317" # default port for OpenTelemetry gRPC receiver.
        hostPort: "4317"
        name: otel-grpc
      - containerPort: "4318" # default port for OpenTelemetry HTTP receiver
        hostPort: "4318"
        name: otel-http
   {{< /code-block >}}
   Il est nécessaire de définir `hostPort` pour que le port du conteneur soit exposé au réseau externe. Cela permet de configurer l'exportateur OTLP pour qu'il pointe vers l'adresse IP du nœud auquel le Datadog Agent est affecté.

   Si vous ne souhaitez pas exposer le port, vous pouvez utiliser le service de l'Agent à la place :
   1. Supprimez le <code>hostPort</code> entrées de votre <code>datadog-values.yaml</code> fichier.
   1. Dans le fichier de déploiement de votre application (`deployment.yaml`), configurez l'exportateur OTLP pour utiliser le service de l'Agent :
      ```sh
      env:
        - name: OTEL_EXPORTER_OTLP_ENDPOINT
          value: 'http://<SERVICE_NAME>.<SERVICE_NAMESPACE>.svc.cluster.local'
        - name: OTEL_EXPORTER_OTLP_PROTOCOL
          value: 'grpc'
      ```

1. (Facultatif) Activez des fonctionnalités Datadog supplémentaires :
   <div class="alert alert-warning">L'activation de ces fonctionnalités peut entraîner des frais supplémentaires. Consultez la <a href="https://www.datadoghq.com/pricing/">page de tarification</a> et parlez à votre Customer Success Manager avant de continuer.</div>
   {{< code-block lang="yaml" filename="datadog-values.yaml" collapsible="true" >}}
datadog:
  ...
  apm:
    portEnabled: true
    peer_tags_aggregation: true
    compute_stats_by_span_kind: true
    peer_service_aggregation: true
  orchestratorExplorer:
    enabled: true
  processAgent:
    enabled: true
    processCollection: true
   {{< /code-block >}}
1. (Facultatif) Collectez les étiquettes de pod et utilisez-les comme tags à associer aux métriques, aux traces et aux logs :
   <div class="alert alert-warning">Les Custom Metrics peuvent avoir une incidence sur la facturation. Consultez la <a href="https://docs.datadoghq.com/account_management/billing/custom_metrics">page de facturation des Custom Metrics</a> pour plus d'informations.</div>
   {{< code-block lang="yaml" filename="datadog-values.yaml" collapsible="true" >}}
datadog:
  ...
  podLabelsAsTags:
    app: kube_app
    release: helm_release
{{< /code-block >}}

## Déployer le collecteur de l'Agent {#deploy-the-agent-with-opentelemetry-collector}

1. Installez ou mettez à niveau le Datadog Agent et le collecteur de l'Agent dans votre environnement Kubernetes :
   ```sh
   helm upgrade -i <RELEASE_NAME> datadog/datadog \
     -f datadog-values.yaml \
     --set-file datadog.otelCollector.config=collector-config.yaml
   ```
1. Accédez à {{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Fleet Automation{{< /ui >}}.
1. Sélectionnez la facette {{< ui >}}OTel Collector Version{{< /ui >}}.
1. Sélectionnez un Agent et inspectez sa configuration pour vérifier que le collecteur de l'Agent est correctement installé.

## Configurer votre application {#configure-your-application}

Pour envoyer de la télémétrie depuis votre application existante vers le Datadog Agent au lieu du collecteur en amont, définissez le nom de host correct de l'endpoint OTLP. Le Datadog Agent s'exécute en tant que DaemonSet, votre application doit donc cibler le host actuel.

1. Accédez au fichier manifeste de déploiement de votre application (`deployment.yaml`).
1. Ajoutez les variables d'environnement suivantes pour configurer l'endpoint OTLP :
   {{< code-block lang="yaml" filename="deployment.yaml" disable_copy="true" collapsible="true" >}}
env:
  ...
  - name: HOST_IP
    valueFrom:
     fieldRef:
        fieldPath: status.hostIP
  - name: OTLP_GRPC_PORT
    value: "4317"
  - name: OTEL_EXPORTER_OTLP_ENDPOINT
    value: 'http://$(HOST_IP):$(OTLP_GRPC_PORT)'
  - name: OTEL_EXPORTER_OTLP_PROTOCOL
    value: 'grpc'
{{< /code-block >}}

### Différences de mappage des noms d'opération {#operation-name-mapping-differences}

Si vous utilisiez précédemment des configurations `span_name_as_resource_name` ou `span_name_remappings` dans votre collecteur en amont, vous devez adapter votre configuration.

1. Supprimez ces configurations de vos paramètres Datadog Exporter et Connector.
2. Activez l'indicateur de fonctionnalité `enable_operation_and_resource_name_logic_v2` dans la configuration de votre Agent.

Pour des instructions détaillées sur la migration vers les nouveaux mappages de noms d'opération, consultez [Migrer vers les nouveaux mappages de noms d'opération][11].

## Corréler les données d'observabilité {#correlate-observability-data}

[Le balisage unifié des services][3] relie les données d'observabilité dans Datadog afin que vous puissiez naviguer entre les métriques, les traces et les logs avec des tags cohérents.

Pour configurer votre application avec le balisage unifié des services, définissez la variable d'environnement `OTEL_RESOURCE_ATTRIBUTES` :

1. Accédez au fichier manifeste de déploiement de votre application.
1. Ajoutez les lignes suivantes pour activer la corrélation entre les traces de l'application et les autres données d'observabilité :
   {{< code-block lang="yaml" filename="deployment.yaml" disable_copy="true" collapsible="true" >}}
env:
  ...
  - name: OTEL_SERVICE_NAME
    value: {{ include "calendar.fullname" . }}
  - name: OTEL_K8S_NAMESPACE
    valueFrom:
      fieldRef:
        apiVersion: v1
        fieldPath: metadata.namespace
  - name: OTEL_K8S_NODE_NAME
    valueFrom:
      fieldRef:
        apiVersion: v1
        fieldPath: spec.nodeName
  - name: OTEL_K8S_POD_NAME
    valueFrom:
      fieldRef:
        apiVersion: v1
        fieldPath: metadata.name
  - name: OTEL_EXPORTER_OTLP_PROTOCOL
    value: 'grpc'
  - name: OTEL_RESOURCE_ATTRIBUTES
    value: >-
      service.name=$(OTEL_SERVICE_NAME),
      k8s.namespace.name=$(OTEL_K8S_NAMESPACE),
      k8s.node.name=$(OTEL_K8S_NODE_NAME),
      k8s.pod.name=$(OTEL_K8S_POD_NAME),
      k8s.container.name={{ .Chart.Name }},
      host.name=$(OTEL_K8S_NODE_NAME),
      deployment.environment=$(OTEL_K8S_NAMESPACE)
{{< /code-block >}}

## Vérifier le flux de données {#verify-data-flow}

Après avoir configuré votre application, vérifiez que les données sont correctement transmises à Datadog :

1. Appliquez les modifications de configuration en redéployant vos applications.
   ```sh
   kubectl apply -f deployment.yaml
   ```
1. Confirmez que les données de télémétrie sont bien reçues dans votre compte Datadog. Vérifiez les logs, les traces et les métriques pour vous assurer que la collecte et la corrélation des données sont correctes.

## Désinstaller le collecteur en amont {#uninstall-the-upstream-collector}

Une fois que vous avez confirmé que toutes les données sont correctement collectées dans Datadog, vous pouvez supprimer le collecteur OpenTelemetry en amont :

1. Assurez-vous que toutes les données requises sont collectées et affichées dans Datadog.
1. Désinstallez le collecteur OpenTelemetry en amont de votre environnement :
   ```sh
   kubectl delete deployment old-otel-collector
   ```

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/opentelemetry/setup/ddot_collector/#included-components
[2]: /fr/opentelemetry/setup/ddot_collector/install/#install-the-datadog-agent-with-opentelemetry-collector
[3]: /fr/getting_started/tagging/unified_service_tagging
[4]: /fr/opentelemetry/setup/ddot_collector/custom_components
[5]: /fr/opentelemetry/setup/ddot_collector/install/?tab=helm#add-the-datadog-helm-repository
[6]: /fr/opentelemetry/setup/ddot_collector/install/#set-up-datadog-api-and-application-keys
[7]: /fr/opentelemetry/setup/ddot_collector/install/#configure-the-datadog-agent
[8]: https://app.datadoghq.com/organization-settings/api-keys/
[9]: https://app.datadoghq.com/organization-settings/application-keys
[10]: /fr/getting_started/site/
[11]: /fr/opentelemetry/guide/migrate/migrate_operation_names/
[12]: /fr/opentelemetry/migrate/upstream_to_ddot_collector/