---
aliases:
- /es/agent/kubernetes/daemonset_setup
- /es/agent/kubernetes/helm
- /es/agent/kubernetes/installation
description: Instale y configure el Datadog Agent en Kubernetes utilizando el Datadog
  Operator, Helm o kubectl
further_reading:
- link: /agent/kubernetes/configuration
  tag: Documentación
  text: Configure el Datadog Agent en Kubernetes con más detalle
- link: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md#all-configuration-options
  tag: Código fuente
  text: Chart de Helm de Datadog - todas las opciones de configuración
- link: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md#upgrading
  tag: Código fuente
  text: Actualización de Helm de Datadog
title: Instale el Datadog Agent en Kubernetes
---
## Descripción general {#overview}

Esta página proporciona instrucciones sobre la instalación del Datadog Agent en un entorno de Kubernetes.

Para obtener documentación y ejemplos específicos de las principales distribuciones de Kubernetes, incluidas AWS Elastic Kubernetes Service (EKS), Azure Kubernetes Service (AKS), Google Kubernetes Engine (GKE), Red Hat OpenShift, Rancher y Oracle Container Engine for Kubernetes (OKE), consulte [Distribuciones de Kubernetes][1]. Para clústeres de Kubernetes de nodos mixtos (Linux y Windows), consulte [Instalar el Datadog Agent en Kubernetes con nodos de Windows][27].

Para obtener documentación y ejemplos específicos sobre la supervisión del plano de control de Kubernetes, consulte [Supervisión del plano de control de Kubernetes][2].

### Versiones mínimas de Kubernetes y del Datadog Agent {#minimum-kubernetes-and-datadog-agent-versions}

Algunas funciones relacionadas con versiones posteriores de Kubernetes requieren una versión mínima del Datadog Agent.

| Versión de Kubernetes | Versión del Agent | Versión del Cluster Agent | Motivo                                                                         |
| ------------------ | ------------- | --------------------- | ------------------------------------------------------------------------------ |
| 1.16.0+            | 7.19.0+       | 1.9.0+                | Obsolescencia de las métricas de Kubelet                                                    |
| 1.21.0+            | 7.36.0+       | 1.20.0+               | Obsolescencia de recursos de Kubernetes                                                |
| 1.22.0+            | 7.37.0+       | 7.37.0+               | Admite tokens dinámicos de cuenta de servicio                                         |
| 1.25.0+            | 7.40.0+       | 7.40.0+               | Admite el grupo de API `v1`                                                        |
| 1.33.0+            | 7.67.0+       | 7.67.0+               | Corrige incompatibilidades con `AllocatedResources` de Kubernetes en la salida de `/pods` |

Para una compatibilidad óptima, Datadog recomienda mantener su Cluster Agent y su Agent en versiones coincidentes.

## Instalación {#installation}

Utilice la página [Instalación en Kubernetes][16] en Datadog para guiarlo a través del proceso de instalación.

1. **Seleccione el método de instalación**

   Elija uno de los siguientes métodos de instalación:

   - [Datadog Operator][9] (recomendado): un [operador][10] de Kubernetes que puede usar para implementar el Datadog Agent en Kubernetes y OpenShift. Informa sobre el estado de la implementación, el estado de salud y los errores en el estado de "Custom Resource", y limita el riesgo de una configuración incorrecta gracias a opciones de configuración de nivel superior.
   - [Helm][11]
   - Instalación manual. Consulte [Instalar y configurar manualmente el Datadog Agent con un DaemonSet][12]
  
<div class="alert alert-info">Si planea implementar APM con <a href="/containers/kubernetes/apm">Single Step Instrumentation (SSI)</a> en su entorno de Kubernetes, instale el Datadog Agent en su propio namespace. SSI no instrumenta pods en el mismo namespace que el Datadog Agent.</div>

{{< tabs >}}
{{% tab "Datadog Operator" %}}
<div class="alert alert-info">Requiere <a href="https://helm.sh">Helm</a> y la <a href="https://kubernetes.io/docs/tasks/tools/#kubectl">CLI de kubectl</a>.</div>

2. **Instale el Datadog Operator**

   Para instalar el Datadog Operator en su namespace actual, ejecute:
   ```shell
   helm repo add datadog https://helm.datadoghq.com
   helm install datadog-operator datadog/datadog-operator
   kubectl create secret generic datadog-secret --from-literal api-key=<DATADOG_API_KEY>
   ```
   - Reemplace `<DATADOG_API_KEY>` con su [clave de API de Datadog][1].

3. **Configure `datadog-agent.yaml`**

   Cree un archivo, `datadog-agent.yaml`, que contenga:
   ```yaml
   apiVersion: datadoghq.com/v2alpha1
   kind: DatadogAgent
   metadata:
     name: datadog
   spec:
     global:
       clusterName: <CLUSTER_NAME>
       site: <DATADOG_SITE>
       credentials:
         apiSecret:
           secretName: datadog-secret
           keyName: api-key
   ```
   - Reemplace `<CLUSTER_NAME>` con un nombre para su clúster. 
   - Reemplace `<DATADOG_SITE>` con su [sitio de Datadog][2]. Su sitio es {{< region-param key="dd_site" code="true" >}}. (Asegúrese de que esté seleccionado el SITE correcto a la derecha).

4. **Implemente el Agent con el archivo de configuración anterior**

   Ejecute:
   ```shell
   kubectl apply -f datadog-agent.yaml
   ```

[1]: https://app.datadoghq.com/organization-settings/api-keys
[2]: /es/getting_started/site
{{% /tab %}}
{{% tab "Helm" %}}
<div class="alert alert-info">Requiere <a href="https://helm.sh">Helm</a>.</div>

2. **Agregue el repositorio de Helm de Datadog**

   Ejecute:
   ```shell
   helm repo add datadog https://helm.datadoghq.com
   helm repo update
   kubectl create secret generic datadog-secret --from-literal api-key=<DATADOG_API_KEY>
   ```

   - Reemplace `<DATADOG_API_KEY>` con su [clave de API de Datadog][1].

3. **Configure `datadog-values.yaml`**

   Cree un archivo, `datadog-values.yaml`, que contenga:
   ```yaml
   datadog:
    apiKeyExistingSecret: datadog-secret
    clusterName: <CLUSTER_NAME>
    site: <DATADOG_SITE>
   ```
   
   - Reemplace `<CLUSTER_NAME>` con un nombre para su clúster.
   - Reemplace `<DATADOG_SITE>` con su [sitio de Datadog][2]. Su sitio es {{< region-param key="dd_site" code="true" >}}. (Asegúrese de que el SITE correcto esté seleccionado a la derecha).

4. **Implemente el Agent con el archivo de configuración anterior**

   Ejecute:

   ```shell
   helm install datadog-agent -f datadog-values.yaml datadog/datadog
   ```

[1]: https://app.datadoghq.com/organization-settings/api-keys
[2]: /es/getting_started/site

{{% /tab %}}
{{< /tabs >}}

5. **Confirme la instalación del Agent**

   Verifique que los pods del Agent (etiquetados con `app.kubernetes.io/component:agent`) aparezcan en la página [Containers][13] en Datadog. Los pods del Agent se detectan a los pocos minutos de la implementación.

<div class="alert alert-info">

<code>&lt;CLUSTER_NAME&gt;</code> le permite definir el contexto de los hosts y Cluster Checks. Este nombre único debe consistir en tokens separados por puntos y cumplir con las siguientes restricciones:
<ul>
  <li/>Solo debe contener letras minúsculas, números y guiones
  <li/>Debe comenzar con una letra
  <li/>Debe terminar con un número o una letra
  <li/>Debe tener 80 caracteres o menos
</ul>
</div>

### Instalación sin privilegios {#unprivileged-installation}

Para ejecutar una instalación sin privilegios, agregue el siguiente `securityContext` a su configuración en función de los `<USER_ID>` y `<GROUP ID>` deseados:

- Reemplace `<USER_ID>` con el UID para ejecutar el Datadog Agent. Datadog recomienda establecer este valor en `100` para el usuario `dd-agent` preexistente [para Datadog Agent v7.48+][26].
- Reemplace `<GROUP_ID>` con el ID de grupo que posee el socket de Docker o containerd.

Esto establece el `securityContext` a nivel de pod para el Agent.

{{< tabs >}}
{{% tab "Datadog Operator" %}}
Para ejecutar una instalación sin privilegios, agregue lo siguiente a `datadog-agent.yaml`:

{{< highlight yaml "hl_lines=14-19" >}}
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  global:
    clusterName: <CLUSTER_NAME>
    site: <DATADOG_SITE>
    credentials:
      apiSecret:
        secretName: datadog-secret
        keyName: api-key

  override:
    nodeAgent:
      securityContext:
        runAsUser:  <USER_ID>
        supplementalGroups:
          - <GROUP_ID>
{{< /highlight >}}

Luego, implemente el Agent:

```shell
kubectl apply -f datadog-agent.yaml
```

{{% /tab %}}
{{% tab "Helm" %}}
Para ejecutar una instalación sin privilegios, agregue lo siguiente a su archivo `datadog-values.yaml`:

{{< highlight yaml "hl_lines=5-8" >}}
datadog:
  apiKeyExistingSecret: datadog-secret
  clusterName: <CLUSTER_NAME>
  site: <DATADOG_SITE>
  securityContext:
    runAsUser: <USER_ID>
    supplementalGroups:
      - <GROUP_ID>
{{< /highlight >}}

Luego, implemente el Agent:

```shell
helm install datadog-agent -f datadog-values.yaml datadog/datadog
```

{{% /tab %}}
{{< /tabs >}}

### Registros de contenedores {#container-registries}

Datadog publica imágenes de contenedores en Datadog Container Registry, Google Artifact Registry (GAR), Amazon ECR, Azure ACR y Docker Hub:

{{% container-images-table %}}

De forma predeterminada, el chart de Datadog Agent Helm determina el registro de imágenes del Agent a partir de su sitio de Datadog, el tipo de clúster y `registryMigrationMode`. Dependiendo de estos valores y de las exclusiones del entorno, las imágenes del Agent pueden extraerse de Datadog Container Registry (`registry.datadoghq.com`) o de un registro específico del sitio. El chart de Datadog Operator se incluye de forma predeterminada como dependencia del chart de Datadog Agent Helm. A partir de la versión 2.19.0 del chart de Datadog Operator, cuando instala el Operator a través de esa dependencia, el `registryMigrationMode` del chart de Datadog Agent Helm se aplica a las imágenes del Agent gestionadas por el Operator. El chart de Helm del Operator en sí no define `registryMigrationMode`; la imagen del pod del Operator se controla por separado mediante el valor `image.repository` del chart del Operator.

<div class="alert alert-warning">Docker Hub está sujeto a límites de frecuencia para la descarga de imágenes. Si no es cliente de Docker Hub, Datadog recomienda que actualice la configuración de su Datadog Agent y Cluster Agent para realizar la extracción desde otro registro. Para obtener instrucciones, consulte <a href="/agent/guide/changing_container_registry">Cambiar su registro de contenedores</a>.</div>

{{< tabs >}}
{{% tab "Datadog Operator" %}}

A partir de la versión 2.19.0 del chart de Datadog Operator, cuando el Operator se instala a través de la dependencia del chart de Datadog Agent Helm, el `registryMigrationMode` del chart de Datadog Agent Helm puede usar `registry.datadoghq.com` para las imágenes del Agent gestionadas por el Operator. Las versiones anteriores extraían las imágenes del Agent de registros específicos del sitio (`gcr.io/datadoghq`, `eu.gcr.io/datadoghq`, `asia.gcr.io/datadoghq` o `datadoghq.azurecr.io`). Para seguir usando los registros específicos del sitio anteriores para las imágenes del Agent en esta ruta de implementación, establezca `registryMigrationMode: ""` en el `values.yaml` de su chart de Datadog Agent Helm. Esta configuración no tiene efecto cuando se establece explícitamente un registro, y no es una configuración en el chart de Operator independiente. Para usar un registro diferente para la imagen del pod del Operator, establezca `image.repository` en el `values.yaml` de su chart de Helm del Operator.

Para usar un registro de contenedores diferente, modifique `global.registry` en `datadog-agent.yaml`.

Por ejemplo, para usar Amazon ECR:

{{< highlight yaml "hl_lines=8">}}
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  global:
    clusterName: <CLUSTER_NAME>
    registry: public.ecr.aws/datadog
    site: <DATADOG_SITE>
    credentials:
      apiSecret:
        secretName: datadog-secret
        keyName: api-key
{{< /highlight >}}

{{% /tab %}}
{{% tab "Helm" %}}

Para usar un registro de contenedores diferente, modifique `registry` en `datadog-values.yaml`.

Por ejemplo, para usar Amazon ECR:

{{< highlight yaml "hl_lines=1">}}
registry: public.ecr.aws/datadog
datadog:
  apiKeyExistingSecret: datadog-secret
  site: <DATADOG_SITE>
{{< /highlight >}}

{{% /tab %}}
{{< /tabs >}}

Para obtener más información, consulte [Cambiar su registro de contenedores][17].

### Desinstalar {#uninstall}

{{< tabs >}}
{{% tab "Datadog Operator" %}}

```shell
kubectl delete datadogagent datadog
helm delete datadog-operator
```

Este comando elimina todos los recursos de Kubernetes creados al instalar Datadog Operator y desplegar el Datadog Agent.
{{% /tab %}}
{{% tab "Helm" %}}

```shell
helm uninstall datadog-agent
```
{{% /tab %}}
{{< /tabs >}}

## Próximos pasos {#next-steps}

### Monitoree su infraestructura en Datadog {#monitor-your-infrastructure-in-datadog}
Utilice la página [Containers][13] para obtener visibilidad de su infraestructura de contenedores, con métricas de recursos y búsqueda facetada. Para obtener información sobre cómo utilizar la página Containers, consulte [Containers View][14].

Utilice la página [Container Images][18] para obtener información sobre cada imagen utilizada en su entorno. Esta página también muestra las vulnerabilidades detectadas en sus imágenes de contenedor por [Cloud Security][19]. Para obtener información sobre cómo utilizar la página Container Images, consulte [Containers Images View][20].

La sección [Kubernetes][21] presenta una descripción general de todos sus recursos de Kubernetes. [Orchestrator Explorer][22] le permite monitorear el estado de los pods, las implementaciones y otros conceptos de Kubernetes en un espacio de nombres o zona de disponibilidad específicos, ver las especificaciones de recursos de los pods con errores dentro de una implementación, correlacionar la actividad de los nodos con los registros relacionados y más. La página [Resource Utilization][23] proporciona información sobre cómo sus cargas de trabajo de Kubernetes utilizan sus recursos informáticos en toda su infraestructura. Para obtener información sobre cómo utilizar estas páginas, consulte [Orchestrator Explorer][24] y [Kubernetes Resource Utilization][25].

### Habilite funciones {#enable-features}

{{< whatsnext >}}
  {{< nextlink href="/containers/kubernetes/apm">}}<u>APM para Kubernetes</u>: Configure y ajuste la recopilación de trazas para su aplicación de Kubernetes.{{< /nextlink >}}
  {{< nextlink href="/agent/kubernetes/log">}}<u>Recopilación de registros en Kubernetes</u>: Configure la recopilación de registros en un entorno de Kubernetes.{{< /nextlink >}}
  {{< nextlink href="/agent/kubernetes/prometheus">}}<u>Prometheus y OpenMetrics</u>: Recopile sus métricas expuestas de Prometheus y OpenMetrics de su aplicación que se ejecuta dentro de Kubernetes.{{< /nextlink >}}
  {{< nextlink href="/agent/kubernetes/control_plane">}}<u>Monitoreo del plano de control</u>: Haga un seguimiento del servidor de API de Kubernetes, del administrador de controladores, del planificador y de etcd.{{< /nextlink >}}
  {{< nextlink href="/agent/kubernetes/configuration">}}<u>Configuración adicional</u>: Recopile eventos, anule la configuración del proxy, envíe métricas personalizadas con DogStatsD, configure la lista de permitidos y la lista de bloqueados de contenedores, y consulte la lista completa de variables de entorno disponibles.{{< /nextlink >}}
{{< /whatsnext >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/agent/kubernetes/distributions
[2]: /es/agent/kubernetes/control_plane
[3]: /es/infrastructure/livecontainers/configuration/
[4]: /es/agent/kubernetes/configuration/
[5]: /es/agent/kubernetes/integrations/
[6]: /es/agent/kubernetes/apm/
[7]: /es/agent/kubernetes/log/
[9]: /es/containers/datadog_operator
[10]: https://kubernetes.io/docs/concepts/extend-kubernetes/operator/
[11]: https://helm.sh
[12]: /es/containers/guide/kubernetes_daemonset/
[13]: https://app.datadoghq.com/containers
[14]: /es/infrastructure/containers
[15]: /es/containers/kubernetes/apm
[16]: https://app.datadoghq.com/account/settings/agent/latest?platform=kubernetes
[17]: /es/containers/guide/changing_container_registry/
[18]: https://app.datadoghq.com/containers/images
[19]: /es/security/cloud_security_management
[20]: /es/infrastructure/containers/container_images
[21]: https://app.datadoghq.com/kubernetes
[22]: https://app.datadoghq.com/orchestration/overview
[23]: https://app.datadoghq.com/orchestration/resource/pod
[24]: /es/infrastructure/containers/orchestrator_explorer
[25]: /es/infrastructure/containers/kubernetes_resource_utilization
[26]: /es/data_security/kubernetes/#running-container-as-root-user
[27]: /es/containers/guide/kubernetes-windows-deployments