---
description: Cambie el ID de clúster de una implementación de BYOC Logs directamente
  o con una migración gradual.
further_reading:
- link: /byoc-logs/install/
  tag: Documentación
  text: Instalar BYOC Logs
- link: /byoc-logs/operate/monitoring/
  tag: Documentación
  text: Hacer un seguimiento de BYOC Logs
title: Cambiar el nombre de un clúster de BYOC Logs
---
## Descripción general {#overview}

El valor de Helm `config.cluster_id` identifica un clúster de BYOC Logs en Datadog. Cambiar este valor reinicia los nodos del clúster.

Cambiar el nombre de un clúster modifica los nombres de sus índices de BYOC Logs de `byoc--<old_cluster_id>--<index_name>` a `byoc--<new_cluster_id>--<index_name>`. Actualice los monitores y paneles que utilizan los nombres de índice antiguos.

Utilice la versión instalada del chart de Helm durante todo el cambio de nombre para que la operación no actualice también su implementación.

## Cambiar el nombre con tiempo de inactividad {#rename-with-downtime}

Utilice este procedimiento cuando las fallas temporales de ingesta y búsqueda sean aceptables.

1. Cambie `config.cluster_id` en el archivo de valores de Helm:

   ```yaml
   config:
     cluster_id: <NEW_CLUSTER_ID>
   ```

2. Actualice el release de Helm:

   ```shell
   helm upgrade <RELEASE_NAME> datadog/cloudprem \
     --version <CHART_VERSION> \
     --namespace <NAMESPACE_NAME> \
     --values datadog-values.yaml
   ```

3. Espere a que finalice el despliegue. Durante el despliegue, los nodos con diferentes ID de clúster no pueden comunicarse, lo que puede interrumpir la ingesta y la búsqueda.
4. Verifique que todos los pods estén listos y que la ingesta y la búsqueda se hayan recuperado.

## Cambiar el nombre sin tiempo de inactividad {#rename-without-downtime}

Use `config.extra_cluster_ids` para permitir que los nodos con el ID de clúster antiguo y los nodos con el nuevo ID de clúster se comuniquen durante el cambio de nombre. Estos alias se aplican solo a la comunicación entre nodos; no conservan los nombres de índice antiguos de Datadog. Complete cada despliegue antes de iniciar el siguiente.

Después de cada cambio en los valores de Helm, actualice el release con el siguiente comando:

```shell
helm upgrade <RELEASE_NAME> datadog/cloudprem \
  --version <CHART_VERSION> \
  --namespace <NAMESPACE_NAME> \
  --values datadog-values.yaml
```

1. Configure los nodos con el ID de clúster antiguo para que acepten el nuevo ID de clúster:

   ```yaml
   config:
     cluster_id: <OLD_CLUSTER_ID>
     extra_cluster_ids:
       - <NEW_CLUSTER_ID>
   ```

2. Actualice el release de Helm y espere a que finalice el despliegue.
3. Cambie el ID de clúster manteniendo la compatibilidad con el ID de clúster antiguo:

   ```yaml
   config:
     cluster_id: <NEW_CLUSTER_ID>
     extra_cluster_ids:
       - <OLD_CLUSTER_ID>
   ```

4. Actualice el release de Helm y espere a que finalice el despliegue.
5. Elimine `extra_cluster_ids`:

   ```yaml
   config:
     cluster_id: <NEW_CLUSTER_ID>
   ```

6. Actualice el release de Helm y espere a que finalice el despliegue.
7. Verifique que todos los pods estén listos y que la ingesta y la búsqueda sigan disponibles.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}