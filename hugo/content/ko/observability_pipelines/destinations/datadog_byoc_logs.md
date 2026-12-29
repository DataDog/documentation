---
aliases:
- /ko/observability_pipelines/destinations/cloudprem/
description: Observability Pipelines Worker를 사용하여 Datadog BYOC(Bring Your Own Cloud)
  for Logs로 로그를 전송하는 방법을 알아보세요.
disable_toc: false
products:
- icon: logs
  name: Logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Datadog BYOC for Logs 목적지
---
{{< product-availability >}}

## Overview {#overview}

Observability Pipelines의 BYOC(Bring Your Own Cloud) for Logs 목적지를 사용하여 Datadog BYOC for Logs로 로그를 전송하세요.


## Prerequisites {#prerequisites}

로그를 수신하려면 실행 중인 BYOC for Logs 클러스터가 필요합니다. Operator 배포의 경우, 파이프라인과 해당 목적지를 먼저 생성한 다음 파이프라인 ID를 사용하여 클러스터와 관리형 Worker를 배포합니다. 별도로 관리되는 Worker의 경우, Worker를 설치하기 전에 클러스터를 배포하고 해당 수집 엔드포인트를 확보합니다. [BYOC for Logs 설치 가이드][3]를 참조하세요.

## Setup {#setup}

[파이프라인을 설정][4]할 때 BYOC for Logs 목적지를 구성합니다. 파이프라인은 [UI][1]에서 설정할 수 있으며, [API][5] 또는 [Terraform][6]을 사용하여 설정할 수 있습니다. 이 섹션에서 설명한 단계는 UI에서 구성합니다.

### 선택적 설정 {#optional-settings}

#### TLS 활성화 {#enable-tls}

<div class="alert alert-danger">시크릿 관리의 경우 TLS 키 암호의 식별자만 입력하세요. Do <b>not</b> enter the actual values.</div>

{{% observability_pipelines/tls_settings %}}
- (선택 사항) TLS 인증서 검증을 위한 서버 이름을 입력하세요.

{{% observability_pipelines/secrets_env_var_note %}}

#### 버퍼링 {#buffering}

pipeline UI에서 BYOC for Logs 목적지를 선택한 후 버퍼링을 구성할 수 있습니다.

{{% observability_pipelines/destination_buffer %}}

{{< img src="observability_pipelines/destinations/cloudprem_settings.png" alt="BYOC for Logs 목적지 설정" style="width:35%;" >}}

## 시크릿 기본값 {#secret-defaults}

`DatadogBYOCCluster`에서 관리하는 Worker의 경우, Operator가 BYOC for Logs 인덱서 엔드포인트, Datadog 사이트 및 공유 API 키를 제공합니다. 배포 전에 파이프라인 목적지를 구성한 다음 `spec.components.pipelines[].pipelineID`에 파이프라인 ID를 제공합니다. 다음 수동 엔드포인트 설정은 독립형 Worker에 적용됩니다. [Datadog Operator로 BYOC for Logs 설치][10]를 참조하세요.

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "시크릿 관리" %}}

- BYOC for Logs 엔드포인트 URL 식별자:
	- Observability Pipelines가 로그를 전송하는 수집 엔드포인트를 참조합니다.
	- 시크릿 관리자에서:
		- 클러스터 URL을 정의합니다(예: `http://byoc-logs.acme.internal:7280`). **참고**: URL에는 포트가 포함되어야 합니다.
		- Worker가 엔드포인트 URL에 `/api/v2/logs` 및 `/api/v1/validate`를 추가하므로 전달 또는 방화벽 규칙을 사용하는 경우 이러한 엔드포인트가 허용되어야 합니다.
	- 기본 식별자는 `DESTINATION_CLOUDPREM_ENDPOINT_URL`입니다.
- BYOC for Logs TLS 암호 문구 식별자(TLS가 활성화된 경우):
	- 기본 식별자는 `DESTINATION_CLOUDPREM_KEY_PASS`입니다.

{{% /tab %}}

{{% tab "환경 변수" %}}

{{< img src="observability_pipelines/destinations/cloudprem_env_vars.png" alt="BYOC for Logs 환경 변수 필드가 표시된 설치 페이지" style="width:75%;" >}}

- BYOC for Logs 엔드포인트 URL
	- Observability Pipelines는 BYOC for Logs 수집 엔드포인트로 로그를 전송합니다. 클러스터 URL을 정의합니다(예: `http://byoc-logs.acme.internal:7280`). **참고**: URL에는 포트가 포함되어야 합니다.
	- Worker가 엔드포인트 URL에 `/api/v2/logs` 및 `/api/v1/validate`를 추가하므로 전달 또는 방화벽 규칙을 사용하는 경우 이러한 엔드포인트가 허용되어야 합니다.
  - 환경 변수 `DD_OP_DESTINATION_CLOUDPREM_ENDPOINT_URL`로 저장됩니다.
- BYOC for Logs TLS 암호 문구(TLS가 활성화된 경우)
  - 환경 변수 `DD_OP_DESTINATION_CLOUDPREM_KEY_PASS`에 저장됩니다.

{{% /tab %}}
{{< /tabs >}}

## Health metrics {#health-metrics}

모든 목적지에서 내보내는 [구성 요소 메트릭][7] 및 [목적지 버퍼 메트릭][8]은 [Pipelines Usage Metrics][9] 문서를 참조하세요. Datadog Logs 목적지 메트릭을 필터링하거나 그룹화하려면 태그 `component_type:datadog_logs`를 사용하세요.

## 목적지의 작동 방식 {#how-the-destination-works}

### 이벤트 배치 처리 {#event-batching}

이벤트 배치는 다음 중 하나의 파라미터를 충족하면 플러시됩니다. 자세한 내용은 [목적지 이벤트 배치 처리][2]를 참조하세요.

| 최대 이벤트 | 최대 크기(MB) | 시간 초과(초)   |
|----------------|-------------------|---------------------|
| 1,000          | 4.25              | 5                   |

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /ko/observability_pipelines/destinations/#event-batching
[3]: /ko/byoc-logs/install/
[4]: /ko/observability_pipelines/configuration/set_up_pipelines/
[5]: /ko/api/latest/observability-pipelines/
[6]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
[7]: /ko/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[8]: /ko/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#destination-buffer-metrics
[9]: /ko/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[10]: /ko/byoc-logs/install/datadog_operator/