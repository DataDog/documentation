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
  text: 수동으로 트레이스 및 스팬 구성
- link: https://github.com/DataDog/dd-trace-java
  tag: Source Code
  text: 트레이싱 라이브러리 오픈 소스 코드 저장소
title: 튜토리얼 - Containers에서 Java 애플리케이션 및 Datadog Agent의 트레이싱 활성화
---
## 개요 {#overview}

이 튜토리얼에서는 컨테이너에 설치된 샘플 Java 애플리케이션에서 트레이싱을 활성화하는 단계를 안내합니다. 이 시나리오에서는 Datadog Agent도 컨테이너에 설치됩니다.

호스트의 애플리케이션 및 Agent, 컨테이너의 애플리케이션 및 호스트의 Agent, 클라우드 인프라의 애플리케이션 및 Agent, 다른 언어로 작성된 애플리케이션을 포함한 기타 시나리오는 다른 [트레이싱 활성화 튜토리얼][1]을 참조하세요.

Java에 대한 일반적인 포괄적 트레이싱 설정 문서는 [Tracing Java Applications][2]를 참조하세요.

### 전제 조건 {#prerequisites}

- Datadog 계정 및 [조직 API 키][3]
- Git
- Docker
- Curl

## 샘플 Dockerized Java 애플리케이션 설치 {#install-the-sample-dockerized-java-application}

이 튜토리얼을 위한 코드 샘플은 GitHub의 [github.com/DataDog/apm-tutorial-java-host][9]에 있습니다. 시작하려면 저장소를 복제하세요.

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-java-host.git
{{< /code-block >}}

이 저장소에는 Docker Containers 내에서 실행되도록 사전 구성된 다중 서비스 Java 애플리케이션이 포함되어 있습니다. 샘플 앱은 데이터를 추가하고 변경하기 위한 REST API가 있는 기본 메모 앱입니다. `docker-compose` YAML 파일은 `docker` 디렉터리에 있습니다.

이 튜토리얼은 애플리케이션과 Datadog Agent 모두의 Containers를 빌드하는 `all-docker-compose.yaml` 파일을 사용합니다.

`notes` 및 `calendar` 디렉터리 각각에는 Maven 또는 Gradle을 사용하여 애플리케이션을 빌드하기 위한 두 세트의 Dockerfile이 있습니다. 이 튜토리얼은 Maven 빌드를 사용하지만, Gradle이 더 익숙하다면 빌드 명령을 적절히 변경하여 대신 사용할 수 있습니다.

### 샘플 애플리케이션 시작 및 테스트 {#starting-and-exercising-the-sample-application}

1. `/docker` 디렉터리 내부에서 다음을 실행하여 애플리케이션의 컨테이너를 빌드합니다.

   {{< code-block lang="sh" >}}
docker-compose -f all-docker-compose.yaml build notes
{{< /code-block >}}

   빌드가 멈추면 `Ctrl+C`로 종료하고 명령을 다시 실행하세요.

2. 컨테이너 시작:

   {{< code-block lang="sh" >}}
docker-compose -f all-docker-compose.yaml up notes
{{< /code-block >}}

   `docker ps` 명령으로 실행 중인 컨테이너를 확인하여 실행 상태를 검증할 수 있습니다.

3. 다른 터미널을 열고 API 요청을 보내 앱을 테스트합니다. 메모 애플리케이션은 동일한 컨테이너에서 실행되는 인메모리 H2 데이터베이스에 데이터를 저장하는 REST API입니다. 몇 가지 명령을 보냅니다.

`curl localhost:8080/notes`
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
docker-compose -f all-docker-compose.yaml down
{{< /code-block >}}

2. 컨테이너 제거:
   {{< code-block lang="sh" >}}
docker-compose -f all-docker-compose.yaml rm
{{< /code-block >}}

## 트레이싱 활성화 {#enable-tracing}

이제 작동하는 Java 애플리케이션이 있으므로 트레이싱을 활성화하도록 구성합니다.

1. 프로젝트에 Java 트레이싱 패키지를 추가합니다. Agent가 컨테이너에서 실행되므로 Dockerfile이 올바르게 구성되었는지 확인하면 별도로 설치할 필요는 없습니다. `notes/dockerfile.notes.maven` 파일을 열고 `dd-java-agent`를 다운로드하는 줄의 주석 처리를 해제합니다.

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. 동일한 `notes/dockerfile.notes.maven` 파일 내에서 트레이싱 없이 실행하기 위한 `ENTRYPOINT` 줄을 주석 처리합니다. 그런 다음 `ENTRYPOINT` 줄의 주석 처리를 해제하면 트레이싱이 활성화된 상태로 애플리케이션이 실행됩니다.

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/notes-0.0.1-SNAPSHOT.jar"]
   ```

   이렇게 하면 Datadog 서비스로 애플리케이션이 자동으로 계측됩니다.

   <div class="alert alert-warning">이 샘플 명령의 플래그, 특히 샘플링 속도는 이 튜토리얼 외부의 환경에 적합하지 않을 수 있습니다. 실제 환경에서 사용할 항목에 대한 자세한 내용은 <a href="#tracing-configuration">트레이싱 구성</a>을 읽어보세요.</div>

3. [Universal Service Tags][10]는 서로 다른 버전과 배포 환경에서 트레이싱된 서비스를 식별하여 Datadog 내에서 상관관계를 분석하고 검색 및 필터링에 사용할 수 있도록 합니다. Unified Service Tagging에 사용되는 세 가지 환경 변수는 `DD_SERVICE`, `DD_ENV`, `DD_VERSION`입니다. Docker로 배포된 애플리케이션의 경우, 이러한 환경 변수를 Dockerfile 또는 `docker-compose` 파일 내에 추가할 수 있습니다.
   이 튜토리얼의 경우 `all-docker-compose.yaml` 파일에 이미 이러한 환경 변수가 정의되어 있습니다.

   ```yaml
     environment:
       - DD_SERVICE=notes
       - DD_ENV=dev
       - DD_VERSION=0.0.1
   ```

4. 동일한 Universal Service Tags의 `service`, `env`, `version` 값에 대한 Docker 레이블이 Dockerfile에 설정되어 있는 것도 확인할 수 있습니다. 이를 통해 애플리케이션이 실행되면 Docker 메트릭도 가져올 수 있습니다.

   ```yaml
     labels:
       - com.datadoghq.tags.service="notes"
       - com.datadoghq.tags.env="dev"
       - com.datadoghq.tags.version="0.0.1"
   ```

## Agent 컨테이너 추가 {#add-the-agent-container}

`all-docker-compose.yaml` 파일의 서비스 섹션에 Datadog Agent를 추가하여 빌드에 Agent를 포함합니다.

1. Agent 구성의 주석 처리를 해제하고 [Datadog API 키][3]와 [사이트][6]를 지정합니다.
   ```yaml
     datadog-agent:
       container_name: datadog-agent
       image: "registry.datadoghq.com/agent:latest"
       pid: host
       environment:
         - DD_API_KEY=<DD_API_KEY_HERE>
         - DD_SITE=datadoghq.com  # Default. Change to eu.datadoghq.com, us3.datadoghq.com, us5.datadoghq.com as appropriate for your org
         - DD_APM_ENABLED=true
         - DD_APM_NON_LOCAL_TRAFFIC=true
       volumes:
         - /var/run/docker.sock:/var/run/docker.sock
         - /proc/:/host/proc/:ro
         - /sys/fs/cgroup:/host/sys/fs/cgroup:ro
   ```

3. `notes` 컨테이너에서 `datadog-agent`에 대한 `depends_on` 필드의 주석 처리를 해제합니다.

2. `notes` 서비스 섹션에서 `DD_AGENT_HOST` 환경 변수가 Agent 컨테이너의 호스트 이름으로 설정되어 있는지 확인합니다. `notes` 컨테이너 섹션은 다음과 같습니다.
   ```yaml
   notes:
     container_name: notes
     restart: always
     build:
       context: ../
       dockerfile: notes/dockerfile.notes.maven
     ports:
       - 8080:8080
     labels:
       - com.datadoghq.tags.service="notes"
       - com.datadoghq.tags.env="dev"
       - com.datadoghq.tags.version="0.0.1"
     environment:
       - DD_SERVICE=notes
       - DD_ENV=dev
       - DD_VERSION=0.0.1
       - DD_AGENT_HOST=datadog-agent
     # - CALENDAR_HOST=calendar
     depends_on:
     # - calendar
       - datadog-agent
   ```
   이 튜토리얼의 뒷부분에서 `calendar` 섹션과 변수를 구성합니다.


## 컨테이너를 시작하여 자동 트레이싱 확인 {#launch-the-containers-to-see-automatic-tracing}

이제 SDK가 설치되었으므로 애플리케이션을 다시 시작하고 트레이스 수신을 시작합니다. 다음 명령을 실행합니다.

```
docker-compose -f all-docker-compose.yaml build notes
docker-compose -f all-docker-compose.yaml up notes
```

터미널에서 지속적인 출력을 확인하거나 Datadog에서 [Events Explorer][8]를 열어 Agent 시작 이벤트를 확인하면 Agent가 작동 중인지 알 수 있습니다.

{{< img src="tracing/guide/tutorials/tutorial-python-container-agent-start-event.png" alt="Events Explorer에 표시된 Agent 시작 이벤트" style="width:100%;" >}}

애플리케이션이 실행 중인 상태에서 몇 가지 curl 요청을 보냅니다.

`curl localhost:8080/notes`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

잠시 기다린 후 Datadog의 [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11]로 이동하면 API 호출에 해당하는 트레이스 목록을 볼 수 있습니다.

{{< img src="tracing/guide/tutorials/tutorial-java-container-traces2.png" alt="APM Trace Explorer의 샘플 앱에서 생성된 트레이스" style="width:100%;" >}}

`h2`은 이 튜토리얼을 위한 내장 인메모리 데이터베이스이며, `notes`는 Spring Boot 애플리케이션입니다. 트레이스 목록에는 모든 스팬, 시작 시간, 스팬으로 추적된 리소스 및 소요 시간이 표시됩니다.

몇 분이 지나도 트레이스가 보이지 않으면 Traces Search 필드의 필터를 모두 지우세요(사용하지 않는 `ENV`과 같은 환경 변수로 필터링되는 경우가 있습니다).

### 트레이스 검사 {#examine-a-trace}

Traces 페이지에서 `POST /notes` 트레이스를 클릭하면 각 스팬이 소요된 시간과 스팬이 완료되기 전에 발생한 다른 스팬을 보여주는 플레임 차트를 볼 수 있습니다. 그래프 상단의 막대는 이전 화면에서 선택한 스팬입니다(이 경우 노트 애플리케이션의 초기 진입점).

막대의 너비는 완료까지 걸린 시간을 나타냅니다. 더 낮은 깊이의 막대는 더 높은 깊이의 막대가 지속되는 동안 완료되는 스팬을 나타냅니다.

`POST` 트레이스에 대한 플레임 차트는 다음과 같습니다:

{{< img src="tracing/guide/tutorials/tutorial-java-container-post-flame.png" alt="POST 트레이스에 대한 플레임 차트" style="width:100%;" >}}

`GET /notes` 트레이스는 다음과 같습니다:

{{< img src="tracing/guide/tutorials/tutorial-java-container-get-flame.png" alt="GET 트레이스에 대한 플레임 차트" style="width:100%;" >}}

### 트레이싱 구성 {#tracing-configuration}

Java SDK는 Java의 내장 Agent 및 모니터링 지원을 사용합니다. Dockerfile의 `-javaagent:../dd-java-agent.jar` 플래그는 JVM에 Java SDK 위치를 알려주어 Java Agent로 실행될 수 있도록 합니다. [https://www.baeldung.com/java-instrumentation][7]에서 Java Agent에 대해 자세히 알아보세요.

`dd.trace.sample.rate` 플래그는 이 애플리케이션의 샘플링 속도를 설정합니다. Dockerfile의 ENTRYPOINT 명령은 해당 값을 `1`로 설정하며, 이는 `notes` 서비스에 대한 모든 요청의 100%가 분석 및 표시를 위해 Datadog 백엔드로 전송됨을 의미합니다. 요청량이 적은 테스트 애플리케이션의 경우 이 설정은 괜찮습니다. 매우 많은 양의 데이터가 발생하므로 프로덕션 환경이나 트래픽이 많은 환경에서는 이 작업을 수행하지 마세요. 대신 요청의 일부만 샘플링하세요. 0에서 1 사이의 값을 선택하세요. 예를 들어, `-Ddd.trace.sample.rate=0.1`은 요청의 10%에 대한 트레이스를 Datadog으로 보냅니다. [추적 구성 설정][14] 및 [샘플링 메커니즘][15]에 대해 자세히 알아보세요.

명령의 샘플링 속도 플래그가 `-jar` 플래그 _앞에_ 나타나는지 확인하세요. 이는 애플리케이션이 아니라 Java 가상 머신에 대한 매개변수이기 때문입니다. Java Agent를 애플리케이션에 추가할 때 플래그를 올바른 위치에 지정했는지 확인하세요.

## Java 애플리케이션에 수동 계측 추가 {#add-manual-instrumentation-to-the-java-application}

자동 계측은 편리하지만, 때로는 더 세밀한 스팬이 필요할 수 있습니다. Datadog의 Java DD Trace API를 사용하면 주석이나 코드를 사용하여 코드 내에서 스팬을 지정할 수 있습니다.

다음 단계에서는 코드에 주석을 추가하여 일부 샘플 메서드를 추적하는 방법을 안내합니다.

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

3. 두 개의 공용 프로세스를 수동으로 추적하는 줄의 주석을 해제합니다. 이는 `@Trace` 주석을 사용하여 추적에서 `operationName` 및 `resourceName`와 같은 측면을 지정하는 방법을 보여줍니다.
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
   오류에 태그를 설정하는 줄의 주석도 해제합니다.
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

5. `notes/pom.xml`을 열고 수동 추적을 위한 종속성을 구성하는 줄의 주석을 해제하여 Maven 빌드를 업데이트합니다. `dd-trace-api` 라이브러리는 `@Trace` 주석에 사용되며, `opentracing-util` 및 `opentracing-api`은 수동 스팬 생성에 사용됩니다.

6. 컨테이너를 다시 빌드합니다.

   ```sh
   docker-compose -f all-docker-compose.yaml build notes
   docker-compose -f all-docker-compose.yaml up notes
   ```

7. HTTP 요청, 특히 `GET` 요청을 몇 개 다시 보냅니다.
8. Trace Explorer에서 새로운 `GET` 요청 중 하나를 클릭하고 다음과 같은 플레임 차트를 확인합니다.

   {{< img src="tracing/guide/tutorials/tutorial-java-container-custom-flame.png" alt="사용자 지정 계측이 포함된 GET 트레이스의 플레임 차트" style="width:100%;" >}}

   `getAll` 함수에 사용자 지정 트레이싱이 적용되어 스택 트레이스의 세부 정보 수준이 높아진 점에 유의하세요.

   수동 스팬을 생성한 `privateMethod`은 이제 다른 호출과 별도의 블록으로 표시되며 다른 색상으로 강조 표시됩니다. `@Trace` 주석을 사용한 다른 메서드는 `notes` 애플리케이션의 `GET` 요청과 동일한 서비스 및 색상으로 표시됩니다. 사용자 지정 계측은 강조 및 모니터링이 필요한 코드의 핵심 부분이 있을 때 유용합니다.

자세한 내용은 [사용자 지정 계측][12]을 참조하세요.

## 분산 추적을 확인하기 위한 두 번째 애플리케이션 추가 {#add-a-second-application-to-see-distributed-traces}

단일 애플리케이션을 추적하는 것도 좋은 시작이지만, 추적의 진정한 가치는 요청이 서비스를 통해 어떻게 흐르는지 확인하는 데 있습니다. 이를 _분산 트레이싱_이라고 합니다.

샘플 프로젝트에는 호출될 때마다 임의의 날짜를 반환하는 `calendar`이라는 두 번째 애플리케이션이 포함되어 있습니다. Notes 애플리케이션의 `POST` 엔드포인트에는 `add_date`라는 두 번째 쿼리 매개변수가 있습니다. `y`로 설정되면 Notes는 캘린더 애플리케이션을 호출하여 노트에 추가할 날짜를 가져옵니다.

1. 이전에 notes 앱에서 했던 것처럼 Dockerfile의 시작 명령에 `dd-java-agent`를 추가하여 추적을 위한 캘린더 앱을 구성합니다. `calendar/Dockerfile.calendar.maven`을 열고 `dd-java-agent`이 이미 다운로드되고 있는지 확인합니다.

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. 동일한 `calendar/dockerfile.calendar.maven` 파일 내에서 추적 없이 실행하기 위한 `ENTRYPOINT` 줄을 주석 처리합니다. 그런 다음 `ENTRYPOINT` 줄의 주석 처리를 해제하여 추적 기능을 활성화한 상태로 애플리케이션을 실행합니다.

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/calendar-0.0.1-SNAPSHOT.jar"]
   ```

   <div class="alert alert-warning">다시 말하지만, 플래그, 특히 샘플링 속도는 이 튜토리얼 외부의 환경에는 반드시 적합하지는 않습니다. 실제 환경에서 사용할 항목에 대한 자세한 내용은 <a href="#tracing-configuration">추적 구성</a>을 읽어보세요.</div>

3. `docker/all-docker-compose.yaml`를 열고 `calendar` 서비스의 환경 변수 주석을 해제하여 앱과 Docker에 사용할 Agent 호스트 및 통합 서비스 태그를 설정합니다.

   ```yaml
     calendar:
       container_name: calendar
       restart: always
       build:
         context: ../
         dockerfile: calendar/dockerfile.calendar.maven
       labels:
         - com.datadoghq.tags.service="calendar"
         - com.datadoghq.tags.env="dev"
         - com.datadoghq.tags.version="0.0.1"
       environment:
         - DD_SERVICE=calendar
         - DD_ENV=dev
         - DD_VERSION=0.0.1
         - DD_AGENT_HOST=datadog-agent
      ports:
        - 9090:9090
      depends_on:
        - datadog-agent
   ```

4. `notes` 서비스 섹션에서 `CALENDAR_HOST` 환경 변수와 `depends_on`의 `calendar` 항목의 주석을 해제하여 두 앱 간에 필요한 연결을 설정합니다.

   ```yaml
     notes:
     ...
       environment:
         - DD_SERVICE=notes
         - DD_ENV=dev
         - DD_VERSION=0.0.1
         - DD_AGENT_HOST=datadog-agent
         - CALENDAR_HOST=calendar
       depends_on:
         - calendar
         - datadog-agent
   ```

5. 컨테이너를 다시 시작하여 다중 서비스 애플리케이션을 빌드합니다. 먼저 실행 중인 모든 컨테이너를 중지합니다.
   ```
   docker-compose -f all-docker-compose.yaml down
   ```

   그런 다음 아래 명령을 실행하여 컨테이너를 시작합니다.
   ```
   docker-compose -f all-docker-compose.yaml build
   docker-compose -f all-docker-compose.yaml up
   ```

6. 모든 컨테이너가 실행되면 `add_date` 매개변수를 사용하여 POST 요청을 보냅니다.

`curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'`
: `{"id":1,"description":"hello_again with date 2022-11-06"}`


7. Trace Explorer에서 이 최신 추적을 클릭하여 두 서비스 간의 분산 추적을 확인합니다.

   {{< img src="tracing/guide/tutorials/tutorial-java-container-distributed.png" alt="분산 추적의 플레임 차트" style="width:100%;" >}}

`notes` 애플리케이션에서는 아무것도 변경하지 않았다는 점에 유의하세요. Datadog은 `notes`에서 `calendar`로 HTTP 호출을 수행하는 데 사용되는 `okHttp` 라이브러리와 `notes` 및 `calendar`에서 HTTP 요청을 수신하는 데 사용되는 Jetty 라이브러리를 자동으로 계측합니다. 이를 통해 추적 정보가 한 애플리케이션에서 다른 애플리케이션으로 전달되어 분산 추적이 캡처됩니다.

## 문제 해결 {#troubleshooting}

예상대로 추적이 수신되지 않으면 Java 트레이서에 대한 디버그 모드를 설정하세요. 자세한 내용은 [디버그 모드 활성화][13]를 읽어보세요.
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