---
description: Datadog MCP Server를 사용하여 AI 에이전트를 GPU Monitoring 데이터에 연결하세요.
further_reading:
- link: /mcp_server
  tag: 설명서
  text: Datadog MCP Server
- link: /mcp_server/setup
  tag: 설명서
  text: Datadog MCP Server 설정
- link: /mcp_server/tools/#gpu-monitoring
  tag: 설명서
  text: GPU Monitoring 도구 참조
- link: /gpu_monitoring/inference
  tag: 설명서
  text: GPU Monitoring으로 추론 워크로드 모니터링
- link: /gpu_monitoring/setup
  tag: 설명서
  text: GPU Monitoring 설정
title: GPU Monitoring MCP 도구
---
{{< callout url="#" btn_hidden="true" >}}
GPU Monitoring MCP 도구는 Early Access Preview 상태입니다. 액세스하려면 Customer Success Manager에게 문의하세요.
{{< /callout >}}

## 개요 {#overview}

[Datadog MCP Server][1]를 사용하면 AI 에이전트가 Model Context Protocol(MCP)을 통해 [GPU Monitoring][2] 데이터에 액세스할 수 있습니다. `gpu-monitoring` 도구 세트를 사용하면 에이전트가 자체 호스팅 LLM 추론 배포를 나열하고, 서빙 성능을 측정하고, 구성을 검사하고, 포워드 패스를 프로파일링하고, GPU 커널의 순위를 매기고 추적할 수 있습니다. Claude Code, Codex CLI, Cursor 또는 Claude Desktop과 같은 MCP 호환 클라이언트에서 이 도구들을 사용하세요.

## 설정 {#setup}

`gpu-monitoring` 도구 세트를 활성화한 상태에서 MCP 호환 클라이언트를 Datadog MCP Server에 연결하세요.

<div class="alert alert-info">다른 클라이언트를 포함한 전체 설정 지침은 <a href="/mcp_server/setup/">Datadog MCP Server 설정</a>을 참조하세요.</div>

### 전제 조건 {#prerequisites}

- 귀하의 조직은 GPU Monitoring MCP 도구 Preview에 액세스할 수 있습니다.
- 귀하의 조직은 [GPU Monitoring][3]을 사용합니다.
- 귀하의 Datadog 사용자는 MCP Server에 액세스할 수 있으며 `timeseries_query` 및 `apm_read` [권한][4]을 가지고 있습니다.
- MCP 호환 클라이언트(예: Claude Code, Codex CLI, Cursor 또는 Claude Desktop).

### 엔드포인트 {#endpoint}

MCP 서버 엔드포인트는 [Datadog 사이트][5]에 따라 다릅니다. {{< ui >}}Datadog Site{{< /ui >}} 선택기를 사용하여 사이트의 엔드포인트를 표시하세요.

`gpu-monitoring` 도구 세트는 기본적으로 활성화되어 있지 않으므로 `toolsets` 쿼리 매개변수에 도구 세트 이름을 지정해야 합니다. 핵심 Datadog 도구를 유지하고 GPU Monitoring 도구를 추가하려면 `?toolsets=core,gpu-monitoring`를 추가하세요.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
선택한 사이트({{< region-param key="dd_site_name" >}}):
<pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=core,gpu-monitoring</code></pre>
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">이 제품은 선택한 사이트({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Datadog MCP Server가 이미 구성되어 있는 경우, 두 번째 서버를 추가하는 대신 기존 서버 URL의 `toolsets` 매개변수에 `gpu-monitoring`을 추가하세요.

### 연결 {#connect}

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
**Claude Code**(명령줄):

<pre><code>claude mcp add --transport http datadog "{{< region-param key="mcp_server_endpoint" >}}?toolsets=core,gpu-monitoring"</code></pre>

그런 다음 Claude Code를 시작하고 `/mcp`을 실행한 후 브라우저에서 Datadog 로그인을 완료하세요.

**Codex CLI** (명령줄):

<pre><code>codex mcp add datadog --url "{{< region-param key="mcp_server_endpoint" >}}?toolsets=core,gpu-monitoring"
codex mcp login datadog</code></pre>

**Cursor, Claude Desktop 및 기타 JSON 구성 클라이언트**:

<pre><code>{
  "mcpServers": {
    "datadog": {
      "type": "http",
      "url": "{{< region-param key="mcp_server_endpoint" >}}?toolsets=core,gpu-monitoring"
    }
  }
}
</code></pre>

클라이언트를 다시 시작하고 메시지가 표시되면 Datadog에 로그인하세요.
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">이 제품은 선택한 사이트({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

### 연결 확인 {#verify-the-connection}

1. 도구가 나열되어 있는지 확인하세요.
   - Claude Code에서 `/mcp`를 실행하고 `datadog` 서버를 선택한 다음 해당 도구를 확인하세요.
   - 다른 클라이언트에서는 MCP 서버의 도구 목록을 여세요.

   GPU Monitoring 도구는 `gpu_monitoring_`로 시작합니다. Agent에게 '이름이 gpu_monitoring으로 시작하는 Datadog 도구를 나열해 주세요.'라고 요청할 수도 있습니다.

2. 테스트 호출을 실행하세요. Agent에게 물어보세요.

   ```
   Use gpu_monitoring_list_inference_deployments to list my inference deployments from the last hour.
   ```

   처리량, 지연 시간 및 상태 판정이 포함된 배포 목록이 표시되면 연결이 작동하는 것입니다. 빈 목록도 성공적인 결과입니다. 이는 해당 시간에 자체 호스팅된 vLLM, SGLang 또는 Dynamo 배포에서 보고된 데이터가 없음을 의미합니다.

## 사용 가능한 도구 {#available-tools}

`gpu-monitoring` 도구 세트에는 다음 도구가 포함되어 있습니다. 필요한 권한 및 예시 프롬프트는 [Datadog MCP Server 도구의 GPU Monitoring 섹션][6]을 참조하세요.

`gpu_monitoring_list_inference_deployments`
: 자체 호스팅된 LLM 추론 배포(vLLM, SGLang 및 NVIDIA Dynamo)를 처리량, 지연 시간, 오류율, KV 캐시 사용량 및 상태 판정과 함께 상태가 가장 나쁜 순으로 나열합니다. 호스팅된 모델 공급자는 포함되지 않습니다.

`gpu_monitoring_get_inference_perf_summary`
: 추론 워크로드의 일정 시간 동안의 서빙 성능(: 요청 수, 첫 토큰까지 걸리는 시간과 토큰 간 지연 시간, 처리량, 접두사 캐시 적중, 대기 시간 및 KV 캐시 사용량)을 측정합니다. `gpu_monitoring_list_inference_deployments`의 범위를 사용합니다.

`gpu_monitoring_get_inference_configuration`
: 추론 배포 엔진(vLLM, SGLang)의 구성(: 모델, 병렬 처리, KV 캐시, 배치 처리 및 스케줄링)과 각 값의 소스를 보고합니다.

`gpu_monitoring_get_inference_forward_pass_profile`
: 추론 엔진의 포워드 패스 시간 사용 양상(: 디코드와 프리필의 비중, 배치 크기와 스케줄링된 토큰 수에 따른 패스 시간 증가 양상 및 추측적 디코딩 실행 여부)을 보여줍니다.

`gpu_monitoring_find_inference_forward_pass_traces`
: 추론 엔진(vLLM, SGLang)의 개별 포워드 패스를 단계, 배치 크기, 스케줄링된 토큰 수로 필터링하여 최신순 또는 가장 느린 순으로 찾습니다.

`gpu_monitoring_rank_gpu_kernels`
: 커널 수준에서 프로파일링된 커널 스팬을 기반으로 학습 또는 추론 워크로드가 실행한 GPU 커널의 순위를 총 시간별로 매깁니다.

`gpu_monitoring_get_gpu_kernel_trend`
: 커널 수준에서 프로파일링된 추적을 통해 학습 또는 추론 워크로드의 GPU 커널 하나를 시간 경과에 따라 추적합니다. `gpu_monitoring_rank_gpu_kernels`의 커널을 사용합니다.
## 문제 해결 {#troubleshooting}

| 문제 | 예상 원인 |
|-------|--------------|
| 나열된 `gpu_monitoring_` 도구가 없습니다. | `gpu-monitoring`이 서버 URL의 `toolsets` 매개변수에 없거나 조직에 Preview가 활성화되어 있지 않습니다. |
| 조직이 GPU Monitoring에 온보딩되지 않았다는 오류가 발생합니다. | 귀하의 조직에 GPU Monitoring이 설정되어 있지 않습니다. [GPU Monitoring 설정][3]을 참조하세요. |
| 오류 메시지에 누락된 권한이 명시됩니다. | 귀하의 Datadog 사용자에게 해당 권한이 없습니다. Datadog 관리자에게 권한 부여를 요청하세요. |
| 로그인 프롬프트가 반복적으로 표시됩니다. | Claude Code에서 `/mcp`을, Codex CLI에서 `codex mcp login datadog`을 실행해 다시 로그인하세요. |

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/mcp_server/
[2]: /ko/gpu_monitoring/
[3]: /ko/gpu_monitoring/setup/
[4]: /ko/account_management/rbac/permissions/
[5]: /ko/getting_started/site/
[6]: /ko/mcp_server/tools/#gpu-monitoring