---
description: Configure los búferes de disco, los volúmenes persistentes y el apagado
  ordenado para que los Observability Pipelines Workers en Kubernetes retengan los
  eventos almacenados en búfer durante reinicios, reprogramaciones y escalamientos.
disable_toc: false
further_reading:
- link: /observability_pipelines/scaling_and_performance/buffering_and_backpressure/
  tag: Documentación
  text: Almacenamiento en búfer y contrapresión
- link: /observability_pipelines/configuration/install_the_worker/?platform=kubernetes
  tag: Documentación
  text: Instalar el Worker en Kubernetes
- link: /observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
  tag: Documentación
  text: Métricas de uso de la canalización
- link: /byoc-logs/operate/disk_buffer_durability/
  tag: Documentación
  text: Configurar búferes de disco para la ingesta duradera de BYOC Logs
title: Configurar búferes de disco duraderos en Kubernetes
---
{{< jqmath-vanilla >}}

## Descripción general {#overview}

El Observability Pipelines Worker se ejecuta en Kubernetes como un [StatefulSet][1]. Cuando configura un [búfer de disco][2] en un destino, el Worker almacena los eventos en búfer en un volumen persistente. Con búferes de disco duraderos, esos eventos se retienen cuando un pod de Worker se reinicia, se reprograma en otro nodo o se reduce su escala.

{{< img src="observability_pipelines/guide/durable_disk_buffers_kubernetes.png" alt="Los Eventos siguen un flujo a través de un búfer de disco de destino que escribe en una solicitud de volumen persistente (PVC) en almacenamiento respaldado por red con una política de retención." style="width:75%;" >}}

Esta guía cubre cómo:

- [Dimensionar el búfer de disco](#size-the-disk-buffer) para el trabajo pendiente que desea retener
- [Configurar un volumen persistente](#configure-persistent-volumes) para cada Worker, con un tamaño mayor al de su búfer
- [Configurar el búfer de disco](#configure-the-destination-buffer) en sus destinos
- [Establecer el límite de tiempo de apagado](#set-the-shutdown-time-limit) para que los Workers que terminan puedan vaciar sus búferes
- [Monitorear sus búferes](#monitor-your-buffers) y [recuperar eventos](#recover-events-left-on-a-retained-volume) que quedaron en los volúmenes después de reducir la escala

## Requisitos previos {#prerequisites}

Para configurar búferes de disco de destino duraderos en Kubernetes, debe cumplir con los siguientes requisitos:

- El Worker está:
   - Instalado con el [Helm chart][3] de Observability Pipelines. Consulte [Instalar el Worker en Kubernetes][4].
   - Versión 2.19.0 o posterior, la cual admite el límite de tiempo de apagado ordenado.
- Su clúster tiene una [StorageClass][5] que puede aprovisionar volúmenes persistentes.
   - **Nota**: Algunos servicios gestionados de Kubernetes no incluyen una StorageClass predeterminada. Por ejemplo, Amazon EKS 1.30 y versiones posteriores no establecen una StorageClass predeterminada. Consulte [Almacenamiento de Amazon EKS][6] para obtener más información.
- Un [controlador de Container Storage Interface (CSI)][7] está instalado para su backend de almacenamiento.

## Dimensione el búfer de disco {#size-the-disk-buffer}

Dimensione el búfer de disco según cuánto tiempo desea que los Workers retengan eventos mientras un destino no está disponible:

1. Calcule el backlog total para la ventana de interrupción que desea cubrir:

   $$\text"backlog total" = \text"volumen de ingesta diario" × {\text"horas de interrupción"} / 24$$

1. Divida el backlog total entre el número mínimo de Workers que permanecen en ejecución:

   $$\text"tamaño del búfer por Worker" = {\text"backlog total"} / {\text"número mínimo de Workers"}$$

1. Redondee hacia arriba para dejar capacidad para una interrupción más larga o una tasa de ingesta más alta.

### Ejemplo de dimensionamiento de búfer {#buffer-sizing-example}

En este ejemplo, una canalización ingiere 50 TB/día y funciona con un mínimo de 25 Workers. Los búferes necesitan retener eventos durante una interrupción de una hora.

1. Calcule el backlog total para una interrupción de una hora:

   $$\text"50 TB" × 1 / 24 ≈ \text"2.08 TB"$$

1. Divida el backlog total entre los 25 Workers:

   $$\text"2.08 TB" / 25 ≈ \text"83 GB por Worker"$$

1. Redondee hacia arriba a un búfer de 100 GB en cada Worker. La capacidad total del búfer en todos los Workers es:

   $$\text"100 GB" × 25 = \text"2.5 TB"$$

   A 50 TB/day, el backlog crece aproximadamente 2.08 TB cada hora, por lo que los búferes retienen aproximadamente 1.2 horas de eventos:

   $$\text"2.5 TB" / {\text"2.08 TB por hora"} ≈ \text"1.2 horas"$$

**Nota**: El tamaño máximo del búfer de disco es 5 TB por Worker. Para las versiones de Worker 2.20.x y anteriores, el máximo es 500 GB por Worker.

## Configure volúmenes persistentes {#configure-persistent-volumes}

El tamaño del búfer en el destino y el tamaño del volumen persistente se configuran por separado. Configurar un volumen persistente no habilita el almacenamiento en búfer en disco en un destino, y configurar un búfer de disco no aprovisiona un volumen.

En el archivo `values.yaml` del Helm chart, habilite la persistencia y establezca el tamaño del volumen. Este ejemplo aprovisiona un volumen de 120 GiB para cada Worker, con capacidad para un búfer de 100 GB:

```yaml
persistence:
  enabled: true
  storageClassName: "<STORAGE_CLASS>"
  accessModes:
    - ReadWriteOnce
  size: 120Gi
  retentionPolicy:
    whenScaled: Retain
    whenDeleted: Retain
```

### Dimensione el volumen {#size-the-volume}

Haga que el volumen sea al menos un 20% más grande que el tamaño del búfer para que el búfer tenga espacio para la sobrecarga del sistema de archivos. El tamaño del búfer del destino utiliza gigabytes decimales (GB), mientras que el tamaño del volumen utiliza gibibytes binarios (GiB). Por ejemplo, para dimensionar el volumen para un búfer de 100 GB:

1. Convierta el tamaño del búfer a GiB. Un GB son 10<sup>9</sup> bytes y un GiB son 2<sup>30</sup> bytes, así que multiplique por aproximadamente 0.931:

   $$\text"100 GB" × 0.931 ≈ \text"93 GiB"$$

1. Agregue un 20% para la sobrecarga del sistema de archivos:

   $$\text"93 GiB" × 1.2 ≈ \text"112 GiB"$$

El volumen de 120 GiB en el ejemplo `values.yaml` cumple con este mínimo.

### Elija una StorageClass {#choose-a-storageclass}

Utilice una StorageClass respaldada por almacenamiento en red, como Amazon Elastic Block Store (EBS), Google Compute Engine Persistent Disk o Azure Disk. Un volumen persistente respaldado por red no está vinculado a un nodo específico, por lo que persiste cuando se elimina un nodo. Cuando Kubernetes reprograma el pod Worker, el volumen se vuelve a conectar al nuevo pod y los eventos almacenados en búfer se conservan.

### Establezca la política de retención {#set-the-retention-policy}

La configuración `persistence.retentionPolicy` controla lo que sucede con la solicitud de volumen persistente (PVC) de un Worker cuando el StatefulSet se reduce o se elimina. De forma predeterminada, Kubernetes conserva las PVC.

`whenScaled: Retain`
: Conserva la PVC de un Worker y cualquier evento almacenado en búfer en ella cuando ese Worker se reduce.

`whenScaled: Delete`
: Elimina la PVC de un Worker y cualquier evento almacenado en búfer en ella cuando ese Worker se reduce.

`whenDeleted: Retain`
: Conserva todas las PVC de los Workers y cualquier evento almacenado en búfer en ellas cuando se elimina el StatefulSet.

`whenDeleted: Delete`
: Elimina todas las PVC de los Workers y cualquier evento almacenado en búfer en ellas cuando se elimina el StatefulSet.

Consulte la sección [Escalado y datos almacenados en búfer](#scaling-and-buffered-data) para saber qué sucede con los eventos en una PVC que se conserva después de una reducción.

Esta configuración no afecta lo que sucede con un volumen persistente cuando se elimina un nodo. Consulte [Retención de PersistentVolumeClaim][9] para obtener más información.

### Mantenga la política de administración de pods predeterminada {#keep-the-default-pod-management-policy}

Datadog recomienda mantener la configuración predeterminada `podManagementPolicy: Parallel` del Helm chart cuando utilice volúmenes persistentes.

Configurar `podManagementPolicy` en `OrderedReady` reduce la frecuencia con la que un pod de Worker muestra un error de multi-attach de volumen. Sin embargo, también impide que el StatefulSet aumente su escala mientras las réplicas en terminación completan su apagado ordenado, lo que ralentiza la respuesta de su canalización ante una ráfaga de eventos.

Con la configuración `Parallel`, un pod de Worker reprogramado puede mostrar un error transitorio de multi-attach de volumen si Kubernetes lo asigna a un nuevo nodo antes de que su volumen persistente se separe del nodo anterior. El pod se recupera por sí solo. Consulte [Error de multi-attach al usar persistencia en Kubernetes][10] para obtener más información.

## Configure el búfer de destino {#configure-the-destination-buffer}

Configure el búfer de disco en cada destino que necesite almacenamiento en búfer duradero. En la interfaz de usuario de Observability Pipelines, habilite **Buffering Options** en el destino y configure:

- **Buffer type**: Disk
- **Buffer size**: El tamaño por Worker según su cálculo
- **Behavior on full buffer**: Block

Si administra canalizaciones con la API o Terraform, la configuración del búfer del destino para un búfer de 100 GB utiliza este formato:

{{< tabs >}}
{{% tab "API" %}}

```json
"buffer": {
  "type": "disk",
  "max_size": 100000000000,
  "when_full": "block"
}
```

{{% /tab %}}
{{% tab "Terraform" %}}

```hcl
buffer {
  disk {
    max_size  = 100000000000
    when_full = "block"
  }
}
```

{{% /tab %}}
{{< /tabs >}}

El valor `max_size` está en bytes. Con `when_full` configurado en `block`, un búfer lleno propaga la contrapresión aguas arriba en lugar de descartar eventos. Consulte [Elección del comportamiento del búfer cuando está lleno][8] para conocer las ventajas y desventajas de `block` frente a `drop_newest`.

## Establezca el límite de tiempo de apagado {#set-the-shutdown-time-limit}

Cuando se detiene un pod de Worker, como durante un despliegue o una reducción de escala, el Worker deja de aceptar nuevos eventos y vacía sus eventos almacenados en el búfer hacia el destino. Consulte [Cierre ordenado y vaciado][11] para ver la secuencia de apagado completa.

La configuración `terminationGracePeriodSeconds` del pod controla cuánto tiempo espera Kubernetes antes de detener el pod. Si el Worker sigue drenando cuando termina este periodo, Kubernetes detiene el pod y los eventos restantes permanecen en el volumen persistente.

Establezca `terminationGracePeriodSeconds` en el archivo `values.yaml` del chart. El valor predeterminado es 70 segundos. El chart establece el límite de drenaje del Worker, `DD_OP_GRACEFUL_SHUTDOWN_LIMIT_SECS`, a 10 segundos menos que `terminationGracePeriodSeconds`. No necesita establecer la variable de entorno por separado. Con la configuración predeterminada, el Worker tiene 60 segundos para drenar.

Los búferes de disco grandes pueden tardar más de 60 segundos en drenarse. Para estimar cuánto tiempo necesita el Worker, mida el rendimiento de drenaje en su entorno y luego calcule:

$$\text"tiempo de drenaje (segundos)" = {\text"tamaño del búfer (MB)"} / {\text"rendimiento de drenaje (MB/s)"}$$

$$\text"terminationGracePeriodSeconds" = \text"tiempo de drenaje" × \text"factor de seguridad" + \text"10 segundos"$$

El factor de seguridad, como 1.2, añade margen en caso de que el drenaje sea más lento de lo que midió. Los 10 segundos adicionales cubren la diferencia entre `terminationGracePeriodSeconds` y el límite de drenaje del Worker, por lo que el Worker obtiene el tiempo de drenaje completo.

### Ejemplo de límite de tiempo de apagado {#shutdown-time-limit-example}

En este ejemplo, un Worker drena un búfer de 100 GB (100.000 MB) a 120 MB/s, con un factor de seguridad de 1.2:

1. Calcule el tiempo de drenaje:

   $$\text"100,000 MB" / {\text"120 MB/s"} ≈ \text"833 segundos"$$

1. Multiplique el tiempo de drenaje por el factor de seguridad, luego sume 10 segundos:

   $$\text"833 segundos" × 1.2 + 10 ≈ \text"1,010 segundos"$$

1. Establezca `terminationGracePeriodSeconds` en al menos 1.010 segundos:

   ```yaml
   terminationGracePeriodSeconds: 1010
   ```

   Esto le da al Worker 1.000 segundos para drenar.

## Escalamiento y datos almacenados en búfer {#scaling-and-buffered-data}

Kubernetes asigna a cada pod en un StatefulSet un [índice ordinal][12] fijo, que es parte del nombre del pod. Por ejemplo, un StatefulSet con tres réplicas tiene pods llamados `opw-observability-pipelines-worker-0`, `opw-observability-pipelines-worker-1` y `opw-observability-pipelines-worker-2`. Cada pod tiene su propio PVC.

- **Escalamiento hacia arriba**: Kubernetes crea pods con los siguientes ordinales y adjunta un PVC a cada nuevo pod.
- **Escalamiento hacia abajo**: Kubernetes elimina primero los pods con los ordinales más altos. Sus PVC se conservan a menos que `persistence.retentionPolicy.whenScaled` esté configurado en `Delete`.

Si un pod se elimina antes de que su búfer de disco se vacíe por completo, los eventos restantes permanecen en su PVC conservado. Estos eventos no se envían hasta que el StatefulSet vuelve a escalar a ese ordinal. Kubernetes vuelve a conectar el mismo PVC al nuevo pod y el Worker vacía el búfer.

**Nota**: Si el StatefulSet nunca vuelve a escalar a ese ordinal, como después de un pico de volumen único, los eventos permanecen en el volumen indefinidamente.

{{< img src="observability_pipelines/guide/draining_worker_scale_down.png" alt="Diagrama de flujo de un Worker vaciando su búfer durante una reducción de escala. Los eventos que quedan en el PVC se envían después de volver a escalar." style="width:75%;" >}}

Para reducir la posibilidad de que queden eventos, establezca el límite de tiempo de apagado lo suficientemente largo para que los Workers vacíen sus búferes. Consulte la sección [Establecer el límite de tiempo de apagado](#set-the-shutdown-time-limit).

## Monitoree sus búferes {#monitor-your-buffers}

Utilice estas [métricas de uso de la canalización][13] para monitorear los búferes de disco:

`pipelines.data_dir_available_bytes`
: El espacio libre en el volumen donde el Worker almacena su búfer.

`pipelines.data_dir_capacity_bytes`
: El espacio total en el volumen donde el Worker almacena su búfer.

`pipelines.buffer_size_events`
: La cantidad de eventos en el búfer de un destino.

`pipelines.buffer_size_bytes`
: La cantidad de bytes en el búfer de un destino.

Consulte [Métricas de búfer][14] para obtener más información sobre las métricas de tamaño del búfer.

Si el volumen que almacena un búfer de disco se queda sin espacio, las escrituras parciales corrompen el búfer. El Worker intenta recuperarse repetidamente y registra `Disk buffer writer has encountered an unrecoverable error`, y el pod eventualmente entra en `CrashLoopBackOff`. La recuperación requiere eliminar manualmente el PVC, lo que descarta todos los eventos almacenados en él.

Para evitar que el volumen se quede sin espacio, hágalo al menos un 20 % más grande que el tamaño del búfer, teniendo en cuenta la conversión de unidades. Consulte [Dimensionar el volumen](#size-the-volume) para obtener más detalles. Además, [configure un monitor][15] que alerte cuando `pipelines.data_dir_available_bytes` caiga por debajo del 20 % de `pipelines.data_dir_capacity_bytes`.

## Recuperar eventos que quedaron en un volumen conservado {#recover-events-left-on-a-retained-volume}

Para verificar si un Worker dejó eventos en su búfer cuando se redujo, grafique `pipelines.buffer_size_events` por `host`. La etiqueta `host` es el nombre del pod. Si la métrica reportaba `0` antes de que el servidor dejara de reportar, el búfer estaba vacío cuando el pod terminó.

Si el búfer no estaba vacío, envíe los eventos restantes al destino:

1. Escale el StatefulSet nuevamente para incluir el ordinal de ese pod. Por ejemplo, si utiliza el escalado automático del chart de Helm, aumente temporalmente `autoscaling.minReplicas`.
1. Espere a que `pipelines.buffer_size_events` alcance `0` para ese servidor.
1. Reduzca la escala del StatefulSet.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/
[2]: /es/observability_pipelines/scaling_and_performance/buffering_and_backpressure/#destination-buffers
[3]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml
[4]: /es/observability_pipelines/configuration/install_the_worker/?platform=kubernetes
[5]: https://kubernetes.io/docs/concepts/storage/storage-classes/
[6]: https://docs.aws.amazon.com/eks/latest/userguide/storage.html
[7]: https://kubernetes-csi.github.io/docs/drivers.html
[8]: /es/observability_pipelines/scaling_and_performance/buffering_and_backpressure/#choosing-buffer-on-full-behavior
[9]: https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/#persistentvolumeclaim-retention
[10]: /es/observability_pipelines/monitoring_and_troubleshooting/troubleshooting/#multi-attach-error-when-using-persistence-on-kubernetes
[11]: /es/observability_pipelines/scaling_and_performance/buffering_and_backpressure/#graceful-shutdown-and-draining
[12]: https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/#ordinal-index
[13]: /es/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#process-metrics
[14]: /es/observability_pipelines/scaling_and_performance/buffering_and_backpressure/#buffer-metrics
[15]: /es/monitors/types/metric/