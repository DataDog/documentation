<!--
Python profiler setup — self-contained.
-->

프로파일러는 Datadog SDK와 함께 제공됩니다. 이미 [APM을 사용하여 애플리케이션의 트레이스를 수집][1]하고 있다면 라이브러리 설치를 건너뛰고 바로 프로파일러를 활성화할 수 있습니다.

## 요구 사항 {% #requirements %}

모든 언어의 최소 및 권장 런타임과 트레이서 버전 요약은 [지원되는 언어 및 트레이서 버전][2]을 참조하세요.

- [Python 호환성 요구 사항][4]을 검토하여 Python 및 SDK 버전이 호환되는지 확인하세요.
- 일부 기능을 사용하려면 SDK의 최소 요구 Python 버전보다 최신 버전이 필요합니다. 자세한 내용은 [프로필 유형][5]을 참조하세요.
- 설치하려면 pip 버전 18 이상이 필요합니다.
- Continuous Profiler 지원은 [AWS Lambda][6]와 같은 일부 서버리스 플랫폼에서 미리 보기로 제공되고 있습니다.

## 설치 {% #installation %}

애플리케이션 프로파일링을 시작하려면 다음 단계를 따르세요.

1. Datadog Agent v6 이상이 설치되어 실행 중인지 확인하세요. Datadog은 [Datadog Agent v7 이상][3] 사용을 권장합니다.

2. 추적 및 프로파일링 기능을 모두 제공하는 `ddtrace`를 설치하세요.

   ```shell
   pip install ddtrace
   ```

   `ddtrace` 바이너리 배포를 사용할 수 없는 플랫폼을 사용하는 경우, 먼저 개발 환경을 설치하세요. 예를 들어, Alpine Linux의 경우:

   ```shell
   apk install gcc musl-dev linux-headers
   ```

3. 프로파일러를 활성화하고 서비스, 환경 및 버전을 지정합니다.

   ```shell
   DD_PROFILING_ENABLED=true \
   DD_ENV=prod \
   DD_SERVICE=my-web-app \
   DD_VERSION=1.0.3 \
   ddtrace-run python app.py
   ```

   프로파일러의 수명 주기를 수동으로 제어하려면 `ddtrace.profiling.Profiler` 객체를 사용하세요.

   ```python
   from ddtrace.profiling import Profiler

   prof = Profiler(
       env="prod",  # if not specified, falls back to environment variable DD_ENV
       service="my-web-app",  # if not specified, falls back to environment variable DD_SERVICE
       version="1.0.3",   # if not specified, falls back to environment variable DD_VERSION
   )
   prof.start()  # Should be as early as possible, eg before other imports, to ensure everything is profiled
   ```

4. 선택 사항: [Source Code Integration][7]을 설정하여 프로파일링 데이터를 Git 리포지토리와 연결합니다.

5. 몇 분 후, [Datadog APM > Profiler 페이지][8]에 프로필이 표시됩니다. 표시되지 않으면 [문제 해결][9] 가이드를 참조하세요.

### 주의 사항 {% #caveats %}

프로세스가 `os.fork`를 사용하여 포크되면
지원되는 Python 버전에서는 하위 프로세스에서 프로파일러가 자동으로 다시 시작됩니다. 수동으로 다시 시작할 필요가 없습니다.

## 구성 {% #configuration %}

[환경 변수][10]를 사용하여 프로파일러를 구성할 수 있습니다.

### 코드 출처 {% #code-provenance %}

Python 프로파일러는 실행 중인 코드가
어느 라이브러리에 속하는지 파악할 수 있는 코드 출처 보고 기능을 지원합니다. 이 기능은 기본적으로
활성화되어 있지만
`DD_PROFILING_ENABLE_CODE_PROVENANCE=0`으로 설정하여 비활성화할 수 있습니다.

[1]: /ko/tracing/trace_collection/
[2]: /ko/profiler/enabling/supported_versions/
[3]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[4]: /ko/tracing/trace_collection/compatibility/python
[5]: /ko/profiler/profile_types/?tab=python
[6]: /ko/serverless/aws_lambda/profiling/
[7]: /ko/integrations/guide/source-code-integration/?tab=python
[8]: https://app.datadoghq.com/profiling
[9]: /ko/profiler/profiler_troubleshooting/python/
[10]: https://ddtrace.readthedocs.io/en/stable/configuration.html#configuration
