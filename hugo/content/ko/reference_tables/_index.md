---
aliases:
- /ko/logs/guide/enrichment-tables/
- /ko/logs/guide/reference-tables/
- /ko/integrations/guide/reference-tables
description: CSV 파일을 업로드하거나 클라우드 스토리지에 연결하여 Datadog 데이터와 사용자 정의 메타데이터를 결합하여 로그, 보안
  데이터 및 분석을 보강합니다.
further_reading:
- link: /reference_tables/guide/create-update-delete-reference-table-with-api/
  tag: 가이드
  text: API를 사용하여 Reference Table 생성, 업데이트 및 삭제
- link: /logs/log_configuration/processors
  tag: 설명서
  text: 조회 프로세서를 사용하여 Reference Table에서 로그를 보강합니다.
- link: /logs/explorer/advanced_search#filter-logs-based-on-reference-tables
  tag: 설명서
  text: Reference Table을 기준으로 로그 필터링
- link: /sheets/#lookup
  tag: 설명서
  text: Sheets 조회
- link: /events/pipelines_and_processors/lookup_processor/
  tag: 설명서
  text: 이벤트용 조회 프로세서
- link: /cloud_cost_management/tag_pipelines/#map-multiple-tags
  tag: 설명서
  text: 비용 데이터에 여러 태그를 추가하기 위해 Reference Table을 사용합니다.
- link: /metrics/reference_table_joins_with_metrics/
  tag: 설명서
  text: 메트릭과 함께 Reference Table 조인에 대해 알아봅니다.
- link: https://www.datadoghq.com/blog/observability-pipelines-reference-tables-log-enrichment/
  tag: 블로그
  text: Reference Tables와 Observability Pipelines를 사용하여 로그에 동적으로 업데이트되는 컨텍스트 추가하기
- link: https://www.datadoghq.com/blog/add-context-with-reference-tables/
  tag: 블로그
  text: Reference Table을 사용하여 로그에 더 많은 컨텍스트 추가하기
- link: https://www.datadoghq.com/blog/reference-tables/
  tag: 블로그
  text: Reference Table을 사용하여 기존 Datadog 텔레메트리를 사용자 정의 메타데이터로 보강하기
- link: https://www.datadoghq.com/blog/add-context-with-reference-tables-in-cloud-siem/
  tag: 블로그
  text: Datadog Reference Table을 사용하여 Cloud SIEM 탐지 및 조사에 컨텍스트 추가하기
- link: https://www.datadoghq.com/blog/observability-pipelines-servicenow-cmdb-enrichment
  tag: 블로그
  text: SIEM 또는 로깅 도구로 라우팅하기 전에 ServiceNow CMDB 컨텍스트로 로그 보강하기
- link: https://www.datadoghq.com/blog/observability-pipelines-mssp
  tag: 블로그
  text: Datadog Observability Pipelines를 통한 MSSP의 로그 수집 및 집계 간소화하기
title: Reference Table
---
## 개요 {#overview}

Reference Table을 사용하면 사용자 정의 메타데이터를 Datadog에 이미 있는 정보와 결합할 수 있습니다. 정보 표가 포함된 CSV 파일을 업로드하여 고객 세부정보, 서비스 이름 및 정보 또는 IP 주소와 같은 새로운 엔터티를 정의할 수 있습니다. 엔터티는 Reference Table의 기본 키와 관련 메타데이터로 표현됩니다.

{{< img src="reference_tables/reference_table.png" alt="조직 ID, 조직 이름, 상위 조직, 계정 소유자 및 CSM에 대한 열에 데이터가 채워진 Reference Table" style="width:100%;">}}

예를 들어 다음을 수행할 수 있습니다.

- **더 빠른 조사를 위한 로그 및 보안 데이터 보강:** 고객 이름, 계정 소유자, 위협 인텔리전스 또는 오류 코드 설명과 같은 최신 비즈니스 컨텍스트로 로그, 트레이스 및 보안 이벤트를 상관관계 지어 문제 해결 및 분석을 가속화합니다.
- **대상 분석 및 비용 관리를 위한 사용자 및 리소스 세분화:** 사용자 계층, 팀 또는 비즈니스 단위와 같은 의미 있는 세그먼트로 사용자, 고객 또는 클라우드 리소스를 그룹화하여 더 깊은 제품 분석 및 정밀한 Cost Attribution을 위해 Tag Pipelines와 같은 도구를 사용합니다.
- **고급 쿼리 및 보고를 위한 데이터 보강:** Sheets, DDSQL Editor 또는 Notebooks에서 Reference Table의 외부 데이터를 조인하여 기술 전문 지식 없이 복잡한 쿼리와 집계를 수행하고 사용자 정의 보고서를 작성합니다.

## Reference Table 생성 {#create-a-reference-table}

Datadog은 통합 및 수동 CSV 업로드를 포함한 다음 소스를 지원합니다.

{{< tabs >}}
{{% tab "수동 업로드" %}}

{{< ui >}}New Reference Table +{{< /ui >}}를 클릭한 다음 CSV 파일을 업로드하고, 적절한 열 이름을 지정하고, 조회를 위한 기본 키를 정의합니다.

{{< img src="reference_tables/schema_setup.png" alt="스키마 정의 섹션에는 org_id가 기본 키로 표시되고 org id, org name, parent org, account owner 및 csm에 대한 데이터가 포함된 표가 표시됩니다. " style="width:100%;">}}

**참고**: 수동 CSV 업로드 방법은 최대 200MB의 파일을 지원합니다.

표를 만든 후 다른 CSV 파일을 업로드하지 않아도 [UI에서 행을 편집](#edit-rows-in-the-ui)할 수 있습니다.

{{% /tab %}}
{{% tab "클라우드 스토리지" %}}

{{% collapse-content title="Amazon S3" level="h3" id="amazon-s3" %}}

Reference Table은 Amazon S3 버킷에서 CSV 파일을 자동으로 가져와 데이터를 최신 상태로 유지할 수 있습니다. 통합은 S3의 CSV 파일 변경 사항을 찾고, 파일이 업데이트되면 Reference Table을 새 데이터로 교체합니다. 이를 통해 초기 Reference Table이 구성된 후 S3 API를 사용한 API 업데이트가 가능합니다. **참고**: CSV 파일의 내용이 변경되지 않으면 Reference Table이 교체되지 않습니다.

S3에서 Reference Table을 업데이트하기 위해 Datadog은 [AWS 통합][1]을 위해 구성한 AWS 계정의 IAM 역할을 사용합니다. 아직 해당 역할을 생성하지 않았다면 [이 단계를 따라][2] 생성하세요. 해당 역할이 Reference Table을 업데이트할 수 있도록 IAM 정책에 다음 권한 문을 추가합니다. 버킷 이름을 귀하의 환경에 맞게 수정하세요.

**참고**: 서버 측 암호화를 사용하는 경우 Amazon S3 관리 키(SSE-S3) 또는 AWS Key Management Service 키(SSE-KMS)로 암호화된 Reference Table을 업로드할 수 있습니다.

```json
{
	"Statement": [
		{
			"Sid": "EnrichmentTablesS3",
			"Effect": "Allow",
			"Action": [
				"s3:GetObject",
				// Grant KMS decrypt permissions if uploading KMS-encrypted object
				// "kms:Decrypt",
				"s3:ListBucket"
			],
			"Resource": [
				"arn:aws:s3:::<MY_BUCKET_NAME_1/*>",
				"arn:aws:s3:::<MY_BUCKET_NAME_2>"
			]
		}
	],
	"Version": "2012-10-17"
}
```
#### 표 정의 {#define-the-table}

{{< ui >}}New Reference Table +{{< /ui >}}를 클릭한 다음 이름을 추가하고 {{< ui >}}Amazon S3{{< /ui >}}를 선택하고 모든 필드를 작성한 후 import를 클릭하고 조회를 위한 기본 키를 정의합니다.

{{< img src="reference_tables/s3_table.png" alt="Amazon S3 타일이 선택된 상태에서 데이터가 AWS 계정, 버킷 및 경로에 대해 입력된 데이터 업로드 섹션" style="width:100%;">}}

**참고**: S3 버킷에서의 업로드 방법은 최대 200MB의 파일을 지원합니다.

[1]: https://app.datadoghq.com/account/settings#integrations/amazon-web-services
[2]: https://docs.datadoghq.com/ko/integrations/amazon_web_services/?tab=automaticcloudformation#installation

{{% /collapse-content %}}
{{% collapse-content title="Azure storage" level="h3" id="azure-storage" %}}

1. 아직 설정하지 않았다면, Reference Table을 가져오려는 스토리지 계정이 포함된 구독 내에서 [Azure 통합][1]을 설정합니다. 이는 Datadog이 통합할 수 있는 [앱 등록을 생성하는 것과 관련이 있습니다][2].
2. Azure 포털에서 Reference Table 파일을 저장하는 스토리지 계정을 선택합니다.
3. 스토리지 계정 내에서 {{< ui >}}Access Control (IAM){{< /ui >}}로 이동하여 {{< ui >}}Add{{< /ui >}} > {{< ui >}}Add Role Assignment{{< /ui >}}을 선택합니다.
4.  {{< ui >}}Storage Blob Data Reader{{< /ui >}} 역할을 입력하고 선택합니다. [{{< ui >}}Storage Blob Data Reader{{< /ui >}} 역할][3]은 Datadog이 스토리지 컨테이너와 블롭을 읽고 나열할 수 있도록 허용합니다.
5. {{< ui >}}Members{{< /ui >}} 탭에서 {{< ui >}}\+ Select members{{< /ui >}}를 클릭합니다. 1단계에서 생성한 앱 등록을 선택합니다.

   {{< img src="reference_tables/add_members.png" alt="Azure 포털의 Members 섹션에서 구성원을 선택하고 Name, Object ID 및 Type 필드에 데이터를 입력한 화면" style="width:85%;">}}

역할을 검토하고 할당한 후 Azure에서 Reference Table로 가져올 수 있습니다. Azure 구성 업데이트가 Datadog에서 완료되는 데 몇 분이 걸릴 수 있습니다.

{{< img src="reference_tables/azure_table.png" alt="새 Reference Table 워크플로의 업로드 또는 데이터 가져오기 섹션에 있는 Azure Storage 타일" style="width:80%;">}}

자세한 내용은 [Azure 통합 문서][4]를 참조하세요.

**참고**: 클라우드 객체 스토리지에서의 업로드는 최대 200MB의 파일을 지원합니다.

[1]: https://app.datadoghq.com/integrations/azure
[2]: /ko/integrations/azure/?tab=azurecliv20#integrating-through-the-azure-portal
[3]: https://learn.microsoft.com/en-us/azure/role-based-access-control/built-in-roles#storage-blob-data-reader
[4]: /ko/integrations/azure/

{{% /collapse-content %}}
{{% collapse-content title="Google Cloud Storage" level="h3" id="google-cloud-storage" %}}

### Google Cloud Storage {#google-cloud-storage}

{{% site-region region="gov,gov2" %}}
<div class="alert alert-danger">선택한 <a href="/getting_started/site">Datadog 사이트</a>에서는 Reference Table을 사용할 수 없습니다({{< region-param key="dd_site_name" >}})</div>
{{% /site-region %}}

1. Datadog과 Google Cloud Platform 통합을 설정하지 않았거나 레거시 Google 프로젝트 ID 파일을 사용하고 있는 경우(레거시 프로젝트는 GCP 통합 타일에 표시됨), [Google Cloud Platform 통합][1] 설정 지침을 따릅니다. 이 과정에는 [Google Cloud 서비스 계정][2] 생성이 포함됩니다.

1. Google Cloud 콘솔에서 {{< ui >}}Cloud Storage{{< /ui >}} 페이지로 이동합니다.

1. 액세스를 부여할 버킷을 찾아 클릭합니다.

1.  {{< ui >}}Permissions{{< /ui >}} 탭을 클릭합니다. 'View By Principals'에서 {{< ui >}}Grant Access{{< /ui >}} 버튼을 클릭합니다.

1. 나타나는 창에서 'New principals' 필드에 1단계에서 생성하여 GCP 타일에 추가한 서비스 계정 이메일을 입력합니다. 'Assign roles'에서 {{< ui >}}Storage Object Viewer{{< /ui >}} 역할을 선택합니다. {{< ui >}}Save{{< /ui >}}를 클릭합니다.

{{< img src="reference_tables/grant_access.png" alt="Google Cloud 콘솔에서 액세스 권한 부여 구성을 표시합니다." style="width:100%;" >}}

역할을 검토하고 할당한 후 Google Cloud에서 Reference Table로 가져올 수 있습니다. 구성이 Datadog에서 업데이트되는 데 몇 분이 걸릴 수 있습니다.

{{< img src="reference_tables/gcp_table.png" alt="새 Reference Table을 만들 때 Upload or import data에서 GCP Storage를 선택합니다." style="width:100%;" >}}

**참고**: 클라우드 객체 스토리지에서의 업로드는 최대 200MB의 파일을 지원합니다.

[1]: /ko/integrations/google_cloud_platform/#setup
[2]: /ko/integrations/google_cloud_platform/#1-create-your-google-cloud-service-account

{{% /collapse-content %}}
{{% collapse-content title="Terraform" level="h3" id="terraform" %}}

[`datadog_reference_table`][9] 리소스를 사용하여 Reference Table을 코드형 인프라로 관리합니다. 표 스키마, 기본 키 및 클라우드 스토리지 액세스 세부정보로 리소스를 구성합니다.

**참고**: Terraform은 클라우드 스토리지 업로드와 동일한 파일 크기 제한을 지원합니다. 자세한 내용은 [Reference Table 제한](#reference-table-limits)을 참조하세요.

[9]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/reference_table

{{% /collapse-content %}}

{{% /tab %}}
{{% tab "API" %}}

[Datadog API][8]를 사용하여 프로그래밍 방식으로 Reference Table을 생성합니다.

[Reference Table 생성 엔드포인트][10]를 사용하여 클라우드 스토리지 또는 로컬 파일에서 Reference Table을 생성합니다.
- 클라우드 스토리지 소스(S3, Azure, GCS)의 경우 `access_details`를 `file_metadata`에 제공하여 클라우드 스토리지의 CSV 파일을 가리킵니다.
- 로컬 파일의 경우 `POST /api/latest/reference-tables/uploads`를 호출하여 업로드 ID를 얻고 CSV 데이터를 업로드합니다. 그런 다음 `upload_id`를 `file_metadata`에 사용하여 Reference Table 생성 엔드포인트를 호출합니다.

**참고**: API는 클라우드 스토리지 업로드와 동일한 파일 크기 제한을 지원합니다. 자세한 내용은 [Reference Table 제한](#reference-table-limits)을 참조하세요.

API를 사용하여 로컬 CSV 파일로 지원되는 Reference Table을 관리하는 전체 과정은 [API를 사용하여 Reference Table 생성, 업데이트 및 삭제][11]를 참조하세요.

[8]: /ko/api/latest/reference-tables/
[10]: /ko/api/latest/reference-tables/#create-reference-table
[11]: /ko/reference_tables/guide/create-update-delete-reference-table-with-api/

{{% /tab %}}
{{% tab "Integrations" %}}

{{% collapse-content title="Databricks" level="h3" id="databricks" %}}

먼저 [Databricks 통합을 구성][14]하고 계정을 연결한 다음 [소스 데이터에 대한 읽기 권한을 부여][22]하세요.

1. [Reference Tables 페이지][16]에서 {{< ui >}}New Reference Table{{< /ui >}}을 클릭하고 {{< ui >}}Databricks{{< /ui >}}를 선택합니다.
2. 다음 구성을 완료합니다.
   - {{< ui >}}Table name{{< /ui >}}: Datadog에서 Reference Table의 고유 이름입니다.
   - {{< ui >}}Databricks Account{{< /ui >}}: Databricks 통합에서 연결한 작업 공간을 선택합니다. 목록에 없으면 {{< ui >}}Add Databricks account{{< /ui >}}를 클릭합니다.
   - {{< ui >}}Databricks Table Name{{< /ui >}}: 수집할 소스 표 또는 뷰입니다.
   - {{< ui >}}Primary Key{{< /ui >}}: 각 행을 고유하게 식별하는 열입니다.
3. {{< ui >}}Save{{< /ui >}}를 클릭합니다. Reference Tables 페이지로 돌아갑니다.

데이터 전송 및 쿼리 비용을 제한하려면 필요한 행과 열만 선택하는 [뷰][23]를 사용하세요. 비용이 많이 드는 쿼리의 경우 구체화된 뷰 또는 미리 계산된 표를 고려하세요.

생성 후 {{< ui >}}Databricks Account{{< /ui >}} 및 {{< ui >}}Databricks Table Name{{< /ui >}}을 편집할 수 있습니다. 표를 열고 {{< ui >}}Update Config{{< /ui >}}를 클릭합니다. Reference Table 이름과 기본 키는 변경할 수 없습니다.

#### 문제 해결 {#databricks-troubleshooting}

초기 동기화가 완료될 때까지 몇 분 정도 기다려 주세요.

- 동기화 상태 및 오류는 [Databricks 수집 이벤트][20]에서 확인하세요.
- [Reference Tables 페이지][16]에서 이름으로 표를 검색하고 미리 보기를 열어 데이터를 검증하세요.
- 수집에 실패하면 계정의 읽기 권한과 소스 표 또는 뷰 구성을 확인하세요.

[14]: /ko/integrations/databricks/#connect-to-a-new-databricks-workspace
[16]: https://app.datadoghq.com/reference-tables
[20]: https://app.datadoghq.com/event/explorer?query=source%3Adatabricks%20service%3Aintegration-reference-table
[22]: /ko/integrations/databricks/#reference-table-configuration
[23]: https://docs.databricks.com/aws/en/views/

{{% /collapse-content %}}

{{% collapse-content title="Salesforce" level="h3" id="salesforce" %}}

먼저 계정을 사용하여 [Salesforce 통합을 구성][17]하고 [소스 객체 및 필드에 대한 읽기 액세스 권한을 부여][22]하세요.

1. [Reference Tables 페이지][16]에서 {{< ui >}}New Reference Table{{< /ui >}}을 클릭하고 {{< ui >}}Salesforce{{< /ui >}}를 선택합니다.
2. 다음 구성을 완료합니다.
   - {{< ui >}}Table name{{< /ui >}}: Datadog에서 Reference Table의 고유 이름입니다.
   - {{< ui >}}Salesforce Org{{< /ui >}}: Salesforce 통합에서 연결한 조직을 선택합니다. 목록에 없으면 {{< ui >}}Add Salesforce account{{< /ui >}}를 클릭합니다.
   - {{< ui >}}Primary Key{{< /ui >}}: 쿼리가 반환하는 필드로, 각 행을 고유하게 식별합니다(예: `Id`).
   - {{< ui >}}Salesforce Query{{< /ui >}}: 실행할 SOQL 쿼리(예: `SELECT Id, AccountId, OwnerId, Name FROM Contact`) `Name` 또는 `CustomField__c`와 같이 객체에서 직접 필드를 선택합니다. `Account.Name`과 같은 관계 필드는 지원되지 않습니다. 저장하기 전에 쿼리를 확인하려면 [Salesforce Developer Console][19]에서 실행하세요.
3. {{< ui >}}Save{{< /ui >}}를 클릭합니다. Reference Tables 페이지로 돌아갑니다.

생성 후 표를 열고 {{< ui >}}Update Config{{< /ui >}}를 클릭하여 {{< ui >}}Salesforce Query{{< /ui >}}를 편집할 수 있습니다. 표 이름, Salesforce 조직 및 기본 키는 변경할 수 없습니다.

#### 문제 해결 {#salesforce-troubleshooting}

초기 동기화가 완료될 때까지 몇 분 정도 기다려 주세요.

- 동기화 상태 및 오류는 [Salesforce 수집 이벤트][20]에서 확인하세요.
- [Reference Tables 페이지][16]에서 이름으로 표를 검색하고 미리 보기를 열어 데이터를 검증하세요.
- 수집이 실패하면 쿼리된 객체 및 필드에 대한 계정의 액세스 권한과 SOQL 쿼리를 확인하세요.

[16]: https://app.datadoghq.com/reference-tables
[17]: /ko/integrations/salesforce/#step-4-connect-your-org
[19]: https://help.salesforce.com/s/articleView?id=platform.code_dev_console_tab_query_editor.htm&type=5
[20]: https://app.datadoghq.com/event/explorer?query=source%3Asalesforce%20service%3Aintegration-reference-table
[22]: /ko/integrations/salesforce/#optional-enable-ingestion-of-reference-tables

{{% /collapse-content %}}

{{% collapse-content title="ServiceNow" level="h3" id="servicenow" %}}

먼저 계정을 사용하여 [ServiceNow 통합을 구성][18]한 다음 [Query Builder 액세스 권한을 구성하고 쿼리를 예약][22]하세요.

1. [Reference Tables 페이지][16]에서 {{< ui >}}New Reference Table{{< /ui >}}을 클릭하고 {{< ui >}}ServiceNow{{< /ui >}}를 선택합니다.
2. 다음 구성을 완료합니다.
   - {{< ui >}}Table name{{< /ui >}}: Datadog에서 Reference Table의 고유 이름입니다.
   - {{< ui >}}Instance{{< /ui >}}: ServiceNow 통합에서 연결한 인스턴스를 선택합니다. 목록에 없으면 {{< ui >}}Add ServiceNow account{{< /ui >}}를 클릭합니다.
   - {{< ui >}}Query{{< /ui >}}: 수집할 저장된 Query Builder 쿼리입니다.
   - {{< ui >}}Primary Key{{< /ui >}}: 각 행을 고유하게 식별하는 쿼리 루트 CI의 열입니다.
   - {{< ui >}}Additional Fields{{< /ui >}} (선택 사항): Query Builder 필드 외에 포함할 도트 워킹 필드 경로(예: `vendor.manufacturer.name`).
3. {{< ui >}}Save{{< /ui >}}를 클릭합니다. Reference Tables 페이지로 돌아갑니다.

추가 필드는 ServiceNow Table API에서 지원하는 경로를 사용해야 합니다. 열 이름은 루트 표 이름과 경로의 마지막 두 부분을 결합합니다. 예를 들어, 루트 표가 `cmdb_ci_server`인 `vendor.manufacturer.name`은 `cmdb_ci_server_manufacturer_name`을 생성합니다.

생성 후 {{< ui >}}Query{{< /ui >}}와 {{< ui >}}Additional Fields{{< /ui >}}를 편집할 수 있습니다. 표를 열고 {{< ui >}}Update Config{{< /ui >}}를 클릭합니다. 표 이름, ServiceNow 인스턴스 및 기본 키는 변경할 수 없습니다.

#### 문제 해결 {#servicenow-troubleshooting}

예약된 Query Builder 쿼리가 실행된 후 초기 동기화가 완료될 때까지 몇 분 정도 기다리세요.

- [ServiceNow 수집 이벤트][20]에서 동기화 상태와 오류를 확인하세요.
- [Reference Tables 페이지][16]에서 이름으로 표를 검색하고 미리 보기를 열어 데이터를 검증하세요.
- 수집에 실패하면 계정의 Query Builder 액세스 권한과 예약된 쿼리 구성을 확인하세요.

[16]: https://app.datadoghq.com/reference-tables
[18]: /ko/integrations/servicenow/#configure-the-servicenow-tile-in-datadog
[20]: https://app.datadoghq.com/event/explorer?query=source%3Aservicenow%20service%3Aintegration-reference-table
[22]: /ko/integrations/guide/servicenow-cmdb-enrichment-setup/#reference-tables

{{% /collapse-content %}}

{{% collapse-content title="Snowflake" level="h3" id="snowflake" %}}

먼저 계정을 사용해 [Snowflake 통합을 구성][15]하고 해당 계정에 [소스 데이터에 대한 읽기 액세스 권한을 부여][22]하세요.

1. [Reference Tables 페이지][16]에서 {{< ui >}}New Reference Table{{< /ui >}}을 클릭하고 {{< ui >}}Snowflake{{< /ui >}}를 선택합니다.
2. 다음 구성을 완료합니다.
   - {{< ui >}}Table name{{< /ui >}}: Datadog에서 Reference Table의 고유 이름입니다.
   - {{< ui >}}Snowflake Account{{< /ui >}}: Snowflake 통합에서 연결한 계정을 선택합니다. 목록에 없으면 {{< ui >}}Add Snowflake account{{< /ui >}}를 클릭합니다.
   - {{< ui >}}Query{{< /ui >}}: 수집할 데이터를 선택하는 SQL(예: `SELECT customer_id, tier FROM database.schema.customers`)
   - {{< ui >}}Primary Key{{< /ui >}}: 쿼리가 반환하는 열로, 각 행을 고유하게 식별합니다.
3. {{< ui >}}Save{{< /ui >}}를 클릭합니다. 표의 세부 정보 페이지로 리디렉션됩니다. 초기 동기화가 완료될 때까지 몇 분 정도 기다려 주세요.

데이터 전송 및 쿼리 비용을 제한하려면 필요한 행과 열로 쿼리를 제한하세요.

생성 후 표를 열고 {{< ui >}}Update Config{{< /ui >}}를 클릭하여 {{< ui >}}Snowflake Account{{< /ui >}}와 {{< ui >}}Query{{< /ui >}}를 편집할 수 있습니다. 표 이름과 기본 키는 변경할 수 없습니다.

[15]: /ko/integrations/snowflake-web/#connect-your-snowflake-account
[16]: https://app.datadoghq.com/reference-tables
[22]: /ko/integrations/snowflake-web/#reference-tables

{{% /collapse-content %}}

{{% collapse-content title="BigQuery" level="h3" id="bigquery" %}}

먼저 서비스 계정을 사용하여 [Google Cloud 통합을 구성][21]하고 해당 계정에 [BigQuery 액세스 권한을 부여][22]하세요. BigQuery가 소스 목록에 없으면 [지원팀][5]에 문의하여 가용성을 확인하세요.

1. [Reference Tables 페이지][16]에서 {{< ui >}}New Reference Table{{< /ui >}}을 클릭하고 {{< ui >}}BigQuery{{< /ui >}}를 선택합니다.
2. 다음 구성을 완료합니다.
   - {{< ui >}}Table name{{< /ui >}}: Datadog에서 Reference Table의 고유 이름입니다.
   - {{< ui >}}Service Account Email{{< /ui >}}: Google Cloud 통합에 등록한 서비스 계정을 선택합니다. 목록에 없으면 {{< ui >}}Add GCP Account with BigQuery Access{{< /ui >}}를 클릭합니다.
   - {{< ui >}}Project ID{{< /ui >}}: 쿼리를 실행할 프로젝트입니다. 사용 가능한 프로젝트는 선택한 서비스 계정에 따라 다릅니다.
   - {{< ui >}}Location{{< /ui >}}: `US`, `EU` 또는 `us-east1`과 같은 BigQuery 데이터 세트 위치입니다.
   - {{< ui >}}SQL Query{{< /ui >}}: 실행할 BigQuery SQL입니다. 전체 경로가 명시된 표 이름은 백틱으로 묶으세요(예: ``SELECT customer_id, tier FROM `project_id.dataset_id.customers` ``).
   - {{< ui >}}Primary Key{{< /ui >}}: 쿼리가 반환하는 열로, 각 행을 고유하게 식별합니다.
3. {{< ui >}}Save{{< /ui >}}를 클릭합니다. 표의 세부 정보 페이지로 리디렉션됩니다. 초기 동기화가 완료될 때까지 몇 분 정도 기다려 주세요.

Datadog에서 실행하는 쿼리에는 BigQuery 요금이 부과됩니다. 필요한 행과 열만 선택하세요.

생성 후 표를 열고 {{< ui >}}Update Config{{< /ui >}}를 클릭하여 {{< ui >}}Location{{< /ui >}}과 {{< ui >}}SQL Query{{< /ui >}}를 편집할 수 있습니다. 표 이름, 서비스 계정, 프로젝트 및 기본 키는 변경할 수 없습니다.

#### 문제 해결 {#bigquery-troubleshooting}

사용 가능한 프로젝트가 없으면 서비스 계정의 Google Cloud 통합 구성에 프로젝트를 추가하세요.

[5]: /ko/help/
[16]: https://app.datadoghq.com/reference-tables
[21]: /ko/integrations/google-cloud-platform/#setup
[22]: /ko/integrations/google-cloud-bigquery/#reference-tables

{{% /collapse-content %}}

{{% /tab %}}
{{< /tabs >}}

이 Reference Table은 [조회 프로세서][1]를 사용하여 로그에 추가 특성을 추가하는 데 사용할 수 있습니다.

## 유효성 검사 규칙 {#validation-rules}

Reference Table 이름과 열 헤더는 다음 명명 규칙을 사용하여 검증되며, 필요할 경우 자동으로 업데이트되거나 정규화됩니다.

| 규칙     | 정규화 |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| 이름과 헤더는 중복될 수 없습니다.											| 중복된 이름은 번호가 매겨집니다. 예를 들어, `fileid`가 이름으로 두 번 사용되면, 첫 번째 인스턴스는 `fileid1`이 되고 두 번째 인스턴스는 `fileid2`가 됩니다. 이름이나 헤더에 번호를 매긴 후 길이가 56자를 초과하면 거부되며 이름을 다시 지정해야 합니다. |
| 이름과 헤더는 대문자를 포함할 수 없습니다. 								| 대문자가 포함된 이름은 소문자로 변환됩니다. 이 변환은 중복된 이름을 초래할 수 있으며, 이 경우 번호가 매겨집니다. 예를 들어, `Fileid`와 `FileID`는 모두 `fileid`가 되고 각각 `fileid1`과 `fileid2`로 번호가 매겨집니다. |
| 이름과 헤더는 공백을 포함할 수 없습니다. 											| 선행 및 후행 공백을 제외한 공백은 언더스코어 `_` 문자로 대체됩니다. 선행 및 후행 공백은 제거됩니다. 예를 들어, `customer names`는 `customer_names`로 대체됩니다. |
| 이름과 헤더는 소문자로 시작해야 합니다. 							| 대문자는 소문자로 변환됩니다. 비문자 선행 문자는 제거됩니다. 예를 들어 `23Two_three`는 `two_three`로 변환됩니다.	|
| 이름과 헤더는 소문자, 숫자 및 `_` 문자만 지원합니다. | 지원되지 않는 문자는 언더스코어 `_` 문자로 대체되며, 위의 규칙 중 하나를 위반하지 않는 경우에만 적용됩니다. 이 케이스에서 지원되지 않는 문자는 해당 규칙에 따라 정규화됩니다.				|
| 이름과 헤더는 56자 이하이어야 합니다. 									| 정규화가 수행되지 않습니다. 56자를 초과하는 이름과 헤더는 거부되며, 이름을 변경해야 합니다. |

## Reference Table 수정 {#modify-a-reference-table}

### UI에서 행 편집 {#edit-rows-in-the-ui}

다른 CSV 파일을 업로드하는 대신 UI에서 개별 행을 편집합니다. UI 편집은 **Local File** 소스가 있는 Reference Table에서만 사용할 수 있습니다. 클라우드 스토리지 또는 통합 기반 표에서는 사용할 수 없습니다. 편집하려면 `reference_tables_write` 권한과 표에 대한 편집 액세스 권한이 필요합니다. [권한][13] 섹션을 참조하세요.

1. Reference Table의 세부 정보 페이지를 엽니다.
2. **Table Preview**에서 {{< ui >}}Edit Table{{< /ui >}}을 클릭합니다.
3. 다음과 같이 행을 변경합니다.
   - 셀을 클릭하여 값을 편집합니다.
   - 행을 추가하려면 {{< ui >}}Add Row{{< /ui >}}를 클릭합니다.
   - 행 위로 마우스를 가져가고 휴지통 아이콘({{< ui >}}Remove row{{< /ui >}})을 클릭하여 제거합니다.
4. 기본 키 누락 또는 중복, 열 유형과 일치하지 않는 값 등 강조 표시된 유효성 검사 오류를 해결합니다.
5. {{< ui >}}Save Version{{< /ui >}}을 클릭하여 변경 사항을 적용합니다.

{{< ui >}}Save Version{{< /ui >}}을 클릭하기 전까지 변경 사항은 초안 상태로 유지됩니다. 초안에는 표의 다른 페이지에서 수행한 편집 내용과 검색 필드를 사용하여 찾은 행에 대한 편집 내용이 포함됩니다. 편집하거나 제거하지 않은 행은 변경되지 않습니다. {{< ui >}}Cancel{{< /ui >}}을 클릭하고 확인하여 저장되지 않은 변경 사항을 폐기합니다.

행이 10,000개 미만인 표에서는 번호가 매겨진 페이지를 사용하여 모든 행을 탐색하고 편집합니다. 행이 10,000개 이상인 표에서는 미리 보기에 처음 100개의 행이 표시됩니다.

표의 크기와 관계없이 검색 필드를 사용하여 기본 키로 행을 찾아 편집합니다. 필드에는 {{< ui >}}Search by{{< /ui >}}라는 레이블이 지정되고 그 뒤에 기본 키 열 이름이 표시됩니다(예: {{< ui >}}Search by id{{< /ui >}}).

### CSV 파일로 데이터 바꾸기 {#replace-data-with-a-csv-file}

새 데이터를 사용하여 기존 Reference Table을 수정하려면, 표를 선택하고 오른쪽 상단의 {{< ui >}}Update Config{{< /ui >}}를 클릭합니다.
선택된 CSV는 표에 업서트되며, 이는 다음을 의미합니다.

* 동일한 기본 키를 가진 모든 기존 행이 업데이트됩니다.
* 모든 새로운 행이 추가됩니다.
* 새 파일에 없는 모든 오래된 행이 삭제됩니다.

표가 저장되면, 업서트된 행은 비동기적으로 처리되어 미리 보기에서 업데이트됩니다. 업데이트가 완료되는 데 최대 10분이 소요될 수 있습니다.

## Reference Table 내보내기 {#export-a-reference-table}

Reference Table을 내보내려면, 표를 선택하고 {{< ui >}}Query in DDSQL Editor{{< /ui >}}를 클릭합니다. 거기에서 [DDSQL Editor][7]를 사용하여 CSV, Dashboard 등으로 내보낼 수 있습니다.

{{< img src="reference_tables/query_ddsql.png" alt="결과 위에 위치한 Query in DDSQL Editor라는 파란색 버튼이 있는 표 미리 보기가 표시됩니다." style="width:100%;" >}}

## Reference Table 삭제 {#delete-a-reference-table}

Reference Table을 삭제하려면, 표를 선택하고 오른쪽 상단의 기어 아이콘을 클릭한 다음 {{< ui >}}Delete Table{{< /ui >}}을 클릭합니다.
표와 모든 관련 행이 삭제됩니다.

로그 보강을 위해 Reference Table을 사용하는 조회 프로세서가 있는 경우, 보강이 중단됩니다. 보강이 중지되기까지 최대 10분이 소요될 수 있습니다.

## Reference Table 활동 모니터링 {#monitor-reference-table-activity}

[Audit Trail][2] 또는 [Change Events][3]를 통해 Reference Table 활동을 모니터링할 수 있습니다. 특정 Reference Table의 Audit Trail 및 변경 이벤트를 조회하려면 표를 선택하고 {{< ui >}}Update Config{{< /ui >}} 옆의 설정 아이콘을 클릭합니다. Audit Trail을 조회하려면 조직 관리 권한이 필요합니다.

### Audit Trail {#audit-trail}

Reference Table에 대한 Audit Trail을 사용하여 사용자가 트리거한 액션을 추적하세요. 사용자가 CSV 파일을 처음 업로드하거나 가져오거나, 사용자가 Reference Table을 생성, 수정 또는 삭제할 때 Audit Trail 이벤트가 전송됩니다.

`reference_table_file` 자산 유형은 가져오기/업로드 이벤트를 표시하고 `reference_table` 자산 유형은 Reference Table 이벤트를 표시합니다. Audit Trail은 Reference Table의 내용에 대한 관측 가능성을 제공합니다.

### 변경 이벤트 {#change-events}

Reference Table에 대한 변경 이벤트를 사용하여 자동화된 또는 사용자가 트리거한 액션을 추적하세요. 사용자에 의해 또는 자동 새로 고침으로 클라우드 파일을 가져올 때 전송됩니다. (로컬 파일을 업로드하는 것은 변경 이벤트를 생성하지 않습니다.) 이벤트는 사용자가 트리거한 액션을 추적할 수 있지만, 주로 Reference Table이 새 CSV 파일을 자동으로 가져올 때 트리거된 가져오기를 추적하는 데 사용됩니다.

이벤트는 가져오기의 성공 상태, 경로 및 표 이름에 대한 정보를 포함합니다. 오류가 발생하면 오류 유형에 대한 정보가 제공됩니다.

### Alerting {#alerting}

가져오는 동안 발생한 오류에 대해 경보를 받으려면 Reference Table 변경 이벤트에 대해 [이벤트 모니터링][4]을 사용하세요. Reference Table 변경 이벤트는 `reference_tables` 소스에서 전송됩니다.

{{< ui >}}Monitors{{< /ui >}} 탭에서 모니터링을 생성할 수 있으며, {{< ui >}}New Reference Table +{{< /ui >}} 옆의 설정 아이콘을 클릭하여 미리 채워진 모니터링을 생성할 수 있습니다.

## Reference Table 제한 {#reference-table-limits}
- Reference Table은 최대 200개의 열을 가질 수 있습니다.
- 단일 행은 500KiB보다 클 수 없습니다.
- UI를 통해 업로드된 Reference Table 파일의 크기는 최대 200 MB입니다.
- 클라우드 버킷 파일을 통해 업로드된 Reference Table 파일의 크기는 최대 200 MB입니다.
- 통합을 통해 업로드된 Reference Table 파일의 크기는 최대 200 MB입니다.
- 조직당 최대 100개의 Reference Table을 가질 수 있습니다.

이 제한 사항을 초과하는 사용 사례가 있는 경우 [지원][5]에 문의하세요.

## 자동 업데이트 빈도 {#automatic-update-frequency}

Reference Table은 데이터 소스에 따라 자동으로 업데이트될 수 있습니다.

- **클라우드 파일 스토리지**(Amazon S3, Azure Storage, Google Cloud Storage): 5분마다
- **Integrations**: 매시간
- **CSV 수동 업로드**: 자동 업데이트는 지원되지 않습니다.

## 권한 {#permissions}

### 역할 기반 액세스 {#role-based-access}
Reference Table을 조회하려면 사용자에게 `reference_tables_read` 권한이 필요합니다. Reference Table을 생성하거나 수정하려면 사용자에게 `reference_tables_write` 권한이 필요합니다.

권한에 대한 자세한 정보는 [RBAC 문서][6]를 참조하세요.

### 세분화된 액세스 제어 {#granular-access-controls}
개별 표에 대한 액세스를 제한하려면, 이를 조회하거나 수정할 수 있는 팀, 역할 또는 사용자 목록을 지정하세요.

{{< img src="reference_tables/granular_permissions.png" alt="표에 대한 세분화된 액세스 권한 설정을 지원하는 권한 톱니바퀴 옵션" style="width:100%;">}}

1. 표를 클릭하여 세부 정보 페이지를 엽니다.
2. 오른쪽 상단 모서리의 톱니바퀴 아이콘을 클릭합니다.
3. 메뉴에서 {{< ui >}}Permissions{{< /ui >}}를 선택합니다.
4.  {{< ui >}}Restrict Access{{< /ui >}}를 클릭합니다.
5. 드롭다운을 사용하여 하나 이상의 팀, 역할 또는 사용자를 선택합니다.
6.  {{< ui >}}Add{{< /ui >}}를 클릭합니다.
7. {{< ui >}}Editor{{< /ui >}} 또는 {{< ui >}}Viewer{{< /ui >}}를 선택합니다.
8.  {{< ui >}}Save{{< /ui >}}를 클릭하여 변경 사항을 적용합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/logs/log_configuration/processors/lookup_processor/
[2]: /ko/account_management/audit_trail/
[3]: /ko/events/
[4]: /ko/monitors/types/event/
[5]: /ko/help/
[6]: /ko/account_management/rbac/permissions/#reference-tables
[7]: /ko/ddsql_editor/#save-and-share-queries
[13]: /ko/reference_tables/#permissions