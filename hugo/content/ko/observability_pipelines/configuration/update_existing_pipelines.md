---
aliases:
- /ko/observability_pipelines/update_existing_pipelines/
description: 기존 Observability Pipelines 파이프라인의 소스, 대상 및 프로세서 설정을 업데이트하고 변경 사항을 배포하는
  방법을 알아보세요.
disable_toc: false
title: 기존 파이프라인 업데이트
---
## 개요 {#overview}

Observability Pipelines의 기존 파이프라인의 경우, Observability Pipelines UI에서 소스 설정, 대상 설정 및 프로세서에 대한 변경 사항을 업데이트하고 배포할 수 있습니다. 하지만 환경 변수를 사용 중이고 소스 및 대상 환경 변수를 업데이트하려는 경우, 새 값으로 Worker를 수동 업데이트해야 합니다.

이 문서에서는 UI에서 파이프라인을 업데이트하는 방법을 설명합니다. [파이프라인 업데이트][2] API 또는 [datadog_observability_pipeline][3] Terraform 리소스를 사용하여 기존 파이프라인을 업데이트할 수도 있습니다.

UI에서 업데이트한 파이프라인을 프로그램 방식으로 배포하는 방법은 [파이프라인 구성을 JSON 또는 Terraform으로 내보내기][4]를 참조하세요.

## 기존 파이프라인 업데이트 {#update-an-existing-pipeline}

1. [Observability Pipelines][1]로 이동합니다.
1. 업데이트하려는 파이프라인을 선택합니다.
1. 오른쪽 상단 모서리에 있는 {{< ui >}}Edit Pipeline{{< /ui >}}을 클릭합니다.
1. 파이프라인을 변경합니다.
	- 배포하기 전에 변경 사항을 검토하려면 [마지막 배포 이후 변경 사항 보기](#view-changes-since-the-last-deployment) 섹션을 참조하세요.
	- 타일에 표시된 소스 또는 대상 설정을 업데이트하거나 프로세서를 업데이트하거나 추가하는 경우, 변경한 후 {{< ui >}}Next: Deploy Changes{{< /ui >}}를 클릭합니다.
	- 소스 또는 대상 환경 변수를 업데이트하려면 {{< ui >}}Go to Worker Installation Steps{{< /ui >}}를 클릭하고, [소스 또는 대상 환경 변수 업데이트](#update-source-or-destination-environment-variables)를 참고하여 지침을 확인하세요.
1. 소스, 대상 또는 해당 보안 비밀을 추가, 업데이트 또는 삭제하는 경우, 변경 사항이 적용되도록 `sudo systemctl restart observability-pipelines-worker`와 같은 명령을 사용하여 Worker를 다시 시작해야 합니다.

### 마지막 배포 이후 변경 사항 보기 {#view-changes-since-the-last-deployment}

배포하기 전에 마지막으로 배포된 이후 파이프라인에 적용한 변경 사항을 검토할 수 있습니다. 변경 사항 보기는 읽기 전용입니다. 마지막 배포 이후 파이프라인에 변경 사항이 없으면 {{< ui >}}Next: Deploy Changes{{< /ui >}} 및 해당 드롭다운이 비활성화됩니다.

1. {{< ui >}}Next: Deploy Changes{{< /ui >}} 옆의 드롭다운 화살표를 클릭합니다.
1. {{< ui >}}View changes since last deploy{{< /ui >}}를 선택합니다.

파이프라인 그래프가 열리고 변경 사항을 마지막으로 배포된 버전(**Since Version N**)과 비교합니다. 변경된 구성 요소에는 다음과 같은 레이블이 지정됩니다.

| 레이블        | 설명                                                                |
|--------------|----------------------------------------------------------------------------|
| **Added**    | 마지막 배포 이후 새로 추가된 구성 요소입니다.                            |
| **Removed**  | 마지막으로 배포된 버전에는 있었으나 현재 변경 사항에는 없는 구성 요소입니다. |
| **Modified** | 마지막 배포 이후 구성 요소의 설정이 변경되었습니다.           |
| **Moved**    | 두 버전 모두에 존재하지만 구성 내 위치가 변경된 구성 요소입니다. |

{{< img src="observability_pipelines/view_changes_since_last_deploy.png" alt="Quota 프로세서와 프로세서 그룹이 추가되고, Edit Fields가 수정되고, Filter 프로세서가 제거된 변경 사항 보기입니다." style="width:100%;" >}}

변경 사항 보기에서 다음을 수행할 수 있습니다.

- 변경 사항 요약(예: **2 added 1 removed 1 modified**)을 클릭하여 모든 변경 사항 목록을 확인합니다. {{< ui >}}Show{{< /ui >}} 드롭다운 메뉴를 사용하여 추가, 제거 또는 수정된 구성 요소만 표시하도록 목록을 필터링합니다.
- 구성 요소에서 **</>** 아이콘을 클릭한 다음 {{< ui >}}Diff{{< /ui >}}을 클릭하면 해당 구성을 마지막으로 배포된 버전과 비교할 수 있습니다. {{< ui >}}JSON{{< /ui >}}을 클릭하면 비교 없이 구성 요소의 구성을 확인할 수 있습니다.
- {{< ui >}}View Diff{{< /ui >}}을 클릭하여 파이프라인의 전체 JSON 구성과 마지막으로 배포된 버전을 비교합니다. 마지막으로 배포된 버전은 왼쪽에 있고, 변경 사항은 오른쪽에 있습니다.
- {{< ui >}}View Diff{{< /ui >}} 옆의 드롭다운 화살표를 클릭하고 {{< ui >}}View Raw JSON{{< /ui >}}을 선택하여 변경 사항이 포함된 파이프라인의 전체 JSON 구성을 확인합니다.

오른쪽 상단 모서리에 있는 **X**를 클릭하여 변경 사항 보기를 닫고 파이프라인 편집으로 돌아갑니다.

배포 후 Observability Pipelines는 변경 사항을 파이프라인의 새 버전으로 저장합니다. 자세한 내용은 [파이프라인 버전 기록][5]을 참조하세요.

### 소스 또는 대상 환경 변수 업데이트 {#update-source-or-destination-environment-variables}

Worker 설치 페이지에서:
1. {{< ui >}}Choose your installation platform{{< /ui >}} 드롭다운 메뉴에서 플랫폼을 선택합니다.
1. 소스 환경 변수를 업데이트하려면 소스에 대한 정보를 업데이트합니다.
{{< tabs >}}
{{% tab "Amazon Data Firehose" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/amazon_data_firehose %}}

{{% /tab %}}
{{% tab "Amazon S3" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/amazon_s3 %}}

{{% /tab %}}
{{% tab "CrowdStrike FDR" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/crowdstrike_fdr %}}

{{% /tab %}}
{{% tab "Datadog Agent" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/datadog_agent %}}

{{% /tab %}}
{{% tab "Fluent" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/fluent %}}

{{% /tab %}}
{{% tab "Google Pub/Sub" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/google_pubsub %}}

{{% /tab %}}
{{% tab "HTTP 클라이언트" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/http_client %}}

{{% /tab %}}
{{% tab "HTTP 서버" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/http_server %}}

{{% /tab %}}
{{% tab "Kafka" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/kafka %}}

{{% /tab %}}
{{% tab "Logstash" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/logstash %}}

{{% /tab %}}
{{% tab "MySQL" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/mysql %}}

{{% /tab %}}
{{% tab "OpenTelemetry" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/opentelemetry %}}

{{% /tab %}}
{{% tab "Prometheus" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/prometheus %}}

{{% /tab %}}
{{% tab "Socket" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/socket %}}

{{% /tab %}}
{{% tab "Splunk HEC" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/splunk_hec %}}

{{% /tab %}}
{{% tab "Splunk TCP" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/splunk_tcp %}}

{{% /tab %}}
{{% tab "SQL Server" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/sql_server %}}

{{% /tab %}}
{{% tab "Sumo Logic" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/sumo_logic %}}

{{% /tab %}}
{{% tab "Syslog" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/syslog %}}

{{% /tab %}}
{{% tab "WebSocket" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/websocket %}}

{{% /tab %}}
{{< /tabs >}}
1. 대상 환경 변수를 업데이트하려면 대상에 대한 정보를 업데이트합니다.
{{< tabs >}}
{{% tab "Amazon OpenSearch" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/amazon_opensearch %}}

{{% /tab %}}
{{% tab "Amazon Security Lake" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/amazon_security_lake %}}

{{% /tab %}}
{{% tab "Azure Data Explorer" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/azure_data_explorer %}}

{{% /tab %}}
{{% tab "ClickHouse" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/clickhouse %}}

{{% /tab %}}
{{% tab "CrowdStrike NG-SIEM" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/crowdstrike_ng_siem %}}

{{% /tab %}}
{{% tab "Databricks" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/databricks_zerobus %}}

{{% /tab %}}
{{% tab "Datadog Logs" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog %}}

{{% /tab %}}
{{% tab "Datadog 메트릭" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog %}}

{{% /tab %}}
{{% tab "Datadog Archives" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog_archives_amazon_s3 %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog_archives_google_cloud_storage %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog_archives_azure_storage %}}

{{% /tab %}}
{{% tab "Elasticsearch" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/elasticsearch %}}

{{% /tab %}}
{{% tab "Google Pub/Sub" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/google_pubsub %}}

{{% /tab %}}
{{% tab "Google SecOps" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/chronicle %}}

{{% /tab %}}
{{% tab "HTTP 클라이언트" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/http_client %}}

{{% /tab %}}
{{% tab "Kafka" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/kafka %}}

{{% /tab %}}
{{% tab "Microsoft Sentinel" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/microsoft_sentinel %}}

{{% /tab %}}
{{% tab "New Relic" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/new_relic %}}

{{% /tab %}}
{{% tab "OpenSearch" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/opensearch %}}

{{% /tab %}}
{{% tab "OpenTelemetry" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/opentelemetry_metrics %}}

{{% /tab %}}
{{% tab "Prometheus" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/prometheus %}}

{{% /tab %}}
{{% tab "SentinelOne" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/sentinelone %}}

{{% /tab %}}
{{% tab "Socket" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/socket %}}

{{% /tab %}}
{{% tab "Splunk HEC" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/splunk_hec %}}

{{% /tab %}}
{{% tab "Sumo Logic" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/sumo_logic %}}

{{% /tab %}}
{{% tab "Syslog" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/syslog %}}

{{% /tab %}}
{{< /tabs >}}

1. 환경에 맞는 지침에 따라 Worker를 업데이트합니다.
{{< tabs >}}
{{% tab "Docker" %}}

1. {{< ui >}}Select API key{{< /ui >}}를 클릭하여 사용할 Datadog API 키를 선택합니다.
1. UI에 제공된 명령을 실행하여 Worker를 설치합니다. 이 명령에는 이전에 입력한 환경 변수가 자동으로 채워집니다.
    ```shell
    docker run -i -e DD_API_KEY=<DATADOG_API_KEY> \
        -e DD_OP_PIPELINE_ID=<PIPELINE_ID> \
        -e DD_SITE=<DATADOG_SITE> \
        -e <SOURCE_ENV_VARIABLE> \
        -e <DESTINATION_ENV_VARIABLE> \
        -p 8088:8088 \
        datadog/observability-pipelines-worker run
    ```
    **Note**: By default, the `docker run` command exposes the same port the Worker is listening on. If you want to map the Worker's container port to a different port on the Docker host, use the `-p | --publish` option:
    ```
    -p 8282:8088 datadog/observability-pipelines-worker run
    ```
1. {{< ui >}}Navigate Back{{< /ui >}}를 클릭하여 Observability Pipelines 파이프라인 편집 페이지로 돌아갑니다.
1. {{< ui >}}Next: Deploy Changes{{< /ui >}}를 클릭합니다.

{{% /tab %}}
{{% tab "Kubernetes" %}}

1. [Helm 차트 값 파일][101]을 다운로드합니다.
1. {{< ui >}}Select API key{{< /ui >}}를 클릭하여 사용할 Datadog API 키를 선택합니다.
1. Datadog Helm 차트를 최신 버전으로 업데이트합니다.
    ```shell
    helm repo update
    ```
1. UI에 제공된 명령을 실행하여 Worker를 설치합니다. 이 명령에는 이전에 입력한 환경 변수가 자동으로 채워집니다.
    ```shell
    helm upgrade --install opw \
    -f values.yaml \
    --set datadog.apiKey=<DATADOG_API_KEY> \
    --set datadog.pipelineId=<PIPELINE_ID> \
    --set <SOURCE_ENV_VARIABLES> \
    --set <DESTINATION_ENV_VARIABLES> \
    datadog/observability-pipelines-worker
    ```
1. {{< ui >}}Navigate Back{{< /ui >}}를 클릭하여 Observability Pipelines 파이프라인 편집 페이지로 돌아갑니다.
1. {{< ui >}}Next: Deploy Changes{{< /ui >}}를 클릭합니다.

[101]: /ko/resources/yaml/observability_pipelines/v2/setup/values.yaml

{{% /tab %}}
{{% tab "Linux(APT)" %}}

1. {{< ui >}}Select API key{{< /ui >}}를 클릭하여 사용할 Datadog API 키를 선택합니다.
1. UI에 제공된 원스텝 명령을 실행하여 Worker를 다시 설치합니다.

	**참고**: `/etc/default/observability-pipelines-worker`에서 Worker가 사용하는 환경 변수는 이후에 설치 스크립트를 실행해도 업데이트되지 않습니다. 변경이 필요한 경우 파일을 수동으로 업데이트하고 Worker를 다시 시작합니다.

한 줄 설치 스크립트를 사용하지 않으려면 다음 단계별 지침을 따릅니다.
1. 다음 명령을 실행하여 로컬 `apt` 저장소를 업데이트하고 최신 Worker 버전을 설치합니다.
    ```shell
    sudo apt-get update
    sudo apt-get install observability-pipelines-worker datadog-signing-keys
    ```
1. 키, 사이트(예: US1의 경우 `datadoghq.com`), 소스 및 대상 환경 변수를 Worker의 환경 파일에 추가합니다.
    ```shell
    sudo cat <<EOF > /etc/default/observability-pipelines-worker
    DD_API_KEY=<DATADOG_API_KEY>
    DD_OP_PIPELINE_ID=<PIPELINE_ID>
    DD_SITE=<DATADOG_SITE>
    <SOURCE_ENV_VARIABLES>
    <DESTINATION_ENV_VARIABLES>
    EOF
    ```
1. Worker를 다시 시작합니다.
    ```shell
    sudo systemctl restart observability-pipelines-worker
    ```
1. {{< ui >}}Navigate Back{{< /ui >}}를 클릭하여 Observability Pipelines 파이프라인 편집 페이지로 돌아갑니다.
1. {{< ui >}}Next: Deploy Changes{{< /ui >}}를 클릭합니다.

{{% /tab %}}
{{% tab "Linux(RPM)" %}}

1. {{< ui >}}Select API key{{< /ui >}}를 클릭하여 사용할 Datadog API 키를 선택합니다.
1. UI에 제공된 단일 단계 명령을 실행하여 Worker를 다시 설치합니다.

	**참고**: `/etc/default/observability-pipelines-worker`에서 Worker가 사용하는 환경 변수는 설치 스크립트를 다시 실행해도 업데이트되지 않습니다. 변경이 필요한 경우 파일을 수동으로 업데이트하고 Worker를 다시 시작합니다.

한 줄 설치 스크립트를 사용하지 않으려면 다음 단계별 지침을 따릅니다.
1. 패키지를 업데이트하고 최신 버전의 Worker를 설치합니다.
    ```shell
    sudo yum makecache
    sudo yum install observability-pipelines-worker
    ```
1. 키, 사이트(예: US1의 경우 `datadoghq.com`), 소스 및 대상 환경 변수를 Worker의 환경 파일에 추가합니다.
    ```shell
    sudo cat <<-EOF > /etc/default/observability-pipelines-worker
    DD_API_KEY=<DATADOG_API_KEY>
    DD_OP_PIPELINE_ID=<PIPELINE_ID>
    DD_SITE=<DATADOG_SITE>
    <SOURCE_ENV_VARIABLES>
    <DESTINATION_ENV_VARIABLES>
    EOF
    ```
1. Worker를 다시 시작합니다.
    ```shell
    sudo systemctl restart observability-pipelines-worker
    ```
1. {{< ui >}}Navigate Back{{< /ui >}}를 클릭하여 Observability Pipelines 파이프라인 편집 페이지로 돌아갑니다.
1. {{< ui >}}Next: Deploy Changes{{< /ui >}}를 클릭합니다.

{{% /tab %}}
{{% tab "CloudFormation" %}}

1. 드롭다운에서 파이프라인에 예상되는 로그 볼륨을 선택합니다.
1. Worker를 설치할 AWS 리전을 선택합니다.
1. {{< ui >}}Select API key{{< /ui >}}를 클릭하여 사용할 Datadog API 키를 선택합니다.
1. {{< ui >}}Launch CloudFormation Template{{< /ui >}}를 클릭하여 AWS Console로 이동한 후 스택 구성을 검토하고 시작합니다. CloudFormation 파라미터가 예상대로 설정되었는지 확인합니다.
1. Worker를 설치할 VPC와 서브넷을 선택합니다.
1. IAM에 필요한 권한 확인란을 검토하고 선택합니다. {{< ui >}}Submit{{< /ui >}}를 클릭하여 스택을 생성합니다. 이 시점에서 CloudFormation이 설치를 처리합니다. Worker 인스턴스가 시작되고 필요한 소프트웨어가 다운로드되며 Worker가 자동으로 시작됩니다.
1. 이전 CloudFormation 스택과 관련 리소스를 삭제합니다.
1. {{< ui >}}Navigate Back{{< /ui >}}를 클릭하여 Observability Pipelines 파이프라인 편집 페이지로 돌아갑니다.
1. {{< ui >}}Next: Deploy Changes{{< /ui >}}를 클릭합니다.

{{% /tab %}}
{{< /tabs >}}

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /ko/api/latest/observability-pipelines/#update-a-pipeline
[3]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/observability_pipeline
[4]: /ko/observability_pipelines/configuration/export_pipeline_configuration/
[5]: /ko/observability_pipelines/configuration/version_history/