<!--
This partial contains data collected information for the Android SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## 개요 {% #overview %}

RUM Android SDK는 연결된 속성을 가진 이벤트를 생성합니다. 이러한 속성 중 일부는 정량화 가능한 값을 가지며 이벤트와 관련된 측정에 사용될 수 있는 반면, 다른 속성은 분석에서 텔레메트리 값을 분류(그룹화)하는 데 사용되는 정량화할 수 없는 값입니다.

모든 RUM 이벤트에는 장치 유형(`device.type`), 사용자 이름(`usr.name`과 국가(`geo.country`) 등의 사용자 정보를 비롯한 [기본 속성](#default-attributes-android)이 모두 포함됩니다.

추가로 [특정 이벤트 유형에 고유한 속성](#event-specific-attributes-android)이 있습니다. 예를 들어 `view.time_spent` 속성은 '뷰' 이벤트와 관련이 있고 `resource.method` 속성은 '리소스' 이벤트와 관련이 있습니다.

| 이벤트 유형     | 보존 | 설명     |
|----------------|-----------|-------------------|
| 세션  | 30일   | 세션은 모바일 애플리케이션에서 실제 사용자의 활동을 나타냅니다. 세션은 사용자가 애플리케이션을 실행할 때 시작되며, 사용자가 활성 상태를 유지하는 동안 세션은 계속 유지됩니다. 사용자 여정 동안 세션의 일부로 생성된 모든 RUM 이벤트는 동일한 `session.id` 속성을 공유합니다. **참고:** 세션은 15분 동안 활동이 없으면 재설정됩니다. OS에 의해 애플리케이션이 종료된 경우, 애플리케이션이 백그라운드에 있는 동안 세션을 재설정할 수 있습니다. |
| 뷰     | 30일   | 뷰는 모바일 애플리케이션의 고유한 화면(또는 화면 세그먼트)을 나타냅니다. 뷰는 `ActivityLifecycleCallbacks` 인터페이스를 통해 `onActivityResumed` 및 `onActivityPaused` 콜백이 호출될 때 시작되고 중지됩니다. 각 발생은 별도의 뷰로 분류됩니다. 사용자가 뷰에 머무르는 동안 RUM 이벤트 속성(오류, 리소스 및 작업)은 고유한 `view.id`과 함께 뷰에 첨부됩니다.                     |
| 리소스  | 15일   | 리소스는 모바일 애플리케이션에서 자사 호스트, API 및 타사 공급자에 대한 네트워크 요청을 나타냅니다. 사용자 세션 중에 생성된 모든 요청은 고유한 `resource.id`와 함께 뷰에 첨부됩니다.                                                                                           |
| 오류     | 30일   | 오류는 모바일 애플리케이션에서 발생한 예외 또는 충돌을 나타내며, 발생한 뷰에 연결됩니다.                                                                                                                                            |
| 작업    | 30일   | 작업은 모바일 애플리케이션에서의 사용자 활동(애플리케이션 실행, 탭, 스와이프 또는 뒤로 가기 등)을 나타냅니다. 각 작업은 해당 작업이 생성된 뷰에도 첨부되는 고유한 `action.id`와 함께 첨부됩니다. 작업이 추적되는 동안 다음 `100 ms` 내의 다른 작업은 [사용자 지정 작업][1]이 아닌 경우 전송되지 않습니다.                                                                                                                                             |
| Long Task | 15일 | Long Task 이벤트는 애플리케이션에서 지정된 기간 임계값을 초과하여 메인 스레드를 차단하는 모든 작업에 대해 생성됩니다. |

다음 다이어그램은 RUM 이벤트 계층 구조를 보여줍니다.

{% img src="real_user_monitoring/data_collected/event-hierarchy.png" alt="RUM 이벤트 계층 구조" style="width:50%;" /%}

## 기본 속성 {% #default-attributes-android %}

RUM은 모든 이벤트의 공통 속성과 아래 나열된 각 이벤트에 고유한 속성을 [자동으로][2] 수집합니다. 또한 [추가 이벤트][3]를 추적하거나 애플리케이션 모니터링 및 비즈니스 분석 요구 사항에 맞는 기본 이벤트에 [사용자 지정 속성을 추가][4]하여 사용자 세션 데이터를 보강할 수도 있습니다.

### 공통 핵심 속성 {% #common-core-attributes %}

| 속성 이름   | 유형   | 설명                 |
|------------------|--------|-----------------------------|
| `application.id` | string | Datadog 애플리케이션 ID입니다. |
| `application.name` | string | Datadog 애플리케이션 이름입니다. |
| `date` | integer  | 에포크 기준 이벤트 시작 시각(밀리초 단위)입니다. |
| `service` | string | 사용자 세션을 연관시키는 데 사용되는 이 애플리케이션의 [통합 서비스 이름][5]입니다. |
| `type`     | string | 이벤트 유형입니다(예: `view` 또는 `resource`).             |

### 장치 {% #device %}

다음 장치 관련 속성은 Datadog에서 수집한 모든 이벤트에 자동으로 첨부됩니다:

| 속성 이름                           | 유형   | 설명                                     |
|------------------------------------------|--------|-------------------------------------------------|
| `device.architecture` | string | 오류를 보고하는 장치의 CPU 아키텍처입니다. |
| `device.brand`  | string | 장치에서 보고한 장치 브랜드입니다(시스템 User-Agent).  |
| `device.model`   | string | 장치에서 보고한 장치 모델입니다(시스템 User-Agent).    |
| `device.name` | string | 장치에서 보고한 장치 이름입니다(시스템 User-Agent).  |
| `device.type`       | string | 장치에서 보고한 장치 유형입니다(시스템 User-Agent).      |

### 연결성 {% #connectivity %}

다음 네트워크 관련 속성은 Datadog에서 수집한 리소스 및 오류 이벤트에 자동으로 첨부됩니다.

| 속성 이름                           | 유형   | 설명                                     |
|------------------------------------------|--------|-------------------------------------------------|
| `connectivity.cellular.carrier_name` | string | SIM 통신사 이름입니다. |
| `connectivity.cellular.technology` | string | 셀룰러 연결에 사용되는 무선 기술의 유형입니다. |
| `connectivity.interfaces` | string | 사용 가능한 네트워크 인터페이스 목록입니다(예: `bluetooth`, `cellular`, `ethernet` 또는 `wifi`). |
| `connectivity.status` | string | 장치 네트워크 연결 가능 상태입니다(`connected`, `not connected` 또는 `maybe`). |

### 운영 체제 {% #operating-system %}

다음 OS 관련 속성은 Datadog에서 수집한 모든 이벤트에 자동으로 첨부됩니다.

| 속성 이름                           | 유형   | 설명                                     |
|------------------------------------------|--------|-------------------------------------------------|
| `os.name`       | string | 장치에서 보고한 OS 이름입니다(시스템 User-Agent).       |
| `os.version`  | string | 장치에서 보고한 OS 버전입니다(시스템 User-Agent).  |
| `os.version_major`   | string | 장치에서 보고한 OS 주 버전입니다(시스템 User-Agent).   |

### 지리적 위치 {% #geolocation %}

다음 속성은 IP 주소의 지리적 위치와 관련이 있습니다. Datadog은 수집 연결에 사용된 클라이언트 IP 주소를 바탕으로 서버 측에서 이러한 속성을 확인합니다. SDK는 장치의 GPS나 OS 위치에 액세스하지 않습니다.

**참고**: 모바일 네트워크에서 IP 주소는 장치의 물리적 위치가 아닌 통신사의 게이트웨이로 확인됩니다.

**참고:** 지리적 위치 속성 수집을 중단하려면 [애플리케이션 세부 정보][6]에서 설정을 변경하세요.

| 속성 이름                              | 유형   | 설명                                                                                                                          |
|:--------------------------------------------|:-------|:-------------------------------------------------------------------------------------------------------------------------------------|
| `geo.country`         | string | 국가 이름입니다.                                                                                                                 |
| `geo.country_iso_code`     | string | 국가의 ISO 코드입니다(예: 미국의 경우 `US`, 프랑스의 경우 `FR`).                                                  |
| `geo.country_subdivision`     | string | 국가의 첫 번째 하위 행정 구역 이름입니다(예: 미국의 `California` 또는 프랑스의 `Sarthe` 데파르트망). |
| `geo.continent_code`       | string | 대륙의 ISO 코드입니다(`EU`, `AS`, `NA`, `AF`, `AN`, `SA` 또는 `OC`).                                                                 |
| `geo.continent`       | string | 대륙 이름입니다(`Europe`, `Australia`, `North America`, `Africa`, `Antarctica`, `South America` 또는 `Oceania`).                    |
| `geo.city`            | string | 도시 이름입니다(예: `San Francisco`, `Paris` 또는 `New York`).                                                                                   |

### 전역 사용자 속성 {% #global-user-attributes %}

[사용자 정보 추적][7]을 전역으로 활성화하여 모든 RUM 이벤트에 대해 사용자 속성을 수집하고 적용할 수 있습니다.

| 속성 이름   | 유형   | 설명                 |
|------------------|--------|-----------------------------|
| `usr.email` | string | 사용자의 이메일입니다. |
| `usr.id`     | string | 사용자의 식별자입니다. |
| `usr.name` | string | 사용자의 이름입니다. |

### 계정 속성 {% #account-attributes %}

[계정 정보 추적][7]을 전역으로 활성화하여 조직, 작업 공간, 테넌트와 같은 계정을 모든 RUM 이벤트와 연결할 수 있습니다.

| 속성 이름 | 유형   | 설명                                                 |
|----------------|--------|-------------------------------------------------------------|
| `account.id`   | string | 계정의 식별자입니다.                                  |
| `account.name` | string | RUM UI에 기본적으로 표시되는 계정 이름입니다.    |

## 이벤트별 속성 {% #event-specific-attributes-android %}

텔레메트리는 이벤트와 관련된 측정에 사용할 수 있는 정량화 가능한 값입니다. 속성은 분석에서 텔레메트리 값을 슬라이스(그룹화)하는 데 사용되는 정량화할 수 없는 값입니다.

### 세션 속성 {% #session-attributes %}

| 속성  | 유형   | 설명                |
|------------|--------|----------------------------|
| `session.action.count`      | number      | 이 세션에 대해 수집된 모든 액션의 수입니다. |
| `session.error.count`      | number      | 이 세션에 대해 수집된 모든 오류의 수입니다.  |
| `session.has_replay` | Boolean | 사용자 경험을 시각적으로 재생하기 위해 캡처된 Session Replay 녹화가 세션에 첨부되어 있는지 나타냅니다. |
| `session.id` | string | 세션의 고유 ID입니다. |
| `session.ip` | string | 인테이크의 TCP 연결에서 추출한 세션의 IP 주소입니다. 이 속성의 수집을 중단하려면 [애플리케이션 세부 정보][8]에서 설정을 변경하세요. |
| `session.is_active` | Boolean | 세션이 현재 활성인지 나타냅니다. 사용자가 애플리케이션을 벗어나거나 애플리케이션을 닫으면 세션이 종료되고, 활동이 4시간 지속되거나 비활성 상태가 15분 지속되면 만료됩니다. |
| `session.initial_view.name` | string | 세션의 초기 보기 이름입니다. |
| `session.initial_view.url` | string | 세션의 초기 보기 URL입니다. |
| `session.last_view.url` | string | 세션의 마지막 보기 URL입니다. |
| `session.last_view.name` | string | 세션의 마지막 보기 이름입니다. |
| `session.long_task.count`      | number      | 이 세션에 대해 수집된 모든 긴 작업의 수입니다.  |
| `session.resource.count`         | number      | 이 세션에 대해 수집된 모든 리소스의 수입니다. |
| `session.type` | string | 세션 유형입니다(`user`). |
| `session.time_spent` | number (ns) | 세션에 소요된 시간입니다. |
| `session.view.count`        | number      | 이 세션에 대해 수집된 모든 뷰의 수입니다. |
| `session.useragent` | string | 장치 정보를 해석하는 시스템 사용자 에이전트 정보입니다. |

### 뷰 속성 {% #view-attributes %}

RUM 액션, 오류, 리소스 및 긴 작업 이벤트에는 수집 당시 활성 RUM 뷰 이벤트에 대한 정보가 포함되어 있습니다.

| 속성                              | 유형        | 설명                                                                                          |
|----------------------------------------|-------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `view.action.count`      | number      | 이 뷰에 대해 수집된 모든 액션의 수입니다.                                        |
| `view.error.count`            | number      | 이 뷰에 대해 수집된 모든 오류의 수입니다.                                    |
| `view.id`                      | string | 이벤트에 해당하는 초기 뷰의 고유 ID입니다.                                                                      |
| `view.interaction_to_next_view_time` | number (ns) | 이전 뷰의 마지막 사용자 상호 작용과 이(현재) 뷰 시작 사이의 시간입니다. |
| `view.is_active`      |    Boolean   | 이 이벤트에 해당하는 뷰가 활성 상태로 간주되는지 나타냅니다.            |
| `view.loading_time` | number (ns) | `addViewLoadingTime(override:)` 호출에 의해 설정된 뷰 로드에 걸린 시간입니다. |
| `view.long_task.count`        | number      | 이 뷰에 대해 수집된 모든 긴 작업의 수입니다.                                |
| `view.memory_average` | number (bytes) | 이 뷰가 포그라운드에 있는 동안 수집된 성공적인 전체 프로세스 상주 메모리 샘플의 정확한 산술 평균입니다. |
| `view.memory_max` | number (bytes) | 이 뷰가 포그라운드에 있는 동안 성공적으로 수집된 전체 프로세스 상주 메모리 샘플 중 가장 큰 값입니다. |
| `view.name` | string | 이벤트에 해당하는 뷰의 사용자 지정 가능한 이름입니다. |
| `view.network_settled_time` | number (ns) | 뷰 시작 시 시작된 모든 관련 네트워크 호출과 함께 뷰가 완전히 로드되는 데 걸린 시간입니다. |
| `view.resource.count`         | number      | 이 뷰에 대해 수집된 모든 리소스의 수입니다.                                 |
| `view.time_spent`                             | number (ns) | 이 뷰에서 보낸 시간입니다.                                    |
| `view.url`                     | string | 이벤트에 해당하는 클래스의 정식 이름입니다.                                                           |

#### 뷰 메모리 수집 {% #view-memory-collection %}

Android SDK는 `/proc/self/status`에서 `VmRSS` 값을 읽습니다. 이 값은 전체 애플리케이션 프로세스의 상주 메모리를 측정합니다. 여기에는 네이티브 메모리, Java 가상 머신(JVM) 또는 Android 런타임(ART) 힙, 상주 공유 페이지가 포함됩니다.

각 뷰는 성공적으로 수집된 샘플의 정확한 누적 평균과 최댓값을 추적합니다. 계산은 뷰가 시작될 때 재설정되므로 이전 뷰에서 이월된 이동 평균이 아닌 해당 뷰 중에 수집된 샘플만 반영합니다.

기본적으로 SDK는 뷰가 포그라운드에 있는 동안 500 ms(`VitalsUpdateFrequency.AVERAGE`)마다 메모리를 샘플링합니다. [`RumConfiguration.setVitalsUpdateFrequency`][11]을 사용하여 빈도를 변경하거나 `VitalsUpdateFrequency.NEVER`을 사용하여 수집을 비활성화하세요. SDK가 `/proc/self/status`을 읽을 수 없는 경우 오류를 보고하지 않고 해당 샘플을 건너뜁니다.

### 뷰 접근성 속성 {% #view-accessibility-attributes %}

접근성 속성 수집은 기본적으로 비활성화되어 있습니다. 이를 활성화하려면 사용 중인 `RumConfiguration.Builder`에서 `collectAccessibility(true)`을 호출합니다.

```kotlin
val rumConfig = RumConfiguration.Builder("<APPLICATION_ID>")
    .collectAccessibility(true)
    .build()
```

수집이 활성화된 후 각 뷰에 대해 다음 속성이 수집됩니다. 플랫폼에서 지원되지 않는 속성은 이벤트에서 생략됩니다.

| 속성 | 유형 | 설명 |
|---|---|---|
| `view.accessibility.text_size` | number | 기본값(`1.0`) 대비 배율로 표시된 사용자의 선호 텍스트 크기입니다. `1.0`보다 큰 값은 텍스트 크기를 늘리고, `1.0`보다 작은 값은 텍스트 크기를 줄입니다. |
| `view.accessibility.screen_reader_enabled` | Boolean | TalkBack이 활성화되었는지 여부입니다. |
| `view.accessibility.invert_colors_enabled` | Boolean | 색상 반전이 활성화되었는지 여부입니다. |
| `view.accessibility.assistive_switch_enabled` | Boolean | Switch Access가 활성화되었는지 여부입니다. |
| `view.accessibility.closed_captioning_enabled` | Boolean | 미디어 재생에 자막이 활성화되었는지 여부입니다. |
| `view.accessibility.mono_audio_enabled` | Boolean | 모노 오디오가 활성화되었는지 여부입니다. |
| `view.accessibility.reduced_animations_enabled` | Boolean | 사용자가 애니메이션 줄이기를 선호하는지 여부입니다(시스템 애니메이터 기간 배율은 `0`임). |
| `view.accessibility.single_app_mode_enabled` | Boolean | Screen Pinning을 통해 장치가 단일 앱으로 잠겨 있는지 여부입니다. |
| `view.accessibility.speak_selection_enabled` | Boolean | Select to Speak가 활성화되었는지 여부입니다. |
| `view.accessibility.rtl_enabled` | Boolean | 오른쪽에서 왼쪽으로의 레이아웃 방향이 활성화되었는지 여부입니다. |

### 리소스 속성 {% #resource-attributes %}

| 속성                              | 유형           | 설명                                                                                                                               |
|----------------------------------------|----------------|-------------------------------------------------------------------------------------------------------------------------------------------|
| `resource.connect.duration`    | number (ns)    | 서버 연결을 설정하는 데 소요된 시간(connectEnd - connectStart)입니다.                                                            |
| `resource.dns.duration`        | number (ns)    | 마지막 요청의 DNS 이름을 확인하는 데 소요된 시간(domainLookupEnd - domainLookupStart)입니다.                                               |
| `resource.download.duration`   | 숫자 (ns)    | 응답을 다운로드하는 데 소요된 시간(responseEnd - responseStart)입니다.                                                                         |
| `resource.duration`            | 숫자 (ns)        | 리소스 로드에 소요된 전체 시간입니다.                                                                                                   |
| `resource.first_byte.duration` | 숫자 (ns)    | 응답의 첫 번째 바이트를 수신할 때까지 대기한 시간(responseStart - requestStart)입니다.                                           |
| `resource.id`                | 문자열 |  리소스의 고유 식별자입니다.      |
| `resource.method`                | 문자열 | HTTP 메서드입니다(예: `POST`, `GET`, `PATCH` 또는 `DELETE`).           |
| `resource.provider.domain`      | 문자열 | 리소스 공급자 도메인입니다.                                            |
| `resource.provider.name`      | 문자열 | 리소스 공급자 이름입니다. 기본값은 `unknown`입니다.                     |
| `resource.provider.type`  | 문자열 | 리소스 공급자 유형입니다(예: `first-party`, `cdn`, `ad` 또는 `analytics`).              |
| `resource.redirect.duration`   | 숫자 (ns)    | 후속 HTTP 요청에 소요된 시간입니다(redirectEnd - redirectStart).                                                                      |
| `resource.size`                | 숫자 (bytes) | 리소스 크기입니다.                                                                                                                            |
| `resource.ssl.duration`        | 숫자 (ns)    | TLS 핸드셰이크에 소요된 시간입니다. 마지막 요청이 HTTPS를 통하지 않는 경우 이 속성은 나타나지 않습니다(connectEnd - secureConnectionStart). |
| `resource.status_code`             | 숫자 | 응답 상태 코드입니다.                                                               |
| `resource.type`                | 문자열 | 수집 중인 리소스 유형입니다(예: `xhr`, `image`, `font`, `css` 또는 `js`).          |
| `resource.url`              | 문자열 | 리소스 URL입니다.                                             |

### 오류 속성 {% #error-attributes %}

프런트엔드 오류는 Real User Monitoring (RUM)을 통해 수집됩니다. 오류 메시지와 스택 트레이스는 사용 가능한 경우 포함됩니다.

| 속성       | 유형   | 설명                                                       |
|-----------------|--------|-------------------------------------------------------------------|
| `error.source`  | 문자열 | 오류가 발생한 곳입니다(예: `webview`, `logger` 또는 `network`).     |
| `error.type`    | 문자열 | 오류 유형(또는 경우에 따라 오류 코드)입니다.                   |
| `error.message` | 문자열 | 이벤트를 설명하는 간결하고 사람이 읽을 수 있는 한 줄짜리 메시지입니다. |
| `error.stack`   | 문자열 | 오류에 대한 스택 트레이스 또는 보완 정보입니다.     |
| `error.issue_id`   | 문자열 | 오류 문제에 대한 고유 식별자입니다.     |
| `error.category` | 문자열 | 오류 유형에 대한 상위 수준 그룹화입니다. 가능한 값은 `ANR` 또는 `Exception` |입니다.
| `error.file` | 문자열 | Error Tracking 문제에서 오류가 발생한 파일입니다. |
| `error.is_crash` | 부울 | 오류로 인해 애플리케이션이 중단되었는지 여부를 나타냅니다. |

### 네트워크 오류 {% #network-errors %}

네트워크 오류에는 실패한 HTTP 요청에 대한 정보가 포함됩니다. 다음 패싯도 수집됩니다.

| 속성                      | 유형   | 설명                                                                             |
|--------------------------------|--------|-----------------------------------------------------------------------------------------|
| `error.resource.status_code`             | 숫자 | 응답 상태 코드입니다.                                                               |
| `error.resource.method`                | 문자열 | HTTP 메서드입니다(예: `POST` 또는 `GET`).           |
| `error.resource.url`                     | 문자열 | 리소스 URL입니다.                                                                       |
| `error.resource.provider.name`      | 문자열 | 리소스 공급자 이름입니다. 기본값은 `unknown`입니다.                                            |
| `error.resource.provider.domain`      | 문자열 | 리소스 공급자 도메인입니다.                                            |
| `error.resource.provider.type`      | 문자열 | 리소스 공급자 유형입니다(예: `first-party`, `cdn`, `ad` 또는 `analytics`).                                            |

### 액션 타이밍 속성 {% #action-timing-attributes %}

| 속성    | 유형   | 설명              |
|--------------|--------|--------------------------|
| `action.loading_time` | 숫자 (ns) | 액션의 로딩 시간입니다. |
| `action.long_task.count`        | 숫자      | 이 액션에 대해 수집된 모든 긴 작업의 수입니다. |
| `action.resource.count`         | 숫자      | 이 액션에 대해 수집된 모든 리소스의 수입니다. |
| `action.error.count`      | 숫자      | 이 액션에 대해 수집된 모든 오류의 수입니다. |

### 액션 속성 {% #action-attributes %}

| 속성    | 유형   | 설명              |
|--------------|--------|--------------------------|
| `action.id` | 문자열 | 사용자 액션의 UUID입니다. |
| `action.type` | 문자열 | 사용자 액션의 유형입니다(예: `tap` 또는 `application_start`). |
| `action.name` | 문자열 | 사용자 액션의 이름입니다. |
| `action.target.name` | string | 사용자가 상호작용한 요소입니다. 자동으로 수집된 액션에만 해당합니다. |

## 데이터 저장 {% #data-storage %}

데이터가 Datadog에 업로드되기 전에 애플리케이션의 캐시 디렉터리에 평문으로 저장됩니다. 이 캐시 폴더는 [Android의 애플리케이션 샌드박스][9]에 의해 보호되므로 대부분의 장치에서 이 데이터는 다른 애플리케이션이 읽을 수 없습니다. 하지만 모바일 장치가 루팅되었거나 누군가가 Linux 커널을 조작하는 경우 저장된 데이터를 읽을 수 있게 될 수 있습니다.

## 데이터 업로드 {% #data-upload %}

RUM Android SDK를 사용하면 사용자 대역폭에 미치는 영향을 고려하면서 필요한 데이터를 Datadog으로 전송할 수 있습니다. Datadog SDK는 다음과 같이 이벤트를 일괄 처리하고 업로드합니다.

- *이벤트가 수집되면*, Datadog SDK는 압축되지 않은 이벤트를 태그-길이-값(TLV) 인코딩 형식으로 배치 파일에 추가합니다.
-  *업로드* 시(배치가 '닫힌' 것으로 간주될 때), Datadog SDK는 다음을 수행합니다.
  - 배치를 읽고 이벤트를 추출합니다.
  - RUM에서 중복된 뷰 이벤트를 삭제합니다(다른 트랙에서는 최적화 없음).
  - 각 트랙에 특정한 페이로드를 빌드합니다.
  - 페이로드를 압축하고 전송합니다.

## Direct Boot 모드 지원 {% #direct-boot-mode-support %}

**참고:** 애플리케이션이 [Direct Boot 모드][10]를 지원하는 경우, 장치가 잠금 해제되기 전까지는 자격 증명 암호화 저장소에 액세스할 수 없으므로 해당 시점 이전의 데이터는 캡처되지 않습니다.

[1]: /ko/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=android#manually-track-actions-and-send-custom-events
[2]: /ko/real_user_monitoring/setup/enable_rum/track_navigation/?platform=android#automatically-track-views
[3]: /ko/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=android
[4]: /ko/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=android#add-global-attributes
[5]: /ko/getting_started/tagging/unified_service_tagging/
[6]: /ko/data_security/real_user_monitoring/#geolocation
[7]: /ko/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=android
[8]: /ko/data_security/real_user_monitoring/#ip-address
[9]: https://source.android.com/security/app-sandbox
[10]: https://developer.android.com/training/articles/direct-boot
[11]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters
