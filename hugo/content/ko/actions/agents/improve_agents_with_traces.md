---
algolia:
  tags:
  - bits agent builder
  - agent builder
  - agents
  - agent observability
description: Agent Observability 트레이스를 사용하여 반복되는 실패를 찾고, 반복되는 도구 매개변수를 고정하며, 조건부 지침을
  스킬로 이동하세요.
disable_toc: false
further_reading:
- link: /actions/agents/
  tag: 설명서
  text: Bits Agent Builder
- link: /llm_observability/guide/agent_monitoring/
  tag: 설명서
  text: Agent 모니터링
site_support_id: bits_agent_builder
title: 실행 트레이스를 사용한 Agent 개선
---
## 개요 {#overview}

Agent에서 트레이싱을 활성화하면 [Agent Observability][1]가 Agent가 실행될 때마다 *트레이스*를 기록합니다. 트레이스는 원래 입력부터 최종 응답까지의 실행 기록이며, 모든 LLM 호출과 도구 호출을 포함합니다. 트레이스의 각 단계는 *스팬*이며, 이는 Agent가 전달한 도구 매개변수와 수신한 결과와 같은 세부 정보를 캡처합니다. 자세한 내용은 [Agent Observability Terms and Concepts][5]를 참조하세요.

이 가이드는 트레이스와 Agent 자체의 개선 기능을 사용하여 실패 패턴, 불필요한 도구 호출, 모든 실행에 도움이 되지 않으면서 컨텍스트를 소비하는 지침을 찾는 방법을 보여줍니다. 이러한 문제를 해결하면 기존 Bits Agent Builder Agent의 안정성과 효율성이 높아집니다.

## 시작하기 전에 {#before-you-begin}

Agent에서 트레이싱을 활성화하세요. Agent Observability는 트레이싱이 활성화된 후에 발생하는 실행에 대해서만 트레이스를 기록합니다. 트레이싱을 활성화하려면 [Bits Agent Builder][3]에서 Agent를 열고 **Enable Tracing**을 선택하세요. 트레이싱은 추가 비용 없이 Bits Agent Builder에 포함되어 있습니다.

Agent에는 다음 사항도 필요합니다:

- 반복되는 동작과 일회성 문제를 구분할 수 있을 만큼 충분한 기록이 쌓인, 실제 사용을 반영하는 최근 실행.
- Agent가 트레이스를 검사할 수 있도록 Datadog MCP Server [트레이스 및 스팬 도구][2]에 대한 액세스 권한. 구성이 모든 Datadog MCP Server 도구를 활성화하지 않는 경우, 트레이스 및 스팬 도구가 활성화되어 있는지 확인하세요.
- 업데이트를 제안할 수 있도록 자체 구성에 대한 편집 권한.

## Agent 개선 워크플로 {#agent-improvement-workflow}

Datadog은 한 번에 하나의 패턴에 집중하여 Agent를 조금씩 반복적으로 개선할 것을 권장합니다. 작은 변경 사항은 검증하는 데 노력이 덜 들며 다른 곳에서 예기치 않은 동작을 유발할 가능성이 낮습니다.

Bits Agent Builder Agent를 개선하려면 다음 워크플로를 정기적으로 반복하세요.

1. [트레이스를 검토하고 패턴을 식별합니다](#step-1-review-traces-and-identify-a-pattern).
1. [Agent에게 수정안을 제안하도록 요청합니다](#step-2-ask-the-agent-to-propose-a-fix).
1. [변경 사항을 검토하고 승인합니다](#step-3-review-and-approve-the-change).
1. [변경 사항을 검증합니다](#step-4-validate-the-change).

## 1단계: 트레이스 검토 및 패턴 식별 {#step-1-review-traces-and-identify-a-pattern}

성공한 실행과 실패한 실행 모두의 트레이스를 검토하면 일회성 문제가 아닌 실행 전반에 걸쳐 반복되는 동작을 식별하는 데 도움이 됩니다.

트레이스를 검토하고 패턴을 식별하려면 다음 단계를 따르세요.

1. [Bits Agent Builder][3]에서 Agent를 열고 **View Agent Traces**를 선택합니다. Agent의 트레이스가 Agent Observability에서 열립니다.
1. 성공한 실행과 실패한 실행 모두에서 개별 트레이스를 엽니다. 각 트레이스에 대해 입력, 응답 및 도구 호출 순서를 검사합니다.
1. 해결해야 할 반복적인 패턴을 식별합니다. 다음 표는 일반적인 패턴과 그에 따른 수정 방법을 나열합니다.

    | 트레이스의 패턴 | 수정 방법 |
    |---|---|
    | 실패한 실행, 가드레일에 의해 중단된 실행 또는 동일한 도구에 대한 반복적인 호출 | [반복적인 실패 수정](#fix-recurring-failures) |
    | 지속적으로 오류를 반환하는 도구 | [반복적인 실패 수정](#fix-recurring-failures) |
    | 모든 실행에서 동일한 값을 받는 매개변수 | [변경되지 않는 매개변수 고정](#pin-parameters-that-never-change) |
    | 단순화할 수 있는 긴 실행 경로 | [변경되지 않는 매개변수 고정](#pin-parameters-that-never-change) 또는 [조건부 지침을 스킬로 이동](#move-conditional-instructions-into-skills) |

## 2단계: Agent에게 수정안 제안 요청 {#step-2-ask-the-agent-to-propose-a-fix}

패턴을 식별한 후, Agent에게 자신의 트레이스를 검토하고 수정안을 제안하도록 요청하세요. Agent는 실행 기록을 검색하고 영향을 받는 트레이스를 검사하여 문제를 일으킨 반복적인 동작을 식별합니다. 그런 다음 구성에 대한 업데이트를 제안합니다.

이 섹션에서는 일반적인 문제를 해결하기 위한 샘플 프롬프트를 제공합니다. 식별한 패턴과 일치하는 프롬프트를 사용하세요.

### 반복적인 실패 수정 {#fix-recurring-failures}

반복적인 실패는 여러 실행에 걸쳐 동일한 방식으로 발생하는 문제입니다. 예로는 빠져나오지 못하는 루프, 가드레일에 의해 중단된 실행, 항상 오류를 반환하는 도구 호출 등이 있습니다.

예를 들어, Agent가 오래된 경로에서 파일을 읽으려고 반복적으로 시도할 수 있습니다. 지침에 따라 동일한 경로를 계속 재시도하며 대안을 검색하지 못하도록 제한되어 있습니다. 이러한 지침이 결합되면 반드시 루프가 발생합니다.

이와 같은 루프를 찾아 수정하려면 Agent에게 다음과 같이 요청하세요.

```
Read your Agent Observability traces. Find any runs that ended in a stuck
loop, explain why they happened, and update your instructions to fix them.
```

이 예시에서 Agent는 다음과 같은 수정안을 제안합니다.

- 오래된 파일 경로 수정
- 재시도를 1회 추가로 제한
- 예상 경로에서 실패할 경우 저장소를 검색하도록 Agent에게 지시
- 파일을 여전히 찾을 수 없는 경우를 대비한 대안 추가

다른 유형의 반복적인 실패에 대해서는 트레이스에서 발견한 패턴에 대한 설명으로 샘플 프롬프트를 업데이트하세요.

### 절대 변경되지 않는 매개변수 고정 {#pin-parameters-that-never-change}

매개변수를 고정하면 Agent가 실행할 때마다 값을 제공할 필요 없이 Agent의 도구 구성에 해당 값이 설정됩니다.

매개변수 고정 시:

- 해당 도구를 호출할 때마다 동일한 값이 전송됩니다.
- Agent가 전달할 값을 추론할 필요가 없으므로 각 실행에서 사용되는 토큰 수가 줄고 의사결정 경로가 단축됩니다.
- Agent가 값을 재정의할 수 없으므로 해당 매개변수에 형식이 잘못되었거나 올바르지 않은 인수를 전달할 수 없습니다.

실행 기록에 어떤 값이 절대 변하지 않는지 나타나므로 트레이스를 통해 어떤 매개변수를 고정할 가치가 있는지 알 수 있습니다.

매개변수를 고정하려면 Agent에게 다음과 같이 요청하세요.

```
In your traces, which tool parameters do you always pass the same value?
Pin those as default parameters.
```

Agent가 최근 도구 호출을 검토하고, 일관된 값을 가진 매개변수를 식별하며, 해당 도구 스키마를 확인하고, 업데이트된 도구 구성을 제안합니다.

[도구 구성 패널][4]에서 매개변수를 직접 하드코딩하여 고정할 수도 있습니다.

### 조건부 지침을 스킬로 이동 {#move-conditional-instructions-into-skills}

대규모 시스템 프롬프트에는 종종 요청의 일부에만 관련된 상세 절차가 포함되어 있습니다. 해당 지침을 기본 지침에 유지하면 실행할 때마다 컨텍스트를 소비하게 됩니다.

대부분의 실행에서 필요하지 않은 지침으로 인해 컨텍스트가 소비되는 것을 방지하려면 전문화된 절차를 [스킬][6]로 이동하세요. 스킬은 기본 지침과 별도로 Agent에 연결하는 재사용 가능한 지침 및 도메인 지식 세트입니다. 스킬로 적합한 항목은 다음과 같습니다:

- 서비스 조사 절차
- 구성 조회 지침
- 풀 요청 및 테스트 분석
- 에스컬레이션 지침
- 자주 사용하지 않는 제품 또는 도메인 전문 지식
- Agent 자체의 유지 관리 절차

조건부 지침을 기본 지침에서 스킬로 옮기려면 Agent에게 다음과 같이 요청하세요.

```
Which sections of your instructions are only needed for some questions?
Move them into skills, and replace each with one line saying when to load it.
```

Agent가 전문화된 절차를 식별하고, 이를 위한 스킬을 생성하며, 전체 지침을 짧은 라우팅 규칙으로 대체합니다. 예를 들면 다음과 같습니다.

```
For questions asking why a service is erroring or whether the problem is
caused by a dependency, load the `acme-eng-help-service-erroring` skill
before calling other tools.
```

## 3단계: 변경 사항 검토 및 승인 {#step-3-review-and-approve-the-change}

Agent가 인용하는 증거와 제안하는 변경 사항을 검토하세요. 업데이트를 적용하려면 **Accept**을 선택하고, Agent를 변경하지 않은 상태로 두려면 **Reject**를 선택하세요.

수락하기 전에 수정 유형에 따라 다음 사항을 확인하세요.

- **지침 업데이트**: 변경 사항이 트레이스에 표시된 동작을 해결하며 필요한 것보다 더 광범위하지 않은지 확인하세요.
- **고정된 매개변수**: 고정된 값은 모든 실행에 적용되므로 각 값이 모든 경우에 적용되는지 확인하세요. 환경, 저장소, 서비스, 사용자 또는 요청 유형에 따라 달라지는 값은 고정하지 마세요. 범용적이지 않은 값을 고정하면 다른 값이 필요한 모든 요청에서 Agent가 아무런 경고 없이 잘못된 결과를 냅니다.
- **스킬**: Agent의 정체성, 핵심 목표, 안전 규칙 및 모든 경우에 적용되는 동작이 기본 지침에 유지되는지 확인하세요.

## 4단계: 변경 사항 검증 {#step-4-validate-the-change}

제안된 변경 사항을 수락한 후, 이전에 실패했던 입력을 포함하여 대표적인 요청을 다시 실행하세요. Agent Observability에서 새로운 추적을 검토하여 개선 사항이 의도한 대로 실행 경로를 변경했는지 확인하세요.

예를 들어, Agent가 다음을 수행하는지 확인하세요.

- 실패한 호출을 반복하지 않고 작업을 완료함
- 고정된 매개변수를 올바르게 사용함
- 관련이 있을 때만 전문 스킬을 로드함
- 증거에 기반한 답변을 생성함
- 목표를 완료한 후 중단함
- 답변을 검증할 수 없을 때 대체 방법을 사용하거나 상위 담당자에게 이관함

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/llm_observability/
[2]: /ko/llm_observability/build_with_ai/mcp_server/#trace-and-span-tools
[3]: https://app.datadoghq.com/actions/agents
[4]: /ko/actions/agents/#tools
[5]: /ko/llm_observability/quickstart/terms/
[6]: /ko/actions/agents/#skills