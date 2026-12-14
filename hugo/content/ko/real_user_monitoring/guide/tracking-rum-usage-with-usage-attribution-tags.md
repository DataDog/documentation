---
aliases:
- /ko/real_user_monitoring/guide/track-rum-usage-with-attribution-tags/
beta: true
description: 사용자 지정 속성 태그를 사용한 RUM 사용량 추적 방법
further_reading:
- link: /account_management/billing/usage_attribution/
  tag: 설명서
  text: 플랜 및 사용량 설정
title: 사용량 속성 태그로 RUM 사용량 추적
---
## 개요 {#overview}

[Usage Attribution][1] 페이지는 데이터 사용량 및 사용 유형과 관련된 정보와 기능을 제공합니다. 기본적으로 데이터 사용량은 제품, 조직 또는 태그 키와 같은 더 넓은 범주별로 조회하고 필터링할 수 있습니다. 조직당 최대 3개의 사용량 속성 태그를 정의하고 각 RUM 애플리케이션에 대해 UI에서 직접 관리할 수 있습니다.

이 가이드에서는 다음 작업을 수행하는 방법을 설명합니다.

- Usage Attribution 페이지에서 사용자 지정 범주별로 조회할 수 있도록 RUM 사용량 속성을 구성합니다(실제 값의 +/- 20% 정확도). 이를 통해 단일 집계 수치를 보는 대신 부서, 제품 또는 기타 범주별로 RUM 세션과 비용을 추적할 수 있습니다.
- 조직 수준에서 태그를 설정하도록 강제합니다(권장).

예를 들어, 이 가이드에서는 부서별로 RUM 사용량을 추적하는 방법을 단계별로 설명합니다.

## RUM 사용량 속성 설정 {#set-up-rum-usage-attribution}

SDK 수준에서 RUM 사용량 속성 태그를 설정할 수 있습니다.

### 태그 확인 {#check-your-tags}

사용량 범주는 태그에 의해 결정됩니다. RUM 사용량 속성을 설정하기 전에 사용하려는 태그가 Usage Attribution 페이지에 구성되어 있는지 확인하세요. {{< ui >}}Edit tags{{< /ui >}} 클릭 후 사용량을 확인하는 데 사용할 태그를 선택하고 {{< ui >}}Save{{< /ui >}} 클릭합니다. 이 예시에서는 'department'를 태그로 추가했습니다.

{{< img src="real_user_monitoring/guide/rum-usage-attribution-tags/rum-use-attribution-tags-1.jpeg" alt="Usage Attribution 페이지의 태그 확인" style="width:100%;">}}

**브라우저 세션**에 대한 태그를 설정하려면 세션 시작 시(`datadogRum.init` 호출 직후) [`setGlobalContextProperty`][3] 메서드를 사용하여 RUM 전역 컨텍스트를 설정하세요. 예를 들어, 마케팅 부서에 대해 추적할 수 있도록 세션에 태그를 지정하는 방법은 다음과 같습니다. 

```javascript
datadogRum.setGlobalContextProperty('department', 'marketing');
```

**모바일 세션**에 대한 태그를 설정하려면 [`addAttribute`][5] 메서드를 사용하세요. 아래는 예시입니다.

```
//Android
GlobalRumMonitor.get().addAttribute("department", "marketing")

//iOS
RumMonitor.shared().addAttribute(forKey: "department", value: "marketing")
```

**참고**: 일부 태그는 기본적으로 포함되어 있습니다(`service`, `env`, `version`, `application.id`, `application.name`). 그 외의 경우에는 위 메서드를 사용하여 전역 컨텍스트를 설정하세요.

이 단계를 배포한 후에는 추가한 태그에 따라 새로운 RUM 세션이 추적됩니다.

## RUM 사용량 보기 {#view-rum-usage}
새로 태그가 지정된 세션은 [Usage Attribution][1] 페이지에 표시됩니다. RUM with Session Replay Sessions 및 RUM Sessions 열을 확인하면 부서별 세션 수를 볼 수 있습니다.

{{< img src="real_user_monitoring/guide/rum-usage-attribution-tags/rum-use-attribution-tags-3.png" alt="부서별 RUM 사용량 보기" style="width:100%;">}}

사용량 정보는 [`GetHourlyUsageAttribution`][5] 엔드포인트를 통해서도 확인할 수 있습니다.

## 조직 수준에서 태그 설정 강제 {#enforce-tags-to-be-set-at-the-org-level}

RUM 애플리케이션에 사용량 속성 태그를 의무화하여 Datadog 청구 금액에서 각 애플리케이션이 차지하는 비중을 추적하세요. 이 설정은 애플리케이션을 계측하거나 재계측할 필요 없이 적용할 수 있습니다. 이 설정이 활성화되면 Datadog에서 RUM 애플리케이션을 생성하거나 업데이트할 때 태그를 설정해야 합니다.

**참고**: 데이터 수준(SDK에서 수집한 이벤트)과 애플리케이션 수준 모두에서 속성 태그가 설정된 경우, Datadog은 애플리케이션 수준에서 설정된 정보를 사용합니다.

상위 및 하위 조직이 있는 Datadog 환경에서 두 조직 모두에 이 설정이 적용된 경우, 각각 속성 태그를 설정해야 합니다. 예를 들어 상위 조직에서 태그 3개를 요구하고 하위 조직에서 태그 2개를 요구하는 경우, 하위 조직은 상위 조직의 태그를 상속받으므로 하위 조직의 애플리케이션당 필요한 태그는 총 5개가 됩니다(이 예에서 상위 조직의 애플리케이션에는 태그 3개만 필요합니다).

**참고**: 상위 조직에서 태그가 강제되지 않는 경우에도 하위 조직은 상위 조직으로부터 태그를 상속받습니다.

1. RUM Settings Write 및 Usage Edit 권한이 있는지 확인하세요.
2. {{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Real User Monitoring{{< /ui >}} > {{< ui >}}Manage Applications{{< /ui >}} > {{< ui >}}Enforce Usage Attribution{{< /ui >}}로 이동하세요.
3. 토글을 클릭해 {{< ui >}}Enforce tags for usage attribution on all applications{{< /ui >}}로 전환합니다. 이 기능을 사용하도록 설정하면 모든 태그가 설정된 경우에만 앱을 생성하거나 업데이트할 수 있습니다.

   {{< img src="real_user_monitoring/guide/rum-usage-attribution-tags/enforce-usage-attribution-toggle-1.png" alt="애플리케이션 수준에서 Enforce Usage Attribution Tags 설정을 전환합니다." style="width:100%;">}}

   이 설정을 활성화하면 이전에 생성된 앱의 태그 값이 비어 있게 되므로 수동으로 값을 채워 넣어야 합니다.

### RUM 애플리케이션의 사용량 속성 태그 관리 {#manage-usage-attribution-tags-for-your-rum-applications}
사용량 속성 태그를 의무화하고 구성한 후에는 RUM 세션에 해당 태그를 지정할 수 있습니다. 

UI에서 애플리케이션의 사용량 속성 태그를 관리하려면 다음을 수행합니다.

1. [RUM Application Management][2] 페이지로 이동합니다.
2. 새 애플리케이션을 생성하거나 기존 애플리케이션을 업데이트할 때 필수 태그 중 몇 개가 추가되었는지 확인할 수 있습니다.
3. [구성된 사용량 속성 태그][6]를 할당하려면 {{< ui >}}Edit tags{{< /ui >}}를 클릭합니다.
4. {{< ui >}}Save Changes{{< /ui >}}를 클릭합니다.

{{< img src="real_user_monitoring/guide/rum-usage-attribution-tags/enforce-usage-attribution-tags.png" alt="태그를 의무화한 후 필수 사용량 속성 태그를 추가하라는 메시지." style="width:60%;">}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/billing/usage-attribution
[2]: https://app.datadoghq.com/rum/list
[3]: /ko/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-global-attributes
[4]: /ko/api/latest/usage-metering/#get-hourly-usage-attribution-v1
[5]: /ko/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=android#add-global-attributes
[6]: /ko/real_user_monitoring/guide/tracking-rum-usage-with-usage-attribution-tags/#check-your-tags