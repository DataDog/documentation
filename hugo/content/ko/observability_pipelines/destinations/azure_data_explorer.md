---
description: Observability Pipelines Worker를 사용하여 Azure Data Explorer로 로그를 전송하는 방법을
  알아보세요.
disable_toc: false
further_reading:
- link: /observability_pipelines/
  tag: 설명서
  text: Observability Pipelines
- link: https://www.datadoghq.com/blog/adx-observability-pipelines/
  tag: 블로그
  text: Datadog Observability Pipelines를 통한 쿼리 준비 로그의 Azure Data Explorer 전송
products:
- icon: logs
  name: Logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Azure Data Explorer 대상
---
{{< product-availability >}}

## 개요 {#overview}

Observability Pipelines의 Azure Data Explorer 대상을 사용하여 [Azure Data Explorer][1](ADX)로 로그를 전송하세요. 이 대상은 스트리밍 또는 대기열 기반 수집을 사용하여 ADX 클러스터로 로그를 전송합니다. 자세한 내용은 [수집 모드](#ingestion-modes) 섹션을 참조하세요.

## 전제 조건 {#prerequisites}

Azure Data Explorer 대상을 구성하기 전에 다음 사항이 필요합니다.

- ADX 클러스터. 자세한 내용은 [클러스터 생성][2]을 참조하세요.
- ADX 데이터베이스와 로그를 전송할 표. 자세한 내용은 [데이터베이스 생성][3] 및 [Azure Data Explorer에서 표 생성][4]을 참조하세요.
- 스트리밍 수집 모드를 사용하는 경우 다음이 필요합니다.
    - 클러스터에서 활성화된 스트리밍 수집. 자세한 내용은 [Azure Data Explorer 클러스터에서 스트리밍 수집 구성][5]을 참조하세요.
    - 대상 표 또는 데이터베이스에서 활성화된 스트리밍 수집 정책. 예를 들어, 다음 명령을 실행하여 표에서 스트리밍 수집을 활성화하세요.
        ```bash
        .alter table ['<TABLE_NAME>'] policy streamingingestion enable
        ```
        See [Streaming ingestion policy][6] for more information.
- (선택 사항) 로그 필드를 표의 열에 매핑하려는 경우 대상 표에 설정할 수집 매핑. 자세한 내용은 [수집 매핑][7]을 참조하세요.
- Worker가 ADX 인증에 사용하는 Azure ID. 이 ID는 Worker가 로그를 전송하는 각 데이터베이스에 대해 [데이터베이스 수집기][8] 역할과 같은 수집 권한을 가지고 있어야 합니다.

## 설정 {#setup}

<div class="alert alert-danger">Azure Data Explorer 수집 엔드포인트에 대한 식별자와, 해당하는 경우 Azure 인증 클라이언트 암호 및 인증서 암호만 입력하세요. 실제 값을 입력하지 <b>마세요</b>.</div>

[파이프라인을 설정][9]할 때 Azure Data Explorer 대상을 구성하세요. 파이프라인은 [UI][10]에서 설정할 수 있으며, [API][11] 또는 [Terraform][12]을 사용하여 설정할 수 있습니다. 이 섹션에서 설명한 단계는 UI에서 구성합니다.

pipeline UI에서 Azure Data Explorer 대상을 선택한 후 다음 단계를 따르세요.

1. **Ingestion Mode** 드롭다운 메뉴에서 다음 중 하나를 선택하세요.
    - **Streaming** (기본값): 수집과 쿼리 사이의 지연 시간이 짧아야 할 때 스트리밍 수집을 사용하세요. 자세한 내용은 [스트리밍 수집](#streaming-ingestion) 섹션을 참조하세요.
    - **Queued**: 각 표로 들어오는 데이터 스트림이 시간당 4 GB를 초과하는 경우 대기열 수집을 사용하세요. 자세한 내용은 [대기열 수집](#queued-ingestion) 섹션을 참조하세요.
1. Azure Data Explorer 수집 엔드포인트에 대한 식별자를 입력하세요. 식별자 필드를 비워 두면 [기본값](#secret-defaults)이 사용됩니다. 식별자가 참조하는 엔드포인트는 선택한 수집 모드에 따라 다릅니다.
    - **Streaming**: Azure 포털에 표시된 클러스터 URI(예: `https://<CLUSTER>.<REGION>.kusto.windows.net`).
    - **Queued**: Azure 포털에 표시된 데이터 수집 URI(예: `https://ingest-<CLUSTER>.<REGION>.kusto.windows.net`).
1. **Database** 필드에 ADX 데이터베이스 이름(예: `logs_db`)을 입력하세요.
1. **Table** 필드에 로그를 보낼 ADX 표 이름(예: `application_logs`)을 입력하세요. 이 필드는 [템플릿 구문][13]을 지원하며, 예를 들어 `{{ adx.table }}`을 사용하면 로그 필드를 기준으로 로그를 다른 표로 라우팅할 수 있습니다.
    - **참고**: 확인된 표가 클러스터에 이미 존재해야 합니다. 표가 존재하지 않거나 템플릿이 빈 값 또는 null 값으로 확인되면 Worker는 해당 로그 배치를 삭제합니다.
1. (선택 사항) **Mapping Reference** 필드에 사용할 수집 매핑 이름(예: `logs_json_mapping`)을 입력하세요. 이 필드는 [템플릿 구문][13]을 지원하며, 예를 들면 `{{ adx.mapping }}`을 사용할 수 있습니다.
    - **참고**:
        - 확인된 매핑이 클러스터에 이미 존재해야 합니다.
        - 필드를 비워 두거나 템플릿이 값으로 확인되지 않으면 Worker는 매핑 참조 없이 로그를 보냅니다. 그러면 ADX는 로그를 있는 그대로 수집합니다.
        - 자세한 내용은 [Mapping with ingestionMappingReference][14]를 참조하세요.
1. **Azure Authentication** 드롭다운 메뉴에서 Worker가 사용할 인증 방법을 선택하세요.
1. 선택한 인증 방법에 대한 자격 증명을 입력하세요. 각 방법에서 요구하는 필드는 [Azure 인증](#azure-authentication) 섹션을 참조하세요.

{{% observability_pipelines/secrets_env_var_note %}}

{{< img src="observability_pipelines/destinations/azure_data_explorer_settings.png" alt="샘플 값이 포함된 Azure Data Explorer 대상과 워크로드 ID 인증 방법입니다." style="width:50%;" >}}

### Azure 인증 {#azure-authentication}

입력하는 자격 증명 필드는 **Azure Authentication** 드롭다운 메뉴에서 선택하는 인증 방법에 따라 다릅니다.

{{< img src="observability_pipelines/destinations/azure_data_explorer_client_secret.png" alt="강조 표시된 Azure 인증 설정이며, Client secret이 선택되어 있습니다." style="width:50%;" >}}

{{% collapse-content title="Azure CLI" level="h4" expanded=false id="azure-cli" %}}

Azure CLI 인증 방법은 Worker가 실행되는 호스트에서 [Azure CLI][17]에 로그인된 계정의 자격 증명을 사용합니다. Azure Data Explorer 대상에 대한 Azure 인증을 구성하는 데 추가 필드는 필요하지 않습니다.

{{% /collapse-content %}}

{{% collapse-content title="클라이언트 인증서" level="h4" expanded=false id="client-certificate" %}}

클라이언트 인증서 인증 방법은 [Microsoft Entra 애플리케이션(서비스 주체)][18] 클라이언트 ID와 인증서를 사용합니다. 다음 필드를 구성합니다.

- **Client ID**: Microsoft Entra 애플리케이션의 클라이언트 ID를 입력합니다.
- **Tenant ID**: Microsoft Entra 테넌트 ID를 입력합니다.
- **Certificate Path**: RSA 개인 키를 포함하는 PKCS12 인증서 파일(`.pfx`)의 경로를 입력합니다(예: `path/to/certificate.pfx`).
- (선택 사항) **Certificate Password**: 인증서가 암호로 보호된 경우 인증서 암호를 참조하는 식별자를 입력합니다. 실제 값은 입력하지 **마세요**. 필드를 비워 두면 [기본값](#secret-defaults)이 사용됩니다.

{{% /collapse-content %}}

{{% collapse-content title="클라이언트 암호" level="h4" expanded=false id="client-secret" %}}

클라이언트 암호 인증 방법은 [Microsoft Entra 애플리케이션(서비스 주체)][18] 클라이언트 ID 및 클라이언트 암호를 사용합니다. 다음 필드를 구성합니다.

- **Client ID**: Microsoft Entra 애플리케이션의 클라이언트 ID를 입력합니다.
- **Tenant ID**: Microsoft Entra 테넌트 ID를 입력합니다.
- **Client Secret**: Microsoft Entra 애플리케이션의 클라이언트 암호를 참조하는 식별자를 입력합니다. 실제 값은 입력하지 **마세요**. 필드를 비워 두면 [기본값](#secret-defaults)이 사용됩니다.

{{% /collapse-content %}}

{{% collapse-content title="관리형 ID" level="h4" expanded=false id="managed-identity" %}}

관리형 ID 인증 방법은 Worker가 실행되는 리소스에 할당된 [Azure 관리형 ID][19]를 사용합니다. 다음 필드를 구성합니다.

- (선택 사항) **User-Assigned Managed Identity ID**: 사용할 사용자 할당 관리형 ID의 ID를 입력합니다. 비워 두면 시스템 할당 관리형 ID가 사용됩니다.
- (선택 사항) **User-Assigned Managed Identity ID Type**: 사용자 할당 관리형 ID에 대해 입력한 ID 유형으로 **Client ID**, **Object ID**, **Resource ID** 중 하나를 선택하세요. 기본값은 **Client ID**입니다.

{{% /collapse-content %}}

{{% collapse-content title="관리형 ID(클라이언트 어설션)" level="h4" expanded=false id="managed-identity-client-assertion" %}}

관리형 ID(클라이언트 어설션) 인증 방법은 관리형 ID를 사용하여 클라이언트 어설션을 가져옵니다. 클라이언트 어설션은 대상 애플리케이션에 대한 액세스 토큰으로 교환됩니다. 다음 필드를 구성합니다.

- **Client Assertion Client ID**: 대상 애플리케이션의 클라이언트 ID를 입력하세요.
- **Client Assertion Tenant ID**: 대상 애플리케이션의 테넌트 ID를 입력합니다.
- (선택 사항) **User-Assigned Managed Identity ID**: 사용할 사용자 할당 관리형 ID의 ID를 입력합니다. 비워 두면 시스템 할당 관리형 ID가 사용됩니다.
- (선택 사항) **User-Assigned Managed Identity ID Type**: 사용자 할당 관리형 ID에 대해 입력한 ID 유형(**Client ID**, **Object ID** 또는 **Resource ID**)을 선택합니다. 기본값은 **Client ID**입니다.

{{% /collapse-content %}}

{{% collapse-content title="워크로드 ID" level="h4" expanded=false id="workload-identity" %}}

워크로드 ID 인증 방법은 Kubernetes 서비스 계정 토큰과 같은 [Microsoft Entra Workload ID][20] 페더레이션 토큰을 사용하여 인증합니다. 다음 필드를 구성합니다.

- (선택 사항) **Client ID**: Microsoft Entra 애플리케이션 또는 관리형 ID의 클라이언트 ID를 입력합니다. 비워 두면 `AZURE_CLIENT_ID` 환경 변수가 사용됩니다.
- (선택 사항) **Tenant ID**: Microsoft Entra 테넌트 ID를 입력합니다. 비워 두면 `AZURE_TENANT_ID` 환경 변수가 사용됩니다.
- (선택 사항) **Token File Path**: `/var/run/secrets/azure/tokens/azure-identity-token`와 같이 Kubernetes 서비스 계정 토큰이 포함된 파일의 경로를 입력합니다. 비워 두면 `AZURE_FEDERATED_TOKEN_FILE` 환경 변수가 사용됩니다.

{{% /collapse-content %}}

### 선택적 설정 {#optional-settings}

#### 토큰 범위 {#token-scope}

**Token Scope** 필드에 ADX용 액세스 토큰을 요청하는 데 사용되는 범위를 입력합니다. 기본값은 `https://kusto.kusto.windows.net/.default`입니다. 클러스터가 Azure Government 또는 Azure China와 같은 소버린 클라우드나 국가별 클라우드에 있는 경우에만 다른 범위를 사용하세요.

#### 압축 {#compression}

**Enable Compression**을 전환하여 gzip으로 요청을 압축합니다. 선택적으로 압축 수준을 선택합니다. 설정하지 않으면 기본값은 3입니다.

#### 일괄 처리 {#batching}

Worker가 로그를 ADX로 보내기 전에 일괄 처리하는 방법을 구성할 수 있습니다. 기본값과 제한은 수집 모드에 따라 다릅니다.

1. **Batch Max Bytes** 필드에 바이트 단위의 최대 일괄 처리 크기를 입력합니다.
    - **스트리밍**:
        - 기본값은 2 MB입니다. 최댓값은 4 MB이며, 이는 ADX 스트리밍 수집 데이터 크기 제한입니다. 자세한 내용은 [성능 및 운영 고려 사항][15]을 참조하세요.
        - **참고**: [업데이트 정책][16]에 의해 생성된 데이터는 수집 데이터 크기 제한에 포함됩니다. Datadog은 이 추가 데이터를 위한 공간을 확보하기 위해 기본 일괄 처리 크기인 2 MB를 유지할 것을 권장합니다.
    - **대기열 방식**: 기본값은 100 MB입니다. 최댓값은 1 GB입니다.
1. **Batch Max Events** 필드에 일괄 처리당 최대 로그 수를 입력합니다. [이벤트 일괄 처리](#event-batching) 섹션에서 기본값을 참조하십시오.
1. **Batch Timeout** 필드에 일괄 처리된 로그가 플러시되기 전까지의 최대 시간(초)을 입력합니다. [이벤트 일괄 처리](#event-batching) 섹션에서 기본값을 참조하십시오.

#### 버퍼링 {#buffering}

{{% observability_pipelines/destination_buffer %}}

## 시크릿 기본값 {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "시크릿 관리" %}}

- Azure Data Explorer 수집 엔드포인트 식별자:
    - 선택한 수집 모드에 대한 ADX 엔드포인트를 참조합니다.
        - 스트리밍: `https://<CLUSTER>.<REGION>.kusto.windows.net`와 같은 클러스터 URI입니다.
        - 대기열 방식: `https://ingest-<CLUSTER>.<REGION>.kusto.windows.net`과 같은 데이터 수집 URI입니다.
    - 기본 식별자는 `DESTINATION_AZURE_DATA_EXPLORER_INGESTION_ENDPOINT`입니다.
- [클라이언트 인증서](#client-certificate) 인증 방법을 위한 Azure 클라이언트 인증서 암호 식별자:
    - 인증서가 암호로 보호된 경우 PKCS12 인증서 파일의 암호를 참조합니다.
    - 기본 식별자는 `DESTINATION_AZURE_DATA_EXPLORER_CERTIFICATE_PASSWORD`입니다.
- [클라이언트 암호](#client-secret) 인증 방법을 위한 Azure 클라이언트 암호 식별자:
    - Microsoft Entra 애플리케이션의 클라이언트 암호를 참조합니다.
    - 기본 식별자는 `DESTINATION_AZURE_DATA_EXPLORER_CLIENT_SECRET`입니다.

{{% /tab %}}

{{% tab "환경 변수" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/azure_data_explorer %}}

{{% /tab %}}
{{< /tabs >}}

## 문제 해결 {#troubleshooting}

### 잘못된 요청 오류로 인해 폐기된 요청 {#requests-dropped-with-a-bad-request-error}

Worker가 다음과 유사한 오류를 기록하는 경우, ADX가 `400 Bad Request` 응답으로 요청을 거부한 것입니다.

```
Not retriable; dropping the request. reason="Default retry strategy: Bad Request"
```

```
Internal log [Service call failed. No retries or retries exhausted.] has been suppressed 63 times.
```

Worker는 `400` 응답을 재시도하지 않으므로 배치가 삭제됩니다. 이 오류는 일반적으로 **Table** 필드의 표가 ADX 데이터베이스에 존재하지 않을 때 발생합니다. 템플릿 구문을 사용하는 경우, 템플릿이 가리키는 표가 존재하지 않으면 이 오류가 발생합니다. 이 문제의 해결 방법:

- 표 이름의 철자가 올바른지, 그리고 **Database** 필드에 지정된 데이터베이스에 해당 표가 존재하는지 확인합니다.
- 템플릿 구문을 사용하는 경우, 로그의 값이 데이터베이스에 존재하는 표의 이름으로 해석되는지 확인합니다.

### 템플릿  렌더링 실패{#failed-to-render-template}

Worker가 다음과 유사한 오류를 기록하는 경우, Worker가 **Table** 필드의 템플릿 구문을 해석할 수 없는 것입니다.

```
Failed to render template for "table". error=Missing fields on event: ["adx.table"] error_type="template_failed" stage="processing"
```

이 오류는 로그에 템플릿에서 참조하는 필드가 없을 때 발생합니다. Worker는 표 템플릿 구문을 확인할 수 없는 로그를 삭제합니다. 이 문제를 해결하려면 대상으로 전송되는 모든 로그에 템플릿에서 참조하는 필드가 포함되어 있는지 확인하세요. 자세한 내용은 [템플릿 구문][13]을 참조하세요.

### 많은 표로 로그를 전송할 때 발생하는 스로틀링 {#throttling-when-sending-logs-to-many-tables}

Worker가 다음과 유사한 경고를 다수 기록하는 경우, ADX가 `429` 응답으로 Worker의 요청을 스로틀링하고 있는 것입니다.

```
Retrying after response.
```

```
Internal log [Retrying after response.] has been suppressed 132 times.
```

Worker는 템플릿을 해석해 얻은 표와 매핑 참조의 각 조합에 대해 별도의 배치를 생성합니다. 로그가 여러 개의 서로 다른 표와 매핑 참조로 해석되는 경우, Worker는 ADX에 작은 요청을 여러 개 동시에 보냅니다. 클러스터 크기에 따라 ADX가 이러한 요청을 제한할 수 있습니다.

ADX 클러스터를 사용할 수 있는 한, 제한된 요청은 재시도되므로 데이터 손실 가능성은 낮습니다. 그러나 요청 제한이 빈번하게 발생하면 다음과 같은 문제가 생길 수 있습니다.

- 파이프라인 처리량의 큰 감소(초당 파이프라인을 통과하는 로그 수).
- 높은 버퍼 사용률. 전송 대기 중인 로그가 대상 버퍼를 채우고, 배압이 소스로 전파됩니다. 소스 버퍼가 가득 차면 HTTP Server 및 Datadog Agent 소스와 같은 푸시 기반 소스는 새 로그를 거부합니다. 풀 기반 소스는 새 로그 가져오기를 중단합니다.

파이프라인이 많은 수의 표로 로그를 보낼 것으로 예상되면 다음을 수행하세요.

- [ADX 클러스터를 확장][21]하여 요청 볼륨을 처리하세요.
- 버퍼가 가득 차 소스에서 로그가 거부되지 않도록 소스 및 [대상 버퍼 메트릭][22]을 모니터링하세요.

## 상태 메트릭 {#health-metrics}

모든 대상에서 내보내는 메트릭에 대한 자세한 내용은 [대상 버퍼 메트릭][22]을 참조하세요. Azure Data Explorer 대상 메트릭을 필터링하거나 그룹화하려면 태그 `component_type:azure_data_explorer`를 사용하세요.

## 목적지의 작동 방식 {#how-the-destination-works}

### 수집 모드 {#ingestion-modes}

Azure Data Explorer 대상은 [스트리밍](#streaming-ingestion) 및 [대기열 방식](#queued-ingestion)이라는 두 가지 수집 모드를 지원합니다. 두 모드 모두에서 Worker는 로그가 수집될 때가 아니라 ADX가 요청을 수락할 때 배치가 전달된 것으로 간주합니다. 배치가 전달되었다고 해서 로그가 성공적으로 수집되었거나 쿼리할 수 있다는 의미는 아닙니다. ADX 메트릭을 사용하여 수집 상태를 모니터링하세요. 자세한 내용은 [Kusto.Ingest 수집 상태 보고][23]를 참조하세요.

#### 스트리밍 수집 {#streaming-ingestion}

스트리밍 수집이 기본 모드입니다. 수집과 쿼리 사이의 지연 시간이 짧아야 할 때 사용하세요. Worker는 각 로그 배치를 ADX 클러스터 엔드포인트로 직접 보냅니다. 스트리밍 수집은 클러스터와 대상 표 또는 데이터베이스에서 활성화되어야 합니다. 자세한 내용은 [Azure Data Explorer 클러스터에서 스트리밍 수집 구성][5]을 참조하세요.

#### 대기열 수집 {#queued-ingestion}

각 표로 들어오는 데이터 스트림이 시간당 4GB를 초과하는 경우 대기열 수집을 사용하세요. 각 로그 배치에 대해 Worker는 배치를 압축하여 Azure Blob Storage에 업로드합니다. 그런 다음 Worker는 ADX 데이터 수집 엔드포인트에 수집 요청을 제출합니다. 자세한 내용은 [Azure Data Explorer 데이터 수집 개요][24]를 참조하세요.

Worker는 배치가 Azure Blob Storage에 업로드되고 수집 요청이 제출된 후 배치가 전달된 것으로 간주합니다. 대기열 수집으로 전송된 로그는 쿼리 가능해지기까지 약 5분이 소요될 수 있습니다.

### 이벤트 배치 처리 {#event-batching}

로그 배치는 다음 중 하나의 파라미터를 충족하면 플러시됩니다. 이 목적지에 대해서도 배치 처리를 구성할 수 있습니다. 자세한 내용은 [목적지 이벤트 배치 처리][25]를 참조하세요.

| 수집 모드 | 최대 이벤트 수 | 최대 크기 (MB) | 시간 초과 (초) |
|----------------|----------------|-------------------|-------------------|
| 스트리밍      | 1,000          | 2                 | 1                 |
| 대기열         | 없음           | 100               | 10                |

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://learn.microsoft.com/en-us/azure/data-explorer/data-explorer-overview
[2]: https://learn.microsoft.com/en-us/azure/data-explorer/create-cluster-and-database#create-a-cluster
[3]: https://learn.microsoft.com/en-us/azure/data-explorer/create-cluster-and-database#create-a-database
[4]: https://learn.microsoft.com/en-us/azure/data-explorer/create-table-wizard
[5]: https://learn.microsoft.com/en-us/azure/data-explorer/ingest-data-streaming
[6]: https://learn.microsoft.com/en-us/kusto/management/streaming-ingestion-policy?view=azure-data-explorer
[7]: https://learn.microsoft.com/en-us/kusto/management/mappings?view=azure-data-explorer
[8]: https://learn.microsoft.com/en-us/kusto/access-control/role-based-access-control?view=azure-data-explorer
[9]: /ko/observability_pipelines/configuration/set_up_pipelines/
[10]: https://app.datadoghq.com/observability-pipelines
[11]: /ko/api/latest/observability-pipelines/
[12]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
[13]: /ko/observability_pipelines/destinations/#template-syntax
[14]: https://learn.microsoft.com/en-us/kusto/management/mappings?view=azure-data-explorer#mapping-with-ingestionmappingreference
[15]: https://learn.microsoft.com/en-us/azure/data-explorer/ingest-data-streaming?tabs=azure-portal%2Ccsharp#performance-and-operational-considerations
[16]: https://learn.microsoft.com/en-us/kusto/management/update-policy?view=azure-data-explorer
[17]: https://learn.microsoft.com/en-us/cli/azure/authenticate-azure-cli
[18]: https://learn.microsoft.com/en-us/entra/identity-platform/app-objects-and-service-principals
[19]: https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/overview
[20]: https://learn.microsoft.com/en-us/entra/workload-id/workload-identities-overview
[21]: https://learn.microsoft.com/en-us/azure/data-explorer/manage-cluster-horizontal-scaling
[22]: /ko/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/?tab=destinations#component-metrics
[23]: https://learn.microsoft.com/en-us/kusto/api/netfx/kusto-ingest-client-status?view=azure-data-explorer
[24]: https://learn.microsoft.com/en-us/azure/data-explorer/ingest-data-overview
[25]: /ko/observability_pipelines/destinations/#event-batching