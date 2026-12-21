---
description: 사용자 지정 평가자에 대한 모든 변경 사항을 번호가 매겨진 버전으로 추적하고, 버전을 비교하고, 이전 버전으로 복원하며, 버전별로
  평가 결과를 필터링합니다.
further_reading:
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
  tag: 설명서
  text: 사용자 지정 LLM-as-a-Judge 평가자
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/prompt_templating
  tag: 설명서
  text: 프롬프트 템플릿화
title: 평가자 버전
---
Datadog은 사용자 지정 평가자에 저장하는 모든 변경 사항의 번호가 매겨진 버전을 유지합니다. 각 평가 결과는 이를 생성한 버전을 기록하므로 다음을 수행할 수 있습니다.

- 평가자의 두 버전 간에 무엇이 변경되었는지 확인
- 데이터에서 두 버전의 성능 비교
- 변경으로 인해 결과가 나빠진 경우 이전 버전으로 복원
- 평가 결과를 단일 버전으로 필터링

버전은 사용자 지정 평가자에 적용됩니다. [관리형 평가자][1]에는 버전이 없습니다.

## 버전 생성 방법 {#how-versions-are-created}

평가자를 저장하면 버전이 생성됩니다. 한 번에 하나의 버전, 즉 게시된 버전만 데이터에 대해 실행됩니다.

- {{< ui >}}Save and Publish{{< /ui >}}: 변경 사항을 새 버전으로 저장하고 게시합니다. 새 버전이 실행되기 시작하고 이전에 게시된 버전은 중지됩니다.
- {{< ui >}}Save as Draft{{< /ui >}}: 변경 사항을 게시하지 않고 새 버전으로 저장합니다. 게시된 버전은 계속 실행되며 초안은 결과를 생성하지 않습니다. 평가자에는 초안이 최대 하나만 있을 수 있습니다. 초안을 다시 저장하면 다른 버전을 생성하는 대신 초안이 업데이트됩니다.
- {{< ui >}}Publish{{< /ui >}}: 초안을 볼 때 {{< ui >}}Save and Publish{{< /ui >}} 버튼은 {{< ui >}}Publish{{< /ui >}}로 표시됩니다. 이를 선택하면 초안이 게시된 버전이 됩니다.
- {{< ui >}}Enable{{< /ui >}} 및 {{< ui >}}Disable{{< /ui >}}: 평가자의 옵션 메뉴에서 {{< ui >}}Enable{{< /ui >}} 및 {{< ui >}}Disable{{< /ui >}}는 버전을 생성하지 않고 평가자를 시작하거나 중지합니다.

편집기에는 현재 보고 있는 버전이 {{< ui >}}Published{{< /ui >}}인지 {{< ui >}}Draft{{< /ui >}}인지 표시됩니다.

## 버전 기록 보기 {#view-version-history}

1. Datadog에서 Agent Observability [평가자 페이지][2]로 이동하여 사용자 지정 평가자를 엽니다.
1. 평가자의 옵션 메뉴에서 {{< ui >}}Version History{{< /ui >}}을 선택합니다.

패널에는 평가자의 모든 버전이 최신순으로 나열되며, 저장된 날짜와 변경된 내용이 표시됩니다. 버전을 선택하여 구성을 확인합니다.

버전을 편집기로 로드하려면 {{< ui >}}Open in Editor{{< /ui >}}을 선택합니다. 이전 버전은 읽기 전용으로 열립니다. 이전 버전을 편집하려면 먼저 복원합니다.

## 두 버전 비교 {#compare-two-versions}

1. {{< ui >}}Version History{{< /ui >}}에서 {{< ui >}}Compare{{< /ui >}}를 선택합니다.
1. 비교할 두 버전을 선택합니다.

비교 화면에는 프롬프트, 모델 또는 평가 범위 변경 사항과 같은 두 구성 간의 차이점이 표시됩니다. 또한 평가 볼륨, 통과율, 비용 및 토큰 사용량을 포함하여 각 버전의 성능이 표시됩니다. 양쪽에 표시되는 버전을 바꾸려면 {{< ui >}}Swap versions{{< /ui >}}를 선택합니다.

## 버전 복원 {#restore-a-version}

1. {{< ui >}}Version History{{< /ui >}}에서 되돌리려는 버전을 찾습니다.
1. {{< ui >}}Restore this version{{< /ui >}}을 선택합니다.

Datadog은 복원된 구성을 새 버전으로 게시합니다. 이전 버전은 절대 변경되지 않으므로 기록에는 저장한 모든 버전이 그대로 표시됩니다.

평가자에 초안이 있는 경우 Datadog에서 확인을 요청합니다. 버전을 복원하면 초안이 대체됩니다.

## 버전별 결과 필터링 {#filter-results-by-version}

평가자의 {{< ui >}}Results{{< /ui >}} 및 {{< ui >}}Health{{< /ui >}} 탭에서 {{< ui >}}Version{{< /ui >}} 선택기를 사용하여 한 버전의 결과를 표시합니다. 기본적으로 탭에는 {{< ui >}}All versions{{< /ui >}}이 표시됩니다. 게시된 버전에는 {{< ui >}}(published){{< /ui >}} 레이블이 지정됩니다.

선택기는 평가자에 게시된 버전이 두 개 이상 있을 때 나타납니다. 초안은 결과를 생성하지 않으므로 나열되지 않습니다. 차트에는 각 버전의 첫 번째 결과가 나타나는 지점이 표시되므로 변경 사항이 언제 적용되었는지 확인할 수 있습니다.

Agent Observability의 다른 곳에서 특정 버전의 결과를 쿼리하거나 시각화하려면 `@evaluation.<evaluation_name>.eval_version` 구문을 사용합니다.

예를 들면 다음과 같습니다.

```
@evaluation.helpfulness-check.eval_version:3
```

평가자에 버전이 생기기 전에 생성된 결과에는 버전이 포함되지 않습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/llm_observability/investigate/evaluations/managed_evaluations
[2]: https://app.datadoghq.com/llm/evaluations