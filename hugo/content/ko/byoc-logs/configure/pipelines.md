---
aliases:
- /ko/cloudprem/configure/processing/
- /ko/cloudprem/configure/pipelines/
description: BYOC for Logs에서 처리 파이프라인을 구성하는 방법을 알아보세요.
further_reading:
- link: /byoc-logs/architecture/
  tag: 설명서
  text: BYOC for Logs 아키텍처 상세 정보
- link: /byoc-logs/troubleshooting/
  tag: 설명서
  text: 문제 해결
title: 처리 구성
---
## 개요 {#overview}

Bring Your Own Cloud(BYOC) for Logs에는 로그를 구문 분석하고 보강할 수 있는 처리 기능이 포함되어 있습니다. JSON 형식의 로그를 자동으로 구문 분석합니다. 파이프라인과 프로세서를 정의하여 반정형 텍스트에서 의미 있는 정보나 속성을 추출할 수 있으며, 이는 집계에 사용할 수 있습니다.

<div class="alert alert-info">BYOC 파이프라인 및 프로세서는 Datadog의 <a href="/logs/log_configuration/pipelines/?tab=source">클라우드 기반 로그 파이프라인 및 프로세서</a>의 기능에 맞춰 설계되었습니다. </div>

지원되는 프로세서 및 지원되지 않는 프로세서 목록은 [클라우드 기반 파이프라인과의 호환성](#compatibility-with-cloud-based-pipelines)을 참조하세요.

Datadog 파이프라인 구성과 동일한 형식을 따르는 JSON 파일을 사용하여 로그 처리 파이프라인을 구성할 수 있습니다.

## 처리 설정 {#setting-up-processing}

1. (선택 사항) Datadog에 기존 클라우드 기반 파이프라인이 있는 경우 [Logs Pipelines API][2]를 사용하여 구성을 가져올 수 있습니다.

   ```bash
   curl -X GET "https://api.datadoghq.com/api/v1/logs/config/pipelines" \
    -H "Accept: application/json" \
    -H "DD-API-KEY: ${DD_API_KEY}" \
    -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" > pipelines-config.json
   ```

이 JSON 파일은 BYOC에서 직접 사용할 수 있습니다.

2. Helm 차트에서 구성을 설정하려면 BYOC Helm 차트의 `pipelinesConfig` 매개변수를 사용하여 JSON 구성 파일의 경로를 제공합니다.

   ```bash
   helm repo update
   helm upgrade <RELEASE_NAME> -n <NAMESPACE_NAME> --set-file pipelinesConfig=./pipelines-config.json -f datadog-values.yaml
   ```

   BYOC는 구성 파일을 성공적으로 읽으면 정보 메시지(`Successfully read pipeline config file`)를 기록합니다. 파일에 정의된 프로세서 중 BYOC에서 지원하지 않는 프로세서는 시작 중에 무시됩니다.
   **참고**: Helm은 기본 etcd 스토리지로 인해 구성 파일에 1 MB 크기 제한을 둡니다.

## 구성 파일 형식 {#configuration-file-format}

구성은 JSON 배열이며, 각 요소는 프로세서 또는 중첩된 파이프라인을 나타냅니다.

배열 내 요소의 순서는 프로세서의 순차적 실행 순서를 정의합니다.  구조는 Datadog API 엔드포인트 `api/v1/logs/config/pipelines`의 출력 구조를 따릅니다.


```json
[
  {
    // processor1 details
  },
  {
    // processor2 details
  }
]
```

```json
[
  {
    "type": "pipeline",
    "id": "U73LOMZ9QG2iM-04OcXypA",
    "name": "cluster agent logs parsing",
    "enabled": true,
    "filter": {
      "query": "service:cluster-agent"
    },
    "processors": [
      {
        "type": "grok-parser",
        "id": "xn2WAzysQ1asaasdfakjf",
        "enabled": true,
        "grok": {
          "supportRules": "",
          "matchRules": "agent_rule %{date(\"yyyy-MM-dd HH:mm:ss z\"):timestamp} \\| %{notSpace:agent} \\| %{word:level} \\| \\(%{notSpace:filename}:%{number:lineno} in %{word:process}\\) \\|( %{data::keyvalue(\":\")} \\|)?( - \\|)?( \\(%{notSpace:pyFilename}:%{number:pyLineno}\\) \\|)?%{data}\nagent_rule_pre_611 %{date(\"yyyy-MM-dd HH:mm:ss z\"):timestamp} \\| %{word:level} \\| \\(%{notSpace:filename}:%{number:lineno} in %{word:process}\\)%{data}\njmxfetch_rule     %{date(\"yyyy-MM-dd HH:mm:ss z\"):timestamp} \\| %{notSpace:agent} \\| %{word:level}\\s+\\| %{word:class} \\| %{data}"
        }
      },
      {
        "id": "xnsd5oanXq2893utcsQ",
        "type": "status-remapper",
        "enabled": true,
        "sources": ["level"]
      },
      {
        "type": "date-remapper",
        "id": "xn2WAzysQ1asdjJsb9dfb",
        "enabled": true,
        "sources": ["timestamp"]
      }
    ]
  }
]
```

## 클라우드 기반 파이프라인과의 호환성 {#compatibility-with-cloud-based-pipelines}

BYOC 처리는 클라우드 기반 [Datadog Log Management][3]와 긴밀하게 호환되도록 설계되어 기존 로그 파이프라인 구성을 직접 사용할 수 있습니다. 알 수 없거나 지원되지 않는 프로세서를 무시하여 이를 달성합니다. 하지만 몇 가지 차이점이 있습니다.
- 결합된 와일드카드가 있는 필터(예: `@data.message:+*`)와 같이 일부 필터 쿼리는 구문 분석할 수 없습니다.
- `message`에 대한 필터는 일치 동작이 다릅니다(카테고리 프로세서에도 영향을 미칩니다).
- BYOC는 정규식을 사용하여 단어를 grep하지만, 텍스트를 토큰화하고 토큰을 일치시키려고 시도해야 합니다. 구문도 무시됩니다.
- Grok은 내부적으로 정규식을 사용합니다. 정규식 엔진의 일치 동작이 약간 다를 수 있습니다.
- 일부 grok 패턴은 구문 분석할 수 없습니다(예: `%{?>notSpace:db.severity}`).

무시된 프로세서는 인덱서 로그에 경고로 표시됩니다.

### 지원되는 프로세서: {#supported-processors}
- attribute-remapper
- category-processor
- date-remapper
- grok-parser (제한적 호환성)
- message-remapper
- 파이프라인
- service-remapper
- status-remapper
- string-builder-processor
- trace-id-remapper

### 지원되지 않는 프로세서: {#unsupported-processors}
- arithmetic-processor
- geo-ip-parser
- lookup-processor
- url-parser
- user-agent-parser

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/logs/log_configuration/pipelines/?tab=source
[2]: /ko/api/latest/logs-pipelines/#get-all-pipelines
[3]: /ko/logs/log_configuration/processors/