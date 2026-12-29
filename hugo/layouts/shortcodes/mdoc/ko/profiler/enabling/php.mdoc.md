<!--
PHP profiler setup — self-contained.
PHP installs through a setup script rather than a tracer library, so the library
intro from other language partials is omitted.
No Configuration section: all configuration is shown inline in Installation.
-->

## 요구 사항 {% #requirements %}

모든 언어의 최소 및 권장 런타임과 트레이서 버전 요약은 [지원되는 언어 및 트레이서 버전][1]을 참조하세요.

Datadog Profiler는 64비트 Linux에서 PHP 7.1 이상이 필요합니다.

PHP ZTS 빌드는 `dd-trace-php` 버전 0.99 이상부터 지원되지만, PHP 디버그 빌드는 지원되지 **않습니다**.

{% tabs %}

{% tab label="GNU C Linux" %}
glibc 2.17 이상의 운영 체제가 필요합니다. 다음 버전 이상의 운영 체제가 이 요구 사항을 충족합니다.
  - CentOS 7
  - Debian 8
  - Ubuntu 14.04

{% alert %}
위 운영 체제 버전은 모두 지원 종료(EOL) 상태이므로 Datadog에서는 더 최신 버전을 사용할 것을 권장합니다.
{% /alert %}
{% /tab %}

{% tab label="Alpine Linux" %}
프로파일러가 musl v1.2를 기반으로 빌드되었으므로 Alpine Linux 버전 3.13 이상이 필요합니다.

또한 다음 명령을 사용하여 `libgcc_s`를 설치해야 합니다.

```shell
apk add libgcc
```
{% /tab %}

{% /tabs %}

다음 프로파일링 기능은 아래에 나와 있는 `dd-trace-php` 라이브러리의 최소 버전부터 사용할 수 있습니다.

| 기능                              | 필요한 `dd-trace-php` 버전 |
|--------------------------------------|---------------------------------|
| [트레이스와 프로파일링 통합][3] | 0.89.0 이상                           |
| [엔드포인트 프로파일링][4]             | 0.79.0 이상                         |
| [타임라인][5]                       | 0.98.0 이상                         |
| [Source Code Integration][6]        | 1.13.0 이상                         |

Continuous Profiler는 AWS Lambda와 같은 서버리스 플랫폼에서 지원되지 않습니다.

## 설치 {% #installation %}

애플리케이션 프로파일링을 시작하려면 다음 단계를 따르세요.

1. Datadog Agent v6 이상이 설치되어 실행 중인지 확인하세요. Datadog은 [Datadog Agent v7 이상][2] 사용을 권장합니다.

2. `datadog-setup.php` 설치 프로그램을 다운로드하고 실행합니다.

    ```shell
    curl --proto '=https' --tlsv1.2 -sSfLO \
      https://github.com/DataDog/dd-trace-php/releases/latest/download/datadog-setup.php
    ```

    ```shell
    php datadog-setup.php --enable-profiling --php-bin=all
    ```

    이 스크립트는 대화형으로 실행되며, 감지된 PHP 설치 위치 중 어느 위치에 설치할지 묻습니다. 스크립트가 끝나면 향후 사용할 수 있도록 비대화형 실행에 필요한 명령줄 인수가 출력됩니다.

3. 프로파일러 구성:

    ```shell
    php datadog-setup.php config set \
      -d datadog.service=app-name \
      -d datadog.env=prod \
      -d datadog.version=1.3.2
    ```

    Apache, PHP-FPM, FrankenPHP 및 기타 서버는 INI 설정을 변경한 후 다시 시작해야 합니다. 그 밖의 INI 설정은 [설정 문서][7]를 참조하세요.

4. `php -v` 실행 결과에 `datadog-profiling` 항목이 있는지 확인하여 프로파일러 확장이 로드되었는지 검증합니다.

    ```text
    PHP 8.4.13 (cli) (built: Sep  5 2025 11:52:54) (ZTS)
    Copyright (c) The PHP Group
    Zend Engine v4.4.13, Copyright (c) Zend Technologies
        with Zend OPcache v8.4.13, Copyright (c), by Zend Technologies
        with datadog-profiling v1.13.0, Copyright Datadog, by Datadog
    ```

5. 선택 사항: [Source Code Integration][6]을 설정하여 프로파일링 데이터를 Git 리포지토리와 연결합니다.

6. 몇 분 후, [Datadog APM > Profiler 페이지][8]에 프로필이 표시됩니다. 표시되지 않으면 [문제 해결][9] 가이드를 참조하세요.

[1]: /ko/profiler/enabling/supported_versions/
[2]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[3]: /ko/profiler/connect_traces_and_profiles/#identify-code-hotspots-in-slow-traces
[4]: /ko/profiler/connect_traces_and_profiles/#break-down-code-performance-by-api-endpoints
[5]: /ko/profiler/profile_visualizations/#timeline-view
[6]: /ko/integrations/guide/source-code-integration/?tab=php
[7]: /ko/tracing/trace_collection/library_config/php/#environment-variable-configuration
[8]: https://app.datadoghq.com/profiling
[9]: /ko/profiler/profiler_troubleshooting/php/
