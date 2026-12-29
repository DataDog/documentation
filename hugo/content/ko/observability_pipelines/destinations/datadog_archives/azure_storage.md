---
aliases:
- /ko/observability_pipelines/destinations/azure_storage/
code_lang: azure_storage
code_lang_weight: 2
description: 필요시 Datadog에서 아카이빙 및 리하이드레이션하기 위해 로그를 Azure 스토리지 버킷으로 전송하는 방법을 알아보세요.
disable_toc: false
products:
- icon: logs
  name: Logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Azure Storage (Datadog Archives) 목적지
type: multi-code-lang
---
{{< product-availability >}}

## Overview {#overview}

Azure Storage 목적지를 사용하여 로그를 Azure Storage 버킷으로 전송하세요. [아카이빙][1] 및 [리하이드레이션][2]에 대해서는 [Log Archives 구성](#configure-log-archives) 섹션을 참조하세요. [Archive Search][18]로 해당 로그를 쿼리하려면 [Archive Search](#archive-search) 섹션을 참조하세요. 전체 플랫폼 액세스를 위해 결과를 다시 인덱싱해야 할 때 Archive Search의 {{< ui >}}Search & Rehydration{{< /ui >}} 모드를 사용하세요.

## Log Archives 구성 {#configure-log-archives}

이 단계는 Datadog에서 [아카이빙][1] 및 [리하이드레이션][2]을 위해 로그를 Datadog 리하이드레이션 가능한 형식으로 Azure Storage에 전송하려는 경우이며 Observability Pipelines용 Datadog Log Archive가 없는 경우에만 필요합니다. 이미 Datadog Log Archive가 구성되어 있거나 Datadog에서 로그를 리하이드레이션하지 않으려면 [파이프라인의 목적지 설정](#set-up-the-destination-for-your-pipeline)으로 건너뛰세요.

Datadog Log Archives를 설정하려면 Datadog의 [Azure 통합][3]이 설치되어 있어야 합니다.

#### 스토리지 계정 만들기 {#create-a-storage-account}

아직 [Azure 스토리지 계정][13]이 없는 경우 계정을 만드세요.

1. [Storage accounts][14]로 이동합니다.
1. **Create**를 클릭합니다.
1. 사용하려는 구독 이름과 리소스 이름을 선택합니다.
1. 스토리지 계정의 이름을 입력합니다.
1. 드롭다운 메뉴에서 리전을 선택합니다.
1. **Standard** 성능 또는 **Premium** 계정 유형을 선택합니다.
1. **Next**를 클릭합니다.
1. **Blob storage** 섹션에서 **Hot** 또는 **Cool** 스토리지를 선택합니다.
1. **Review + create**를 클릭합니다.

#### 스토리지 버킷 생성 {#create-a-storage-bucket}

1. 스토리지 계정의 왼쪽 탐색 메뉴에 있는 **Data storage**에서 **Containers**를 클릭합니다.
1. 상단의 **+ Container**를 클릭하여 컨테이너를 생성합니다.
1. 새 컨테이너의 이름을 입력합니다. 해당 이름은 향후 Observability Pipelines Azure Storage 목적지를 설정할 때 사용됩니다.

**참고**: 드물게 (일반적으로 시간 초과 시) 마지막 데이터를 다시 작성해야 할 수 있으므로 [불변성 정책][15]을 설정하지 마세요.

#### Azure 컨테이너를 Datadog Log Archives에 연결 {#connect-the-azure-container-to-datadog-log-archives}

목적지에서 Archive Search를 활성화하고 Observability Pipelines UI에서 파이프라인을 배포하는 경우 이 섹션을 건너뛰세요.

1. Datadog [Log Forwarding][16]으로 이동합니다.
1. **New archive**를 클릭합니다.
1. 설명이 포함된 아카이브 이름을 입력합니다.
1. 로그 파이프라인을 통과하는 모든 로그를 필터링하여 해당 로그가 이 아카이브로 들어가지 않도록 쿼리를 추가하세요. 예를 들어, 파이프라인을 통과하는 로그에 해당 태그가 추가되지 않았다고 가정하여 쿼리 `observability_pipelines_read_only_archive`를 추가하세요.
1. **Azure Storage**를 선택합니다.
1. 스토리지 계정이 속한 Azure 테넌트 및 클라이언트를 선택합니다.
1. 스토리지 계정의 이름을 입력합니다.
1. 이전에 만든 컨테이너의 이름을 입력합니다.
1. 선택적으로 경로를 입력합니다.
    - **참고**: 이 경로는 정적 문자열이어야 합니다. 다음과 같은 템플릿 구문은 지원하지 않습니다. `{{tag_name}}`. 자세한 내용은 [동적 파티셔닝을 위한 템플릿 구문 사용](#using-template-syntax-for-dynamic-partitioning) 섹션을 참조하세요.
1. 필요시 권한을 설정하고, 태그를 추가하며, 리하이드레이션을 위한 최대 스캔 크기를 정의합니다. 자세한 내용은 [고급 설정][17]을 참조하세요.
1. **Save**를 클릭합니다.

추가 정보는 [Log Archives 설명서][1]를 참조하세요.

## 파이프라인 목적지 설정 {#set-up-the-destination-for-your-pipeline}

<div class="alert alert-danger">시크릿 관리의 경우 Azure 연결 문자열의 식별자만 입력하세요. 실제 값은 입력하지 <b>마세요</b></div>.

[파이프라인을 설정][4]할 때 Datadog Archives - Azure Storage 목적지를 구성하세요. 파이프라인은 [UI][7]에서 설정할 수 있으며, [API][8] 또는 [Terraform][9]을 사용하여 설정할 수 있습니다. The steps in this section are configured in the UI.

pipeline UI에서 Datadog Archives - Azure Storage 목적지를 선택한 후 다음 단계를 따르세요.

1. Azure 연결 문자열의 식별자를 입력하세요. If you leave it blank, the [default](#secret-defaults) is used.
1. 이전에 만든 Azure 컨테이너의 이름을 입력하세요.

{{% observability_pipelines/secrets_env_var_note %}}

### 선택적 설정 {#optional-settings}

#### 모든 키 객체에 적용할 접두사 {#prefix-to-apply-to-all-key-objects}

모든 키 객체에 적용할 접두사를 입력하세요.

- 접두사는 객체를 파티셔닝하는 데 유용합니다. 예를 들어, 접두사를 객체 키로 사용하여 특정 디렉터리 아래에 객체를 저장하세요. 이 용도로 접두사를 사용하는 경우, 디렉터리 경로로 작동하도록 `/`로 끝나야 합니다. 후행 `/`는 자동으로 추가되지 않습니다.
- 로그의 특정 필드를 기반으로 로그를 다른 객체 키로 라우팅하려면 [템플릿 구문][6]을 사용하세요. 자세한 내용은 [동적 파티셔닝을 위한 템플릿 구문 사용](#using-template-syntax-for-dynamic-partitioning) 섹션을 참조하세요.
	- **참고**: Datadog은 접두사를 디렉터리 이름으로 시작하고 선행 슬래시(`/`) 없이 시작할 것을 권장합니다. 예를 들어, `app-logs/` 또는 `service-logs/`입니다.

#### 압축 {#compression}

1. {{< ui >}}Compression - Algorithm{{< /ui >}} 드롭다운 메뉴에서 아카이브된 로그에 대한 압축 알고리즘({{< ui >}}gzip{{< /ui >}} 또는 {{< ui >}}zstd{{< /ui >}})을 선택합니다. 각 gzip 또는 zstd 파일은 하나의 객체로 저장됩니다.
    - **참고**: 압축 알고리즘을 지정하지 않으면 압축 수준 `6`의 gzip이 사용됩니다.
1. {{< ui >}}Compression - Level {{< /ui >}} 필드에 압축 수준을 입력해야 합니다. Datadog은 gzip의 경우 `6`, zstd의 경우 `3`을 권장합니다.

#### 버퍼링 {#buffering}

{{% observability_pipelines/destination_buffer %}}

#### Archive Search {#archive-search}

[Archive Search][18]로 저장된 로그를 검색하려면 {{< ui >}}Enable for Archive Search{{< /ui >}}을 켜고, Datadog이 [컨테이너를 읽는 데][19] 사용할 Azure 클라이언트를 선택하세요. Datadog은 Observability Pipelines UI에서 파이프라인을 배포할 때 Log Archive를 생성합니다.

**참고**: [템플릿 접두사](#using-template-syntax-for-dynamic-partitioning)는 최상위 로그 필드를 사용해야 합니다.

## 동적 파티셔닝을 위한 템플릿 구문 사용 {#using-template-syntax-for-dynamic-partitioning}

Azure Storage 목적지를 설정할 때 {{< ui >}}Prefix{{< /ui >}} 필드에서 [템플릿 구문][6]을 사용할 수 있습니다. 이렇게 하면 로그 속성을 기반으로 로그가 특정 파티션으로 라우팅됩니다. 예를 들어, 로그에 `requests`, `web-store`, `orders-app` 중 하나의 값을 가진 `service` 속성이 있을 수 있습니다. 입력할 값: `{{service}}/`를 {{< ui >}}Prefix{{< /ui >}} 필드에 입력하여 특정 속성 값에 대한 로그를 Log Archive로 라우팅합니다.

{{< img src="observability_pipelines/destinations/azure_storage_prefix_template.png" alt="Prefix 필드가 {{service}}/로 설정된 Azure Storage 목적지" style="width:60%;" >}}

템플릿 접두사에 대한 Archive Search는 미리 보기 상태입니다. 사용하려면 {{< ui >}}Enable for Archive Search{{< /ui >}}을 켜고 UI에서 파이프라인을 배포하세요. [동적 경로로 아카이브 검색][21]을 참조하세요.

## Secret defaults {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "Secrets Management" %}}

- Azure 연결 문자열 식별자:
	- Worker가 Azure Storage 버킷에 액세스할 수 있도록 하는 연결 문자열을 참조합니다.
	- 기본 식별자는 `DESTINATION_DATADOG_ARCHIVES_AZURE_BLOB_CONNECTION_STRING`입니다.

{{% /tab %}}

{{% tab "Environment Variables" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog_archives_azure_storage %}}

{{% /tab %}}
{{< /tabs >}}

## Health metrics {#health-metrics}

모든 목적지에서 내보내는 [구성 요소 메트릭][10] 및 [목적지 버퍼 메트릭][11]에 대해서는 [Pipelines Usage Metrics][12] 설명서를 참조하세요. Datadog Archives - Azure Storage 목적지 메트릭을 필터링하거나 그룹화하려면 태그 `component_type:datadog_archives_azure_blob`를 사용하세요.

## How the destination works {#how-the-destination-works}

### Event batching {#event-batching}

A batch of events is flushed when one of these parameters is met. 자세한 내용은 [목적지 이벤트 일괄 처리][5]를 참조하세요.

| Maximum Events | Maximum Size (MB) | Timeout (seconds)   |
|----------------|-------------------|---------------------|
| 없음           | 100               | 900                 |

[1]: /ko/logs/log_configuration/archives/
[2]: /ko/logs/log_configuration/rehydrating/
[3]: /ko/integrations/azure/#setup
[4]: /ko/observability_pipelines/configuration/set_up_pipelines/
[5]: /ko/observability_pipelines/destinations/#event-batching
[6]: /ko/observability_pipelines/destinations/#template-syntax
[7]: https://app.datadoghq.com/observability-pipelines
[8]: /ko/api/latest/observability-pipelines/
[9]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
[10]: /ko/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[11]: /ko/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#destination-buffer-metrics
[12]: /ko/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[13]: https://learn.microsoft.com/en-us/azure/storage/common/storage-account-create?tabs=azure-portal
[14]: https://portal.azure.com/#browse/Microsoft.Storage%2FStorageAccounts
[15]: https://docs.microsoft.com/en-us/azure/storage/blobs/storage-blob-immutability-policies-manage
[16]: https://app.datadoghq.com/logs/pipelines/log-forwarding
[17]: /ko/logs/log_configuration/archives/?tab=awss3#advanced-settings
[18]: /ko/logs/explorer/archive_search/
[19]: /ko/logs/explorer/archive_search/?tab=azurestorage#cloud-specific-permissions
[21]: /ko/logs/explorer/archive_search/#search-observability-pipelines-archives-with-dynamic-paths