<!--
Ruby profiler setup — self-contained.
-->

프로파일러는 Datadog SDK와 함께 제공됩니다. 이미 [APM을 사용하여 애플리케이션의 트레이스를 수집][1]하고 있다면 라이브러리 설치를 건너뛰고 바로 프로파일러를 활성화할 수 있습니다.

## 요구 사항 {% #requirements %}

모든 언어의 최소 및 권장 런타임과 트레이서 버전 요약은 [지원되는 언어 및 트레이서 버전][2]을 참조하세요.

Datadog Profiler에는 Ruby 2.5 이상이 필요합니다(Ruby 3.2.3 이상 권장). JRuby 및 TruffleRuby는 지원되지 않습니다.

다음 운영 체제 및 아키텍처가 지원됩니다.
- Linux (GNU libc) x86-64, aarch64
- Alpine Linux (musl libc) x86-64, aarch64

`datadog` gem에는 gem을 설치할 때 컴파일되는 네이티브 확장이 포함되어 있습니다. `bundle install` 실행 시스템에 C 컴파일러(예: `gcc`)와 `make`를 설치하세요.

2.30보다 이전 버전의 `datadog` gem에는 [`pkg-config`][4] 또는 [`pkgconf`][5] 시스템 유틸리티 중 하나가 설치되어 있어야 합니다.
최신 버전에서는 더 이상 필요하지 않습니다.

Continuous Profiler는 AWS Lambda와 같은 서버리스 플랫폼에서 지원되지 않습니다. 또한, [Single Step APM Instrumentation][6]을 사용하여 Ruby Profiler를 설정할 수 없습니다.

## 설치 {% #installation %}

애플리케이션 프로파일링을 시작하려면 다음 단계를 따르세요.

1. Datadog Agent v6 이상이 설치되어 실행 중인지 확인하세요. Datadog은 [Datadog Agent v7 이상][3] 사용을 권장합니다.

2. `datadog` gem을 `Gemfile` 또는 `gems.rb` 파일에 추가하고 `bundle install`로 설치하세요.

    ```ruby
    gem 'datadog', '~> 2.30'
    ```

3. 프로파일러 활성화:

   {% tabs %}

   {% tab label="환경 변수" %}
   ```shell
   export DD_PROFILING_ENABLED=true
   export DD_ENV=prod
   export DD_SERVICE=my-web-app
   export DD_VERSION=1.0.3
   ```
   {% /tab %}

   {% tab label="코드 내" %}
   ```ruby
   Datadog.configure do |c|
     c.profiling.enabled = true
     c.env = 'prod'
     c.service = 'my-web-app'
     c.version = '1.0.3'
   end
   ```

   {% alert %}
   Rails 애플리케이션의 경우, 위의 코드 구성으로 `config/initializers/datadog.rb` 파일을 만드세요.
   {% /alert %}
   {% /tab %}

   {% /tabs %}

4. Ruby 애플리케이션 시작 명령에 `ddprofrb exec` 명령을 추가하세요.

    ```shell
    bundle exec ddprofrb exec ruby myapp.rb
    ```

    Rails example:

    ```shell
    bundle exec ddprofrb exec bin/rails s
    ```

    {% alert %}
    ddprofrb exec으로 애플리케이션을 시작할 수 없는 경우(예: Phusion Passenger 웹 서버를 사용하는 경우), 애플리케이션의 진입점(웹 애플리케이션의 경우 config.ru 등)에 다음 내용을 추가하여 프로파일러를 시작할 수도 있습니다.

    ```ruby
    require 'datadog/profiling/preload'
    ```
    {% /alert %}

5. 선택 사항: [Source Code Integration][7]을 설정하여 프로파일링 데이터를 Git 리포지토리와 연결합니다.

6. 몇 분 후, [Datadog APM > Profiler 페이지][8]에 프로필이 표시됩니다. 표시되지 않으면 [문제 해결][9] 가이드를 참조하세요.

## 구성 {% #configuration %}

이 설정은 최신 프로파일러 릴리스에 적용됩니다.

다음 환경 변수를 사용하여 프로파일러를 구성할 수 있습니다.

| 환경 변수                          | 유형    | 설명                                                                                                                             |
| --------------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `DD_PROFILING_ENABLED`                        | 불리언 | 값을 `true`로 설정하면 프로파일러가 활성화됩니다. 기본값은 `false`입니다.                                                                            |
| `DD_PROFILING_ALLOCATION_ENABLED`             | 불리언 | 할당 프로파일링을 활성화하려면 값을 `true`로 설정하세요. 프로파일러가 이미 활성화되어 있어야 합니다. 기본값은 `false`입니다.                      |
| `DD_PROFILING_MAX_FRAMES`                     | 정수 | 프로파일러가 수집하는 최대 백트레이스(스택) 깊이입니다. 이 값보다 깊은 스택은 잘립니다. 기본값은 `400`입니다.               |
| `DD_PROFILING_EXPERIMENTAL_HEAP_ENABLED`      | 불리언 | 힙 라이브 객체 프로파일링을 활성화하려면 값을 `true`로 설정하세요. 할당 프로파일링도 활성화되어 있어야 합니다. 기본값은 `false`입니다.     |
| `DD_PROFILING_EXPERIMENTAL_HEAP_SIZE_ENABLED` | 불리언 | 값을 `true`로 설정하면 힙 라이브 크기 프로파일링이 활성화됩니다. 힙 라이브 객체 프로파일링도 활성화되어 있어야 합니다. 기본값은 `DD_PROFILING_EXPERIMENTAL_HEAP_ENABLED`와 동일합니다. |
| `DD_PROFILING_NO_SIGNALS_WORKAROUND_ENABLED`  | 불리언 | 필요할 때 자동으로 활성화되며, 이 기능을 강제로 활성화하거나 비활성화하는 데 사용할 수 있습니다. 자세한 내용은 [프로파일러 문제 해결][10]을 참조하세요. |
| `DD_PROFILING_PREVIEW_OTEL_CONTEXT_ENABLED`   | 문자열  | `opentelemetry-sdk` 기반으로 직접 프로파일링할 때는 값을 `only`로 설정하고, 읽을 올바른 컨텍스트를 자동 감지하려면 `true`로 설정하세요. 기본값은 `false`입니다. |
| `DD_ENV`                                      | 문자열  | [환경][11] 이름입니다(예: `production`).                                                                                  |
| `DD_SERVICE`                                  | 문자열  | [서비스][11] 이름입니다(예: `web-backend`).                                                                                     |
| `DD_VERSION`                                  | 문자열  | 서비스의 [버전][11]입니다.                                                                                                      |
| `DD_TAGS`                                     | 문자열  | 업로드된 프로파일에 적용할 태그입니다. 쉼표로 구분된 `<key>:<value>` 목록이어야 합니다(예: `layer:api, team:intake`).          |

또는 `Datadog.configure` 블록 내에서 이러한 함수를 사용해 코드에서 프로파일러 매개변수를 설정할 수 있습니다. 코드에서 제공된 매개변수가 환경 변수로 제공된 매개변수보다 우선합니다.

| 환경 변수                                  | 유형    | 설명                                                                                                                             |
| ----------------------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `c.profiling.enabled`                                 | 불리언 | 값을 `true`로 설정하면 프로파일러가 활성화됩니다. 기본값은 `false`입니다.                                                                            |
| `c.profiling.allocation_enabled`                      | 불리언 | 할당 프로파일링을 활성화하려면 값을 `true`로 설정하세요. 프로파일러가 이미 활성화되어 있어야 합니다. 기본값은 `false`입니다.                      |
| `c.profiling.advanced.max_frames`                     | 정수 | 프로파일러가 수집하는 최대 백트레이스(스택) 깊이입니다. 이 값보다 깊은 스택은 잘립니다. 기본값은 `400`입니다.               |
| `c.profiling.advanced.experimental_heap_enabled`      | 불리언 | 힙 라이브 객체 프로파일링을 활성화하려면 값을 `true`로 설정하세요. 할당 프로파일링도 활성화되어 있어야 합니다. 기본값은 `false`입니다.     |
| `c.profiling.advanced.experimental_heap_size_enabled` | 불리언 | 값을 `true`로 설정하면 힙 라이브 크기 프로파일링이 활성화됩니다. 힙 라이브 객체 프로파일링도 활성화되어 있어야 합니다. 기본값은 `c.profiling.advanced.experimental_heap_enabled`와 동일합니다. |
| `c.profiling.advanced.no_signals_workaround_enabled`  | 불리언 | 필요할 때 자동으로 활성화되며, 이 기능을 강제로 활성화하거나 비활성화하는 데 사용할 수 있습니다. 자세한 내용은 [프로파일러 문제 해결][10]을 참조하세요. |
| `c.profiling.advanced.preview_otel_context_enabled`   | 문자열  | `opentelemetry-sdk` 기반으로 직접 프로파일링할 때는 값을 `only`로 설정하고, 읽을 올바른 컨텍스트를 자동 감지하려면 `true`로 설정하세요. 기본값은 `false`입니다. |
| `c.env`                                               | 문자열  | [환경][11] 이름입니다(예: `production`).                                                                                  |
| `c.service`                                           | 문자열  | [서비스][11] 이름입니다(예: `web-backend`).                                                                                     |
| `c.version`                                           | 문자열  | 서비스의 [버전][11]입니다.                                                                                                      |
| `c.tags`                                              | 해시    | 업로드된 프로파일에 적용할 태그입니다.                                                                                                   |

[1]: /ko/tracing/trace_collection/
[2]: /ko/profiler/enabling/supported_versions/
[3]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[4]: https://www.freedesktop.org/wiki/Software/pkg-config/
[5]: https://github.com/pkgconf/pkgconf
[6]: /ko/tracing/trace_collection/automatic_instrumentation/single-step-apm/
[7]: /ko/integrations/guide/source-code-integration/?tab=ruby
[8]: https://app.datadoghq.com/profiling
[9]: /ko/profiler/profiler_troubleshooting/ruby/
[10]: /ko/profiler/profiler_troubleshooting/ruby/#unexpected-failures-or-errors-from-ruby-gems-that-use-native-extensions
[11]: /ko/getting_started/tagging/unified_service_tagging
