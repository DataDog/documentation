---
description: Observability Pipelines Worker를 사용하여 CrowdStrike Falcon Data Replicator
  로그를 수집하는 방법을 알아보세요.
disable_toc: false
further_reading:
- link: /observability_pipelines/packs/crowdstrike/
  tag: 설명서
  text: CrowdStrike FDR 팩
- link: /observability_pipelines/sources/amazon_s3/
  tag: 설명서
  text: Amazon S3 소스
products:
- icon: logs
  name: Logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: CrowdStrike Falcon Data Replicator (FDR) 소스
---
{{< product-availability >}}

## 개요 {#overview}

CrowdStrike Falcon Data Replicator (FDR)는 FDR 피드를 통해 CrowdStrike Falcon 플랫폼에서 원시 이벤트 데이터를 스트리밍합니다. 피드는 데이터를 CrowdStrike 호스팅 스토리지 버킷 또는 사용자가 소유한 S3 버킷에 저장합니다. 피드의 저장 위치에 따라 사용할 Observability Pipelines 소스가 결정됩니다.

| FDR 데이터 저장 위치               | 사용할 Observability Pipelines 소스 | 소스 인증 방식           |
|-------------------------------------|-----------------------------------------|-------------------------------------|
| CrowdStrike 호스팅 스토리지 버킷 | CrowdStrike FDR 소스                  | FDR 피드의 클라이언트 ID 및 시크릿 |
| 사용자가 소유한 S3 버킷           | [Amazon S3 소스][1]                   | AWS 자격 증명 또는 IAM 역할 |

이 페이지에서는 CrowdStrike 호스팅 스토리지 버킷을 사용하는 피드에 대해 CrowdStrike FDR 소스를 설정하는 방법을 설명합니다. 사용자 소유의 S3 버킷을 사용하는 FDR 피드의 경우, 버킷의 이벤트 알림을 수신하는 SQS 대기열과 함께 [Amazon S3 소스][1]를 설정하세요.

FDR 피드가 CrowdStrike 호스팅 스토리지 버킷을 사용하는 경우, CrowdStrike는 버킷의 새로운 파일 배치마다 CrowdStrike 관리형 Amazon SQS 대기열로 알림을 트리거합니다. Worker는 대기열에서 새 메시지를 폴링합니다. 새 메시지가 있을 때마다 Worker는 스토리지 버킷에서 관련 파일을 읽고 처리합니다. 파일을 성공적으로 처리한 후, Worker는 대기열에서 해당 메시지를 삭제합니다.

{{< img src="observability_pipelines/sources/crowdstrike_fdr_flow.png" alt="Worker는 CrowdStrike SQS 대기열을 폴링하고 S3 파일을 읽고 처리한 다음, 처리된 메시지를 삭제합니다." style="width:80%;" >}}

<div class="alert alert-warning">각 FDR 메시지는 단 하나의 소비자에게만 전달되며, 메시지를 다시 처리할 수 없습니다. 여러 소비자가 동일한 대기열에서 읽는 경우, 각 소비자는 데이터의 일부만 수신합니다. 다른 도구가 이미 FDR 피드에서 데이터를 읽고 있는 경우, 파이프라인이 모든 데이터를 수신하도록 하려면 이 소스를 설정하기 전에 해당 도구를 중지하세요.</div>

CrowdStrike FDR 소스 사용:

1. [CrowdStrike FDR 피드를 만듭니다](#create-a-crowdstrike-fdr-feed).
1. [Observability Pipelines에서 CrowdStrike FDR 소스를 설정합니다](#set-up-the-crowdstrike-fdr-source-in-observability-pipelines).

**참고**: CrowdStrike FDR 소스에는 Worker 버전 2.26.0 이상이 필요합니다.

## CrowdStrike FDR 피드 만들기 {#create-a-crowdstrike-fdr-feed}

Observability Pipelines의 CrowdStrike FDR 소스를 사용하려면 CrowdStrike 호스팅 스토리지 버킷을 사용하는 FDR 피드가 필요합니다. CrowdStrike가 버킷과 대기열을 관리하므로 소스는 피드의 클라이언트 ID와 시크릿을 사용하여 인증합니다.

피드 생성:

1. CrowdStrike Falcon 콘솔에서 {{< ui >}}Support and resources{{< /ui >}} > {{< ui >}}Resources and tools{{< /ui >}} > {{< ui >}}Falcon data replicator{{< /ui >}} 경로로 이동합니다.
1. {{< ui >}}Create feed{{< /ui >}}를 클릭합니다.
1. 피드 이름을 입력하고 피드 상태를 선택합니다. 나중에 FDR 피드 페이지에서 피드를 켤 수 있습니다.
1. {{< ui >}}Storage{{< /ui >}}에 대해 {{< ui >}}CrowdStrike-hosted storage bucket{{< /ui >}}를 선택합니다.
1. 이벤트의 경우 피드에 포함할 이벤트를 선택합니다.
1. {{< ui >}}Review{{< /ui >}} 페이지에서 {{< ui >}}Create feed{{< /ui >}}를 클릭합니다.
1. {{< ui >}}Copy feed credentials{{< /ui >}} 페이지에서 다음 표의 값을 복사합니다. Observability Pipelines에서 [CrowdStrike FDR 소스를 설정할](#set-up-the-crowdstrike-fdr-source-in-observability-pipelines) 때 이 값이 필요합니다.
    <div class="alert alert-warning">CrowdStrike는 피드 시크릿을 한 번만 표시합니다. 페이지를 닫기 전에 복사합니다. 새 시크릿을 얻으려면 피드 자격 증명을 재설정해야 합니다.</div>

    | CrowdStrike value | Observability Pipelines setting                | Default secret identifier                      |
    |-------------------|------------------------------------------------|------------------------------------------------|
    | Notifications URL | {{< ui >}}SQS Queue URL Key{{< /ui >}}         | `SOURCE_CROWDSTRIKE_FDR_SQS_URL`               |
    | Client ID         | {{< ui >}}AWS Access Key ID Key{{< /ui >}}     | `SOURCE_CROWDSTRIKE_FDR_AWS_ACCESS_KEY_ID`     |
    | Secret            | {{< ui >}}AWS Secret Access Key Key{{< /ui >}} | `SOURCE_CROWDSTRIKE_FDR_AWS_SECRET_ACCESS_KEY` |
    | Storage region    | {{< ui >}}AWS Region{{< /ui >}}                | 해당 없음. UI에서 리전을 선택합니다.   |

자세한 내용은 CrowdStrike 설명서의 [Create an FDR feed][2]를 참조하세요.

## Observability Pipelines에서 CrowdStrike FDR 소스 설정 {#set-up-the-crowdstrike-fdr-source-in-observability-pipelines}

<div class="alert alert-danger">비밀 관리의 경우: SQS URL, AWS 액세스 키 ID, AWS 비밀 액세스 키 및 해당하는 경우 TLS 키 암호의 식별자만 입력합니다. 실제 값을 입력하지 <b>마세요</b>.</div>

[파이프라인을 설정할][3] 때 이 소스를 설정하세요. 파이프라인은 [UI][4]에서 설정할 수 있으며, [API][5] 또는 [Terraform][6]을 사용하여 설정할 수 있습니다. 이 섹션의 지침은 UI에서 소스를 설정하기 위한 것입니다.

pipeline UI에서 CrowdStrike FDR 소스를 선택한 후:

1. SQS 큐 URL에 대한 식별자를 {{< ui >}}SQS Queue URL Key{{< /ui >}}에 입력합니다. 식별자는 `https://sqs.us-west-2.amazonaws.com/123456789012/cs-example-queue`과 같은 피드의 알림 URL을 참조합니다. 비워두면 [기본값][7]이 사용됩니다.
1. AWS 액세스 키 ID에 대한 식별자를 {{< ui >}}AWS Access Key ID Key{{< /ui >}}에 입력합니다. 비워두면 [기본값][7]이 사용됩니다.
1. AWS 비밀 액세스 키에 대한 식별자를 {{< ui >}}AWS Secret Access Key Key{{< /ui >}}에 입력합니다. 비워두면 [기본값][7]이 사용됩니다.
1. FDR 피드의 {{< ui >}}AWS Region{{< /ui >}}(예: `us-west-2`)를 선택합니다. {{< ui >}}Copy feed credentials{{< /ui >}} 페이지의 스토리지 리전을 사용합니다.

{{< img src="observability_pipelines/sources/crowdstrike_fdr_settings.png" alt="SQS 큐 URL, AWS 자격 증명 및 리전 필드와 선택적 SQS 및 TLS 설정이 포함된 CrowdStrike FDR 소스 설정입니다." style="width:45%;" >}}

{{% observability_pipelines/secrets_env_var_note %}}

### 선택적 설정 {#optional-settings}

#### SQS 설정 {#sqs-settings}

- {{< ui >}}Visibility timeout{{< /ui >}}: Worker가 메시지에 나열된 파일을 처리하는 동안 SQS 메시지가 다른 수신자에게 숨겨지는 시간(초)을 입력합니다.
    - 최솟값은 `0`입니다. 최댓값은 `43200` (12시간)입니다. 기본값은 Worker 버전 2.27.0 이상에서는 `600` (10분)이며, 이전 지원 버전에서는 `300` (5분)입니다.
    - Worker가 메시지의 파일을 처리하는 데 제한 시간보다 오래 걸리면 메시지가 다시 전달되어 로그가 중복될 수 있습니다. 피드에 큰 파일이 포함되어 있으면 가시성 제한 시간 값을 늘리세요.
    - 이 값을 `0` 값으로 설정하면 메시지가 다른 수신자에게 즉시 표시되어 로그가 중복될 수 있습니다.
- {{< ui >}}Number of receivers{{< /ui >}}: SQS 큐를 폴링하는 동시 작업 수를 입력합니다.
    - 최솟값은 `1`입니다. 기본값은 Worker 스레드 수입니다.
- {{< ui >}}Messages per poll{{< /ui >}}: 폴링당 Worker가 수신할 수 있는 최대 SQS 메시지 수를 입력합니다.
    - 최솟값은 `1`입니다. 최댓값은 `10`입니다. 기본값은 `1`입니다.

#### Configure TLS {#configure-tls}

{{% observability_pipelines/tls_settings %}}

## 시크릿 기본값 {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "시크릿 관리" %}}

- CrowdStrike FDR SQS URL 식별자:
	- FDR 알림을 수신하는 CrowdStrike 관리 SQS 대기열의 URL을 참조합니다(예: `https://sqs.us-west-2.amazonaws.com/123456789012/cs-example-queue`).
	- 기본 식별자는 `SOURCE_CROWDSTRIKE_FDR_SQS_URL`입니다.
- CrowdStrike FDR AWS 액세스 키 ID 식별자:
	- FDR 피드에 대한 AWS 액세스 키 ID를 참조합니다.
	- 기본 식별자는 `SOURCE_CROWDSTRIKE_FDR_AWS_ACCESS_KEY_ID`입니다.
- CrowdStrike FDR AWS 비밀 액세스 키 식별자:
	- FDR 피드에 대한 AWS 비밀 액세스 키를 참조합니다.
	- 기본 식별자는 `SOURCE_CROWDSTRIKE_FDR_AWS_SECRET_ACCESS_KEY`입니다.
- CrowdStrike FDR TLS 암호 식별자(TLS가 활성화된 경우):
	- 기본 식별자는 `SOURCE_CROWDSTRIKE_FDR_KEY_PASS`입니다.

{{% /tab %}}

{{% tab "환경 변수" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/crowdstrike_fdr %}}

{{% /tab %}}
{{< /tabs >}}

## CrowdStrike FDR 팩으로 FDR 로그 처리 {#process-fdr-logs-with-the-crowdstrike-fdr-pack}

소스를 추가한 후 [CrowdStrike FDR 팩][8]을 추가하여 FDR 이벤트를 구문 분석하고, 발생량은 많지만 유의미한 정보가 적은 이벤트를 삭제하며, 메트릭을 생성하세요.

## 상태 메트릭 {#health-metrics}

모든 소스에서 내보내는 [구성 요소 메트릭][9] 및 [소스 버퍼 메트릭][10]은 [Pipelines Usage Metrics][11] 설명서를 참조하세요. CrowdStrike FDR 소스 메트릭별로 필터링하거나 그룹화하려면 `component_type:crowdstrike_fdr` 태그를 사용하세요.

### CrowdStrike FDR 메트릭 {#crowdstrike-fdr-metrics}

- `component_id` 태그를 사용하여 개별 구성 요소별로 필터링하거나 그룹화하세요.
- `component_type` 태그를 사용하여 소스 유형별로 필터링하거나 그룹화하세요.

`pipelines.sqs_message_received_messages_total`
: **설명**: 수신된 SQS 메시지 수입니다.
: **메트릭 유형**: 카운트

`pipelines.sqs_message_processing_succeeded_total`
: **설명**: 성공적으로 처리된 SQS 메시지 수입니다.
: **메트릭 유형**: 카운트

`pipelines.sqs_message_delete_succeeded_total`
: **설명**: 성공적으로 삭제된 SQS 메시지 수입니다.
: **메트릭 유형**: 개수

`pipelines.s3_object_processing_succeeded_duration_seconds`
: **설명**: S3 객체를 성공적으로 처리하는 데 걸린 시간(초)입니다.
: **메트릭 유형**: 분포

`pipelines.s3_object_processing_failed_duration_seconds`
: **설명**: 실패한 S3 객체를 처리하는 데 소요된 시간(초)입니다.
: **메트릭 유형**: 분포

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/observability_pipelines/sources/amazon_s3/
[2]: https://docs.crowdstrike.com/access?ft:originId=l74bb59e
[3]: /ko/observability_pipelines/configuration/set_up_pipelines/
[4]: https://app.datadoghq.com/observability-pipelines
[5]: /ko/api/latest/observability-pipelines/
[6]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
[7]: #secret-defaults
[8]: /ko/observability_pipelines/packs/crowdstrike/
[9]: /ko/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[10]: /ko/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#source-buffer-metrics
[11]: /ko/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/