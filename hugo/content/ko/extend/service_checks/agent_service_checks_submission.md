---
aliases:
- /ko/developers/service_checks/agent_service_checks_submission/
description: 사용자 지정 Agent 검사에서 서비스 체크를 제출하여 서비스의 가동 또는 중단 상태를 Datadog에 보고합니다.
further_reading:
- link: /extend/custom_checks/write_agent_check/
  tag: Documentation
  text: Agent 사용자 지정 검사 작성
title: '서비스 체크 제출: Agent 검사'
---
[서비스 체크][6]는 서비스의 가동 또는 중단 상태를 보고하므로 Datadog에서 모니터링할 수 있습니다. 통합 기능에 서비스에 대한 서비스 체크가 포함되어 있지 않거나 내부 서비스를 모니터링해야 할 때 사용자 지정 Agent 검사에서 제출하세요.

사용자 지정 Agent 검사 내에서 Datadog에 서비스 체크를 제출하려면 `AgentCheck` 클래스에 미리 정의된 `service_check()` 함수를 사용하세요.

```python
self.service_check(name, status, tags=None, hostname=None, message=None)
```

`service_check()` 함수에 사용할 수 있는 다양한 파라미터와 데이터 유형은 다음과 같습니다.

| 파라미터  | 유형            | 필수 여부 | 기본값 | 설명                                                                                                   |
|------------|-----------------|----------|---------------|---------------------------------------------------------------------------------------------------------------|
| `name`     | 문자열          | 예      | -             | 서비스 체크의 이름입니다.                                                                                |
| `status`   | 정수             | 예      | -             | 서비스 상태를 나타내는 상수로, `0`은 OK, `1`는 Warning, `2`은 Critical, `3`은 Unknown을 나타냅니다. |
| `tags`     | 문자열 목록 | 아니요       | `None`        | 이 서비스 체크와 연결할 태그 목록입니다.                                                          |
| `hostname` | 문자열          | 아니요       | 현재 호스트  | 이 서비스 체크와 연결할 호스트 이름입니다. 기본값은 현재 호스트입니다.                                |
| `message`  | 문자열          | 아니요       | `None`        | 추가 정보 또는 이 상태가 발생한 이유에 대한 설명입니다.                                          |

## 예시 {#example}

다음은 주기적으로 하나의 서비스 체크만 전송하는 더미 Agent 검사의 예입니다. 자세한 내용은 [사용자 지정 Agent 검사 작성][1]을 참조하세요.

1. Agent의 [`conf.d/` 폴더][2]에 `service_check_example.d/`라는 새 디렉토리를 생성합니다.

2. `service_check_example.d/` 폴더에 다음과 같은 내용으로 `service_check_example.yaml`이라는 빈 구성 파일을 생성합니다.

    ```yaml
    instances: [{}]
    ```

3. `conf.d/` 폴더에서 한 단계 위로 이동한 다음 `checks.d/` 폴더로 이동합니다.
4. 이 폴더 내에 아래 내용으로 `service_check_example.py`라는 사용자 지정 검사 파일을 생성합니다.

    {{< code-block lang="python" filename="service_check_example.py" >}}
from datadog_checks.base import AgentCheck

__version__ = "1.0.0"

class MyClass(AgentCheck):
    def check(self, instance):
        self.service_check('example_service_check', 0, message='Example application is up and running.')
    {{< /code-block >}}

5. [Agent를 다시 시작][3]합니다.

6. [Agent 상태 명령][4]을 사용하여 사용자 지정 검사가 올바르게 실행되고 있는지 확인하세요. 다음과 같은 내용이 표시되어야 합니다.

    ```text
    =========
    Collector
    =========

      Running Checks
      ==============

        (...)

        service_check_example (1.0.0)
        -----------------------------
          Instance ID: service_check_example:d884b5186b651429 [OK]
          Total Runs: 1
          Metric Samples: Last Run: 0, Total: 0
          Events: Last Run: 0, Total: 0
          Service Checks: Last Run: 1, Total: 1
          Average Execution Time : 2ms

        (...)
    ```

7. 마지막으로, [Datadog 서비스 체크 확인 요약][5]에서 서비스 체크가 보고되고 있는지 확인하세요.

{{< img src="extend/service_checks/agent_service_checks_submission/service_check.png" alt="서비스 검사" style="width:80%;">}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/extend/custom_checks/write_agent_check/
[2]: /ko/agent/configuration/agent-configuration-files/#agent-configuration-directory
[3]: /ko/agent/configuration/agent-commands/#restart-the-agent
[4]: /ko/agent/configuration/agent-commands/#agent-information
[5]: https://app.datadoghq.com/check/summary
[6]: /ko/extend/service_checks/