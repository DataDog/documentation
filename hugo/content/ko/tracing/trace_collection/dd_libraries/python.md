---
aliases:
- /ko/tracing/python/
- /ko/tracing/languages/python/
- /ko/agent/apm/python/
- /ko/tracing/setup/python
- /ko/tracing/setup_overview/python
- /ko/tracing/setup_overview/setup/python
- /ko/tracing/trace_collection/automatic_instrumentation/dd_libraries/python
code_lang: python
code_lang_weight: 10
further_reading:
- link: https://github.com/DataDog/dd-trace-py
  tag: 소스 코드
  text: 소스 코드
- link: https://ddtrace.readthedocs.io/en/stable/
  tag: 외부 사이트
  text: API 설명서
- link: tracing/glossary/
  tag: 설명서
  text: 서비스, 리소스, 트레이스 둘러보기
- link: tracing/
  tag: 설명서
  text: 고급 사용
- link: https://learn.datadoghq.com/courses/configure-manage-apm-sdk
  tag: 학습 센터
  text: 애플리케이션용 APM SDK 구성 및 관리하기
title: Python 애플리케이션 추적하기
type: multi-code-lang
---
## 호환성 요구 사항 {#compatibility-requirements}
Datadog의 Python 버전 및 프레임워크 지원(레거시 및 유지 관리 버전 포함) 전체 목록은 [호환성 요구 사항][1] 페이지를 참조하세요.

## 시작하기 {#getting-started}

<div class="alert alert-tip">Datadog은 애플리케이션 코드를 변경하지 않고 Python SDK를 설치하고 Datadog Agent 구성에서 버전을 관리하는 <a href="/tracing/trace_collection/single-step-apm/">단일 단계 계측</a> (SSI)을 권장합니다. <a href="/tracing/trace_collection/single-step-apm/compatibility/">SSI가 환경을 지원하지 않거나</a> 애플리케이션 코드에서 SDK를 관리해야 하는 경우 이 페이지의 수동 설정을 사용하세요.</div>

시작하기 전에 [Agent 설치 및 구성][13]을 이미 완료했는지 확인하세요.

### 애플리케이션 계측 {#instrument-your-application}

Datadog Agent를 설치하고 구성했으면, 다음 단계로 애플리케이션을 계측할 SDK를 애플리케이션에 직접 추가합니다. 자세한 정보는 [호환성 정보][1]를 참조하세요.

Python으로 작성된 애플리케이션 추적을 시작하려면 pip를 사용하여 Datadog SDK `ddtrace`를 설치하세요.

```python
pip install ddtrace
```

**참고:** 이 명령을 사용하려면 pip 버전 `18.0.0` 이상이 필요합니다. Ubuntu, Debian 또는 기타 패키지 관리자의 경우 다음 명령으로 pip 버전을 업데이트하세요.

```python
pip install --upgrade pip
```

그런 다음 Python 애플리케이션을 계측하려면 포함된 `ddtrace-run` 명령을 사용하세요. 사용하려면 Python 진입점 명령 앞에 `ddtrace-run`를 붙이세요.

예를 들어 애플리케이션이 `python app.py`으로 시작되는 경우:

```shell
ddtrace-run python app.py
```

설정을 완료하고 애플리케이션에서 SDK를 실행한 후 `ddtrace-run --info` 명령을 실행하여 구성이 예상대로 작동하는지 확인할 수 있습니다. 이 명령의 출력은 런타임 중에 코드에서 변경된 구성 내용을 반영하지 않는다는 점에 유의하세요.

## 구성 {#configuration}

SDK는 환경 변수를 통해 구성할 수 있습니다. 이는 Agent 호스트, 포트 및 기타 설정을 지정하는 데 권장되는 방법입니다.

Unified Service Tagging을 포함한 전체 구성 옵션 목록은 [라이브러리 구성][3] 문서를 참조하세요.

## dd-trace-py v4로 업그레이드{#upgrading-to-dd-trace-py-v4}

버전 4.0.0은 Python 3.8에 대한 지원을 중단하고, 더 이상 사용되지 않는 API를 제거하며, Django와 같은 프레임워크의 기본 동작을 변경합니다.

전체 마이그레이션 가이드는 [dd-trace-py v4로 마이그레이션][20]을 참조하세요.

## dd-trace-py v3로 업그레이드{#upgrading-to-dd-trace-py-v3}

버전 3.0.0은 Python 3.7에 대한 지원을 중단하고, 더 이상 사용되지 않는 API를 제거하며, 구성 이름을 정리합니다.

전체 마이그레이션 가이드는 [dd-trace-py v3로 마이그레이션][21]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tracing/compatibility_requirements/python
[2]: https://app.datadoghq.com/apm/service-setup
[3]: /ko/tracing/trace_collection/library_config/python/
[4]: https://ddtrace.readthedocs.io/en/stable/upgrading.html#upgrade-0-x
[5]: https://ddtrace.readthedocs.io/en/v1.0.0/release_notes.html
[11]: /ko/tracing/trace_collection/library_injection_local/
[13]: /ko/tracing/trace_collection/automatic_instrumentation/?tab=datadoglibraries#install-and-configure-the-agent
[14]: /ko/tracing/trace_collection/compatibility/python/#releases
[15]: /ko/tracing/trace_pipeline/ingestion_mechanisms/?tab=python
[16]: https://ddtrace.readthedocs.io/en/stable/configuration.html?highlight=dd_trace_methods#DD_TRACE_METHODS
[17]: /ko/tracing/trace_pipeline/ingestion_mechanisms/?tab=python#in-tracing-libraries-user-defined-rules
[18]: https://github.com/DataDog/dd-trace-py
[19]: https://github.com/DataDog/dd-trace-py/releases
[20]: /ko/tracing/trace_collection/automatic_instrumentation/dd_libraries/migrate/python/v4
[21]: /ko/tracing/trace_collection/automatic_instrumentation/dd_libraries/migrate/python/v3