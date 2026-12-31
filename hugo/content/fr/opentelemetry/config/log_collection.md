---
aliases:
- /fr/opentelemetry/integrations/log_collection/
- /fr/opentelemetry/collector_exporter/log_collection
further_reading:
- link: /opentelemetry/collector_exporter/
  tag: Documentation
  text: Configurer le Collector OpenTelemetry
- link: /opentelemetry/correlate/logs_and_traces/
  tag: Documentation
  text: Corréler les traces et les logs OpenTelemetry
title: Log Collection
---
## Présentation {#overview}

{{< img src="/opentelemetry/collector_exporter/log_collection.png" alt="Un log d'information envoyé depuis OpenTelemetry" style="width:100%;" >}}

Pour collecter des logs à partir de fichiers, configurez le [récepteur filelog][1] dans votre OpenTelemetry Collector et incluez-le dans le pipeline de logs qui exporte les données vers Datadog.

Pour plus d'informations, consultez la documentation du projet OpenTelemetry concernant le [récepteur filelog][1].


## Configuration {#setup}

{{< tabs >}}
{{% tab "Host" %}}

Pour un collector déployé sur le même host que les fichiers de log à collecter, spécifiez les chemins des fichiers de log à collecter dans votre configuration de Collector :

```yaml
receivers:
  filelog:
    include_file_path: true
    poll_interval: 500ms
    include:
      - /var/log/*/app.log
    operators:
      - type: json_parser
      # Layout must match log timestamp format. If this section is removed, timestamp will correspond to the time of log intake by Datadog.
      - type: time_parser
        parse_from: attributes.time
        layout: '%Y-%m-%dT%H:%M:%S%z'
```


{{% /tab %}}

{{% tab "Kubernetes" %}}

Ajoutez les lignes suivantes à `values.yaml` :

```yaml
presets:
  logsCollection:
    enabled: true
    includeCollectorLogs: true
```

Le récepteur filelog a besoin d'accéder aux chemins de fichiers. Le preset monte les volumes nécessaires sur le conteneur du collector pour `/var/log/pods` et collecte tous les logs depuis `/var/log/pods/*/*/*.log`. Consultez [Composants importants pour Kubernetes][1] pour obtenir une liste complète des paramètres définis par le preset.

La configuration du Collector définit une liste d'opérateurs pour analyser les logs en fonction de différents formats :

```yaml
filelog:
    include:
      - /var/log/pods/*/*/*.log
    exclude:
      - /var/log/pods/abc/*.log
    operators:
      - type: json_parser
      - type: trace_parser
        trace_id:
          parse_from: attributes.trace_id
        span_id:
          parse_from: attributes.span_id
        trace_flags:
          parse_from: attributes.trace_flags
      - type: time_parser
        parse_from: attributes.time
        layout: '%Y-%m-%dT%H:%M:%S%z'
```

[1]: https://opentelemetry.io/docs/kubernetes/collector/components/#filelog-receiver
{{% /tab %}}

{{< /tabs >}}

### Activer les pipelines d'intégration de logs {#activate-log-integration-pipelines}

Les [pipelines d'intégration de logs][4] Datadog analysent les logs de technologies connues, telles que Java, Python, PostgreSQL ou Kafka. Un pipeline traite les logs dont le tag `source` correspond à sa technologie. Les logs collectés avec OpenTelemetry reçoivent le tag générique `source:otlp_log_ingestion`, à moins qu'ils ne portent l'attribut de ressource `datadog.log.source`, que Datadog associe au tag `source`.

Conformément aux bonnes pratiques, définissez `datadog.log.source` sur chaque charge de travail dont les logs atteignent Datadog, qu'il s'agisse d'applications ou de middleware. Utilisez la source du pipeline d'intégration correspondant : pour une application, son langage (`java`, `go`, `python`, `nodejs`, `csharp`) ; pour un middleware, la source de log de l'intégration (`postgresql`, `mysql`, `redis`, `kafka`, `nginx`). Cela fonctionne de la même manière avec les SDK DDOT et les SDK OpenTelemetry en amont, pour les logs exportés via OTLP et pour les logs que le Collector lit à partir de fichiers.

{{< tabs >}}
{{% tab "Kubernetes" %}}

Annotez le modèle de pod de chaque charge de travail :

```yaml
spec:
  template:
    metadata:
      annotations:
        resource.opentelemetry.io/datadog.log.source: postgresql
```

Le processeur `k8sattributes` transforme les annotations de pod `resource.opentelemetry.io/*` en attributs de ressource lorsque `extract.otel_annotations` est `true`. Ajoutez le processeur au pipeline de logs et associez chaque log à son pod :

```yaml
processors:
  k8sattributes:
    extract:
      otel_annotations: true
    pod_association:
      - sources:
          - from: resource_attribute
            name: k8s.pod.uid
service:
  pipelines:
    logs:
      receivers: [otlp, filelog]
      processors: [k8sattributes, batch]
```

Pour les logs lus à partir de `/var/log/pods`, l'opérateur `container` du récepteur filelog extrait `k8s.pod.uid` du chemin du fichier de log.

{{% /tab %}}
{{% tab "Host" %}}

Pour les logs que le Collector lit à partir de fichiers, définissez l'attribut avec le paramètre `resource` du récepteur filelog, avec un récepteur par technologie :

```yaml
receivers:
  filelog/postgresql:
    include: [/var/log/postgresql/*.log]
    resource:
      datadog.log.source: postgresql
```

Pour les applications instrumentées avec un SDK OpenTelemetry, définissez l'attribut dans l'environnement de l'application :

```shell
OTEL_RESOURCE_ATTRIBUTES=datadog.log.source=java
```

{{% /tab %}}
{{< /tabs >}}

Un pipeline d'intégration analyse le format de log par défaut de sa technologie. Les formats de log personnalisés, ou les lignes de log modifiées par les opérateurs du récepteur filelog, peuvent ne pas correspondre aux règles de parsing du pipeline.

### Tags personnalisés {#custom-tags}
Afin d'ajouter des tags Datadog personnalisés aux logs, définissez l'attribut `ddtags` sur les logs. Par exemple, vous pouvez le faire avec le [processeur de transformation][3] :

```yaml
processors:
  transform:
    log_statements:
      - context: log
        statements:
          - set(attributes["ddtags"], "first_custom:tag, second_custom:tag")
```

## Données collectées {#data-collected}

Logs provenant des fichiers configurés.


## Exemple de sortie de journalisation {#example-logging-output}

```
ResourceLog #0
Resource SchemaURL: https://opentelemetry.io/schemas/1.6.1
Resource attributes:
     -> k8s.container.name: Str(loadgenerator)
     -> k8s.namespace.name: Str(otel-staging)
     -> k8s.pod.name: Str(opentelemetry-demo-loadgenerator-d8c4d699d-ztt98)
     -> k8s.container.restart_count: Str(1)
     -> k8s.pod.uid: Str(92bf09ed-0db9-4f69-a9d6-1dadf12e01aa)
     -> k8s.pod.ip: Str(192.168.55.78)
     -> cloud.provider: Str(aws)
     -> cloud.platform: Str(aws_ec2)
     -> cloud.region: Str(us-east-1)
     -> cloud.account.id: Str(XXXXXXXXX)
     -> cloud.availability_zone: Str(us-east-1c)
     -> host.id: Str(i-0368add8e328c28f7)
     -> host.image.id: Str(ami-08a2e6a8e82737230)
     -> host.type: Str(m5.large)
     -> host.name: Str(ip-192-168-53-115.ec2.internal)
     -> os.type: Str(linux)
     -> k8s.daemonset.uid: Str(6d6fef61-d4c7-4226-9b7b-7d6b893cb31d)
     -> k8s.daemonset.name: Str(opentelemetry-collector-agent)
     -> k8s.node.name: Str(ip-192-168-53-115.ec2.internal)
     -> kube_app_name: Str(opentelemetry-collector)
     -> kube_app_instance: Str(opentelemetry-collector)
     -> k8s.pod.start_time: Str(2023-11-20T12:53:23Z)
ScopeLogs #0
ScopeLogs SchemaURL:
InstrumentationScope
LogRecord #0
ObservedTimestamp: 2023-11-20 13:02:04.332021519 +0000 UTC
Timestamp: 2023-11-20 13:01:46.095736502 +0000 UTC
SeverityText:
SeverityNumber: Unspecified(0)
Body: Str( return wrapped_send(self, request, **kwargs))
Attributes:
     -> log.file.path: Str(/var/log/pods/otel-staging_opentelemetry-demo-loadgenerator-d8c4d699d-ztt98_92bf09ed-0db9-4f69-a9d6-1dadf12e01aa/loadgenerator/1.log)
     -> time: Str(2023-11-20T13:01:46.095736502Z)
     -> logtag: Str(F)
     -> log.iostream: Str(stderr)
Trace ID:
Span ID:
Flags: 0
```

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/filelogreceiver
[3]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/transformprocessor
[4]: /fr/logs/log_configuration/pipelines/?tab=source#integration-pipelines