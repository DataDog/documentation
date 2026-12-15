---
description: Windows 메모리 메트릭과 해당 메트릭이 Datadog 시스템 메트릭, Live Processes 및 Windows Performance
  Counters에 매핑되는 방식을 알아보세요.
further_reading:
- link: /metrics/summary/
  tag: 설명서
  text: Metrics Catalog
- link: /metrics/explorer/
  tag: 설명서
  text: Metrics Explorer
- link: /infrastructure/process/
  tag: 설명서
  text: Live Processes
- link: /integrations/windows_performance_counters/
  tag: 설명서
  text: Windows Performance Counters 통합
- link: /agent/basic_agent_usage/windows/
  tag: 설명서
  text: Windows용 기본 Agent 사용법
title: Datadog의 Windows 메모리 메트릭
---
## 개요 {#overview}

Windows는 물리적 RAM 사용량 추적부터 가상 메모리 할당 및 커밋 차지 이해에 이르기까지 다양한 모니터링 목적을 수행하는 여러 메모리 메트릭을 제공합니다.

이 가이드를 사용하여 다음을 수행하세요.
- 물리적 메모리, 가상 메모리, 커밋 차지 및 커밋 제한 간의 주요 차이점 이해
- 특정 Windows 메모리 개념에 해당하는 Datadog 메트릭 식별
- Datadog의 모니터링 도구와 Windows 기본 Performance Counters에서 서로 상응하는 메트릭 찾기
- 특정 모니터링 요구 사항에 적합한 메트릭 선택

Windows 메모리 아키텍처에 대한 추가 정보는 Microsoft의 [Memory Performance Information][1] 문서를 참조하세요.

## 주요 용어 {#key-terms}

물리적 메모리
: 사용 중인 실제 물리적 RAM입니다. '작업 집합' 또는 RSS라고도 합니다.

커밋 차지
: RAM 또는 페이징 파일로 뒷받침되어야 하는 모든 메모리의 합계입니다. '프라이빗 바이트'라고도 합니다.

커밋 제한
: 시스템 전체 최대 커밋 차지로, 페이징 파일 용량과 물리적 RAM의 합계입니다.

가상 메모리
: 프로세스가 사용 중인 가상 주소 공간의 양입니다. 가상 주소는 실제로 메모리를 차지하지 않고도 예약될 수 있으므로, 이 값은 매우 클 수 있으며 실제 사용 중인 메모리 양을 제대로 나타내지 못하는 경우가 많습니다.

**참고**: Windows는 물리적 메모리가 소진되거나 커밋 제한에 도달하여 메모리 부족 상태가 될 수 있습니다. 둘 다 모니터링하는 것이 도움이 됩니다.

## 메트릭 매핑: 주요 메모리 유형과 모니터링 소스 {#metric-mapping-key-memory-types-to-monitoring-sources}

다음 표는 특정 Windows 메모리 유형을 모니터링하기 위해 사용할 Datadog 메트릭을 보여줍니다. 예를 들어, 물리적 RAM 사용량을 모니터링하려면 `system.mem.total`, `system.mem.usable` 또는 `system.processes.mem.rss`를 사용하세요. 커밋 차지(프라이빗 바이트)를 추적하려면 `system.mem.committed` 또는 `system.processes.mem.vms`을 사용하세요.

문제를 해결하거나 여러 모니터링 도구의 데이터를 상호 참조할 때는 Live Processes 메트릭 및 기본 Windows 성능 카운터 열을 사용하세요.

| 메모리 유형 | Datadog 시스템 메트릭 | Live Processes 메트릭 | Windows 성능 카운터 |
| :---- | :---- | :---- | :---- | :---- |
| 물리적 메모리 | `system.mem.total` `system.mem.usable` `system.mem.pct_usable` `system.mem.used` `system.mem.shared` `system.processes.mem.rss` | RSS Memory RSS Memory % | `\Memory\Available Bytes` `\Process()\Working Set` `\Process()\Working Set - Private` |
| 커밋 차지 | `system.mem.pagefile.*` `system.swap.*` `system.mem.committed` `system.processes.mem.vms` | 해당 없음 | `\Memory\Committed Bytes` `\Process()\Private Bytes` |
| 커밋 제한 | `system.mem.pagefile.total` `system.swap.total` | 해당 없음 | `\Memory\Commit Limit` |
| 가상 메모리 |  | 가상 메모리 | `\Process()\Virtual Bytes` |

### 예시: Windows Process Explorer {#example-windows-process-explorer}

다음 스크린샷은 Windows Process Explorer에 표시된 메모리 값이 위의 표에 있는 메트릭과 어떻게 대응되는지 보여줍니다. Process Explorer에서 강조 표시된 열은 Datadog의 시스템 메트릭 및 Live Processes 보기에 매핑되는 Working Set(물리적 메모리), Private Bytes(커밋 차지) 및 Virtual Size 메트릭을 보여줍니다.

{{< img src="metrics/guide/windows_memory_metrics_in_datadog/windows_process_explorer.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="agent.exe 속성이 확장된 Windows Process Explorer" caption="Private Bytes 값은 system.processes.mem.vms에 매핑되고, Working Set 값은 system.processes.mem.rss에 매핑됩니다." >}}

{{< img src="metrics/guide/windows_memory_metrics_in_datadog/windows_system_information.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="시스템 정보 패널의 Memory 탭 Commit Charge 항목에서 Current 값은 system.mem.pagefile.used 및 system.swap.used에 매핑되고, Limit 값은 system.swap.total 및 system.mem.pagefile에 매핑됩니다. Physical Memory 항목에서 Total 값은 system.mem.total에, Available 값은 system.mem.available에, Cache WS 값은 system.mem.cached에 매핑됩니다." >}}

## 페이징 파일 메트릭 이름 설명 {#understanding-pagefile-metric-names}

Windows에서 페이징 파일과 스왑 메모리는 동일한 것으로 간주되므로 `system.swap.*` 및 `system.mem.pagefile.*` 메트릭은 동일한 값을 보고합니다. 

`system.mem.pagefile.*` 메트릭이 실제로 무엇을 측정하는지 이해하는 것이 중요합니다. Datadog Agent는 Windows [MEMORYSTATUS 구조체][2]에서 이러한 메트릭을 수집하며, 이를 다음과 같이 정의합니다.

* `dwTotalPageFile`: 커밋된 메모리 제한의 현재 크기(바이트 단위). 이는 물리적 메모리에 페이징 파일 크기를 더한 값에서 약간의 오버헤드를 뺀 값입니다.  
* `dwAvailPageFile`: 현재 프로세스가 커밋할 수 있는 최대 메모리 양(바이트 단위). 이 값은 시스템 전체의 사용 가능한 커밋보다 작아야 합니다. 이 값을 계산하려면 [GetPerformanceInfo][3]를 호출하고 **CommitTotal** 값을 **CommitLimit**에서 뺍니다.

이러한 정의에 따라 `system.mem.pagefile.*` 메트릭은 페이징 파일 크기 자체가 아닌 커밋된 메모리(커밋 차지 및 커밋 제한)를 측정합니다. Datadog은 일관성을 위해 Windows API 명명 규칙을 유지합니다.

각 메트릭이 측정하는 항목:

* `system.mem.pagefile.total` = 커밋 제한(페이징 파일 크기가 아닌 최대 커밋 차지)  
* `system.mem.pagefile.used` = 현재 커밋 차지(모든 프로세스에 의해 커밋된 메모리이며, 페이징 파일 사용량이 아님)  
* `system.mem.pagefile.free` = 사용 가능한 커밋(남은 커밋 용량이며, 여유 페이징 파일 공간이 아님)

## Agent 버전에 따른 페이징 파일 메트릭{#paging-file-metrics-by-agent-version}

{{< tabs >}}
{{% tab "Agent 7.76 이상(권장)" %}}

**Datadog은 더 명확하고 정확하게 명명된 페이징 파일 메트릭에 액세스하기 위해 Agent 버전 7.76 이상으로 업그레이드할 것을 권장합니다**. `system.mem.pagefile.*` 메트릭(실제로는 커밋 차지를 측정함)과 달리, 이 메트릭은 pagefile.sys 사용량을 직접 모니터링합니다.

Agent 버전 `7.76` 이상에서는 페이징 파일(pagefile.sys) 사용량을 모니터링하기 위해 다음 메트릭을 사용할 수 있습니다.

| 메트릭 | 설명 |
| :---- | :---- |
| `system.paging.total` | 할당된 총 페이징 파일 양(바이트 단위). |
| `system.paging.used` | 사용 중인 페이징 파일 양(바이트 단위) |
| `system.paging.pct_free` | 사용되지 않은 페이징 파일의 백분율. |
| `system.paging.free` | 사용되지 않은 페이징 파일 양(바이트 단위). |

{{% /tab %}}
{{% tab "Agent 7.75 이하" %}}

7.76 미만의 Agent 버전을 사용하는 경우, 모든 페이징 파일(pagefile.sys)의 총 크기는 다음 공식을 사용하여 계산할 수 있습니다([Metric Explorer][4]를 열어 시도해 보세요).

```
system.mem.pagefile.total - system.mem.total
```

다음 성능 카운터도 Windows 성능 카운터 통합을 통해 수집할 수 있습니다.

* `\Paging File()% Usage`   
* `\Paging File()% Usage Peak`

[4]: https://app.datadoghq.com/metric/explorer?graph_layout=stacked&split_mode=single&state=H4sIAAAAAAAACl2RXYrDMAyE76LHxZSk7bbUV1mKMbGcCvyTWk4hDbn7oqTtwr5Jw-fRSJ7hgYUpJ9Cwb_ZH07amaUFBX-xwY9A_Mzj0lKiu0AyVakDQAGorDdNT-vb0UWygXgwD-iriNAhQKSJjIWRQUPA-ItdtQEEecmI0Ppdo63_2Pm6VoMlG8RJpkpjOVms4j6UTOWIt1L3fTKDBPnrNE1eMu24YdyNjmb8WWK4KZNgY7Ob7av6sl-tyXQTjIVA1jiImuZPgH7XLyVO_GgSKVEG3jQLOpcqlcnFYQIND7mD1krV8WVeYgasVrj2fm_3hdDgf28O3AkzurV0uL62gL8g3E7OTLTmQo9SDgsGOjA60t4FxUeApVCyviJ_I5kFP8_6EPATiCssvmYyBFvkBAAA&paused=false#N4Ig7glgJg5gpgFxALlAGwIYE8D2BXJVEADxQEYAaELcqyKBAC1pEbghkcLIF8qo4AMwgA7CAgg4RKUAiwAHOChASAtnADOcAE4RNIKtrgBHPJoQaUAbVBGN8qVoD6gnNtUZCKiOq279VKY6epbINiAiGOrKQdpYZAYgUJ4YThr42gDGSsgg6gi6mZaBZnHKGABuMMgaWBoIcKoAdOrN8hjwwmhwTQg4CBhowABUPCB8oJHRubFYAEyJyQNpGdnK+YXFILPlVTV1Dc2tvf2DI2M8ALpUru54mKHht6r3GDGl8QAEALSfswtXKj1LDdGQgdrdBANZRQHAwJyZB4aCCZRJoURwJxyRTKdLoqBojFOehMZQiNweNDjfgQeyYLBYhQ5EDokRKK48PggOniADCUmEMBQInuaB4QA
{{% /tab %}}
{{< /tabs >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://learn.microsoft.com/windows/win32/memory/memory-performance-information
[2]: https://learn.microsoft.com/windows/win32/api/winbase/ns-winbase-memorystatus
[3]: https://learn.microsoft.com/windows/win32/api/psapi/nf-psapi-getperformanceinfo