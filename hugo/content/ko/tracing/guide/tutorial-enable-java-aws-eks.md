---
description: Datadog APM을 사용한 Amazon EKS 배포 Java 애플리케이션의 분산 추적 활성화 단계별 튜토리얼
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
  text: 추적 및 스팬 수동 구성
- link: https://github.com/DataDog/dd-trace-java
  tag: Source Code
  text: 추적 라이브러리 오픈 소스 코드 리포지토리
title: 튜토리얼 - AWS Elastic Kubernetes Service에서 Java 애플리케이션에 대한 추적 활성화
---
## 개요 {#overview}

이 튜토리얼에서는 AWS Elastic Kubernetes Service(EKS)의 클러스터에 설치된 샘플 Java 애플리케이션에서 추적을 활성화하는 단계를 안내합니다. 이 시나리오에서는 Datadog Agent도 클러스터에 설치되어 있습니다.

호스트, 컨테이너, 기타 클라우드 인프라 및 다른 언어로 작성된 애플리케이션을 포함한 다른 시나리오는 다른 [추적 활성화 튜토리얼][1]을 참조하세요.

Java에 대한 일반적인 포괄적 추적 설정 문서는 [Java 애플리케이션 추적][2]을 참조하세요.

### 전제 조건 {#prerequisites}

- Datadog 계정 및 [조직 API 키][3]
- Git
- Kubectl
- eksctl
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

이 튜토리얼의 코드 샘플은 GitHub의 [github.com/DataDog/apm-tutorial-java-host][9]에 있습니다. 시작하려면 리포지토리를 복제합니다.

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-java-host.git
{{< /code-block >}}

이 리포지토리에는 Kubernetes 클러스터 내에서 실행되도록 사전 구성된 다중 서비스 Java 애플리케이션이 포함되어 있습니다. 샘플 앱은 데이터를 추가하고 변경하기 위한 REST API가 포함된 기본 메모 앱입니다. Kubernetes 포드용 컨테이너를 만들기 위한 `docker-compose` YAML 파일은 `docker` 디렉토리에 있습니다. 이 튜토리얼에서는 애플리케이션용 컨테이너를 빌드하는 `service-docker-compose-k8s.yaml` 파일을 사용합니다.

`notes` 및 `calendar` 디렉토리 각각에는 Maven 또는 Gradle을 사용하여 애플리케이션을 빌드하기 위한 Dockerfile 세트가 두 개씩 있습니다. 이 튜토리얼에서는 Maven 빌드를 사용하지만, Gradle이 더 익숙하다면 빌드 명령을 적절히 변경하여 대신 사용할 수 있습니다.

`notes` 앱, `calendar` 앱 및 Datadog Agent를 위한 Kubernetes 구성 파일은 `kubernetes` 디렉토리에 있습니다.

샘플 애플리케이션을 가져오는 과정에는 `docker` 폴더에서 이미지를 빌드하고, 레지스트리에 업로드한 다음, `kubernetes` 폴더에서 Kubernetes 리소스를 생성하는 작업이 포함됩니다.

### 클러스터 시작 {#starting-the-cluster}

재사용하려는 EKS 클러스터가 아직 없는 경우, `<CLUSTER_NAME>`을 원하는 이름으로 바꾸고 다음 명령을 실행하여 클러스터를 생성합니다.

{{< code-block lang="sh" >}}
eksctl create cluster --name <CLUSTER_NAME>{{< /code-block >}}

이렇게 하면 포드를 배포할 수 있는 관리형 노드 그룹이 포함된 EKS 클러스터가 생성됩니다. 문제 해결 및 구성에 대한 자세한 내용은 [클러스터 생성에 관한 eksctl 문서][16]를 읽어보세요. 다른 방식(예: AWS 웹 콘솔)으로 생성된 클러스터를 사용하는 경우, eksctl 문서에 설명된 대로 클러스터가 로컬 `kubeconfig` 파일에 연결되어 있는지 확인합니다.

클러스터를 생성하는 데 15~20분이 소요될 수 있습니다. 클러스터 생성이 완료될 때까지 기다리는 동안 다른 단계를 계속 진행합니다.

### 애플리케이션 이미지 빌드 및 업로드 {#build-and-upload-the-application-image}

EKS 이미지용 레지스트리인 Amazon ECR에 익숙하지 않다면 [AWS CLI와 함께 Amazon ECR 사용하기][17]를 읽어보세요.

샘플 프로젝트의 `/docker` 디렉터리에서 다음 명령을 실행합니다.

1. 이 명령에 사용자 이름과 비밀번호를 입력하여 ECR에 인증합니다.
   {{< code-block lang="sh" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>{{< /code-block >}}

2. 플랫폼 설정을 사용 중인 환경에 맞게 조정하여 샘플 앱용 Docker 이미지를 빌드합니다.
   {{< code-block lang="sh" >}}
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build notes{{< /code-block >}}

3. 컨테이너에 ECR 대상을 나타내는 태그를 지정합니다.
   {{< code-block lang="sh" >}}
docker tag docker-notes:latest <ECR_REGISTRY_URL>:notes{{< /code-block >}}

4. 컨테이너를 ECR 레지스트리에 업로드합니다.
   {{< code-block lang="sh" >}}
docker push <ECR_REGISTRY_URL>:notes{{< /code-block >}}

애플리케이션이 컨테이너화되었으며 EKS 클러스터에서 가져올 수 있습니다.

### AWS 클러스터 인바운드 보안 정책 업데이트 {#update-aws-cluster-inbound-security-policies}

샘플 애플리케이션과 통신하려면 클러스터의 보안 규칙에서 포트 `30080` 및 `30090`가 열려 있는지 확인합니다.

1. AWS 콘솔을 열고 EKS 서비스 내에서 배포된 클러스터로 이동합니다.

2. 클러스터 콘솔에서 네트워킹 탭을 선택하고 클러스터 보안 그룹을 클릭합니다.

3. 보안 그룹 설정에서 인바운드 규칙을 편집합니다. 포트 범위가 `30060`부터 `30100`까지이고 소스가 `0.0.0.0/0`인 사용자 지정 TCP 트래픽을 허용하는 규칙을 추가합니다.

4. 규칙을 저장합니다.

### 애플리케이션의 로컬 구성 및  배포 {#configure-the-application-locally-and-deploy}

1. `kubernetes/notes-app.yaml` 파일을 열고 위에서 컨테이너를 푸시한 ECR 이미지의 URL로 `image` 항목을 업데이트합니다.
   {{< code-block lang="yaml" >}}
    spec:
      containers:
        - name: notes-app
          image: <ECR_REGISTRY_URL>:notes
          imagePullPolicy: Always
{{< /code-block >}}

2. `/kubernetes` 디렉터리에서 다음 명령을 실행하여 `notes` 앱을 배포합니다.
   {{< code-block lang="sh" >}}
kubectl create -f notes-app.yaml{{< /code-block >}}

3. 앱을 테스트하려면 REST API를 호출할 외부 IP 주소를 찾아야 합니다. 먼저 다음 명령으로 출력된 목록에서 `notes-app-deploy` 포드를 찾고 해당 노드를 기록해 둡니다.

   {{< code-block lang="sh" >}}
kubectl get pods -o wide{{< /code-block >}}

   {{< img src="tracing/guide/tutorials/tutorial-java-eks-pods.png" alt="notes-app-deploy 포드와 연결된 노드 이름을 보여주는 kubectl 명령의 출력" style="width:100%;" >}}

   그런 다음 아래 명령의 출력에서 해당 노드 이름을 찾고 외부 IP 값을 기록해 둡니다.

      {{< code-block lang="sh" >}}
kubectl get nodes -o wide{{< /code-block >}}

   {{< img src="tracing/guide/tutorials/tutorial-java-eks-external-ip.png" alt="노드의 외부 IP 값을 보여주는 kubectl 명령의 출력" style="width:100%;" >}}

   표시된 예제에서는 외부 IP가 `34.230.7.210`인 노드 `ip-192-189-63-129.ec2.internal`에서 `notes-app`이 실행 중입니다.

3. 다른 터미널을 열고 API 요청을 보내 앱을 테스트합니다. notes 애플리케이션은 동일한 컨테이너에서 실행되는 인메모리 H2 데이터베이스에 데이터를 저장하는 REST API입니다. 몇 가지 명령을 전송합니다.

`curl '<EXTERNAL_IP>:30080/notes'`
: `[]`

`curl -X POST '<EXTERNAL_IP>:30080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl '<EXTERNAL_IP>:30080/notes?id=1'`
: `{"id":1,"description":"hello"}`

`curl '<EXTERNAL_IP>:30080/notes'`
: `[{"id":1,"description":"hello"}]`

4. 애플리케이션이 실행되는 것을 확인한 후, 추적을 활성화할 수 있도록 애플리케이션을 중지합니다.
   {{< code-block lang="sh" >}}
kubectl delete -f notes-app.yaml{{< /code-block >}}

## 추적 활성화 {#enable-tracing}

이제 작동하는 Java 애플리케이션이 준비되었으므로, 추적을 활성화하도록 구성합니다.

1. 프로젝트에 Java 추적 패키지를 추가합니다. Agent가 EKS 클러스터에서 실행되므로 별도로 설치할 필요는 없으며, Dockerfile이 올바르게 구성되었는지 확인합니다. `notes/dockerfile.notes.maven` 파일을 열고 `dd-java-agent`를 다운로드하는 줄의 주석 처리를 해제합니다.

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. 동일한 `notes/dockerfile.notes.maven` 파일에서 추적 없이 실행하기 위한 `ENTRYPOINT` 줄을 주석 처리합니다. 그런 다음 추적이 활성화된 상태로 애플리케이션을 실행하는 `ENTRYPOINT` 줄의 주석 처리를 해제합니다.

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/notes-0.0.1-SNAPSHOT.jar"]
   ```

   이렇게 하면 Datadog 서비스로 애플리케이션이 자동으로 계측됩니다.

   <div class="alert alert-danger">이 예제 명령의 플래그, 특히 샘플링 비율은 이 튜토리얼 외부 환경에 적합하지 않을 수 있습니다. 실제 환경에서 사용할 설정에 대한 자세한 내용은 <a href="#tracing-configuration">추적 구성</a>을 참조하세요.</div>

3. [Universal Service Tags][10]는 서로 다른 버전과 배포 환경에서 추적된 서비스를 식별하여 Datadog 내에서 상관관계를 분석하고 검색 및 필터링에 사용할 수 있도록 합니다. Unified Service Tagging에 사용되는 세 가지 환경 변수는 `DD_SERVICE`, `DD_ENV`, `DD_VERSION`입니다. Kubernetes로 배포된 애플리케이션의 경우, 이러한 환경 변수를 배포 YAML 파일 내의 배포 객체, 포드 사양, 포드 컨테이너 템플릿에 추가할 수 있습니다.

   이 튜토리얼의 경우, `kubernetes/notes-app.yaml` 파일에는 이미 배포 객체, 포드 사양, 포드 컨테이너 템플릿에 대한 메모 애플리케이션용 환경 변수가 다음과 같이 정의되어 있습니다:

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

[이전과 동일한 단계](#build-and-upload-the-application-image)를 사용하여 추적이 활성화된 이미지를 다시 빌드합니다.
{{< code-block lang="sh" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build notes
docker tag docker-notes:latest <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:notes{{< /code-block >}}

추적이 활성화된 애플리케이션이 컨테이너화되어 EKS 클러스터에서 가져올 수 있게 되었습니다.

## Helm을 사용하여 Agent를 설치하고 실행합니다 {#install-and-run-the-agent-using-helm}

다음으로, 계측된 애플리케이션에서 추적 데이터를 수집하도록 EKS에 Agent를 배포합니다.

1. `kubernetes/datadog-values.yaml`를 열어 GKE에서 Agent 및 APM에 필요한 최소 구성을 확인합니다. 이 구성 파일은 다음에 실행할 명령에서 사용됩니다.

2. `/kubernetes` 디렉터리에서 다음 명령을 실행하고 API 키와 클러스터 이름을 삽입합니다.
   {{< code-block lang="sh" >}}
helm upgrade -f datadog-values.yaml --install --debug latest --set datadog.apiKey=<DD_API_KEY> --set datadog.clusterName=<CLUSTER_NAME> --set datadog.site=datadoghq.com datadog/datadog{{< /code-block >}}

   API 키를 노출하지 않는 더 안전한 배포를 위해 [비밀 사용에 관한 이 가이드][18]를 읽어보세요. 또한 `us1` 이외의 [Datadog 사이트][6]를 사용하는 경우 `datadoghq.com`를 해당 사이트로 바꿉니다.

## 앱 실행 및 자동 추적 확인 {#launch-the-app-to-see-automatic-tracing}

[이전과 동일한 단계](#configure-the-application-locally-and-deploy)를 사용하여 `notes` 앱을 `kubectl create -f notes-app.yaml`을 사용해 배포하고 앱이 실행되는 노드의 외부 IP 주소를 찾습니다.

앱을 동작시켜 보려면 몇 가지 curl 명령을 실행합니다.

`curl '<EXTERNAL_IP>:30080/notes'`
: `[]`

`curl -X POST '<EXTERNAL_IP>:30080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl '<EXTERNAL_IP>:30080/notes?id=1'`
: `{"id":1,"description":"hello"}`

`curl '<EXTERNAL_IP>:30080/notes'`
: `[{"id":1,"description":"hello"}]`


잠시 기다린 후 Datadog의 [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11]로 이동하면 API 호출에 해당하는 추적 목록을 확인할 수 있습니다.

{{< img src="tracing/guide/tutorials/tutorial-java-container-traces2.png" alt="APM Trace Explorer의 샘플 앱에서 생성된 추적" style="width:100%;" >}}

`h2`은 이 튜토리얼을 위한 내장 인메모리 데이터베이스이며, `notes`는 Spring Boot 애플리케이션입니다. 추적 목록에는 모든 스팬, 스팬 시작 시간, 스팬으로 추적된 리소스 및 소요 시간이 표시됩니다.

몇 분이 지나도 추적이 보이지 않으면 Traces Search 필드의 필터를 모두 지웁니다(사용하지 않는 `ENV` 같은 환경 변수로 필터링되는 경우가 있습니다).

### 추적 검사{#examine-a-trace}

Traces 페이지에서 `POST /notes` 추적을 클릭하면 각 스팬의 소요 시간과 스팬이 완료되기 전에 발생한 다른 스팬을 보여주는 플레임 차트를 볼 수 있습니다. 그래프 상단의 막대는 이전 화면에서 선택한 스팬입니다(이 경우 메모 애플리케이션의 초기 진입점).

막대의 너비는 완료까지 걸린 시간을 나타냅니다. 더 낮은 깊이의 막대는 더 높은 깊이의 막대가 지속되는 동안 완료되는 스팬을 나타냅니다.

`POST` 추적에 대한 플레임 차트는 다음과 같습니다.

{{< img src="tracing/guide/tutorials/tutorial-java-container-post-flame.png" alt="POST 추적의 플레임 차트" style="width:100%;" >}}

`GET /notes` 추적은 다음과 같습니다.

{{< img src="tracing/guide/tutorials/tutorial-java-container-get-flame.png" alt="GET 추적의 플레임 차트" style="width:100%;" >}}

### 추적 구성 {#tracing-configuration}

Java SDK는 Java의 내장 Agent 및 모니터링 지원을 사용합니다. Dockerfile의 `-javaagent:../dd-java-agent.jar` 플래그는 Java Agent로 실행될 수 있도록 Java SDK의 위치를 JVM에 알려줍니다. Java Agent에 대한 자세한 내용은 [https://www.baeldung.com/java-instrumentation][7]에서 확인하세요.

`dd.trace.sample.rate` 플래그는 이 애플리케이션의 샘플링 속도를 설정합니다. Dockerfile의 ENTRYPOINT 명령은 해당 값을 `1`로 설정하며, 이는 `notes` 서비스에 대한 모든 요청의 100%가 분석 및 표시를 위해 Datadog 백엔드로 전송됨을 의미합니다. 요청량이 적은 테스트 애플리케이션에서는 괜찮습니다. 데이터 양이 매우 많아지므로 프로덕션 환경이나 트래픽이 많은 환경에서는 이렇게 하지 마세요. 대신 요청의 일부만 샘플링합니다. 0에서 1 사이의 값을 선택합니다. 예를 들어, `-Ddd.trace.sample.rate=0.1`로 설정하면 요청의 10%에 대한 추적이 Datadog으로 전송됩니다. [추적 구성 설정][14] 및 [샘플링 메커니즘][15]에 대해 자세히 알아보세요.

명령에서 샘플링 속도 플래그가 _먼저_ 나오고 그 뒤에 `-jar` 플래그가 나오는지 확인합니다. 이는 애플리케이션이 아닌 Java 가상 머신을 위한 매개변수이기 때문입니다. 애플리케이션에 Java Agent를 추가할 때 플래그를 올바른 위치에 지정했는지 확인합니다.

## Java 애플리케이션에 수동 계측 추가 {#add-manual-instrumentation-to-the-java-application}

자동 계측은 편리하지만, 때로는 더 세밀한 스팬이 필요할 수 있습니다. Datadog의 Java DD Trace API를 사용하면 어노테이션이나 코드를 사용하여 코드 내에서 스팬을 지정할 수 있습니다.

다음 단계에서는 Java SDK를 다운로드하도록 빌드 스크립트를 수정하고 코드에 몇 가지 어노테이션을 추가하여 일부 샘플 메서드를 추적하는 방법을 안내합니다.

1. 현재 애플리케이션 배포를 삭제합니다.
   {{< code-block lang="sh" >}}
kubectl delete -f notes-app.yaml{{< /code-block >}}

2. `/notes/src/main/java/com/datadog/example/notes/NotesHelper.java`를 엽니다. 이 예제에는 코드에서 사용자 지정 추적을 설정하는 다양한 방법을 보여주는 주석 처리된 코드가 이미 포함되어 있습니다.

3. 수동 추적을 지원하기 위해 라이브러리를 가져오는 줄의 주석을 해제합니다.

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

4. 두 개의 공용 프로세스를 수동으로 추적하는 줄의 주석을 해제합니다. 이러한 예제는 `@Trace` 어노테이션을 사용하여 추적에서 `operationName` 및 `resourceName`와 같은 측면을 지정하는 방법을 보여줍니다.
   ```java
   @Trace(operationName = "traceMethod1", resourceName = "NotesHelper.doLongRunningProcess")
   // ...
   @Trace(operationName = "traceMethod2", resourceName = "NotesHelper.anotherProcess")
   ```

5. 애플리케이션의 특정 코드 블록에 대해 별도의 스팬을 생성할 수도 있습니다. 스팬 내에 서비스 및 리소스 이름 태그와 오류 처리 태그를 추가합니다. 이러한 태그는 Datadog 시각화에서 스팬과 메트릭을 보여주는 플레임 차트를 생성합니다. 비공개 메서드를 수동으로 추적하는 줄의 주석을 해제합니다.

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

6. `notes/pom.xml`를 열고 수동 추적을 위한 종속성을 구성하는 줄의 주석을 해제하여 Maven 빌드를 업데이트합니다. `dd-trace-api` 라이브러리는 `@Trace` 어노테이션에 사용되며, `opentracing-util` 및 `opentracing-api`은 수동 스팬 생성에 사용됩니다.

7. 다음 명령을 실행하여 [이전과 동일한 단계](#build-and-upload-the-application-image)에 따라 애플리케이션을 다시 빌드하고 ECR에 업로드합니다.

   {{< code-block lang="sh" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build notes
docker tag docker-notes:latest <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:notes
{{< /code-block >}}

8. [이전과 동일한 단계](#configure-the-application-locally-and-deploy)를 사용하여 `notes` 앱을 `kubectl create -f notes-app.yaml`를 사용해 배포하고 앱이 실행되는 노드의 외부 IP 주소를 찾습니다.

9. 일부 HTTP 요청, 특히 `GET` 요청을 다시 보냅니다.
10. Trace Explorer에서 새로운 `GET` 요청 중 하나를 클릭하면 다음과 같은 플레임 차트가 표시됩니다.

    {{< img src="tracing/guide/tutorials/tutorial-java-container-custom-flame.png" alt="사용자 지정 계측이 포함된 GET 추적의 플레임 차트" style="width:100%;" >}}

    Note the higher level of detail in the stack trace now that the `getAll` function has custom tracing.

    The `privateMethod` around which you created a manual span now shows up as a separate block from the other calls and is highlighted by a different color. The other methods where you used the `@Trace` annotation show under the same service and color as the `GET` request, which is the `notes` application. Custom instrumentation is valuable when there are key parts of the code that need to be highlighted and monitored.

자세한 내용은 [Custom Instrumentation][12]을 참조하세요.

## 두 번째 애플리케이션 추가 및 분산 추적 확인 {#add-a-second-application-to-see-distributed-traces}

단일 애플리케이션을 추적하는 것도 좋은 시작이지만, 추적의 진정한 가치는 요청이 서비스 간에 어떻게 흐르는지 확인하는 데 있습니다. 이를 _분산 추적_이라고 합니다.

샘플 프로젝트에는 호출될 때마다 임의의 날짜를 반환하는 `calendar`라는 두 번째 애플리케이션이 포함되어 있습니다. Notes 애플리케이션의 `POST` 엔드포인트에는 `add_date`이라는 두 번째 쿼리 매개변수가 있습니다. 이 매개변수를 `y`로 설정하면 Notes는 캘린더 애플리케이션을 호출하여 메모에 추가할 날짜를 가져옵니다.

1. 이전에 notes 앱에 했던 것처럼 Dockerfile의 시작 명령에 `dd-java-agent`을 추가하여 추적을 위해 `calendar` 앱을 구성합니다. `calendar/dockerfile.calendar.maven` 파일을 열고 `dd-java-agent`이 이미 다운로드되고 있는지 확인합니다.

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. 동일한 `calendar/dockerfile.calendar.maven` 파일에서 추적 없이 실행하기 위한 `ENTRYPOINT` 줄을 주석 처리합니다. 그런 다음 추적이 활성화된 상태로 애플리케이션을 실행하는 `ENTRYPOINT` 줄의 주석 처리를 해제합니다.

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/calendar-0.0.1-SNAPSHOT.jar"]
   ```

   <div class="alert alert-danger">다시 말하지만, 플래그, 특히 샘플링 속도는 이 튜토리얼 외부의 환경에 적합하지 않을 수 있습니다. 실제 환경에서 사용할 설정에 대한 자세한 내용은 <a href="#tracing-configuration">추적 구성</a>을 참조하세요.</div>

3. 두 애플리케이션을 모두 빌드하고 ECR에 게시하세요. `docker` 디렉터리에서 다음을 실행하세요.
   {{< code-block lang="sh" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build calendar
docker tag docker-calendar:latest <ECR_REGISTRY_URL>:calendar
docker push <ECR_REGISTRY_URL>:calendar
{{< /code-block >}}

4. `kubernetes/calendar-app.yaml` 파일을 열고 이전 단계에서 `calendar` 앱을 푸시한 ECR 이미지의 URL로 `image` 항목을 업데이트하세요.
   {{< code-block lang="yaml" >}}
    spec:
      containers:
        - name: calendar-app
          image: <ECR_REGISTRY_URL>:calendar
          imagePullPolicy: Always
{{< /code-block >}}

5. 이제 사용자 지정 계측이 포함된 `notes` 및 `calendar` 앱을 클러스터에 배포하세요.
   {{< code-block lang="sh" >}}
kubectl create -f notes-app.yaml
kubectl create -f calendar-app.yaml{{< /code-block >}}

6. 이전에 사용한 방법을 사용하여 `notes` 앱의 외부 IP를 찾으세요.

7. `add_date` 매개변수를 사용하여 POST 요청을 보내세요.

`curl -X POST '<EXTERNAL_IP>:30080/notes?desc=hello_again&add_date=y'`
: `{"id":1,"description":"hello_again with date 2022-11-06"}`

8. Trace Explorer에서 가장 최근 추적을 클릭하여 두 서비스 간의 분산 추적을 확인하세요.

   {{< img src="tracing/guide/tutorials/tutorial-java-container-distributed.png" alt="분산 추적의 플레임 차트" style="width:100%;" >}}

   `notes` 애플리케이션에서는 아무것도 변경하지 않았다는 점에 유의하세요. Datadog은 `notes`에서 `calendar`에 HTTP 호출을 수행할 때 사용하는 `okHttp` 라이브러리와 `notes` 및 `calendar`에서 HTTP 요청을 수신할 때 사용하는 Jetty 라이브러리를 자동으로 계측합니다. 이를 통해 추적 정보가 한 애플리케이션에서 다른 애플리케이션으로 전달되어 분산 추적이 캡처됩니다.

9. 탐색을 마치면 모든 리소스를 정리하고 배포를 삭제하세요.
   {{< code-block lang="sh" >}}
kubectl delete -f notes-app.yaml
kubectl delete -f calendar-app.yaml{{< /code-block >}}

   클러스터 삭제에 대한 자세한 내용은 [EKS 설명서][19]를 참조하세요.

## 문제 해결 {#troubleshooting}

추적 정보가 예상대로 수신되지 않으면 Java 추적기에 대해 디버그 모드를 설정하세요. 자세한 내용은 [디버그 모드 활성화][13]를 읽어보세요.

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
[16]: https://eksctl.io/usage/creating-and-managing-clusters/
[17]: https://docs.aws.amazon.com/AmazonECR/latest/userguide/getting-started-cli.html
[18]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md#create-and-provide-a-secret-that-contains-your-datadog-api-and-app-keys
[19]: https://docs.aws.amazon.com/eks/latest/userguide/delete-cluster.html