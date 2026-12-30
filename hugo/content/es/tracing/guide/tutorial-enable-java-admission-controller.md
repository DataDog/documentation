---
further_reading:
- link: /tracing/trace_collection/library_config/java/
  tag: Documentación
  text: Opciones de configuración adicionales del SDK
- link: /tracing/trace_collection/dd_libraries/java/
  tag: Documentación
  text: Instrucciones detalladas de configuración del SDK
- link: /tracing/trace_collection/compatibility/java/
  tag: Documentación
  text: Frameworks de Java compatibles para la instrumentación automática
- link: /tracing/trace_collection/custom_instrumentation/java/
  tag: Documentación
  text: Configuración manual de trazas y spans
- link: https://github.com/DataDog/dd-trace-java
  tag: Código fuente
  text: Repositorio de código abierto de la biblioteca de trazas
- link: /containers/cluster_agent/troubleshooting/
  tag: Documentación
  text: Solución de problemas del Datadog Cluster Agent
- link: https://www.datadoghq.com/blog/auto-instrument-kubernetes-tracing-with-datadog/
  tag: Blog
  text: Utilice la inyección de biblioteca para instrumentar automáticamente y realizar
    el seguimiento de sus aplicaciones de Kubernetes con Datadog APM
title: 'Tutorial: habilitación del rastreo de una aplicación Java con el Admission
  Controller'
---
## Descripción general {#overview}

Este tutorial le muestra los pasos para habilitar el rastreo de una aplicación Java mediante el Datadog Admission Controller.

Para otros escenarios, como en un servidor, en un contenedor, en infraestructura en la nube y en aplicaciones escritas en otros lenguajes, consulte los otros [tutoriales sobre cómo habilitar el rastreo][1].

Consulte [Rastreo de aplicaciones Java][2] para obtener documentación general y completa sobre la configuración del rastreo para Java.

### Requisitos previos {#prerequisites}

- Una cuenta de Datadog y una [clave de API de la organización][3]
- Git
- Docker
- Curl
- Kubernetes v1.14+

## Instale la aplicación de ejemplo {#install-the-sample-application}

Para demostrar cómo instrumentar su aplicación con el Datadog Admission Controller, este tutorial utiliza una aplicación Java creada con Spring. Puede encontrar el código de la aplicación en el [repositorio de GitHub springblog][4].

Para comenzar, clone el repositorio:

{{< code-block lang="shell" >}}
git clone https://github.com/DataDog/springblog.git
{{< /code-block >}}

El repositorio contiene una aplicación Java de múltiples servicios preconfigurada para ejecutarse dentro de Docker y Kubernetes. La aplicación de ejemplo es una aplicación Spring básica que utiliza REST.

## Inicie y ejecute la aplicación de ejemplo {#start-and-run-the-sample-application}

1. Cambie al subdirectorio `/k8s` en el repositorio springblog:
   {{< code-block lang="shell" >}}
cd springblog/k8s/{{< /code-block >}}

2. Implemente la carga de trabajo con el archivo `depl.yaml`:
   {{< code-block lang="shell" >}}
kubectl apply -f ./depl.yaml{{< /code-block >}}

3. Verifique que se esté ejecutando con el siguiente comando:
   {{< code-block lang="shell" >}}
kubectl get pods{{< /code-block >}}

    Debería ver algo como esto:

    ```
    NAME                                       READY   STATUS        RESTARTS        AGE
    springback-666db7b6b8-dzv7c                1/1     Terminating   0               2m41s
    springfront-797b78d6db-p5c84               1/1     Terminating   0               2m41s
    ```

    The service is started and listens on port 8080. It exposes an `/upstream` endpoint. 

4. Compruebe que la comunicación se lleva a cabo ejecutando el siguiente comando curl:
   {{< code-block lang="shell" >}}
curl localhost:8080/upstream
Quote{type='success', values=Values{id=6, quote='Alea jacta est'}}{{< /code-block >}}

5. Para detener la aplicación, ejecute este comando desde el directorio `springblog/k8s` para que pueda habilitar el rastreo en ella:
   {{< code-block lang="shell" >}}
kubectl delete -f ./depl-with-lib-inj.yaml{{< /code-block >}}

## Instrumente su aplicación con el Datadog Admission Controller {#instrument-your-app-with-datadog-admission-controller}

Una vez que su aplicación esté funcionando, instruméntela mediante el Datadog Admission Controller. En entornos de contenedores, el proceso suele ser el siguiente:

1. Instale el [Datadog Cluster Agent][5].
2. Agregue [Unified Service Tags][6] en la definición del pod.
3. [Anote][7] su pod para la inyección de la biblioteca.
4. [Etiquete][8] su pod para indicar al Datadog Admission Controller que modifique el pod.

No es necesario agregar el SDK porque se inyecta automáticamente. Aún no necesita volver a implementar su aplicación. Esta sección del tutorial le muestra cómo agregar variables de Datadog e implementar una nueva imagen o versión de su aplicación.

1. Desde el subdirectorio `k8s`, utilice el siguiente comando para instalar el Datadog Cluster Agent, especificando el archivo de configuración `values-with-lib-inj.yaml` y su [clave de API de Datadog](/account_management/api-app-keys/):
   {{< code-block lang="shell" >}}
helm install datadog-agent -f values-with-lib-inj.yaml --set datadog.site='datadoghq.com' --set datadog.apiKey=$DD_API_KEY datadog/datadog{{< /code-block >}}
    <div class="alert alert-danger">Para obtener información más detallada, lea <a href="/containers/kubernetes/installation/?tab=helm" target="_blank">Instalación del Datadog Agent en Kubernetes con Helm</a></div>

2. Puede verificar que el Datadog Cluster Agent se esté ejecutando con el siguiente comando:
   {{< code-block lang="shell" >}}
kubectl get pods{{< /code-block >}}

    Debería ver algo como esto:

    ```
    NAME                                                READY   STATUS    RESTARTS  AGE
    datadog-agent-4s8rb                                 3/3     Running   0	        30s
    datadog-agent-cluster-agent-5666cffc44-d8qxk        1/1     Running   0         30s
    datadog-agent-kube-state-metrics-86f46b8484-mlqp7   1/1     Running   0         30s
    ```

3. Para agregar [Unified Service Tags][6] al pod, agregue el siguiente bloque al [archivo `depl.yaml`][9]:
   {{< code-block lang="yaml" >}}
labels:
  tags.datadoghq.com/env: "dev"
  tags.datadoghq.com/service: "springfront"
  tags.datadoghq.com/version: "12"{{< /code-block >}}

4. Configure el Datadog Admission Controller para inyectar un SDK de Java al contenedor de la aplicación añadiendo la siguiente anotación al pod:
   {{< code-block lang="yaml" >}}
annotations:
  admission.datadoghq.com/java-lib.version: "<CONTAINER IMAGE TAG>"{{< /code-block >}}

    Reemplace `<CONTAINER IMAGE TAG>` con la versión de biblioteca deseada. Las versiones disponibles se enumeran en el [repositorio de código fuente de Java][14]
   
    <div class="alert alert-danger">Tenga cuidado al usar la <code>latest</code> etiqueta, ya que las versiones principales de la biblioteca pueden introducir cambios importantes.</div>
    
    The final pod definition should look like the excerpt below. See also the full [YAML file][10] in the sample repo. The instructions you added to instrument the app are highlighted:

    {{< highlight yaml "hl_lines=6-8 24-28" >}}
    apiVersion: apps/v1
    kind: Deployment
    metadata:
    name: springfront
    labels:
        tags.datadoghq.com/env: "dev"
        tags.datadoghq.com/service: "springfront"
        tags.datadoghq.com/version: "12"
    spec:
    replicas: 1
    selector:
        matchLabels:
        name: springfront
    minReadySeconds: 15
    strategy:
        type: RollingUpdate
        rollingUpdate:
        maxUnavailable: 1
        maxSurge: 1
    template:
        metadata:
        labels:
            name: springfront
            tags.datadoghq.com/env: "dev"
            tags.datadoghq.com/service: "springfront"
            tags.datadoghq.com/version: "12"
        annotations:
            admission.datadoghq.com/java-lib.version: "<CONTAINER IMAGE TAG>"
    {{< /highlight >}}

6. Ejecute la aplicación de ejemplo con el siguiente comando:
   {{< code-block lang="shell" >}}
kubectl apply -f depl-with-lib-inj.yaml{{< /code-block >}}

7. Ejecute el siguiente comando para mostrar que la aplicación y el Agent se están ejecutando:
   {{< code-block lang="shell" >}}
kubectl get pods{{< /code-block >}}

    Debería ver algo como esto:

    ```
    NAME                                                READY   STATUS    RESTARTS   AGE
    datadog-agent-4s8rb                                 3/3     Running   0          28m
    datadog-agent-cluster-agent-5666cffc44-d8qxk        1/1     Running   0          28m
    datadog-agent-kube-state-metrics-86f46b8484-mlqp7   1/1     Running   0          28m
    springback-666db7b6b8-sb4tp                         1/1     Running   0          27m
    springfront-797b78d6db-mppbg                        1/1     Running   0          27m
    ```

8. Ejecute el siguiente comando para ver los detalles del pod:
   {{< code-block lang="shell" >}}
kubectl describe pod springfront{{< /code-block >}}

   Debería ver algo como esto:

    ```
    Events:
    Type    Reason     Age   From               Message
    ----    ------     ----  ----               -------
    Normal  Scheduled  32s   default-scheduler  Successfully assigned default/springfront-797b78d6db-jqjdl to docker-desktop
    Normal  Pulling    31s   kubelet            Pulling image "gcr.io/datadoghq/dd-lib-java-init:latest"
    Normal  Pulled     25s   kubelet            Successfully pulled image "gcr.io/datadoghq/dd-lib-java-init:latest" in 5.656167878s
    Normal  Created    25s   kubelet            Created container datadog-lib-java-init
    Normal  Started    25s   kubelet            Started container datadog-lib-java-init
    Normal  Pulling    25s   kubelet            Pulling image "pejese/springfront:v2"
    Normal  Pulled     2s    kubelet            Successfully pulled image "pejese/springfront:v2" in 22.158699094s
    Normal  Created    2s    kubelet            Created container springfront
    Normal  Started    2s    kubelet            Started container springfront
    ```

    As you can see, an init-container is added to your pod. This container includes the Datadog Java SDKs to a volume mount. Also `JAVA_TOOL_OPTIONS` is modified to include `javaagent`. And Datadog-specific environment variables are added to the container:

    ```
    Environment:
    DD_ENV:              dev
    DD_VERSION:          12
    DD_SERVICE:          springfront
    DD_ENTITY_ID:         (v1:metadata.uid)
    DD_TRACE_AGENT_URL:  unix:///var/run/datadog/apm.socket
    URL:                 http://springback:8088
    JAVA_TOOL_OPTIONS:    -javaagent:/datadog-lib/dd-java-agent.jar
    Mounts:
    /datadog-lib from datadog-auto-instrumentation (rw)
    /var/run/datadog from datadog (rw)
    /var/run/secrets/kubernetes.io/serviceaccount from kube-api-access-qvmtk (ro)
    ```

9. Verifique que el SDK de Datadog esté inyectado en el pod revisando los registros del pod. Por ejemplo:
   {{< code-block lang="shell" >}}
kubectl logs -f springfront-797b78d6db-jqjdl{{< /code-block >}}

    Debería ver algo como esto:

    ```
    Defaulted container "springfront" out of: springfront, datadog-lib-java-init (init)
    Picked up JAVA_TOOL_OPTIONS:  -javaagent:/datadog-lib/dd-java-agent.jar
    ```

## Vea las trazas de APM en Datadog {#view-apm-traces-in-datadog}

1. Ejecute el siguiente comando:
   {{< code-block lang="shell" >}}
curl localhost:8080/upstream{{< /code-block >}}

2. Abra la interfaz de usuario de Datadog y vea los dos servicios que aparecen en [Catalog][11]:
   {{< img src="tracing/guide/tutorials/tutorial-admission-controller-software-catalog.png" alt="Servicios springback y springfront en Catalog." style="width:100%;" >}}

3. Explore Traces y vea el Service Map asociado:
    {{< img src="tracing/guide/tutorials/tutorial-admission-controller-traces.png" alt="El gráfico de llamas que representa el servicio." style="width:100%;" >}}
    {{< img src="tracing/guide/tutorials/tutorial-admission-controller-service-map.png" alt="El Service Map que representa el servicio." style="width:100%;" >}}

## Limpie el entorno {#clean-up-the-environment}

Limpie su entorno con el siguiente comando:

{{< code-block lang="shell" >}}
kubectl delete -f depl-with-lib-inj.yaml
{{< /code-block >}}

La inyección de biblioteca con el Admission Controller simplifica la instrumentación de servicios, lo que le permite ver las trazas de APM sin cambiar ni reconstruir su aplicación. Para obtener más información, lea [Inyección de bibliotecas de Datadog][12].

## Solución de problemas {#troubleshooting}
Si no está recibiendo trazas como se esperaba, configure el modo de depuración para el rastreador de Java. Para obtener más información, lea [Habilitar el modo de depuración][13].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tracing/guide/#enabling-tracing-tutorials
[2]: /es/tracing/trace_collection/dd_libraries/java
[3]: /es/account_management/api-app-keys
[4]: https://github.com/DataDog/springblog
[5]: /es/containers/cluster_agent
[6]: /es/getting_started/tagging/unified_service_tagging
[7]: /es/tracing/trace_collection/library_injection_local
[8]: /es/tracing/trace_collection/library_injection_local
[9]: https://github.com/DataDog/springblog/blob/main/k8s/depl.yaml
[10]: https://github.com/DataDog/springblog/blob/main/k8s/depl-with-lib-inj.yaml
[11]: https://app.datadoghq.com/services
[12]: /es/tracing/trace_collection/admission_controller
[13]: /es/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode
[14]: https://github.com/DataDog/dd-trace-java/releases