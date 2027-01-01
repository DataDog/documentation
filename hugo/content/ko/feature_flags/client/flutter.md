---
description: OpenFeature를 사용하여 Dart 및 Flutter 애플리케이션용 Datadog Feature Flags를 설정합니다.
further_reading:
- link: /feature_flags/client/
  tag: 설명서
  text: 클라이언트 측 Feature Flags
- link: /real_user_monitoring/application_monitoring/flutter/
  tag: 설명서
  text: 플러터 모니터링
- link: https://github.com/DataDog/dd-sdk-flutter/tree/develop/packages/datadog_flags
  tag: Source Code
  text: datadog_flags 소스 코드
- link: https://github.com/DataDog/dd-sdk-flutter/tree/develop/packages/datadog_flags_flutter
  tag: 소스 코드
  text: datadog_flags_flutter 소스 코드
title: Dart 및 Flutter Feature Flags
---
## 개요 {#overview}

[OpenFeature Dart 클라이언트 SDK][2]를 사용하여 Dart 및 Flutter 애플리케이션에서 Datadog 기능 플래그를 평가합니다. `datadog_flags`에서는 `DatadogProvider`을 제공합니다. 공급자는 미리 계산된 할당을 가져오고, 플래그를 로컬에서 평가하며, 노출 및 평가 텔레메트리를 Datadog으로 전송합니다.

Flutter 애플리케이션은 공급자를 직접 사용할 수 있습니다. `datadog_flags_flutter`에서 `DatadogRumHook`를 등록하여 성공적인 평가를 활성 RUM 뷰에 연결합니다.

OpenFeature는 권장되는 애플리케이션 API입니다. 기존 애플리케이션의 경우 [레거시 API에서 마이그레이션](#migrate-from-the-legacy-api)을 참조하세요.

## 설치 {#installation}

이 통합에는 다음이 필요합니다:

- `datadog_flags` 1.2.0 이상(또는 Flutter와 RUM의 경우 `datadog_flags_flutter` 1.2.0 이상).
- Dart 3.10 이상.
- `openfeature_dart_client_sdk` 0.0.1.
- Flutter 애플리케이션의 경우, Flutter 3.38.1 이상이 필요합니다.

독립형 Dart 또는 Flutter 사용을 위해 `datadog_flags` 및 OpenFeature 클라이언트 SDK를 설치합니다.

{{< tabs >}}
{{% tab "Dart" %}}
{{< code-block lang="bash" >}}
dart pub add datadog_flags:^1.2.0 openfeature_dart_client_sdk:^0.0.1
{{< /code-block >}}
{{% /tab %}}

{{% tab "Flutter" %}}
{{< code-block lang="bash" >}}
flutter pub add datadog_flags:^1.2.0 openfeature_dart_client_sdk:^0.0.1
{{< /code-block >}}
{{% /tab %}}
{{< /tabs >}}

RUM을 사용하는 Flutter의 경우 대신 Flutter 통합을 설치합니다.

{{< code-block lang="bash" >}}
flutter pub add datadog_flags_flutter:^1.2.0 datadog_flutter_plugin openfeature_dart_client_sdk:^0.0.1
{{< /code-block >}}

`datadog_flags_flutter`는 `datadog_flutter_plugin` 버전 3.4.0부터 4.x까지 지원합니다. `datadog_flags`에서 공급자 및 구성 유형을 내보냅니다.

## Dart 설정 {#dart-setup}

애플리케이션 시작 시 공급자를 한 번 구성합니다. 대상에 대한 할당을 로드하려면 공급자를 등록하기 전에 평가 컨텍스트를 설정합니다. 클라이언트 토큰을 생성하려면 [클라이언트 토큰][1]을 참조하세요.

{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Dart 및 Flutter Feature Flags는 선택한 <a href="/getting_started/site">Datadog 사이트</a>({{< region-param key="dd_site_name" >}}).</div>{{< /site-region >}}

```dart
import 'package:datadog_flags/datadog_flags.dart';
import 'package:openfeature_dart_client_sdk/openfeature_dart_client_sdk.dart';

final api = OpenFeatureAPI.instance;
await api.setEvaluationContextAndWait(
  EvaluationContext(
    targetingKey: 'user-123',
    attributes: {
      'companyId': 'company-456',
      'plan': 'enterprise',
    },
  ),
);

final configuration = DatadogFlagsConfiguration(
  initializationTimeout: const Duration(seconds: 2),
  datadogConfig: const DatadogFlagsConfig(
    clientToken: '<CLIENT_TOKEN>',
    env: '<ENV_NAME>',
    site: DatadogFlagsSite.{{< region-param key="dd_datacenter_lowercase" code="true" >}},
    service: '<SERVICE_NAME>',
    version: '<APP_VERSION>',
  ),
);
final provider = DatadogProvider.fromConfiguration(configuration);

final client = api.getClient();
client.addHandler(ProviderEventType.ready, (_) {
  // Reevaluate flags and update the UI after readiness or recovery.
});

try {
  await api.setProviderAndWait(provider);
} on OpenFeatureException {
  // Continue startup with matching cached assignments or defaults.
}

final enabled = client.getBooleanValue('checkout.enabled', false);
```

실시간 할당을 사용하려면 `clientToken`, `env`, `site` 세 가지가 필요합니다. Datadog 조직과 일치하는 사이트를 사용합니다. `applicationId`, `service`, `version`은 모두 선택적 텔레메트리 필드입니다.

`setProviderAndWait()` 공급자 초기화를 대기합니다. 할당을 사용할 수 없는 경우 등록이 실패할 수 있습니다. 초기 로딩은 나중에 성공하여 `ready` 이벤트를 내보낼 수 있습니다. 일치하는 캐시된 할당은 `stale` 상태에서 계속 사용할 수 있습니다. [공급자 수명 주기 및 새로 고침](#provider-life-cycle-and-refresh)을 참조하세요.

## Flutter 통합 설정 {#flutter-integrated-setup}

RUM을 위해 `datadog_flutter_plugin`를 초기화한 다음 OpenFeature 공급자를 구성합니다. 모든 클라이언트에 적용되도록 OpenFeature API에 `DatadogRumHook`를 한 번 등록합니다.

```dart
import 'package:datadog_flags_flutter/datadog_flags_flutter.dart';
import 'package:datadog_flutter_plugin/datadog_flutter_plugin.dart';
import 'package:openfeature_dart_client_sdk/openfeature_dart_client_sdk.dart';

await DatadogSdk.instance.initialize(
  DatadogConfiguration(
    clientToken: '<CLIENT_TOKEN>',
    env: '<ENV_NAME>',
    site: DatadogSite.{{< region-param key="dd_datacenter_lowercase" code="true" >}},
    service: '<SERVICE_NAME>',
    version: '<APP_VERSION>',
    rumConfiguration: DatadogRumConfiguration(
      applicationId: '<RUM_APPLICATION_ID>',
    ),
  ),
  TrackingConsent.granted,
);

final api = OpenFeatureAPI.instance;
api.addHooks([DatadogRumHook()]);

await api.setEvaluationContextAndWait(
  EvaluationContext(targetingKey: 'user-123'),
);
final configuration = DatadogFlagsConfiguration(
  initializationTimeout: const Duration(seconds: 2),
  datadogConfig: const DatadogFlagsConfig(
    clientToken: '<CLIENT_TOKEN>',
    env: '<ENV_NAME>',
    site: DatadogFlagsSite.{{< region-param key="dd_datacenter_lowercase" code="true" >}},
    applicationId: '<RUM_APPLICATION_ID>',
    service: '<SERVICE_NAME>',
    version: '<APP_VERSION>',
  ),
);
final provider = DatadogProvider.fromConfiguration(configuration);

final client = api.getClient();
client.addHandler(ProviderEventType.ready, (_) {
  // Reevaluate flags and update the UI after readiness or recovery.
});
try {
  await api.setProviderAndWait(provider);
} on OpenFeatureException {
  // Continue startup with matching cached assignments or defaults.
}

final enabled = client.getBooleanValue('checkout.enabled', false);
```

공급자를 명시적으로 구성합니다. 구성이나 평가 컨텍스트를 Flutter SDK에서 가져오지 않습니다. 토큰, 환경, 사이트 및 선택적 텔레메트리 필드를 두 구성에서 일관되게 유지합니다.

이 훅은 각 성공적인 평가의 변형을 활성 RUM 뷰에 추가합니다. 오류가 있는 평가와 변형이 없는 결과는 건너뜁니다. RUM 연결을 비활성화하려면 후크를 생략합니다. 공급자는 여전히 노출 및 평가 텔레메트리를 별도로 제어합니다.

`OpenFeatureAPI.instance.addHooks()`에 훅을 등록합니다. 클라이언트에 추가된 훅은 해당 클라이언트 객체에만 적용되며, 각 `getClient()` 호출은 새 클라이언트를 반환합니다. `api.shutdown()` 후 훅을 다시 등록합니다.

사용자 지정 `DatadogSdk` 인스턴스의 경우 `DatadogRumHook(sdk: instance)`를 사용합니다. RUM은 메인 아이솔레이트가 필요합니다. 백그라운드 평가의 경우 해당 아이솔레이트에서 별도의 순수 Dart 공급자를 초기화합니다.

<div class="alert alert-warning">등록하지 않습니다 <code>DatadogFlagsPluginConfiguration</code> (레거시 API)와 함께 <code>DatadogRumHook</code> 동일한 플래그에 대해. 레거시 플러그인은 별도의 Flags 클라이언트를 초기화하고 레거시 평가를 RUM에 보고합니다. OpenFeature 평가를 RUM과 연결하지 않으므로 해당 평가에는 훅을 사용하세요. 두 API를 통해 동일한 플래그를 평가하면 RUM에 두 번 보고될 수 있습니다.</div>

## 클라이언트 생성 및 가져오기{#create-and-retrieve-a-client}

공급자를 구성한 후 OpenFeature 클라이언트를 가져옵니다.

{{< code-block lang="dart" >}}
final client = OpenFeatureAPI.instance.getClient();
{{< /code-block >}}

독립적인 평가 컨텍스트의 경우 명명된 OpenFeature 도메인을 사용합니다. 도메인은 클라이언트를 자체 공급자 및 컨텍스트와 연결합니다. 각 도메인에 대해 별도의 공급자 인스턴스를 생성합니다.

{{< code-block lang="dart" >}}
await api.setEvaluationContextForDomainAndWait(
  'organization',
  EvaluationContext(targetingKey: 'org-123'),
);
final organizationProvider = DatadogProvider.fromConfiguration(configuration);
await api.setProviderForDomainAndWait('organization', organizationProvider);
final organizationClient = api.getClient('organization');
{{< /code-block >}}

공급자는 할당을 저장할 때 도메인 이름을 Datadog 클라이언트 이름으로 사용하고, 기본 도메인에는 `default`을 사용합니다. 각 Dart 아이솔레이트는 별도의 OpenFeature 및 공급자 상태를 유지합니다. 플래그를 평가하는 각 아이솔레이트에서 독립적으로 공급자를 초기화합니다.

## 평가 컨텍스트 설정 {#set-the-evaluation-context}

평가 대상을 식별하고 타겟팅 속성을 제공하려면 `EvaluationContext`를 사용합니다. 컨텍스트는 공급자의 OpenFeature 도메인에 속하므로 평가마다 다른 컨텍스트를 전달하지 않습니다.

<div class="alert alert-warning">평가 컨텍스트 속성은 중첩되지 않은 원시 값(문자열, 숫자, 불리언)이어야 합니다. 중첩된 객체와 배열은 지원되지 않으며, 이로 인해 노출 데이터가 삭제될 수 있습니다.</div>

{{< code-block lang="dart" >}}
await api.setEvaluationContextAndWait(
  EvaluationContext(
    targetingKey: 'user-456',
    attributes: {
      'companyId': 'company-456',
      'plan': 'enterprise',
      'loggedIn': true,
    },
  ),
);
{{< /code-block >}}

`targetingKey`은 백분율 롤아웃에서 무작위화 대상을 식별합니다. 선택 사항입니다. 누락된 타겟팅 키와 빈 타겟팅 키는 동일한 대상을 식별합니다.

타겟팅 속성만 변경되는 경우, 평가 시 새로운 할당이 로드되는 동안 및 로드 실패 후에도 이전 할당이 유지됩니다. 타겟팅 키가 변경되면, 새로운 키에 대한 할당이 로드될 때까지 평가 시 애플리케이션 기본값이 반환됩니다. 변경에 실패하면 OpenFeature는 이전 활성 컨텍스트를 유지합니다.

로그아웃하려면 컨텍스트를 지웁니다.

{{< code-block lang="dart" >}}
await api.setEvaluationContextAndWait(EvaluationContext.empty);
{{< /code-block >}}

로그아웃은 타겟팅 키 변경이므로 개인 할당 사용이 즉시 중단됩니다. 컨텍스트 변경에 실패한 후 `refresh()`은 이후 컨텍스트 변경이 성공할 때까지 `StateError`를 발생시킵니다. 명명된 도메인의 경우 `setEvaluationContextForDomainAndWait()`을 사용하여 해당 도메인의 컨텍스트를 업데이트하거나 지웁니다.

###  엄격한 컨텍스트 전환 {#strict-context-switching}

타겟팅 키와 타겟팅 속성이 모두 일치할 때만 할당을 사용하려면 `strictContextSwitchingAttribute`을 `true`로 설정합니다.

{{< code-block lang="dart" >}}
await api.setEvaluationContextAndWait(
  EvaluationContext(
    targetingKey: 'user-123',
    attributes: {strictContextSwitchingAttribute: true},
  ),
);
{{< /code-block >}}

엄격 모드에서 평가는 속성 변경 중 및 로드 실패 후에 기본값을 반환합니다. 부울 값 `true`만 엄격 모드를 활성화합니다. SDK는 할당 요청, 저장된 할당 및 텔레메트리에서 이 속성을 제거합니다. 다른 OpenFeature 훅과 공급자는 여전히 이 속성을 수신합니다.

## 플래그 평가 {#evaluate-flags}

평가는 동기식이며 로컬 할당을 사용합니다. 각 메서드는 위치 인수로 플래그 키와 기본값을 요구합니다. 누락된 플래그, 사용할 수 없는 할당 및 유형 불일치는 평가 오류를 발생시키는 대신 기본값을 반환합니다.

### 불리언 플래그 {#boolean-flags}

{{< code-block lang="dart" >}}
final enabled = client.getBooleanValue('checkout.enabled', false);
{{< /code-block >}}

### 문자열 플래그 {#string-flags}

{{< code-block lang="dart" >}}
final theme = client.getStringValue('ui.theme', 'light');
{{< /code-block >}}

### Integer 및 Double 플래그 {#integer-and-double-flags}

{{< code-block lang="dart" >}}
final maxItems = client.getIntegerValue('cart.items.max', 20);
final priceMultiplier = client.getDoubleValue('pricing.multiplier', 1.0);
{{< /code-block >}}

### 객체 플래그 {#object-flags}

JSON 객체에는 `getStructureValue()` 또는 `getStructureDetails()`를 사용합니다.

{{< code-block lang="dart" >}}
final config = client.getStructureValue(
  'ui.config',
  const <String, Object?>{
    'color': '#00A3FF',
    'fontSize': 14,
  },
);
{{< /code-block >}}

구조 평가에서는 `Map<String, Object?>` 값을 허용합니다. 목록 또는 스칼라 할당은 `ErrorCode.typeMismatch`와 함께 기본값을 반환합니다. 성공적인 구조 값은 변경할 수 없습니다.

### 플래그 평가 세부 정보 {#flag-evaluation-details}

각 값 메서드에는 해당하는 `get...Details()` 메서드가 있습니다. `FlagEvaluationDetails<T>`을 검사하려면 이 메서드를 사용합니다.

{{< code-block lang="dart" >}}
final details = client.getStringDetails('checkout.copy', 'Continue');

print(details.value);
print(details.variant);
print(details.reason);
print(details.errorCode);
print(details.flagMetadata[DatadogProvider.allocationKeyMetadata]);
{{< /code-block >}}

`errorCode`은 `ErrorCode.providerNotReady`, `ErrorCode.flagNotFound` 또는 `ErrorCode.typeMismatch`와 같은 평가 실패를 식별합니다. 성공한 평가의 상세 정보에는 변형과 이유가 포함될 수 있습니다. 구성된 저장소에서 복원된 할당은 네트워크 응답이 이를 대체할 때까지 `CACHED`를 보고합니다.

공급자는 `allocationKey`, `doLog` 및 `variationType` 메타데이터 키를 제공합니다. `DatadogProvider.allocationKeyMetadata`와 `DatadogProvider.doLogMetadata`을 사용하여 처음 두 개에 액세스합니다. `__dd_feature.`로 시작하는 분할 기능 키를 제외하고 `__dd_`로 시작하는 메타데이터 키는 내부용이며 변경될 수 있습니다.

##  공급자 수명 주기 및 새로 고침 {#provider-life-cycle-and-refresh}

초기 가용성을 확인하려면 공급자 등록 전에 이벤트 핸들러를 등록합니다.

{{< code-block lang="dart" >}}
final readySubscription = client.addHandler(ProviderEventType.ready, (_) {
  // Reevaluate flags and update the UI.
});
final contextSubscription = client.addHandler(
  ProviderEventType.contextChanged,
  (_) {
    // Reevaluate flags and update the UI after a context change.
  },
);

await provider.refresh();

// Remove handlers when the subscribing component is disposed.
readySubscription.cancel();
contextSubscription.cancel();
{{< /code-block >}}

`ready`은 초기화, 새로 고침 또는 복구 후 사용 가능한 할당을 알립니다. `contextChanged`는 새 컨텍스트에 대한 할당을 사용할 수 있음을 알립니다. 성공적인 새로 고침은 `ready`을 내보낸 다음 `configurationChanged`를 내보내지만, 이 예제에서는 재평가에 `ready`만 사용합니다. `stale`은 새로운 할당을 사용할 수 없는 동안 기존 할당을 계속 사용할 수 있음을 의미합니다. `error` 이벤트는 로드 또는 새로 고침 실패를 보고합니다. 이벤트는 Flutter 위젯을 자동으로 다시 빌드하지 않으므로 핸들러에서 애플리케이션 상태를 업데이트합니다.

`refresh()` 활성 컨텍스트에 대한 할당을 다시 로드합니다. 시작하기 전에 보류 중인 초기화 또는 컨텍스트 변경을 기다립니다. 새로 고침에 실패하면 `error`이 발생하고, 이전 할당을 계속 사용할 수 있는 경우 `stale`이 발생합니다. 엄격 모드에서 새로 고침에 실패하면 `error`이 발생하며 성공적으로 로드될 때까지 평가 시 기본값이 반환됩니다. `refresh()`는 초기화 전과 종료 후에 `StateError`을 발생시킵니다.

제공자는 자동으로 폴링하지 않습니다. 컨텍스트가 변경되지 않은 경우에도 각 컨텍스트 변경 시 할당이 다시 로드됩니다. 모든 `error` 이벤트에서 `refresh()`을 호출하지 마세요: 반복해서 재시도하면 느린 요청이 완료되지 않을 수 있습니다.

## 나중에 평가할 때 노출 기록 {#record-the-exposure-at-a-later-evaluation}

일부 애플리케이션은 대상이 경험하기 전에 변형을 할당합니다. 예를 들어, 애플리케이션이 표시할 알림 버전을 선택하면 대상은 알림을 열 때 해당 버전을 보게 됩니다. 나중에 평가할 때만 노출을 기록하려면 노출 및 평가 텔레메트리를 끈 상태로 별도의 OpenFeature 도메인에 두 번째 `DatadogProvider`을 등록합니다. 다른 모든 평가에는 기본 제공자를 유지합니다.

```dart
import 'package:datadog_flags/datadog_flags.dart';
import 'package:openfeature_dart_client_sdk/openfeature_dart_client_sdk.dart';

final configuration = DatadogFlagsConfiguration(
  datadogConfig: const DatadogFlagsConfig(
    clientToken: '<CLIENT_TOKEN>',
    env: '<ENV_NAME>',
    site: DatadogFlagsSite.{{< region-param key="dd_datacenter_lowercase" code="true" >}},
  ),
);

final api = OpenFeatureAPI.instance;
await api.setEvaluationContextAndWait(EvaluationContext(targetingKey: 'user-123'));
await api.setProviderAndWait(DatadogProvider.fromConfiguration(configuration));
await api.setProviderForDomainAndWait(
  'no-exposures',
  DatadogProvider.fromConfiguration(
    configuration,
    trackExposures: false,
    trackEvaluations: false,
  ),
);

// When preparing the notification: the variant, with no exposure or evaluation telemetry.
final planned = api.getClient('no-exposures').getStringValue('notification-copy', 'control');

// When the subject opens the notification: the same variant, and the exposure.
final seen = api.getClient().getStringValue('notification-copy', 'control');
```

`trackExposures`
: `false`인 경우, 제공자를 통한 평가는 노출 이벤트를 전송하지 않으며 노출 중복 제거 캐시에 들어가지 않습니다. 다른 제공자를 통해 동일한 플래그와 대상을 나중에 평가할 때도 노출이 기록됩니다. `ExposureHook`는 `isExposure`이 `false`로 설정된 상태로 이러한 평가를 수신합니다.

`trackEvaluations`
: `false`인 경우, 제공자를 통한 평가는 평가 이벤트를 전송하지 않으며 `datadog_flags_flutter`의 `DatadogRumHook`도 이를 RUM 보기에 추가하지 않습니다. 사용자 지정 훅에서 이를 건너뛰려면 `finallyAfter`에서 `DatadogProvider.isTrackedEvaluation(details)` 값을 확인하세요.

두 옵션 모두 기본값은 `true`이며 생성하는 제공자에만 적용됩니다. 이 옵션은 `DatadogFlagsConfiguration` 설정인 `trackExposures` 및 `trackEvaluations`의 범위만 좁힐 수 있으며, 추적을 다시 켤 수는 없습니다. 두 옵션 모두 플래그 값이나 할당을 변경하지 않습니다.

- 각 제공자는 자체 할당을 가져와 저장하므로 두 번째 제공자가 할당 요청을 추가합니다. 두 번의 가져오기 사이에 할당이 변경되면 제공자가 서로 다른 변형을 반환할 수 있습니다.
- 해당 제공자를 통해 평가하기 전에 그 도메인에 제공자를 등록하고, `shutdown()` 후에 다시 등록합니다. OpenFeature는 제공자가 없는 도메인을 기본 제공자를 통해 평가하며, 이 제공자는 노출 및 평가 텔레메트리를 기록합니다.
- `DatadogRumHook`에서 `trackEvaluations` 옵션을 인식하도록 `datadog_flags` 및 `datadog_flags_flutter`을 함께 업그레이드합니다.
- 실험 결과는 기록된 노출만 계산합니다. 주체가 기본 제공자를 통한 평가 없이 변형을 경험하면 해당 주체는 결과에서 누락됩니다. 노출을 기록하는 평가보다 먼저 수행되는 평가에만 두 번째 제공자를 사용하세요.

## 고급 구성 {#advanced-configuration}

`DatadogFlagsConfiguration`을 `DatadogProvider.fromConfiguration()`에 전달합니다.

{{< code-block lang="dart" >}}
final provider = DatadogProvider.fromConfiguration(
  DatadogFlagsConfiguration(
    datadogConfig: const DatadogFlagsConfig(
      clientToken: '<CLIENT_TOKEN>',
      env: '<ENV_NAME>',
      site: DatadogFlagsSite.{{< region-param key="dd_datacenter_lowercase" code="true" >}},
    ),
    initializationTimeout: const Duration(seconds: 2),
    trackExposures: true,
    trackEvaluations: true,
    evaluationFlushInterval: const Duration(seconds: 10),
    flagSelection: const FlagSelection(tags: ['checkout']),
    store: MyFlagsStore(),
  ),
);
{{< /code-block >}}

`trackExposures`
: 기본값은 `true`입니다. 할당이 로깅을 허용하는 성공적인 평가에 대한 노출 이벤트를 기록합니다. 실패한 평가는 노출을 내보내지 않습니다. 노출 추적을 비활성화하려면 `false`로 설정하세요. 이 옵션이 `false`일 때도 `ExposureHook`에 노출이 계속 전달됩니다. [자체 데이터 저장소에 노출 기록](#record-exposures-in-your-own-data-store) 섹션을 참조하세요.

`trackEvaluations`
: 기본값은 `true`입니다. 활성 할당에 대한 평가(누락된 플래그 및 유형 불일치 기본값 포함)에 대해 집계된 텔레메트리를 기록합니다. 할당을 사용할 수 있게 되기 전에 반환된 기본값은 기록되지 않습니다. 평가 텔레메트리를 비활성화하려면 `false`로 설정합니다.

`initializationTimeout`
: 기본값은 5초입니다. 제공자에는 20초 이하의 양수 지속 시간을 지정해야 합니다. 레거시 API의 비활성화 시간 제한 값을 사용하지 않습니다. 구성이 누락되거나 시간 제한이 잘못되면 `PROVIDER_FATAL`이 발생하며, 평가에서 기본값을 반환합니다. 복구하려면 수정된 구성이 포함된 새 제공자가 필요합니다. OpenFeature는 자체 초기화 기한도 적용하며, 기본값은 30초입니다. 더 짧은 제한 시간으로 격리된 OpenFeature API를 구성하는 경우, `initializationTimeout`을 해당 제한 시간보다 짧게 설정합니다. 이를 통해 OpenFeature가 대기를 중단하기 전에 제공자가 자체 시간 제한을 처리할 수 있습니다.

  제공자는 초기화, 각 컨텍스트 변경 및 각 새로 고침에 시간 제한을 적용합니다. 예산은 캐시 로딩, 할당 요청, 디코딩, 할당 게시 및 저장을 포함합니다. 이는 기본 작업을 취소하지 않고 호출자의 대기 시간을 제한합니다. 동기 작업은 타이머 전달을 지연시킬 수 있습니다.

  제공자는 `FlagsInitializationTimeoutException`을 내부적으로 처리합니다. 일치하는 캐시된 할당은 `stale` 상태를 생성합니다. 할당이 없으면 등록이 실패하고 평가 시 기본값이 반환됩니다. 늦게 도착한 성공 응답은 `ready`을 발생시키고 캐시 저장이 완료되기 전에 할당을 사용할 수 있게 합니다.

`evaluationFlushInterval`
: 기본값은 10초입니다. 1~60초 범위를 벗어나는 값은 가장 가까운 한계값으로 설정됩니다.

`flagSelection`
: 선택 사항입니다. 선택된 `tags` 중 하나를 포함하거나 키가 `keyPatterns` 중 하나와 일치하는 플래그만 로드합니다. 태그와 키 패턴은 대소문자를 구분합니다. 키 패턴에서 `*`은 길이에 관계없이 연속된 문자와 일치합니다. 각 목록은 최대 31개의 값을 허용하며, 각 값은 최대 200 UTF-8 바이트입니다. 선택 항목이 제한을 초과하면 SDK는 오류를 기록하고 모든 플래그를 로드합니다. 선택 범위 밖의 플래그를 평가하면 기본값이 반환됩니다. 저장된 할당은 동일한 선택 조건에서만 복원됩니다.

`store`
: 선택 사항인 할당 저장소. [마지막으로 확인된 할당 저장소](#last-known-assignment-storage)를 참조하세요.

`httpClient`, `customFlagsEndpoint`, `customFlagsHeaders`, `customExposureEndpoint` 및 `customEvaluationEndpoint`
: 프록시, 테스트 또는 사용자 지정 라우팅에 대한 전송 설정을 재정의합니다. 애플리케이션이 제공한 HTTP 클라이언트는 애플리케이션이 소유합니다.

제공자는 `DatadogRumHook`와 독립적으로 노출 및 평가 텔레메트리를 보냅니다. OpenFeature `track()`은 이 제공자를 통해 Datadog 노출 이벤트를 보내지 않습니다.

## 마지막으로 확인된 할당 저장소 {#last-known-assignment-storage}

제공자 인스턴스 간에 할당을 복원하려면 `DatadogFlagsStore`을 제공합니다.

{{< code-block lang="dart" >}}
class MyFlagsStore implements DatadogFlagsStore {
  @override
  Future<FlagsData?> read(String clientName) async {
    // Decode stored JSON with FlagsData.fromJson().
    return null;
  }

  @override
  Future<void> write(String clientName, FlagsData data) async {
    // Persist the complete data.toJson() result.
  }

  @override
  Future<void> delete(String clientName) async {
    // Delete stored assignments for this client name.
  }
}
{{< /code-block >}}

애플리케이션의 저장소 메커니즘을 사용하여 저장소 작업을 구현합니다. 이 패키지는 디스크 저장소를 제공하지 않습니다. 난독화된 할당의 메타데이터를 포함해 `FlagsData.toJson()` 결과 전체를 보존하고 `FlagsData.fromJson()`로 복원합니다.

제공자는 평가 컨텍스트와 구성 범위가 요청과 일치할 때만 저장된 스냅샷을 사용합니다. 범위는 사이트, 환경 및 클라이언트 토큰의 다이제스트입니다. 이전 SDK 버전의 스냅샷과 같이 범위가 없는 스냅샷은 사용되지 않습니다. 업그레이드 또는 클라이언트 토큰 교체 후에는 새로운 할당이 로드될 때까지 평가에서 기본값을 사용합니다.

컨텍스트 변경 및 종료 시 저장된 스냅샷이 삭제되지 않습니다. 저장된 데이터를 제거하려면 도메인 이름을 지정하여 저장소에서 `delete()`을 호출하거나, 기본 도메인의 경우 `default`을 호출합니다.

제공자는 각 저장소 인스턴스 및 클라이언트 이름에 대해 쓰기 및 삭제 작업을 직렬화합니다. 모든 저장소 작업이 완료되도록 합니다. 완료되지 않는 작업은 이후의 지속성 작업을 차단할 수 있습니다.

## 자체 데이터 저장소에 노출 기록 {#record-exposures-in-your-own-data-store}

자체 데이터 저장소 또는 분석 파이프라인에 노출을 기록하려면 `ExposureHook`을 사용합니다. 이 후크는 플래그를 평가할 때마다 사용자 코드를 호출하고, 공급자가 Datadog에 노출을 기록할 때 사용하는 것과 동일한 노출 여부를 전달합니다. Datadog으로 노출 전송을 중지하려면 `DatadogFlagsConfiguration`에서 `trackExposures: false`를 설정합니다. 최소 SDK 요구 사항 및 기타 자세한 내용은 [자체 데이터 저장소에 Feature Flag 노출 기록][4]을 참조하세요.

## 진단 {#diagnostics}

SDK는 `datadog_flags`라는 이름으로 Dart 개발자 로그에 진단을 기록합니다. 릴리스 빌드 및 웹 빌드에는 이 로그가 표시되지 않습니다. 모든 빌드 모드에서 진단도 출력하려면 출력할 최저 레벨을 설정합니다.

{{< code-block lang="dart" >}}
DatadogProvider.verbosity = FlagsLoggerLevel.warning;
{{< /code-block >}}

이 설정은 아이솔레이트 내의 모든 `datadog_flags` 구성 요소에 적용됩니다. 사용 가능한 레벨은 `debug`, `warning`, `error`입니다. 기본값은 `null`이며, 아무것도 출력하지 않습니다.

## 종료 {#shutdown}

애플리케이션에 공급자가 더 이상 필요하지 않을 때 OpenFeature를 종료합니다.

{{< code-block lang="dart" >}}
await api.shutdown();
{{< /code-block >}}

종료하면 활성 할당이 지워지고, 보류 중인 할당 게시가 방지되며, 보류 중인 텔레메트리가 처리됩니다. 반복적인 종료는 안전합니다. 공급자는 자체 HTTP 클라이언트를 닫습니다. 애플리케이션에서 제공한 클라이언트는 별도로 닫습니다. 새 공급자를 등록하기 전에 API 수준 후크를 다시 등록합니다.

## 테스트 {#testing}

Datadog에 연결하지 않고 애플리케이션 동작을 테스트하려면 OpenFeature의 `InMemoryProvider`를 사용합니다.

{{< code-block lang="dart" >}}
import 'package:openfeature_dart_client_sdk/openfeature_dart_client_sdk.dart';

final api = OpenFeatureAPI.instance;
await api.setProviderAndWait(
  InMemoryProvider({'checkout.enabled': true}),
);

try {
  final client = api.getClient();
  final enabled = client.getBooleanValue('checkout.enabled', false);
  assert(enabled);
} finally {
  await api.shutdown();
}
{{< /code-block >}}

테스트 설정 중에 테스트 공급자를 등록합니다. 공유 상태를 지우려면 테스트 정리 단계에서 API를 종료합니다. 실제 공급자를 테스트하려면 전용 Datadog 테스트 환경을 사용합니다.

## 레거시 API에서 마이그레이션 {#migrate-from-the-legacy-api}

레거시 Datadog 평가 API는 사용이 중단되었으며 다음 메이저 버전에서 제거될 예정입니다. 기존 클라이언트는 마이그레이션 중에도 계속 작동합니다.

| 레거시 API | OpenFeature 대체 |
| --- | --- |
| `DatadogFlags.enable()` 및 `sharedClient()` | `DatadogProvider.fromConfiguration()`, `setProviderAndWait()`, 그리고 `getClient()` |
| `DatadogFlagsClient.initialize()` | `setEvaluationContextAndWait()` |
| `FlagsEvaluationContext` | `EvaluationContext` |
| `FlagDetails` 및 `details.error?.code` | `FlagEvaluationDetails` 그리고 `details.errorCode` |
| `FlagEvaluationError` | `ErrorCode` |
| `getObjectDetails()` | `getStructureDetails()` JSON 객체용 |
| 명명된 공유 클라이언트 | `setProviderForDomainAndWait()` |로 등록된 별도의 공급자
| `DatadogFlags.disable()` | `OpenFeatureAPI.instance.shutdown()` |
| `DatadogFlags.reset()` 및 `DatadogFlagsClient.reset()` | `delete()`를 도메인 이름과 함께 스토어에서 사용하거나 `default` |
| `DatadogFlagsPluginConfiguration` 및 `DatadogSdk.flags` | 명시적 공급자 구성 및 `DatadogRumHook` |
| `rumIntegrationEnabled` | 등록 또는 생략 `DatadogRumHook` |

평가 호출을 명명된 `key:` 및 `defaultValue:` 인수에서 위치 인수로 변경합니다. 구성 및 저장소 인터페이스는 계속 사용할 수 있습니다.

Flutter의 경우 레거시 플러그인 등록을 제거하고 `OpenFeatureAPI.instance.addHooks()`을 사용하여 RUM 후크를 한 번 등록합니다. 공급자는 Datadog SDK 구성을 읽지 않으므로, 평가 텔레메트리에 이 필드를 유지하려면 `applicationId`, `service` 및 `version`을 전달합니다. 동일한 평가에 대해 두 통합을 모두 실행하지 않습니다. 자세한 내용은 [패키지 마이그레이션 가이드][3]를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/account_management/api-app-keys/#client-tokens
[2]: https://pub.dev/packages/openfeature_dart_client_sdk
[3]: https://github.com/DataDog/dd-sdk-flutter/blob/develop/packages/datadog_flags/MIGRATING.md
[4]: /ko/feature_flags/guide/record_exposures_in_your_own_data_store/