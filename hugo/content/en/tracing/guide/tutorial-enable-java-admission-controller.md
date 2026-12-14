---
title: Tutorial - Enabling Tracing for a Java Application with the Admission Controller

further_reading:
- link: /tracing/trace_collection/library_config/java/
  tag: "Documentation"
  text: Additional SDK configuration options
- link: /tracing/trace_collection/dd_libraries/java/
  tag: "Documentation"
  text: Detailed SDK setup instructions
- link: /tracing/trace_collection/compatibility/java/
  tag: "Documentation"
  text: Supported Java frameworks for automatic instrumentation
- link: /tracing/trace_collection/custom_instrumentation/java/
  tag: "Documentation"
  text: Manually configuring traces and spans
- link: https://github.com/DataDog/dd-trace-java
  tag: "Source Code"
  text: Tracing library open source code repository
- link: /containers/cluster_agent/troubleshooting/
  tag: "Documentation"
  text: Troubleshooting the Datadog Cluster Agent
- link: https://www.datadoghq.com/blog/auto-instrument-kubernetes-tracing-with-datadog/
  tag: "Blog"
  text: Use library injection to auto-instrument and trace your Kubernetes applications with Datadog APM
---

## Overview

This tutorial walks you through the steps to enable tracing for Java Application using the Datadog Admission Controller.

For other scenarios, including on a host, in a container, on cloud infrastructure, and on applications written in other languages, see the other [Enabling Tracing tutorials][1].

See [Tracing Java Applications][2] for general comprehensive tracing setup documentation for Java.

### Prerequisites

- A Datadog account and [organization API key][3]
- Git
- Docker
- Curl
- Kubernetes v1.14+

## Install the sample application

To demonstrate how to instrument your app with the Datadog Admission Controller, this tutorial uses a Java app built with Spring. You can find the code for the app in the [springblog GitHub repository][4].

To get started, clone the repository:

{{< code-block lang="shell" >}}
git clone https://github.com/DataDog/springblog.git
{{< /code-block >}}

The repository contains a multi-service Java application pre-configured to be run within Docker and Kubernetes. The sample app is a basic Spring app using REST.

## Start and run the sample application 

1. Switch to to the `/k8s` subdirectory in the springblog repo:
   {{< code-block lang="shell" >}}
cd springblog/k8s/{{< /code-block >}}

2. Deploy the workload with the `depl.yaml` file:
   {{< code-block lang="shell" >}}
kubectl apply -f ./depl.yaml{{< /code-block >}}

3. Verify that it is running with the following command:
   {{< code-block lang="shell" >}}
kubectl get pods{{< /code-block >}}

    You should see something like this:

    ```
    NAME                                       READY   STATUS        RESTARTS        AGE
    springback-666db7b6b8-dzv7c                1/1     Terminating   0               2m41s
    springfront-797b78d6db-p5c84               1/1     Terminating   0               2m41s
    ```

    The service is started and listens on port 8080. It exposes an `/upstream` endpoint. 

4. Check that communication takes place by running the following curl command:
   {{< code-block lang="shell" >}}
curl localhost:8080/upstream
Quote{type='success', values=Values{id=6, quote='Alea jacta est'}}{{< /code-block >}}

5. To stop the application, run this command from the `springblog/k8s` directory so you can enable tracing on it:
   {{< code-block lang="shell" >}}
kubectl delete -f ./depl-with-lib-inj.yaml{{< /code-block >}}

## Instrument your app with Datadog Admission Controller

After you have your application working, instrument it using the Datadog Admission Controller. In containerized environments, the process is generally:

1. Install the [Datadog Cluster Agent][5].
2. Add [Unified Service Tags][6] in pod definition.
3. [Annotate][7] your pod for library injection.
4. [Label][8] your pod to instruct the Datadog Admission controller to mutate the pod.

There's no need to add the SDK because it's automatically injected. You don't need to redeploy your app yet. This section of the tutorial steps you through the process of adding Datadog variables and deploying a new image or version of your app.

1. From the `k8s` subdirectory, use the following command to install the Datadog Cluster Agent, specifying the `values-with-lib-inj.yaml` config file and your [Datadog API key](/account_management/api-app-keys/):
   {{< code-block lang="shell" >}}
helm install datadog-agent -f datadog/values-with-lib-inj.yaml --set datadog.site='datadoghq.com' --set datadog.apiKey=$DD_API_KEY --set agents.image.tag=<AGENT_VERSION> --set clusterAgent.image.tag=<AGENT_VERSION> datadog/datadog{{< /code-block >}}

    The sample `values-with-lib-inj.yaml` file pins the Agent and Cluster Agent to version 7.43.0. Replace `<AGENT_VERSION>` with version 7.57.0 or later. The output in the following steps comes from these versions.
    <div class="alert alert-danger">For more detailed information, read <a href="/containers/kubernetes/installation/?tab=helm" target="_blank">Installing the Datadog Agent on Kubernetes with Helm</a></div>

2. You can check the Datadog Cluster Agent is running with the following command:
   {{< code-block lang="shell" >}}
kubectl get pods{{< /code-block >}}

    You should see something like this:

    ```
    NAME                                                READY   STATUS    RESTARTS  AGE
    datadog-agent-4s8rb                                 3/3     Running   0	        30s
    datadog-agent-cluster-agent-5666cffc44-d8qxk        1/1     Running   0         30s
    datadog-agent-kube-state-metrics-86f46b8484-mlqp7   1/1     Running   0         30s
    ```

3. Add [Unified Service Tags][6] to the pod by adding the following block to the [`depl.yaml` file][9]:
   {{< code-block lang="yaml" >}}
labels:
  tags.datadoghq.com/env: "dev"
  tags.datadoghq.com/service: "springfront"
  tags.datadoghq.com/version: "12"{{< /code-block >}}

4. Configure the Datadog Admission Controller to inject a Java SDK to the app container by adding the following annotation to the pod:
   {{< code-block lang="yaml" >}}
annotations:
  admission.datadoghq.com/java-lib.version: "<CONTAINER IMAGE TAG>"{{< /code-block >}}

    Replace `<CONTAINER IMAGE TAG>` with the desired library version. Available versions are listed in the [Java source repository][14]
   
    <div class="alert alert-danger">Exercise caution when using the <code>latest</code> tag, as major library releases may introduce breaking changes.</div>
    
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

6. Run the sample app with the following command:
   {{< code-block lang="shell" >}}
kubectl apply -f depl-with-lib-inj.yaml{{< /code-block >}}

7. Run the following command to show that the app and Agent are running:
   {{< code-block lang="shell" >}}
kubectl get pods{{< /code-block >}}

    You should see something like this:

    ```
    NAME                                                READY   STATUS    RESTARTS   AGE
    datadog-agent-4s8rb                                 3/3     Running   0          28m
    datadog-agent-cluster-agent-5666cffc44-d8qxk        1/1     Running   0          28m
    datadog-agent-kube-state-metrics-86f46b8484-mlqp7   1/1     Running   0          28m
    springback-666db7b6b8-sb4tp                         1/1     Running   0          27m
    springfront-797b78d6db-mppbg                        1/1     Running   0          27m
    ```

8. Run the following command to see details of the pod:
   {{< code-block lang="shell" >}}
kubectl describe pod springfront{{< /code-block >}}

   You should see something like this:

    ```
    Events:
    Type    Reason     Age   From               Message
    ----    ------     ----  ----               -------
    Normal  Scheduled  32s   default-scheduler  Successfully assigned default/springfront-797b78d6db-jqjdl to docker-desktop
    Normal  Pulling    32s   kubelet            spec.initContainers{datadog-lib-java-init}: Pulling image "gcr.io/datadoghq/dd-lib-java-init@sha256:<DIGEST>"
    Normal  Pulled     31s   kubelet            spec.initContainers{datadog-lib-java-init}: Successfully pulled image "gcr.io/datadoghq/dd-lib-java-init@sha256:<DIGEST>" in 684ms (684ms including waiting). Image size: 34889966 bytes.
    Normal  Created    31s   kubelet            spec.initContainers{datadog-lib-java-init}: Container created
    Normal  Started    31s   kubelet            spec.initContainers{datadog-lib-java-init}: Container started
    Normal  Pulling    31s   kubelet            spec.initContainers{datadog-init-apm-inject}: Pulling image "gcr.io/datadoghq/apm-inject@sha256:<DIGEST>"
    Normal  Pulled     30s   kubelet            spec.initContainers{datadog-init-apm-inject}: Successfully pulled image "gcr.io/datadoghq/apm-inject@sha256:<DIGEST>" in 645ms (645ms including waiting). Image size: 3642411 bytes.
    Normal  Created    30s   kubelet            spec.initContainers{datadog-init-apm-inject}: Container created
    Normal  Started    30s   kubelet            spec.initContainers{datadog-init-apm-inject}: Container started
    Normal  Pulling    30s   kubelet            spec.containers{springfront}: Pulling image "pejese/springfront:v2"
    Normal  Pulled     24s   kubelet            spec.containers{springfront}: Successfully pulled image "pejese/springfront:v2" in 5.559s (5.559s including waiting). Image size: 260818424 bytes.
    Normal  Created    24s   kubelet            spec.containers{springfront}: Container created
    Normal  Started    24s   kubelet            spec.containers{springfront}: Container started
    ```

    The Admission Controller adds two init containers to your pod:
    - `datadog-lib-java-init` copies the Datadog Java SDK into a shared volume.
    - `datadog-init-apm-inject` copies the Datadog APM injector into the same volume.

    The Admission Controller also mounts the injector and SDK files into the application container, and sets the `LD_PRELOAD` environment variable to load the injector. The Admission Controller doesn't set `JAVA_TOOL_OPTIONS` in the pod spec. Instead, when the Java process starts, the injector adds the `-javaagent` flag to `JAVA_TOOL_OPTIONS` in the process environment. Datadog-specific environment variables are also added to the container:

    ```
    Environment:
    DD_INJECT_START_TIME:             1765720800
    DD_INJECT_SENDER_TYPE:            k8s
    LD_PRELOAD:                       /opt/datadog-packages/datadog-apm-inject/stable/inject/launcher.preload.so
    DD_INSTRUMENTATION_INSTALL_TYPE:  k8s_lib_injection
    DD_INSTRUMENTATION_INSTALL_ID:    <INSTALL_ID>
    DD_INSTRUMENTATION_INSTALL_TIME:  1765720700
    DD_VERSION:                       12
    DD_SERVICE:                       springfront
    DD_ENV:                           dev
    DD_INTERNAL_POD_UID:               (v1:metadata.uid)
    DD_EXTERNAL_ENV:                  it-false,cn-springfront,pu-$(DD_INTERNAL_POD_UID)
    DD_ENTITY_ID:                      (v1:metadata.uid)
    DD_DOGSTATSD_URL:                 unix:///var/run/datadog/dsd.socket
    DD_TRACE_AGENT_URL:               unix:///var/run/datadog/apm.socket
    URL:                              http://springback:8088
    Mounts:
    /etc/ld.so.preload from datadog-auto-instrumentation-etc (ro,path="ld.so.preload")
    /opt/datadog-packages/datadog-apm-inject from datadog-auto-instrumentation (ro,path="opt/datadog-packages/datadog-apm-inject")
    /opt/datadog/apm/library from datadog-auto-instrumentation (ro,path="opt/datadog/apm/library")
    /var/run/datadog from datadog (ro)
    /var/run/secrets/kubernetes.io/serviceaccount from kube-api-access-qvmtk (ro)
    ```

    **Note**: If the Datadog CSI driver is installed in your cluster, the Cluster Agent can mount the injector and SDK files with the CSI driver instead, and the pod has no Datadog init containers. For details, see [Configure injection modes][15].

9. Verify that the Datadog SDK is injected into the pod by checking the pod logs. For example:
   {{< code-block lang="shell" >}}
kubectl logs -f springfront-797b78d6db-jqjdl{{< /code-block >}}

    You should see something like this:

    ```
    Defaulted container "springfront" out of: springfront, datadog-lib-java-init (init), datadog-init-apm-inject (init)
    Picked up JAVA_TOOL_OPTIONS: -javaagent:/opt/datadog/apm/library/java/dd-java-agent.jar -XX:+IgnoreUnrecognizedVMOptions
    ```

## View APM traces in Datadog

1. Run the following command:
   {{< code-block lang="shell" >}}
curl localhost:8080/upstream{{< /code-block >}}

2. Open the Datadog UI and see the two services reporting under the [Catalog][11]:
   {{< img src="tracing/guide/tutorials/tutorial-admission-controller-software-catalog.png" alt="Springback and springfront services in the Catalog." style="width:100%;" >}}

3. Explore Traces and see the associated Service Map:
    {{< img src="tracing/guide/tutorials/tutorial-admission-controller-traces.png" alt="The flame graph that represents the service." style="width:100%;" >}}
    {{< img src="tracing/guide/tutorials/tutorial-admission-controller-service-map.png" alt="The service map that represents the service." style="width:100%;" >}}

## Clean up the environment

Clean up your environment with the following command:

{{< code-block lang="shell" >}}
kubectl delete -f depl-with-lib-inj.yaml
{{< /code-block >}}

Library injection with the Admission Controller simplifies service instrumentation, enabling you to view APM traces without changing or rebuilding your application. To learn more, read [Datadog Library injection][12].

## Troubleshooting
If you're not receiving traces as expected, set up debug mode for the Java tracer. To learn more, read [Enable debug mode][13].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /tracing/guide/#enabling-tracing-tutorials
[2]: /tracing/trace_collection/dd_libraries/java
[3]: /account_management/api-app-keys
[4]: https://github.com/DataDog/springblog
[5]: /containers/cluster_agent
[6]: /getting_started/tagging/unified_service_tagging
[7]: /tracing/trace_collection/library_injection_local
[8]: /tracing/trace_collection/library_injection_local
[9]: https://github.com/DataDog/springblog/blob/main/k8s/depl.yaml
[10]: https://github.com/DataDog/springblog/blob/main/k8s/depl-with-lib-inj.yaml
[11]: https://app.datadoghq.com/services
[12]: /tracing/trace_collection/admission_controller
[13]: /tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode
[14]: https://github.com/DataDog/dd-trace-java/releases
[15]: /tracing/trace_collection/single-step-apm/kubernetes/#configure-injection-modes
