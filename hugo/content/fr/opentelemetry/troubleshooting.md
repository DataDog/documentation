---
further_reading:
- link: https://opentelemetry.io/docs/collector/troubleshooting/
  tag: Site externe
  text: Dépannage d'OpenTelemetry
title: Dépannage
---
Si vous rencontrez un comportement inattendu lors de l'utilisation d'OpenTelemetry avec Datadog, ce guide peut vous aider à résoudre le problème. Si vous continuez à rencontrer des difficultés, contactez le [support Datadog][1] pour obtenir de l'aide.

Pour les problèmes d'instrumentation d'application, tels que la télémétrie manquante, les spans dupliqués ou les échecs d'injection du SDK, consultez [Dépanner l'instrumentation](/opentelemetry/instrument/troubleshooting/).

## Configuration du SDK DDOT {#ddot-sdk-configuration}

Les logs de démarrage du SDK DDOT rapportent les valeurs effectives des paramètres de configuration OpenTelemetry importants. Utilisez ces informations pour vérifier si le SDK a appliqué la configuration souhaitée lors du dépannage d'une télémétrie manquante ou d'un comportement inattendu. Les paramètres rapportés dépendent du langage et de la version du SDK. Un log de configuration ne confirme pas la réussite de l'envoi de la télémétrie.

Pour obtenir des instructions sur l'activation et la localisation de ces logs, consultez [Logs de démarrage du traceur][18].

## Noms du host incorrects ou inattendus {#incorrect-or-unexpected-hostnames}

Lors de l'utilisation d'OpenTelemetry avec Datadog, vous pourriez rencontrer divers problèmes liés au nom du host. Les sections suivantes couvrent les scénarios courants et leurs solutions.

### Différence entre le nom du host Kubernetes et le nom du nœud {#different-kubernetes-hostname-and-node-name}

**Symptôme** : Lors du déploiement dans Kubernetes, le nom du host signalé par Datadog ne correspond pas au nom de nœud attendu.

**Remarque** : Lorsque la télémétrie possède à la fois `k8s.node.name` et `k8s.cluster.name`, mais aucun attribut `cloud.provider`, Datadog donne au host le nom `<NODE_NAME>-<CLUSTER_NAME>`. Ce nom est attendu et ne constitue pas une erreur. Pour connaître l'ordre complet des règles de nom de host, consultez [Mappage des conventions sémantiques OpenTelemetry aux noms de host][19].

**Cause** : Ceci est généralement le résultat de tags `k8s.node.name` (et éventuellement `k8s.cluster.name`) manquants.

**Résolution** :

1. Configurez l'attribut `k8s.pod.ip` pour votre déploiement d'application : 

   ```yaml
   env:
     - name: MY_POD_IP
       valueFrom:
         fieldRef:
           apiVersion: v1
           fieldPath: status.podIP
     - name: OTEL_RESOURCE_ATTRIBUTES
       value: k8s.pod.ip=$(MY_POD_IP)
   ```

2. Activez le processeur `k8sattributes` dans votre collecteur :

   ```yaml
   k8sattributes:
   [...]
   processors:
     - k8sattributes
   ```

Alternativement, vous pouvez remplacer le nom du host en utilisant l'attribut `datadog.host.name` :

   ```yaml
   processors:
     transform:
       trace_statements:
         - context: resource
           statements:
             - set(attributes["datadog.host.name"], "${NODE_NAME}")
   ```

Pour plus d'informations sur les attributs d'identification du host, consultez [Mapping OpenTelemetry Semantic Conventions to Hostnames][2]. Pour la configuration de nom du host recommandée pour votre installation, consultez [Hostname and Tagging][9].

### Noms du host inattendus avec un déploiement AWS Fargate {#unexpected-hostnames-with-aws-fargate-deployment}

**Symptôme** : Dans les environnements AWS Fargate, un nom du host incorrect peut être signalé pour les traces.

**Cause** : Dans les environnements Fargate, la détection de ressource par défaut peut ne pas identifier correctement les métadonnées ECS, ce qui conduit à une attribution de nom du host incorrecte.

**Résolution** :

Configurez le processeur `resourcedetection` dans la configuration de votre collecteur et activez le détecteur `ecs` :

```yaml
processors:
  resourcedetection:
    detectors: [env, ecs]
    timeout: 2s
    override: false
```

### Le collecteur de passerelle ne transfère pas les métadonnées du host {#gateway-collector-not-forwarding-host-metadata}

**Symptôme** : Dans un déploiement de passerelle, la télémétrie provenant de plusieurs hosts semble provenir d'un seul host, ou les métadonnées du host ne sont pas correctement transférées.

**Cause** : Cela se produit lorsque la configuration du collecteur de passerelle ne préserve pas ou ne transfère pas correctement les attributs de métadonnées du host provenant des collecteurs d'agent.

**Résolution** :

1. Configurez les collecteurs d'agent pour collecter et transférer les métadonnées du host :

   ```yaml
   processors:
     resourcedetection:
       detectors: [system, env]
     k8sattributes:
       passthrough: true
   ```

2. Configurez le collecteur de passerelle pour extraire et transférer les métadonnées nécessaires :

   ```yaml
   processors:
     k8sattributes:
       extract:
         metadata: [node.name, k8s.node.name]
     transform:
       trace_statements:
         - context: resource
           statements:
             - set(attributes["datadog.host.use_as_metadata"], true)
   
   exporters:
     datadog:
       hostname_source: resource_attribute
   ```

Pour plus d'informations, consultez [Mapping OpenTelemetry Semantic Conventions to Infrastructure List Host Information][3].

### Le même host apparaît plusieurs fois sous des noms différents {#the-same-host-shows-up-multiple-times-under-different-names}

**Symptôme** : Un seul host apparaît sous plusieurs noms dans Datadog. Par exemple, vous pourriez voir une entrée provenant du Collecteur OpenTelemetry (avec le logo OTel) et une autre provenant de Datadog Agent.

**Cause** : Lorsqu'un host est surveillé via plusieurs méthodes d'ingestion (par exemple, OTLP + Datadog Agent, ou DogStatsD + OTLP) sans s'aligner sur un attribut de ressource de nom de host unique, Datadog traite chaque chemin comme un host distinct.

**Résolution** :
1. Identifiez tous les chemins d'ingestion de télémétrie actifs envoyant des données de la même machine vers Datadog.
2. Choisissez une source de nom du host unique et décidez si vous souhaitez vous appuyer sur le nom du host du Datadog Agent ou sur un attribut de ressource spécifique (par exemple, `k8s.node.name`).
3. Configurez chaque chemin (Agent, Collecteur, etc.) afin qu'ils signalent un nom du host cohérent. Par exemple, si vous définissez le nom du host avec des attributs OTLP, configurez votre processeur de transformation :
    ```yaml
    processors:
      transform:
        trace_statements:
          - context: resource
            statements:
              - set(attributes["datadog.host.name"], "shared-hostname")
    ```
4. Validez dans Datadog (Liste d'infrastructure, carte des hosts, etc.) pour confirmer que le host apparaît désormais sous un nom unique.

## Retards des tags du host après le démarrage {#host-tag-delays-after-startup}

**Symptôme** : Vous pouvez constater un délai dans l'apparition des tags du host sur vos données de télémétrie après le démarrage du Datadog Agent ou de l'OpenTelemetry Collector. Ce délai dure généralement moins de 10 minutes, mais peut s'étendre jusqu'à 40-50 minutes dans certains cas.

**Cause** : Ce délai survient car les métadonnées du host doivent être traitées et indexées par le backend de Datadog avant que les tags puissent être associés aux données de télémétrie.

**Résolution** :

Les tags du host configurés soit dans la configuration de l'exportateur Datadog (`host_metadata::tags`), soit dans la section `tags` du Datadog Agent ne sont pas immédiatement appliqués aux données de télémétrie. Les tags apparaissent finalement après que le backend a résolu les métadonnées du host.

Choisissez votre configuration pour des instructions spécifiques :

{{< tabs >}}
{{% tab "Ingestion OTLP du Datadog Agent" %}}

Configurez `expected_tags_duration` dans `datadog.yaml` pour combler l'écart jusqu'à ce que les tags du host soient résolus :

```yaml
expected_tags_duration: "15m"
```

Cette configuration ajoute les tags attendus à toute la télémétrie pour la durée spécifiée (dans cet exemple, 15 minutes).

{{% /tab %}}

{{% tab "Collector OpenTelemetry" %}}

Utilisez le processeur `transform` pour définir vos tags du host en tant qu'attributs OTLP. Par exemple, pour ajouter des tags d'environnement et d'équipe :

```yaml
processors:
  transform:
    trace_statements:
      - context: resource
        statements:
          # OpenTelemetry semantic conventions
          - set(attributes["deployment.environment.name"], "prod")
          # Datadog-specific host tags
          - set(attributes["ddtags"], "env:prod,team:backend")
...
```

Cette approche combine les conventions sémantiques OpenTelemetry avec les tags du host spécifiques à Datadog pour assurer un fonctionnement correct dans les environnements OpenTelemetry et Datadog.

{{% /tab %}}
{{< /tabs >}}

## Les tags d'infrastructure sont manquants dans la télémétrie {#infrastructure-tags-are-missing-from-telemetry}

**Symptôme** : Vous avez activé le processeur `infraattributes` dans votre configuration de collecteur DDOT, mais les tags au niveau Kubernetes (comme `k8s.pod.name`, `k8s.namespace.name` ou pod labels) n'apparaissent pas sur vos traces, métriques ou logs.

**Cause** : Le processeur `infraattributes` nécessite des attributs de ressource spécifiques sur la télémétrie entrante pour identifier le conteneur source.

Si l'attribut de ressource `container.id` n'est pas présent sur l'entrée, le processeur tente de le détecter automatiquement. Les méthodes suivantes sont essayées, par ordre de priorité décroissante :

| Attributs de ressource                              | Méthode de détection                  |
|--------------------------------------------------|-----------------------------------|
| `process.pid` (int)                              | Basé sur le PID externe du conteneur |
| `datadog.container.cgroup_inode` (int)           | Basé sur l'inode cgroup du conteneur |
| `k8s.pod.uid` (str) + `k8s.container.name` (str) | Basé sur le pod et le nom du conteneur |

Si votre télémétrie ne fournit pas d'attributs pour l'une de ces méthodes de détection, le processeur ne peut pas rechercher les métadonnées Kubernetes correspondantes.

**Résolution** :

Assurez-vous que votre télémétrie inclut les attributs requis en suivant ces étapes dans l'ordre :

1.  **Utilisez l'auto-instrumentation du SDK (préféré)** : passez à une version récente de l'auto-instrumentation OpenTelemetry de votre langage. Il s'agit de la première étape privilégiée, car elle permet souvent d'obtenir `container.id` ou `process.pid` automatiquement. Si ces attributs ne sont pas ajoutés automatiquement, consultez la documentation de votre SDK. Certains SDK (comme Go) fournissent un paramètre spécifique (tel que [resource.WithContainerID][8]) pour activer cette fonctionnalité.

2.  **Définissez manuellement les attributs de ressource** : si l'instrumentation automatique n'ajoute pas les attributs nécessaires, définissez-les manuellement à l'aide de `OTEL_RESOURCE_ATTRIBUTES`. Cela permet au processeur d'utiliser les méthodes de détection `k8s.pod.uid` et `k8s.container.name`. Par exemple :
    ```yaml
    env:
      - name: OTEL_SERVICE_NAME
        value: {{ .Chart.Name }}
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
      - name: OTEL_K8S_POD_ID
        valueFrom:
          fieldRef:
            apiVersion: v1
            fieldPath: metadata.uid
      - name: OTEL_RESOURCE_ATTRIBUTES
        value: >-
          service.name=$(OTEL_SERVICE_NAME),
          k8s.namespace.name=$(OTEL_K8S_NAMESPACE),
          k8s.node.name=$(OTEL_K8S_NODE_NAME),
          k8s.pod.name=$(OTEL_K8S_POD_NAME),
          k8s.pod.uid=$(OTEL_K8S_POD_ID),
          k8s.container.name={{ .Chart.Name }},
          host.name=$(OTEL_K8S_NODE_NAME),
          deployment.environment.name=$(OTEL_K8S_NAMESPACE)
    ```
3. **Utilisez le processeur `resourcedetection` du Collector** : Si vous ne pouvez pas définir les attributs de ressource au niveau du SDK ou de l'application, vous pouvez utiliser le processeur `resourcedetection` du Collector. Placez-le avant `infraattributes`.

4.  **Vérifiez les attributs** : utilisez l'exportateur `debug` dans votre pipeline DDOT Collector pour confirmer que les attributs de ressource requis (tels que `container.id`, `process.pid` ou `k8s.pod.uid`) sont présents sur votre télémétrie.

Pour plus de détails sur les attributs utilisés par ce processeur, consultez la [documentation du processeur d'attributs d'infrastructure][7].

## Impossible de mapper l'attribut « team » au tag d'équipe Datadog {#unable-to-map-team-attribute-to-datadog-team-tag}

**Symptôme** : Le tag d'équipe n'apparaît pas dans Datadog pour les logs et les traces, bien qu'il soit défini comme attribut de ressource dans les configurations OpenTelemetry.

**Cause** : Cela se produit parce que les attributs de ressource OpenTelemetry nécessitent un mappage explicite vers le format de tag de Datadog en utilisant l'attribut `ddtags`.

**Résolution** :

Utilisez le processeur de transformation du collecteur OpenTelemetry pour mapper l'attribut de ressource d'équipe à l'attribut `ddtags` :

```yaml
processors:
  transform/datadog_team_tag:
    metric_statements:
      - context: datapoint
        statements:
          - set(attributes["ddtags"], Concat(["team:", resource.attributes["team"]],""))
    log_statements:
      - context: log
        statements:
          - set(attributes["ddtags"], Concat(["team:", resource.attributes["team"]],""))
    trace_statements:
      - context: span
        statements:
          - set(attributes["ddtags"], Concat(["team:", resource.attributes["team"]],""))
```

<div class="alert alert-info">Remplacez <code>resource.attributes["team"]</code> par le nom d'attribut réel s'il est différent dans votre configuration (par exemple, <code>resource.attributes["arm.team.name"]</code>).</div>

Pour vérifier la configuration :

1. Redémarrez le collecteur OpenTelemetry pour appliquer les modifications.
2. Générez des logs et des traces de test.
3. Vérifiez si le tag d'équipe apparaît dans vos logs et traces Datadog.
4. Vérifiez que le tag d'équipe fonctionne comme prévu dans le filtrage et les dashboards.

## Les tags de conteneur n'apparaissent pas sur la page Conteneurs {#container-tags-not-appearing-on-containers-page}

**Symptôme** : Les tags de conteneur n'apparaissent pas sur la page Containers dans Datadog, ce qui affecte les capacités de surveillance et de gestion des conteneurs.

**Cause** : Cela se produit lorsque les attributs de ressource de conteneur ne sont pas correctement mappés au format de métadonnées de conteneur attendu par Datadog.

**Résolution** :

Lorsque vous utilisez l'endpoint OTLP de l'Agent, vous devez définir des attributs de ressource spécifiques pour garantir une association correcte des métadonnées de conteneur. Pour plus d'informations, consultez [Mappage des attributs de ressource][4].

Pour vérifier la configuration :

1. Vérifiez les données de trace brutes pour confirmer que les ID et les tags de conteneur sont correctement traduits au format Datadog (par exemple, `container.id` devrait devenir `container_id`).
2. Vérifiez que les métadonnées de conteneur apparaissent sur la page Containers.

## Les services ou les métriques de trace sont manquants dans APM {#services-or-trace-metrics-are-missing-in-apm}

**Symptôme** : Les traces arrivent dans Datadog, mais les services n'apparaissent pas dans Catalog ou sur les pages de service, ou les métriques de trace telles que le taux de requête, les erreurs et la latence sont manquantes.

**Cause** : Datadog n'a pas reçu de métriques de trace pour les traces, ou les traces n'identifient pas leur service et leur environnement.

**Résolution** : Vérifiez l'élément qui correspond à votre configuration :

- **Collecteur en amont avec l'exportateur OTLP HTTP** : Ajoutez le connecteur `span_metrics`. Il génère les métriques de trace qui alimentent Catalog et les pages de service. Il doit s'agir d'un exportateur dans votre pipeline de traces et d'un récepteur dans un pipeline de métriques qui exporte vers Datadog. Il doit également recevoir les spans avant tout échantillonnage, afin de compter tous les spans. Consultez [Connecteur de métriques de span][10] et [Connecteur de transfert de trace][15].
- **Collecteur en amont avec l'exportateur Datadog** : Ajoutez le connecteur Datadog pour calculer les métriques de trace. Il doit s'agir d'un exportateur dans votre pipeline de traces et d'un récepteur dans votre pipeline de métriques. Consultez [Exportateur et connecteur Datadog][11].
- **Collecteur DDOT ou collecteur de l'Agent** : Conservez le connecteur Datadog dans votre configuration. Il doit s'agir d'un exportateur dans votre pipeline de traces et d'un récepteur dans votre pipeline de métriques. Consultez [Installer le collecteur DDOT sur Kubernetes][16] ou [Configurer le collecteur de l'Agent][14].
- **Endpoint OTLP de l'Agent** : L'Agent calcule les métriques de trace par défaut. Vérifiez que l'APM est activé dans l'Agent. Vérifiez également que votre SDK ne définit pas l'attribut de ressource `_dd.stats_computed`, qui indique à l'Agent de ne pas effectuer ce calcul. Consultez [Endpoint OTLP de l'Agent][17].
- **SDK qui envoient directement des données à l'ingestion OTLP, sans collecteur** : Datadog ne calcule pas les métriques de trace par défaut pour les traces envoyées à l'endpoint d'ingestion des traces OTLP. Ajoutez l'en-tête `compute_stats=true` à la configuration de votre exportateur. L'ingestion calcule les métriques de trace uniquement à partir des spans qu'elle reçoit, donc l'échantillonnage avant l'ingestion les réduit. Ne combinez pas cet en-tête avec le connecteur `span_metrics` dans un collecteur. Consultez [Endpoint des traces][12].
- **Toutes les configurations** : définissez les attributs de ressource `service.name` et `deployment.environment.name`. Sans `service.name`, les SDK OpenTelemetry signalent un nom par défaut tel que `unknown_service`. Consultez [Unified Service Tagging][13].

## Métriques manquantes dans le Catalogue et les dashboards {#missing-metrics-in-catalog-and-dashboards}

**Symptôme** : Les métriques n'apparaissent pas dans le Catalogue et les dashboards bien qu'elles soient correctement collectées.

**Cause** : Cela se produit généralement en raison de conventions sémantiques incorrectes ou mal mappées.

**Résolution** :

Pour vérifier la configuration :

1. Vérifiez que vos métriques contiennent les [conventions sémantiques][4] requises.
2. Vérifiez que les noms des métriques respectent les conventions de nommage d'OpenTelemetry.
3. Confirmez que les métriques sont correctement traduites au format Datadog en utilisant la [référence de mappage des métriques][5].

<div class="alert alert-info">Lorsque vous travaillez avec des conventions sémantiques, assurez-vous de suivre la dernière spécification OpenTelemetry pour le nommage des métriques et les attributs.</div>

## Erreurs de liaison de port et échecs de connexion {#port-binding-errors-and-connection-failures}

**Symptôme** : Vous rencontrez des conflits de port ou des problèmes de liaison lors du déploiement du collecteur de l'Agent, ou les applications ne parviennent pas à se connecter au collecteur de l'Agent.

**Cause** : Cela se produit généralement en raison de conflits de nommage de port, de configurations de port incorrectes ou lorsque plusieurs services tentent d'utiliser les mêmes ports.

**Résolution** :

Par défaut, le Datadog Operator lie automatiquement le collecteur de l'Agent au port `4317` (nommé `otel-grpc`) et au port `4318` (nommé `otel-http`).

Pour remplacer explicitement les ports par défaut, utilisez le paramètre `features.otelCollector.ports` :

```yaml
# Enable Features
features:
  otelCollector:
    enabled: true
    ports:
      - containerPort: 4317
        hostPort: 4317
        name: otel-grpc
      - containerPort: 4318
        hostPort: 4318
        name: otel-http
```

<div class="alert alert-danger">Lors de la configuration des ports <code>4317</code> et <code>4318</code>, vous devez utiliser les noms par défaut <code>otel-grpc</code> et <code>otel-http</code> respectivement pour éviter les conflits de ports.</div>

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/help/
[2]: /fr/opentelemetry/schema_semantics/hostname/
[3]: /fr/opentelemetry/schema_semantics/host_metadata/
[4]: /fr/opentelemetry/schema_semantics/semantic_mapping/
[5]: /fr/opentelemetry/schema_semantics/metrics_mapping/#metrics-mappings
[6]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/resourcedetectionprocessor#readme
[7]: https://github.com/DataDog/datadog-agent/tree/main/comp/otelcol/otlp/components/processor/infraattributesprocessor#readme
[8]: https://pkg.go.dev/go.opentelemetry.io/otel/sdk/resource#WithContainerID
[9]: /fr/opentelemetry/config/hostname_tagging/#hostname-recommendations
[10]: /fr/opentelemetry/setup/collector_exporter/#span-metrics-connector
[11]: /fr/opentelemetry/setup/collector_exporter/datadog_exporter/
[12]: /fr/opentelemetry/setup/otlp_ingest/traces/
[13]: /fr/opentelemetry/correlate/#prerequisite-unified-service-tagging
[14]: /fr/opentelemetry/setup/agent/collector/
[15]: /fr/opentelemetry/setup/collector_exporter/#trace-forward-connector
[16]: /fr/opentelemetry/setup/ddot_collector/kubernetes/
[17]: /fr/opentelemetry/setup/otlp_ingest_in_the_agent/
[18]: /fr/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[19]: /fr/opentelemetry/mapping/hostname/