---
description: Cross-Org Visibility, Shared Dashboards 및 Organization Groups를 사용하여 여러
  Datadog 조직 간에 데이터와 뷰를 공유하세요.
further_reading:
- link: /account_management/multi_organization/
  tag: 설명서
  text: 다중 조직 계정 관리
- link: /dashboards/sharing/
  tag: 설명서
  text: Dashboard Sharing
- link: /dashboards/sharing/shared_dashboards/#embedded-shared-dashboards
  tag: 설명서
  text: Dashboard 임베딩
title: 조직 간 공유
---
## 개요 {#overview}

귀하의 기업이 [여러 Datadog 조직][1]을 사용하는 경우, 조직 간에 데이터나 뷰를 공유해야 합니다. 중앙 관찰 가능성 팀은 모든 조직의 상태에 대한 통합 뷰가 필요할 수 있습니다. 임원은 여러 부서의 비즈니스 메트릭을 보여주는 단일 대시보드를 원할 수 있습니다. 인수 후에는 조직을 즉시 병합하지 않고 점진적으로 통합해야 할 수 있습니다.

이 섹션에서는 조직 간 공유에 사용할 수 있는 메커니즘과 각각을 사용하는 시기에 대해 설명합니다.

## Cross-Org Visibility {#cross-org-visibility}

[Cross-Org Visibility][2]를 사용하면 연결된 조직(일반적으로 상위 조직) 내의 대시보드에서 여러 하위 조직의 데이터를 쿼리하고 표시할 수 있습니다. 이는 사용자가 조직 간에 전환할 필요 없이 중앙 집중식 보고를 수행하는 데 유용합니다.

### 사용 사례 {#use-cases}

- **단일 뷰에서 모든 조직의 시스템 상태를 보여주는 중앙 관찰 가능성 또는 SRE 대시보드**
- **임원 보고**: 여러 부서 또는 자회사의 메트릭을 집계한 보고
- **인수 후 통합**: 전체 마이그레이션 전에 인수된 조직의 데이터를 기존 데이터와 함께 표시

### 작동 방식 {#how-it-works}

Cross-Org Visibility를 사용하면 연결된 조직에서 데이터를 가져오는 대시보드 위젯을 만들 수 있습니다. 데이터는 소스 조직에 그대로 유지되므로 복사되지 않고 렌더링 시점에 쿼리됩니다. 대시보드를 보는 사용자는 대시보드가 있는 조직에 대한 액세스 권한이 필요하지만, 소스 조직의 계정은 필요하지 않습니다.

### 제한 사항 {#limitations}

- Cross-Org Visibility는 대시보드에서 사용할 수 있습니다. 모든 Datadog 제품이 조직 간 쿼리를 지원하는 것은 아닙니다.
- 쿼리 성능은 특히 많은 조직에 걸친 대규모 집계의 경우 단일 조직 쿼리와 다를 수 있습니다.
- 소스 조직 내의 데이터 액세스 제어가 여전히 적용됩니다. 사용자는 자신이 액세스 권한을 가지지 않은 데이터를 공유할 수 없습니다. 데이터셋이 소스 조직에서 제한된 경우, 조직 간 쿼리 시에도 제한된 상태로 유지됩니다.
- Cross-Org Visibility를 사용하려면 Datadog 계정 팀의 구성이 필요합니다. 활성화하려면 Customer Success Manager에게 문의하세요.

## Shared Dashboards {#shared-dashboards}

[Shared Dashboards][3]를 사용하면 Datadog 계정이 없는 사용자를 포함하여 Datadog 조직 외부의 사용자가 개별 대시보드에 액세스할 수 있도록 설정할 수 있습니다.

### Public sharing {#public-sharing}

모든 대시보드에 대해 공개 URL을 생성하여 링크가 있는 사람은 누구나 볼 수 있게 할 수 있습니다. 이는 다음과 같은 경우에 유용합니다.

- 외부 이해관계자가 볼 수 있는 상태 페이지 또는 운영 디스플레이
- Datadog 인증이 필요 없는 내부 위키나 포털에 대시보드 임베드
- 고객 또는 파트너와 특정 뷰 공유

공개 URL은 언제든지 취소할 수 있습니다. 이 URL은 구성된 상태 그대로 대시보드에 대한 읽기 전용 액세스 권한을 제공합니다. 뷰어는 다른 Datadog 페이지로 이동하거나 편집할 수 없습니다.

### 초대 전용 공유 {#invite-only-sharing}

대시보드를 공개 인터넷에 노출하지 않고 공유하려는 경우, 특정 이메일 주소나 이메일 도메인으로 액세스를 제한할 수 있습니다. 초대받은 사람은 Datadog 계정 없이 이메일로 전송된 링크를 통해 대시보드에 액세스합니다.

### 임베드된 대시보드 {#embedded-dashboards}

Dashboards는 iframe을 사용하여 외부 애플리케이션이나 포털, 또는 다른 조직의 Datadog 대시보드에 [임베드][4]할 수 있습니다. 이는 Datadog 뷰를 내부 도구, 고객 포털 또는 ITSM 플랫폼에 통합하는 데 유용합니다. 임베디드 대시보드는 공유 대시보드와 동일한 액세스 제어를 상속합니다.

## Organization Groups {#organization-groups}

많은 Datadog 조직을 보유한 기업의 경우, [Organization Groups][5]는 다중 조직 배포 전반에 걸쳐 거버넌스 계층을 제공합니다. Organization Groups를 사용하면 정책, 구성 및 액세스 제어를 중앙에서 관리하고 하위 조직으로 전파할 수 있으므로 각 조직을 개별적으로 구성할 필요가 줄어듭니다.

기업에서 몇 개 이상의 조직을 관리하면서 구성 일관성 문제로 어려움을 겪고 있다면, Datadog 계정 팀에 문의하여 Organization Groups에 대해 자세히 알아보세요.

## Recommendations {#recommendations}

- **중앙 집중식 대시보드에는 Cross-Org Visibility를 사용하세요.** 리더십 팀이나 운영 팀이 조직 전반에 걸친 통합 뷰를 필요로 하는 경우, Cross-Org Visibility가 적절한 접근 방식입니다. 사용자가 직접 액세스할 필요가 없는 조직의 계정을 사용자에게 부여하지 마세요.
- **공개 공유는 신중하게 결정하세요.** 공개 URL로 공유되는 대시보드는 강력하지만 위험을 수반합니다. 공개적으로 공유된 대시보드를 정기적으로 검토하고 더 이상 필요하지 않은 URL은 취소하세요.
- **민감한 대시보드에는 초대 전용 공유를 사용하세요.** 대시보드에 공개적으로 액세스해서는 안 되는 데이터가 포함되어 있는 경우, 공개 URL을 사용하는 대신 특정 이메일 주소나 도메인으로 액세스를 제한하세요.
- **조직 간 거버넌스를 계획하세요.** 많은 조직을 관리하는 경우, Organization Groups를 사용하여 구성 드리프트를 줄이고 정책 관리를 중앙 집중화하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/account_management/multi_organization/
[2]: /ko/account_management/org_settings/cross_org_visibility/
[3]: /ko/dashboards/sharing/
[4]: /ko/dashboards/sharing/shared_dashboards/#embedded-shared-dashboards
[5]: /ko/account_management/organization_groups/