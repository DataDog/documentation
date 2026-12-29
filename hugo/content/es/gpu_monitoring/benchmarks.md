---
description: Envíe una carga controlada a un punto de conexión de inferencia compatible
  con OpenAI y mida el tiempo hasta el primer token, el tiempo por token de salida
  y el rendimiento, junto a las GPU y el servidor de inferencia que lo atendió.
further_reading:
- link: /gpu_monitoring/inference
  tag: Documentación
  text: Haga un seguimiento de las cargas de trabajo de inferencia con GPU Monitoring
- link: /gpu_monitoring/setup
  tag: Documentación
  text: Configure el seguimiento de GPU
- link: /gpu_monitoring
  tag: Documentación
  text: Obtenga más información sobre lo que ofrece el seguimiento de GPU
title: Evalúe los puntos de conexión de inferencia con GPU Monitoring
---
## Descripción general {#overview}

Antes de cambiar la versión de un servidor de modelos, sus configuraciones de despliegue, kernels o las GPU en las que se ejecuta, necesita saber cómo afecta el cambio a sus usuarios. Benchmarks en GPU Monitoring envía una carga controlada a un punto de conexión de Chat Completion compatible con OpenAI y mide lo que experimentan los usuarios: cuánto tiempo tarda en llegar el primer token, qué tan rápido se transmiten los tokens después y cuántas solicitudes y tokens atiende el punto de conexión por segundo. Debido a que las ejecuciones están en Datadog, puede leerlas junto a sus datos de GPU, servidor de inferencia y costos, y comparar cada ejecución con las anteriores.

Con Benchmarks, puede responder preguntas como:

- **¿Cómo funciona mi punto de conexión bajo carga?** Mida el tiempo hasta el primer token (TTFT) y el tiempo por token de salida a la concurrencia que espera.
- **¿Mi último cambio mejoró o empeoró las cosas?** Vuelva a ejecutar el mismo benchmark después de un cambio y compare los resultados.
- **¿Cuánta carga puede soportar mi despliegue?** Ejecute un barrido de carga para encontrar la concurrencia más alta que se mantenga dentro de sus objetivos de latencia.

## Requisitos previos {#prerequisites}

- Un punto de conexión de inferencia que sirva la API de finalizaciones de chat de OpenAI, como vLLM, SGLang, TensorRT-LLM o NVIDIA Dynamo.
- Un rol de Datadog con los permisos de benchmark de GPU:
  - `gpu_benchmarks_read` para ver benchmarks, ejecuciones y barridos.
  - `gpu_benchmarks_write` para crear, editar y eliminar benchmarks, y para probar un punto de conexión.
  - `gpu_benchmarks_run` para iniciar y cancelar ejecuciones y barridos, los cuales envían carga a su punto de conexión.

## Dónde se realizan las pruebas {#where-runs-execute}

Cada benchmark tiene una ubicación, la cual establece de dónde proviene su tráfico:

Desde Datadog
: Datadog envía el tráfico desde su propia infraestructura. El punto de conexión debe ser accesible a través de HTTPS público. Use esta ubicación para puntos de conexión alojados y gateways públicos.

En su clúster de Kubernetes
: Datadog crea un trabajo de Kubernetes en su clúster para cada ejecución, a través del Private Action Runner de su Datadog Cluster Agent. El trabajo puede acceder a cualquier punto de conexión al que pueda acceder su clúster, incluidos los servicios internos. Consulte [Ejecutar benchmarks en su clúster de Kubernetes](#run-benchmarks-in-your-kubernetes-cluster).

## Crear un benchmark {#create-a-benchmark}

Un benchmark define un punto de conexión, dónde se realizan las ejecuciones y el tráfico que envían. Solo se requiere el punto de conexión.

### Punto de conexión {#endpoint}

- **URL** y **Model**: la URL base del punto de conexión y el nombre del modelo enviado en las solicitudes.
- **Streaming**: si las solicitudes transmiten sus respuestas. El tiempo por token de salida solo se mide para las respuestas transmitidas.
- **Custom headers** (opcional): hasta 20 encabezados enviados con cada solicitud, como un encabezado `Authorization`. Los valores de los encabezados están cifrados y nunca se vuelven a mostrar. Los encabezados personalizados solo están disponibles para ejecuciones desde Datadog.

Use **Test connection** para enviar una solicitud corta al punto de conexión antes de guardar. La prueba informa el estado HTTP, el tiempo hasta el primer token, la latencia total, la cantidad de tokens de salida, si la respuesta se transmitió y si `/v1/models` enumera el modelo. La solicitud de prueba se envía desde Datadog, por lo que no puede llegar a puntos de conexión a los que solo se puede acceder desde el interior de su clúster.

### Carga y prompts {#load-and-prompts}

Las ejecuciones envían prompts sintéticos:

| Configuración | Descripción | Valores |
| --- | --- | --- |
| Concurrencia | Número de solicitudes en curso simultáneamente. | 1 a 1.024 |
| Solicitudes | Número de solicitudes medidas. Cada turno de una conversación cuenta. | 1 a 10.000 |
| Solicitudes de calentamiento | Solicitudes enviadas antes de medir, con su propia concurrencia. | 0 a 1.000 |
| Tokens de entrada y salida | Tokens por turno, como media y desviación estándar. | Hasta 1.000.000 |
| Conversaciones | Número de conversaciones sintéticas generadas y recorridas. | 1 a 10.000 |
| Turnos | Solicitudes por conversación, como media y desviación estándar. Los turnos posteriores reenvían el historial de la conversación. | 1 a 50 |
| Semilla aleatoria | Opcional. Las ejecuciones con la misma semilla envían los mismos prompts, lo que facilita la comparación de las ejecuciones. | Entero |

Las ejecuciones de Datadog pueden, en su lugar, reproducir el escenario **AgentX**, los seguimientos del agente de codificación publicados por [SemiAnalysis](https://inferencex.semianalysis.com/infx/agentx), con hasta 128 sesiones simultáneas y una fase de perfilado de 15 a 60 minutos.

Una ejecución que supera la duración máxima del benchmark, de hasta 24 horas, se detiene.

### Objetivos {#targets}

Opcionalmente, establezca objetivos de latencia para el tiempo hasta el primer token y para el tiempo por token de salida. Cada ejecución informa entonces la proporción de solicitudes que cumplieron con todos los objetivos. Los objetivos no hacen que una ejecución falle.

### Despliegue de modelo {#model-deployment}

Opcionalmente, vincule el benchmark a un despliegue de modelo que GPU Monitoring ya rastree. Las ejecuciones aparecen entonces en la página del despliegue, y cada ejecución registra cómo estaba configurado el despliegue cuando la ejecución comenzó y cuando terminó: el motor de inferencia y su versión, réplicas, GPU, paralelismo y la configuración del motor. También puede comenzar desde un despliegue en la [página de inferencia][1].

## Ejecutar un benchmark y leer los resultados {#run-a-benchmark-and-read-the-results}

Inicie una ejecución desde el benchmark. Las ejecuciones se realizan de forma asíncrona, y un benchmark procesa una ejecución o un barrido a la vez. Puede cancelar una ejecución en curso.

El estado de una ejecución es `queued`, `applying`, `running` o `collecting` mientras está en curso, y `completed`, `cancelled`, `failed`, `invalid` o `timeout` cuando termina. Una ejecución fallida, no válida o que excedió el tiempo de espera incluye el motivo.

Una ejecución completada informa:

- **Tiempo hasta el primer token** (TTFT): p50, p90 y p99, en milisegundos.
- **Tiempo por token de salida** (latencia entre tokens): p50, p90 y p99, en milisegundos.
- **Rendimiento**: tokens de salida, tokens totales y solicitudes por segundo.
- **Solicitudes dentro de los objetivos**: la proporción de solicitudes que cumplieron con cada objetivo, cuando el benchmark tiene objetivos.

Cada ejecución registra la definición del benchmark cuando comenzó. Editar el punto de conexión, la ubicación o la carga crea una nueva versión de la definición, para que pueda saber qué ejecuciones son directamente comparables.

## Ejecutar un barrido de carga {#run-a-load-sweep}

Un barrido de carga ejecuta el benchmark en varios niveles de concurrencia, uno tras otro:

Buscar
: Encuentra la concurrencia más alta en la que la proporción de solicitudes dentro de sus objetivos se mantiene por encima de un umbral (95% por defecto). Una búsqueda necesita objetivos.

Curva
: Ejecuta cada nivel de concurrencia que enumere, hasta 16 niveles, para mostrar cómo cambian la latencia y el rendimiento con la carga.

Los barridos llegan hasta una concurrencia de 1.024, o 128 para el escenario de AgentX. Cada paso de un barrido es una ejecución que puede abrir por separado.

## Ejecutar benchmarks en su clúster de Kubernetes {#run-benchmarks-in-your-kubernetes-cluster}

Las ejecuciones en su clúster se realizan como Jobs de Kubernetes en el espacio de nombres `datadog-gpu-benchmark`. Datadog los crea y elimina a través del [Private Action Runner](/actions/private_actions) de su Datadog Cluster Agent. Los pods del ejecutor no necesitan GPU, nunca llaman a la API de Kubernetes y reportan su progreso y resultados a través de sus registros.

### Requisitos {#requirements}

- El Datadog Cluster Agent 7.85 o posterior.
- Capacidad de CPU para las ejecuciones, fuera de sus nodos de GPU.
- Acceso a la red desde el espacio de nombres `datadog-gpu-benchmark` a los endpoints que evalúa.
- Descargas de imágenes desde los registros públicos de Datadog o desde un mirror (consulte [Usar un mirror de imagen](#use-an-image-mirror)).

### 1. Habilite el Private Action Runner en el Cluster Agent {#1-enable-the-private-action-runner-in-the-cluster-agent}

Habilite el ejecutor y permita las acciones que utilizan los benchmarks. Con el chart de Helm de Datadog, agregue lo siguiente a sus valores:

```yaml
clusterAgent:
  privateActionRunner:
    enabled: true
    actionsAllowlist:
      - com.datadoghq.kubernetes.batch.createJob
      - com.datadoghq.kubernetes.batch.getJob
      - com.datadoghq.kubernetes.batch.deleteJob
      - com.datadoghq.kubernetes.core.listPod
      - com.datadoghq.kubernetes.core.getPodLogs
      - com.datadoghq.kubernetes.core.getConfigMap
```

### 2. Instale el chart datadog-gpu-benchmark {#2-install-the-datadog-gpu-benchmark-chart}

El chart de Helm `datadog-gpu-benchmark` le da al ServiceAccount del Cluster Agent permiso para administrar Jobs de benchmark en el espacio de nombres `datadog-gpu-benchmark`, y nada fuera de él. También crea el ServiceAccount de los pods del ejecutor, el cual no tiene permisos ni token.

```shell
helm repo add datadog https://helm.datadoghq.com
helm repo update
helm install datadog-gpu-benchmark datadog/datadog-gpu-benchmark \
  --namespace datadog-gpu-benchmark --create-namespace \
  --set clusterAgent.namespace=<CLUSTER_AGENT_NAMESPACE> \
  --set clusterAgent.serviceAccount=<CLUSTER_AGENT_SERVICE_ACCOUNT>
```

El ServiceAccount del Cluster Agent es `<RELEASE_NAME>-cluster-agent` cuando instala el Agent con el chart de Helm de Datadog, y `<DATADOGAGENT_NAME>-cluster-agent` con el Datadog Operator. Para encontrarlo, ejecute `kubectl get serviceaccounts --all-namespaces | grep cluster-agent`.

El chart debe instalarse en el espacio de nombres `datadog-gpu-benchmark`, donde Datadog crea los Jobs. Los pods del ejecutor se ejecutan como non-root, sin capacidades y con un sistema de archivos raíz de solo lectura, por lo que el espacio de nombres puede aplicar el Pod Security Standard `restricted`:

```shell
kubectl label namespace datadog-gpu-benchmark pod-security.kubernetes.io/enforce=restricted
```

### 3. Ubique los pods del ejecutor {#3-place-the-runner-pods}

Para mantener los pods del ejecutor fuera de sus nodos de GPU y lejos de sus cargas de trabajo de inferencia, configure `podOverrides` en los valores del chart. Por ejemplo, para ejecutarlos en un pool de nodos CPU con taint:

```yaml
podOverrides:
  nodeSelector:
    node-pool: cpu
  tolerations:
    - key: dedicated
      operator: Equal
      value: benchmarks
      effect: NoSchedule
```

### Use un mirror de imagen {#use-an-image-mirror}

Si su clúster no puede extraer de los registros públicos de Datadog, cree un mirror de la imagen de benchmark (`gpu-benchmark`) y configure `podOverrides.imageRepository` en el repositorio del mirror, sin etiqueta ni digest. Datadog fija la imagen por digest, por lo que el mirror debe contener esa imagen exacta. Configure `podOverrides.imagePullSecrets` si su registro necesita credenciales.

### Cree un benchmark que se ejecute en su clúster {#create-a-benchmark-that-runs-in-your-cluster}

Cuando cree el benchmark, elija su clúster como su ubicación. Los endpoints pueden ser entonces URL internas, incluidos los servicios `http://` de su clúster.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/gpu_monitoring/inference