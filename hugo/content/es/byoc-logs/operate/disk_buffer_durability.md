---
aliases:
- /es/cloudprem/operate/durable_autoscaling/
- /es/byoc-logs/operate/durable_autoscaling/
description: Configure búferes de disco persistentes para retener registros cuando
  el motor de BYOC Logs no esté disponible o no pueda aceptar registros con la rapidez
  suficiente.
further_reading:
- link: /byoc-logs/operate/sizing/
  tag: Documentación
  text: Dimensionamiento del clúster
- link: /observability_pipelines/scaling_and_performance/buffering_and_backpressure/
  tag: Documentación
  text: Almacenamiento en búfer y contrapresión de Observability Pipelines
- link: /byoc-logs/operate/monitoring/
  tag: Documentación
  text: Hacer un seguimiento de BYOC Logs
title: Configure búferes de disco para una ingesta duradera de BYOC Logs
---
{{< jqmath-vanilla >}}

{{< img src="cloudprem/operate/disk-buffer-durability.svg" alt="Diagrama de la ingesta duradera de BYOC Logs usando búferes de disco de Observability Pipelines y el motor de BYOC Logs." style="width:100%;" >}}

## Descripción general {#overview}

BYOC Logs combina Observability Pipelines con el motor de BYOC Logs. Los Workers de Observability Pipelines pueden almacenar registros en búferes de disco persistentes cuando el motor de BYOC Logs no está disponible o no puede seguir el ritmo de los registros entrantes. Esto le da tiempo a la ruta de ingesta para recuperarse sin descartar registros inmediatamente.

Una configuración duradera tiene cuatro partes:

- Suficiente capacidad de búfer para los registros acumulados que desea retener
- Almacenamiento en búfer de disco en el destino de BYOC Logs
- Un volumen persistente para el búfer de cada Worker
- Tiempo suficiente para que un Worker que termina pueda vaciar su búfer

## Antes de comenzar {#before-you-begin}

Esta guía asume que usted tiene una implementación de BYOC Logs con:

- Observability Pipelines configurado con un [destino de BYOC Logs][1]
- Una [implementación del motor de BYOC Logs][2]

## Dimensione el búfer de disco {#size-the-disk-buffer}

Un punto de partida útil es decidir cuánto tiempo necesitan los Workers para retener registros si el motor de BYOC Logs no está disponible. Los registros acumulados previstos pueden entonces distribuirse entre el número mínimo de Workers que permanezcan activos.

Por ejemplo, considere un ingreso total de 50 TB/day, 25 Workers y una interrupción del motor de BYOC Logs de una hora:

1. **Total de registros acumulados:** `50 TB × 1 hour ÷ 24 hours = 2.08 TB`
2. **Búfer por Worker:** `2.08 TB ÷ 25 Workers ≈ 83 GB`

Redondear el resultado hacia arriba deja capacidad para un incidente más largo o una tasa de ingreso más alta. Con un búfer de 100 GB en cada Worker, los 25 Workers proporcionan 2.5 TB de capacidad total de búfer. Esto retiene aproximadamente 1.2 horas de registros a 50 TB/day.

## Configuración del búfer de disco {#disk-buffer-configuration}

Las siguientes opciones de almacenamiento en búfer están disponibles al editar el destino de BYOC Logs en la interfaz de usuario de Observability Pipelines o a través de la API:

- **Buffer type**: Disk
- **Buffer size**: La capacidad por Worker según su cálculo
- **Behavior on full buffer**: Block

Para el ejemplo de 25 Workers, la configuración del destino se ve así:

```json
"buffer": {
  "type": "disk",
  "max_size": 100000000000,
  "when_full": "block"
}
```

El valor `max_size` se expresa en bytes (100 GB = 100.000.000.000 bytes). Cuando el búfer está lleno, `block` evita que el Worker descarte registros y permite que la contrapresión se propague a las aplicaciones ascendentes.

## Almacenamiento persistente para el búfer {#persistent-storage-for-the-buffer}

Elija la configuración para su método de implementación. Configure el tamaño del búfer en la canalización de Observability Pipelines independientemente del tamaño del volumen del Worker.

### Helm {#helm}

El almacenamiento en búfer en disco es duradero solo cuando el almacenamiento sobrevive al pod del Worker. En el ejemplo de búfer de 100 GB, los siguientes valores de Helm asignan un volumen persistente de 120 GiB (alrededor de 129 GB) a cada Worker. La capacidad adicional deja margen por encima del tamaño del búfer:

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

El volumen persistente mantiene los registros almacenados en búfer si un pod de Worker se reinicia. Las políticas `Retain` también mantienen el volumen cuando se reduce la escala de su Worker o se elimina el StatefulSet.

### Datadog Operator {#datadog-operator}

Para un `DatadogBYOCCluster`, configure el almacenamiento en la entrada correspondiente en `spec.components.pipelines`. Para el mismo búfer de 100 GB, la siguiente entrada solicita 120 GiB de almacenamiento persistente y permite 3.600 segundos para el apagado:

```yaml
spec:
  components:
    pipelines:
      - name: default
        pipelineID: "<PIPELINE_ID>"
        replicas: 2
        ports:
          - name: otlp-grpc
            port: 4317
        terminationGracePeriodSeconds: 3600
        storage:
          volumeClaimTemplate:
            spec:
              accessModes:
                - ReadWriteOnce
              storageClassName: "<STORAGE_CLASS>"
              resources:
                requests:
                  storage: 120Gi
```

Combine estas configuraciones en la entrada existente, conservando su nombre, el ID de la canalización, los puertos de las fuentes, las demás configuraciones y cualquier otra entrada de la canalización. Elija los requisitos de almacenamiento antes de crear el Worker. Aplique el manifiesto `byoc-cluster.yaml` completo y verifique que sus PVC estén vinculados. Configure el búfer de disco de la canalización por separado en Datadog; crear un PVC no habilita el almacenamiento en búfer de destino.

## Vaciado de los Workers antes del apagado {#draining-workers-before-shutdown}

Para implementaciones de Operator, configure `terminationGracePeriodSeconds` en la entrada correspondiente en `spec.components.pipelines`. Para implementaciones independientes del Worker con Helm, configúrelo en el archivo de valores del Worker.

Durante una reducción de escala o un despliegue, un Worker deja de aceptar nuevos registros y envía sus registros almacenados en búfer al motor de BYOC Logs. Si el Worker se detiene antes de que el búfer esté vacío, los registros permanecen en su volumen persistente hasta que un Worker de reemplazo vuelva a asociar ese volumen.

La configuración `terminationGracePeriodSeconds` controla cuánto tiempo espera Kubernetes antes de terminar el pod. Esto le da al Worker tiempo para vaciar su búfer antes de salir.

Este límite determina cuánto tiempo tiene el búfer para vaciarse. Puede estimar el tiempo requerido a partir del rendimiento de vaciado medido en su entorno:

$$\text"tiempo de vaciado" = {\text"tamaño del búfer (MB)"} / {\text"rendimiento de vaciado (MB/s)"}$$

$$\text"período de gracia de terminación" = \text"tiempo de vaciado" × \text"factor de seguridad"$$

Para un Worker que vacía un búfer de 100 GB a 120 MB/s, un factor de seguridad de `1.2` da como resultado:

1. **Tiempo de vaciado:** `100,000 MB ÷ 120 MB/s ≈ 833 seconds`
2. **Período de gracia de terminación:** `833 seconds × 1.2 ≈ 1000 seconds`

Aunque la estimación es de aproximadamente 1.000 segundos, este ejemplo establece el límite de apagado en 3.600 segundos para proporcionar un margen adicional:

```yaml
terminationGracePeriodSeconds: 3600
```

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/observability_pipelines/destinations/datadog_byoc_logs/
[2]: /es/byoc-logs/install/