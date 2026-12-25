---
description: Datadog이 대신 실행하는 Goal Completeness 및 Agent Task Completion 평가자에 대해 알아보세요.
further_reading:
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
  tag: 설명서
  text: 사용자 지정 LLM-as-a-judge 평가자 소개
- link: /llm_observability/quickstart/terms/
  tag: 설명서
  text: Agent Observability 용어 및 개념에 대해 알아보기
title: Datadog에서 제공하는 평가자
---
<div class="alert alert-info">Datadog에서 제공하는 평가자는 미리 보기 상태입니다.</div>

## 개요 {#overview}

Datadog은 Agent를 위한 두 가지 기본 평가자를 제공합니다. 이 평가자는 애플리케이션이 트레이스를 전송하는 즉시 별도의 설정이나 LLM 공급자 계정 없이 실행됩니다. Datadog은 자체 LLM 계정으로 이를 실행하며 저지 호출에 대한 비용을 청구하지 않습니다.

Datadog에서 제공하는 평가자는 [{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Evaluators{{< /ui >}}][1]에서 {{< ui >}}Provided by Datadog{{< /ui >}} 배지를 표시합니다.

| 평가자 | 평가 이름 | 답변하는 질문 |
|---|---|---|
| Goal Completeness | `datadog_goal_completeness` | Agent가 사용자가 요청한 모든 사항을 완전히 처리했습니까? |
| Agent Task Completion | `datadog_task_completeness` | Agent가 수행하기로 한 작업을 완료했습니까? |

## 평가 방식 {#how-they-evaluate}

두 평가자 모두 트레이스 범위의 LLM-as-a-judge 평가자입니다. 기본적으로 각 평가자는 애플리케이션 트레이스의 5%에서 실행되며 트레이스의 모든 스팬을 읽습니다.

각 평가는 다음 세 가지 결과 중 하나를 반환합니다.

| 결과 | Goal Completeness | Agent Task Completion |
|---|---|---|
| `true` | 목표가 완료되었다는 충분한 증거가 있습니다. | Agent가 맡은 모든 작업이 완료 상태에 도달했습니다. |
| `false` | 목표가 완료되지 않았다는 충분한 증거가 있습니다. | Agent가 맡은 작업 중 하나 이상이 완료되지 않았습니다. |
| `unjudgeable` | 증거는 `true`도 `false`도 뒷받침하지 않습니다. | 증거는 `true`도 `false`도 뒷받침하지 않습니다. |

`true`와 `unjudgeable`은 통과로 간주되며, 판단할 내용이 없는 트레이스는 Agent의 실패가 아닙니다. 각 결과에는 그에 대한 근거가 포함되어 있으며, Goal Completeness는 추론한 목표도 기록합니다.

### 평가되지 않은 트레이스 {#traces-that-are-not-evaluated}

Datadog은 다음과 같은 경우 트레이스를 건너뜁니다.

- LLM 스팬이 없습니다.
- LLM 입력 또는 출력이 가려졌습니다.
- 태그가 `disable_data_logging:true`로 지정되었습니다.
- 스팬이 5,000개 이상입니다.
- 콘텐츠가 1 MB보다 큽니다.

## 일일 한도 {#daily-limit}

Datadog은 두 평가자가 공유하는 한도에 따라 조직당 이동하는 24시간 기간 동안 최대 5,000회의 저지 호출을 실행합니다. 조직이 한도에 도달하면 Datadog은 평가자를 일시 중지합니다. {{< ui >}}Evaluators{{< /ui >}} 목록에는 {{< ui >}}Daily limit reached{{< /ui >}}이 표시되고 평가자 페이지에는 경고가 표시됩니다. 이동 24시간 기간에서 호출 가능 횟수가 다시 생기면 평가자가 재개됩니다.

한도를 초과하여 평가자를 계속 실행하려면 해당 평가자에 사용할 본인의 LLM 계정을 선택합니다. 그러면 평가자 호출에 사용자의 계정이 사용되고, 요금은 사용자의 제공업체를 통해 청구됩니다.

## 사용자 지정 또는 비활성화 {#customize-or-disable}

{{< ui >}}Evaluators{{< /ui >}} 목록에서 평가자를 열어 특정 애플리케이션에 대한 설정을 변경합니다.

- 프롬프트, 샘플링 비율 또는 필터를 편집합니다. 해당 애플리케이션의 평가자에 {{< ui >}}Customized{{< /ui >}} 배지가 표시됩니다.
- 변경 사항을 버리려면 {{< ui >}}Reset to Datadog default{{< /ui >}}을 클릭합니다. 평가자의 활성화 또는 비활성화 상태는 그대로 유지됩니다.
- 애플리케이션에 대한 평가자를 비활성화합니다.
- 저장하기 전에 평가자 페이지에서 테스트 또는 자동 테스트를 실행합니다.

## 실패 항목 조사 {#investigate-failures}

평가자 결과 페이지에서 {{< ui >}}Investigate with Insights{{< /ui >}}을 클릭하면 실패한 평가를 실패 패턴별로 그룹화하고 수정 방안을 제안합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/llm/evaluations