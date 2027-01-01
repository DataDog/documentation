---
aliases:
- /es/cloudprem/operate/autoscaling/
description: Configure Horizontal Pod Autoscalers para los workloads de indexer y
  compactor de BYOC for Logs.
further_reading:
- link: /byoc-logs/operate/sizing/
  tag: Documentación
  text: Dimensionamiento del clúster
- link: /byoc-logs/operate/monitoring/
  tag: Documentación
  text: Monitoree BYOC for Logs
- link: https://github.com/DataDog/helm-charts/blob/main/charts/cloudprem/values.yaml
  tag: Fuente
  text: Valores predeterminados del chart de Helm de CloudPrem
title: Escalar automáticamente indexadores y compactadores
---
## Descripción general {#overview}

El Helm chart `datadog/cloudprem` crea Horizontal Pod Autoscalers (HPAs) para los indexers y compactors independientes de BYOC (Bring Your Own Cloud) for Logs cuando los habilita. Los HPA están deshabilitados de forma predeterminada y cada componente se configura de forma independiente.

## Antes de comenzar {#before-you-begin}

Las siguientes instrucciones de Helm cubren los indexers y compactors independientes. Para un `DatadogBYOCCluster`, consulte la sección [Configure autoscaling con el Operator](#configure-autoscaling-with-the-operator).

Antes de habilitar el escalado automático, usted necesita:

- Una implementación de BYOC instalada con el Helm chart `datadog/cloudprem`.
- Versión del chart `0.4.6` o posterior para el escalado automático del compactador independiente.
- Kubernetes Metrics Server, u otra implementación de API de métricas, instalada en el clúster.
- Suficiente capacidad de nodos para el número máximo de pods de indexador y compactador.
- Solicitudes de CPU configuradas para las cargas de trabajo con escalado automático.

Los cálculos de HPA basados en CPU utilizan la solicitud de CPU del pod. Los indexadores obtienen las solicitudes de CPU de `indexer.podSize` o `indexer.resources.requests.cpu`. Para los compactadores independientes, configure `compactor.resources.requests.cpu`.

## Habilitar el escalado automático del indexador {#enable-indexer-autoscaling}

Para habilitar el HPA del indexador, establezca `indexer.autoscaling.enabled` en `true`:

```yaml
indexer:
  autoscaling:
    enabled: true
```

Cuando habilita el escalado automático del indexador, el HPA controla el número de pods del indexador e ignora `indexer.replicaCount`.

Configuración predeterminada del HPA del indexador:

| Configuración | Predeterminado | Descripción |
|---|---:|---|
| `indexer.autoscaling.minReplicas` | `2` | Número mínimo de pods del indexador |
| `indexer.autoscaling.maxReplicas` | `10` | Número máximo de pods del indexador |
| Objetivo de CPU | `70%` | Objetivo de utilización promedio de CPU en los pods del indexador |

## Habilitar el escalado automático del compactador {#enable-compactor-autoscaling}

Para habilitar el HPA del compactador, habilite los compactadores independientes y establezca `compactor.autoscaling.enabled` en `true`:

```yaml
enableStandaloneCompactors: true

compactor:
  autoscaling:
    enabled: true
```

El chart crea el HPA del compactador solo cuando establece `enableStandaloneCompactors` y `compactor.autoscaling.enabled` en `true`. Cuando habilita el escalado automático del compactador, el HPA controla el número de pods del compactador e ignora `compactor.replicaCount`.

Configuración predeterminada del HPA del compactador:

| Configuración | Predeterminado | Descripción |
|---|---:|---|
| `compactor.autoscaling.minReplicas` | `1` | Número mínimo de pods del compactador |
| `compactor.autoscaling.maxReplicas` | `10` | Número máximo de pods del compactador |
| Objetivo de CPU | `80%` | Objetivo de utilización promedio de CPU en los pods del compactador |

## Anular los valores predeterminados {#override-the-defaults}

Establezca `minReplicas` y `maxReplicas` junto con `enabled` para dimensionar el rango de escalado para su carga de trabajo. Utilice la guía [Dimensionamiento del clúster][1] para elegir un máximo que admita la capacidad de su nodo:

```yaml
indexer:
  autoscaling:
    enabled: true
    minReplicas: 4
    maxReplicas: 20
```

## Aplique la configuración {#apply-the-configuration}

Agregue los valores de autoscaling a su archivo de valores de BYOC y, luego, actualice su release:

```shell
helm upgrade <RELEASE_NAME> datadog/cloudprem \
  --namespace <NAMESPACE_NAME> \
  --values datadog-values.yaml
```

## Verifique los HPA {#verify-the-hpas}

Enumere los HPAs en el namespace de BYOC:

```shell
kubectl get hpa -n <NAMESPACE_NAME>
```

Describa un HPA para verificar las métricas y los eventos de escalado recientes:

```shell
kubectl describe hpa <RELEASE_NAME>-indexer -n <NAMESPACE_NAME>
kubectl describe hpa <RELEASE_NAME>-compactor -n <NAMESPACE_NAME>
```

`<RELEASE_NAME>-indexer` y `<RELEASE_NAME>-compactor` son los nombres de HPA predeterminados creados por el chart. Si configuró `nameOverride` o `fullnameOverride`, utilice los nombres resultantes en su lugar.

Si `kubectl get hpa` muestra `<unknown>` en la columna `TARGETS`, el HPA no puede leer las métricas de CPU. Verifique que la API de métricas se esté ejecutando y que los pods de destino tengan solicitudes de CPU.

## Configure autoscaling con el Operator {#configure-autoscaling-with-the-operator}

El Operator admite `autoscaling` en indexers, searchers, compactors y entradas individuales de Worker de canalización. Antes de configurar el autoscaling:

- Instale Metrics Server de Kubernetes o la API de métricas utilizada por su HPA.
- Establezca los resource requests.
- Aprovisione suficiente capacidad de nodo para el número máximo de réplicas.

Combine un objeto `autoscaling` en el componente correspondiente de `byoc-cluster.yaml`. Por ejemplo:

```yaml
spec:
  components:
    indexer:
      resources:
        requests:
          cpu: "4"
          memory: 16Gi
        limits:
          memory: 16Gi
      autoscaling:
        minReplicas: 2
        maxReplicas: 10
        metrics:
          - type: Resource
            resource:
              name: cpu
              target:
                type: Utilization
                averageUtilization: 70
        behavior:
          scaleDown:
            stabilizationWindowSeconds: 300
```

El objeto `autoscaling` del Operator no utiliza el campo `enabled` del Helm chart. Cuando `autoscaling` está configurado, el HPA administra el número de réplicas y se ignora la configuración `replicas` del componente. Omita `autoscaling` para administrar un número fijo de réplicas mediante el custom resource.

Aplique el manifest completo e inspeccione los HPAs generados:

```shell
kubectl apply -f byoc-cluster.yaml
kubectl get hpa -n <NAMESPACE_NAME>
kubectl describe hpa <CLUSTER_NAME>-indexer -n <NAMESPACE_NAME>
```

Para los Workers, coloque la configuración en la entrada correspondiente en `spec.components.pipelines`. Ajuste el tamaño de los [búferes persistentes y períodos de gracia para la terminación][2] para tener en cuenta el scale-down. Mantenga disponible la capacidad de los searchers para la conexión inversa a Datadog.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/byoc-logs/operate/sizing/
[2]: /es/byoc-logs/operate/disk_buffer_durability/