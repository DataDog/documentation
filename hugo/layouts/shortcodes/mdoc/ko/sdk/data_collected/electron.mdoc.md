<!--
This partial contains data collected information for the Electron SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

##  개요 {% #overview %}

Electron SDK는 두 가지 소스에서 데이터를 수집합니다.

- **렌더러 프로세스**는 Browser SDK에 의해 모니터링됩니다. 뷰, 작업, 리소스, 오류 및 기타 렌더러 이벤트는 [수집된 브라우저 데이터][1] 참조를 따릅니다.
- **메인 프로세스**는 RUM 이벤트를 생성하는 Electron SDK와 추적을 생성하는 `dd-trace-js`에 의해 모니터링됩니다.

모든 이벤트에는 속성이 있습니다. [ 공유 속성 ](#shared-attributes) 섹션을 참조하세요. 정량화 가능한 속성은 이벤트 관련 측정에 사용할 수 있으며, 정량화할 수 없는 속성은 분석에서 텔레메트리를 필터링하고 그룹화(그룹화 기준)하는 데 사용할 수 있습니다. [전역 컨텍스트 추가][2]를 통해 데이터를 더욱 풍부하게 만들 수 있습니다.

##  메인 프로세스 RUM 이벤트 {% #main-process-rum-events %}

|  이벤트 유형 |  보존 |  설명 |
|------------|-----------|-------------|
|  세션 |  30일 |  세션은 애플리케이션의 연속적인 사용 기간을 나타냅니다. 메인 프로세스와 렌더러 프로세스에서 세션 중에 생성된 모든 RUM 이벤트는 동일한 `session.id`을 공유합니다. |
|  오류 |  30일 |  오류는 처리되지 않은 Node.js 오류나 네이티브 충돌과 같이 메인 프로세스에서 발생한 예외 또는 문제를 나타냅니다. |
|  리소스 |  15일 |  리소스는 메인 프로세스에 의해 수행된 네트워크 요청을 나타냅니다. |
|  Vital |  15일 |  Vital은 메인 프로세스에 기록된 [사용자 지정 지속 시간 Vital][dc-events-1] 또는 [작업][dc-events-2] 단계를 나타냅니다. |

메인 프로세스 이벤트는 뷰에 연결되지 않습니다.

[dc-events-1]: /real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=electron#custom-duration-vitals
[dc-events-2]: /real_user_monitoring/track_critical_operations/

##  실행 컨텍스트 {% #execution-context %}

실행 컨텍스트는 애플리케이션의 운영 체제 프로세스와 같은 코드 실행 단위입니다. 이벤트에는 이벤트를 생성한 프로세스를 식별하는 다음 속성이 포함됩니다.

| 속성 이름             | 유형   | 설명 |
|----------------------------|--------|-------------|
| `execution_context.id`     | string | 실행 컨텍스트의 고유 식별자(UUID)입니다. |
| `execution_context.type`   | string | 실행 컨텍스트 유형: `main-process` 또는 `renderer-process`. |
| `execution_context.name`   | string | 실행 컨텍스트의 이름입니다. 다음 표를 참조하세요. |

메인 프로세스의 이름은 `Main Process`입니다. 렌더러 프로세스의 이름은 페이지가 로드된 후 해당 창의 URL에서 파생됩니다.

| 창 URL                                         | 이름 |
|----------------------------------------------------|------|
| 외부 호스트(예: `https://example.com`) | 출처 및 경로. 쿼리, 프래그먼트 및 자격 증명은 삭제됩니다. |
| `localhost` 또는 `app://`  | 와 같은 사용자 지정 프로토콜 경로, 쿼리 및 해시. |
| `file://`                                          | 파일 이름, 그 뒤에 오는 쿼리 및 해시. |

이름은 200자로 잘립니다. [`beforeSendRum`][3]에서 `execution_context.name`을 수정할 수 있습니다.

RUM Explorer에서 프로세스별로 이벤트를 필터링하려면 `execution_context.type` 패싯을 사용하세요. 예를 들어, `@execution_context.type:main-process`은 메인 프로세스에서 생성된 이벤트만 표시합니다.

## 메인 프로세스 추적 {% #main-process-traces %}

Electron SDK는 `dd-trace-js`을 사용하고 구성하므로 추적을 위해 추가 설정이 필요하지 않습니다. SDK는 다음과 같은 메인 프로세스 활동에 대한 추적을 생성합니다.

- 네트워크 요청
- 명령 실행

유지할 추적 수를 제어하려면 [추적 샘플링 규칙][4]을 참조하세요.

## 공유 속성 {% #shared-attributes %}

다음 속성은 메인 프로세스 및 렌더러 프로세스의 이벤트에 첨부됩니다.

### 공통 핵심 속성 {% #common-core-attributes %}

| 속성 이름     | 유형    | 설명 |
|--------------------|---------|-------------|
| `application.id`   | string  | RUM 애플리케이션 ID입니다. |
| `date`             | integer | 에포크 기준 이벤트 시작 시각(밀리초 단위)입니다. |
| `service`          | string  | 이 애플리케이션에 대한 [통합 서비스 이름][5]입니다. 메인 프로세스 이벤트는 Electron SDK `init`에 설정된 `service` 값을 보고합니다. 렌더러 이벤트는 Browser SDK `init`에 설정된 `service` 값을 보고합니다. |
| `env`              | string  | `env` 초기화 매개변수로 설정된 환경 태그(예: `production` 또는 `staging`)입니다. |
| `version`          | string  | 애플리케이션 버전입니다. 메인 프로세스 이벤트는 Electron SDK `init`에 설정된 `version` 값을 보고합니다. 렌더러 이벤트는 Browser SDK `init`에 설정된 `version` 값을 보고합니다. |
| `type`             | string  | 이벤트 유형입니다(예: `session`, `error` 또는 `resource`). |

초기화 매개변수에 대한 자세한 내용은 [초기화 매개변수][6]를 참조하세요. 업로드된 소스 맵과 일치하는 `service` 및 `version` 값을 선택하려면 [소스 맵 준비][9]를 참조하세요.

### 운영 체제 {% #operating-system %}

Datadog은 SDK가 업로드와 함께 전송하는 사용자 에이전트에서 다음 속성을 파생합니다. SDK는 운영 체제, 버전, CPU 아키텍처를 기반으로 이 사용자 에이전트를 빌드합니다.

| 속성 이름     | 유형   | 설명 |
|--------------------|--------|-------------|
| `os.name`          | string | 사용자 에이전트에 보고된 OS 이름입니다. |
| `os.version`       | string | 사용자 에이전트에 보고된 OS 버전입니다. Linux 사용자 에이전트에는 OS 버전이 포함되지 않습니다. |
| `os.version_major` | string | 사용자 에이전트에 보고된 OS 메이저 버전입니다. |

### 장치 {% #device %}

Datadog은 동일한 사용자 에이전트에서 다음 속성을 파생합니다.

| 속성 이름 | 유형   | 설명 |
|----------------|--------|-------------|
| `device.type`  | string | 사용자 에이전트에 보고된 장치 유형입니다. |

### 지리적 위치 {% #geolocation %}

Datadog은 클라이언트 IP 주소에서 지리적 위치 속성(`geo.country`, `geo.city` 등)을 확인합니다. 수집을 중단하려면 [애플리케이션 세부 정보][7]에서 설정을 변경하세요.

### 사용자 및 계정 속성 {% #user-and-account-attributes %}

메인 프로세스 및 렌더러 프로세스의 이벤트에는 설정한 사용자(`usr.id`, `usr.name`, `usr.email`) 및 계정(`account.id`, `account.name`) 정보가 포함됩니다. [사용자 및 계정 정보][8]를 참조하세요.

### 전역 컨텍스트 {% #global-context %}

전역 컨텍스트로 설정된 속성은 이벤트의 `context` 필드로 전송됩니다. 렌더러 프로세스는 Browser SDK로 설정된 자체 전역 컨텍스트를 유지합니다. 두 컨텍스트는 렌더러 이벤트에서 병합되며, 키가 양쪽 모두에 있는 경우 렌더러 값이 우선합니다. [전역 컨텍스트][2]를 참조하세요.

## 데이터 저장 {% #data-storage %}

SDK는 이벤트를 Datadog에 업로드하기 전에 디스크에 저장합니다. 이벤트는 애플리케이션 재시작 후에도 유지되므로, 예기치 않은 종료 전에 수집된 데이터는 다음 실행 시 전송됩니다.

[추적 동의][10]가 SDK가 보관하고 전송할 항목을 결정합니다. 동의 상태가 `'pending'`인 동안, SDK는 최종 사용자가 결정할 때까지 데이터를 디스크에 보관합니다. 다음 실행 전까지 결정이 내려지지 않으면 동의 대기 중에 보관된 데이터는 삭제됩니다. 동의 상태가 `'not-granted'`이면 SDK는 새 데이터를 저장하지 않습니다.

[1]: /ko/real_user_monitoring/setup/data_collected/?platform=browser
[2]: /ko/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=electron
[3]: /ko/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=electron
[4]: /ko/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=electron#trace-sampling-rules
[5]: /ko/getting_started/tagging/unified_service_tagging/
[6]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#initialization-parameters
[7]: /ko/data_security/real_user_monitoring/#geolocation
[8]: /ko/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=electron
[9]: /ko/real_user_monitoring/setup/enable_rum/track_errors/?platform=electron#prepare-your-source-maps
[10]: /ko/real_user_monitoring/setup/enable_rum/manage_data_collection/?platform=electron#tracking-consent
