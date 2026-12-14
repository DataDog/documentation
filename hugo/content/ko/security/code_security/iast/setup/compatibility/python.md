---
code_lang: python
code_lang_weight: 50
title: Python 호환성 요구 사항
type: multi-code-lang
---
## Application Security 기능 지원 {#application-security-capabilities-support}

다음은 지정된 트레이서 버전에 대해 Python 라이브러리에서 지원되는 Application Security 기능입니다.

| Application Security 기능        | 최소 Python 트레이서 버전 |
|----------------------------------------|-------------------------------|
| 위협 탐지                       | `1.9.0`                       |
| Threat Protection                      | `1.10.0`                      |
| 차단된 요청에 대한 응답 사용자 지정 | `1.19.0`                      |
| Software Composition Analysis (SCA)    | `1.5.0`                       |
| Code Security                          | 미리 보기 (`>=2.21.0`)          |
| 자동 사용자 활동 이벤트 추적 | `1.17.0`                      |
| API Security                           | `2.6.0`                       |

**참고**: Threat Protection을 사용하려면 명시된 최소 트레이서 버전에 포함된 [Remote Configuration][2]을 활성화해야 합니다.

### 지원되는 배포 유형 {#supported-deployment-types}
| 유형        | 위협 탐지 지원 | Software Composition Analysis |
|-------------|--------------------------|-------------------------------|
| Docker      | {{< X >}}                | {{< X >}}                     |
| Kubernetes  | {{< X >}}                | {{< X >}}                     |
| Amazon ECS  | {{< X >}}                | {{< X >}}                     |
| AWS Fargate | {{< X >}}                | {{< X >}}                     |
| AWS Lambda  | {{< X >}}                |                               |


## 언어 및 프레임워크 호환성 {#language-and-framework-compatibility}

### 지원되는 Python 버전 {#supported-python-versions}

Python Application Security 클라이언트 라이브러리는 라이브러리 및 Python 런타임의 다양한 버전에 대한 지원 수준을 명시하는 [버전 관리 정책][3]을 따릅니다.

두 가지 릴리스 브랜치가 지원됩니다.

{{< partial name="trace_collection/python/supported_versions.html" >}}

또한 라이브러리는 다음 런타임을 지원합니다.

{{< partial name="trace_collection/python/supported_runtimes.html" >}}


### 웹 프레임워크 호환성 {#web-framework-compatibility}

**웹 프레임워크 통합은 다음을 제공합니다.**

- 공격자 소스 HTTP 요청 세부 정보
- HTTP 요청 태그(상태 코드, 메서드 등)
- 분산 트레이싱을 사용하여 애플리케이션의 공격 흐름 확인

##### Application Security 기능 참고 사항 {#application-security-capability-notes}
- **Software Composition Analysis**는 모든 프레임워크에서 지원됩니다.

### 지원되는 프레임워크 {#supported-frameworks}


| 프레임워크  | 버전 | 위협 탐지 지원 여부 | Threat Protection 지원 여부 |
|------------|----------|-----------------------------|------------------------------|
| Django     | `2.2`    | {{< X >}}                   | {{< X >}}                    |
| FastAPI    | `0.86`   | {{< X >}}                   | {{< X >}}                    |
| Flask      | `1.1`    | {{< X >}}                   | {{< X >}}                    |


<div class="alert alert-info">원하는 프레임워크가 목록에 없으면 알려주세요! 세부 정보를 보내려면 <a href="https://forms.gle/gHrxGQMEnAobukfn7">이 간단한 양식을 작성하세요</a>.</div>

### Datastore 호환성{#data-store-compatibility}


**Datastore 트레이싱은 다음을 제공합니다.**

- 요청에서 응답까지의 시간 측정
- 쿼리 정보(예: 새니타이즈된 쿼리 문자열)
- 오류 및 스택 트레이스 캡처

##### Application Security 기능 참고 사항 {#application-security-capability-notes-1}
- **Software Composition Analysis**는 모든 프레임워크에서 지원됩니다.
- **Threat Protection**은 HTTP 요청(입력) 레이어에서도 작동하므로, 아래 표에 나열되지 않은 데이터베이스를 포함해 모든 데이터베이스에서 기본적으로 작동합니다.
-
Python 라이브러리는 [데이터베이스 API 명세][4]를 지원하며 모든 일반 SQL 데이터베이스를 지원합니다. 여기에는 SQLite, Mysql, Postgres 및 MariaDB와 같은 데이터베이스가 포함됩니다.

### 사용자 인증 프레임워크 호환성 {#user-authentication-frameworks-compatibility}

**사용자 인증 프레임워크와의 통합은 다음 기능을 제공합니다.**

- 사용자 ID를 포함한 사용자 로그인 이벤트
- 사용자 로그인 이벤트를 모니터링하는 계정 탈취 탐지

| 프레임워크         | 프레임워크 버전              |
|-------------------|---------------------------------|
| Django            | `1.11`, `2.2`, `3.2`, `>=4.0`   |

[1]: /ko/tracing/trace_collection/compatibility/python/
[2]: /ko/tracing/guide/remote_config/
[3]: https://ddtrace.readthedocs.io/en/stable/versioning.html
[4]: https://peps.python.org/pep-0249/