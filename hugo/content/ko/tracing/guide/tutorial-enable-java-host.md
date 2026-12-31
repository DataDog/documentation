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
  text: 트레이싱 라이브러리 오픈 소스 코드 저장소
title: 튜토리얼 - Datadog Agent와 동일한 호스트에서 Java 애플리케이션에 대한 트레이싱 활성화
---
## 개요 {#overview}

이 튜토리얼에서는 호스트에 설치된 샘플 Java 애플리케이션에서 트레이싱을 활성화하는 단계를 안내합니다. 이 시나리오에서는 애플리케이션과 동일한 호스트에 Datadog Agent를 설치합니다.

컨테이너 또는 클라우드 인프라의 애플리케이션, 컨테이너 내의 Agent, 다른 언어로 작성된 애플리케이션을 포함한 다른 시나리오는 다른 [트레이싱 활성화 튜토리얼][1]을 참조하세요.

Java에 대한 일반적인 포괄적 트레이싱 설정 문서는 [Tracing Java Applications][2]를 참조하세요.

### 전제 조건 {#prerequisites}

- Datadog 계정 및 [조직 API 키][3]
- Git
- Curl
- sudo 사용 시 루트 액세스 권한이 있는 물리적 또는 가상 Linux 호스트
- 호스트에 Java 11 호환 JDK(JRE만으로는 안 됨) 설치. 이 튜토리얼에서는 동일한 머신에서 빌드하고 배포합니다.

## Agent 설치 {#install-the-agent}

머신에 Datadog Agent를 설치하지 않은 경우, [{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Agent{{< /ui >}}][5]로 이동하여 운영 체제를 선택하세요. 예를 들어 대부분의 Linux 플랫폼에서는 `<YOUR_API_KEY>`를 [Datadog API 키][3]로 바꾸어 다음 스크립트를 실행하면 Agent를 설치할 수 있습니다.

{{< code-block lang="shell" >}}
DD_AGENT_MAJOR_VERSION=7 DD_API_KEY=<YOUR_API_KEY> DD_SITE="datadoghq.com" bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)" 
{{< /code-block >}}

`datadoghq.com` 이외의 Datadog 사이트로 데이터를 보내려면 `DD_SITE` 환경 변수를 [사용자의 Datadog 사이트][6]로 바꾸세요.

[{{< ui >}}Events{{< /ui >}} > {{< ui >}}Explorer{{< /ui >}}][8]로 이동하여 필요하면 `Datadog` 소스 패싯으로 필터링한 뒤, 호스트에 Agent가 설치되었음을 확인하는 이벤트를 찾아 Agent가 실행 중이고 Datadog으로 데이터를 보내는지 확인하세요.

{{< img src="tracing/guide/tutorials/tutorial-python-host-agent-verify.png" alt="Agent가 호스트에 설치되었음을 알리는 Datadog 메시지가 표시된 Event Explorer" style="width:70%;" >}}

<div class="alert alert-info">몇 분이 지나도 Datadog(<strong>Infrastructure > Host map</strong>)에서 호스트가 보이지 않으면, <a href="https://app.datadoghq.com/organization-settings/api-keys"><strong>Organization Settings > API Keys</strong></a>에서 확인할 수 있는 조직의 올바른 API 키를 사용했는지 확인하세요.</div>


## 샘플 Java 애플리케이션 설치 및 실행 {#install-and-run-a-sample-java-application}

다음으로 추적할 샘플 애플리케이션을 설치합니다. 이 튜토리얼의 코드 샘플은 [github.com/DataDog/apm-tutorial-java-host][9]에서 찾을 수 있습니다. 다음 명령어를 실행하여 git 저장소를 복제합니다.

{{< code-block lang="shell" >}}
git clone https://github.com/DataDog/apm-tutorial-java-host.git
{{< /code-block >}}

Maven 또는 Gradle 중 더 편한 도구를 사용하여 샘플 앱을 빌드하세요. `apm-tutorial-java-host` 내의 `notes` 디렉터리로 이동하여 다음 중 하나를 실행합니다.

{{< tabs >}}

{{% tab "Maven" %}}

```sh
./mvnw clean package
```

{{% /tab %}}

{{% tab "Gradle" %}}

```sh
./gradlew clean bootJar
```

이 방식은 Spring Boot Jar 플러그인을 사용하여 Java 애플리케이션을 실행하는 데 필요한 모든 파일이 포함된 단일 Jar 파일을 생성합니다.

{{% /tab %}}

{{< /tabs >}}

다음 명령어를 실행하여 애플리케이션을 시작합니다.

{{< tabs >}}

{{% tab "Maven" %}}

```sh
java -jar target/notes-0.0.1-SNAPSHOT.jar
```

{{% /tab %}}

{{% tab "Gradle" %}}

```sh
java -jar build/libs/notes-0.0.1-SNAPSHOT.jar
```

{{% /tab %}}

{{< /tabs >}}

또는 운영 체제에서 지원하는 경우 `scripts` 디렉터리에 제공된 다음 스크립트를 사용하여 애플리케이션을 빌드하고 실행할 수 있습니다.

{{< tabs >}}

{{% tab "Maven" %}}

```sh
sh ./scripts/mvn_run.sh
```

{{% /tab %}}

{{% tab "Gradle" %}}

```sh
sh ./scripts/gradle_run.sh
```

{{% /tab %}}

{{< /tabs >}}

샘플 `notes_app` 애플리케이션은 인메모리 데이터베이스에 데이터를 저장하는 기본 REST API입니다. 다른 터미널을 열고 `curl`를 사용하여 몇 가지 API 요청을 보냅니다.

`curl localhost:8080/notes`
: 데이터베이스에 아직 아무것도 없으므로 `[]`를 반환합니다.

`curl -X POST 'localhost:8080/notes?desc=hello'`
: 설명 `hello`과 ID 값 `1`인 노트를 추가합니다. `{"id":1,"description":"hello"}`을 반환합니다.

`curl localhost:8080/notes/1`
: `id` 값이 `1`인 노트를 반환합니다.: `{"id":1,"description":"hello"}`

`curl -X POST 'localhost:8080/notes?desc=otherNote'`
: 설명 `otherNote`과 ID 값 `2`인 노트를 추가합니다. `{"id":2,"description":"otherNote"}`을 반환합니다.

`curl localhost:8080/notes`
: 데이터베이스의 내용을 반환합니다. `[{"id":1,"description":"hello"},{"id";2,"description":"otherNote"}]`

더 많은 API 호출을 실행하여 애플리케이션이 작동하는 모습을 확인하세요. 완료되면 Ctrl+C를 입력하여 애플리케이션을 중지하세요.

## Datadog 추적 설치 {#install-datadog-tracing}

다음으로 Java SDK(Java Agent라고도 함)를 다운로드합니다. `apm-tutorial-java-host` 디렉터리에서 다음을 실행합니다:

{{< code-block lang="sh" >}}
curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
{{< /code-block >}}

운영 체제에서 curl을 지원하지 않는 경우 `'https://dtdg.co/latest-java-tracer' `로 직접 이동하여 `dd-java-agent.jar` 파일을 다운로드할 수 있습니다.

## 자동 계측을 사용한 Java 애플리케이션 실행 {#launch-the-java-application-with-automatic-instrumentation}

추적 데이터를 Datadog으로 전송하도록 하는 추가 플래그를 사용하여 샘플 애플리케이션을 다시 시작하면 추적 생성 및 수집이 시작됩니다.

<div class="alert alert-warning">이 샘플 명령의 플래그, 특히 샘플링 비율은 이 튜토리얼 외부 환경에 적합하지 않을 수 있습니다. 실제 환경에서 사용할 설정에 대한 자세한 내용은 <a href="#tracing-configuration">추적 구성</a>을 읽어보세요.</div>


{{< tabs >}}

{{% tab "Maven" %}}

`notes` 디렉터리에서 다음을 실행합니다.

```sh
java -javaagent:../dd-java-agent.jar -Ddd.trace.sample.rate=1 -Ddd.service=notes -Ddd.env=dev -jar -Ddd.version=0.0.1 target/notes-0.0.1-SNAPSHOT.jar
```

또는 제공된 스크립트를 사용합니다.

```sh
sh ./scripts/mvn_instrumented_run.sh
```

{{% /tab %}}

{{% tab "Gradle" %}}

`notes` 디렉터리에서 다음을 실행합니다.

```sh
java -javaagent:../dd-java-agent.jar -Ddd.trace.sample.rate=1 -Ddd.service=notes -Ddd.env=dev -jar -Ddd.version=0.0.1 build/libs/notes-0.0.1-SNAPSHOT.jar
```

또는 제공된 스크립트를 사용합니다.

```sh
sh ./scripts/gradle_instrumented_run.sh
```

{{% /tab %}}

{{< /tabs >}}


`curl`을 사용하여 애플리케이션에 다시 요청을 보냅니다.

`curl localhost:8080/notes`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

잠시 기다린 후 Datadog UI를 확인하세요. [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11]로 이동합니다. Traces 목록에 다음과 같은 내용이 표시됩니다.

{{< img src="tracing/guide/tutorials/tutorial-java-host-traces_cropped.png" alt="Traces 보기에는 호스트에서 들어오는 추적 데이터가 표시됩니다." style="width:100%;" >}}

`h2`은 이 튜토리얼을 위한 내장 인메모리 데이터베이스이며, `notes`은 Spring Boot 애플리케이션입니다. 추적 목록에는 모든 스팬, 시작 시간, 스팬으로 추적된 리소스, 소요 시간이 표시됩니다.

추적이 보이지 않으면 Traces Search 필드에서 필터를 지우세요(사용하지 않는 `ENV`와 같은 환경 변수로 필터링되는 경우가 있습니다).

### 추적 살펴보기 {#examine-a-trace}

Traces 페이지에서 `POST /notes` 추적을 클릭하면 각 스팬이 지속된 시간과 해당 스팬이 완료되기 전에 발생한 다른 스팬을 보여주는 플레임 차트가 표시됩니다. 그래프 상단의 막대는 이전 화면에서 선택한 스팬입니다(이 경우 메모 애플리케이션으로의 초기 진입점).

막대의 너비는 완료까지 걸린 시간을 나타냅니다. 더 낮은 깊이의 막대는 더 높은 깊이의 막대가 지속되는 동안 완료되는 스팬을 나타냅니다.

`POST` 추적에 대한 플레임 차트는 다음과 같습니다.

{{< img src="tracing/guide/tutorials/tutorial-java-host-post-flame.png" alt="POST 추적에 대한 플레임 차트입니다." style="width:100%;" >}}

`GET /notes` 추적은 다음과 같습니다.

{{< img src="tracing/guide/tutorials/tutorial-java-host-get-flame.png" alt="GET 추적에 대한 플레임 차트입니다." style="width:100%;" >}}


### 추적 구성 {#tracing-configuration}

Java SDK는 Java에 내장된 Agent 및 모니터링 지원 기능을 사용합니다. `-javaagent:../dd-java-agent.jar` 플래그는 Java SDK가 Java Agent로 실행될 수 있도록 JVM에 Java SDK의 위치를 알려줍니다. Java Agent에 대한 자세한 내용은 [https://www.baeldung.com/java-instrumentation][7]에서 확인하세요.

Java Agent를 활성화하는 `javaagent` 플래그 외에도, 시작 명령은 Datadog 내에서 애플리케이션을 고유하게 식별하기 위한 세 가지 [Unified Service Tagging][10] 설정을 지정합니다. 모든 모니터링 대상 애플리케이션에 대해 항상 `env`, `service` 및 `version` 태그를 지정합니다.

마지막으로, `dd.trace.sample.rate` 플래그는 이 애플리케이션의 샘플링 비율을 설정합니다. 위의 시작 명령은 해당 값을 `1`로 설정하며, 이는 `notes` 서비스에 대한 모든 요청의 100%가 분석 및 표시를 위해 Datadog 백엔드로 전송됨을 의미합니다. 요청량이 적은 테스트 애플리케이션의 경우 이는 괜찮습니다. 데이터 양이 매우 많아지므로 프로덕션 환경이나 트래픽이 많은 환경에서는 이 작업을 수행하지 마세요. 대신 요청의 일부만 샘플링하세요. 0에서 1 사이의 값을 선택합니다. 예를 들어, `-Ddd.trace.sample.rate=0.1`은 요청의 10%에 대한 추적을 Datadog으로 보냅니다. [추적 구성 설정][14] 및 [샘플링 메커니즘][15]에 대해 자세히 알아보세요.

명령의 플래그가 `-jar` 플래그 _앞에_ 나타나는 것을 확인하세요. 이는 애플리케이션이 아니라 Java 가상 머신의 매개변수이기 때문입니다. Java Agent를 애플리케이션에 추가할 때 올바른 위치에 플래그를 지정했는지 확인하세요.


## Java 애플리케이션에 수동 계측 추가 {#add-manual-instrumentation-to-the-java-application}

자동 계측은 편리하지만, 때로는 더 세밀한 스팬이 필요할 수 있습니다. Datadog의 Java DD Trace API를 사용하면 애너테이션이나 코드를 사용하여 코드 내에서 스팬을 지정할 수 있습니다.

다음 단계에서는 샘플 메서드를 추적하기 위해 코드에 애너테이션을 추가하는 방법을 안내합니다.

1. `/notes/src/main/java/com/datadog/example/notes/NotesHelper.java`를 엽니다. 이 예제에는 코드에서 사용자 지정 추적을 설정하는 다양한 방법을 보여주는 주석 처리된 코드가 이미 포함되어 있습니다.

2. 수동 추적을 지원하기 위해 라이브러리를 가져오는 줄의 주석을 해제합니다.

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

3. 두 개의 공용 프로세스를 수동으로 추적하는 줄의 주석을 해제합니다. 이 코드들은 `@Trace` 애너테이션을 사용하여 추적 내의 `operationName` 및 `resourceName`와 같은 측면을 지정하는 방법을 보여줍니다.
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

5. 빌드 스크립트 구성을 업데이트하고 애플리케이션을 빌드합니다.
{{< tabs >}}
{{% tab "Maven" %}}
   1. `notes/pom.xml` 파일을 열고 수동 추적을 위한 종속성을 구성하는 줄의 주석을 해제합니다. `dd-trace-api` 라이브러리는 `@Trace` 애너테이션에 사용되며, `opentracing-util` 및 `opentracing-api` 라이브러리는 수동 스팬 생성에 사용됩니다.
   1. 다음을 실행합니다.
      ```sh
      ./mvnw clean package

      java -javaagent:../dd-java-agent.jar -Ddd.trace.sample.rate=1 -Ddd.service=notes -Ddd.env=dev -jar -Ddd.version=0.0.1 target/notes-0.0.1-SNAPSHOT.jar
      ```
      Or use the script:
      ```sh
      sh ./scripts/mvn_instrumented_run.sh
      ```
{{% /tab %}}
{{% tab "Gradle" %}}
  1. `notes/build.gradle` 파일을 열고 수동 추적을 위한 종속성을 구성하는 줄의 주석을 해제합니다. `dd-trace-api` 라이브러리는 `@Trace` 애너테이션에 사용되며, `opentracing-util` 및 `opentracing-api` 라이브러리는 수동 스팬 생성에 사용됩니다.
  1. 다음을 실행합니다.
      ```sh
      ./gradlew clean bootJar

      java -javaagent:../dd-java-agent.jar -Ddd.trace.sample.rate=1 -Ddd.service=notes -Ddd.env=dev -jar -Ddd.version=0.0.1 build/libs/notes-0.0.1-SNAPSHOT.jar
      ```
      Or use the script:
      ```sh
      sh ./scripts/gradle_instrumented_run.sh
      ```
{{% /tab %}}
{{< /tabs >}}

6. 일부 HTTP 요청, 특히 일부 `GET` 요청을 다시 보냅니다.
7. Trace Explorer에서 새로운 `GET` 요청 중 하나를 클릭하고 다음과 같은 플레임 차트를 확인합니다.

   {{< img src="tracing/guide/tutorials/tutorial-java-host-custom-flame.png" alt="사용자 지정 계측이 포함된 GET 추적의 플레임 차트" style="width:100%;" >}}

   `getAll` 함수에 사용자 지정 추적이 적용되어 스택 트레이스가 더 자세해진 점에 유의하세요.

   수동 스팬을 생성한 대상인 `privateMethod` 항목은 이제 다른 호출과 별도의 블록으로 표시되며 다른 색상으로 강조 표시됩니다. `@Trace` 애너테이션을 사용한 다른 메서드는 `notes` 애플리케이션의 `GET` 요청과 동일한 서비스에 동일한 색상으로 표시됩니다. 사용자 지정 계측은 강조 표시하고 모니터링해야 하는 코드의 핵심 부분이 있을 때 유용합니다.

자세한 내용은 [Custom Instrumentation][12] 문서를 참조하세요.

## 두 번째 애플리케이션 추가 및 분산 추적 확인 {#add-a-second-application-to-see-distributed-traces}

단일 애플리케이션을 추적하는 것은 훌륭한 시작이지만, 추적의 진정한 가치는 요청이 서비스 간에 어떻게 흐르는지 확인하는 데 있습니다. 이를 _분산 추적_이라고 합니다.

샘플 프로젝트에는 호출될 때마다 임의의 날짜를 반환하는 `calendar`라는 두 번째 애플리케이션이 포함되어 있습니다. Notes 애플리케이션의 `POST` 엔드포인트에는 이름이 `add_date`인 두 번째 쿼리 매개변수가 있습니다. 이 매개변수의 값이 `y`로 설정되면 Notes는 캘린더 애플리케이션을 호출하여 노트에 추가할 날짜를 가져옵니다.

1. 샘플 저장소의 `/calendar` 디렉터리로 이동하여 캘린더 앱을 빌드하고 실행합니다.
{{< tabs >}}

{{% tab "Maven" %}}

실행:

```sh
./mvnw clean package

java -javaagent:../dd-java-agent.jar -Ddd.trace.sample.rate=1 -Ddd.service=calendar -Ddd.env=dev -jar -Ddd.version=0.0.1 target/calendar-0.0.1-SNAPSHOT.jar
```

또는 다음 스크립트를 사용합니다.

```sh
sh ./scripts/mvn_instrumented_run.sh
```

{{% /tab %}}

{{% tab "Gradle" %}}

실행:

```sh
./gradlew bootJar

java -javaagent:../dd-java-agent.jar -Ddd.trace.sample.rate=1 -Ddd.service=calendar -Ddd.env=dev -jar -Ddd.version=0.0.1 build/libs/calendar-0.0.1-SNAPSHOT.jar
```

또는 다음 스크립트를 사용합니다.

```sh
sh ./scripts/gradle_instrumented_run.sh
```

{{% /tab %}}

{{< /tabs >}}


2. `add_date` 매개변수를 사용하여 POST 요청을 보냅니다.

`curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'`
: `{"id":1,"description":"hello_again with date 2022-11-06"}`


3. Trace Explorer에서 이 최신 `notes` 추적을 클릭하여 두 서비스 간의 분산 추적을 확인합니다.

   {{< img src="tracing/guide/tutorials/tutorial-java-host-distributed.png" alt="분산 추적의 플레임 차트" style="width:100%;" >}}

`notes` 애플리케이션에서 아무것도 변경하지 않았다는 점에 유의하세요. Datadog은 `notes`에서 `calendar`로 HTTP 호출을 수행하는 데 사용되는 `okHttp` 라이브러리와 `notes` 및 `calendar`에서 HTTP 요청을 수신하는 데 사용되는 Jetty 라이브러리를 자동으로 계측합니다. 이를 통해 추적 정보가 한 애플리케이션에서 다른 애플리케이션으로 전달되어 분산 추적을 캡처할 수 있습니다.


## 문제 해결 {#troubleshooting}

추적이 예상대로 수신되지 않으면 Java 트레이서에 대한 디버그 모드를 설정하세요. 자세한 내용은 [Enable debug mode][13]를 읽어보세요.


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
[10]: /ko/getting_started/tagging/unified_service_tagging/#non-containerized-environment
[11]: https://app.datadoghq.com/apm/traces
[12]: /ko/tracing/trace_collection/custom_instrumentation/java/
[13]: /ko/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode
[14]: /ko/tracing/trace_collection/library_config/java/
[15]: /ko/tracing/trace_pipeline/ingestion_mechanisms/?tab=java