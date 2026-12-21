---
description: Aprenda a configurar un metastore de solo lectura respaldado por una
  réplica de lectura de base de datos para escalar la búsqueda en BYOC para Logs
further_reading:
- link: /byoc-logs/configure/
  tag: Documentación
  text: Configure BYOC para Logs
- link: /byoc-logs/operate/sizing/
  tag: Documentación
  text: Dimensione su clúster
- link: /byoc-logs/operate/best_practices/
  tag: Documentación
  text: Mejores prácticas
title: Réplicas de lectura de metastore
---
## Descripción general {#overview}

De forma predeterminada, todos los indexadores y buscadores de un clúster de BYOC (Bring Your Own Cloud) para Logs leen los metadatos del índice de la misma base de datos de metastore. Puede implementar un metastore de solo lectura respaldado por una réplica de lectura de base de datos para que los buscadores consulten la réplica en su lugar. Esto escala las solicitudes de búsqueda independientemente de la indexación y aísla la ruta de búsqueda de la ruta de indexación.

## Requisito previo: una réplica de lectura de la base de datos {#prerequisite-a-read-replica-database}

Prepare una o más instancias de réplica de lectura de su base de datos PostgreSQL de metastore.

<div class="alert alert-info">Si utiliza Amazon Aurora, use un punto de conexión de lector en lugar de un punto de conexión de réplica de lectura individual. Un punto de conexión de lector equilibra la carga entre las réplicas disponibles y proporciona una mejor disponibilidad.</div>

## Cree un secreto de Kubernetes para la réplica de lectura {#create-a-kubernetes-secret-for-the-read-replica}

El metastore de solo lectura requiere una variable de entorno llamada `QW_METASTORE_READ_REPLICA_URI`. Establézcala en el URI de conexión de la instancia o las instancias de réplica de lectura, de forma similar a `QW_METASTORE_URI` para el metastore principal. Almacene este URI en un secreto de Kubernetes en su espacio de nombres de BYOC:

```shell
kubectl create secret generic byoclogs-metastore-read-replica-uri \
-n <NAMESPACE_NAME> \
--from-literal QW_METASTORE_READ_REPLICA_URI="postgres://<USERNAME>:<PASSWORD>@<READ_REPLICA_ENDPOINT>:<PORT>/<DATABASE>"
```

## Implemente el metastore de solo lectura {#deploy-the-read-only-metastore}

Agregue una sección `metastore_ro` a su archivo `datadog-values.yaml` para implementar el metastore de solo lectura. Como mínimo, establezca `metastore_ro.enabled` en `true` y configure `extraEnvFrom` para que haga referencia al secreto que creó:

{{< code-block lang="yaml" filename="datadog-values.yaml">}}
metastore_ro:
  enabled: true
  extraEnvFrom:
    - secretRef:
        name: byoclogs-metastore-read-replica-uri
{{< /code-block >}}

<div class="alert alert-info">Establezca el resto <code>metastore_ro</code> parámetros (como <code>podSize</code>, solicitudes y límites de recursos, y ubicación de nodos) para que coincidan con su <code>metastore</code> configuración principal.</div>

Actualice el release de su chart de Helm para aplicar el cambio:

```shell
helm upgrade <RELEASE_NAME> datadog/cloudprem \
  -n <NAMESPACE_NAME> \
  -f datadog-values.yaml
```

Una vez completada la actualización, los buscadores utilizan el metastore de solo lectura para atender las solicitudes de búsqueda, mientras que los indexadores continúan utilizando el metastore principal.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}