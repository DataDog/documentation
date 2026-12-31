---
aliases:
- /ko/real_user_monitoring/managed_archive/
description: 수집된 모든 RUM 세션을 저장하고 필요할 때 전체 조사를 위해 특정 세션을 복구합니다.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: 설명서
  text: 보존된 데이터 탐색
- link: /real_user_monitoring/retain_and_recover_valuable_sessions/
  tag: 설명서
  text: 가치 있는 세션 보존 및 복구
- link: /real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
  tag: 설명서
  text: 보존 필터 구성
- link: https://www.datadoghq.com/blog/rum-managed-archive/
  tag: 블로그
  text: RUM Managed Archive로 사용자 세션 저장 및 복구
site_support_id: rum_managed_archive
title: Managed Archive에서 세션 복구
---
## 개요 {#overview}

Datadog의 [RUM without Limits][1]는 보존 필터에 의해 세션 데이터의 일부만 보존되더라도 애플리케이션 상태 및 성능에 대한 정확한 장기 개요를 제공합니다. 하지만 예상치 못한 지원 티켓을 해결하거나, 규정 준수 감사를 수행하거나, 소급 조사를 수행할 때 어떤 세션이든 유용할 수 있습니다.

RUM Managed Archive는 **안전망** 역할을 하여 팀이 다음을 수행할 수 있도록 합니다.

- **모두 저장**: 모든 세션을 1개월, 3개월 또는 6개월 동안 자동으로 저장합니다.
- **온디맨드 복구**: 전체 조사를 위해 특정 세션을 다시 불러옵니다.
- **심층 조사**: 일반적으로 보존된 세션처럼 복구된 세션을 탐색합니다.

일반 사용 사례에는 다음이 포함됩니다.

- 고객 지원 티켓을 해결하기 위해 보존 필터로 보존되지 않은 세션 복구
- 규정 준수 또는 내부 지침을 충족하기 위해 특정 시간대의 세션 감사
- 운영 환경의 인시던트 또는 회귀 발생 후 소급하여 세션 조사
- 데이터 손실 부담 없이 더 긴 조사를 위해 세션 보존 기간 연장

## 작동 방식 {#how-it-works}

Managed Archive를 활성화하면 수집된 모든 세션(Synthetic Monitoring 세션 제외)이 구성된 저장 기간 동안 자동으로 저장됩니다. 이러한 세션은 [RUM Explorer][2]와 분리된 전용 {{< ui >}}Managed Archive{{< /ui >}} UI에서 액세스할 수 있습니다.

<div class="alert alert-info">이러한 세션의 세션 리플레이는 자체 <a href="/data_security/data_retention_periods/">데이터 보존 기간</a> (기본값 30일, <a href="/session_replay/#extend-data-retention">확장 보존</a> 시 최대 15개월)을 따릅니다.</div>

{{< img src="real_user_monitoring/managed_archive/managed_archive_ui.png" alt="경량 인덱싱된 속성이 포함된 저장된 세션의 표를 보여주는 Managed Archive UI" style="width:100%;" >}}

보존 필터에 의해 보존되거나 이미 복구된 세션을 포함한 모든 저장된 세션이 {{< ui >}}Managed Archive{{< /ui >}} UI에 표시됩니다. 세션을 탐색하고 복구할 세션을 식별하는 데 다음 세션 태그와 속성을 사용할 수 있습니다.

| 속성 | 설명 |
|---|---|
| `@account.id` | 계정 ID |
| `@application.id` | RUM 애플리케이션 ID |
| `@session.id` | 고유 세션 ID |
| `@timestamp` | 세션 타임스탬프 |
| `@usr.anonymous_id` | 익명 사용자 ID |
| `@usr.id` | 사용자 ID |
| `country` | 세션의 국가 |
| `service` | 서비스 이름 |
| `version` | 애플리케이션 버전 |

세션이 복구되면 {{< ui >}}Managed Archive{{< /ui >}} UI의 해당 행이 시각적으로 표시되며 RUM Explorer에서 해당 세션을 사용할 수 있게 됩니다.

## 권한 {#permissions}

Managed Archive 및 Recovery에 대한 액세스는 역할 기반 액세스 제어(RBAC)를 통해 제어됩니다.

| 권한 | 기능 | 기본 역할 |
|---|---|---|
| RUM Managed Archive Read | Managed Archive 구성 및 저장된 세션을 볼 수 있지만 구성을 편집하거나 세션을 복구할 수는 없음 | Standard |
| RUM Managed Archive Config Write | 애플리케이션의 세션 저장을 켜거나 끄기 | Admin |
| RUM Recovery Index | 세션 복구 | Admin |

## 설정 {#setup}

<div class="alert alert-info">이 기능을 사용하려면 조직에서 <a href="/real_user_monitoring/retain_and_recover_valuable_sessions/">RUM without Limits</a>를 사용해야 합니다.</div>

애플리케이션의 세션 저장 활성화:

1. Datadog에서 {{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Real User Monitoring{{< /ui >}} > {{< ui >}}Manage Applications{{< /ui >}}로 이동합니다.
2. 애플리케이션을 선택합니다.
3. {{< ui >}}Routing{{< /ui >}} > {{< ui >}}Managed Archive{{< /ui >}}로 이동합니다.
4. {{< ui >}}Enable Managed Archive{{< /ui >}}을 켜고 저장 기간을 선택합니다.

{{< img src="real_user_monitoring/managed_archive/managed_archive_setup.png" alt="Store sessions 토글이 표시된 Managed Archive 구성 패널" style="width:70%;" >}}

애플리케이션 수준에서 구성하므로 애플리케이션마다 서로 다른 세션 저장 전략을 적용할 수 있습니다.

## 세션 복구{#recover-sessions}

{{< ui >}}Managed Archive{{< /ui >}} UI에서 복구하려는 세션 행에 있는 {{< ui >}}Recover{{< /ui >}} 버튼을 클릭합니다.

복구된 세션은 모든 이벤트 및 속성과 함께 30일 동안 사용할 수 있습니다. 복구된 세션은 보존 필터에 의해 보존된 세션과 동일한 조사 기능을 가집니다.

세션을 복구한 후 다음을 쿼리하여 RUM Explorer에서 찾으세요.

- `@session.retention_reason:recovery`
- `@session.matching_retention_filter.name:recovery`
- `@session.matching_retention_filter.id:recovery`

처음에 보존 필터에 의해 보존되었던 복구된 세션에는 `@session.was_retained:true`이 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/
[2]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/