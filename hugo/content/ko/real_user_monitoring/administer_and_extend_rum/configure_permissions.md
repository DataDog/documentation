---
description: 세분화된 Access Control을 사용하여 RUM 애플리케이션의 구성을 편집할 수 있는 역할을 제한하세요.
further_reading:
- link: /account_management/rbac/
  tag: 설명서
  text: 역할 기반 Access Control
- link: /account_management/rbac/granular_access/
  tag: 설명서
  text: Granular Access Control
title: 권한 구성
---
## 개요 {#overview}

기본적으로 {{< ui >}}RUM Apps Write{{< /ui >}} 권한이 있는 모든 사용자는 애플리케이션의 RUM 구성을 변경할 수 있습니다. 세분화된 Access Control을 사용하여 특정 애플리케이션을 편집할 수 있는 역할, 팀 또는 사용자를 제한하세요. 제한 사항은 애플리케이션의 [원격 구성][3]에도 적용됩니다. 조직 전체의 RUM 권한에 대해서는 [RUM 권한][2]을 참조하세요.

## 애플리케이션에 대한 액세스 제한 {#restrict-access-to-an-application}

특정 애플리케이션의 RUM 구성을 편집할 수 있는 [역할][1]을 제한하려면 다음 단계를 따릅니다.

1. 애플리케이션의 RUM 구성을 조회하는 중에 화면 맨 위에 있는 {{< ui >}}Edit application{{< /ui >}} 버튼을 클릭합니다. 드롭다운이 표시됩니다.
1. {{< ui >}}Manage Permissions{{< /ui >}}을 선택합니다.
1. {{< ui >}}Restrict Access{{< /ui >}}를 클릭합니다.
1. 대화 상자가 업데이트되어 조직 구성원이 기본적으로 {{< ui >}}Viewer{{< /ui >}} 액세스 권한이 있는 것으로 표시됩니다.
1. 드롭다운을 사용하여 애플리케이션을 편집할 수 있는 하나 이상의 역할, 팀 또는 사용자를 선택합니다. 공개 팀은 모든 사용자가 가입할 수 있으므로 액세스를 제한하지 않습니다.
1. {{< ui >}}Add{{< /ui >}}를 클릭합니다.
1. 대화 상자가 업데이트되어 선택한 역할에 {{< ui >}}Editor{{< /ui >}} 권한이 있는 것으로 표시됩니다.
1. {{< ui >}}Save{{< /ui >}}를 클릭합니다.

**참고:** 애플리케이션에 대한 편집 액세스를 유지하려면 저장하기 전에 사용자가 속한 역할을 하나 이상 포함해야 합니다.

## 전체 액세스 복원 {#restore-full-access}

제한된 애플리케이션에 대한 일반 액세스를 복원하려면 편집 권한이 있어야 합니다. 다음 단계를 따르세요.

1. 애플리케이션의 RUM 구성을 조회하는 중에 화면 맨 위에 있는 {{< ui >}}Edit application{{< /ui >}} 버튼을 클릭합니다. 드롭다운이 표시됩니다.
1. {{< ui >}}Manage Permissions{{< /ui >}}을 선택합니다.
1. {{< ui >}}Restore Full Access{{< /ui >}}를 클릭합니다.
1. {{< ui >}}Save{{< /ui >}}를 클릭합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/account_management/rbac/
[2]: /ko/account_management/rbac/permissions/#real-user-monitoring
[3]: /ko/real_user_monitoring/remote_configuration/