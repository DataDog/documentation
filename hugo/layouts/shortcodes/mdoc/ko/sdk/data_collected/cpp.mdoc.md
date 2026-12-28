<!--
This partial contains data collected information for the C++ SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

##  개요 {% #overview %}

RUM C++ SDK는 연결된 속성을 가진 이벤트를 생성합니다. 정량화 가능한 속성은 이벤트와 관련된 측정에 사용할 수 있으며, 정량화할 수 없는 속성은 분석에서 텔레메트리를 분할(그룹화)하는 데 사용할 수 있습니다.

모든 RUM 이벤트에는 장치 유형(`device.type`)과 이름(`usr.name`) 및 국가(`geo.country`)와 같은 사용자 정보를 비롯한 [기본 속성](#default-attributes-cpp)이 모두 포함됩니다. [이벤트별 속성](#event-specific-attributes-cpp)도 있습니다. [사용자 지정 속성을 추가][1]하여 세션 데이터를 더욱 풍부하게 만들 수 있습니다.

## 이벤트 {% #events %}

| 이벤트 유형 | 보존 | 설명 |
|------------|-----------|-------------|
| 세션    | 30일   | 세션은 애플리케이션에서의 연속적인 사용 기간을 나타냅니다. 세션은 `StartView()`을 처음 호출할 때 시작되며 애플리케이션이 사용되는 동안 활성 상태를 유지합니다. 세션 중에 생성된 모든 RUM 이벤트는 동일한 `session.id`을 공유합니다. **참고:** 세션은 15분 동안 활동이 없으면 재설정되고 4시간 동안 지속적으로 활동하면 만료됩니다. |
| 뷰       | 30일   | 뷰는 `StartView()` 및 `StopView()`를 사용하여 수동으로 추적되는 논리적 화면 또는 장면을 나타냅니다. 뷰가 활성화된 동안 생성된 모든 이벤트(오류, 리소스 및 작업)는 고유한 `view.id`을 통해 해당 뷰에 연결됩니다. |
| 리소스   | 15일   | 리소스는 `StartResource()` 및 `StopResource()`을 사용하여 수동으로 추적되는 네트워크 요청을 나타냅니다. 리소스는 활성 뷰와 연결됩니다. |
| 오류      | 30일   | 오류는 애플리케이션의 예외 또는 문제를 나타내며, `AddError()`을 사용하여 보고되거나 비정상 종료로 자동 캡처됩니다. 오류는 활성 뷰에 연결됩니다. |
| 작업     | 30일   | 작업은 중요한 애플리케이션 또는 사용자 이벤트를 나타내며, 순간적인 이벤트의 경우 `AddAction()`으로, 지속적인 이벤트의 경우 `StartAction()` 및 `StopAction()`로 추적됩니다. 작업은 활성 뷰에 연결됩니다. |

다음 다이어그램은 RUM 이벤트 계층 구조를 보여줍니다.

{% img src="real_user_monitoring/data_collected/event-hierarchy.png" alt="RUM 이벤트 계층 구조" style="width:50%;" /%}

## 기본 속성 {% #default-attributes-cpp %}

기본적으로 RUM은 모든 이벤트에 대한 공통 속성과 아래 나열된 이벤트별 속성을 수집합니다. [사용자 지정 속성을 추가][1]하여 세션 데이터를 더욱 풍부하게 만들 수 있습니다.

### 공통 핵심 속성 {% #common-core-attributes %}

| 속성 이름     | 유형    | 설명 |
|--------------------|---------|-------------|
| `application.id`   | string  | RUM 애플리케이션 ID입니다. |
| `application.name` | string  | RUM 애플리케이션 이름입니다. |
| `date`             | integer | 에포크 기준 이벤트 시작 시각(밀리초 단위)입니다. |
| `service`          | string  | 이 애플리케이션의 [통합 서비스 이름][2]입니다. |
| `env`              | string  | 환경 태그입니다(예: `production` 또는 `staging`). |
| `version`          | string  | `SetVersion()`으로 설정된 애플리케이션 버전입니다. |
| `type`             | string  | 이벤트 유형입니다(예: `view` 또는 `error`). |

### 운영 체제 {% #operating-system %}

다음 OS 관련 속성은 Datadog에서 수집하는 모든 이벤트에 자동으로 첨부됩니다.

| 속성 이름      | 유형   | 설명 |
|---------------------|--------|-------------|
| `os.name`           | string | 시스템에서 보고한 OS 이름입니다(예: `Windows`, `macOS` 또는 `Linux`). |
| `os.version`        | string | OS 버전 문자열입니다(예: `10.0.22631`, `14.2.1`). |
| `os.version_major`  | string | 메이저 버전 구성 요소입니다(예: `10`, `14`, `22`). |
| `os.build`          | string | OS 빌드 식별자입니다(예: `22631.6491`, `23C71`). 사용할 수 없는 경우 생략됩니다. |

### 장치 {% #device %}

다음 장치 관련 속성은 Datadog에서 수집하는 모든 이벤트에 자동으로 첨부됩니다.

| 속성 이름        | 유형   | 설명 |
|-----------------------|--------|-------------|
| `device.type`         | string | 장치 유형입니다(예: `desktop`). |
| `device.name`         | string | 장치 이름입니다(예: `MacBookPro`, `Latitude 7420`). |
| `device.model`        | string | 장치 모델 식별자입니다(예: `MacBookPro16,1`). |
| `device.brand`        | string | 장치 브랜드 또는 제조업체입니다(예: `Apple`, `Dell Inc.`). |
| `device.architecture` | string | CPU 아키텍처입니다(예: `x86_64`, `arm64`). |
| `device.locale`       | string | 언어 태그로서의 시스템 로캘입니다(예: `en-US`, `fr-FR`). |
| `device.time_zone`    | string | IANA 시간대 식별자입니다(예: `America/New_York`, `Europe/Berlin`). |

### 지리적 위치 {% #geolocation %}

다음 속성은 IP 주소의 지리적 위치와 관련이 있습니다. Datadog은 수집 연결 시 클라이언트 IP 주소로부터 서버 측에서 이러한 속성을 확인합니다. SDK는 장치의 GPS 또는 OS 위치에 액세스하지 않습니다.

**참고:** 지리적 위치 속성 수집을 중단하려면 [애플리케이션 세부 정보][4]에서 설정을 변경하세요.

| 속성 이름             | 유형   | 설명 |
|----------------------------|--------|-------------|
| `geo.country`              | string | 국가 이름입니다. |
| `geo.country_iso_code`     | string | 국가의 ISO 코드입니다(예: 미국의 경우 `US`, 프랑스의 경우 `FR`). |
| `geo.country_subdivision`  | string | 국가의 1차 행정 구역 이름입니다(예: 미국의 경우 `California`). |
| `geo.continent_code`       | string | 대륙의 ISO 코드입니다(`EU`, `AS`, `NA`, `AF`, `AN`, `SA`, `OC`). |
| `geo.continent`            | string | 대륙 이름입니다(`Europe`, `Australia`, `North America`, `Africa`, `Antarctica`, `South America`, `Oceania`). |
| `geo.city`                 | string | 도시 이름입니다(예: `San Francisco`, `Paris` 또는 `New York`). |

### 전역 사용자 속성 {% #global-user-attributes %}

[사용자 정보 추적][5]을 전역으로 활성화하여 모든 RUM 이벤트에 대해 사용자 속성을 수집하고 적용할 수 있습니다.

| 속성 이름 | 유형   | 설명 |
|----------------|--------|-------------|
| `usr.id`       | string | 사용자의 식별자입니다. |
| `usr.name`     | string | 사용자의 이름입니다. |
| `usr.email`    | string | 사용자의 이메일입니다. |

### 계정 속성 {% #account-attributes %}

[계정 정보 추적][5]을 전역으로 활성화하여 계정(조직, 작업 공간, 테넌트 등)을 현재 세션과 연결할 수 있습니다.

| 속성 이름 | 유형   | 설명 |
|----------------|--------|-------------|
| `acc.id`       | string | 계정의 식별자입니다. |
| `acc.name`     | string | 계정의 이름입니다. |

## 이벤트별 속성 {% #event-specific-attributes-cpp %}

### 세션 {% #session %}

| 속성              | 유형        | 설명 |
|------------------------|-------------|-------------|
| `session.id`           | string      | 세션의 고유 ID입니다. |
| `session.type`         | string      | 세션 유형(`user`)입니다. |
| `session.is_active`    | Boolean     | 세션이 활성 상태인지 여부를 나타냅니다. 15분 동안 활동이 없거나 활동이 지속된 지 4시간이 지나면 세션은 종료됩니다. |
| `session.ip`           | string      | 인테이크의 TCP 연결에서 추출한 세션의 IP 주소입니다. 이 속성 수집을 중단하려면 [애플리케이션 세부 정보][6]에서 설정을 변경하세요. |
| `session.time_spent`   | number (ns) | 세션에 소요된 시간입니다. |
| `session.view.count`   | number      | 이 세션에 대해 수집된 모든 뷰의 수입니다. |
| `session.action.count` | number      | 이 세션에 대해 수집된 모든 액션의 수입니다. |
| `session.error.count`  | number      | 이 세션에 대해 수집된 모든 오류의 수입니다. |
| `session.resource.count` | number    | 이 세션에 대해 수집된 모든 리소스의 수입니다. |
| `session.initial_view.name` | string | 세션의 초기 보기 이름입니다. |
| `session.initial_view.url`  | string | 세션의 초기 뷰 URL입니다. |
| `session.last_view.name`    | string | 세션의 마지막 뷰 이름입니다. |
| `session.last_view.url`     | string | 세션의 마지막 뷰 URL입니다. |

### 뷰 {% #view %}

| 속성 이름          | 유형        | 설명 |
|-------------------------|-------------|-------------|
| `view.id`               | string      | 뷰의 고유 식별자입니다. |
| `view.name`             | string      | `StartView()`에 제공된 이름입니다. |
| `view.url`              | string      | 네이티브 애플리케이션의 경우 `view.name`와 동일합니다. |
| `view.time_spent`       | number (ns) | 뷰에 소요된 시간입니다. |
| `view.is_active`        | Boolean     | 뷰가 활성 상태인지 여부를 나타냅니다. |
| `view.error.count`      | number      | 이 뷰에서 생성된 오류의 수입니다. |
| `view.action.count`     | number      | 이 뷰에서 생성된 액션의 수입니다. |
| `view.resource.count`   | number      | 이 뷰에서 추적된 리소스의 수입니다. |

### 리소스 {% #resource %}

| 속성 이름           | 유형        | 설명 |
|--------------------------|-------------|-------------|
| `resource.id`            | string      | 리소스에 대한 고유 식별자입니다. |
| `resource.type`          | string      | 수집 중인 리소스 유형입니다(예: `native`, `image`, `fetch`, `xhr`, `css` 또는 `js`). |
| `resource.method`        | string      | HTTP 메서드입니다(예: `GET`, `POST`, `PUT` 또는 `DELETE`). |
| `resource.url`           | string      | 리소스 URL입니다. |
| `resource.status_code`   | number      | HTTP 응답 상태 코드입니다. |
| `resource.duration`      | number (ns) | 리소스 로드에 소요된 시간입니다. |
| `resource.size`          | number (bytes) | 바이트 단위의 응답 본문 크기입니다. |

### 오류 {% #error %}

프런트엔드 오류는 Real User Monitoring(RUM)을 통해 수집됩니다. 오류 메시지와 스택 트레이스는 사용 가능한 경우 포함됩니다.

| 속성 이름   | 유형    | 설명 |
|------------------|---------|-------------|
| `error.source`   | string  | 오류가 발생한 곳(예: `source`, `network` 또는 `custom`)입니다. |
| `error.type`     | string  | `AddError()`에 제공된 오류 유형 또는 종류 문자열입니다. |
| `error.message`  | string  | 이벤트를 설명하는 간결하고 사람이 읽을 수 있는 한 줄 메시지입니다. |
| `error.stack`    | string  | 스택 트레이스 또는 오류에 대한 보완 정보입니다. |
| `error.category` | string  | 오류 유형에 대한 상위 수준 그룹화입니다. 가능한 값: `Exception`, `Network`. |
| `error.is_crash` | Boolean | `true` 오류로 인해 애플리케이션이 충돌한 경우에 해당합니다. |

#### 네트워크 오류 {% #network-errors %}

네트워크 오류에는 실패한 HTTP 요청에 대한 정보가 포함됩니다. 다음 패싯도 수집됩니다.

| 속성                       | 유형   | 설명 |
|---------------------------------|--------|-------------|
| `error.resource.status_code`    | number | 응답 상태 코드입니다. |
| `error.resource.method`         | string | HTTP 메서드입니다(예: `POST` 또는 `GET`). |
| `error.resource.url`            | string | 리소스 URL입니다. |

### 액션 {% #action %}

| 속성 이름          | 유형        | 설명 |
|-------------------------|-------------|-------------|
| `action.id`             | string      | 액션의 고유 식별자입니다. |
| `action.type`           | string      | 액션 유형입니다(예: `tap`, `click`, `scroll`, `swipe` 또는 `custom`). |
| `action.target.name`    | string      | `AddAction()` 또는 `StartAction()`에 제공된 이름입니다. |
| `action.loading_time`   | number (ns) | 액션 지속 시간입니다. |
| `action.error.count`    | number      | 이 액션이 활성 상태인 동안 발생한 오류 수입니다. |
| `action.resource.count` | number      | 이 액션이 활성 상태인 동안 추적된 리소스 수입니다. |

## 데이터 저장소 {% #data-storage %}

SDK는 이벤트를 Datadog에 업로드하기 전에 디스크에 저장합니다. 이벤트는 애플리케이션을 다시 시작해도 유지되므로 예기치 않은 종료 전에 수집된 데이터는 다음 실행 시 전송됩니다. SDK는 디스크 사용량을 자동으로 관리하며 제한에 도달하면 가장 오래된 이벤트를 삭제합니다. 저장 위치는 `CoreConfig`에서 `SetApplicationStoragePath()`을 통해 구성할 수 있습니다. 자세한 내용은 [이벤트 저장 위치][3]를 참조하세요.

[1]: /ko/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=cpp
[2]: /ko/getting_started/tagging/unified_service_tagging/
[3]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=cpp#application-storage-path
[4]: /ko/data_security/real_user_monitoring/#geolocation
[5]: /ko/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=cpp
[6]: /ko/data_security/real_user_monitoring/#ip-address
