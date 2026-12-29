<!--
This partial contains data collected information for the Roku SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

##  개요 {% #overview %}

RUM Roku SDK는 텔레메트리 및 속성이 연결된 이벤트를 생성합니다. 텔레메트리는 이벤트와 관련된 측정에 사용할 수 있는 정량화 가능한 값입니다. 속성은 분석에서 텔레메트리 값을 분류(그룹화)하는 데 사용되는 정량화할 수 없는 값입니다.

모든 RUM 이벤트에는 장치 유형(`device.type`), 사용자 이름(`usr.name`), 사용자 국가(`geo.country`) 등의 사용자 정보를 포함한 [기본 속성](#default-attributes-roku)이 모두 있습니다.

추가로 [특정 이벤트 유형에 고유한 속성](#event-specific-attributes-roku)이 있습니다. 예를 들어, `view.loading_time` 텔레메트리는 보기 이벤트와 연결되고, `resource.method` 속성은 리소스 이벤트와 연결됩니다.

| 이벤트 유형 | 보존 | 설명                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ---------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 세션    | 30일   | 세션은 Roku 채널에서 실제 사용자의 활동을 나타냅니다. 사용자가 채널을 실행하면 세션이 시작되며, 사용자가 활성 상태를 유지하는 동안 세션은 계속 활성 상태로 유지됩니다. 사용자 여정 동안 세션의 일부로 생성된 모든 RUM 이벤트는 동일한 `session.id` 속성을 공유합니다. **참고:** 세션은 15분 동안 활동이 없으면 재설정됩니다. 채널이 충돌하거나 Roku OS에 의해 종료되면 세션이 재설정됩니다. |
| 보기       | 30일   | 보기는 Roku 채널의 고유한 화면(또는 화면 세그먼트)을 나타냅니다. 보기는 `startView` 함수를 호출할 때 시작되고 새 보기가 시작될 때 중지됩니다. 각 발생은 별도의 보기로 분류됩니다. 사용자가 보기에 머무르는 동안 RUM 이벤트 속성(오류, 리소스 및 작업)은 고유한 `view.id`을 통해 보기에 연결됩니다.                                                                               |
| 리소스   | 15일   | 리소스는 Roku 채널의 자사 호스트, API 및 타사 공급자에 대한 네트워크 요청을 나타냅니다. 사용자 세션 중에 생성된 모든 요청은 고유한 `resource.id`을 통해 보기에 연결됩니다.                                                                                                                                                                                                                        |
| 오류      | 30일   | 오류는 Roku 채널에서 발생하여 생성된 보기에 연결된 예외 또는 충돌을 나타냅니다.                                                                                                                                                                                                                                                                                                                               |
| 액션     | 30일   | 액션은 Roku 채널에서의 사용자 활동(예: 리모컨 클릭)을 나타냅니다. 각 액션에는 해당 액션이 생성된 보기에 연결된 고유한 `action.id`가 첨부됩니다.                                                                                                                                                                                                                                                               |
| 긴 작업  | 15일   | 긴 작업 이벤트는 애플리케이션에서 지정된 시간 임계값보다 오래 메인 스레드를 차단하는 모든 작업에 대해 생성됩니다.                                                                                                                                                                                                                                                                                                   |

다음 다이어그램은 RUM 이벤트 계층 구조를 보여줍니다.

{% img src="real_user_monitoring/data_collected/event-hierarchy.png" alt="RUM 이벤트 계층 구조" style="width:50%;" /%}

## 기본 속성 {% #default-attributes-roku %}

RUM은 모든 이벤트에 공통으로 적용되는 속성과 아래 나열된 각 이벤트의 고유 속성을 자동으로 수집합니다. [추가 이벤트][2]를 추적하거나 애플리케이션 모니터링 및 비즈니스 분석 요구 사항에 맞춰 기본 이벤트에 [사용자 지정 속성][2]을 추가하여 사용자 세션 데이터를 보강할 수도 있습니다.

### 공통 핵심 속성 {% #common-core-attributes %}

| 속성 이름   | 유형    | 설명                                                                         |
| ---------------- | ------- | ----------------------------------------------------------------------------------- |
| `date`           | integer | 에포크 기준 이벤트 시작 시각(밀리초 단위)입니다.                                      |
| `type`           | string  | 이벤트 유형입니다(예: `view` 또는 `resource`).                          |
| `service`        | string  | 사용자 세션을 상관시키는 데 사용되는 이 애플리케이션의 [통합 서비스 이름][4]입니다. |
| `application.id` | string  | Datadog 애플리케이션 ID입니다.                                                         |

### 장치 {% #device %}

다음 장치 관련 속성이 Datadog에서 수집한 모든 이벤트에 자동으로 첨부됩니다.

| 속성 이름                       | 유형   | 설명                                                                                             |
| ------------------------------------ | ------ | ------------------------------------------------------------------------------------------------------- |
| `device.type`                        | string | 장치에서 보고한 장치 유형입니다(시스템 User-Agent).                                          |
| `device.brand`                       | string | 장치에서 보고한 장치 브랜드입니다(시스템 User-Agent).                                         |
| `device.model`                       | string | 장치에서 보고한 장치 모델입니다(시스템 User-Agent).                                         |
| `device.name`                        | string | 장치에서 보고한 장치 이름입니다(시스템 User-Agent).                                          |

### 운영 체제 {% #operating-system %}

다음 OS 관련 속성은 Datadog에서 수집한 모든 이벤트에 자동으로 첨부됩니다.

| 속성 이름     | 유형   | 설명                                                         |
| ------------------ | ------ | ------------------------------------------------------------------- |
| `os.name`          | string | 장치에서 보고한 OS 이름입니다(시스템 User-Agent).          |
| `os.version`       | string | 장치에서 보고한 OS 버전입니다(시스템 User-Agent).       |
| `os.version_major` | string | 장치에서 보고한 OS 주 버전입니다(시스템 User-Agent). |

### 지리적 위치 {% #geolocation %}

다음 속성은 IP 주소의 지리적 위치와 관련이 있습니다.

**참고:** 지리적 위치 속성 수집을 중단하려면 [애플리케이션 세부 정보][9]에서 설정을 변경하세요.

| 속성 이름            | 유형   | 설명                                                                                                                               |
| :------------------------ | :----- | :---------------------------------------------------------------------------------------------------------------------------------------- |
| `geo.country`             | string | 국가 이름입니다.                                                                                                                      |
| `geo.country_iso_code`    | string | 국가 ISO 코드입니다(예: 미국의 경우 `US`, 프랑스의 경우 `FR`).                                                     |
| `geo.country_subdivision` | string | 국가의 첫 번째 하위 행정 구역 이름입니다(예: 미국의 `California` 또는 프랑스의 `Sarthe` 데파르트망). |
| `geo.continent_code`      | string | 대륙의 ISO 코드입니다(`EU`, `AS`, `NA`, `AF`, `AN`, `SA` 또는 `OC`).                                                                  |
| `geo.continent`           | string | 대륙 이름입니다(`Europe`, `Australia`, `North America`, `Africa`, `Antarctica`, `South America` 또는 `Oceania`).                    |
| `geo.city`                | string | 도시 이름입니다(예: `San Francisco`, `Paris` 또는 `New York`).                                                              |

### 전역 사용자 속성 {% #global-user-attributes %}

[사용자 정보 추적][5]을 전역으로 활성화하여 모든 RUM 이벤트에 대해 사용자 속성을 수집하고 적용할 수 있습니다.

| 속성 이름 | 유형   | 설명             |
| -------------- | ------ | ----------------------- |
| `user.id`      | string | 사용자의 식별자입니다. |
| `usr.name`     | string | 사용자의 이름입니다.       |
| `usr.email`    | string | 사용자의 이메일입니다.      |

## 이벤트별 속성 {% #event-specific-attributes-roku %}

텔레메트리는 이벤트와 관련된 측정에 사용할 수 있는 정량화 가능한 값입니다. 속성은 분석에서 텔레메트리 값을 분류(그룹화)하는 데 사용되는 정량화할 수 없는 값입니다.

### 세션 속성 {% #session-attributes %}

| 속성 이름 | 유형 | 설명 |
| ------------------------- | ----------- | --------------------------------------------------- |
| `session.action.count`    | number | 이 세션에 대해 수집된 모든 액션의 수입니다.    |
| `session.error.count`     | 숫자      | 이 세션에 대해 수집된 모든 오류의 수입니다.     |
| `session.id`                | 문자열  | 세션의 고유 ID입니다.                                                                                                                                                                                     |
| `session.initial_view.name` | 문자열  | 세션의 초기 보기 이름입니다.                                                                                                                                                                      |
| `session.initial_view.url`  | 문자열  | 세션의 초기 보기 URL입니다.                                                                                                                                                                       |
| `session.ip`                | 문자열  | 인테이크의 TCP 연결에서 추출한 세션의 IP 주소입니다. 이 속성 수집을 중단하려면 [애플리케이션 세부 정보][8]에서 설정을 변경하세요.                                |
| `session.is_active`         | 불리언 | 세션이 현재 활성인지 나타냅니다. 사용자가 애플리케이션 밖으로 이동하거나 브라우저 창을 닫으면 세션이 종료되고, 활동한 지 4시간 또는 활동 없이 15분이 지나면 만료됩니다. |
| `session.last_view.name`    | 문자열  | 세션의 마지막 보기 이름입니다.                                                                                                                                                                         |
| `session.last_view.url`     | 문자열  | 세션의 마지막 보기 URL입니다.                                                                                                                                                                          |
| `session.long_task.count` | 숫자      | 이 세션에 대해 수집된 모든 긴 작업의 수입니다. |
| `session.resource.count`  | 숫자      | 이 세션에 대해 수집된 모든 리소스의 수입니다.  |
| `session.time_spent`      | 숫자 (ns) | 세션에 소요된 시간입니다.                            |
| `session.type`              | 문자열  | 세션 유형입니다(`user`).                                                                                                                                                                                 |
| `session.useragent`         | 문자열  | 장치 정보를 해석하는 시스템 사용자 에이전트 정보입니다.                                                                                                                                                              |
| `session.view.count`      | 숫자      | 이 세션에 대해 수집된 모든 보기의 수입니다.      |

### 보기 속성 {% #view-attributes %}

RUM 액션, 오류, 리소스 및 긴 작업 이벤트에는 수집 시점의 활성 RUM 보기 이벤트에 대한 정보가 포함되어 있습니다.

| 속성                 | 유형        | 설명                                                                  |
| ---------------------- | ----------- | ---------------------------------------------------------------------------- |
| `view.action.count`    | 숫자      | 이 보기에 대해 수집된 모든 액션의 수입니다.                                |
| `view.error.count`     | 숫자      | 이 보기에 대해 수집된 모든 오류의 수입니다.                                 |
| `view.id`      | 문자열 | 이벤트에 해당하는 초기 보기의 고유 ID입니다. |
| `view.is_active`       | 불리언     | 이 이벤트에 해당하는 보기가 활성 상태로 간주되는지 여부를 나타냅니다. |
| `view.long_task.count` | 숫자      | 이 보기에 대해 수집된 모든 긴 작업의 수입니다.                             |
| `view.name`    | 문자열 | 이벤트에 해당하는 보기의 사용자 지정 가능한 이름입니다. |
| `view.resource.count`  | 숫자      | 이 보기에 대해 수집된 모든 리소스의 수입니다.                              |
| `view.time_spent`      | 숫자 (ns) | 이 보기에서 소요된 시간입니다.                                                     |
| `view.url`     | 문자열 | 이벤트에 해당하는 클래스의 정식 이름입니다.   |

### 리소스 속성 {% #resource-attributes %}

| 속성 이름                   | 유형           | 설명                                                                                                                                |
| ------------------------------ | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `resource.connect.duration`    | 숫자 (ns)    | 서버 연결을 설정하는 데 소요된 시간입니다(connectEnd - connectStart).                                                            |
| `resource.dns.duration`        | 숫자 (ns)    | 마지막 요청의 DNS 이름을 확인하는 데 소요된 시간입니다(domainLookupEnd - domainLookupStart).                                               |
| `resource.download.duration`   | 숫자 (ns)    | 응답을 다운로드하는 데 소요된 시간입니다(responseEnd - responseStart).                                                                         |
| `resource.duration`            | 숫자 (ns)    | 리소스 로드에 소요된 전체 시간입니다.                                                                                                    |
| `resource.first_byte.duration` | 숫자 (ns)    | 응답의 첫 번째 바이트를 수신하기까지 대기한 시간입니다(responseStart - RequestStart).                                           |
| `resource.id`              | 문자열 | 리소스의 고유 식별자입니다.                                                          |
| `resource.method`          | 문자열 | HTTP 메서드입니다(예: `POST`, `GET`, `PATCH` 또는 `DELETE`).                         |
| `resource.provider.domain` | 문자열 | 리소스 공급자 도메인입니다.                                                               |
| `resource.provider.name`   | 문자열 | 리소스 공급자 이름입니다. 기본값은 `unknown`입니다.                                           |
| `resource.provider.type`   | 문자열 | 리소스 공급자 유형입니다(예: `first-party`, `cdn`, `ad` 또는 `analytics`).       |
| `resource.redirect.duration`   | 숫자 (ns)    | 후속 HTTP 요청에 소요된 시간입니다(redirectEnd - redirectStart).                                                                      |
| `resource.size`                | 숫자 (bytes) | 리소스 크기입니다.                                                                                                                             |
| `resource.ssl.duration`        | 숫자 (ns)    | TLS 핸드셰이크에 소요된 시간입니다. 마지막 요청이 HTTPS를 통하지 않는 경우 이 속성은 나타나지 않습니다(connectEnd - secureConnectionStart). |
| `resource.status_code`     | 숫자 | 응답 상태 코드입니다.                                                                   |
| `resource.type`            | 문자열 | 수집되는 리소스 유형입니다(예: `xhr`, `image`, `font`, `css` 또는 `js`). |
| `resource.url`             | 문자열 | 리소스 URL입니다.                                                                           |

### 오류 속성 {% #error-attributes %}

프런트엔드 오류는 Real User Monitoring (RUM)을 통해 수집됩니다. 오류 메시지와 스택 트레이스는 사용 가능한 경우 포함됩니다.

| 속성        | 유형   | 설명                                                                       |
| ---------------- | ------ | --------------------------------------------------------------------------------- |
| `error.source`   | 문자열 | 오류가 발생한 곳입니다(예: `webview`, `logger` 또는 `network`). |
| `error.type`     | 문자열 | 오류 유형(또는 경우에 따라 오류 코드)입니다.                                     |
| `error.message`  | 문자열 | 이벤트를 설명하는 간결하고 사람이 읽을 수 있는 한 줄짜리 메시지입니다.                  |
| `error.stack`    | 문자열 | 오류에 대한 스택 트레이스 또는 보완 정보입니다.                     |
| `error.issue_id` | 문자열 | 오류 문제에 대한 고유 식별자입니다.                                        |

### 네트워크 오류 {% #network-errors %}

네트워크 오류에는 실패한 HTTP 요청에 대한 정보가 포함됩니다. 다음 패싯도 수집됩니다.

| 속성                        | 유형   | 설명                                                                           |
| -------------------------------- | ------ | ------------------------------------------------------------------------------------- |
| `error.resource.status_code`     | 숫자 | 응답 상태 코드입니다.                                                             |
| `error.resource.method`          | 문자열 | HTTP 메서드입니다(예: `POST` 또는 `GET`).                                       |
| `error.resource.url`             | 문자열 | 리소스 URL입니다.                                                                     |
| `error.resource.provider.name`   | 문자열 | 리소스 공급자 이름입니다. 기본값은 `unknown`입니다.                                     |
| `error.resource.provider.domain` | 문자열 | 리소스 공급자 도메인입니다.                                                         |
| `error.resource.provider.type`   | 문자열 | 리소스 공급자 유형입니다(예: `first-party`, `cdn`, `ad` 또는 `analytics`). |

### 액션 타이밍 속성 {% #action-timing-attributes %}

| 속성 이름             | 유형        | 설명                                        |
| ------------------------ | ----------- | -------------------------------------------------- |
| `action.error.count`     | 숫자      | 이 액션에 대해 수집된 모든 오류의 수입니다.     |
| `action.id`          | 문자열 | 사용자 액션의 UUID입니다.                                                         |
| `action.loading_time`    | 숫자(ns) | 액션의 로딩 시간입니다.                    |
| `action.long_task.count` | 숫자      | 이 액션에 대해 수집된 모든 긴 작업의 수입니다. |
| `action.name`        | 문자열 | 사용자 액션의 이름입니다.                                                         |
| `action.resource.count`  | 숫자      | 이 액션에 대해 수집된 모든 리소스의 수입니다.  |
| `action.target.name` | string | 사용자가 상호작용한 요소입니다. 자동으로 수집된 액션에만 해당합니다. |
| `action.type`        | 문자열 | 사용자 액션의 유형입니다(예: `tap` 또는 `application_start`).             |

## 데이터 스토리지 {% #data-storage %}

데이터가 Datadog에 업로드되기 전에 채널의 [캐시 디렉터리][6]에 일반 텍스트로 저장되므로, 이 데이터는 다른 애플리케이션에서 읽을 수 없습니다.

**참고**: OS가 언제든지 캐시에서 데이터를 제거할 수 있으며, 드문 경우지만 이로 인해 데이터가 손실될 수 있습니다.

[2]: /ko/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=roku
[4]: /ko/getting_started/tagging/unified_service_tagging/
[5]: /ko/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=roku
[6]: https://developer.roku.com/fr-fr/docs/developer-program/getting-started/architecture/file-system.md#cachefs
[8]: /ko/data_security/real_user_monitoring/#ip-address
[9]: /ko/data_security/real_user_monitoring/#geolocation
