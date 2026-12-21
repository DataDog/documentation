---
description: 클라이언트 및 서버 애플리케이션에서 플래그 평가 텔레메트리와 실험 참여에 대한 대상별 제어 기능을 이해합니다.
further_reading:
- link: /feature_flags/client/
  tag: 설명서
  text: 클라이언트 측 Feature Flags
- link: /feature_flags/concepts/experiments/
  tag: 설명서
  text: Feature Flags 및 실험
- link: /feature_flags/concepts/evaluation_context/
  tag: 설명서
  text: 평가 컨텍스트
title: 플래그 평가 및 Experimentation 옵트아웃
---
## 개요 {#overview}

애플리케이션은 플래그 평가 텔레메트리 수집 및 실험 참여에 대해 별도의 기본 설정을 가질 수 있습니다. 플래그 평가 텔레메트리 수집 거부는 플래그 평가 데이터 수집을 제어합니다. Experimentation 참여 거부는 어떤 실험 할당이 대상에 변형을 할당할 수 있는지 제어합니다.

이러한 제어 기능은 독립적입니다. 플래그 평가 텔레메트리 수집을 억제해도 대상이 실험에서 제외되지는 않습니다. 대상을 실험에서 제외해도 플래그 평가 텔레메트리 수집이 억제되지는 않습니다.

이 페이지는 클라이언트 및 서버 SDK 통합에 대한 공통 개념을 설명합니다. 지원, 구성 이름 및 컨텍스트 업데이트 동작은 SDK 및 버전에 따라 다릅니다. 제어 기능을 사용하기 전에 [SDK 지원](#sdk-support) 섹션의 표를 확인하세요. 각 SDK 가이드는 구성 및 예제를 제공합니다.

## SDK 지원 {#sdk-support}

### 클라이언트 SDK {#client-sdks}

제어 기능마다 최소 SDK 버전이 다릅니다.

| SDK | 플래그 평가 텔레메트리 수집 거부 | Experimentation 참여 거부 |
| --- | --- | --- |
| [브라우저][2] (`@datadog/openfeature-browser`) | `2.2.0` | `2.2.0` |
| [iOS][4] (`DatadogFlags`) | `3.21.0` | `3.22.0` |
| [Android][5] (`dd-sdk-android-flags` 및 `dd-sdk-android-flags-openfeature`) | `3.16.0` | `3.17.0` |

동일한 릴리스의 Android Flags 및 OpenFeature 아티팩트를 사용하세요. 사전 계산된 Experimentation 참여 거부 기능은 선택한 정책에 대한 delivery-service 지원도 필요합니다.

### 서버 SDK {#server-sdks}

제어 기능마다 최소 SDK 버전이 다릅니다.

| SDK | 플래그 평가 텔레메트리 수집 거부 | Experimentation 참여 거부 |
| --- | --- | --- |
| [Go][6] (`dd-trace-go/v2`) | `2.12.0` | `2.12.0` |
| [Java][7] (`dd-openfeature`) | `1.68.0` | `1.69.0` |
| [Ruby][8] (`datadog`) | `2.47.0` | `2.49.0` |

세 가지 서버 SDK 모두 나열된 버전에서 즉시 모드와 향후 실험 전용 모드를 지원합니다.

구성을 통해 백분율 롤아웃 및 여전히 무작위화되는 완료된 실험을 제외 대상으로 표시할 수도 있습니다. Experimentation 참여 거부는 대조군 변형을 강제하지 않습니다.

## 제어 기능 선택 {#choose-a-control}

*평가*는 플래그 값을 읽습니다. *노출*은 대상에게 제공된 실험 변형을 기록합니다. *할당*은 타겟팅 규칙이 플래그 변형을 할당하는 방법을 정의합니다.

| 목표 | 제어 기능 | 플래그 값에 미치는 영향 | 실험 노출에 미치는 영향 |
| --- | --- | --- | --- |
| 대상에 대한 플래그 평가 텔레메트리 수집 억제 | 플래그 평가 텔레메트리 수집 거부 | 이 제어 기능은 플래그 값을 재정의하지 않습니다. | 노출은 활성화된 상태로 유지됩니다. |
| 실험 할당에서 대상 제외 | 즉시 Experimentation 참여 거부 | 실험 할당을 건너뛰고 일반 기능 할당을 계속 진행합니다. | 건너뛴 할당은 노출을 생성하지 않습니다. |
| 대상의 기본 설정 타임스탬프 시점 또는 그 이후에 활성화된 실험 할당 제외 | 향후 실험 전용 Experimentation 참여 거부 | 이전 실험 할당은 계속 적용 대상이며, 이후 할당은 건너뜁니다. | 적격한 이전 할당은 여전히 노출을 생성할 수 있습니다. |

애플리케이션에 두 가지 동작이 모두 필요한 경우 두 제어 기능을 모두 사용하세요. 노출 로깅 설정을 Experimentation 참여 거부의 대체 수단으로 사용하지 마세요. 노출 로깅을 비활성화하면 노출 기록은 중단되지만 실험 할당은 방지되지 않습니다.

## 플래그 평가 텔레메트리 수집 거부 {#flag-evaluation-opt-out}

대상 수준의 플래그 평가 텔레메트리 수집 거부 기능은 SDK에서 명시적으로 활성화해야 합니다. 브라우저, iOS 및 OpenFeature 통합은 `dd_evaluation_telemetry_opt_out` 평가 컨텍스트 속성에서 부울 값 `true`을 사용합니다. 누락된 속성, `false` 및 기타 유형은 억제를 활성화하지 않습니다. 예를 들어, 문자열 `'true'`은 부울 값 `true`과 다릅니다.

네이티브 Android 클라이언트의 경우 `setEvaluationTelemetryOptOut(true)`을 사용하세요. 해당 타겟팅 컨텍스트에는 문자열이 포함되어 있으므로, 문자열 컨텍스트 속성은 텔레메트리 억제를 활성화할 수 없습니다.

이 제어 기능은 새로운 평가 이벤트, 집계된 평가 수, 평가 메트릭 및 SDK가 제공하는 자동 RUM 또는 추적 스팬 주석을 억제합니다. 노출을 억제하거나 실험 적격성을 변경하지는 않습니다. 대기 중인 이벤트나 기존 RUM 주석을 제거하지는 않습니다.

제어 기능 자체는 타겟팅이나 플래그 값을 변경하지 않습니다. 타겟팅 규칙이 참여 거부 속성을 사용하는 경우, 해당 값을 변경하면 할당이 변경될 수 있습니다. 컨텍스트 새로 고침 동작은 SDK에 따라 다릅니다.

플래그 평가 텔레메트리 수집을 재개하려면 속성을 `false`로 설정하거나 SDK의 컨텍스트 업데이트 API를 통해 제거하세요. 네이티브 Android의 경우 `setEvaluationTelemetryOptOut(false)`을 호출하세요. 대상 식별자와 기타 타겟팅 속성을 유지하세요.

### 클라이언트 전체 텔레메트리 설정 {#client-wide-telemetry-settings}

클라이언트 전체 설정은 해당 클라이언트에 대해 실행할 텔레메트리 통합을 결정합니다. 대상 수준에서 플래그 평가 텔레메트리 수집을 거부하면 해당 대상의 플래그 평가 텔레메트리가 선택적으로 억제됩니다. 애플리케이션이 비활성화한 통합을 활성화하지 않습니다.

예를 들어, 클라이언트에 대한 집계 평가 추적을 비활성화하면 모든 대상의 집계 수가 더 이상 기록되지 않습니다. 대상 수준의 플래그 평가 텔레메트리 수집 거부 기능을 사용해도 수집을 거부하지 않은 대상에 대한 추적은 계속 사용할 수 있습니다.

클라이언트 전체 설정은 [플랫폼별 텔레메트리 옵션][3]을 참조하세요.

## Experimentation 참여 거부 모드 {#experimentation-opt-out-modes}

애플리케이션은 실험 정책을 선택하고 각 대상의 기본 설정 타임스탬프를 저장합니다. `dd_experimentation_opt_out_at` 컨텍스트 속성은 해당 타임스탬프를 전달합니다. 실험 참여를 거부하지 않은 대상에 대해서는 해당 속성을 생략하세요.

| 모드 | 동작 |
| --- | --- |
| 비활성화됨 | 참여 거부 속성을 무시합니다. |
| 즉시 | 유효한 기본 설정 타임스탬프가 있는 경우 실험 노출 로그를 남기는 모든 할당을 건너뜁니다. |
| 향후 실험 전용 | 기본 설정 타임스탬프보다 이전에 활성화된 노출 기록 할당을 유지합니다. 타임스탬프 시점 또는 그 이후에 활성화되었거나 활성화 메타데이터가 없는 할당을 건너뜁니다. |

이 정책은 대조군 변형, 실험군 변형 및 100% 실험 할당에 적용됩니다. 브라우저 홀드아웃도 동일한 정책을 사용합니다. 평가는 기존 순서대로 일반적인 기능 할당을 통해 계속됩니다. 일치하는 항목이 없으면 SDK는 애플리케이션 기본값을 반환합니다.

### 즉시 철회 {#immediate-withdrawal}

즉시 모드는 SDK가 기본 설정을 적용하는 즉시 대상을 제외합니다. 타임스탬프까지 기다리지 않습니다. 유효한 미래 타임스탬프 또한 즉시 제외 처리됩니다.

이미 실험 변형을 받은 대상은 참여 거부 후 다른 값을 받을 수 있습니다. 실험 결과를 해석할 때 이 변경 사항을 고려하세요. Experimentation 참여 거부는 이전 노출을 삭제하거나 실험 기록을 다시 작성하지 않습니다.

### 향후 실험에만 적용 {#future-experiments-only}

이 모드는 할당의 활성화 시간과 대상의 기본 설정 타임스탬프를 비교합니다. 대상이 이전에 등록했는지는 확인하지 않습니다.

예를 들어, 대상이 `2026-10-19T12:00:00Z`에 옵트아웃하는 경우:

- `2026-10-18T12:00:00Z`에 활성화된 할당은 대상이 한 번도 받지 않았더라도 계속 유효합니다.
- `2026-10-19T12:00:00Z`에 정확히 활성화된 할당은 제외됩니다.
- 그 시간 이후에 활성화된 할당은 제외됩니다.
- 활성화 메타데이터가 없는 할당은 제외됩니다.

컷오프는 즉시 적용됩니다. 미래 컷오프는 해당 컷오프 이전에 활성화된 할당을 허용하며, 미래의 기본 설정 변경을 예약하지는 않습니다.

### 기본 설정 저장 및 업데이트 {#store-and-update-the-preference}

대상이 기본 설정을 결정한 시점의 타임스탬프를 저장하세요. 애플리케이션 재시작 및 기본 설정을 공유하는 클라이언트 전반에서 해당 타임스탬프를 재사용하세요. 초기화할 때마다 새 타임스탬프를 생성하면 future-experiments-only 모드에서 계속 대상에 포함되는 실험이 달라집니다.

`2026-10-19T12:00:00Z`처럼 시간대가 포함된 타임스탬프를 사용하세요. SDK의 타임스탬프 유효성 검사 요구 사항을 따르세요. 이 속성에는 불리언 값이나 빈 문자열을 사용하지 마세요.

기본 설정을 업데이트할 때 `targetingKey`와 같은 대상 식별자를 변경하지 마세요. 실험을 다시 허용하려면 SDK의 컨텍스트 업데이트 API를 통해 타임스탬프 속성을 제거하세요.

사전 계산된 할당의 경우, 전달 서비스는 선택된 정책을 지원해야 합니다. 클라이언트는 업데이트된 컨텍스트에 대한 할당을 가져와야 합니다. 애플리케이션 기본값을 선택하기 전에 새로 고침, 캐시 및 오류 동작에 대한 SDK 가이드를 확인하세요.

## 서버 SDK 구성 {#configure-server-sdks}

초기화 전에 공급자를 구성하세요. 그런 다음 각 평가의 컨텍스트에 대상의 기본 설정을 제공하세요. SDK가 지원하는 경우 요청 로컬 컨텍스트를 사용하세요. 개별 요청에 대해 공유 전역 컨텍스트를 대체하지 마세요.

서버 SDK에서 이러한 배포 설정은 각각 독립적으로 지원을 활성화합니다.

```bash
export DD_FEATURE_FLAGS_EVALUATION_TELEMETRY_PER_SUBJECT_OPT_OUT_ENABLED=true
export DD_FEATURE_FLAGS_EXPERIMENTATION_OPT_OUT_MODE=immediate
```

첫 번째 설정은 불리언 텔레메트리 속성을 활성화하며, 모든 대상에 대해 텔레메트리를 억제하지는 않습니다. 두 번째 설정은 실험 정책을 선택합니다. 두 제어 항목 모두 기본적으로 비활성화되어 있습니다. 사용 가능한 경우 명시적 공급자 옵션이 우선합니다.

옵트아웃한 각 대상에 대해 해당 컨텍스트 속성에 불리언 `true`과 저장된 타임스탬프를 제공하세요. 텔레메트리를 재개하려면 불리언 `false`를 제공하거나 해당 컨텍스트 계층에서 속성을 제거하세요. 실험을 다시 허용하려면 해당 컨텍스트 계층에서 타임스탬프를 제거하세요. 평가에서 속성을 생략해도 상속된 값은 제거되지 않습니다. `null` 또는 빈 문자열을 옵트인 값으로 보내지 마세요.

공급자가 유효한 구성을 수신한 후, 활성화된 실험 모드는 형식이 잘못된 타임스탬프를 잘못된 컨텍스트 오류로 거부하고 애플리케이션의 기본값을 반환합니다. 비활성화된 모드는 타임스탬프 속성을 무시합니다. future-experiments-only 모드를 지원하는 SDK만 `future_experiments_only`를 허용합니다.

## 이러한 제어 항목의 범위 {#scope-of-these-controls}

이러한 제어 항목은 애플리케이션의 동의 시스템을 대체하지 않습니다. 기본 설정을 수집하고 저장하여 각 클라이언트에 전달하는 일은 애플리케이션이 담당합니다.

할당 요청 및 허용된 노출에는 여전히 대상 데이터가 포함될 수 있습니다. 어떤 제어 항목도 관련 없는 애플리케이션 텔레메트리 또는 고객 정의 후크를 비활성화하지 않습니다. 애플리케이션에 더 광범위한 수집 제어가 필요한 경우 다른 SDK 통합을 별도로 구성하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/feature_flags/client/
[2]: /ko/feature_flags/client/javascript/#control-flag-evaluation-telemetry-and-experiment-participation
[3]: /ko/feature_flags/client/#telemetry-options-by-platform

[4]: /ko/feature_flags/client/ios/#control-flag-evaluation-telemetry-and-experiment-participation
[5]: /ko/feature_flags/client/android/#control-flag-evaluation-telemetry-and-experiment-participation

[6]: /ko/feature_flags/server/go/#control-flag-evaluation-telemetry-and-experiment-participation
[7]: /ko/feature_flags/server/java/#control-flag-evaluation-telemetry-and-experiment-participation
[8]: /ko/feature_flags/server/ruby/#control-flag-evaluation-telemetry-and-experiment-participation