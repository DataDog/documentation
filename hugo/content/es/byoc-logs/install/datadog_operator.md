---
description: Implemente un nuevo clúster de BYOC y los Workers de Observability Pipelines
  en Amazon EKS con el Datadog Operator.
further_reading:
- link: /containers/datadog_operator/crd_byoccluster/
  tag: Documentación
  text: Configuración de DatadogBYOCCluster
- link: /containers/datadog_operator/crd_byoccluster/#image-overrides
  tag: Documentación
  text: Configurar anulaciones de imágenes
- link: /byoc-logs/operate/troubleshooting/
  tag: Documentación
  text: Solución de problemas de BYOC
- link: https://www.datadoghq.com/blog/simplify-byoc-cluster-operations-with-datadog-operator/
  tag: Blog
  text: Simplifique las operaciones del clúster de BYOC con el Datadog Operator
title: Instale BYOC Logs con el Datadog Operator
---
## Descripción general {#overview}

Utilice Datadog Operator v1.33.0 o posterior para implementar un nuevo clúster de BYOC en Amazon EKS. Un recurso personalizado `DatadogBYOCCluster` declara los componentes del motor de BYOC y los Workers de Observability Pipelines que les envían registros. El Operator crea y reconcilia sus recursos de Kubernetes, configura la conexión entre los Workers y los indexadores e informa sobre su disponibilidad.

Esta guía cubre nuevas implementaciones en AWS mediante la [conexión inversa a Datadog][1]. El Operator no admite la configuración de Ingress de BYOC. Si su implementación requiere Ingress, comuníquese con su representante de Datadog. Para GCP o Azure, utilice las [guías de instalación de Helm][2].

El Operator utiliza imágenes predeterminadas para el motor de BYOC y los Workers. Actualizar el Operator también actualiza estas imágenes predeterminadas. Las etiquetas o los digests de imagen explícitos en `spec.imageOverrides` fijan la imagen correspondiente. Consulte [Anulaciones de imágenes][3].

## Requisitos previos {#prerequisites}

- BYOC Logs y Observability Pipelines habilitados en su organización de Datadog. Para solicitar acceso a BYOC Logs, comuníquese con su equipo de cuenta de Datadog o con el [Soporte de Datadog][22].
- Un clúster de EKS que cumpla con los [requisitos del clúster de Kubernetes para BYOC][21], con acceso `kubectl` y Helm instalado.
- Un bucket de S3 y una base de datos PostgreSQL accesibles desde los pods de BYOC. El Operator no aprovisiona estos servicios. Consulte los [requisitos previos de AWS][4].
- Un rol de IAM con los [permisos de S3 requeridos][5] y una política de confianza de IRSA para la cuenta de servicio de BYOC.
- Un aprovisionador de volúmenes persistentes y una StorageClass, ya sea configurada como predeterminada o especificada en las plantillas de reclamo de volumen.
- Acceso de salida a Datadog y registros de imágenes, además de conectividad a S3 y PostgreSQL. Las fuentes de registro deben poder acceder al Servicio del Worker.

El ejemplo utiliza una réplica por componente requerido. Dimensione los [recursos, réplicas y almacenamiento][7] para su carga de trabajo. Los ajustes omitidos utilizan los [valores predeterminados del Operator][7].

### Configure el rol de IAM {#configure-the-iam-role}

Para este ejemplo, configure el [rol de IRSA][6] para que confíe en `system:serviceaccount:byoc:byoc-demo` con la audiencia `sts.amazonaws.com`. Establezca su ARN en `spec.provider.aws.irsaRoleARN`. El Operator crea la cuenta de servicio `byoc-demo` en el espacio de nombres `byoc`.

## Instale Datadog Operator {#install-the-operator}

El controlador de BYOC está deshabilitado de forma predeterminada. Habilítelo e instale tanto los CRD `DatadogBYOCCluster` como `DatadogObservabilityPipelinesWorker`. El Operator crea el recurso `DatadogBYOCCluster`; el Operator crea y administra sus recursos de Worker.

Agregue el repositorio de charts de Datadog:

```shell
helm repo add datadog https://helm.datadoghq.com
helm repo update
```

Para una nueva instalación del Operator dedicada a BYOC, cree `operator-values.yaml`. Estos ajustes habilitan los controladores y CRD de BYOC y deshabilitan los controladores y CRD no relacionados que están habilitados de forma predeterminada:

```yaml
datadogBYOCCluster:
  enabled: true
datadogAgent:
  enabled: false
datadogAgentInternal:
  enabled: false
datadogCSIDriver:
  enabled: false

datadogCRDs:
  crds:
    datadogAgents: false
    datadogMetrics: false
    datadogPodAutoscalers: false
    datadogPodAutoscalerClusterProfiles: false
    datadogMonitors: false
    datadogCSIDrivers: false
    datadogAgentInternals: false
    datadogInstrumentations: false
    datadogBYOCClusters: true
    datadogObservabilityPipelinesWorkers: true

watchNamespaces:
  - ""
```

Utilice la versión 2.33.0 o posterior del chart de Helm de Datadog Operator con la imagen predeterminada del Operator incluida en el chart. La versión del chart y la versión de la imagen del Operator son números de versión independientes.

`watchNamespaces: [""]` observa todos los espacios de nombres, incluido el espacio de nombres `byoc` utilizado en esta guía. Para restringir el contexto de observación, enumere los espacios de nombres que desea administrar, incluido `byoc`. Si omite este ajuste, el Operator solo observa su espacio de nombres de instalación.

Para una nueva instalación del Operator, ejecute:

```shell
helm install datadog-operator datadog/datadog-operator \
  --version 2.33.0 \
  --namespace datadog \
  --create-namespace \
  --values operator-values.yaml
```

Si ya hay un Operator instalado, habilite `datadogBYOCCluster` y los dos CRD relacionados con BYOC en su archivo de valores existente. Actualice ese release en su espacio de nombres existente. Conserve otros controladores y CRD habilitados. No aplique los ajustes de `false` del ejemplo anterior. Incluya `byoc` en su contexto de observación. Consulte [Instalación del Operator][9].

Verifique que ambos CRD estén instalados y que el pod del Operator se esté ejecutando:

```shell
kubectl get crd datadogbyocclusters.datadoghq.com \
  datadogobservabilitypipelinesworkers.datadoghq.com
kubectl get pods -n datadog
```

## Cree la canalización {#create-the-pipeline}

Cree la canalización de Observability Pipelines antes de aplicar el recurso BYOC. El Operator implementa Workers para una canalización existente. No crea la canalización.

1. Abra [Observability Pipelines][10] y cree una canalización.
2. Elija una [fuente][11].
3. Configure los procesadores que necesite y un [destino BYOC][12]. El Operator proporciona el punto de conexión de destino al Worker.
4. Guarde la canalización y copie su ID de canalización. Utilice este ID en `spec.components.pipelines[].pipelineID`.

## Cree el espacio de nombres y los secretos {#create-the-namespace-and-secrets}

Cree el espacio de nombres:

```shell
kubectl create namespace byoc
```

Almacene la clave de API de Datadog y el URI de conexión de PostgreSQL en los secretos de este espacio de nombres:

```shell
kubectl create secret generic datadog-secret \
  --namespace byoc \
  --from-literal=api-key='<DATADOG_API_KEY>'

kubectl create secret generic byoc-postgres \
  --namespace byoc \
  --from-literal=primary-uri='postgresql://<USERNAME>:<PASSWORD>@<HOST>:<PORT>/<DATABASE>'
```

Utilice los parámetros de conexión de base de datos requeridos por su servicio de PostgreSQL, incluidos los parámetros TLS cuando sea necesario. Codifique para URL los caracteres especiales del nombre de usuario y la contraseña.

## Cree el clúster BYOC {#create-the-byoc-cluster}

Guarde la siguiente configuración como `byoc-cluster.yaml`. Reemplace `<AWS_ACCOUNT_ID>`, `<BYOC_ROLE>`, `<PIPELINE_ID>` y `<S3_BUCKET>`. Establezca la región de AWS para que coincida con la del bucket y establezca `spec.datadog.site` en su [sitio de Datadog][13]. Reemplace `<SOURCE_PORT_NAME>` y `<SOURCE_PORT>` por el [nombre del puerto y el número de puerto][19] de la fuente que configuró en la canalización.

```yaml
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
```

Aplique el recurso:

```shell
kubectl apply -f byoc-cluster.yaml
```

El Operator establece el destino del Worker en el punto de conexión del indexador del clúster. El Worker hereda el sitio de Datadog compartido y la clave de API. No instale una versión de Helm de Worker independiente para la misma entrada en `spec.components.pipelines`.

## Verifique la implementación {#verify-the-deployment}

Inspeccione el recurso BYOC, su Worker administrado y las cargas de trabajo:

```shell
kubectl get datadogbyoccluster byoc-demo -n byoc -o yaml
kubectl get datadogobservabilitypipelinesworkers -n byoc
kubectl get pods,services,pvc -n byoc
kubectl wait --for=condition=Available \
  datadogbyoccluster/byoc-demo -n byoc --timeout=10m
```

Compruebe que `Reconciled` y `Available` sean `True` para la generación actual del recurso. `Available` agrega el estado de las cargas de trabajo; no verifica que un registro haya llegado a BYOC. Si el tiempo de espera se agota, inspeccione las condiciones, los eventos del pod y el estado del PVC utilizando la [guía de solución de problemas][14].

En Datadog, abra la [página de **BYOC Logs**][20] y confirme que el clúster esté conectado.

### Envíe un registro de prueba {#send-a-test-log}

Envíe un registro de prueba a través de la fuente configurada en su canalización. Para las fuentes que envían registros al Worker, utilice la dirección del Servicio `byoc-demo-pipeline-default.byoc.svc.cluster.local` con el puerto y el protocolo de fuente configurados. Este Servicio es accesible desde dentro del clúster de Kubernetes. Siga la [documentación de la fuente][11] para la configuración del remitente.

En [Log Explorer][15], seleccione el índice BYOC Logs del clúster y confirme que aparezca el registro de prueba.

## Configure una implementación de producción {#configure-a-production-deployment}

- Establezca las solicitudes de recursos, los límites de memoria, el número de réplicas y el almacenamiento utilizando la [guía de dimensionamiento][7].
- Configure [los búferes persistentes del Worker y el tiempo de apagado][16] para sus requisitos de ingesta.
- Configure el [escalado automático][17] y el [monitoreo][18]. Implemente el Datadog Agent o DogStatsD por separado para recopilar métricas del motor.
- Agregue componentes opcionales, múltiples canalizaciones y configuraciones de programación compartidas utilizando la [referencia de CRD][8].
- Actualice el manifiesto `DatadogBYOCCluster` para cambiar las cargas de trabajo administradas. El Operator reconcilia las ediciones manuales de los recursos generados con la configuración declarada.

## Elimine la implementación {#delete-the-deployment}

Detenga las fuentes de registros aguas arriba y permita que los Workers se vacíen antes de eliminar el clúster:

```shell
kubectl delete datadogbyoccluster byoc-demo -n byoc
```

El Operator espera a que los Workers administrados se eliminen antes de eliminar el indexador. Mantenga el Operator en ejecución hasta que finalice la limpieza. El orden de apagado no garantiza que los búferes se vacíen dentro de su período de gracia de terminación configurado.

Eliminar el clúster no elimina el bucket de S3 ni la base de datos PostgreSQL correspondientes. Inspeccione los PVC restantes antes de cualquier limpieza de almacenamiento por separado; pueden contener datos almacenados en búfer. Elimine el Operator solo después de que haya finalizado la limpieza de sus recursos administrados y ningún otro recurso dependa de él.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/byoc-logs/introduction/network/
[2]: /es/byoc-logs/install/
[3]: /es/containers/datadog_operator/crd_byoccluster/#image-overrides
[4]: /es/byoc-logs/install/aws_eks/#prerequisites
[5]: /es/byoc-logs/install/aws_eks/#iam-access-for-s3
[6]: https://docs.aws.amazon.com/eks/latest/userguide/associate-service-account-role.html
[7]: /es/byoc-logs/operate/sizing/#operator-resource-configuration
[8]: /es/containers/datadog_operator/crd_byoccluster/
[9]: https://github.com/DataDog/datadog-operator/blob/main/docs/installation.md
[10]: https://app.datadoghq.com/observability-pipelines
[11]: /es/observability_pipelines/sources/
[12]: /es/observability_pipelines/destinations/datadog_byoc_logs/
[13]: /es/getting_started/site/
[14]: /es/byoc-logs/operate/troubleshooting/
[15]: https://app.datadoghq.com/logs
[16]: /es/byoc-logs/operate/disk_buffer_durability/
[17]: /es/byoc-logs/operate/autoscaling/#configure-autoscaling-with-the-operator
[18]: /es/byoc-logs/operate/monitoring/
[19]: /es/containers/datadog_operator/crd_byoccluster/#pipelines-and-ports
[20]: https://app.datadoghq.com/byoc-logs
[21]: /es/byoc-logs/install/#kubernetes-cluster-requirements
[22]: /es/help/