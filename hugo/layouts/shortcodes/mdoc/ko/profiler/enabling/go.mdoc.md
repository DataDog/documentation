<!--
Go profiler setup — self-contained.
-->

프로파일러는 Datadog SDK와 함께 제공됩니다. 이미 [APM을 사용하여 애플리케이션의 트레이스를 수집][1]하고 있다면 라이브러리 설치를 건너뛰고 바로 프로파일러를 활성화할 수 있습니다.

## 요구 사항 {% #requirements %}

모든 언어의 최소 및 권장 런타임과 트레이서 버전 요약은 [지원되는 언어 및 트레이서 버전][2]을 참조하세요.

Datadog Profiler를 사용하려면 최신 Go 주요 릴리스 2개 중 하나가 필요합니다. 이는 [Go 프로젝트에서 지원하는][4] 주요 Go 릴리스입니다.

[트레이스와 프로파일링 통합][5] 및 [엔드포인트 프로파일링][6]에는 `dd-trace-go` 버전 1.51.0 이상을 사용하세요.

Continuous Profiler는 AWS Lambda와 같은 서버리스 플랫폼에서 지원되지 않습니다.

## 설치 {% #installation %}

애플리케이션 프로파일링을 시작하려면 다음 단계를 따르세요.

1. Datadog Agent v6 이상이 설치되어 실행 중인지 확인하세요. Datadog은 [Datadog Agent v7 이상][3] 사용을 권장합니다.

2. 설치 `dd-trace-go`:

    ```shell
    go get github.com/DataDog/dd-trace-go/v2/profiler
    ```

    {% alert %}
    If you are using v1 of the Go tracer,
    see the [migration guide][7]
    to upgrade to v2 and for all future updates and features.
    {% /alert %}

3. [프로파일러][8]를 가져와 애플리케이션에서 시작합니다.

    ```go
    import "github.com/DataDog/dd-trace-go/v2/profiler"
    ```

    ```go
    err := profiler.Start(
        profiler.WithService("<SERVICE_NAME>"),
        profiler.WithEnv("<ENVIRONMENT>"),
        profiler.WithVersion("<APPLICATION_VERSION>"),
        profiler.WithTags("<KEY1>:<VALUE1>", "<KEY2>:<VALUE2>"),
        profiler.WithProfileTypes(
          profiler.CPUProfile,
          profiler.HeapProfile,
          // The profiles below are disabled by default to keep overhead
          // low, but can be enabled as needed.

          // profiler.BlockProfile,
          // profiler.MutexProfile,
          // profiler.GoroutineProfile,
        ),
    )
    if err != nil {
        log.Fatal(err)
    }
    defer profiler.Stop()
    ```

    Optional: Enable the [timeline feature][9], see [prerequisites][10].

4. 선택 사항: [Source Code Integration][11]을 설정하여 프로파일링 데이터를 Git 리포지토리와 연결합니다.

5. 몇 분 후 [Datadog APM > Profiler 페이지][12]에 프로필이 표시됩니다. 표시되지 않으면 [문제 해결][13] 가이드를 참조하세요.

{% alert %}
기본적으로 CPU 및 힙 프로필만 활성화됩니다. [profiler.WithProfileTypes][14] 및 [프로필 유형][15]을 사용하세요. 레거시 v1 문서의 경우, [profiler.WithProfileTypes][16]를 확인하여 추가 [프로필 유형][17]을 활성화하세요.
{% /alert %}

[Orchestrion][18]을 사용하여 Go 애플리케이션을 자동으로 계측하면 애플리케이션에 Continuous Profiler 코드가 추가됩니다. 런타임에 프로파일러를 활성화하려면 `DD_PROFILING_ENABLED=true` 환경 변수를 설정하세요.

## PGO를 통한 프로덕션 환경의 CPU 사용량 최대 14% 절감 {% #save-up-to-14-cpu-in-production-with-pgo %}

[Go 1.21][19]부터 Go 컴파일러는 프로파일 기반 최적화(PGO)를 지원합니다. PGO를 사용하면 프로덕션 워크로드의 CPU 프로필에서 실행 빈도가 높은 것으로 식별된 코드를 추가로 최적화할 수 있습니다. 이는 Datadog Go Continuous Profiler와 호환되며 프로덕션 빌드에 사용할 수 있습니다.

[PGO 설정 가이드][20]를 따라 설정하세요.

## 구성 {% #configuration %}

다음 함수를 사용하여 코드에서 프로파일러 매개변수를 설정할 수 있습니다.

| 함수 | 유형          | 설명                                                                                                  |
| ---------------- | ------------- | ------------------------------------------------------------------------------------------------------------ |
|  WithService     | 문자열        | Datadog [서비스][21] 이름(예: `my-web-app`).             |
|  WithEnv         | 문자열        | Datadog [환경][21] 이름(예: `production`).         |
|  WithVersion     | 문자열        | 애플리케이션 버전입니다.                                                                             |
|  WithTags        | 문자열 목록        | 업로드된 프로필에 적용할 태그 목록입니다. 태그는 `<KEY>:<VALUE>` 형식이어야 합니다. |

또는 환경 변수를 사용하여 프로파일러 구성을 설정할 수 있습니다.

| 환경 변수                             | 유형          | 설명                                                                                      |
| ------------------------------------------------ | ------------- | ------------------------------------------------------------------------------------------------ |
| `DD_ENV`                                         | 문자열        | [환경][21] 이름(예: `production`). |
| `DD_SERVICE`                                     | 문자열        | [서비스][21] 이름(예: `web-backend`). |
| `DD_VERSION`                                     | 문자열        | 서비스의 [버전][21]입니다. |
| `DD_TAGS`                                        | 문자열        | 업로드된 프로필에 적용할 태그입니다. 쉼표로 구분된 `<key>:<value>` 목록이어야 합니다(예: `layer:api,team:intake`).   |

### CPU 프로필에 C 함수 호출 표시 {% #showing-c-function-calls-in-cpu-profiles %}

기본적으로 Go의 CPU 프로파일러는 Go 코드에 대한 자세한 정보만 표시합니다. 프로그램이 C 코드를 호출하는 경우, C 코드를 실행하는 데 소요된 시간은 프로필에 반영되지만 호출 스택에는 Go 함수 호출만 표시됩니다.

CPU 프로필에 자세한 C 함수 호출 정보를 추가하려면 [ianlancetaylor/cgosymbolizer][22]와 같은 라이브러리를 사용하도록 선택할 수 있습니다. 이 라이브러리 사용 방법은 다음과 같습니다.

1. 다음 패키지를 다운로드합니다.

    ```shell
    go get github.com/ianlancetaylor/cgosymbolizer@latest
    ```

2. 프로그램의 아무 위치에나 다음 import 문을 추가합니다.

    ```go
    import _ "github.com/ianlancetaylor/cgosymbolizer"
    ```

{% alert level="warning" %}
이 라이브러리는 실험 단계로 간주됩니다. C++ 예외를 사용하거나, 마찬가지로 호출 스택을 수집하는 `tcmalloc` 같은 라이브러리를 사용하는 프로그램에서는 드물게 교착 상태가 발생할 수 있습니다.
{% /alert %}

[1]: /ko/tracing/trace_collection/
[2]: /ko/profiler/enabling/supported_versions/
[3]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[4]: https://go.dev/doc/devel/release
[5]: /ko/profiler/connect_traces_and_profiles/#identify-code-hotspots-in-slow-traces
[6]: /ko/profiler/connect_traces_and_profiles/#break-down-code-performance-by-api-endpoints
[7]: /ko/tracing/trace_collection/custom_instrumentation/go/migration
[8]: https://pkg.go.dev/github.com/DataDog/dd-trace-go/v2/profiler#pkg-constants
[9]: /ko/profiler/connect_traces_and_profiles/#span-execution-timeline-view
[10]: /ko/profiler/connect_traces_and_profiles/#prerequisites
[11]: /ko/integrations/guide/source-code-integration/?tab=go
[12]: https://app.datadoghq.com/profiling
[13]: /ko/profiler/profiler_troubleshooting/go/
[14]: https://pkg.go.dev/github.com/DataDog/dd-trace-go/v2/profiler#WithProfileTypes
[15]: https://pkg.go.dev/github.com/DataDog/dd-trace-go/v2/profiler#ProfileType
[16]: https://pkg.go.dev/gopkg.in/DataDog/dd-trace-go.v1/profiler#WithProfileTypes
[17]: https://pkg.go.dev/gopkg.in/DataDog/dd-trace-go.v1/profiler#ProfileType
[18]: /ko/tracing/trace_collection/automatic_instrumentation/dd_libraries/go
[19]: https://tip.golang.org/doc/go1.21
[20]: /ko/profiler/guide/save-cpu-in-production-with-go-pgo
[21]: /ko/getting_started/tagging/unified_service_tagging
[22]: https://pkg.go.dev/github.com/ianlancetaylor/cgosymbolizer#pkg-overview
