---
aliases:
- /ko/continuous_integration/guides/identify_highest_impact_jobs_with_critical_path/
description: CI 파이프라인의 실행 시간을 단축하기 위해 임계 경로에 있는 CI 작업을 식별하는 방법을 알아보세요.
further_reading:
- link: /continuous_integration/search/#pipeline-details-and-executions
  tag: 설명서
  text: 파이프라인 실행 검색 및 관리 방법 알아보기
- link: continuous_integration/search/#highlight-critical-path
  tag: 설명서
  text: 파이프라인 실행에서 임계 경로 강조 표시
title: 임계 경로에서 CI 작업을 식별하여 파이프라인 소요 시간 줄이기
---
## 개요 {#overview}

이 가이드에서는 CI 파이프라인의 전체 실행 시간을 줄이기 위해 우선순위를 지정할 작업을 결정하는 데 도움이 되도록 임계 경로에 있는 CI 작업을 식별하는 방법을 설명합니다.

### CI 파이프라인의 임계 경로 이해 {#understanding-the-critical-path-in-a-ci-pipeline}

CI 파이프라인 실행의 임계 경로는 해당 파이프라인의 총 실행 시간을 결정하는 가장 긴 CI 작업 시퀀스입니다. 즉, CI 작업의 종속성 그래프에서 완료하는 데 가장 오래 걸리는 경로입니다. CI 파이프라인의 총 실행 시간을 줄이려면 이 임계 경로에 있는 CI 작업의 실행 시간을 단축해야 합니다.

{{< img src="continuous_integration/critical_path_highlight_pipeline.png" alt="파이프라인 실행에서 임계 경로에 있는 작업 강조 표시" width="90%">}}

작업 지속 시간만 보는 것으로는 충분하지 않을 수 있습니다. CI 작업은 일반적으로 다른 작업과 병렬로 실행되므로, 파이프라인 실행 시간이 얼마나 단축되는지는 CI 작업의 **독점 시간**이 얼마나 줄어드는지에 따라 결정됩니다.

임계 경로에 있는 작업의 독점 시간은 CI 러너가 병렬로 실행 중인 다른 작업의 실행 시간을 제외하고 특정 작업을 실행하는 데 소비한 시간을 나타냅니다.

{{< img src="continuous_integration/critical_path_highlight_pipeline_exclusive_time.png" alt="파이프라인 실행에서 임계 경로에 있는 작업의 독점 시간 강조 표시" width="90%">}}

CI 작업 `job1`이 임계 경로에 있으며 실행 시간이 100ms이고, 실행 시간이 80ms인 CI 작업 `job2`와 병렬로 실행되는 경우, 임계 경로에 있는 `job1`의 독점 시간은 20ms입니다. 즉, `job1`의 실행 시간을 20ms 넘게 줄이더라도 전체 파이프라인 실행 시간은 20ms만 감소합니다.

## CI 파이프라인을 개선하기 위한 주요 CI 작업 식별 {#identify-the-key-ci-jobs-to-improve-your-ci-pipeline}

### 패싯 사용 {#using-the-facet}

패싯 `@ci.on_critical_path` 또는 `@ci.critical_path.exclusive_time`을 사용하여 CI 파이프라인의 임계 경로에 있는 CI 작업을 식별할 수 있습니다. 이러한 패싯을 사용하여 필요에 맞는 사용자 지정 대시보드와 노트북을 만들 수 있습니다.

{{< img src="continuous_integration/critical_path_facets.png" alt="임계 경로 패싯을 사용한 필터링" width="90%">}}

이러한 패싯은 쿼리에서 `ci_level:job`을 사용할 때만 이용할 수 있다는 점에 유의하세요.

### 대시보드 템플릿 사용 {#using-the-dashboard-template}

[CI Visibility - Critical Path][1] 대시보드 템플릿을 가져올 수도 있습니다.
- [civisibility-critical-path-dashboard.json][1] 대시보드 템플릿을 열고 내용을 클립보드에 복사합니다.
- Datadog에서 [New Dashboard][2]를 생성합니다.
- 복사한 내용을 새 대시보드에 붙여넣습니다.
- 대시보드를 저장합니다.

{{< img src="continuous_integration/critical_path_dashboard.png" alt="CI Visibility를 위한 임계 경로 대시보드" width="90%">}}

#### 용어 {#terminology}

| 열                                | 설명                                                                                                                                                      |
|---------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 임계 경로상의 총 독점 시간 | 작업의 모든 독점 시간의 합계입니다. 관련 파이프라인의 잠재적 시간 절감 효과를 추정합니다.                                      |
| 임계 경로상의 평균 독점 시간   | 임계 경로상 특정 작업의 평균 독점 시간입니다. 이는 작업의 독점 시간이 단축될 경우 파이프라인 실행 시간이 얼마나 단축될 수 있는지를 측정합니다. |
| 임계 경로상 비율                 | 작업이 임계 경로에 있는 빈도를 측정합니다.                                                                                                                |

##### 예시 {#example}

이전 이미지에서 `metrics`이라는 CI 작업은 총 독점 시간이 가장 길어 개선 후보가 될 수 있음을 확인할 수 있습니다. 평균 독점 시간은 약 21분으로, 이 CI 작업의 독점 시간을 최대 21분 단축할 여지가 있음을 의미합니다. 

이 CI 작업이 실행의 43.5%에서 임계 경로에 포함되므로, 파이프라인 실행의 43.5%에서 평균 파이프라인 실행 시간을 최대 21분 단축할 수 있습니다.

{{< img src="continuous_integration/critical_path_dashboard_outlier_job_highlighted.png" alt="독점 시간 개선을 위한 잠재적 CI 작업 후보" width="90%">}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/resources/json/civisibility-critical-path-dashboard.json
[2]: /ko/dashboards/
[3]: /ko/continuous_integration/pipelines/gitlab/?tab=gitlabcom
[4]: /ko/continuous_integration/search/#highlight-critical-path