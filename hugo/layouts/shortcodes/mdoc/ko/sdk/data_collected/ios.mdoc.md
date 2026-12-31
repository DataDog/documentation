<!--
This partial contains data collected information for the iOS SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## 개요 {% #overview %}

RUM iOS SDK는 텔레메트리 및 속성이 연결된 이벤트를 생성합니다. 텔레메트리는 이벤트와 관련된 측정에 사용할 수 있는 정량화 가능한 값입니다. 속성은 분석에서 텔레메트리 값을 슬라이스(그룹화)하는 데 사용되는 정량화할 수 없는 값입니다.

모든 RUM 이벤트에는 장치 유형(`device.type`), 사용자 이름(`usr.name`) 및 국가(`geo.country`)와 같은 사용자 정보를 포함한 [기본 속성](#default-attributes-ios)이 모두 있습니다.

[특정 이벤트 유형에 고유한 추가 속성](#event-specific-attributes-ios)이 있습니다. 예를 들어, `view.loading_time` 텔레메트리는 뷰 이벤트와 연결되고, `resource.method` 속성은 리소스 이벤트와 연결됩니다.

| 이벤트 유형 | 보존 | 설명                         |
|------------|-----------|-------------------------------------|
| 세션    | 30일   | 세션은 모바일 애플리케이션에서 실제 사용자의 활동을 나타냅니다. 사용자가 애플리케이션을 실행하면 세션이 시작되며, 사용자가 활성 상태를 유지하는 동안 세션은 계속 활성 상태로 유지됩니다. 사용자 여정 동안 세션의 일부로 생성된 모든 RUM 이벤트는 동일한 `session.id` 속성을 공유합니다. **참고:** 세션은 15분 동안 활동이 없으면 재설정됩니다. OS에 의해 애플리케이션이 종료된 경우, 애플리케이션이 백그라운드에 있는 동안 세션을 재설정할 수 있습니다.|
| 뷰       | 30일   | 뷰는 모바일 애플리케이션의 고유한 화면(또는 화면 세그먼트)을 나타냅니다. 뷰는 `UIViewController` 클래스의 `viewDidAppear(animated:)` 및 `viewDidDisappear(animated:)` 콜백이 호출될 때 시작되고 중지됩니다. 개별 `UIViewControllers`은 별도의 뷰로 분류됩니다. 사용자가 뷰에 머무르는 동안 RUM 이벤트 속성(오류, 리소스, 작업)은 고유한 `view.id`를 통해 뷰에 연결됩니다.                           |
| 리소스   | 15일   | 리소스는 모바일 애플리케이션에서 자사 호스트, API 및 타사 공급자에 대한 네트워크 요청을 나타냅니다. 사용자 세션 중에 생성된 모든 요청은 고유한 `resource.id`를 통해 뷰에 연결됩니다.                                                                       |
| 오류      | 30일   | 오류는 모바일 애플리케이션에서 발생한 예외 또는 충돌을 나타내며, 오류가 발생한 뷰에 연결됩니다.                                                                                                                                                                                        |
| 작업     | 30일   | 작업은 모바일 애플리케이션에서의 사용자 활동(예: 애플리케이션 실행, 탭, 스와이프 또는 뒤로 가기)을 나타냅니다. 각 작업에는 해당 작업이 생성된 뷰에 연결된 고유한 `action.id`가 첨부됩니다. 작업이 추적되는 동안 다음 `100 ms` 내의 다른 작업은 [사용자 지정 작업][1]이 아닌 경우 전송되지 않습니다.                                                                                                                                                 |
| 긴 작업 | 15일 | 긴 작업 이벤트는 애플리케이션에서 지정된 기간 임계값보다 더 오래 메인 스레드를 차단하는 모든 작업에 대해 생성됩니다. |

다음 다이어그램은 RUM 이벤트 계층 구조를 보여줍니다.

{% img src="real_user_monitoring/data_collected/event-hierarchy.png" alt="RUM 이벤트 계층 구조" style="width:50%;" /%}

## 기본 속성 {% #default-attributes-ios %}

기본적으로 RUM은 모든 이벤트에 대한 공통 속성과 아래 나열된 이벤트별 속성을 수집합니다. 애플리케이션 모니터링 및 비즈니스 분석 요구 사항에 따라 기본 이벤트에 [추가 이벤트][2]를 사용하여 사용자 세션 데이터를 보강하도록 선택할 수도 있습니다.

### 공통 핵심 속성 {% #common-core-attributes %}

| 속성 이름   | 유형    | 설명                                                                        |
|------------------|---------|------------------------------------------------------------------------------------|
| `date`           | integer | epoch 기준 이벤트 시작 시각(밀리초 단위)입니다.                                               |
| `type`           | string  | 이벤트 유형입니다(예: `view` 또는 `resource`).                         |
| `service`        | string  | 사용자 세션을 상관시키는 데 사용되는 이 애플리케이션의 [통합 서비스 이름][7]입니다. |
| `application.id` | string  | Datadog 애플리케이션 ID입니다.                                                        |
| `application.name` | string  | Datadog 애플리케이션 이름입니다.                                                        |

### 장치 {% #device %}

다음 장치 관련 속성은 Datadog에서 수집한 모든 이벤트에 자동으로 첨부됩니다.

| 속성 이름                       | 유형   | 설명                                                                                              |
|--------------------------------------|--------|----------------------------------------------------------------------------------------------------------|
| `device.architecture`                | string | 오류를 보고하는 장치의 CPU 아키텍처입니다.                                          |
| `device.battery_level`                | number | 장치의 현재 배터리 잔량(0.0에서 1.0까지)입니다.                                                    |
| `device.brand`                       | string | 장치에서 보고한 장치 브랜드입니다(시스템 User-Agent).                                          |
| `device.brightness_level`             | number | 현재 화면 밝기 수준(0.0에서 1.0까지)입니다.                                                        |
| `device.locale`                      | string | 언어와 지역을 결합한 언어 태그(예: 'en-US')로 표시된 사용자 로캘입니다.                        |
| `device.locales`                     | array (string) | 사용자가 선호하는 시스템 언어를 IETF 언어 태그로 나타낸 순서 있는 목록입니다.                     |
| `device.model`                       | string | 장치에서 보고한 장치 모델입니다(시스템 User-Agent).                                          |
| `device.name`                        | string | 장치에서 보고한 장치 이름입니다(시스템 User-Agent).                                           |
| `device.power_saving_mode`             | Boolean | 장치가 절전 모드인지 여부입니다.                                                             |
| `device.time_zone`                    | string | 장치의 현재 시간대 식별자입니다.                                                               |
| `device.type`                        | string | 장치에서 보고한 장치 유형입니다(시스템 User-Agent).                                           |

**참고**: macOS에서 `device.type` 값은 `desktop`이고, `device.brand` 값은 `Apple`이며, `device.model` 값은 Mac 모델 식별자(예: `MacBookPro18,3`)입니다. `device.battery_level` 및 `device.brightness_level` 속성은 macOS에서 수집되지 않으며, `device.power_saving_mode` 값은 항상 `false`입니다.

### 연결성 {% #connectivity %}

다음 네트워크 관련 속성이 Datadog에서 수집한 리소스 및 오류 이벤트에 자동으로 첨부됩니다.

| 속성 이름                           | 유형   | 설명                                     |
|------------------------------------------|--------|-------------------------------------------------|
| `connectivity.status`                | string | 장치 네트워크 연결 가능 상태(`connected`, `not_connected`, `maybe`)입니다.                           |
| `connectivity.interfaces`            | string | 사용 가능한 네트워크 인터페이스 목록입니다(예: `bluetooth`, `cellular`, `ethernet` 또는 `wifi`). |
| `connectivity.cellular.technology`   | string | 셀룰러 연결에 사용되는 무선 기술의 유형입니다.                                              |
| `connectivity.cellular.carrier_name` | string | SIM 캐리어 이름입니다.                                                                              |

**참고**: `connectivity.cellular` 속성은 macOS에서 수집되지 않습니다.

### 운영 체제 {% #operating-system %}

다음 OS 관련 속성이 Datadog에서 수집한 모든 이벤트에 자동으로 첨부됩니다.

| 속성 이름     | 유형   | 설명                                                               |
|--------------------|--------|---------------------------------------------------------------------------|
| `os.build`         | string | OS 빌드 번호입니다.                                                      |
| `os.name`          | string | 장치에서 보고한 OS 이름입니다(시스템 User-Agent).                |
| `os.version`       | string | 장치에서 보고한 OS 버전입니다(시스템 User-Agent).             |
| `os.version_major` | string | 장치에서 보고한 OS 주요 버전입니다(시스템 User-Agent).       |

**참고**: macOS에서 `os.name`는 `macOS`입니다.

### 지리적 위치 {% #geolocation %}

다음 속성은 IP 주소의 지리적 위치와 관련이 있습니다. Datadog은 수신 연결의 클라이언트 IP 주소를 바탕으로 서버 측에서 이러한 속성을 확인합니다. SDK는 장치의 GPS나 OS 위치에 액세스하지 않습니다.

**참고**: 모바일 네트워크에서는 IP 주소가 장치의 물리적 위치가 아닌 통신사 게이트웨이로 확인됩니다.

**참고:** 지리적 위치 속성 수집을 중단하려면 [애플리케이션 세부 정보][4]에서 설정을 변경하세요.

| 속성 이름                     | 유형   | 설명                                                                                                                               |
|------------------------------------|--------|-------------------------------------------------------------------------------------------------------------------------------------------|
| `geo.country`                      | string | 국가 이름                                                                                                                       |
| `geo.country_iso_code`             | string | 국가 ISO 코드(예: 미국의 경우 `US`, 프랑스의 경우 `FR`).                                                  |
| `geo.country_subdivision`          | string | 국가의 첫 번째 하위 행정 구역 이름(예: 미국의 `California` 또는 프랑스의 `Sarthe` 데파르트망). |
| `geo.continent_code`               | string | 대륙 ISO 코드(`EU`, `AS`, `NA`, `AF`, `AN`, `SA`, `OC`).                                                                     |
| `geo.continent`                    | string | 대륙 이름(`Europe`, `Australia`, `North America`, `Africa`, `Antarctica`, `South America`, `Oceania`).                        |
| `geo.city`                         | string | 도시 이름(예: `San Francisco`, `Paris` 또는 `New York`).                                                                                       |

### 전역 사용자 속성 {% #global-user-attributes %}

[사용자 정보 추적][3]을 전역으로 활성화하여 모든 RUM 이벤트에 대해 사용자 속성을 수집하고 적용할 수 있습니다.

| 속성 이름 | 유형   | 설명             |
|----------------|--------|-------------------------|
| `usr.id`      | string | 사용자의 식별자입니다. |
| `usr.name`     | string | 사용자의 이름입니다.       |
| `usr.email`    | string | 사용자의 이메일입니다.      |

### 계정 속성 {% #account-attributes %}

[계정 정보 추적][3]을 전역으로 활성화하여 조직, 작업 공간 또는 테넌트와 같은 계정을 모든 RUM 이벤트와 연결할 수 있습니다.

| 속성 이름 | 유형   | 설명                                                 |
|----------------|--------|-------------------------------------------------------------|
| `account.id`   | string | 계정의 식별자입니다.                                  |
| `account.name` | string | RUM UI에 기본적으로 표시되는 계정 이름입니다.    |

## 이벤트별 속성 {% #event-specific-attributes-ios %}

### 세션 속성 {% #session-attributes %}

| 속성                    | 유형        | 설명                                         |
|---------------------------|-------------|-----------------------------------------------------|
| `session.action.count`    | number      | 이 세션에 대해 수집된 모든 액션의 수입니다.    |
| `session.error.count`     | number      | 이 세션에 대해 수집된 모든 오류의 수입니다.     |
| `session.long_task.count` | number      | 이 세션에 대해 수집된 모든 긴 작업의 수입니다. |
| `session.has_replay` | Boolean | 사용자 경험을 시각적으로 재생할 수 있도록 캡처된 Session Replay 녹화가 세션에 첨부되어 있는지 여부를 나타냅니다. |
| `session.id`                 | string | 세션의 고유 ID입니다.                                                  |
| `session.initial_view.url`   | string | 세션의 초기 보기 URL입니다.                                     |
| `session.initial_view.name` | string | 세션의 초기 보기 이름입니다.                                    |
| `session.ip`                 | string | 인테이크의 TCP 연결에서 추출한 세션의 IP 주소입니다. 이 속성 수집을 중단하려면 [애플리케이션 세부 정보][5]에서 설정을 변경하세요. |
| `session.is_active`          | Boolean | 세션이 현재 활성인지 나타냅니다. 사용자가 애플리케이션 밖으로 이동하거나 브라우저 창을 닫으면 세션이 종료되고, 활동한 지 4시간 또는 활동 없이 15분이 지나면 만료됩니다.                               |
| `session.last_view.url`      | string | 세션의 마지막 보기 URL입니다.                                        |
| `session.last_view.name`     | string | 세션의 마지막 보기 이름입니다.                                       |
| `session.resource.count`  | number      | 이 세션에 대해 수집된 모든 리소스의 수입니다.  |
| `session.time_spent`      | number (ns) | 세션에 소요된 시간입니다.                            |
| `session.type`               | string | 세션 유형(`user`)입니다.                                              |
| `session.useragent`          | string | 장치 정보를 해석하는 시스템 사용자 에이전트 정보입니다.                            |
| `session.view.count`      | number      | 이 세션에 대해 수집된 모든 보기의 수입니다.      |

### 보기 속성 {% #view-attributes %}

RUM 액션, 오류, 리소스 및 긴 작업 이벤트에는 수집 당시 활성 RUM 보기 이벤트에 대한 정보가 포함되어 있습니다.

| 속성                | 유형        | 설명                                                                  |
|-----------------------|-------------|------------------------------------------------------------------------------|
| `view.action.count`   | number      | 이 보기에 대해 수집된 모든 액션의 수입니다.                                |
| `view.error.count`    | number      | 이 보기에 대해 수집된 모든 오류의 수입니다.                                 |
| `view.is_active`      | Boolean     | 이 이벤트에 해당하는 보기가 활성 상태로 간주되는지 나타냅니다. |
| `view.id`      | string | 이벤트에 해당하는 초기 보기의 고유 ID입니다.  |
| `view.loading_time` | number (ns) | addViewLoadingTime(overwrite:) 호출로 설정된 보기 로드에 걸린 시간입니다. |
| `view.long_task.count`        | number      | 이 보기에 대해 수집된 모든 긴 작업의 수입니다.                     |
| `view.interaction_to_next_view_time` | number (ns) | 이전 보기에서의 마지막 사용자 상호작용과 이(현재) 보기의 시작 사이의 시간입니다. |
| `view.memory_average` | number (bytes) | 이 보기가 화면에 있는 동안 수집된 성공적인 전체 프로세스 메모리 샘플의 정확한 산술 평균입니다. |
| `view.memory_max` | number (bytes) | 이 보기가 화면에 있는 동안 수집된 가장 큰 성공적인 전체 프로세스 메모리 샘플입니다. |
| `view.name`    | string | 이벤트에 해당하는 보기의 사용자 지정 가능한 이름입니다.       |
| `view.network_settled_time` | number (ns) | 보기가 시작될 때 보기가 완전히 시작되는 데 걸린 시간입니다. |
| `view.resource.count` | number      | 이 보기에 대해 수집된 모든 리소스의 수입니다.                              |
| `view.time_spent`     | number (ns) | 이 보기에 소요된 시간입니다.                                                     |
| `view.url`     | string | 이벤트에 해당하는 `UIViewController` 클래스의 URL입니다. |

#### 보기 메모리 수집 {% #view-memory-collection %}

iOS SDK는 `phys_footprint` 값을 프로세스의 `task_vm_info` 구조에서 읽습니다. 이 값은 앱의 물리적 메모리 사용량을 측정합니다.

각 보기는 성공적으로 수집된 샘플의 정확한 누적 평균과 최댓값을 추적합니다. 계산은 보기가 시작될 때 재설정되므로 이전 보기에서 이월된 이동 평균이 아닌 해당 보기에서 수집된 샘플만 반영합니다.

기본적으로 SDK는 500ms(`.average`)마다 메모리를 샘플링합니다. [`vitalsUpdateFrequency`][8]을 사용해 빈도를 변경하거나(100ms마다 `.frequent` 또는 1s마다 `.rare`) 설정값을 `nil`로 지정해 바이탈 수집을 비활성화합니다. SDK가 `task_vm_info` 값을 읽을 수 없는 경우 오류를 보고하지 않고 해당 샘플을 건너뜁니다.

### 보기 접근성 속성 {% #view-accessibility-attributes %}

접근성 속성 수집은 기본적으로 비활성화되어 있습니다. 이를 활성화하려면 `RUMConfiguration`에서 `collectAccessibility`의 값을 `true` 값으로 설정합니다.

```swift
var config = RUM.Configuration(applicationID: "<APPLICATION_ID>")
config.collectAccessibility = true
RUM.enable(with: config)
```

수집이 활성화된 후 각 보기에 대해 다음 속성이 수집됩니다. 플랫폼에서 지원되지 않는 속성은 이벤트에서 생략됩니다.

| 속성 | 유형 | 설명 |
|---|---|---|
| `view.accessibility.text_size` | string | 사용자가 선호하는 텍스트 크기 범주입니다(예: `UICTContentSizeCategoryM`). |
| `view.accessibility.screen_reader_enabled` | 부울 | VoiceOver 활성화 여부. |
| `view.accessibility.bold_text_enabled` | 부울 | 시스템 전체 굵은 텍스트 설정 활성화 여부. |
| `view.accessibility.reduce_transparency_enabled` | 부울 | 시스템 전체 투명도 줄이기 설정 활성화 여부. |
| `view.accessibility.reduce_motion_enabled` | 부울 | 시스템 전체 동작 줄이기 설정 활성화 여부. |
| `view.accessibility.button_shapes_enabled` | 부울 | 버튼 모양 활성화 여부. |
| `view.accessibility.invert_colors_enabled` | 부울 | 색상 반전 활성화 여부. |
| `view.accessibility.increase_contrast_enabled` | 부울 | 시스템 전체 대비 증가 설정 활성화 여부. |
| `view.accessibility.assistive_switch_enabled` | 부울 | 스위치 제어 활성화 여부. |
| `view.accessibility.assistive_touch_enabled` | 부울 | AssistiveTouch 활성화 여부. |
| `view.accessibility.video_autoplay_enabled` | 부울 | 동영상 자동 재생 활성화 여부. |
| `view.accessibility.closed_captioning_enabled` | 부울 | 미디어 재생 시 청각 장애인용 자막 활성화 여부. |
| `view.accessibility.mono_audio_enabled` | 부울 | 모노 오디오 활성화 여부. |
| `view.accessibility.shake_to_undo_enabled` | 부울 | 흔들어서 실행 취소 제스처 활성화 여부. |
| `view.accessibility.reduced_animations_enabled` | 부울 | 사용자가 애니메이션 줄이기 또는 크로스페이드 전환을 선호하는지 여부. |
| `view.accessibility.should_differentiate_without_color` | 부울 | 시스템이 색상에만 의존하지 않고 인터페이스 요소를 구분하는지 여부. |
| `view.accessibility.grayscale_enabled` | 부울 | 회색조 디스플레이 모드 활성화 여부. |
| `view.accessibility.single_app_mode_enabled` | 부울 | 사용법 유도를 통해 장치가 단일 앱으로 잠겨 있는지 여부. |
| `view.accessibility.on_off_switch_labels_enabled` | 부울 | 켜기/끄기 스위치 레이블 활성화 여부. |
| `view.accessibility.speak_screen_enabled` | 부울 | 화면 말하기 기능 활성화 여부. |
| `view.accessibility.speak_selection_enabled` | 부울 | 선택 항목 말하기 기능 활성화 여부. |
| `view.accessibility.rtl_enabled` | 부울 | 오른쪽에서 왼쪽으로의 레이아웃 방향이 활성화되어 있는지 여부. |

**참고**: macOS에서는 `increase_contrast_enabled`, `should_differentiate_without_color`, `reduce_transparency_enabled`, `reduce_motion_enabled`, `invert_colors_enabled`, `screen_reader_enabled`, `assistive_switch_enabled` 및 `rtl_enabled`만 수집됩니다. 다른 접근성 속성은 전송되지 않습니다.

### 리소스 속성 {% #resource-attributes %}

| 속성                         | 유형           | 설명                                                                                     |
|--------------------------------|----------------|-------------------------------------------------------------------------------------------------|
| `resource.connect.duration`    | 숫자(ns)    | 서버에 연결을 설정하는 데 소요된 시간입니다(connectEnd - connectStart).                  |
| `resource.dns.duration`        | 숫자(ns)    | 마지막 요청의 DNS 이름을 확인하는 데 소요된 시간입니다(domainLookupEnd - domainLookupStart).     |
| `resource.download.duration`   | 숫자(ns)    | 응답을 다운로드하는 데 소요된 시간입니다(responseEnd - responseStart).                               |
| `resource.duration`            | 숫자         | 리소스 로드에 소요된 전체 시간입니다.                                                         |
| `resource.first_byte.duration` | 숫자(ns)    | 응답의 첫 번째 바이트가 수신될 때까지 대기한 시간입니다(responseStart - requestStart). |
| `resource.id`              | 문자열 | 리소스의 고유 식별자입니다.                                                       |
| `resource.method`          | 문자열 | HTTP 메서드입니다(예: `POST`, `GET`, `PATCH` 또는 `DELETE`).                       |
| `resource.provider.name`   | 문자열 | 리소스 공급자 이름입니다. 기본값은 `unknown`입니다.                                        |
| `resource.provider.domain` | 문자열 | 리소스 공급자 도메인입니다.                                                            |
| `resource.provider.type`   | 문자열 | 리소스 공급자 유형입니다(예: `first-party`, `cdn`, `ad` 또는 `analytics`).        |
| `resource.redirect.duration`   | 숫자(ns)    | 후속 HTTP 요청에 소요된 시간입니다(redirectEnd - redirectStart).                            |
| `resource.size`                | 숫자(바이트) | 리소스 크기입니다.                                                                        |
| `resource.ssl.duration`        | 숫자(ns)    | TLS 핸드셰이크에 소요된 시간입니다.                                                               |
| `resource.status_code`     | 숫자 | 응답 상태 코드입니다.                                                                |
| `resource.type`            | 문자열 | 수집되는 리소스 유형(예: `xhr`, `image`, `font`, `css` 또는 `js`)입니다. |
| `resource.url`             | 문자열 | 리소스 URL입니다.                                                                        |

### 오류 속성 {% #error-attributes %}

프런트엔드 오류는 Real User Monitoring (RUM)을 통해 수집됩니다. 오류 메시지와 스택 트레이스는 사용 가능한 경우 포함됩니다.

| 속성        | 유형   | 설명                                                                      |
|------------------|--------|----------------------------------------------------------------------------------|
| `error.source`   | 문자열 | 오류가 발생한 곳(예: `webview`, `logger` 또는 `network`)입니다. |
| `error.type`     | 문자열 | 오류 유형(또는 경우에 따라 오류 코드)입니다.                                    |
| `error.message`  | 문자열 | 이벤트를 설명하는 간결하고 사람이 읽을 수 있는 한 줄 메시지입니다.                |
| `error.stack`    | 문자열 | 오류에 대한 스택 트레이스 또는 보완 정보입니다.                    |
| `error.issue_id` | 문자열 | 오류에 대한 스택 트레이스 또는 보완 정보입니다. |
| `error.category` | 문자열 | 오류 유형에 대한 상위 수준 그룹화입니다. 가능한 값은 `App Hang`, `Exception`, `Watchdog Termination`, `Memory Warning` 또는 `Network`입니다. |
| `error.file` | 문자열 | Error Tracking에서 발견된 문제가 발생한 파일입니다. |
| `error.is_crash` | 부울 | 오류로 인해 애플리케이션이 비정상 종료되었는지 여부를 나타냅니다. |
| `freeze.duration` | int64 | 메인 스레드 정지 기간(나노초 단위)입니다. 이는 App Hangs에 대해서만 지원됩니다. |

### 네트워크 오류 {% #network-errors %}

네트워크 오류에는 실패한 HTTP 요청에 대한 정보가 포함됩니다. 다음 패싯도 수집됩니다.

| 속성                        | 유형   | 설명                                                                       |
|----------------------------------|--------|-----------------------------------------------------------------------------------|
| `error.resource.status_code`     | 숫자 | 응답 상태 코드입니다.                                                         |
| `error.resource.method`          | 문자열 | HTTP 메서드입니다(예: `POST` 또는 `GET`).                                      |
| `error.resource.url`             | 문자열 | 리소스 URL입니다.                                                                 |
| `error.resource.provider.name`   | 문자열 | 리소스 공급자 이름입니다. 기본값은 `unknown`입니다.                                 |
| `error.resource.provider.domain` | 문자열 | 리소스 공급자 도메인입니다.                                                     |
| `error.resource.provider.type`   | 문자열 | 리소스 공급자 유형입니다(예: `first-party`, `cdn`, `ad` 또는 `analytics`). |

### 액션 속성 {% #action-attributes %}

| 속성                  | 유형        | 설명                                   |
|-------------------------|-------------|-----------------------------------------------|
| `action.error.count`    | 숫자      | 이 액션에서 발생한 모든 오류의 수입니다.    |
| `action.id`          | 문자열 | 사용자 액션의 UUID입니다.                                                        |
| `action.loading_time`   | 숫자(ns) | 액션의 로딩 시간입니다.               |
| `action.long_task.count`        | 숫자      | 이 액션에 대해 수집된 모든 긴 작업의 수입니다. |
| `action.name`        | 문자열 | 사용자 액션의 이름입니다.                                                        |
| `action.resource.count` | 숫자      | 이 액션에서 발생한 모든 리소스의 수입니다. |
| `action.target.name` | string | 사용자가 상호작용한 요소입니다. 자동으로 수집된 액션에만 해당합니다. |
| `action.type`        | 문자열 | 사용자 액션의 유형입니다(예: `tap` 또는 `application_start`).                           |

## 데이터 저장소 {% #data-storage %}

데이터는 Datadog에 업로드되기 전에 장치에 설치된 다른 앱에서 읽을 수 없는 [애플리케이션 샌드박스][6]의 캐시 디렉터리(`Library/Caches`)에 일반 텍스트로 저장됩니다.

[1]: /ko/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=ios#manually-track-actions-and-send-custom-events
[2]: /ko/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=ios
[3]: /ko/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=ios
[4]: /ko/data_security/real_user_monitoring/#geolocation
[5]: /ko/data_security/real_user_monitoring/#ip-address
[6]: https://support.apple.com/guide/security/security-of-runtime-process-sec15bfe098e/web
[7]: /ko/getting_started/tagging/unified_service_tagging/
[8]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=ios#rum-configuration
