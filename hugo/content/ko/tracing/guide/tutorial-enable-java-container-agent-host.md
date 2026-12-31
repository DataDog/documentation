---
description: 호스트의 Datadog Agent를 사용하여 컨테이너화된 Java 애플리케이션의 분산 트레이싱을 활성화하는 단계별 튜토리얼
further_reading:
- link: /tracing/trace_collection/library_config/java/
  tag: 설명서
  text: 추가 SDK 구성 옵션
- link: /tracing/trace_collection/dd_libraries/java/
  tag: 설명서
  text: 상세 SDK 설정 지침
- link: /tracing/trace_collection/compatibility/java/
  tag: 설명서
  text: 자동 계측을 지원하는 Java 프레임워크
- link: /tracing/trace_collection/custom_instrumentation/java/
  tag: 설명서
  text: 트레이스 및 스팬 수동 구성
- link: https://github.com/DataDog/dd-trace-java
  tag: Source Code
  text: 트레이싱 라이브러리 오픈 소스 코드 저장소
title: 튜토리얼 - 호스트의 Agent를 사용하여 컨테이너의 Java 애플리케이션에서 트레이싱 활성화
---
## 개요 {#overview}

이 튜토리얼에서는 컨테이너에 설치된 샘플 Java 애플리케이션에서 트레이싱을 활성화하는 단계를 안내합니다. 이 시나리오에서 Datadog Agent는 호스트에 설치됩니다.

애플리케이션과 Agent가 호스트에 있는 경우, 애플리케이션과 Agent가 컨테이너나 클라우드 인프라에 있는 경우, 그리고 다른 언어로 작성된 애플리케이션을 포함한 다른 시나리오는 다른 [트레이싱 활성화 튜토리얼][1]을 참조하세요.

Java에 대한 포괄적인 트레이싱 설정 문서 전체는 [Java 애플리케이션 트레이싱][2]을 참조하세요.

### 전제 조건 {#prerequisites}

- Datadog 계정 및 [조직 API 키][3]
- Git
- Docker 버전 20.10 이상
- Curl

## Agent 설치 {#install-the-agent}

머신에 Datadog Agent를 설치하지 않았다면 지금 설치하세요.

1. [{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Agent{{< /ui >}}][5]로 이동하여 운영 체제를 선택하세요. 예를 들어, 대부분의 Linux 플랫폼에서는 `<YOUR_API_KEY>`를 [Datadog API 키][3]로 바꾸어 다음 스크립트를 실행하여 Agent를 설치할 수 있습니다.

   {{< code-block lang="shell" >}}
DD_AGENT_MAJOR_VERSION=7 DD_API_KEY=<YOUR_API_KEY> DD_SITE="datadoghq.com" bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
   {{< /code-block >}}

   `datadoghq.com` 이외의 Datadog 사이트로 데이터를 보내려면 `DD_SITE` 환경 변수를 [사용자의 Datadog 사이트][6]로 바꾸세요.

2. Agent가 컨테이너로부터 트레이스 데이터를 수신하도록 구성되었는지 확인하세요. [구성 파일][15]을 열고 `apm_config:`의 주석 처리가 해제되어 있는지, `apm_non_local_traffic`의 주석 처리가 해제되고 값이 `true`로 설정되어 있는지 확인하세요.

3. 호스트에서 Agent 서비스를 시작하세요. 명령어는 [운영 체제에 따라 다르며][14], 예시는 다음과 같습니다.

   **MacOS**: `launchctl start com.datadoghq.agent`<br/>
   **Linux**: `sudo service datadog-agent start`

4. [{{< ui >}}Events{{< /ui >}} > {{< ui >}}Explorer{{< /ui >}}][8]로 이동해 Agent가 실행 중이며 Datadog으로 데이터를 전송하는지 확인하고, 필요하면 `Datadog` 소스 패싯으로 필터링해 호스트에 Agent가 설치되었음을 확인하는 이벤트를 찾습니다.

   {{< img src="tracing/guide/tutorials/tutorial-python-host-agent-verify.png" alt="호스트에 Agent가 설치되었음을 나타내는 Datadog 메시지를 보여주는 Event Explorer" style="width:70%;" >}}

<div class="alert alert-info">몇 분 후에도 Datadog({{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Host map{{< /ui >}} 아래)에서 호스트가 보이지 않으면 <a href="https://app.datadoghq.com/organization-settings/api-keys">{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}API Keys{{< /ui >}}</a>에서 확인할 수 있는 조직의 올바른 API 키를 사용했는지 확인하세요.</div>


## 샘플 Docker 컨테이너 기반 Java 애플리케이션 설치 {#install-the-sample-dockerized-java-application}

이 튜토리얼의 코드 샘플은 GitHub의 [github.com/Datadog/apm-tutorial-java-host][9]에 있습니다. 시작하려면 저장소를 복제하세요.

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-java-host.git
{{< /code-block >}}

이 저장소에는 Docker 컨테이너 내에서 실행되도록 사전 구성된 다중 서비스 Java 애플리케이션이 포함되어 있습니다. 샘플 앱은 데이터를 추가하고 변경하기 위한 REST API가 있는 기본 메모 앱입니다.

이 튜토리얼의 `docker-compose` YAML 파일은 `apm-tutorial-java-host/docker` 폴더에 있습니다. 다음 지침은 Agent가 Linux 호스트에서 실행 중이라고 가정하므로 `service-docker-compose-linux.yaml` 파일을 사용합니다. Agent가 macOS 또는 Windows 호스트에 있는 경우 동일한 지침을 따르되 대신 `service-docker-compose.yaml` 파일을 사용하세요. Linux 파일에는 파일 내 주석에 설명된 Linux 전용 Docker 설정이 포함되어 있습니다.

`notes` 및 `calendar` 디렉터리 각각에는 Maven 또는 Gradle을 사용하여 애플리케이션을 빌드하기 위한 두 세트의 Dockerfile 파일이 있습니다. 이 튜토리얼은 Maven 빌드를 사용하지만 Gradle이 더 익숙하다면 빌드 명령을 적절히 변경하여 대신 사용할 수 있습니다.

### 샘플 애플리케이션 시작 및 테스트 {#starting-and-exercising-the-sample-application}

1. `/docker` 디렉터리 내부에서 다음을 실행하여 애플리케이션의 컨테이너를 빌드합니다.

   {{< code-block lang="sh" >}}
docker-compose -f service-docker-compose-linux.yaml build notes
{{< /code-block >}}

2. 컨테이너 시작:

   {{< code-block lang="sh" >}}
docker-compose -f service-docker-compose-linux.yaml up notes
{{< /code-block >}}

   `docker ps` 명령으로 컨테이너를 확인하여 실행 중인지 검증할 수 있습니다.

3. 다른 터미널을 열고 API 요청을 보내 애플리케이션을 테스트합니다. `notes` 애플리케이션은 동일한 컨테이너에서 실행되는 인메모리 H2 데이터베이스에 데이터를 저장하는 REST API입니다. 몇 가지 명령을 보냅니다.

`curl 'localhost:8080/notes'`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

### 애플리케이션 중단 {#stop-the-application}

애플리케이션이 실행되는 것을 확인한 후, 트레이싱을 활성화할 수 있도록 중단합니다.

1. 컨테이너 중단:
   {{< code-block lang="sh" >}}
docker-compose -f service-docker-compose-linux.yaml down
{{< /code-block >}}

2. 컨테이너 제거:
   {{< code-block lang="sh" >}}
docker-compose -f service-docker-compose-linux.yaml rm
{{< /code-block >}}

## 트레이싱 활성화 {#enable-tracing}

이제 작동하는 Java 애플리케이션이 준비되었으므로, 트레이싱을 활성화하도록 구성합니다.

1. 프로젝트에 Java 트레이싱 패키지를 추가합니다. `notes/dockerfile.notes.maven` 파일을 열고 `dd-java-agent` 다운로드 줄의 주석을 해제합니다.

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. 동일한 `notes/dockerfile.notes.maven` 파일 내에서 트레이싱 없이 실행하기 위한 `ENTRYPOINT` 줄을 주석 처리합니다. 그런 다음 트레이싱이 활성화된 상태로 애플리케이션을 실행하는 `ENTRYPOINT` 줄의 주석을 해제합니다.

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/notes-0.0.1-SNAPSHOT.jar"]
   ```

   이렇게 하면 Datadog 서비스로 애플리케이션이 자동으로 계측됩니다.

   <div class="alert alert-danger">이 예제 명령의 플래그, 특히 샘플링 비율은 이 튜토리얼 외부 환경에 적합하지 않을 수 있습니다. 실제 환경에서 사용할 설정에 관한 정보는 <a href="#tracing-configuration">트레이싱 구성</a> 문서를 참조하세요.</div>

3. [Universal Service Tags][10]는 서로 다른 버전과 배포 환경에서 트레이싱된 서비스를 식별하여 Datadog 내에서 서비스 간 연관성을 파악하고 검색 및 필터링에 사용할 수 있게 합니다. Unified Service Tagging에 사용되는 세 가지 환경 변수는 `DD_SERVICE`, `DD_ENV`, `DD_VERSION`입니다. Docker로 배포된 애플리케이션의 경우, 이러한 환경 변수를 Dockerfile 또는 `docker-compose` 파일 내에 추가할 수 있습니다.
   이 튜토리얼의 경우, `service-docker-compose-linux.yaml` 파일에 이러한 환경 변수가 이미 정의되어 있습니다:

   ```yaml
     environment:
       - DD_SERVICE=notes
       - DD_ENV=dev
       - DD_VERSION=0.0.1
   ```

4. 또한 Dockerfile에 동일한 Universal Service Tags 값 `service`, `env`, `version`에 대한 Docker 레이블이 설정되어 있음을 확인할 수 있습니다. 이를 통해 애플리케이션이 실행되면 Docker 메트릭도 가져올 수 있습니다.

   ```yaml
     labels:
       - com.datadoghq.tags.service="notes"
       - com.datadoghq.tags.env="dev"
       - com.datadoghq.tags.version="0.0.1"
   ```

## Agent로 트레이스를 전송하도록 컨테이너 구성 {#configure-the-container-to-send-traces-to-the-agent}

1. 컨테이너용 compose 파일인 `docker/service-docker-compose-linux.yaml`을 엽니다.

2. `notes` 컨테이너 섹션에 환경 변수 `DD_AGENT_HOST`을 추가하고 Agent의 호스트 이름을 지정하세요. Docker 20.10 이상 버전의 경우, `host.docker.internal`을 사용하여 해당 호스트에서 Docker도 실행 중임을 나타내세요.
   ```yaml
       environment:
        - DD_AGENT_HOST=host.docker.internal
   ```
   Docker 버전이 20.10보다 낮으면 다음 명령을 실행하고 반환된 IP를 `host.docker.internal`로 구성된 모든 곳에 사용하세요.
   ```sh
   docker network inspect bridge --format='{{(index .IPAM.Config 0).Gateway}}'
   ```

3. **On Linux**: Observe that the YAML also specifies an `extra_hosts`, which allows communication on Docker's internal network. If your Docker is older than 20.10, remove this `extra_hosts` configuration line.

The `notes` section of your compose file should look something like this:

   ```yaml
     notes:
       container_name: notes
       restart: always
       build:
         context: ../
         dockerfile: notes/dockerfile.notes.maven
       ports:
         - 8080:8080
       extra_hosts:                             # Linux only
         - "host.docker.internal:host-gateway"  # Linux only
       labels:
         - com.datadoghq.tags.service="notes"
         - com.datadoghq.tags.env="dev"
         - com.datadoghq.tags.version="0.0.1"
       environment:
         - DD_SERVICE=notes
         - DD_ENV=dev
         - DD_VERSION=0.0.1
         - DD_AGENT_HOST=host.docker.internal
   ```

## 컨테이너 시작 및 자동 트레이싱 확인 {#launch-the-containers-to-see-automatic-tracing}

이제 SDK가 설치되고 Agent가 실행 중이므로, 애플리케이션을 재시작하여 트레이스 수신을 시작하세요. 다음 명령을 실행합니다.

```
docker-compose -f service-docker-compose.yaml build notes
docker-compose -f service-docker-compose.yaml up notes
```

애플리케이션이 실행 중인 상태에서 몇 가지 curl 요청을 보냅니다.

`curl localhost:8080/notes`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

잠시 기다린 후 Datadog의 [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11]로 이동하면 API 호출에 해당하는 트레이스 목록을 확인할 수 있습니다.

{{< img src="tracing/guide/tutorials/tutorial-java-container-traces2.png" alt="APM Trace Explorer의 샘플 앱에서 생성된 추적" style="width:100%;" >}}

`h2`은 이 튜토리얼을 위한 내장 인메모리 데이터베이스이며, `notes`은 Spring Boot 애플리케이션입니다. 추적 목록에는 모든 스팬, 스팬이 시작된 시간, 스팬으로 추적된 리소스, 소요 시간이 표시됩니다.

몇 분이 지나도 추적이 보이지 않으면 Agent가 실행 중인지 확인하세요. Traces Search 필드의 필터를 모두 지우세요(사용하지 않는 환경 변수인 `ENV` 등으로 필터링되는 경우가 있습니다).

### 추적 검사 {#examine-a-trace}

Traces 페이지에서 `POST /notes` 추적을 클릭하면 각 스팬이 소요된 시간과 스팬이 완료되기 전에 발생한 다른 스팬을 보여주는 플레임 차트를 볼 수 있습니다. 그래프 상단의 막대는 이전 화면에서 선택한 스팬(이 경우, 노트 애플리케이션으로의 초기 진입점)입니다.

막대의 너비는 완료하는 데 걸린 시간을 나타냅니다. 더 낮은 깊이의 막대는 더 높은 깊이의 막대가 지속되는 동안 완료되는 스팬을 나타냅니다.

`POST` 추적의 플레임 차트는 다음과 같습니다.

{{< img src="tracing/guide/tutorials/tutorial-java-container-post-flame.png" alt="POST 추적의 플레임 차트" style="width:100%;" >}}

`GET /notes` 추적은 다음과 같습니다.

{{< img src="tracing/guide/tutorials/tutorial-java-container-get-flame.png" alt="GET 추적의 플레임 차트" style="width:100%;" >}}

### 추적 구성 {#tracing-configuration}

Java SDK는 Java의 내장 에이전트 및 모니터링 지원을 사용합니다. Dockerfile의 `-javaagent:../dd-java-agent.jar` 플래그는 JVM에 Java SDK의 위치를 알려주어 Java Agent로 실행될 수 있도록 합니다. Java Agent에 대한 자세한 내용은 [https://www.baeldung.com/java-instrumentation][7]에서 확인하세요.

`dd.trace.sample.rate` 플래그는 이 애플리케이션의 샘플링 속도를 설정합니다. Dockerfile의 ENTRYPOINT 명령은 해당 값을 `1`로 설정하며, 이는 `notes` 서비스에 대한 모든 요청의 100%가 분석 및 표시를 위해 Datadog 백엔드로 전송됨을 의미합니다. 요청량이 적은 테스트 애플리케이션의 경우, 이는 괜찮습니다. 매우 많은 양의 데이터가 발생하므로 프로덕션 환경이나 대규모 트래픽 환경에서는 이렇게 하지 마세요. 대신 요청의 일부만 샘플링하세요. 0에서 1 사이의 값을 선택하세요. 예를 들어, `-Ddd.trace.sample.rate=0.1`은 요청의 10%에 대한 추적을 Datadog으로 보냅니다. [추적 구성 설정][17] 및 [샘플링 메커니즘][16]에 대해 자세히 알아보세요.

명령에서 샘플링 속도 플래그가 `-jar` 플래그보다 _앞에_ 있다는 점에 유의하세요. 이는 애플리케이션이 아닌 Java 가상 머신을 위한 매개변수이기 때문입니다. Java Agent를 애플리케이션에 추가할 때 플래그를 올바른 위치에 지정했는지 확인하세요.


## Java 애플리케이션에 수동 계측 추가 {#add-manual-instrumentation-to-the-java-application}

자동 계측은 편리하지만 때로는 더 세밀한 스팬이 필요할 수 있습니다. Datadog의 Java DD Trace API를 사용하면 애너테이션 또는 코드를 사용하여 코드 내에 스팬을 지정할 수 있습니다.

다음 단계에서는 몇 가지 샘플 메서드를 추적하기 위해 코드에 애너테이션을 추가하는 방법을 안내합니다.

1. `/notes/src/main/java/com/datadog/example/notes/NotesHelper.java`를 엽니다. 이 예제에는 코드에서 사용자 지정 추적을 설정하는 다양한 방법을 보여주는 주석 처리된 코드가 이미 포함되어 있습니다.

2. 수동 추적을 지원하는 라이브러리를 가져오는 줄의 주석을 해제합니다.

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

3. 두 개의 공개 프로세스를 수동으로 추적하는 줄의 주석을 해제합니다. 이 줄은 `@Trace` 애너테이션을 사용하여 추적에서 `operationName` 및 `resourceName`와 같은 측면을 지정하는 방법을 보여줍니다.
   ```java
   @Trace(operationName = "traceMethod1", resourceName = "NotesHelper.doLongRunningProcess")
   // ...
   @Trace(operationName = "traceMethod2", resourceName = "NotesHelper.anotherProcess")
   ```

4. 애플리케이션의 특정 코드 블록에 대해 별도의 스팬을 생성할 수도 있습니다. 스팬 내에 서비스 및 리소스 이름 태그와 오류 처리 태그를 추가합니다. 이러한 태그는 Datadog 시각화에서 스팬과 메트릭을 보여주는 플레임 차트를 생성합니다. 비공개 메서드를 수동으로 추적하는 줄의 주석을 해제합니다.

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

5. `notes/pom.xml`를 열고 수동 추적을 위한 종속성을 구성하는 줄의 주석을 해제하여 Maven 빌드를 업데이트합니다. `dd-trace-api` 라이브러리는 `@Trace` 애너테이션에 사용되며, `opentracing-util` 및 `opentracing-api`은 수동 스팬 생성에 사용됩니다.

6. 컨테이너를 다시 빌드합니다(Linux에서는 `service-docker-compose-linux.yaml` 사용).

   ```sh
   docker-compose -f service-docker-compose.yaml build notes
   docker-compose -f service-docker-compose.yaml up notes
   ```

7. 일부 HTTP 요청, 특히 `GET` 요청을 다시 보냅니다.
5. Trace Explorer에서 새로운 `GET` 요청 중 하나를 클릭하고 다음과 같은 플레임 차트를 확인합니다.

   {{< img src="tracing/guide/tutorials/tutorial-java-container-custom-flame.png" alt="사용자 지정 계측이 포함된 GET 추적의 플레임 차트" style="width:100%;" >}}

   `getAll` 함수에 사용자 지정 추적이 추가되어 스택 트레이스에 더 많은 세부 정보가 표시되는 것을 확인하세요.

자세한 내용은 [사용자 지정 계측][12]을 참조하세요.

## 두 번째 애플리케이션 추가 및 분산 추적 확인 {#add-a-second-application-to-see-distributed-traces}

단일 애플리케이션을 추적하는 것도 좋은 시작이지만, 추적의 진정한 가치는 요청이 서비스 전반에 걸쳐 어떻게 흐르는지 확인하는 데 있습니다. 이를 _분산 추적_이라고 합니다.

샘플 프로젝트에는 호출될 때마다 임의의 날짜를 반환하는 `calendar`이라는 두 번째 애플리케이션이 포함되어 있습니다. Notes 애플리케이션의 `POST` 엔드포인트에는 `add_date`이라는 두 번째 쿼리 매개변수가 있습니다. 값을 `y`로 설정하면 Notes는 캘린더 애플리케이션을 호출하여 노트에 추가할 날짜를 가져옵니다.

1. 이전에 notes 앱에서 했던 것처럼 Dockerfile의 시작 명령에 `dd-java-agent` 항목을 추가하여 캘린더 앱의 추적을 구성합니다. `calendar/Dockerfile.calendar.maven` 파일을 열어 `dd-java-agent` 파일이 이미 다운로드되고 있는지 확인합니다.
   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. 동일한 `calendar/dockerfile.calendar.maven` 파일에서 추적 없이 실행하는 `ENTRYPOINT` 줄을 주석 처리합니다. 그런 다음 추적이 활성화된 상태로 애플리케이션을 실행하는 `ENTRYPOINT` 줄의 주석을 해제합니다.

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/calendar-0.0.1-SNAPSHOT.jar"]
   ```

   <div class="alert alert-danger">앞서 설명했듯이 플래그, 특히 샘플링 속도는 이 튜토리얼 외부의 환경에 반드시 적합한 것은 아닙니다. 실제 환경에서 사용할 설정에 대한 정보는 <a href="#tracing-configuration">추적 구성</a>을 참조하세요.</div>

3. `docker/service-docker-compose-linux.yaml`을 열고 `calendar` 서비스의 환경 변수 주석을 해제하여 앱과 Docker의 Agent 호스트 및 통합 서비스 태그를 설정합니다. `notes` 컨테이너에서 했던 것처럼 `DD_AGENT_HOST` 값을 사용 중인 Docker의 요구 사항에 맞게 설정하고, Linux 환경이 아닌 경우 `extra_hosts`을 제거합니다.

   ```yaml
     calendar:
       container_name: calendar
       restart: always
       build:
         context: ../
         dockerfile: calendar/dockerfile.calendar.maven
       ports:
         - 9090:9090
       labels:
         - com.datadoghq.tags.service="calendar"
         - com.datadoghq.tags.env="dev"
         - com.datadoghq.tags.version="0.0.1"
       environment:
         - DD_SERVICE=calendar
         - DD_ENV=dev
         - DD_VERSION=0.0.1
         - DD_AGENT_HOST=host.docker.internal
       extra_hosts:                            # Linux only
         - "host.docker.internal:host-gateway" # Linux only
   ```

4. `notes` 서비스 섹션에서 `CALENDAR_HOST` 환경 변수와 `depends_on`에 있는 `calendar` 항목의 주석을 해제하여 두 앱 간에 필요한 연결을 만듭니다.

   ```yaml
     notes:
     ...
       environment:
         - DD_SERVICE=notes
         - DD_ENV=dev
         - DD_VERSION=0.0.1
         - DD_AGENT_HOST=host.docker.internal
         - CALENDAR_HOST=calendar
       depends_on:
         - calendar
   ```

5. 컨테이너를 다시 시작하여 다중 서비스 애플리케이션을 빌드합니다. 먼저 실행 중인 모든 컨테이너를 중지합니다.
   ```
   docker-compose -f service-docker-compose-linux.yaml down
   ```

   그런 다음 아래 명령을 실행하여 컨테이너를 시작합니다.
   ```
   docker-compose -f service-docker-compose-linux.yaml build
   docker-compose -f service-docker-compose-linux.yaml up

   ```

6. `add_date` 매개변수를 사용하여 POST 요청을 보냅니다.

`curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'`
: `{"id":1,"description":"hello_again with date 2022-11-06"}`


7. Trace Explorer에서 이 최신 추적을 클릭하여 두 서비스 간의 분산 추적을 확인합니다.

   {{< img src="tracing/guide/tutorials/tutorial-java-container-distributed.png" alt="분산 추적의 플레임 차트" style="width:100%;" >}}

`notes` 애플리케이션에서 아무것도 변경하지 않았다는 점에 유의하세요. Datadog은 `notes`에서 `calendar`로 HTTP 호출을 수행하는 데 사용되는 `okHttp` 라이브러리와 `notes` 및 `calendar`에서 HTTP 요청을 수신하는 데 사용되는 Jetty 라이브러리를 자동으로 계측합니다. 이를 통해 추적 정보가 한 애플리케이션에서 다른 애플리케이션으로 전달되어 분산 추적을 캡처할 수 있습니다.

## 문제 해결 {#troubleshooting}

트레이스가 예상대로 수신되지 않으면 Java 트레이서의 디버그 모드를 설정하세요. 자세한 내용은 [디버그 모드 활성화][13]를 읽어보세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tracing/guide/#enabling-tracing-tutorials
[2]: /ko/tracing/trace_collection/dd_libraries/java/
[3]: /ko/account_management/api-app-keys/
[4]: /ko/tracing/trace_collection/compatibility/java/
[5]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[6]: /ko/getting_started/site/
[7]: https://www.baeldung.com/java-instrumentation
[8]: https://app.datadoghq.com/event/explorer
[9]: https://github.com/DataDog/apm-tutorial-java-host
[10]: /ko/getting_started/tagging/unified_service_tagging/
[11]: https://app.datadoghq.com/apm/traces
[12]: /ko/tracing/trace_collection/custom_instrumentation/java/
[13]: /ko/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode
[14]: /ko/agent/configuration/agent-commands/?tab=agentv6v7#start-the-agent
[15]: /ko/agent/configuration/agent-configuration-files/?tab=agentv6v7
[16]: /ko/tracing/trace_pipeline/ingestion_mechanisms/?tab=java
[17]: /ko/tracing/trace_collection/library_config/java/