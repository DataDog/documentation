## 자동 리소스 수집 {% #automated-resource-collection %}

[Datadog Tracking HTTP Client][1] 패키지를 사용하여 뷰에서 리소스 및 HTTP 호출의 자동 추적을 활성화하세요.

패키지를 `pubspec.yaml`에 추가하고 초기화 파일에 다음을 추가하세요.

```dart
final configuration = DatadogConfiguration(
  // configuration
  firstPartyHosts: ['example.com'],
)..enableHttpTracking()
```

**참고**: Datadog Tracking HTTP Client는 [`HttpOverrides.global`][2]을 수정합니다. 자체 사용자 지정 `HttpOverrides`을 사용하는 경우 [`DatadogHttpOverrides`][3]에서 상속해야 할 수도 있습니다. 이 경우 `enableHttpTracking`을 호출할 필요가 없습니다. `datadog_tracking_http_client` >= 1.3 버전은 `HttpOverrides.current`의 값을 확인하고 이를 클라이언트 생성에 사용하므로, Datadog을 초기화하기 전에 `HttpOverrides.global`만 초기화하면 됩니다.

Datadog [분산 추적][4]을 활성화하려면 구성 객체의 `DatadogConfiguration.firstPartyHosts` 속성을 분산 추적을 지원하는 도메인으로 설정하세요. `DatadogRumConfiguration`에서 `traceSampleRate`을 설정하여 분산 추적의 샘플링 비율을 수정할 수도 있습니다.

- `firstPartyHosts` 와일드카드는 허용되지 않지만, 지정된 도메인의 모든 하위 도메인과 일치합니다. 예를 들어, `api.example.com`는 `staging.api.example.com` 및 `prod.api.example.com`과 일치하지만 `news.example.com`와는 일치하지 않습니다.
- `DatadogRumConfiguration.traceSampleRate` 기본 샘플링 비율을 20%로 설정합니다. 모든 리소스 요청이 전체 분산 추적을 생성하도록 하려면 이 값을 `100.0`로 설정하세요.

앱이 백그라운드 아이솔레이트에서 네트워크 호출을 실행하는 경우, 해당 아이솔레이트에서 `attachToBackgroundIsolate`을 호출하여 해당 리소스를 자동으로 계속 추적하세요. `http` 또는 Dio와 같이 Tracking HTTP Client 이외의 패키지는 백그라운드 아이솔레이트에서 다시 초기화해야 합니다. 자세한 내용은 [백그라운드 아이솔레이트에서 추적][5]을 참조하세요.

### 자동으로 추적되는 리소스에 사용자 지정 속성 추가 {% #add-custom-attributes-to-automatically-tracked-resources %}

`datadog_tracking_http_client`에 의해 추적되는 리소스의 경우, `DatadogTrackingHttpClientListener`을 구현하여 개별 RUM 리소스 이벤트에 사용자 지정 속성을 첨부하세요. SDK를 초기화하기 전에 리스너를 `enableHttpTracking(clientListener: ...)`에 전달하세요.

`requestStarted` 및 `responseFinished` 콜백은 각 리소스에 대해 동일한 변경 가능한 `userAttributes` 맵을 수신합니다. 두 콜백 중 하나에서 속성을 추가하거나 업데이트합니다. `responseFinished` 이후에 남은 속성만 해당 리소스에 대해 Datadog으로 전송됩니다.

```dart
import 'dart:io';

import 'package:datadog_tracking_http_client/datadog_tracking_http_client.dart';

class ResourceAttributesListener implements DatadogTrackingHttpClientListener {
  @override
  void requestStarted({
    required Object resourceKey,
    required HttpClientRequest request,
    required Map<String, Object?> userAttributes,
  }) {
    userAttributes['request_host'] = request.uri.host;
  }

  @override
  void responseFinished({
    required Object resourceKey,
    required HttpClientResponse response,
    required Map<String, Object?> userAttributes,
    Object? error,
  }) {
    userAttributes['response_status'] = response.statusCode;
  }
}

// Add the listener to your configuration before initializing the SDK.
configuration.enableHttpTracking(
  clientListener: ResourceAttributesListener(),
);
```

### 리소스 헤더 캡처 {% #capture-resource-headers %}

리소스를 자동으로 추적할 때 `DatadogRumConfiguration`에서 `trackResourceHeaders`을 설정하면 RUM 리소스의 HTTP 요청 및 응답 헤더를 캡처할 수 있습니다. 이 옵션은 모든 Datadog HTTP 추적 클라이언트(Tracking HTTP Client, `DatadogClient`, Dio Interceptor 및 GQL Link)에 적용되지만, gRPC Interceptor에는 적용되지 않습니다. 이 옵션은 기본적으로 비활성화되어 있습니다.

캡처된 헤더는 RUM 리소스 이벤트의 `resource.request.headers` 및 `resource.response.headers` 아래에 표시됩니다. RUM 탐색기에서 쿼리할 수 있습니다.

```dart
DatadogRumConfiguration(
  applicationId: '<rum-application-id>',
  trackResourceHeaders: ResourceHeadersExtractor(),
)
```

인수를 지정하지 않으면 `ResourceHeadersExtractor`을 사용해 미리 정의된 안전한 헤더 세트를 캡처합니다.

| 방향 | 헤더 |
|-----------|---------|
| 요청 | `cache-control`, `content-type` |
| 응답 | `age`, `cache-control`, `content-encoding`, `content-length`, `content-type`, `etag`, `expires`, `server-timing`, `vary`, `x-cache` |

기본값 외에 추가 헤더를 캡처하려면 `captureHeaders`을 통해 전달하세요. 기본값을 건너뛰려면 `includeDefaults: false`을 설정하세요.

```dart
DatadogRumConfiguration(
  applicationId: '<rum-application-id>',
  trackResourceHeaders: ResourceHeadersExtractor(
    captureHeaders: ['x-request-id', 'x-custom-header'],
  ),
)
```

{% alert level="info" %}
토큰 및 API 키와 같은 민감한 헤더는 명시적으로 나열하더라도 자동으로 필터링됩니다.
{% /alert %}

### 다른 패키지의 리소스 추적 {% #track-resources-from-other-packages %}

Flutter에서는 [Datadog Tracking HTTP Client][1]로 대부분의 일반적인 네트워크 호출을 추적할 수 있지만, Datadog은 gRPC, GraphQL 및 Dio를 포함한 특정 네트워킹 라이브러리와 통합하기 위한 패키지를 제공합니다. 이러한 라이브러리에 대한 자세한 내용은 [Flutter 통합 라이브러리][6]를 참조하세요.

### 자사 호스트 확인 {% #check-first-party-hosts %}

특정 호스트가 자사 호스트인지 확인하려면 `isFirstPartyHost`을 사용하세요.

```dart
var host = 'example.com';
if (DatadogSdk.instance.isFirstPartyHost(host)) {
  print('$host is a first party host.');
}
```

## 수동 리소스 수집 {% #manual-resource-collection %}

리소스를 자동으로 추적하는 것 외에도 [다음 방법][7]을 사용하여 네트워크 요청이나 타사 공급자 API와 같은 특정 사용자 지정 리소스를 추적할 수 있습니다.

- `DatadogSdk.instance.rum?.startResource`
- `DatadogSdk.instance.rum?.stopResource`
- `DatadogSdk.instance.rum?.stopResourceWithError`
- `DatadogSdk.instance.rum?.stopResourceWithErrorInfo`

개별 리소스에 사용자 지정 속성을 연결하려면 `startResource` 또는 `stopResource`에 속성 맵을 전달하세요. 속성은 선택적 위치 인수입니다. `stopResource`의 경우, 속성 맵 앞에 리소스 크기를 전달하거나 알 수 없는 경우 `null`을 전달하세요.

예를 들면 다음과 같습니다.

```dart
// in your network client:

DatadogSdk.instance.rum?.startResource(
    "resource-key",
    RumHttpMethod.get,
    url,
    {'image_source': 'catalog'},
);

// Later

DatadogSdk.instance.rum?.stopResource(
    "resource-key",
    200,
    RumResourceType.image,
    null,
    {'cache_hit': false},
);
```

두 호출에서 `resourceKey`에 사용하는 `String` 값은 Flutter Datadog SDK가 리소스의 시작과 완료를 일치시킬 수 있도록 해당 리소스에 대해 고유해야 합니다. 요청이 실패하면 대신 `stopResourceWithErrorInfo`을 사용하세요.

리소스에 대해 수집된 속성은 [수집된 데이터][8]를 참조하세요.

[1]: https://pub.dev/packages/datadog_tracking_http_client
[2]: https://api.flutter.dev/flutter/dart-io/HttpOverrides/current.html
[3]: https://pub.dev/documentation/datadog_tracking_http_client/latest/datadog_tracking_http_client/DatadogTrackingHttpOverrides-class.html
[4]: /ko/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=flutter
[5]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=flutter#tracking-from-background-isolates
[6]: /ko/real_user_monitoring/setup/additional_plugins/?platform=flutter
[7]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/
[8]: /ko/real_user_monitoring/setup/data_collected/?platform=flutter
