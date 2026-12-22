---
description: Datadog APM을 사용한 Google Kubernetes Engine에 배포된 Java 애플리케이션의 분산 추적 활성화
  단계별 자습서
further_reading:
- link: /tracing/trace_collection/library_config/java/
  tag: 설명서
  text: 추가 SDK 구성 옵션
- link: /tracing/trace_collection/dd_libraries/java/
  tag: 설명서
  text: 상세 SDK 설정 지침
- link: /tracing/trace_collection/compatibility/java/
  tag: 설명서
  text: 자동 계측이 지원되는 Java 프레임워크
- link: /tracing/trace_collection/custom_instrumentation/java/
  tag: 설명서
  text: 수동 추적 및 스팬 구성
- link: https://github.com/DataDog/dd-trace-java
  tag: Source Code
  text: 추적 라이브러리 오픈 소스 코드 리포지토리
title: 자습서 - Google Kubernetes Engine에서 Java 애플리케이션에 대한 추적 활성화
---
## 개요 {#overview}

이 자습서는 Google Kubernetes Engine(GKE)의 클러스터에 설치된 샘플 Java 애플리케이션에서 추적을 활성화하는 단계를 안내합니다. 이 시나리오에서는 Datadog Agent도 클러스터에 설치되어 있습니다.

호스트, 컨테이너, 기타 클라우드 인프라 및 다른 언어로 작성된 애플리케이션을 포함한 다른 시나리오는 다른 [추적 활성화 자습서][1]를 참조하세요.

Java 애플리케이션의 추적 설정에 관한 종합 문서는 [Java 애플리케이션 추적][2]을 참조하세요.

### 전제 조건 {#prerequisites}

- Datadog 계정 및 [조직 API 키][3]
- Git
- Kubectl
- GCloud - 다음 명령을 실행하여 `USE_GKE_GCLOUD_AUTH_PLUGIN` 환경 변수를 설정하고 GCloud 프로젝트의 추가 속성을 구성합니다.
  {{< code-block lang="sh" >}}
export USE_GKE_GCLOUD_AUTH_PLUGIN=True
gcloud config set project <PROJECT_NAME>
gcloud config set compute/zone <COMPUTE_ZONE>
gcloud config set compute/region <COMPUTE_REGION>{{< /code-block >}}
- Helm - 다음 명령을 실행하여 설치합니다.
  {{< code-block lang="sh" >}}
curl -fsSL -o get_helm.sh https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3
chmod 700 get_helm.sh
./get_helm.sh{{< /code-block >}}
  다음 명령을 실행하여 Helm을 구성합니다.
  {{< code-block lang="sh" >}}
helm repo add datadog-crds https://helm.datadoghq.com
helm repo add kube-state-metrics https://prometheus-community.github.io/helm-charts
helm repo add datadog https://helm.datadoghq.com
helm repo update{{< /code-block >}}

## 샘플 Kubernetes Java 애플리케이션 설치 {#install-the-sample-kubernetes-java-application}

이 자습서의 코드 샘플은 GitHub의 [github.com/DataDog/apm-tutorial-java-host][9]에 있습니다. 시작하려면 리포지토리를 복제합니다.

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-java-host.git
{{< /code-block >}}

이 리포지토리에는 Kubernetes 클러스터 내에서 실행되도록 사전 구성된 다중 서비스 Java 애플리케이션이 포함되어 있습니다. 샘플 앱은 데이터를 추가하고 변경하기 위한 REST API가 포함된 기본 메모 앱입니다. Kubernetes 포드용 컨테이너를 만들기 위한 `docker-compose` YAML 파일은 `docker` 디렉터리에 있습니다. 이 자습서에서는 애플리케이션용 컨테이너를 빌드하는 `service-docker-compose-k8s.yaml` 파일을 사용합니다.

`notes` 및 `calendar` 디렉터리 각각에는 Maven 또는 Gradle을 사용하여 애플리케이션을 빌드하기 위한 두 세트의 Dockerfile이 있습니다. 이 자습서에서는 Maven 빌드를 사용하지만, Gradle이 더 익숙하다면 빌드 명령을 적절히 변경하여 대신 사용할 수 있습니다.

`notes` 앱, `calendar` 앱 및 Datadog Agent에 대한 Kubernetes 구성 파일은 `kubernetes` 디렉터리에 있습니다.

샘플 애플리케이션을 가져오는 과정에는 `docker` 폴더에서 이미지를 빌드하고, 레지스트리에 업로드한 다음, `kubernetes` 폴더에서 Kubernetes 리소스를 생성하는 작업이 포함됩니다.

### 클러스터 시작 {#starting-the-cluster}

1. 재사용할 GKE 클러스터가 아직 없다면 다음 명령에서 `<VARIABLES>` 부분을 원하는 값으로 바꾸어 실행해 클러스터를 생성합니다.

   {{< code-block lang="sh" >}}
gcloud container clusters create <CLUSTER_NAME> --num-nodes=1 --network=<NETWORK> --subnetwork=<SUBNETWORK>{{< /code-block >}}

   **참고**: 사용 가능한 네트워크 및 서브네트워크 목록을 보려면 다음 명령을 사용합니다.
   {{< code-block lang="sh" >}}
gcloud compute networks subnets list{{< /code-block >}}

2. 다음 명령을 실행하여 클러스터에 연결합니다.

   {{< code-block lang="sh" >}}
gcloud container clusters get-credentials <CLUSTER_NAME>
gcloud config set container/cluster <CLUSTER_NAME>{{< /code-block >}}

3. 배포될 애플리케이션과의 통신을 원활하게 하려면 [네트워크의 방화벽 규칙을 편집][17]하여 GKE 클러스터가 포트 `30080` 및 `30090`에서 TCP 트래픽을 허용하도록 합니다.

### 애플리케이션 이미지 빌드 및 업로드 {#build-and-upload-the-application-image}

Google Container Registry(GCR)에 익숙하지 않은 경우 [Container Registry 빠른 시작][16]을 읽어보는 것이 도움이 될 수 있습니다.

샘플 프로젝트의 `/docker` 디렉터리에서 다음 명령을 실행합니다.

1. 다음 명령을 실행하여 GCR에서 인증합니다.
   {{< code-block lang="sh" >}}
gcloud auth configure-docker{{< /code-block >}}

2. 플랫폼 설정을 사용자 환경에 맞게 조정하여 샘플 앱용 Docker 이미지를 빌드합니다.
   {{< code-block lang="sh" >}}
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build notes{{< /code-block >}}

3. 컨테이너에 GCR 대상을 나타내는 태그를 지정합니다.
   {{< code-block lang="sh" >}}
docker tag docker-notes:latest gcr.io/<PROJECT_ID>/notes-tutorial:notes{{< /code-block >}}

4. 컨테이너를 GCR 레지스트리에 업로드합니다.
   {{< code-block lang="sh" >}}
docker push gcr.io/<PROJECT_ID>/notes-tutorial:notes{{< /code-block >}}

애플리케이션이 컨테이너화되어 GKE 클러스터에서 가져올 수 있게 되었습니다.

### 애플리케이션의 로컬 구성 및 배포 {#configure-the-application-locally-and-deploy}

1. `kubernetes/notes-app.yaml` 파일을 열고 위 4단계에서 컨테이너를 푸시한 GCR 이미지의 URL로 `image` 항목을 업데이트합니다.
   {{< code-block lang="yaml" >}}
    spec:
      containers:
        - name: notes-app
          image: gcr.io/<PROJECT_ID>/notes-tutorial:notes
          imagePullPolicy: Always
{{< /code-block >}}

2. `/kubernetes` 디렉터리에서 다음 명령을 실행하여 `notes` 앱을 배포합니다.
   {{< code-block lang="sh" >}}
kubectl create -f notes-app.yaml{{< /code-block >}}

3. 앱을 테스트하려면 앱의 REST API를 호출하는 데 필요한 외부 IP 주소를 알아야 합니다. 먼저 다음 명령으로 출력된 목록에서 `notes-app-deploy` 포드를 찾아 해당 노드를 확인합니다.

   {{< code-block lang="sh" >}}
kubectl get pods -o wide{{< /code-block >}}

   {{< img src="tracing/guide/tutorials/tutorial-java-gke-pods.png" alt="notes-app-deploy 포드와 연결된 노드 이름을 보여주는 kubectl 명령어 출력" style="width:100%;" >}}

   그런 다음 다음 명령의 출력에서 해당 노드 이름을 찾아 외부 IP 값을 기록합니다.

      {{< code-block lang="sh" >}}
kubectl get nodes -o wide{{< /code-block >}}

   {{< img src="tracing/guide/tutorials/tutorial-java-gke-external-ip.png" alt="노드의 외부 IP 값을 보여주는 kubectl 명령어 출력" style="width:100%;" >}}

   표시된 예시에서는 `notes-app`이 `gke-java-tracing-gke-default-pool-ccbd5526-dd3d` 노드에서 실행 중이며, 이 노드의 외부 IP는 `35.196.6.199`입니다.

3. 다른 터미널을 열고 API 요청을 보내 앱을 테스트합니다. 메모 애플리케이션은 동일한 컨테이너에서 실행되는 인메모리 H2 데이터베이스에 데이터를 저장하는 REST API입니다. 몇 가지 명령을 보냅니다.

`curl '<EXTERNAL_IP>:30080/notes'`
: `[]`

`curl -X POST '<EXTERNAL_IP>:30080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl '<EXTERNAL_IP>:30080/notes?id=1'`
: `{"id":1,"description":"hello"}`

`curl '<EXTERNAL_IP>:30080/notes'`
: `[{"id":1,"description":"hello"}]`

4. 애플리케이션이 실행되는 것을 확인했으면 추적을 활성화할 수 있도록 애플리케이션을 중지합니다.
   {{< code-block lang="sh" >}}
kubectl delete -f notes-app.yaml{{< /code-block >}}

## 추적 활성화 {#enable-tracing}

이제 작동하는 Java 애플리케이션이 준비되었으므로 추적을 활성화하도록 구성합니다.

1. 프로젝트에 Java 추적 패키지를 추가합니다. Agent가 GKE 클러스터에서 실행되므로 Dockerfile이 올바르게 구성되었는지 확인하며, 별도로 설치할 필요는 없습니다. `notes/dockerfile.notes.maven` 파일을 열고 `dd-java-agent`를 다운로드하는 줄의 주석 처리를 해제합니다.

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. 동일한 `notes/dockerfile.notes.maven` 파일에서 추적 없이 실행하는 `ENTRYPOINT` 줄을 주석 처리합니다. 그런 다음 추적을 활성화한 상태로 애플리케이션을 실행하는 `ENTRYPOINT` 줄의 주석 처리를 해제합니다.

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/notes-0.0.1-SNAPSHOT.jar"]
   ```

   이렇게 하면 Datadog 서비스로 애플리케이션이 자동으로 계측됩니다.

   <div class="alert alert-danger">이 샘플 명령의 플래그, 특히 샘플링 비율은 이 자습서 외부의 환경에 적합하지 않을 수 있습니다. 실제 환경에서 사용할 설정에 관한 정보는 <a href="#tracing-configuration">추적 구성</a>을 참조하세요.</div>

3. [Universal Service Tags][10]는 서로 다른 버전과 배포 환경에서 추적된 서비스를 식별하여 Datadog 내에서 상관관계를 분석할 수 있게 하며, 검색 및 필터링에 사용할 수 있도록 합니다. Unified Service Tagging에 사용되는 세 가지 환경 변수는 `DD_SERVICE`, `DD_ENV`, `DD_VERSION`입니다. Kubernetes로 배포된 애플리케이션의 경우, 이러한 환경 변수를 배포 YAML 파일 내의 배포 객체, 포드 사양 및 포드 컨테이너 템플릿에 추가할 수 있습니다.

   이 자습서에서는 `kubernetes/notes-app.yaml` 파일에 notes 애플리케이션의 배포 객체, 포드 사양 및 포드 컨테이너 템플릿에 사용할 이러한 환경 변수가 이미 다음과 같이 정의되어 있습니다.

   ```yaml
   ...
   spec:
     replicas: 1
     selector:
       matchLabels:
         name: notes-app-pod
         app: java-tutorial-app
     template:
       metadata:
         name: notes-app-pod
         labels:
           name: notes-app-pod
           app: java-tutorial-app
           tags.datadoghq.com/env: "dev"
           tags.datadoghq.com/service: "notes"
           tags.datadoghq.com/version: "0.0.1"
      ...
   ```

### 애플리케이션 이미지 다시 빌드 및 업로드 {#rebuild-and-upload-the-application-image}

`docker` 디렉터리에서 [이전과 동일한 단계](#build-and-upload-the-application-image)를 사용하여 추적이 활성화된 이미지를 다시 빌드합니다.
{{< code-block lang="sh" >}}
gcloud auth configure-docker
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build notes
docker tag docker-notes:latest gcr.io/<PROJECT_ID>/notes-tutorial:notes
docker push gcr.io/<PROJECT_ID>/notes-tutorial:notes{{< /code-block >}}

추적이 활성화된 애플리케이션이 컨테이너화되어 GKE 클러스터에서 가져올 수 있게 되었습니다.

## Helm을 사용하여 Agent 설치 및 실행 {#install-and-run-the-agent-using-helm}

다음으로 Agent를 GKE에 배포하여 계측된 애플리케이션에서 추적 데이터를 수집합니다.

1. GKE에서 Agent 및 APM에 필요한 최소 구성을 확인하려면 `kubernetes/datadog-values.yaml` 파일을 엽니다. 이 구성 파일은 다음에 실행할 명령에서 사용됩니다.

2. `/kubernetes` 디렉터리에서 API 키와 클러스터 이름을 입력하여 다음 명령을 실행합니다.
   {{< code-block lang="sh" >}}
helm upgrade -f datadog-values.yaml --install --debug latest --set datadog.apiKey=<DD_API_KEY> --set datadog.clusterName=<CLUSTER_NAME> --set datadog.site=datadoghq.com datadog/datadog{{< /code-block >}}

   API 키를 노출하지 않는 더 안전한 배포에 대해서는 [비밀 사용에 관한 이 가이드][18]를 읽어보세요. 또한 `us1` 이외의 [Datadog 사이트][6]를 사용하는 경우 `datadoghq.com`를 해당 사이트로 바꿉니다.
## 자동 추적 확인을 위한 앱 실행 {#launch-the-app-to-see-automatic-tracing}

[이전과 동일한 단계](#configure-the-application-locally-and-deploy)에 따라 `notes` 앱을 `kubectl create -f notes-app.yaml`와 함께 배포하고 앱이 실행되는 노드의 외부 IP 주소를 찾습니다.

앱의 기능을 시험하려면 몇 가지 curl 명령을 실행합니다.

`curl '<EXTERNAL_IP>:30080/notes'`
: `[]`

`curl -X POST '<EXTERNAL_IP>:30080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl '<EXTERNAL_IP>:30080/notes?id=1'`
: `{"id":1,"description":"hello"}`

`curl '<EXTERNAL_IP>:30080/notes'`
: `[{"id":1,"description":"hello"}]`


잠시 기다린 후 Datadog의 [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11]로 이동하면 API 호출에 해당하는 추적 목록을 볼 수 있습니다.

{{< img src="tracing/guide/tutorials/tutorial-java-container-traces2.png" alt="APM Trace Explorer의 샘플 앱에서 생성된 추적" style="width:100%;" >}}

`h2`은 이 튜토리얼을 위한 내장 인메모리 데이터베이스이며, `notes`는 Spring Boot 애플리케이션입니다. 추적 목록에는 모든 스팬, 시작 시간, 스팬으로 추적된 리소스 및 소요 시간이 표시됩니다.

몇 분이 지나도 추적이 보이지 않으면 Traces Search 필드의 필터를 모두 지웁니다(사용하지 않는 `ENV`과 같은 환경 변수로 필터링되는 경우가 있습니다).

### 추적 검사{#examine-a-trace}

Traces 페이지에서 `POST /notes` 추적을 클릭하면 각 스팬의 소요 시간과 스팬이 완료되기 전에 발생한 다른 스팬을 보여주는 플레임 차트를 볼 수 있습니다. 그래프 상단의 막대는 이전 화면에서 선택한 스팬입니다(이 경우 notes 애플리케이션으로의 초기 진입점).

막대의 너비는 완료까지 걸린 시간을 나타냅니다. 더 낮은 깊이의 막대는 더 높은 깊이의 막대가 지속되는 동안 완료되는 스팬을 나타냅니다.

`POST` 추적에 대한 플레임 차트는 다음과 같습니다.

{{< img src="tracing/guide/tutorials/tutorial-java-container-post-flame.png" alt="POST 추적에 대한 플레임 차트" style="width:100%;" >}}

`GET /notes` 추적은 다음과 같습니다.

{{< img src="tracing/guide/tutorials/tutorial-java-container-get-flame.png" alt="GET 추적에 대한 플레임 차트" style="width:100%;" >}}

### 추적 구성{#tracing-configuration}

Java SDK는 Java의 내장 Agent 및 모니터링 지원을 사용합니다. Dockerfile의 `-javaagent:../dd-java-agent.jar` 플래그는 Java SDK가 Java Agent로 실행될 수 있도록 그 위치를 JVM에 알려줍니다. Java Agent에 대한 자세한 내용은 [https://www.baeldung.com/java-instrumentation][7]에서 확인하세요.

`dd.trace.sample.rate` 플래그는 이 애플리케이션의 샘플링 비율을 설정합니다. Dockerfile의 ENTRYPOINT 명령은 해당 값을 `1`로 설정하며, 이는 `notes` 서비스에 대한 모든 요청의 100%가 분석 및 표시를 위해 Datadog 백엔드로 전송됨을 의미합니다. 요청량이 적은 테스트 애플리케이션에서는 괜찮습니다. 이는 매우 많은 양의 데이터를 생성하므로 프로덕션 환경이나 트래픽이 많은 환경에서는 이 작업을 수행하지 마세요. 대신 요청의 일부를 샘플링합니다. 0에서 1 사이의 값을 선택합니다. 예를 들어, `-Ddd.trace.sample.rate=0.1`은 요청의 10%에 대한 추적을 Datadog으로 보냅니다. [추적 구성 설정][14] 및 [샘플링 메커니즘][15]에 대해 자세히 알아보세요.

명령에서 샘플링 비율 플래그가 `-jar` 플래그보다 _앞에_ 있는 것을 확인합니다. 이는 애플리케이션이 아닌 Java 가상 머신에 대한 매개변수이기 때문입니다. Java Agent를 애플리케이션에 추가할 때 플래그를 올바른 위치에 지정했는지 확인합니다.

## Java 애플리케이션에 수동 계측 추가 {#add-manual-instrumentation-to-the-java-application}

자동 계측은 편리하지만, 때로는 더 세밀한 스팬이 필요할 수 있습니다. Datadog의 Java DD Trace API를 사용하면 주석이나 코드를 사용하여 코드 내에서 스팬을 지정할 수 있습니다.

다음 단계에서는 빌드 스크립트를 수정하여 Java SDK를 다운로드하고 코드에 몇 가지 어노테이션을 추가하여 일부 샘플 메서드를 추적하는 방법을 안내합니다.

1. 현재 애플리케이션 배포를 삭제합니다.
   {{< code-block lang="sh" >}}
kubectl delete -f notes-app.yaml{{< /code-block >}}

2. `/notes/src/main/java/com/datadog/example/notes/NotesHelper.java`를 엽니다. 이 예제에는 코드에서 사용자 지정 추적을 설정하는 다양한 방법을 보여주는 주석 처리된 코드가 이미 포함되어 있습니다.

3. 수동 추적을 지원하는 라이브러리를 가져오는 줄의 주석을 해제합니다.

   ```java
   import datadog.trace.api.Trace;
   import datadog.trace.api.DDTags;
   import io.opentracing.Scope;
   import io.opentracing.Span;
   import io.opentracing.Tracer;
   import io.opentracing.tag.Tags;
   import io.opentracing.util.GlobalTracer;
   import java.io.PrintWriter;
   import java.io.StringWriter
   ```

4. 두 개의 공용 프로세스를 수동으로 추적하는 줄의 주석을 해제합니다. 이는 `@Trace` 어노테이션을 사용하여 추적에서 `operationName` 및 `resourceName`와 같은 측면을 지정하는 방법을 보여줍니다.
   ```java
   @Trace(operationName = "traceMethod1", resourceName = "NotesHelper.doLongRunningProcess")
   // ...
   @Trace(operationName = "traceMethod2", resourceName = "NotesHelper.anotherProcess")
   ```

5. 애플리케이션의 특정 코드 블록에 대해 별도의 스팬을 생성할 수도 있습니다. 스팬 내에 서비스 이름 및 리소스 이름 태그와 오류 처리 태그를 추가합니다. 이러한 태그는 Datadog 시각화에서 스팬과 메트릭을 보여주는 플레임 차트를 생성합니다. 비공개 메서드를 수동으로 추적하는 줄의 주석을 해제합니다.

   ```java
           Tracer tracer = GlobalTracer.get();
           // Tags can be set when creating the span
           Span span = tracer.buildSpan("manualSpan1")
               .withTag(DDTags.SERVICE_NAME, "NotesHelper")
               .withTag(DDTags.RESOURCE_NAME, "privateMethod1")
               .start();
           try (Scope scope = tracer.activateSpan(span)) {
               // Tags can also be set after creation
               span.setTag("postCreationTag", 1);
               Thread.sleep(30);
               Log.info("Hello from the custom privateMethod1");
   ```
   그리고 오류에 태그를 설정하는 줄의 주석도 해제합니다.
   ```java
        } catch (Exception e) {
            // Set error on span
            span.setTag(Tags.ERROR, true);
            span.setTag(DDTags.ERROR_MSG, e.getMessage());
            span.setTag(DDTags.ERROR_TYPE, e.getClass().getName());

            final StringWriter errorString = new StringWriter();
            e.printStackTrace(new PrintWriter(errorString));
            span.setTag(DDTags.ERROR_STACK, errorString.toString());
            Log.info(errorString.toString());
        } finally {
            span.finish();
        }
   ```

6. `notes/pom.xml`를 열고 수동 추적을 위한 종속성을 구성하는 줄의 주석을 해제하여 Maven 빌드를 업데이트합니다. `dd-trace-api` 라이브러리는 `@Trace` 어노테이션에 사용되며, `opentracing-util`와 `opentracing-api`은 수동 스팬 생성에 사용됩니다.

7. `docker` 디렉터리에서 다음 명령을 실행하여 애플리케이션을 다시 빌드하고 [이전과 동일한 단계](#build-and-upload-the-application-image)에 따라 GCR에 업로드합니다.

   {{< code-block lang="sh" >}}
gcloud auth configure-docker
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build notes
docker tag docker-notes:latest  gcr.io/<PROJECT_NAME>/notes-tutorial:notes
docker push gcr.io/<PROJECT_NAME>/notes-tutorial:notes
{{< /code-block >}}

8. [이전과 동일한 단계](#configure-the-application-locally-and-deploy)에 따라 `kubectl create -f notes-app.yaml`를 사용해 `notes` 앱을 배포하고 해당 앱이 실행되는 노드의 외부 IP 주소를 찾습니다.

9. 일부 HTTP 요청, 특히 `GET` 요청을 다시 보냅니다.
10. Trace Explorer에서 새로운 `GET` 요청 중 하나를 클릭하고 다음과 같은 플레임 차트를 확인합니다.

    {{< img src="tracing/guide/tutorials/tutorial-java-container-custom-flame.png" alt="사용자 지정 계측이 포함된 GET 추적의 플레임 차트" style="width:100%;" >}}

    Note the higher level of detail in the stack trace now that the `getAll` function has custom tracing.

    The `privateMethod` around which you created a manual span now shows up as a separate block from the other calls and is highlighted by a different color. The other methods where you used the `@Trace` annotation show under the same service and color as the `GET` request, which is the `notes` application. Custom instrumentation is valuable when there are key parts of the code that need to be highlighted and monitored.

자세한 내용은 [Custom Instrumentation][12]를 읽어보세요.

## 분산 추적을 확인하기 위한 두 번째 애플리케이션 추가 {#add-a-second-application-to-see-distributed-traces}

단일 애플리케이션을 추적하는 것도 좋은 시작이지만, 추적의 진정한 가치는 요청이 서비스 전반에 걸쳐 어떻게 흐르는지 확인하는 데 있습니다. 이를 _분산 추적_이라고 합니다.

샘플 프로젝트에는 호출될 때마다 임의의 날짜를 반환하는 `calendar`라는 두 번째 애플리케이션이 포함되어 있습니다. Notes 애플리케이션의 `POST` 엔드포인트에는 `add_date`이라는 두 번째 쿼리 매개변수가 있습니다. 이 매개변수가 `y`로 설정되면, Notes는 캘린더 애플리케이션을 호출하여 노트에 추가할 날짜를 가져옵니다.

1. 이전에 notes 앱에 했던 것처럼 Dockerfile의 시작 명령에 `dd-java-agent`을 추가하여 추적을 위해 `calendar` 앱을 구성합니다. `calendar/dockerfile.calendar.maven`를 열고 `dd-java-agent`을 이미 다운로드하고 있는지 확인합니다.

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. 동일한 `calendar/dockerfile.calendar.maven` 파일 내에서 추적 없이 실행하기 위한 `ENTRYPOINT` 줄을 주석 처리합니다. 그런 다음 애플리케이션을 추적이 활성화된 상태로 실행하는 `ENTRYPOINT` 줄의 주석 처리를 해제합니다.

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/calendar-0.0.1-SNAPSHOT.jar"]
   ```

   <div class="alert alert-danger">다시 말해, 플래그, 특히 샘플링 비율은 이 튜토리얼 이외의 환경에 적합하지 않을 수도 있습니다. 실제 환경에서 무엇을 사용해야 하는지에 대한 정보는 <a href="#tracing-configuration">추적 구성</a>을 읽어보세요.</div>

3. 두 애플리케이션을 모두 빌드하고 GCR에 게시합니다. `docker` 디렉터리에서 다음을 실행합니다.
   {{< code-block lang="sh" >}}
gcloud auth configure-docker
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build calendar
docker tag docker-calendar:latest  gcr.io/<PROJECT_NAME>/calendar-tutorial:calendar
docker push gcr.io/<PROJECT_NAME>/calendar-tutorial:calendar{{< /code-block >}}

4. `kubernetes/calendar-app.yaml`를 열고 이전 단계에서 `calendar` 앱을 푸시한 GCR 이미지의 URL로 `image` 항목을 업데이트합니다.
   {{< code-block lang="yaml" >}}
    spec:
      containers:
        - name: calendar-app
          image: gcr.io/<PROJECT_ID>/calendar-tutorial:calendar
          imagePullPolicy: Always
{{< /code-block >}}

5. `kubernetes` 디렉터리에서 이제 사용자 지정 계측이 포함된 `notes` 및 `calendar` 앱을 클러스터에 배포합니다.
   {{< code-block lang="sh" >}}
kubectl create -f notes-app.yaml
kubectl create -f calendar-app.yaml{{< /code-block >}}

6. 이전에 사용한 방법으로 `notes` 앱의 외부 IP를 찾으세요.

7. `add_date` 매개변수를 사용하여 POST 요청을 보내세요.

`curl -X POST '<EXTERNAL_IP>:30080/notes?desc=hello_again&add_date=y'`
: `{"id":1,"description":"hello_again with date 2022-11-06"}`

8. Trace Explorer에서 이 최신 추적을 클릭하여 두 서비스 간의 분산 추적을 확인하세요.

   {{< img src="tracing/guide/tutorials/tutorial-java-container-distributed.png" alt="분산 추적을 위한 플레임 차트입니다." style="width:100%;" >}}

   `notes` 애플리케이션에서는 아무것도 변경하지 않았다는 점에 유의하세요. Datadog은 `notes`에서 `calendar`로 HTTP 호출을 수행하는 데 사용되는 `okHttp` 라이브러리와 `notes` 및 `calendar`에서 HTTP 요청을 수신하는 데 사용되는 Jetty 라이브러리를 자동으로 계측합니다. 이를 통해 추적 정보가 한 애플리케이션에서 다른 애플리케이션으로 전달되어 분산 추적을 캡처할 수 있습니다.

9. 탐색을 마쳤으면 모든 리소스를 정리하고 배포를 삭제하세요.
   {{< code-block lang="sh" >}}
kubectl delete -f notes-app.yaml
kubectl delete -f calendar-app.yaml{{< /code-block >}}

   클러스터 삭제에 대한 자세한 내용은 [GKE 설명서][19]를 참조하세요.

## 문제 해결 {#troubleshooting}

예상대로 추적이 수신되지 않으면 Java 추적기에 대한 디버그 모드를 설정하세요. 자세한 내용은 [디버그 모드 활성화][13]를 읽어보세요.
## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tracing/guide/#enabling-tracing-tutorials
[2]: /ko/tracing/trace_collection/dd_libraries/java/
[3]: /ko/account_management/api-app-keys/
[4]: /ko/tracing/trace_collection/compatibility/java/
[6]: /ko/getting_started/site/
[8]: https://app.datadoghq.com/event/explorer
[7]: https://www.baeldung.com/java-instrumentation
[9]: https://github.com/DataDog/apm-tutorial-java-host
[10]: /ko/getting_started/tagging/unified_service_tagging/
[11]: https://app.datadoghq.com/apm/traces
[12]: /ko/tracing/trace_collection/custom_instrumentation/java/
[13]: /ko/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode
[14]: /ko/tracing/trace_collection/library_config/java/
[15]: /ko/tracing/trace_pipeline/ingestion_mechanisms/?tab=java
[16]: https://cloud.google.com/container-registry/docs/quickstart
[17]: https://cloud.google.com/kubernetes-engine/docs/how-to/private-clusters#add_firewall_rules
[18]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md#create-and-provide-a-secret-that-contains-your-datadog-api-and-app-keys
[19]: https://cloud.google.com/kubernetes-engine/docs/how-to/deleting-a-cluster