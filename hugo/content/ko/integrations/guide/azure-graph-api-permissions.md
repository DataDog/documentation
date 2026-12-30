---
description: Datadog-Azure 통합이 테넌트 세부 정보를 가져올 수 있도록 Azure 앱 등록에 Microsoft Graph API
  권한을 부여합니다.
further_reading:
- link: /integrations/azure/
  tag: 설명서
  text: Datadog-Azure 통합
title: Azure 모니터링용 Microsoft Graph API 권한
---
Azure 앱 등록 세부 정보를 가져오기 위해 [Datadog-Azure 통합][1]에는 테넌트 수준에서 쿼리되는 [Microsoft Graph API][2]에 대한 액세스 권한이 필요합니다.

**참고**: Datadog의 Azure 통합 타일에서 동일한 테넌트에 대해 여러 앱 등록(클라이언트 ID)이 사용되는 경우, 하나의 앱 등록에 대해서만 권한이 필요합니다.

## 설정 {#setup}

1. Azure 포털에서 **App registrations** 페이지로 이동합니다. 수정하려는 앱 등록을 클릭합니다.
2. 왼쪽 사이드바의 _Manage_ 섹션에서 **API permissions**를 클릭합니다. 
3. **+ Add a permission**을 클릭합니다.
4. 열리는 패널에서 **Microsoft Graph**를 선택합니다.
5. 다음 페이지에서 **Application permissions**를 선택합니다. 그런 다음 _Select permissions_에서 다음 각 권한을 검색하여 활성화합니다. 
   - `AdministrativeUnit.Read.All`
   - `Application.Read.All`
   - `AuditLog.Read.All`
   - `Directory.Read.All`
   - `Domain.Read.All`
   - `EntitlementManagement.Read.All`
   - `Group.Read.All`
   - `Policy.Read.All`
   - `PrivilegedAssignmentSchedule.Read.AzureADGroup`
   - `PrivilegedEligibilitySchedule.Read.AzureADGroup`
   - `RoleManagement.Read.All`
   - `User.Read.All`
     
   왼쪽의 확인란을 클릭하고 하단의 **Add permissions** 버튼을 클릭하여 각 권한을 추가합니다.
   {{< img src="integrations/guide/azure-graph-api-permissions/permission-select-1.png" alt="Microsoft Graph API 권한을 추가하기 위한 패널입니다. Application permissions가 선택되어 있습니다. Select permissions 섹션에서 사용자가 Application.Read.All을 입력했습니다. 아래의 Application (1) 섹션에서 선택된 확인란 옆에 Application.Read.All 권한이 표시됩니다.">}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/integrations/azure
[2]: https://learn.microsoft.com/en-us/graph/permissions-reference