---
description: 'Data Observability 활성화: Datadog을 사용한 Azure Data Factory 파이프라인용 Jobs
  Monitoring.'
further_reading:
- link: /data_jobs
  tag: 설명서
  text: 'Data Observability: Jobs Monitoring'
- link: /integrations/azure/
  tag: 설명서
  text: Azure 통합
- link: /data_observability/lineage/
  tag: 설명서
  text: 'Data Observability: Lineage'
- link: /monitors/types/data_observability/
  tag: 설명서
  text: Data Observability 모니터
title: Azure Data Factory용 Jobs Monitoring
---
## 개요 {#overview}

[Data Observability: Jobs Monitoring][1]은 Azure Data Factory 파이프라인의 성능 및 안정성에 대한 가시성을 제공합니다. Datadog은 Data Factory 관리 API에서 파이프라인 및 활동 실행 기록을 읽습니다. 각 파이프라인 실행은 활동이 분리된 작업 실행으로 표시되며, 실패한 실행에 대한 오류 메시지도 함께 표시됩니다.

또한 Datadog은 파이프라인의 활동에서 데이터 세트 계보를 도출하여 각 파이프라인을 해당 파이프라인이 읽고 쓰는 테이블 및 파일에 연결합니다.

## 전제 조건 {#prerequisites}

시작하기 전에 다음 사항을 확인하세요.

- 모니터링하려는 데이터 팩토리가 포함된 Azure 구독.
- 해당 구독에 액세스할 수 있는 App Registration을 사용한 [Datadog Azure 통합][2] 설치
- 구독 또는 개별 데이터 팩토리에 대한 역할 할당을 생성할 수 있는 권한.

{{% site-region region="us3" %}}
**참고**: US3 사이트를 사용하고 Azure 포털의 Datadog 리소스를 통해 [Azure 네이티브 통합][1]을 설정하는 경우, Azure Data Factory용 Jobs Monitoring을 사용하려면 [앱 등록을 통해 Azure 통합을 설정][2]해야 합니다.

[1]: /ko/integrations/guide/azure-native-integration/
[2]: /ko/integrations/azure/?tab=azurecliv20#setup
{{% /site-region %}}

## 필수 Azure 권한 추가 {#add-required-azure-permissions}

Datadog Azure 통합은 **Monitoring Reader** 역할을 할당합니다. 해당 역할은 데이터 팩토리 메타데이터 읽기는 지원하지만 실행 기록 읽기는 지원하지 않습니다. Azure는 실행 기록 엔드포인트를 *actions*로 등록하며 *reads*로 등록하지 않습니다. Monitoring Reader의 와일드카드는 reads에만 일치합니다.

Datadog Azure 통합에서 사용하는 App Registration에 다음 세 가지 작업을 부여합니다.

- `Microsoft.DataFactory/factories/querypipelineruns/action`
- `Microsoft.DataFactory/factories/pipelineruns/queryactivityruns/action`
- `Microsoft.DataFactory/factories/querytriggerruns/action`

이 권한이 없으면 Datadog은 팩토리와 파이프라인 목록을 가져올 수는 있지만 실행 데이터는 수집하지 못합니다.

{{< tabs >}}
{{% tab "사용자 지정 역할(권장)" %}}

사용자 지정 역할은 Datadog이 사용하는 권한만 부여합니다. 다음 정의를 `datadog-adf-reader.json`로 저장하고 `<SUBSCRIPTION_ID>`을 구독 ID로 바꿉니다.

```json
{
  "Name": "Datadog Data Observability - ADF Reader",
  "Description": "Read-only access to Azure Data Factory metadata and run history for Datadog Data Observability.",
  "IsCustom": true,
  "Actions": [
    "Microsoft.DataFactory/factories/read",
    "Microsoft.DataFactory/factories/*/read",
    "Microsoft.DataFactory/factories/querypipelineruns/action",
    "Microsoft.DataFactory/factories/querytriggerruns/action",
    "Microsoft.DataFactory/factories/pipelineruns/queryactivityruns/action"
  ],
  "NotActions": [],
  "DataActions": [],
  "NotDataActions": [],
  "AssignableScopes": ["/subscriptions/<SUBSCRIPTION_ID>"]
}
```

역할을 생성한 다음 앱 등록에 할당합니다.

```shell
az role definition create --role-definition ./datadog-adf-reader.json

az role assignment create \
  --assignee <APP_REGISTRATION_CLIENT_ID> \
  --role "Datadog Data Observability - ADF Reader" \
  --scope /subscriptions/<SUBSCRIPTION_ID>
```

특정 팩토리에 대한 액세스를 제한하려면 구독 범위 대신 팩토리 범위를 사용하여 할당을 반복합니다.

```shell
--scope /subscriptions/<SUBSCRIPTION_ID>/resourceGroups/<RESOURCE_GROUP>/providers/Microsoft.DataFactory/factories/<FACTORY_NAME>
```

여러 구독에 걸쳐 역할을 할당하려면 `AssignableScopes`을 `/providers/Microsoft.Management/managementGroups/<MANAGEMENT_GROUP_ID>`와 같은 관리 그룹으로 설정합니다.

**참고**: 역할 정의를 생성하려면 할당 가능한 범위에서 **Owner** 또는 **User Access Administrator** 역할이 필요합니다.

{{% /tab %}}
{{% tab "기본 제공 역할" %}}

조직에서 사용자 지정 역할을 허용하지 않는 경우 다음 세 가지 작업이 포함된 기본 제공 **Data Factory Contributor** 역할을 할당합니다.

```shell
az role assignment create \
  --assignee <APP_REGISTRATION_CLIENT_ID> \
  --role "Data Factory Contributor" \
  --scope /subscriptions/<SUBSCRIPTION_ID>/resourceGroups/<RESOURCE_GROUP>/providers/Microsoft.DataFactory/factories/<FACTORY_NAME>
```

Azure 포털의 **Data Factory** > **Access control (IAM)** > **Add role assignment**에서 할당할 수도 있습니다.

이 역할은 팩토리, 파이프라인, 데이터 세트 및 연결된 서비스에 대한 쓰기 및 삭제 액세스 권한도 부여합니다. Datadog은 읽기 및 쿼리 권한만 사용합니다. 역할이 적용되는 범위를 제한하려면 전체 구독 대신 개별 팩토리로 할당 범위를 지정합니다.

{{% /tab %}}
{{< /tabs >}}

## 통합 구성 {#configure-the-integration}

1. [{{< ui >}}Datadog Data Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][3]로 이동하세요.
2. Azure Data Factory 옆의 {{< ui >}}Configure{{< /ui >}}을 클릭합니다.

   {{< img src="data_observability/azure_data_factory/settings-integrations.png" alt="Data Observability Settings Integrations 페이지의 Azure Data Factory 항목(연결된 계정 하나가 표시되도록 확장됨)" style="width:100%;" >}}

3. 데이터 팩토리를 호스팅하는 구독에 대한 액세스 권한이 있는 App Registration을 선택합니다.

   {{< img src="data_observability/azure_data_factory/app-registration-selection.png" alt="각 등록에 대한 클라이언트 ID, 테넌트 및 사용 가능한 구독 수를 보여주는 App Registration 선택 단계" style="width:100%;" >}}

4. 모니터링할 구독을 선택한 다음 {{< ui >}}Save{{< /ui >}}을 클릭합니다.

   {{< img src="data_observability/azure_data_factory/subscription-selection.png" alt="App Registration에서 사용할 수 있는 각 구독에 대한 확인란이 있는 구독 선택 단계" style="width:100%;" >}}

Datadog은 선택한 구독의 모든 데이터 팩토리를 모니터링합니다.

## Datadog 수집 항목 {#what-datadog-collects}

설정 후 Datadog은 몇 분마다 새로운 파이프라인 및 활동 실행을 수집합니다. 설정 후 생성한 파이프라인의 실행 기록도 동일한 주기로 수집됩니다.

각 파이프라인 실행에 대해 Datadog은 다음을 보고합니다.

- 시작 시간, 종료 시간 및 소요 시간을 포함한 파이프라인 실행과 각 활동 실행.
- 실행 상태 및 실패한 실행에 대한 오류 메시지.
- 실행을 시작한 트리거.
- 데이터 팩토리 이름으로 설정된 `env` 태그.
- 파이프라인의 주석과 각 활동의 사용자 속성(태그로 표시). Data Factory에서 설정한 태그는 Datadog에서 필터링 및 그룹화에 사용할 수 있습니다.

## 데이터 세트 계보 {#dataset-lineage}

Datadog은 각 파이프라인 실행의 활동을 바탕으로, 해당 활동에서 확인된 데이터 세트와 연결된 서비스의 런타임 값을 사용해 데이터 세트 계보를 도출합니다. 계보는 파이프라인 정의가 아닌 실행에서 비롯되므로, 매개변수화된 데이터 세트는 각 실행에서 접근한 자산으로 확인됩니다.

복사와 같이 데이터를 이동하는 활동의 경우, Datadog은 소스 및 싱크 데이터 세트를 보고합니다. SQL을 실행하는 활동의 경우, Datadog은 해당 문이 읽고 쓴 표를 보고합니다.

Datadog은 다음을 포함한 주요 웨어하우스, 데이터베이스 및 객체 스토리지 커넥터 전반에서 데이터 세트를 확인합니다.

- Snowflake
- Google BigQuery
- Amazon Redshift
- SQL Server 및 Azure SQL
- Azure Databricks Delta Lake
- Amazon S3
- Azure Blob Storage
- Azure Data Lake Storage

자산은 Datadog의 다른 Data Observability 통합이 보고하는 동일한 엔티티로 확인되므로, 데이터 플랫폼 전반에서 계보가 연결됩니다.

Datadog이 데이터 세트를 확인할 수 없는 활동은 데이터 세트 계보가 없는 작업 실행으로 표시됩니다.

파이프라인의 계보를 보려면 [Lineage][4]를 열고 해당 파이프라인을 기준으로 설정하세요. 그래프는 파이프라인이 업스트림에서 읽은 표와 다운스트림에서 쓴 표를 보여줍니다.

{{< img src="data_observability/azure_data_factory/adf-lineage-graph.png" alt="Azure Data Factory 파이프라인을 기준으로 한 계보 그래프(왼쪽에는 파이프라인이 읽는 표, 오른쪽에는 쓰는 표 세 개 표시)" style="width:100%;" >}}

## 검증 {#validate}

[Data Observability: Jobs Monitoring][1]을 열고 작업 유형 선택기를 {{< ui >}}ADF Pipelines{{< /ui >}} 항목으로 설정합니다. 파이프라인은 실행 횟수, 실패율, 지속 시간과 함께 데이터 팩토리 이름으로 태그가 지정되어 표시됩니다.

{{< img src="data_observability/azure_data_factory/adf-pipelines-jobs-list.png" alt="ADF Pipelines로 필터링된 Data Observability Jobs Monitoring 개요(파이프라인별 모니터, 마지막 상태, 지속 시간 및 실패율 표시)" style="width:100%;" >}}

파이프라인을 클릭하여 실행 전반에 걸친 성능을 확인한 다음, 실행을 클릭하여 엽니다. 플레임 그래프는 각 활동이 아래에 중첩된 파이프라인 실행을 보여주므로 어떤 활동이 가장 오래 걸렸는지 확인할 수 있습니다. {{< ui >}}Overview{{< /ui >}} 탭에는 실행을 시작한 트리거를 포함한 실행 메타데이터가 나열되며, 실패한 실행의 경우 오류 메시지가 나열됩니다.

{{< img src="data_observability/azure_data_factory/adf-pipeline-run.png" alt="Azure Data Factory 파이프라인의 단일 실행을 보여주는 플레임 그래프(파이프라인 스팬과 그 아래 중첩된 활동 스팬, 실행 시작 트리거가 나열된 스팬 Overview 탭)" style="width:100%;" >}}

## 문제 해결 {#troubleshooting}

### 파이프라인은 나열되지만 실행은 표시되지 않음 {#no-runs-appear-but-pipelines-are-listed}

Datadog은 팩토리 메타데이터는 읽을 수 있지만 실행 기록은 읽을 수 없습니다. 앱 등록에 [필수 Azure 권한 추가](#add-required-azure-permissions)에 설명된 세 가지 `action` 권한이 있는지 확인합니다. 역할 할당이 적용되기까지 몇 분 정도 걸릴 수 있습니다.

### 아무것도 표시되지 않음 {#nothing-appears-at-all}

데이터 팩토리를 호스팅하는 구독이 통합 구성에서 선택되었는지, 선택한 앱 등록에 해당 구독에 대한 액세스 권한이 있는지 확인합니다. Data Observability 설정 페이지는 계정의 연결 오류 및 경고를 보고합니다.

### 데이터 세트 계보 없이 표시되는 Pipelines {#pipelines-appear-without-dataset-lineage}

모든 활동에 Datadog이 해당 활동에서 읽고 쓴 데이터 세트를 식별하는 데 필요한 정보가 포함되는 것은 아닙니다. Datadog이 식별할 수 있는 데이터 세트에 대해서는 [데이터 세트 계보](#dataset-lineage)를 참조하세요. Datadog이 식별할 수 없는 활동으로 구성된 Pipelines는 계보 연결선이 없는 작업 실행으로 표시됩니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/data-jobs/
[2]: /ko/integrations/azure/
[3]: https://app.datadoghq.com/data-obs/settings/integrations
[4]: /ko/data_observability/lineage/