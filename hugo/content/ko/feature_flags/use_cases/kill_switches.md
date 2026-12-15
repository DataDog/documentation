---
description: 부울 기능 플래그를 킬 스위치로 사용하여 재배포 없이 기능을 즉시 비활성화하세요.
further_reading:
- link: /feature_flags/client/
  tag: 설명서
  text: 클라이언트 측 SDK
- link: /change_tracking/change_types/feature_flags/
  tag: 설명서
  text: Feature Flag 변경 추적
title: 킬 스위치
---
**킬 스위치**는 기본 상태가 **on** (`true`)인 부울 기능 플래그입니다. `false` 값을 제공하는 타겟팅 규칙을 추가하여 킬 스위치를 작동시키기 전까지는 기능이 정상적으로 실행됩니다.

배포를 기다릴 필요 없이 Datadog을 사용하여 위험하거나 손상된 기능을 꺼야 할 때 킬 스위치를 사용하세요. 인시던트 발생 시, 운영 및 엔지니어링 팀은 애플리케이션의 나머지 부분이 계속 실행되는 동안 고객에게 미치는 영향을 신속하게 차단할 수 있습니다.

## 킬 스위치 설정 {#set-up-a-kill-switch}

### 1단계: 부울 플래그 생성 {#step-1-create-a-boolean-flag}

1. [**Create Feature Flag**][1]로 이동하세요.
2. 변형 유형을 **Boolean**으로 설정하세요.
3. 플래그를 **Permanent**로 표시하세요.
4. **Variants** 섹션에서 **True** 변형 옆의 **Make Default**를 클릭하세요. 이렇게 하면 모든 대상에게 기본적으로 `true` 값이 제공됩니다.

    {{< img src="feature_flags/kill_switch_make_default.png" alt="플래그 생성 양식의 Variants 섹션으로, True 변형 옆에 Make Default가 강조 표시된 부울 변형을 보여줍니다." style="width:90%;" >}}

5. 플래그를 저장하세요.

### 2단계: 애플리케이션에서 플래그 평가 {#step-2-evaluate-the-flag-in-your-application}

기능 코드를 부울 평가 및 `true` 폴백으로 감싸세요. 폴백은 플래그 구성을 사용할 수 없는 경우에도 기능이 활성화된 상태를 유지하도록 합니다.

{{< programming-lang-wrapper langs="javascript,python,go" >}}

{{< programming-lang lang="javascript" >}}

```javascript
import { OpenFeature } from '@openfeature/web-sdk';

const client = OpenFeature.getClient();
const fallback = true;
const showFeature = await client.getBooleanValue('my-kill-switch-flag', fallback);

if (showFeature) {
  // Feature code here
}
```

{{< /programming-lang >}}

{{< programming-lang lang="python" >}}

```python
enabled = client.get_boolean_value("my-kill-switch-flag", True, eval_ctx)
if enabled:
    # Feature code here
    pass
```

{{< /programming-lang >}}

{{< programming-lang lang="go" >}}

```go
enabled, _ := client.BooleanValue(ctx, "my-kill-switch-flag", true, evalCtx)
if enabled {
    // Feature code here
}
```

{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

프로덕션 환경에서 플래그를 활성화하기 전에 플래그 확인 코드가 포함된 애플리케이션을 배포하세요.

### 3단계: 플래그 활성화 {#step-3-enable-the-flag}

대상 환경에서 플래그를 활성화하세요. 이 단계에서는 타겟팅 규칙이 필요하지 않으며, 플래그는 기본적으로 모든 대상에게 `true` (기능 켜짐)을 제공합니다.

### 4단계: 킬 스위치 실행 {#step-4-enact-the-kill-switch}

기능을 비활성화해야 할 때(예: 회귀 발생 시 또는 타사 통합에서 요청을 보내지 못하게 하려는 경우) `false` 값을 제공하는 타겟팅 규칙을 추가하세요.

1. Datadog에서 플래그로 이동하세요.
2. 영향을 받는 대상에게 `false` 값을 제공하는 타겟팅 규칙을 추가하세요.
3. 규칙을 저장하세요. SDK는 다음 구성 새로 고침 시 `false` 값을 제공하며, 영향을 받는 대상에 대해서는 기능 코드 경로의 실행이 중지됩니다.

## 모범 사례 {#best-practices}

- 플래그를 사용할 수 없어도 기능이 활성화된 상태를 유지하도록 `true` 값을 폴백으로 사용하세요. 연결 문제로 기능이 의도치 않게 꺼지는 것을 방지할 수 있습니다.
- 플래그를 **Permanent**로 표시하세요. 킬 스위치는 장기간 사용하도록 설계되었으며, Permanent로 표시하면 [오래된][2] 플래그로 표시되는 것을 방지할 수 있습니다.
- 프로덕션 환경에서 사용하기 전에 스테이징 환경에서 킬 스위치를 테스트하세요.
- 평가 추적을 사용하여 인시던트 발생 시 플래그 상태를 확인하세요.
- 킬 스위치를 실행하기 전에 [Change Tracking][3]을 사용하여 회귀에 앞서 발생한 플래그 변경 사항을 확인하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/feature-flags/create
[2]: /ko/feature_flags/concepts/stale_flags/
[3]: /ko/change_tracking/change_types/feature_flags/