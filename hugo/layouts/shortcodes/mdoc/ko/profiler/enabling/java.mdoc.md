<!--
Java profiler setup — self-contained.
Runtime filter (jvm | graalvm_native_image) is declared by the parent page.
-->

프로파일러는 Datadog SDK와 함께 제공됩니다. 이미 [APM을 사용하여 애플리케이션의 트레이스를 수집][1]하고 있다면 라이브러리 설치를 건너뛰고 바로 프로파일러를 활성화할 수 있습니다.

## 요구 사항 {% #requirements %}

모든 언어의 최소 및 권장 런타임과 트레이서 버전 요약은 [지원되는 언어 및 트레이서 버전][2]을 참조하세요.

<!-- JVM -->
{% if equals($runtime, "jvm") %}

{% tabs %}

{% tab label="Linux" %}

**사용 가능한 프로파일 유형**:
- CPU
- 경과 시간(지연 시간)
- 할당
- 라이브 힙(메모리 누수 감지)
- 예외 프로파일링
- I/O 프로파일링

| JDK 배포판 | 최소 버전 | 참고 사항 |
|------------------|-----------------|-------|
| OpenJDK | 8u352 이상, 11.0.17 이상, 17.0.5 이상, 21 이상 | Amazon Corretto, Azul Zulu, Eclipse Temurin, BellSoft Liberica 및 기타 OpenJDK 기반 배포판의 빌드를 포함합니다. |
| Oracle JDK | 8u351 이상, 11.0.17 이상, 17.0.5 이상, 21 이상 | |
| OpenJ9 JDK | 8u372 이상, 11.0.18 이상, 17.0.6 이상 | Eclipse OpenJ9, IBM JDK 및 IBM Semeru Runtime을 포함합니다. |
| Azul Platform Prime | 23.05.0.0 이상 | |

{% /tab %}

{% tab label="Windows" %}

**사용 가능한 프로파일 유형**:
- CPU
- 할당
- I/O 프로파일링
- 예외

| JDK 배포판 | 최소 버전 | 참고 사항 |
|------------------|-----------------|-------|
| OpenJDK | 8u282 이상, 11.0.17 이상, 17.0.5 이상, 21.0.3 이상 | Amazon Corretto, Azul Zulu, Eclipse Temurin, BellSoft Liberica 및 기타 OpenJDK 기반 배포판의 빌드를 포함합니다. |
| Oracle JDK | 11.0.17 이상, 17.0.5 이상, 21.0.3 이상 | JFR은 상용 라이선스가 필요할 수 있습니다. Oracle JDK 8u40 이상은 제한된 기능(CPU 프로파일링만)으로 지원됩니다. |
| Azul Zulu | 8u212 이상, 11.0.17 이상, 17.0.5 이상, 21.0.3 이상 | |
| GraalVM | 17.0.11 이상, 21.0.3 이상 | JIT 모드 및 native-image(AOT) |

{% /tab %}

{% /tabs %}

- Java, Scala, Groovy, Kotlin, Clojure와 같은 모든 JVM 기반 언어가 지원됩니다.
- 프로파일러는 활발하게 유지 관리되는 LTS JDK 버전과 가장 최근의 최신 정식 출시(GA) JDK 릴리스만 지원합니다.
- Continuous Profiler는 서버리스 플랫폼에서 지원되지 않습니다.

{% /if %}
<!-- end JVM -->

<!-- GraalVM Native Image -->
{% if equals($runtime, "graalvm_native_image") %}

{% alert level="warning" %}
GraalVM native-image에 대한 Datadog Profiler 지원은 미리 보기로 제공되고 있습니다. Datadog은 프로덕션 환경에 배포하기 전에 민감한 정보를 다루지 않는 환경에서 프로파일러를 평가할 것을 권장합니다.
{% /alert %}

최소 버전
: GraalVM 17 이상

지원되는 플랫폼
: Linux, Windows, macOS

사용 가능한 프로파일 유형
: CPU, 할당

{% /if %}
<!-- end GraalVM Native Image -->

## 설치 {% #installation %}

애플리케이션 프로파일링을 시작하려면 다음 단계를 따르세요.

1. Datadog Agent v6 이상을 설치하고 실행합니다. Datadog은 [Datadog Agent v7 이상][3] 사용을 권장합니다. 애플리케이션이 Datadog으로 데이터를 전송하도록 설정하기 위해 APM을 활성화하지 않은 경우, Agent에서 `DD_APM_ENABLED` 환경 변수의 값을 `true`로, 포트 번호를 `8126/TCP`로 설정합니다.

<!-- JVM -->
{% if equals($runtime, "jvm") %}

2. Java Agent 클래스 파일이 포함된 `dd-java-agent.jar` 파일을 다운로드합니다.

   {% tabs %}

   {% tab label="Wget" %}
   ```shell
   wget -O dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```
   {% /tab %}

   {% tab label="cURL" %}
   ```shell
   curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```
   {% /tab %}

   {% tab label="Dockerfile" %}
   ```dockerfile
   ADD 'https://dtdg.co/latest-java-tracer' dd-java-agent.jar
   ```
   {% /tab %}

   {% /tabs %}

3. 프로파일러를 활성화하고 서비스, 환경 및 버전을 지정합니다.

   {% tabs %}

   {% tab label="명령 인수" %}
   ```shell
   java \
       -javaagent:dd-java-agent.jar \
       -Ddd.service=<YOUR_SERVICE> \
       -Ddd.env=<YOUR_ENVIRONMENT> \
       -Ddd.version=<YOUR_VERSION> \
       -Ddd.profiling.enabled=true \
       -jar <YOUR_SERVICE>.jar <YOUR_SERVICE_FLAGS>
   ```
   {% /tab %}

   {% tab label="환경 변수" %}
   ```shell
   export DD_SERVICE=<YOUR_SERVICE>
   export DD_ENV=<YOUR_ENV>
   export DD_VERSION=<YOUR_VERSION>
   export DD_PROFILING_ENABLED=true
   java \
       -javaagent:dd-java-agent.jar \
       -jar <YOUR_SERVICE>.jar <YOUR_SERVICE_FLAGS>
   ```
   {% /tab %}

   {% /tabs %}

   {% alert %}
   `-javaagent` 인수는 `-jar` 앞에 있어야 합니다. 이렇게 하면 해당 인수가 애플리케이션 인수가 아닌 JVM 옵션으로 추가됩니다. 자세한 내용은 [Oracle 설명서][4]를 참조하세요.
   {% /alert %}

4. 선택 사항: [Source Code Integration][5]을 설정하여 프로파일링 데이터를 Git 리포지토리와 연결합니다.

5. 몇 분 후, [Datadog APM > Profiler 페이지][6]에 프로파일이 표시됩니다. 표시되지 않으면 [문제 해결][10] 가이드를 참조하세요.

사용 가능한 프로파일 유형에 대한 자세한 내용은 [프로파일 유형][7]을 참조하세요.

{% alert %}
GraalVM native-image 애플리케이션의 경우, 위의 **Runtime** 필터에서 **GraalVM Native Image**를 선택하세요.
{% /alert %}

{% /if %}
<!-- end JVM -->

<!-- GraalVM Native Image -->
{% if equals($runtime, "graalvm_native_image") %}

2. [추적기 설정 지침][8]에 따라 Datadog Java 프로파일러 계측을 사용하여 GraalVM native-image를 빌드하세요.

3. 프로파일링을 활성화하여 실행합니다.

   ```shell
   export DD_SERVICE=<YOUR_SERVICE>
   export DD_ENV=<YOUR_ENV>
   export DD_VERSION=<YOUR_VERSION>
   export DD_PROFILING_ENABLED=true
   export DD_PROFILING_DIRECTALLOCATION_ENABLED=true
   ./my_service
   ```

4. 몇 분 후, [Datadog APM > Profiler 페이지][6]에 프로파일이 표시됩니다.

### 제한 사항 {% #limitations %}

- GraalVM native-image 애플리케이션의 경우 JFR 기반 프로파일링만 지원됩니다.
- 실제 경과 시간 및 라이브 힙 프로파일링은 사용할 수 없습니다.

{% /if %}
<!-- end GraalVM Native Image -->

## 구성 {% #configuration %}

설치 단계에 표시된 환경, 서비스 및 버전 변수 외에도 `DD_TAGS`(`layer:api, team:intake`와 같은 `<key>:<value>` 쌍의 쉼표로 구분된 목록)을 사용하여 업로드된 프로파일에 사용자 지정 태그를 적용할 수 있습니다.

<!-- JVM -->
{% if equals($runtime, "jvm") %}
추가 구성 옵션은 문제 해결 가이드의 [구성 참조][9]를 참조하세요.
{% /if %}
<!-- end JVM -->

<!-- GraalVM Native Image -->
{% if equals($runtime, "graalvm_native_image") %}
프로파일 유형 구성 옵션은 Java 프로파일러 문제 해결 가이드의 [구성 참조][9]를 참조하세요.
{% /if %}
<!-- end GraalVM Native Image -->



[1]: /ko/tracing/trace_collection/
[2]: /ko/profiler/enabling/supported_versions/
[3]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[4]: https://docs.oracle.com/javase/7/docs/technotes/tools/solaris/java.html
[5]: /ko/integrations/guide/source-code-integration/?tab=java
[6]: https://app.datadoghq.com/profiling
[7]: /ko/profiler/profile_types/?tab=java
[8]: /ko/tracing/trace_collection/compatibility/java/?tab=graalvm#setup
[9]: /ko/profiler/profiler_troubleshooting/java/#configuration-reference
[10]: /ko/profiler/profiler_troubleshooting/java/
