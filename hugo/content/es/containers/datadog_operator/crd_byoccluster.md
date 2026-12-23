---
description: Implemente y administre clústeres BYOC y los Workers de Observability
  Pipelines mediante la definición de recurso personalizado DatadogBYOCCluster con
  Datadog Operator.
further_reading:
- link: /byoc-logs/install/datadog_operator/
  tag: Documentación
  text: Instale BYOC con Datadog Operator
- link: https://www.datadoghq.com/blog/simplify-byoc-cluster-operations-with-datadog-operator/
  tag: Blog
  text: Simplifique las operaciones de los clústeres BYOC con Datadog Operator
title: CRD DatadogBYOCCluster
---
Para implementar y administrar un clúster de BYOC Logs y sus Workers de Observability Pipelines, utilice Datadog Operator y la definición de recurso personalizado (CRD) `DatadogBYOCCluster`.

## Requisitos previos {#prerequisites}

- [Helm][1]
- [`kubectl` CLI][2]
- [Datadog Operator][3] v1.33.0 o posterior, con el controlador BYOC habilitado y las CRD `DatadogBYOCCluster` y `DatadogObservabilityPipelinesWorker` instaladas
- Un clúster de Amazon EKS, un bucket de S3, una base de datos PostgreSQL, un rol de IAM, un espacio de nombres y Secrets configurados como se describe en la [guía de instalación][3]
- Una canalización de Observability Pipelines creada en Datadog, con una fuente y un destino BYOC configurados

Datadog Operator implementa Workers para las canalizaciones existentes. Datadog Operator no crea las definiciones de canalización, el bucket de S3, la base de datos PostgreSQL ni el rol de IAM.

## Configuración {#setup}

1. Cree un archivo con la especificación de su configuración de implementación `DatadogBYOCCluster`.

   **Ejemplo**: un clúster BYOC con una canalización.

   Reemplace los marcadores de posición con su cuenta de AWS, su rol de IAM, su bucket de S3 y su ID de canalización. Establezca la región de AWS y el sitio de Datadog para su implementación. Elija el nombre del puerto de origen y el puerto numérico en [Pipelines y puertos](#pipelines-and-ports). El ejemplo utiliza el espacio de nombres y los Secrets de la [guía de instalación][3].

   {{< code-block lang="yaml" filename="byoc-cluster.yaml" collapsible="true" >}}
   apiVersion: datadoghq.com/v1alpha1
   kind: DatadogBYOCCluster
   metadata:
     name: byoc-demo
     namespace: byoc
   spec:
     datadog:
       site: datadoghq.com
       apiKeySecretRef:
         name: datadog-secret
         key: api-key
     provider:
       aws:
         accountID: "<AWS_ACCOUNT_ID>"
         region: us-east-1
         irsaRoleARN: "arn:aws:iam::<AWS_ACCOUNT_ID>:role/<BYOC_ROLE>"
     components:
       metastore:
         replicas: 1
         database:
           uriSecretRef:
             name: byoc-postgres
             key: primary-uri
       indexer:
         replicas: 1
       searcher:
         replicas: 1
       compactor:
         replicas: 1
         resources:
           requests:
             cpu: "4"
             memory: 16Gi
           limits:
             memory: 16Gi
       controlPlane: {}
       janitor: {}
       pipelines:
         - name: default
           pipelineID: "<PIPELINE_ID>"
           replicas: 1
           ports:
             - name: "<SOURCE_PORT_NAME>"
               port: <SOURCE_PORT>
     nodeConfigOverrides:
       default_index_root_uri: "s3://<S3_BUCKET>/indexes"
   {{< /code-block >}}

   Consulte los [campos de configuración](#configuration-fields) para ver opciones adicionales. Dimensione los recursos y las réplicas para su carga de trabajo utilizando la [guía de dimensionamiento][4].

2. Implemente su `DatadogBYOCCluster`:

   ```shell
   kubectl apply -f byoc-cluster.yaml
   ```

   Datadog Operator crea y administra las cargas de trabajo del motor y un recurso `DatadogObservabilityPipelinesWorker` por cada entrada de `spec.components.pipelines`. Consulte [Estado y reconciliación](#status-and-reconciliation) para inspeccionar la implementación.

## Ejemplos adicionales {#additional-examples}

### Anulaciones de imagen {#image-overrides}

Datadog Operator proporciona imágenes predeterminadas para el motor BYOC y los Workers. Una actualización de Datadog Operator también actualiza esas imágenes predeterminadas. Para fijar una imagen, incorpore una etiqueta o un digest explícito en `spec.imageOverrides`:

{{< code-block lang="yaml" filename="byoc-cluster.yaml" collapsible="true" >}}
spec:
  imageOverrides:
    byoc:
      tag: "<BYOC_IMAGE_TAG>"
    observabilityPipelinesWorker:
      digest: "sha256:<OPW_IMAGE_DIGEST>"
{{< /code-block >}}

Especifique una etiqueta o un digest para cada imagen que fije. Una actualización de Datadog Operator no actualiza automáticamente una imagen fijada explícitamente. Fijar una imagen no fija la otra. Una anulación solo de repositorio no fija una versión.

Use `repository` para reflejar imágenes de carga de trabajo y `imagePullSecrets` para hacer referencia a las credenciales del registro en el espacio de nombres del recurso. Verifique la compatibilidad del motor y del Worker antes de anular versiones.

## Campos de configuración {#configuration-fields}

Los siguientes campos se establecen bajo `spec`. Para inspeccionar todos los campos disponibles en el CRD instalado, ejecute:

```shell
kubectl explain datadogbyoccluster.spec --recursive
```

`datadog.site`
: _cadena_
<br/>Sitio de Datadog compartido por el motor y los Workers. El valor predeterminado es `datadoghq.com` (US1) si se omite.

`datadog.apiKeySecretRef`
: **requerido** - _objeto_
<br/>Nombre y clave del secreto de la clave de API de Datadog en el espacio de nombres del clúster.

`provider.aws`
: _objeto_
<br/>ID de cuenta de AWS, región y ARN de rol IRSA opcional. Datadog Operator admite implementaciones de AWS mediante la conexión inversa a Datadog.

`identity.serviceAccountName`
: _cadena_
<br/>Cuenta de servicio existente para las cargas de trabajo del motor. Si se omite, Datadog Operator crea una cuenta de servicio con el nombre del clúster.

`components`
: **requerido** - _objeto_
<br/>Configuraciones de los componentes del motor y de los Workers de canalización. Consulte [Componentes del motor](#engine-components) y [Pipelines y puertos](#pipelines-and-ports).

`global`
: _objeto_
<br/>Etiquetas compartidas, anotaciones, variables de entorno, volúmenes, montajes de volúmenes, tolerancias, afinidad, restricciones de distribución de topología y configuraciones del presupuesto de interrupción de pods.

`nodeConfigOverrides`
: _objeto_
<br/>Anulaciones combinadas en la configuración de nodos del motor, incluyendo `default_index_root_uri`.

`imageOverrides`
: _objeto_
<br/>Repositorios de imágenes, etiquetas, resúmenes, políticas de extracción y secretos de extracción de imágenes de carga de trabajo. Consulte [Anulaciones de imagen](#image-overrides).

`provider.aws.irsaRoleARN` se aplica a la cuenta de servicio creada por Datadog Operator. Para una cuenta de servicio existente, configure su anotación IRSA y su política de confianza IAM por separado. Los Workers utilizan sus propias cuentas de servicio; establezca el `identity.serviceAccountName` de una canalización para usar una identidad existente.

### Componentes del motor {#engine-components}

Las entradas requeridas de los componentes del motor son `metastore`, `indexer`, `searcher`, `controlPlane` y `janitor`. Las entradas opcionales `compactor` y `readOnlyMetastore` habilitan esas cargas de trabajo cuando se configuran. Cada componente admite la configuración de réplicas y recursos, con ajustes adicionales para el almacenamiento y la programación.

Datadog recomienda encarecidamente habilitar `compactor` para aislar la compactación de la indexación y escalar los compactadores de forma independiente. Establezca sus solicitudes y límites de recursos utilizando la [guía de dimensionamiento][4].

Los metastores primario y de solo lectura requieren una referencia a un Secret de conexión a la base de datos en `database.uriSecretRef`. Datadog Operator implementa las cargas de trabajo del metastore; usted aprovisiona y administra sus bases de datos PostgreSQL. Consulte [Réplicas de lectura de Metastore][5].

### Pipelines y puertos {#pipelines-and-ports}

Establezca el ID de cada canalización existente en `spec.components.pipelines[].pipelineID`. Cada entrada crea un recurso `DatadogObservabilityPipelinesWorker` administrado y un Service llamado `<CLUSTER_NAME>-pipeline-<PIPELINE_NAME>`.

Datadog Operator proporciona el punto de conexión de destino BYOC del Worker, el sitio de Datadog y la clave de API compartida. Si se configura TLS para la interfaz REST del motor, la URL de destino utiliza HTTPS. Configure los certificados y la configuración de confianza para esa conexión por separado.

Los nombres de los puertos controlan la configuración automática de la dirección de origen. Utilice un nombre de puerto exacto de la siguiente tabla en `spec.components.pipelines[].ports[].name`. Datadog Operator establece la variable de entorno correspondiente en `0.0.0.0:<PORT>`, utilizando el valor `port` de esa entrada, y crea los puertos del contenedor y del Service.

| Nombre del puerto | Variable de entorno de la dirección de origen |
|---|---|
| `otlp-grpc` | `DD_OP_SOURCE_OTEL_GRPC_ADDRESS` |
| `otlp-http` | `DD_OP_SOURCE_OTEL_HTTP_ADDRESS` |
| `datadog-agent` | `DD_OP_SOURCE_DATADOG_AGENT_ADDRESS` |
| `splunk-tcp` | `DD_OP_SOURCE_SPLUNK_TCP_ADDRESS` |
| `splunk-hec` | `DD_OP_SOURCE_SPLUNK_HEC_ADDRESS` |
| `http-server` | `DD_OP_SOURCE_HTTP_SERVER_ADDRESS` |
| `fluent` | `DD_OP_SOURCE_FLUENT_ADDRESS` |
| `logstash` | `DD_OP_SOURCE_LOGSTASH_ADDRESS` |
| `syslog` | `DD_OP_SOURCE_SYSLOG_ADDRESS` |
| `socket` | `DD_OP_SOURCE_SOCKET_ADDRESS` |
| `aws-firehose` | `DD_OP_SOURCE_AWS_DATA_FIREHOSE_ADDRESS` |
| `sumo-logic` | `DD_OP_SOURCE_SUMO_LOGIC_ADDRESS` |
| `prom-pushgw` | `DD_OP_SOURCE_PROMETHEUS_PUSHGATEWAY_ADDRESS` |
| `prom-rem-write` | `DD_OP_SOURCE_PROMETHEUS_REMOTE_WRITE_ADDRESS` |

Si utiliza un nombre de puerto fuera de esta tabla, establezca explícitamente la variable de entorno `DD_OP_SOURCE_*_ADDRESS` de la fuente en `spec.components.pipelines[].env`. Declarar el puerto por sí solo no configura el listener de la fuente del Worker.

Por ejemplo:

| Fuente | Nombre del puerto | Puerto de ejemplo |
|---|---|---:|
| OpenTelemetry gRPC | `otlp-grpc` | `4317` |
| OpenTelemetry HTTP | `otlp-http` | `4318` |
| Datadog Agent | `datadog-agent` | `8282` |

Agregar un puerto no crea ni cambia la definición de la fuente de la canalización en Datadog. Haga coincidir la fuente de la canalización, el puerto del Worker y el protocolo del remitente. Los Services de Worker utilizan conectividad interna del clúster; las fuentes de registro necesitan acceso de red a esos Services.

Agregue más entradas para implementar múltiples canalizaciones. Mantenga único el `name` de cada entrada. Cambiar el nombre de una entrada crea un nuevo recurso de Worker y elimina el anterior, lo que cambia su punto de conexión y el ciclo de vida del búfer.

### Recursos y almacenamiento {#resources-and-storage}

Establezca los recursos en `spec.components.<COMPONENT>.resources` o en una entrada de `spec.components.pipelines`. El Operator deriva la configuración de la caché del motor y de la cola a partir de la configuración de recursos y almacenamiento. Elija la capacidad, las réplicas, el almacenamiento y la ubicación de los nodos para su carga de trabajo. Consulte [Configuración de recursos del Operator][4].

Configure el almacenamiento persistente para indexers, searchers o Workers en `storage.volumeClaimTemplate`. Elija la StorageClass y la capacidad antes de crear la carga de trabajo. Para el almacenamiento en búfer del Worker, configure tanto el búfer de la canalización de observabilidad como el almacenamiento persistente del Worker. Consulte [Durabilidad del búfer de disco][6].

## Estado y reconciliación {#status-and-reconciliation}

Inspeccione el clúster y sus recursos de Worker:

```shell
kubectl get datadogbyoccluster <CLUSTER_NAME> -n <NAMESPACE_NAME> -o yaml
kubectl get datadogobservabilitypipelinesworkers -n <NAMESPACE_NAME>
```

Compruebe lo siguiente en `status.conditions`:

- `Reconciled=True`: los recursos administrados coinciden con la configuración deseada.
- `Available=True`: las cargas de trabajo del motor configuradas y los Workers administrados están disponibles.

Verifique el `observedGeneration`, `reason` y `message` de cada condición. Los errores de configuración pueden reportarse durante la reconciliación después de que Kubernetes acepte el recurso. Verifique también la conexión de Datadog y envíe un registro de prueba; la disponibilidad de la carga de trabajo por sí sola no verifica la ingesta.

Realice cambios en el manifiesto principal de `DatadogBYOCCluster`. El Operator revierte las ediciones directas a los recursos administrados, incluidos los Workers secundarios, e informa conflictos con recursos que no posee. Consulte [Solución de problemas de BYOC][7].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://helm.sh/
[2]: https://kubernetes.io/docs/tasks/tools/install-kubectl/
[3]: /es/byoc-logs/install/datadog_operator/
[4]: /es/byoc-logs/operate/sizing/#operator-resource-configuration
[5]: /es/byoc-logs/configure/metastore_read_replicas/
[6]: /es/byoc-logs/operate/disk_buffer_durability/
[7]: /es/byoc-logs/operate/troubleshooting/