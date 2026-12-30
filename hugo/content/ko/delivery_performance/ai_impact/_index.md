---
aliases:
- /ko/dora_metrics/ai-impact/
- /ko/dora_metrics/ai_impact/
description: AI 코딩 에이전트와 리뷰 에이전트가 소프트웨어 제공 성능에 미치는 영향을 측정하세요.
further_reading:
- link: /delivery_performance/ai_impact/setup
  tag: 설명서
  text: AI Impact 설정
- link: /delivery_performance/dora_metrics/
  tag: 설명서
  text: DORA Metrics에 대해 알아보기
- link: /delivery_performance/dora_metrics/setup/
  tag: 설명서
  text: DORA Metrics 설정
- link: /delivery_performance/dora_metrics/calculation/
  tag: 설명서
  text: DORA Metrics 계산 방식 알아보기
- link: https://www.datadoghq.com/blog/devex-measurement-pitfalls-ai-era/
  tag: 블로그
  text: AI 시대에 개발자 경험을 측정할 때 피해야 할 5가지 함정
- link: https://www.datadoghq.com/blog/ai-impact/
  tag: 블로그
  text: Datadog AI Impact로 AI 코딩 도구가 소프트웨어 배포에 미치는 실제 영향 측정하기
- link: https://www.datadoghq.com/blog/how-to-measure-developer-experience-in-the-ai-era/
  tag: 블로그
  text: AI 시대에 개발자 경험을 측정하는 방법
title: AI Impact
---
{{< callout url="#" btn_hidden="true" header="Join the Preview!" >}}
AI Impact는 모든 Datadog 고객에게 미리 보기로 제공되고 있습니다.
{{< /callout >}}

AI Impact는 AI 코딩 도구가 소프트웨어 제공 성능에 어떤 영향을 미치는지 측정합니다. 엔지니어링 리더는 AI 도구가 포함된 작업의 성과를 다른 작업과 비교하고, 도구 간의 성과를 비교하여 도입 및 표준화 결정을 내릴 수 있습니다. 리포지토리, 팀, 서비스 등을 기준으로 영향을 분석하세요.

<div class="alert alert-info">AI Impact는 인과관계가 아닌 상관관계를 보여줍니다. AI 도구가 포함된 작업과 다른 작업 간의 성과 차이가 AI 도구로 인해 발생했다고 증명할 수는 없습니다.</div>

## Getting started {#getting-started}

Datadog은 [DORA Metrics][1]가 배포, 커밋 및 풀 리퀘스트 데이터로 설정된 후 일부 AI 활동을 자동으로 탐지합니다. AI 도구는 커밋 내의 공동 작성자 서명, 검토 의견 및 AI 참여를 나타내는 기타 작성자 정보를 통해 식별될 수 있습니다. 조직 내 AI 활동을 더 완벽하게 파악하려면 [AI Impact 설정][2]을 참조하여 특정 AI 도구와 해당 기여도를 식별하는 소스 및 매핑 규칙을 구성하세요.

## 코딩 에이전트 {#coding-agents}

{{< ui >}}Coding Agents{{< /ui >}} 뷰는 개발자의 코드 작성을 돕는 코딩 어시스턴트와 스스로 풀 요청(PR)을 생성하는 자율 에이전트를 다룹니다. 각 도구가 얼마나 널리 채택되었는지 보여주고, 도구가 소프트웨어 제공 성과에 미치는 영향을 비교합니다. 코딩 어시스턴트와 자율 에이전트 모두에 동일한 영향 메트릭이 적용됩니다. AI 도구, LLM, 팀 또는 리포지토리와 같은 차원별로 결과를 그룹화하세요.

{{< img src="/delivery_performance/ai_impact/coding-agents.png" alt="코딩 어시스턴트와 자율 에이전트의 영향을 보여주는 코딩 에이전트 뷰" >}}

### 코딩 에이전트의 영향 메트릭 {#impact-metrics-for-coding-agents}

영향 메트릭은 AI가 관여한 풀 요청(PR), 배포, 작성자와 AI가 관여하지 않은 풀 요청(PR), 배포, 작성자를 비교합니다.

| 메트릭 | 정의 |
|--------|------------|
| AI 지원 PR | 최소 하나의 AI 지원 커밋이 포함된 PR을 전체 PR 수로 나눈 값입니다. |
| PR 처리량 | AI 지원 작성자와 비지원 작성자를 비교하여 사용자당 하루에 배포된 PR 수입니다. |
| 풀 요청(PR) 주기 시간 | AI 지원 풀 요청(PR)과 비지원 풀 요청(PR)의 병합까지 걸리는 시간의 중앙값을 비교합니다. 풀 요청(PR)의 첫 커밋 시점이나 풀 요청(PR) 생성 시점 중 더 이른 시점부터 시간을 측정합니다. |
| 변경 실패율 | 각 배포에서 AI 지원 커밋의 비율로 가중치를 적용한 실패율을 비지원 커밋의 가중치 비율과 비교한 값입니다. 예를 들어, 실패한 배포의 커밋 10개 중 3개가 AI 지원을 받은 경우, 해당 실패의 30%만이 AI에 기인한 것으로 간주됩니다. |
| 복구 시간 | AI 지원 커밋이 포함된 실패한 배포와 AI 지원 커밋이 없는 실패한 배포의 복구 시간 중앙값을 비교합니다. |
| 풀 요청(PR) 크기(GitHub 전용) | AI 지원 풀 요청(PR)과 비지원 풀 요청(PR)의 풀 요청당 평균 변경 줄 수를 비교합니다. |
| CI 실패율 | AI 지원 풀 요청(PR)과 비지원 풀 요청(PR)에서 CI 작업이 실패한 비율을 비교합니다. CI Visibility가 필요합니다. |
| CI 실패 지속 시간 | AI 지원 풀 요청(PR)과 비지원 풀 요청(PR)의 커밋 전반에서 CI가 실패 상태로 유지된 총 시간을 비교합니다. CI Visibility가 필요합니다. |
| 새로운 불안정 테스트 비율 | 새로운 불안정 테스트를 하나 이상 도입한 AI 지원 풀 요청(PR)의 비율을 비지원 풀 요청(PR)의 비율과 비교합니다. Test Optimization이 필요합니다. |
| 패치 커버리지 | AI 지원 PR과 비지원 PR에서 변경된 줄 중 테스트가 적용된 줄의 비율 중앙값을 비교합니다. Code Coverage가 필요합니다. |

PR 크기, CI 및 커버리지 메트릭을 결정하는 필드에 대해서는 [수집된 데이터][4]를 참조하세요.

<div class="alert alert-info">변경 실패율은 코드 변경과 연결된 배포만 포함합니다. 구성 전용 또는 인프라 배포는 AI가 코드 관련 실패에 미치는 영향을 비교에 반영하기 위해 제외됩니다. 이는 모든 배포 유형을 집계하는 표준 DORA 변경 실패율과는 다릅니다.</div>

<div class="alert alert-info">GitHub의 경우에만 PR 수준 메트릭은 전적으로 봇이 작성한 커밋을 가진 PR을 제외합니다. 따라서 자동화된 활동이 계속 비 AI 기준선에서 제외됩니다.</div>

### 코딩 에이전트 감지 방식 {#how-detection-works-for-coding-agents}

Datadog은 [DORA Metrics][1]가 설정된 후 일부 AI 활동을 자동으로 감지합니다. 소스에는 커밋 메타데이터의 공동 작성자 패턴, 공급자 통합, 풀 요청 레이블, 매핑 규칙 및 사용자가 직접 전송하는 데이터가 포함됩니다. Datadog이 코딩 어시스턴트 및 자율 에이전트를 감지하는 방법에 대한 자세한 내용은 [AI 감지 작동 방식][3]을 참조하세요.

## 리뷰 에이전트 {#review-agents}

{{< ui >}}Review Agents{{< /ui >}} 뷰는 PR을 검토하는 리뷰 에이전트를 다룹니다. 이 뷰를 사용하여 어떤 에이전트가 유용한 피드백을 제공하는지 확인하고, 유지하거나 더 광범위하게 배포할 에이전트를 결정할 수 있습니다. 개발자가 각 에이전트의 발견 사항을 얼마나 자주 처리하는지, 에이전트의 리뷰가 변경 실패율과 어떤 관련이 있는지, 사람에게 남는 리뷰 작업량이 얼마나 되는지 비교하세요.

{{< img src="/delivery_performance/ai_impact/review-agents.png" alt="PR에 대한 리뷰 에이전트의 영향을 보여주는 리뷰 에이전트 뷰" style="width:100%;" >}}

### 리뷰 에이전트에 대한 영향 메트릭 {#impact-metrics-for-review-agents}

영향 메트릭은 리뷰 에이전트가 검토한 PR과 에이전트가 검토하지 않은 PR을 비교합니다. 일부 메트릭은 GitHub에서만 제공되는 데이터에 의존하지만, 다른 메트릭은 지원되는 모든 Git 공급자에서 사용할 수 있습니다.

| 메트릭 | 정의 | 가용성 |
|--------|------------|--------------|
| 에이전트가 검토한 PR | 리뷰 에이전트가 검토한 PR의 수와 비율입니다. | 모든 공급자 |
| 발견 사항이 있는 PR | 에이전트가 최소 하나의 발견 사항을 남긴 검토된 PR의 수와 비율입니다. | GitHub 전용 |
| 해결된 발견 사항 | 개발자가 해결한 에이전트의 제안된 변경 사항 수 및 비율입니다. 제안이 가리키는 코드가 이후에 변경되어 GitHub가 이를 **Outdated**로 표시하면 제안이 해결된 것으로 간주됩니다. | GitHub 전용 |
| 변경 실패율 | 리뷰 에이전트가 검토한 PR과 리뷰 에이전트가 검토하지 않은 PR의 변경 실패율을 비교합니다. | 모든 공급자 |
| 검토자 댓글 | 리뷰 에이전트가 검토한 PR과 리뷰 에이전트가 검토하지 않은 PR에서 사람인 검토자가 남긴 평균 댓글 수를 비교합니다. | GitHub 전용 |
| 검토 시간 | PR이 검토 준비 완료로 표시된 시점부터 승인될 때까지 걸리는 시간의 중앙값을 리뷰 에이전트가 검토하지 않은 PR의 중앙값과 비교합니다. | 모든 공급자 |

### 리뷰 에이전트 감지 방식 {#how-detection-works-for-review-agents}

Datadog은 일반적인 리뷰 에이전트를 자동으로 감지합니다. GitHub에서 PR은 리뷰 에이전트가 PR 또는 검토 댓글에 좋아요 반응을 남기거나 검토 댓글을 남길 때 검토된 것으로 간주됩니다. 지원되는 다른 Git 공급자에서는 리뷰 에이전트가 검토 댓글을 남겨야 합니다. 사용자 지정 리뷰 에이전트를 추적하려면 검토 댓글 또는 GitHub 반응의 작성자 로그인과 일치하는 매핑 규칙을 정의하세요. [리뷰 에이전트 설정][5]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/delivery_performance/dora_metrics/setup/
[2]: /ko/delivery_performance/ai_impact/setup/
[3]: /ko/delivery_performance/ai_impact/setup/#how-ai-detection-works
[4]: /ko/delivery_performance/dora_metrics/data_collected/#pull-request-fields
[5]: /ko/delivery_performance/ai_impact/setup/#set-up-review-agents