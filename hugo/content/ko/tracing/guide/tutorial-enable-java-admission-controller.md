---
further_reading:
- link: /tracing/trace_collection/library_config/java/
  tag: 설명서
  text: 추가 SDK 구성 옵션
- link: /tracing/trace_collection/dd_libraries/java/
  tag: 설명서
  text: 상세 SDK 설정 지침
- link: /tracing/trace_collection/compatibility/java/
  tag: 설명서
  text: 자동 계측을 위해 지원되는 Java 프레임워크
- link: /tracing/trace_collection/custom_instrumentation/java/
  tag: 설명서
  text: 트레이스 및 스팬 수동 구성
- link: https://github.com/DataDog/dd-trace-java
  tag: Source Code
  text: 트레이싱 라이브러리 오픈 소스 코드 리포지토리
- link: /containers/cluster_agent/troubleshooting/
  tag: 설명서
  text: Datadog Cluster Agent 문제 해결
- link: https://www.datadoghq.com/blog/auto-instrument-kubernetes-tracing-with-datadog/
  tag: 블로그
  text: 라이브러리 주입을 통한 Kubernetes 애플리케이션 자동 계측 및 Datadog APM 트레이싱
title: 튜토리얼 - Admission Controller를 사용하여 Java 애플리케이션에 대한 트레이싱 활성화
---
## 개요 {#overview}

이 튜토리얼에서는 Datadog Admission Controller를 사용하여 Java 애플리케이션에 대한 트레이싱을 활성화하는 단계를 안내합니다.

호스트에서, 컨테이너에서, 클라우드 인프라에서 실행되는 경우와 다른 언어로 작성된 애플리케이션의 경우를 포함한 다른 시나리오는 [트레이싱 활성화 튜토리얼][1]을 참조하세요.

Java에 대한 일반적인 포괄적 트레이싱 설정 문서는 [Java 애플리케이션 트레이싱][2]을 참조하세요.

### 전제 조건 {#prerequisites}

- Datadog 계정 및 [조직 API 키][3]
- Git
- Docker
- Curl
- Kubernetes v1.14+

## 샘플 애플리케이션 설치 {#install-the-sample-application}

Datadog Admission Controller로 앱을 계측하는 방법을 보여주기 위해 이 튜토리얼에서는 Spring으로 빌드된 Java 앱을 사용합니다. [springblog GitHub 리포지토리][4]에서 앱 코드를 찾을 수 있습니다.

시작하려면 리포지토리를 복제하세요.

{{< code-block lang="shell" >}}
git clone https://github.com/DataDog/springblog.git
{{< /code-block >}}

이 리포지토리에는 Docker 및 Kubernetes 내에서 실행되도록 사전 구성된 다중 서비스 Java 애플리케이션이 포함되어 있습니다. 샘플 앱은 REST를 사용하는 기본적인 Spring 앱입니다.

## 샘플 애플리케이션 시작 및 실행 {#start-and-run-the-sample-application}

1. springblog 리포지토리의 `/k8s` 하위 디렉터리로 이동하세요.
   {{< code-block lang="shell" >}}
cd springblog/k8s/{{< /code-block >}}

2. `depl.yaml` 파일을 사용하여 워크로드를 배포하세요.
   {{< code-block lang="shell" >}}
kubectl apply -f ./depl.yaml{{< /code-block >}}

3. 다음 명령을 사용하여 실행 중인지 확인하세요.
   {{< code-block lang="shell" >}}
kubectl get pods{{< /code-block >}}

    다음과 같이 표시되어야 합니다.

    ```
    NAME                                       READY   STATUS        RESTARTS        AGE
    springback-666db7b6b8-dzv7c                1/1     Terminating   0               2m41s
    springfront-797b78d6db-p5c84               1/1     Terminating   0               2m41s
    ```

    The service is started and listens on port 8080. It exposes an `/upstream` endpoint. 

4. 다음 curl 명령을 실행하여 통신이 이루어지는지 확인하세요.
   {{< code-block lang="shell" >}}
curl localhost:8080/upstream
Quote{type='success', values=Values{id=6, quote='Alea jacta est'}}{{< /code-block >}}

5. 애플리케이션의 트레이싱을 활성화할 수 있도록 `springblog/k8s` 디렉터리에서 다음 명령을 실행하여 애플리케이션을 중지하세요.
   {{< code-block lang="shell" >}}
kubectl delete -f ./depl-with-lib-inj.yaml{{< /code-block >}}

## Datadog Admission Controller를 사용한 앱 계측 {#instrument-your-app-with-datadog-admission-controller}

애플리케이션이 작동하면 Datadog Admission Controller를 사용하여 계측하세요. 컨테이너화된 환경에서의 일반적인 프로세스는 다음과 같습니다:

1. [Datadog Cluster Agent][5]를 설치하세요.
2. 포드 정의에 [Unified Service Tags][6]를 추가하세요.
3. 라이브러리 주입을 위해 포드에 [주석을 추가하세요][7].
4. Datadog Admission Controller가 포드를 변경하도록 지시하려면 포드에 [레이블][8]을 추가하세요.

SDK는 자동으로 주입되므로 추가할 필요가 없습니다. 아직 앱을 재배포할 필요는 없습니다. 이 튜토리얼 섹션에서는 Datadog 변수를 추가하고 앱의 새 이미지나 버전을 배포하는 과정을 단계별로 안내합니다.

1. `k8s` 하위 디렉터리에서 다음 명령을 사용하여 `values-with-lib-inj.yaml` 구성 파일과 [Datadog API 키](/account_management/api-app-keys/)를 지정하고 Datadog Cluster Agent를 설치하세요.
   {{< code-block lang="shell" >}}
helm install datadog-agent -f values-with-lib-inj.yaml --set datadog.site='datadoghq.com' --set datadog.apiKey=$DD_API_KEY datadog/datadog{{< /code-block >}}
    <div class="alert alert-danger">더 자세한 정보는 <a href="/containers/kubernetes/installation/?tab=helm" target="_blank">Helm을 사용하여 Kubernetes에 Datadog Agent 설치하기</a></div>를 읽어보세요.

2. 다음 명령을 사용하여 Datadog Cluster Agent가 실행 중인지 확인할 수 있습니다.
   {{< code-block lang="shell" >}}
kubectl get pods{{< /code-block >}}

    다음과 같이 표시되어야 합니다.

    ```
    NAME                                                READY   STATUS    RESTARTS  AGE
    datadog-agent-4s8rb                                 3/3     Running   0	        30s
    datadog-agent-cluster-agent-5666cffc44-d8qxk        1/1     Running   0         30s
    datadog-agent-kube-state-metrics-86f46b8484-mlqp7   1/1     Running   0         30s
    ```

3. [`depl.yaml` 파일][9]에 다음 블록을 추가하여 포드에 [Unified Service Tags][6]를 추가합니다.
   {{< code-block lang="yaml" >}}
labels:
  tags.datadoghq.com/env: "dev"
  tags.datadoghq.com/service: "springfront"
  tags.datadoghq.com/version: "12"{{< /code-block >}}

4. 다음 주석을 포드에 추가하여 Datadog Admission Controller가 앱 컨테이너에 Java SDK를 주입하도록 구성합니다.
   {{< code-block lang="yaml" >}}
annotations:
  admission.datadoghq.com/java-lib.version: "<CONTAINER IMAGE TAG>"{{< /code-block >}}

    `<CONTAINER IMAGE TAG>`를 원하는 라이브러리 버전으로 바꾸세요. 사용 가능한 버전은 [Java 소스 저장소][14]에 나열되어 있습니다.
   
    <div class="alert alert-danger">메이저 라이브러리 릴리스로 인해 이전 버전과 호환되지 않는 변경 사항이 도입될 수 있으므로 <code>latest</code> 태그를 사용할 때는 주의해야 합니다.</div>
    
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

6. 다음 명령으로 샘플 앱을 실행합니다.
   {{< code-block lang="shell" >}}
kubectl apply -f depl-with-lib-inj.yaml{{< /code-block >}}

7. 다음 명령을 실행하여 앱과 Agent가 실행 중인지 확인합니다.
   {{< code-block lang="shell" >}}
kubectl get pods{{< /code-block >}}

    다음과 같이 표시되어야 합니다.

    ```
    NAME                                                READY   STATUS    RESTARTS   AGE
    datadog-agent-4s8rb                                 3/3     Running   0          28m
    datadog-agent-cluster-agent-5666cffc44-d8qxk        1/1     Running   0          28m
    datadog-agent-kube-state-metrics-86f46b8484-mlqp7   1/1     Running   0          28m
    springback-666db7b6b8-sb4tp                         1/1     Running   0          27m
    springfront-797b78d6db-mppbg                        1/1     Running   0          27m
    ```

8. 다음 명령을 실행하여 포드의 세부 정보를 확인합니다.
   {{< code-block lang="shell" >}}
kubectl describe pod springfront{{< /code-block >}}

   다음과 같이 표시되어야 합니다.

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

9. 포드 로그를 확인하여 Datadog SDK가 포드에 주입되었는지 검증합니다. 예를 들면 다음과 같습니다.
   {{< code-block lang="shell" >}}
kubectl logs -f springfront-797b78d6db-jqjdl{{< /code-block >}}

    다음과 같이 표시되어야 합니다.

    ```
    Defaulted container "springfront" out of: springfront, datadog-lib-java-init (init)
    Picked up JAVA_TOOL_OPTIONS:  -javaagent:/datadog-lib/dd-java-agent.jar
    ```

## Datadog에서 APM 트레이스 보기 {#view-apm-traces-in-datadog}

1. 다음 명령을 실행합니다.
   {{< code-block lang="shell" >}}
curl localhost:8080/upstream{{< /code-block >}}

2. Datadog UI를 열고 [Catalog][11]에서 보고되는 두 서비스를 확인합니다.
   {{< img src="tracing/guide/tutorials/tutorial-admission-controller-software-catalog.png" alt="Catalog의 Springback 및 springfront 서비스." style="width:100%;" >}}

3. Traces를 탐색하고 관련 Service Map을 확인합니다.
    {{< img src="tracing/guide/tutorials/tutorial-admission-controller-traces.png" alt="서비스를 나타내는 플레임 그래프." style="width:100%;" >}}
    {{< img src="tracing/guide/tutorials/tutorial-admission-controller-service-map.png" alt="서비스를 나타내는 Service Map." style="width:100%;" >}}

## 환경 정리 {#clean-up-the-environment}

다음 명령으로 환경을 정리합니다.

{{< code-block lang="shell" >}}
kubectl delete -f depl-with-lib-inj.yaml
{{< /code-block >}}

Admission Controller를 사용한 라이브러리 주입은 서비스 계측을 간소화하여 애플리케이션을 변경하거나 다시 빌드하지 않고도 APM 트레이스를 볼 수 있게 합니다. 자세한 내용은 [Datadog 라이브러리 주입][12]을 참조하세요.

## 문제 해결 {#troubleshooting}
트레이스가 예상대로 수신되지 않으면 Java 트레이서에 대한 디버그 모드를 설정하세요. 자세한 내용은 [디버그 모드 활성화][13]를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tracing/guide/#enabling-tracing-tutorials
[2]: /ko/tracing/trace_collection/dd_libraries/java
[3]: /ko/account_management/api-app-keys
[4]: https://github.com/DataDog/springblog
[5]: /ko/containers/cluster_agent
[6]: /ko/getting_started/tagging/unified_service_tagging
[7]: /ko/tracing/trace_collection/library_injection_local
[8]: /ko/tracing/trace_collection/library_injection_local
[9]: https://github.com/DataDog/springblog/blob/main/k8s/depl.yaml
[10]: https://github.com/DataDog/springblog/blob/main/k8s/depl-with-lib-inj.yaml
[11]: https://app.datadoghq.com/services
[12]: /ko/tracing/trace_collection/admission_controller
[13]: /ko/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode
[14]: https://github.com/DataDog/dd-trace-java/releases