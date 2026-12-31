---
further_reading:
- link: https://www.datadoghq.com/blog/datadog-storage-monitoring/
  tag: 블로그
  text: 대규모 환경에서 Storage Monitoring으로 클라우드 스토리지 최적화 및 문제 해결하기
- link: https://www.datadoghq.com/blog/storage-monitoring-recommendations/
  tag: 블로그
  text: Datadog Storage Monitoring으로 클라우드 스토리지 비용을 절감하고 운영 효율성을 향상시키기
private: true
title: Microsoft Azure Blob Storage용 스토리지 관리
---
{{< callout url="https://www.datadoghq.com/product-preview/storage-monitoring/" >}}
  스토리지 관리는 미리 보기로 제공되고 있습니다. 개체 스토리지 모니터링을 시작하려면 액세스를 요청합니다.
{{< /callout >}}

## 설정 {#setup}

<div class="alert alert-info">Azure Marketplace 통합은 스토리지 관리에서 지원되지 않습니다. Azure를 Datadog에 연결하려면 <a href="/integrations/azure">App Registration</a>을 사용해야 합니다.</div>

{{< tabs >}}

{{% tab "Azure CLI" %}}

1. **Storage Management** > **Azure Blob Storage** > [**Enable buckets**][304]로 이동합니다.
2. 스토리지 관리를 활성화할 스토리지 계정을 선택합니다.
3. 표 하단에 생성된 CLI 명령을 [Azure Cloud Shell][301]에서 실행합니다. 스크립트를 실행하기 전에 셸 환경을 Bash로 설정합니다. 
4. 스크립트를 실행한 후 **Confirm**을 클릭하고 스토리지 관리 메트릭을 사용할 수 있게 될 때까지 24-48시간 기다립니다.

[301]: https://shell.azure.com
[302]: /ko/integrations/azure/#setup
[303]: https://learn.microsoft.com/en-us/azure/cloud-shell/get-started/classic?tabs=azurecli#select-your-shell-environment
[304]: https://app.datadoghq.com/storage-management?mConfigure=true&mView=azure

{{% /tab %}}

{{% tab "Azure 포털" %}}

모니터링할 각 스토리지 계정에 대해 다음 단계를 따릅니다.

{{% collapse-content title="1. Blob 인벤토리 정책 생성" level="h4" expanded=false id="azure-portal-step1" %}}

1. Azure 포털에서 스토리지 계정으로 이동합니다.
2. **Data management** > **Blob inventory**로 이동합니다.
3. **Add**를 클릭합니다.
4. 정책 구성:
   - 이름: **datadog-storage-monitoring**
   - 대상 컨테이너:
      - **Create new**를 클릭하고 이름 `datadog-storage-monitoring`을 입력합니다.
   - 인벤토리할 개체 유형: **Blob**
   - 일정: **매일**
   - Blob 유형: **Block blobs**, **Append blobs** 및 **Page blobs**를 선택합니다.
   - 하위 유형: **Include blob versions**를 선택합니다.
   - 스키마 필드: 모두 선택하거나 최소한 다음 항목이 선택되었는지 확인합니다.
      - **Name**
      - **Access tier**
      - **Last modified**
      - **Content length**
      - **Server encrypted**
      - **Current version status**
      - **Version ID**
   - 제외 접두사: datadog-storage-monitoring
5. **Add**를 클릭합니다.

{{% /collapse-content %}}

{{% collapse-content title="2. 역할 할당 추가" level="h4" expanded=false id="azure-portal-step2" %}}

1. Azure 포털에서 스토리지 계정으로 이동합니다.
2. **Data storage** > **Containers**로 이동합니다.
3. **datadog-storage-monitoring** 컨테이너를 클릭합니다.
4. 왼쪽 메뉴에서 **Access control (IAM)**을 클릭합니다.
5. **Add** > **Add role assignment**를 클릭합니다.
6. 역할 할당을 작성합니다.
    - 역할: **Storage Blob Data Reader**를 선택합니다. **Next**를 클릭하세요.
    - 액세스 할당 대상: **User, group, or service principal**.
    - 멤버: **+ Select members**를 클릭하고 앱 등록을 이름으로 검색하여 선택합니다.
    - **참고**: 이는 Datadog Azure 통합에서 설정된 앱 등록이어야 합니다. 나중에 사용할 수 있도록 클라이언트 ID를 기억해 둡니다.
7.  **Review + assign**을 클릭합니다.

{{% /collapse-content %}}

### Datadog에서 스토리지 계정 활성화 {#enable-storage-accounts-in-datadog}

Blob 인벤토리 정책 및 역할 할당을 구성한 후 Datadog에서 각 스토리지 계정을 활성화합니다. Datadog UI 또는 API를 사용합니다.

#### Datadog UI {#datadog-ui}

**Datadog** > **Storage Management** > **Azure Blob Storage** > [**Enable buckets**][401]로 이동합니다. 인벤토리를 활성화한 스토리지 계정을 선택하고 **Confirm**을 클릭합니다.

#### API {#api}

[Enable Storage Management for a bucket][402] 엔드포인트를 호출하여 각 스토리지 계정을 Storage Management에 등록합니다. 앱 등록은 [Azure 통합][403]을 통해 Datadog에 연결되어 있어야 합니다.

다음 `curl` 명령을 실행하기 전에 다음 환경 변수를 설정합니다.
- `DD_SITE`: [Datadog 사이트][404], {{< region-param key="dd_site" code="true" >}}. 다른 사이트의 값을 표시하려면 이 페이지의 사이트 선택기를 사용합니다.
- `DD_API_KEY`: Datadog [API 키][405].
- `DD_APP_KEY`: **Cloud Inventory Write** [권한][407]이 있는 Datadog [애플리케이션 키][406].

```bash
curl -X PUT "https://api.${DD_SITE}/api/v2/cloudinventoryservice/syncconfigs" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  -d '{
    "data": {
      "id": "azure",
      "type": "cloud_provider",
      "attributes": {
        "azure": {
          "client_id": "<CLIENT_ID>",
          "tenant_id": "<TENANT_ID>",
          "subscription_id": "<SUBSCRIPTION_ID>",
          "resource_group": "<RESOURCE_GROUP>",
          "storage_account": "<STORAGE_ACCOUNT>",
          "container": "<INVENTORY_CONTAINER>"
        }
      }
    }
  }'
```

앞의 `curl` 명령 사용:
- `<CLIENT_ID>` 대신 인벤토리 컨테이너에 대한 **Storage Blob Data Reader** 역할이 있는 앱 등록의 **Application (client) ID**를 사용합니다.
- `<TENANT_ID>` 대신 해당 앱 등록의 **Directory (tenant) ID**를 사용합니다.
- `<SUBSCRIPTION_ID>` 대신 스토리지 계정이 포함된 Azure 구독의 ID를 사용합니다.
- `<RESOURCE_GROUP>` 대신 스토리지 계정이 포함된 리소스 그룹의 이름을 사용합니다.
- `<STORAGE_ACCOUNT>` 대신 Blob 인벤토리 정책이 구성된 스토리지 계정의 이름을 사용합니다.
- `<INVENTORY_CONTAINER>` 대신 Blob 인벤토리 보고서의 대상 컨테이너 이름(예: `datadog-storage-monitoring`)을 사용합니다. Datadog은 전체 컨테이너에서 인벤토리 보고서를 읽습니다.

모든 필드는 필수입니다. 스토리지 계정당 요청을 하나씩 수행합니다. `200` 응답은 해당 스토리지 계정에 대해 스토리지 관리가 활성화되었음을 확인합니다.

[401]: https://app.datadoghq.com/storage-management?mConfigure=true&mView=azure
[402]: /ko/api/latest/storage-management/#enable-storage-management-for-a-bucket
[403]: /ko/integrations/azure/#setup
[404]: /ko/getting_started/site/
[405]: /ko/account_management/api-app-keys/#api-keys
[406]: /ko/account_management/api-app-keys/#application-keys
[407]: /ko/account_management/rbac/permissions/

{{% /tab %}}
{{< /tabs >}}

### 검증 {#validation}

설정이 올바른지 확인하려면 다음을 수행합니다.
1. 첫 번째 인벤토리 보고서가 생성될 때까지 기다립니다. 스토리지 관리 메트릭을 사용할 수 있게 되기까지 24-48시간이 걸릴 수 있습니다.
2. **Infrastructure** > [**Storage Management**][1]로 이동하여 **Monitored buckets**을 선택하고 구성한 스토리지 계정이 탐색기 목록에 나타나는지 확인합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/storage-management