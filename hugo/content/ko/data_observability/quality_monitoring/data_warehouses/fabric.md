---
description: Microsoft Fabric Warehouse를 Datadog Data Observability에 연결하여 데이터 품질을
  모니터링하고, 사용량을 추적하며, 문제를 탐지하세요.
further_reading:
- link: /data_observability/
  tag: 설명서
  text: Data Observability 개요
- link: /monitors/types/data_observability/
  tag: 설명서
  text: Data Observability 모니터
- link: /integrations/azure/
  tag: 설명서
  text: Azure 통합
title: Microsoft Fabric Warehouse
---
{{< callout url="#" btn_hidden="true" header="미리 보기" >}}
Microsoft Fabric Warehouse용 Data Observability는 현재 미리 보기 상태입니다. 조직에서 이 기능을 활성화하려면 Datadog 담당자에게 문의하세요.
{{< /callout >}}

## Overview {#overview}

Microsoft Fabric Warehouse 통합은 Datadog을 Fabric 웨어하우스에 연결하여 메타데이터, 쿼리 기록 및 표 수준 메트릭을 동기화합니다. 이를 사용하여 데이터 품질을 모니터링하고, 이상을 감지하며, 웨어하우스 전반의 계보를 추적하세요.

Datadog은 Datadog Azure 통합에 구성된 앱 등록(서비스 주체)을 사용하여 Fabric에 인증합니다. Datadog은 Fabric REST API를 사용하여 작업 영역과 웨어하우스를 검색합니다. 그런 다음 각 웨어하우스의 SQL 엔드포인트에 연결하여 메타데이터를 읽고, 데이터 품질 쿼리를 실행하며, [Query Insights][1]에서 쿼리 기록을 읽습니다.

## 전제 조건 {#prerequisites}

시작하기 전에 다음 사항을 확인하세요.

- 앱 등록으로 구성된 [Datadog Azure 통합][2]. Data Observability에는 로그 전달 및 메트릭 수집이 필요하지 않습니다.
- 테넌트 설정을 보고 변경할 수 있는 Fabric 관리자.
- 모니터링하려는 각 Fabric 작업 영역의 Admin 또는 Member 역할.
- 활성 용량에서 실행되고 공용 인터넷에서의 연결을 허용하는 웨어하우스.

## Fabric에서 Datadog 액세스 권한 부여 {#grant-datadog-access-in-fabric}

### 1단계: 테넌트 설정 확인 {#step-1-check-the-tenant-setting}

1. Fabric에서 [테넌트 설정][3]을 엽니다.
2. {{< ui >}}Developer settings{{< /ui >}} 아래에서 {{< ui >}}Service principals can call Fabric public APIs{{< /ui >}}을 확장합니다.
3. 설정이 활성화되어 있는지 확인하세요. 새 Fabric 테넌트의 경우 기본적으로 활성화되어 있습니다.
4. 설정이 {{< ui >}}Specific security groups{{< /ui >}}에 적용되는 경우, 해당 그룹 중 하나에 Datadog Azure 통합의 앱 등록을 추가하세요.

### 2단계: 작업 영역에 앱 등록 추가 {#step-2-add-the-app-registration-to-your-workspaces}

모니터링할 각 작업 영역에 대해 다음을 수행합니다.

1. Fabric에서 작업 영역을 열고 {{< ui >}}Manage access{{< /ui >}}를 클릭합니다.
2. {{< ui >}}Add people or groups{{< /ui >}}를 클릭합니다.
3. Datadog Azure 통합이 사용하는 앱 등록의 이름을 입력합니다.
4. {{< ui >}}Contributor{{< /ui >}} 또는 {{< ui >}}Viewer{{< /ui >}}를 선택한 다음 {{< ui >}}Add{{< /ui >}}를 클릭합니다.

필요한 기능에 따라 역할을 선택합니다.

{{< tabs >}}
{{% tab "Contributor(권장)" %}}

Contributor 역할은 쿼리 기록 및 계보를 포함하여 Fabric Warehouse의 모든 Data Observability 기능을 지원합니다. Microsoft는 [Query Insights][101]를 읽기 위해 Contributor 이상의 역할을 요구합니다.

**참고**: Contributor 역할은 작업 영역의 모든 웨어하우스에 대해 `CONTROL` 권한을 부여하며, 여기에는 쓰기 액세스 권한이 포함됩니다. Datadog은 읽기 쿼리만 실행합니다.

[101]: https://learn.microsoft.com/fabric/data-warehouse/query-insights

{{% /tab %}}
{{% tab "Viewer" %}}

Viewer 역할은 작업 영역의 모든 웨어하우스에 대한 읽기 전용 액세스 권한을 부여합니다. 메타데이터 동기화 및 데이터 품질 모니터는 지원하지만 쿼리 기록이나 계보는 지원하지 않습니다. [통합을 구성할 때][1] {{< ui >}}Collect query history{{< /ui >}}을 끈 상태로 둡니다.

`DENY` 문, 행 수준 보안, 열 수준 보안 및 동적 데이터 마스킹과 같은 SQL 수준 제한이 앱 등록에 적용됩니다. 역할이 읽을 수 없는 표와 열은 Datadog에 나타나지 않으며, 해당 항목에 대한 모니터는 실패합니다.

[1]: #configure-the-integration-in-datadog
{{% /tab %}}
{{< /tabs >}}

작업 영역 역할은 나중에 생성된 웨어하우스를 포함하여 작업 영역의 모든 웨어하우스에 적용됩니다. 개별 웨어하우스를 공유하거나 `GRANT` 문을 실행할 필요가 없습니다.

앱 등록이 포함된 Microsoft Entra 보안 그룹에 역할을 할당할 수도 있습니다. 그룹을 통한 역할 할당이 적용되기까지 최대 1시간이 소요될 수 있습니다.

## Datadog에서 통합 구성 {#configure-the-integration-in-datadog}

1. Datadog에서 {{< ui >}}Datadog Data Observability{{< /ui >}} > [{{< ui >}}Settings{{< /ui >}}][4]로 이동합니다.
2. {{< ui >}}Microsoft Fabric Warehouse{{< /ui >}} 섹션에서 {{< ui >}}Configure{{< /ui >}}를 클릭합니다.

   {{< img src="data_observability/fabric/data_obs_fabric_on_integrations_page.png" alt="Configure 버튼이 있는 Data Observability Settings 페이지의 Microsoft Fabric Warehouse 행" style="width:100%;" >}}

   섹션에 {{< ui >}}Install Azure integration{{< /ui >}}이 표시되면 먼저 앱 등록을 사용하여 [Datadog Azure 통합][2]을 구성하세요.

3. 작업 영역에 추가한 앱 등록을 선택하고 {{< ui >}}Configure{{< /ui >}}를 클릭합니다.

   {{< img src="data_observability/fabric/data_obs_fabric_select_app_registration.png" alt="각각 Configure 버튼이 있는 Microsoft Fabric Warehouse용 Azure 앱 등록 목록" style="width:100%;" >}}

4. {{< ui >}}Monitor Fabric Warehouses{{< /ui >}}를 켭니다.
5. 필요시 {{< ui >}}Warehouse filters{{< /ui >}}를 추가합니다. 앱 등록이 액세스할 수 있는 모든 웨어하우스를 모니터링하려면 필드를 비워두거나, 웨어하우스당 하나의 필터를 입력합니다.
   - `<WAREHOUSE_NAME>`: 모든 작업 영역에서 이 이름의 웨어하우스와 일치합니다.
   - `<WORKSPACE_ID>/<WAREHOUSE_NAME>`: 하나의 작업 영역에 있는 웨어하우스와 일치합니다. 작업 영역 ID는 `/groups/` 뒤의 작업 영역 URL에 표시됩니다.
6. 필요시 {{< ui >}}Collect query history{{< /ui >}}를 켜서 계보 및 쿼리 분석을 위해 Query Insights에서 쿼리 기록을 수집합니다. 이 옵션을 사용하려면 Contributor 이상의 역할이 필요합니다.

   {{< img src="data_observability/fabric/data_obs_fabric_configure.png" alt="Monitor Fabric Warehouses 및 Collect query history 토글과 선택적 웨어하우스 필터 필드" style="width:100%;" >}}

7. {{< ui >}}Save{{< /ui >}}를 클릭합니다.

## 다음 단계 {#next-steps}

통합을 구성한 후 Datadog은 매시간 웨어하우스 메타데이터를 동기화합니다. 첫 번째 동기화까지 최대 1시간이 소요될 수 있습니다. 쿼리가 Datadog에 수집되기 전까지 Query Insights에 나타나는 데 최대 15분이 걸릴 수 있습니다.

초기 동기화가 완료되면, [Data Observability 모니터][5]를 생성하여 행 수, 열 수준 메트릭 및 사용자 지정 SQL 메트릭에 대한 알림 설정을 시작하세요. Fabric은 표 수준의 최종 수정 시간을 노출하지 않으므로, 신선도를 모니터링하려면 타임스탬프 열에 신선도 모니터를 생성하세요.

## 문제 해결 {#troubleshooting}

작업 영역 역할 변경 사항이 Fabric에 적용되는 데 최대 1시간이 걸릴 수 있습니다. 최근에 역할을 추가, 변경 또는 제거한 경우, 문제를 해결하기 전에 기다리세요.

웨어하우스나 표가 누락된 경우 다음을 확인하세요.

- 앱 등록에 웨어하우스가 포함된 작업 영역에 대한 역할이 있습니다.
- 웨어하우스가 구성된 웨어하우스 필터 중 하나와 일치합니다.
- 웨어하우스의 용량이 가동 중입니다.
- Viewer 역할의 경우, SQL 수준 제한으로 인해 앱 등록에서 표가 숨겨지지 않았는지 확인하세요.

Datadog에서 잘못된 자격 증명을 보고하는 경우, Datadog Azure 통합에서 클라이언트 ID, 테넌트 ID 및 클라이언트 암호를 확인하세요.

Datadog에서 SQL 로그인 실패를 보고하는 경우, 앱 등록에 작업 영역 역할이 있는지 확인하세요. Fabric은 작업 영역 역할이 없는 ID의 SQL 로그인을 거부합니다.

쿼리 기록이 권한 오류로 실패하는 경우, 앱 등록에 작업 영역에 대한 Contributor 이상의 역할을 할당하세요.

## 제한 사항 {#limitations}

- Fabric Warehouse 항목만 지원됩니다. Lakehouse SQL 분석 엔드포인트, Fabric의 SQL 데이터베이스 및 기타 Fabric 항목 유형은 지원되지 않습니다.
- 프라이빗 링크를 사용하는 작업 영역과 같이 인바운드 공용 액세스를 제한하는 작업 영역은 지원되지 않습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://learn.microsoft.com/fabric/data-warehouse/query-insights
[2]: /ko/integrations/azure/
[3]: https://learn.microsoft.com/fabric/admin/about-tenant-settings#how-to-get-to-the-tenant-settings
[4]: https://app.datadoghq.com/data-obs/settings/integrations
[5]: /ko/monitors/types/data_observability/