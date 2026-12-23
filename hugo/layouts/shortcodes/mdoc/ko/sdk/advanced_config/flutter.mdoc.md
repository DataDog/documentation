<!--
This partial contains advanced configuration instructions for the Flutter SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

아직 RUM용 Datadog Flutter SDK를 설정하지 않았다면 [인앱 설정 지침][1]을 따르거나 [RUM Flutter 설정 문서][2]를 참조하세요. [OpenTelemetry와 RUM Flutter를 함께](/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=flutter#opentelemetry-support) 설정하는 방법을 알아보세요. 다른 Flutter 라이브러리와의 통합에 대해서는 [추가 플러그인 및 통합][3]을 참조하세요.

## 초기화 파라미터 {% #initialization-parameters %}

SDK를 초기화할 때 구성에서 다음 파라미터를 지정할 수 있습니다.

`clientToken`
: 필수  
**유형**: 문자열  
RUM 또는 로깅/APM을 위한 클라이언트 토큰입니다. 이 토큰은 Datadog에서 얻을 수 있습니다.

`env`
: 필수  
**유형**: 문자열  
Datadog으로 전송되는 환경 이름입니다. `env`을 사용하여 환경별로 이벤트를 필터링할 수 있습니다(예: `staging` 또는 `production`).

`site`
: 필수  
**유형**: 열거형  
데이터가 전송되는 Datadog 사이트입니다. 열거형 값: `us1`, `us3`, `us5`, `eu1`, `us1Fed`, `ap1` 및 `ap2`.

`nativeCrashReportEnabled`
: 선택 사항  
**유형**: 불리언  
**기본값**: `false`  
네이티브 충돌 보고를 활성화합니다.

`service`
: 선택 사항  
**유형**: 문자열  
애플리케이션의 서비스 이름입니다.

`uploadFrequency`
: 선택 사항  
**유형**: 열거형  
**기본값**: `average`  
Datadog SDK가 데이터 배치를 업로드하려고 시도하는 빈도입니다. 열거형 값: `frequent`, `average` 및 `rare`.

`batchSize`
: 선택 사항  
**유형**: 열거형  
**기본값**: `medium`  
데이터를 Datadog 서버로 업로드하기 전에 배치 처리하는 Datadog SDK 정책을 정의합니다. 배치가 클수록 네트워크 요청의 크기는 커지지만 요청 횟수는 줄어듭니다. 배치가 작을수록 네트워크 요청의 크기는 작아지지만 요청 횟수는 늘어납니다. 열거형 값: `small`, `medium` 및 `large`.

`batchProcessingLevel`
: 선택 사항  
**유형**: 열거형  
**기본값**: `medium`  
하나의 읽기 및 업로드 주기 내에서 지연 없이 순차적으로 처리되는 최대 배치 수를 정의합니다. 수준이 높을수록 단일 업로드 주기에서 더 많은 데이터가 전송되며, 데이터를 처리하는 데 더 많은 CPU와 메모리가 사용됩니다. 수준이 낮을수록 단일 업로드 주기에서 더 적은 데이터가 전송되며, 데이터를 처리하는 데 더 적은 CPU와 메모리가 사용됩니다. 열거형 값: `low`, `medium` 및 `high`.

`version`
: 선택 사항  
**유형**: 문자열  
애플리케이션의 버전 번호입니다. Datadog 태그인 `version`에는 [태그 정의][4]의 규칙이 적용됩니다.

`flavor`
: 선택 사항  
**유형**: 문자열  
애플리케이션의 플레이버(변형)입니다. 스택 트레이스 난독화 해제를 위해, 이 값은 심볼 업로드 시 설정된 플레이버와 일치해야 합니다.

`firstPartyHosts`
: 선택 사항  
**유형**: List&lt;String&gt;  
Datadog 네트워크 추적 패키지와 함께 사용되는 퍼스트 파티 호스트 목록입니다. `firstPartyHostsWithTracingHeaders`에 설정된 모든 값을 재정의합니다. 호스트별로 다른 헤더를 지정하려면 대신 `firstPartyHostsWithTracingHeaders` 값을 사용하세요.

`firstPartyHostsWithTracingHeaders`
: 선택 사항  
**Type**: Map&lt;String, Set&lt;TracingHeaderType&gt;&gt;  
Datadog 네트워크 추적 패키지와 함께 사용되는, 퍼스트 파티 호스트와 Datadog이 리소스 호출 시 자동으로 주입하는 추적 헤더 유형의 맵입니다. 예를 들면 다음과 같습니다.
  ```dart
  final configuration = DatadogConfiguration(
   clientToken: <CLIENT_TOKEN>,
   env: `prod`,
   site: DatadogSite.us1,
   firstPartyHostsWithTracingHeaders: {
    'example.com': {TracingHeaderType.b3},
   },
  );
  ```
  `TracingHeaderType` 열거형에는 다음 값이 있습니다.
  - `datadog`: Datadog의 [`x-datadog-*` 헤더][5]
  - `b3`: OpenTelemetry B3 [단일 헤더][6]
  - `b3multi`: OpenTelemetry B3 [다중 헤더][7]
  - `tracecontext`: W3C [트레이스 컨텍스트 헤더][8]

`rumConfiguration`
: 선택 사항  
**유형**: 객체  
[RUM 구성](#rum-configuration-flutter)을 참조하세요.

### RUM 구성 {% #rum-configuration-flutter %}

`DatadogRumConfiguration` 클래스에 다음 매개변수를 사용합니다.

`applicationId`
: 필수  
**유형**: 문자열  
RUM 애플리케이션 ID입니다.

`sessionSamplingRate`
: 선택 사항  
**유형**: Double  
**기본값**: `100.0`  
RUM 세션에 대한 샘플링 비율입니다. `0.0`(RUM 이벤트가 전송되지 않음)와 `100.0`(모든 RUM 이벤트가 전송됨) 사이여야 합니다. 자세한 내용은 [세션 관리][25]를 참조하세요.

`traceSampleRate`
: 선택 사항  
**유형**: Double  
**기본값**: `20.0`  
리소스 추적을 위한 샘플링 비율입니다. `0.0`(리소스에 APM 추적이 포함되지 않음)와 `100.0`(모든 리소스에 APM 추적이 포함됨) 사이여야 합니다.

`traceContextInjection`
: 선택 사항  
**유형**: 열거형  
**기본값**: `all`  
요청에 추적 컨텍스트를 삽입하기 위한 전략입니다. 열거형 값은 `all`(모든 요청에 추적 컨텍스트 삽입) 또는 `sampled`(샘플링된 요청에만 추적 컨텍스트 삽입)일 수 있습니다.

`detectLongTasks`
: 선택 사항  
**유형**: 불리언  
**기본값**: `true`  
긴 작업 감지를 활성화하거나 비활성화합니다. 이 기능은 애플리케이션이 메인 아이솔레이트 또는 네이티브 스레드에서 과도한 작업을 수행하여 앱이 부드러운 프레임 속도로 렌더링되지 못하게 하는 경우를 감지하려고 시도합니다.

`longTaskThreshold`
: 선택 사항  
**유형**: Double  
**기본값**: `0.1`  
_긴 작업_을 구분하는 경과 시간(초 단위)입니다. 메인 아이솔레이트가 마이크로태스크를 처리하는 데 이 시간보다 오래 걸리면 Datadog RUM Explorer에서 긴 작업으로 표시됩니다. 최솟값: `0.02`. 항상 `0.05`초 값을 사용하는 Flutter Web에서는 이 인수가 무시됩니다.

`trackFrustrations`
: 선택 사항  
**유형**: 불리언  
**기본값**: `true`  
[사용자 불만 사항 자동 수집][9]을 활성화합니다.

`vitalUpdateFrequency`
: 선택 사항  
**유형**: 열거형  
**기본값**: `average`  
모바일 바이탈 데이터를 수집하는 선호 빈도입니다. 열거형 값: `frequent` (100ms),`average` (500ms) 및 `rare` (1000ms). 모바일 바이탈 수집을 비활성화하려면 이 매개변수를 `null` 값으로 설정하세요.

`reportFlutterPerformance`
: 선택 사항  
**유형**: 불리언  
**기본값**: `false`  
빌드 및 래스터 시간을 포함하여 Flutter 관련 성능 메트릭 보고를 활성화합니다.

`customEndpoint`
: 선택 사항  
**유형**: String  
RUM 데이터를 전송하기 위한 사용자 지정 엔드포인트입니다.

`telemetrySampleRate`
: 선택 사항  
**유형**: Double  
**기본값**: `20.0`  
오류 및 디버그 로그와 같은 텔레메트리 데이터의 샘플링 속도입니다.

## 백그라운드 격리에서 추적 {% #tracking-from-background-isolates %}

v3부터 Datadog Flutter SDK는 여러 격리(isolate)에서 모니터링할 수 있지만, 모니터링은 백그라운드 격리에서 초기화해야 합니다.

백그라운드 격리를 초기화할 때 `DatadogSdk.instance.attachToBackgroundIsolate` 호출을 실행하세요. 예를 들면 다음과 같습니다.

```dart
Future<void> _spawnIsolate() async {
    final receivePort = ReceivePort();
    receivePort.listen((message) {
      //
    });
    await Isolate.spawn(_backgroundWork, receivePort.sendPort);
  }

void _backgroundWork(SendPort port) async {
  await DatadogSdk.instance.attachToBackgroundIsolate();

  // Your background work
}
```

`attachToBackgroundIsolate` 호출은 메인 격리에서 Datadog을 초기화한 **후에** 실행해야 하며, 그렇지 않으면 알림 없이 호출이 실패하고 추적을 사용할 수 없습니다.

[Datadog Tracking HTTP Client][10]를 사용하여 [리소스를 자동으로 추적][23]하는 경우, `attachToBackgroundIsolate` 호출 시 호출 격리에서 리소스 추적이 자동으로 시작됩니다. 그러나 `http` 패키지 또는 `Dio`의 `Client` 사용 시 백그라운드 격리에서 해당 패키지의 HTTP 추적을 다시 초기화해야 합니다.

## RUM 데이터 보강 {% #enrich-rum-data %}

전역 속성 추가, 사용자 및 계정 추적, 또는 이벤트 수정 및 삭제에 대한 자세한 내용은 [RUM 데이터 보강][27]을 참조하세요.

[1]: https://app.datadoghq.com/rum/application/create
[2]: /ko/real_user_monitoring/setup/install/?platform=flutter
[3]: /ko/real_user_monitoring/setup/additional_plugins/?platform=flutter
[4]: /ko/getting_started/tagging/#defining-tags
[5]: /ko/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=flutter#how-rum-resources-are-linked-to-traces
[6]: https://github.com/openzipkin/b3-propagation#single-headers
[7]: https://github.com/openzipkin/b3-propagation#multiple-headers
[8]: https://www.w3.org/TR/trace-context/#tracestate-header
[9]: /ko/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=flutter
[10]: https://pub.dev/packages/datadog_tracking_http_client
[23]: /ko/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=flutter
[25]: /ko/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=flutter
[27]: /ko/real_user_monitoring/enrich_rum_data/
