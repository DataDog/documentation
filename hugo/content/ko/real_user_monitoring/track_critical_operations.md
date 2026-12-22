---
aliases:
- /ko/real_user_monitoring/operations_monitoring/
description: 사용자 대상 여정 내의 중요한 기술 운영을 모니터링하여 사용자가 주요 워크플로를 완료하지 못하는 정확한 시점과 이유를 정확히
  파악하세요.
further_reading:
- link: /monitors/create/types/real_user_monitoring/
  tag: 설명서
  text: RUM에 대해 알아보기
- link: /real_user_monitoring/guide/best-practices-for-operations-setup/
  tag: 가이드
  text: 운영 모니터링 설정을 위한 모범 사례
- link: /real_user_monitoring/guide/best-practices-for-creating-slos-on-operations/
  tag: 가이드
  text: Critical Operations을 위한 SLO 생성 모범 사례
- link: https://www.datadoghq.com/blog/rum-operations-monitoring/
  tag: 블로그
  text: RUM 작업을 사용한 사용자 여정의 중요한 단계에 대한 성능 모니터링
- link: https://www.datadoghq.com/blog/rum-synthetic-slos-slis/
  tag: 블로그
  text: RUM 및 합성 SLI로 더 나은 SLO 구축
title: Critical Operations 모니터링
---
## 개요 {#overview}

{{< img src="/real_user_monitoring/operations_monitoring/operations-monitoring-overview-2.png" alt="RUM > Performance Monitoring 아래의 Operations 탭" style="width:100%;" >}}

Critical Operations는 사용자가 [여정][9]을 완료하기 위해 반드시 빠르고 원활하게 이용할 수 있어야 하는 핵심 단계를 모니터링합니다. 각 단계는 하나의 작업입니다. 여정은 결제, 로그인, 검색과 같이 애플리케이션에서 사용자가 접하는 주요 영역을 나타냅니다. 애플리케이션에서 중요한 단계에 대한 작업을 정의합니다. 작업은 일반적으로 사용자 동작으로 시작하여 API 호출이 완료되는 등 관련 기술 이벤트가 종료될 때 끝납니다.

Datadog은 추가 비용 없이 수집된 모든 비샘플링 RUM 트래픽에서 [작업 메트릭][19]을 자동으로 생성합니다. [보존 필터][12]에서 [작업 이벤트][21]를 사용하거나 보존된 RUM 세션에서 조사하세요.

다음과 같은 방법으로 작업을 생성할 수 있습니다.

- [RUM SDK API 사용][15]
- [Datadog에서 직접][16]
- [Datadog MCP (Model Context Protocol) 서버를 통해][17]
- [Datadog API를 사용하여 프로그래밍 방식으로][18]

작업 정의 및 계측에 대한 권장 사항은 [Critical Operations 설정 모범 사례][14]를 참조하세요.

작업을 여정으로 그룹화하면 기술적 성능과 비즈니스 성과가 연결됩니다.

- 엔지니어링 팀은 **작업**을 사용하여 여정의 중요한 순간에 영향을 미치는 기술적 장애를 모니터링하고 최소화합니다.
- 비즈니스 팀은 **여정**을 사용하여 사용자 전환을 추적하고 개선합니다.

예를 들어, 전자상거래 플랫폼의 결제 과정도 하나의 여정입니다. 해당 작업에는 결제 양식 로드, 결제 수단 저장, 구매 완료 등이 포함될 수 있습니다. 이러한 작업의 상태를 모니터링하면 사용자가 결제 여정을 완료하지 못하는 시점과 이유를 파악하는 데 도움이 됩니다.

이 표에는 산업별 추가 여정 예시와 관련 작업이 나열되어 있습니다.

| 산업       | 여정  | 작업                                                                                                               |
|----------------|----------|----------------------------------------------------------------------------------------------------------------------------------|
| 소셜 네트워크 | 프로필  | 사용자가 프로필을 로드할 수 있음 <br> 사용자가 사진을 업로드할 수 있음 <br> 사용자가 상태를 업데이트할 수 있음                                  |
| 이커머스      | 결제 | 사용자가 결제 정보를 입력할 수 있음 <br> 사용자가 결제 수단을 저장할 수 있음 <br> 사용자가 결제할 수 있음                                      |
| 스트리밍      | 검색   | 사용자가 검색 결과를 찾을 수 있음 <br> 사용자가 타이틀 설명을 로드할 수 있음 <br> 사용자가 예고편 재생을 시작할 수 있음 |
| CRM            | 견적    | 사용자가 새 견적을 시작할 수 있음 <br> 사용자가 견적에 항목을 추가할 수 있음 <br> 사용자가 수신자에게 견적을 보낼 수 있음                 |

## 전제 조건 {#prerequisites}

- [RUM without Limits][11]이 조직에서 활성화되어 있어야 합니다.
- SDK API로 작업을 생성하려면 작업 정의용 클라이언트 측 API를 제공하는 지원되는 버전의 Datadog RUM SDK를 다운로드합니다.
  - [Browser (6.20.0)][1]
  - [Android (3.1.0)][2]
  - [iOS (3.1.0)][3]
  - [Electron (0.2.0)][25]
      - **참고**: 메인 프로세스에서 Electron SDK API를 호출합니다. 렌더러 프로세스에서는 Browser SDK API를 사용합니다.
  - [Flutter (3.0.0)][7]
      - **참고**: Flutter Web에서 작업은 Browser SDK를 통해 라우팅되므로 `feature_operation_vital` 실험적 기능을 활성화해야 합니다.
  - [Kotlin Multiplatform (1.4.0)][4]
  - [React Native (3.0.0)][5]
  - [Roku (1.4.0)][6]

## 포함된 메트릭으로 Critical Operations 모니터링 {#monitor-critical-operations-with-included-metrics}

Datadog은 추가 비용 없이 각 작업에 대해 두 개의 기본 메트릭을 자동으로 생성합니다. 이 메트릭은 전체 수집된 비샘플링 트래픽을 사용하며, 최소 하나의 작업을 정의한 모든 [RUM without Limits][11] 고객이 사용할 수 있습니다.

- `rum.measure.operation`은 Datadog에 보고된 작업 건수를 집계합니다.
- `rum.measure.operation.duration` Datadog에 보고된 작업의 시작과 종료 사이의 경과 시간을 측정합니다.

Datadog은 두 메트릭을 15개월 동안 보존합니다. 메트릭에는 다음 차원이 포함됩니다.

- `operation.name`, 클라이언트 측에서 정의됨
- `operation.status`, `success` 또는 `failure` 중 하나
- `operation.failure_reason`, `error`, `abandoned`, `other` 또는 `timeout`(세션이 만료되기 전에 중지되지 않은 작업) 중 하나

이 메트릭을 사용하여 작업에 대한 [메트릭 모니터][22]와 가용성 또는 지연 시간 Service Level Objectives(SLO)를 생성합니다. 권장 쿼리, 임계값 및 예제는 [Critical Operations에 대한 SLO 생성 모범 사례][23]를 참조하세요.

작업 메트릭을 보려면 {{< ui >}}RUM{{< /ui >}} > {{< ui >}}Performance Monitoring{{< /ui >}} > {{< ui >}}Operations{{< /ui >}}로 이동합니다. Operations 카탈로그는 이름이 같은 모든 작업을 그룹화합니다.

{{< img src="/real_user_monitoring/operations_monitoring/operations-monitoring-catalog-2.png" alt="작업량, 완료율 및 실패율을 보여주는 Critical Operations 카탈로그" style="width:100%;" >}}

## 조사 및 보존을 위해 작업 이벤트 사용 {#use-operation-events-for-investigation-and-retention}

각 작업은 연결된 RUM 세션 내에서 RUM 이벤트를 생성합니다. 작업 이벤트는 여러 RUM 뷰에 걸쳐 있을 수 있습니다.

[RUM Session Explorer][20]에서 보존된 세션의 작업 이벤트를 쿼리하여 작업 성능 및 실패를 조사하세요. 국가, 브라우저, 서비스와 같은 표준 RUM 이벤트 속성과 함께 작업 이벤트에는 다음과 같은 작업별 속성이 포함됩니다.

- `@operation.name`
- `@operation.status`
- `@operation.failure_reason`
- `@operation.duration`
- `@operation.start_view.name`
- `@operation.end_view.name`

[보존 필터][12]에서 동일한 속성을 사용하여 작업 활동을 기반으로 세션을 보존하세요. 예를 들어, 실패한 작업이나 지속 시간이 임계값을 초과하는 작업을 포함하는 세션을 보존하세요.

{{< img src="/real_user_monitoring/operations_monitoring/operations-monitoring-retention-filter.png" alt="작업 이벤트 속성으로 구성된 RUM 보존 필터" style="width:80%;" >}}

## SDK API로 작업 생성 {#create-operations-with-the-sdk-apis}

SDK API를 사용하여 작업을 정의하세요.

### 작업 시작 {#start-an-operation}

모든 작업을 시작할 때는 `startOperation` 호출이 필요합니다(일부 SDK에서는 이 API의 이전 이름인 `startFeatureOperation` 호출을 사용할 수 있습니다).

{{< tabs >}}
{{% tab "브라우저" %}}

```javascript
DD_RUM.init({
...,
enableExperimentalFeatures: ["feature_operation_vital"], // you need to have this flag turned on for the API to work
})

startFeatureOperation: (
name: string,
options?: {
 operationKey?: string,
 context?: Context,
 description?: string,
}) => void
```

{{% /tab %}}

{{% tab "Android" %}}

```kotlin
GlobalRumMonitor.get().startOperation(
	name: String,
	operationKey: String?,
	options: OperationOptions,
	attributes: Map<String, Any?>
)
```

{{% /tab %}}

{{% tab "iOS" %}}

```swift
RUMMonitor.shared().startOperation(
	name: String,
	operationKey: String?,
	attributes: [AttributeKey: AttributeValue]?,
	options: OperationOptions?
)
```
{{% /tab %}}

{{% tab "Electron" %}}

```javascript
import { startOperation } from '@datadog/electron-sdk';

startOperation(
	name: string,
	options?: {
		operationKey?: string,
		context?: Context,
		description?: string,
	}
)
```
{{% /tab %}}

{{% tab "React Native" %}}

```javascript
DdRum.startFeatureOperation(
	name: string,
	operationKey?: string,
	attributes?: Record<string, any>
)

```
{{% /tab %}}

{{% tab "Flutter" %}}

```dart
DatadogSdk.instance.rum?.startFeatureOperation(
    String name, {
    String? operationKey,
    Map<String, Object?> attributes = const {},
  }
)
```
Flutter Web에서 작업을 사용하려면 Browser SDK에서 `feature_operation_vital` 실험적 기능을 활성화합니다.
{{% /tab %}}

{{% tab "Roku" %}}

```brightscript
m.global.datadogRumAgent@.startOperation(
    name as string,
    operationKey = invalid as dynamic, ' optional: string or invalid for unkeyed operations
    context = {} as object             ' optional: AssocArray of custom attributes
)
```
{{% /tab %}}
{{< /tabs >}}

<div class="alert alert-warning">작업 이름에는 영문자, 숫자 또는 다음 문자만 포함할 수 있습니다 <code>- _ . @ $</code>, 공백은 포함할 수 없습니다.</div>

### 성공적으로 작업 중지 {#stop-an-operation-with-success}

시작된 모든 작업은 중지되어야 합니다. `succeedOperation` 호출로 작업을 성공 상태로 종료합니다(일부 SDK에서는 이 API의 이전 이름인 `succeedFeatureOperation` 호출을 사용할 수 있습니다).

{{< tabs >}}
{{% tab "브라우저" %}}

```javascript
succeedFeatureOperation: (
name: string,
options?: {
 operationKey?: string,
 context?: Context,
 description?: string,
}) => void
```

{{% /tab %}}

{{% tab "Android" %}}

```kotlin
GlobalRumMonitor.get().succeedOperation(
	name: String,
	operationKey: String?,
	attributes: Map<String, Any?>
)
```

{{% /tab %}}

{{% tab "iOS" %}}

```swift
RUMMonitor.shared().succeedOperation(
	name: String,
	operationKey: String?,
	attributes: [AttributeKey: AttributeValue]?
)
```

{{% /tab %}}

{{% tab "Electron" %}}

```javascript
import { succeedOperation } from '@datadog/electron-sdk';

succeedOperation(
	name: string,
	options?: {
		operationKey?: string,
		context?: Context,
		description?: string,
	}
)
```

{{% /tab %}}

{{% tab "React Native" %}}

```javascript
DdRum.succeedFeatureOperation(
	name: string,
	operationKey?: string,
	attributes?: Record<string, any>
)
```

{{% /tab %}}

{{% tab "Flutter" %}}

```dart
DatadogSdk.instance.rum?.succeedFeatureOperation(
    String name, {
    String? operationKey,
    Map<String, Object?> attributes = const {},
  }
)
```
Flutter Web에서 작업을 사용하려면 Browser SDK에서 `feature_operation_vital` 실험적 기능을 활성화합니다.

{{% /tab %}}

{{% tab "Roku" %}}

```brightscript
m.global.datadogRumAgent@.succeedOperation(
    name as string,
    operationKey = invalid as dynamic, ' optional: string or invalid for unkeyed operations
    context = {} as object             ' optional: AssocArray of custom attributes
)
```
{{% /tab %}}
{{< /tabs >}}

<div class="alert alert-warning">해당 <code>operationKey</code> 값은 시작 및 종료 작업 이벤트에서 동일해야 합니다.</div>

### 실패로 작업 중지 {#stop-an-operation-with-failure}

시작된 모든 작업은 중지되어야 합니다. `failOperation` 호출로 작업을 실패 상태로 종료합니다(일부 SDK에서는 이 API의 이전 이름인 `failFeatureOperation` 호출을 사용할 수 있습니다).

{{< tabs >}}
{{% tab "브라우저" %}}

```javascript
DD_RUM.init({
...,
enableExperimentalFeatures: ["feature_operation_vital"], // this flag needs to be enabled for the API to work
})

failFeatureOperation: (
name: string, 
failureReason: FailureReason, //'error' | 'abandoned' | 'other'
options?: {
 operationKey?: string,
 context?: Context,
 description?: string,
}) => void
```

{{% /tab %}}

{{% tab "Android" %}}

```kotlin
GlobalRumMonitor.get().failOperation(
	name: String,
	operationKey: String?,
	failureReason: FailureReason,	// ERROR, ABANDONED, OTHER
	attributes: Map<String, Any?>
)
```

{{% /tab %}}

{{% tab "iOS" %}}

```swift
RUMMonitor.shared().failOperation(
	name: String,
	operationKey: String?,
    reason: RUMFeatureOperationFailureReason,  // .error, .abandoned, .other
	attributes: [AttributeKey: AttributeValue]
)
```
{{% /tab %}}

{{% tab "Electron" %}}

```javascript
import { failOperation } from '@datadog/electron-sdk';

failOperation(
	name: string,
	failureReason: FailureReason, // 'error' | 'abandoned' | 'other'
	options?: {
		operationKey?: string,
		context?: Context,
		description?: string,
	}
)
```
{{% /tab %}}

{{% tab "Roku" %}}

```brightscript
m.global.datadogRumAgent@.failOperation(
    name as string,
    failureReason as string,           ' "error", "abandoned", or "other"
    operationKey = invalid as dynamic, ' optional: string or invalid for unkeyed operations
    context = {} as object             ' optional: AssocArray of custom attributes
)
```
{{% /tab %}}

{{% tab "React Native" %}}

```javascript
DdRum.failFeatureOperation(
	name: string,
	operationKey?: string,
	reason: FeatureOperationFailure, // 'ERROR' | 'ABANDONED' | 'OTHER'
	attributes: Record<string, any>
)

```
{{% /tab %}}

{{% tab "Flutter" %}}

```dart
DatadogSdk.instance.rum?.failFeatureOperation(
    String name,
    RumFeatureOperationFailureReason failureReason, // .error, .abandoned, .other
    {
    String? operationKey,
    Map<String, Object?> attributes = const {},
  }
)
```
Flutter Web에서 작업을 사용하려면 Browser SDK에서 `feature_operation_vital` 실험적 기능을 활성화합니다.

{{% /tab %}}

{{< /tabs >}}

### 병렬화 {#parallelization}
사용자가 여러 여정 작업을 병렬로 시작하는 경우가 있을 수 있습니다. 개별적으로 추적하려면 `startOperation`을 호출할 때 정의한 `operationKey`을 사용합니다. 나중에 다른 API에서, 예를 들어 `succeedOperation`을 호출할 때 동일한 `operationKey`을 재사용해야 합니다.

<div class="alert alert-warning">시작되었지만 명시적으로 중지되지 않은 작업은 RUM 세션이 만료되면 자동으로 종료됩니다. 이러한 작업은 <code>@operation.failure_reason:timeout</code>. <br><br> 애초에 시작되지 않은 작업 중지 API가 호출된 경우, SDK에서 내보낸 중지 이벤트는 수집 시 삭제됩니다.</div>

## Datadog에서 작업 생성 {#create-operations-from-datadog}

작업 카탈로그 또는 여정 세부 정보 보고서에서 작업을 생성할 수 있습니다.

- **작업 카탈로그**: {{< ui >}}RUM{{< /ui >}} > {{< ui >}}Operations{{< /ui >}}로 이동한 다음 {{< ui >}}New Operation{{< /ui >}}을 클릭합니다.
- **Journey Monitoring**: {{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Journey Monitoring{{< /ui >}}로 이동하여 저니를 선택하고 해당 {{< ui >}}Details Report{{< /ui >}}로 이동한 다음 {{< ui >}}New Operation{{< /ui >}}을 클릭합니다.

{{< img src="/real_user_monitoring/operations_monitoring/operations-monitoring-web-ui.png" alt="Datadog UI에서 작업을 생성하기 위한 페이지" style="width:100%;" >}}

<div class="alert alert-warning">각 RUM 애플리케이션은 Datadog UI 또는 API를 통해 생성된 최대 1000개의 작업을 지원합니다. Datadog에서 직접 생성된 작업에는 조직 전체 제한이 없습니다.</div>

### 1단계: 작업 세부 정보 입력 및 작업 범주 선택 {#step-1-enter-operation-details-and-select-the-operation-category}

작업의 RUM 애플리케이션을 선택하고 표시 이름을 입력합니다. 필요에 따라 작업에 설명을 추가할 수 있습니다.

작업의 **범주**를 선택하여 시작, 성공 및 실패 조건과 호환되는 RUM 이벤트 유형을 결정합니다. 

| 작업 범주       | 요약  | 지원되는 이벤트 유형                                                                                                            |
|----------------------------------|----------|----------------------------------------------------------------------------------------------------------------------|
| 구성 요소 로딩 | 사용자가 시작한 작업이 완료되는 데 걸리는 시간을 측정합니다.  | 시작: 작업 <br> 성공: 리소스 또는 사용자 지정 작업 <br> 실패: 리소스, 오류 또는 사용자 지정 작업 |
| 양식 제출 | 양식 제출 또는 변경이 성공하는 데 걸리는 시간을 측정합니다. | 시작: 작업 <br> 성공: 리소스, 뷰 또는 사용자 지정 작업 <br> 실패: 리소스, 오류 또는 사용자 지정 작업 |
| 페이지 또는 화면 로드 | 페이지나 화면이 로드되고 데이터를 표시하는 데 걸리는 시간을 측정합니다. | 시작: 뷰 <br>성공: 리소스, 뷰 또는 사용자 지정 작업 <br>실패: 리소스, 오류 또는 사용자 지정 작업 |
| 페이지 또는 화면 탐색 | 한 페이지나 화면에서 다른 페이지나 화면으로 이동하는 데 걸리는 시간을 측정합니다. | 시작: 작업 또는 뷰 <br>성공: 리소스, 뷰 또는 사용자 지정 작업 <br>실패: 리소스, 오류 또는 사용자 지정 작업 |
| 사용자 지정 | 이벤트 유형을 임의로 조합하여 사용자 지정 작업을 정의합니다. | 시작: 작업 또는 뷰 <br>성공: 리소스, 뷰 또는 사용자 지정 작업 <br>실패: 리소스, 오류 또는 사용자 지정 작업 |

### 2단계: 시작 이벤트 정의{#step-2-define-the-start-event}

각 작업에는 시작 RUM 이벤트가 있어야 합니다. 작업은 선택한 작업 범주에 따라 액션 또는 조회 이벤트로 시작할 수 있습니다.

### 3단계: 성공 조건 정의{#step-3-define-the-success-conditions}

각 작업에는 성공 상태로 종료되기 위한 조건이 있어야 합니다. 작업은 선택한 작업 범주에 따라 리소스, 뷰 또는 사용자 지정 액션 이벤트와 함께 성공적으로 종료될 수 있습니다.

### 4단계: 실패 조건 정의{#step-4-define-the-failure-conditions}

각 작업에는 실패 상태로 종료되기 위한 조건이 있어야 합니다.
- **오류** 실패는 리소스, 오류 또는 사용자 지정 작업으로 종료될 수 있습니다.
- **중단** 실패는 작업이 완료되기 전에 사용자가 시작 뷰에서 벗어나는 경우에 대비해 활성화할 수 있습니다.

<div class="alert alert-danger">Datadog UI 또는 API를 통해 작업을 생성한 후 메트릭이 작업 카탈로그에 나타나기까지 최대 15분이 소요될 수 있습니다.</div>

## Datadog MCP로 작업 생성{#create-operations-with-the-datadog-mcp}

작업은 [Datadog MCP][13]를 통해서도 생성할 수 있습니다.

## Datadog API로 작업 생성 {#create-operations-with-the-datadog-api}

작업은 [Datadog API][10]를 통해서도 생성할 수 있습니다.

## 작업 편집 {#edit-operations}

작업 카탈로그에서 연필 아이콘을 클릭하여 작업을 편집하세요. 생성 방식과 관계없이 모든 작업의 설명을 편집할 수 있습니다. UI 또는 API를 통해 생성된 작업은 설명을 비롯한 모든 부분을 편집할 수 있습니다.

## 작업을 여정에 연결 {#link-operations-to-journeys}

링크는 작업을 하나 이상의 여정에서 중요 경로의 일부로 표시합니다. 링크는 여정을 지원하는 작업과 동시에 실행되는 관련 없는 작업을 구분합니다.

작업을 여정에 연결하면 다음과 같은 효과가 있습니다.

- 작업에 SLO가 없는 경우, Datadog은 기준점으로 99% 목표를 가진 가용성 SLO를 생성합니다. 작업 SLO 사용자 지정에 대한 지침은 [중요 작업을 위한 SLO 생성 모범 사례][23]를 참조하세요.
- 여정의 [Journey Monitoring의 상태][9]는 연결된 작업의 SLO 중 하나라도 심각한 소진율을 보이는지 여부를 반영합니다.

### 여정 링크 관리 {#manage-journey-links}

다음 방법 중 하나로 링크를 관리하세요.

- Datadog에서 작업 세부 정보 보고서 또는 여정 [세부 정보 보고서][24]를 통해
- [RUM Operations API][10] 사용

{{< img src="/real_user_monitoring/operations_monitoring/operations-monitoring-journey-link-side-panel.png" alt="여정 링크를 관리하는 Critical Operations 세부 정보 보고서의 측면 패널." style="width:100%;" >}}

언제든지 여정에서 작업을 연결 해제할 수 있습니다. 연결을 해제해도 작업의 SLO는 유지됩니다.

## Bits AI로 근본 원인 조사 {#investigate-root-causes-with-bits-ai}

작업을 열면 RUM은 오류, 이탈, 시간 초과, 충돌 또는 느림 등 작업에 영향을 미치는 각 문제 유형별로 심각도에 따라 순위가 매겨진 권장 사항 카드를 표시합니다. 카드에서 **Investigate**를 클릭하여 문제를 코드 수준까지 분석하는 Bits Investigation을 시작하세요. 자세한 내용은 [Bits AI로 성능 최적화][8]를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/browser-sdk/releases/tag/v6.20.0
[2]: https://github.com/DataDog/dd-sdk-android/releases/tag/3.1.0
[3]: https://github.com/DataDog/dd-sdk-ios/releases/tag/3.1.0
[4]: https://github.com/DataDog/dd-sdk-kotlin-multiplatform/releases/tag/1.4.0
[5]: https://github.com/DataDog/dd-sdk-reactnative/releases/tag/3.0.0
[6]: https://github.com/DataDog/dd-sdk-roku/releases/tag/1.4.0
[7]: https://github.com/DataDog/dd-sdk-flutter/releases/tag/datadog_flutter_plugin%2Fv3.0.0
[8]: /ko/real_user_monitoring/investigate_problems/troubleshoot_with_ai/optimize_performance/#operations-monitoring
[9]: /ko/journey_monitoring/
[10]: /ko/api/latest/rum-operations/
[11]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/
[12]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[13]: /ko/mcp_server/tools/#rum
[14]: /ko/real_user_monitoring/guide/best-practices-for-operations-setup/
[15]: #create-operations-with-the-sdk-apis
[16]: #create-operations-from-datadog
[17]: #create-operations-with-the-datadog-mcp
[18]: #create-operations-with-the-datadog-api
[19]: #monitor-critical-operations-with-included-metrics
[20]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/
[21]: #use-operation-events-for-investigation-and-retention
[22]: /ko/monitors/types/metric/
[23]: /ko/real_user_monitoring/guide/best-practices-for-creating-slos-on-operations/
[24]: /ko/journey_monitoring/details_report/
[25]: https://github.com/DataDog/electron-sdk/releases/tag/v0.2.0