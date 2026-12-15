---
aliases:
- /ko/ci
- /ko/continuous_integration/pipelines_setup/
- /ko/continuous_integration/explore_pipelines/
- /ko/continuous_integration/setup_pipelines/
- /ko/continuous_integration/
- /ko/continuous_integration/pipelines/
cascade:
  algolia:
    rank: 70
    tags:
    - ci/cd
    - continuous integration
    - ci pipeline
    - ci pipelines
    - supported features
further_reading:
- link: /account_management/billing/ci_visibility
  tag: 설명서
  text: CI Visibility 청구 시 고려 사항 알아보기
- link: /cicd/test_optimization/
  tag: 설명서
  text: 테스트 데이터를 탐색하여 문제 테스트를 찾고 수정하기
- link: /monitors/types/ci/
  tag: 설명서
  text: CI 파이프라인 모니터 생성하기
- link: /cicd/troubleshooting/pipelines/
  tag: 설명서
  text: CI Visibility 문제 해결
- link: https://www.datadoghq.com/blog/best-practices-for-ci-cd-monitoring/
  tag: 블로그
  text: CI/CD 모니터링 모범 사례
- link: https://www.datadoghq.com/blog/platform-engineering-metrics/
  tag: 블로그
  text: 플랫폼 엔지니어링 팀을 위한 성공 메트릭
title: Continuous Integration Visibility
---
{{< callout url=# btn_hidden="true" header="CI Visibility는 CI/CD Optimization의 일부입니다">}}CI/CD Optimization은 CI Visibility와 Test Optimization을 하나의 통합 인터페이스로 결합합니다. 이 페이지는 CI Visibility를 다룹니다. Test Optimization과 공유되는 기능은 [CI/CD Optimization][1]을 참조하세요.

[1]: /ko/cicd/
{{< /callout >}}

{{< learning-center-callout header="활성화 웨비나 세션 참가" hide_image="true" btn_title="등록" btn_url="https://www.datadoghq.com/technical-enablement/sessions/?tags.topics-0=CI">}}
  CI Visibility 소개 세션에 참여하여 Datadog CI Visibility가 CI 파이프라인의 효율성을 높이는 방법과 Testing Visibility 및 Pipeline Visibility 제품을 구성하는 방법을 알아보세요. 
{{< /learning-center-callout >}}

<div class="alert alert-info">이 페이지는 Continuous Integration(CI) 메트릭과 데이터를 Datadog Dashboards로 가져오는 방법을 설명합니다. CI Pipeline에서 Continuous Testing 테스트를 실행하려면 <a href="/continuous_testing/cicd_integrations/" target="_blank">Continuous Testing 및 CI/CD</a> 섹션을 참조하세요.</div>

Datadog Continuous Integration(CI) Visibility는 CI 환경 전반의 파이프라인 결과, 성능, 추세 및 안정성을 통합적으로 보여줍니다. Datadog을 CI Pipeline과 통합하면 모니터를 생성하고, [Datadog Dashboards][1] 및 [Notebooks][2]에 데이터를 표시하고, 조직의 CI 상태를 시각화할 수 있습니다.

{{< vimeo url="https://player.vimeo.com/progressive_redirect/playback/664357090/rendition/1080p/file.mp4?loc=external&signature=5ef9bc02bd8fb18c07a4a41ea3ac08b72bd0ab0b5d914429da049120d1e9e9b7" poster="/images/poster/ci.png" >}}

</br>

CI Visibility는 개발자가 파이프라인 중단의 원인을 파악하고 파이프라인 실행 시간의 추세를 모니터링하는 데 도움이 됩니다. 또한 빌드 엔지니어가 조직 전반의 CI 상태와 시간에 따른 파이프라인 성능을 파악할 수 있도록 인사이트를 제공합니다.

## 파이프라인 안정성 향상 및 트레이스 생성 {#improve-pipeline-reliability-and-create-traces}

CI Visibility는 개발 과정에서 발생한 주요 장애를 해당 장애의 원인이 된 커밋과 연결하여 파이프라인 오류와 빌드 실패 문제를 해결하는 데 도움이 됩니다. 파이프라인을 계측하고 실행 과정을 트레이싱하여 파이프라인 성능을 더욱 심층적으로 분석할 수 있습니다.

## CI Visibility 설정 {#set-up-ci-visibility}

Datadog은 다양한 CI 공급자와 통합되어 커밋부터 배포까지 CI 파이프라인의 성능을 추적하는 메트릭을 수집합니다. Datadog에서 CI Visibility를 설정하려면 CI 공급자를 선택하세요.

{{< card-grid card_width="225px" >}}
  {{< image-card href="/continuous_integration/pipelines/awscodepipeline/" src="integrations_logos/aws-codepipeline_small.svg" alt="AWS CodePipeline" >}}
  {{< image-card href="/continuous_integration/pipelines/azure/" src="integrations_logos/azure-pipelines_small.svg" alt="Azure DevOps 확장 프로그램" >}}
  {{< image-card href="/continuous_integration/pipelines/buildkite/" src="integrations_logos/buildkite_small.svg" alt="Buildkite" >}}
  {{< image-card href="/continuous_integration/pipelines/circleci/" src="integrations_logos/circleci.png" alt="CircleCI orb" >}}
  {{< image-card href="/continuous_integration/pipelines/codefresh/" src="integrations_logos/codefresh_small.svg" alt="Codefresh" >}}
  {{< image-card href="/continuous_integration/pipelines/github/" src="integrations_logos/github_small.svg" alt="GitHub Actions" >}}
  {{< image-card href="/continuous_integration/pipelines/gitlab/" src="integrations_logos/gitlab-logo-100.svg" alt="GitLab" >}}
  {{< image-card href="/continuous_integration/pipelines/jenkins/" src="integrations_logos/jenkins.png" alt="Jenkins" >}}
  {{< image-card href="/continuous_integration/pipelines/teamcity/" src="integrations_logos/teamcity_small.svg" alt="TeamCity" >}}
  {{< image-card href="/continuous_integration/pipelines/custom/" src="integrations_logos/docs_other_ci_providers.png" alt="기타 CI 공급자" >}}
{{< /card-grid >}}

`datadog-ci` CLI를 사용하여 파이프라인의 명령을 추적하고 사용자 지정 태그 및 측정값을 추가할 수도 있습니다. 사용자 지정 태그 및 측정값을 사용하면 파이프라인 추적에 사용자 정의 텍스트 및 숫자 태그를 추가할 수 있습니다.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/continuous_integration/pipelines/custom_commands/" >}}사용자 지정 명령{{< /nextlink >}}
    {{< nextlink href="/continuous_integration/pipelines/custom_tags_and_measures/" >}}사용자 지정 태그 및 측정 지표{{< /nextlink >}}
{{< /whatsnext >}}

## 지원되는 기능 {#supported-features}

### Pipeline Visibility 및 실행 {#pipeline-visibility-and-execution}

| <div style="width:200px"><div> | AWS CodePipeline | Azure Pipelines | Buildkite | CircleCI | Codefresh | GitHub Actions | GitLab | Jenkins | TeamCity | 기타 CI 공급자 |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| {{< ci-details title="Logs Storage" >}}CI 공급자의 파이프라인 또는 작업 로그 스토리지입니다. 로그는 파이프라인 실행 보기의 <strong>로그</strong> 탭에 표시됩니다.{{< /ci-details >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |
| {{< ci-details title="인프라 상관관계" >}}Datadog Agent, CI 파이프라인 또는 작업 러너의 호스트 수준 정보를 CI 파이프라인 실행 데이터와 상관관계 분석합니다.{{< /ci-details >}} |  |  | {{< X >}} |  |  | {{< X >}} | {{< X >}} | {{< X >}} |  |  |
| {{< ci-details title="실행 중인 파이프라인" >}}연관된 추적과 함께 실행 중인 파이프라인 실행을 식별합니다.{{< /ci-details >}} | {{< X >}} | | | | | {{< X >}} | {{< X >}} | {{< X >}} | | {{< X >}} |
| {{< ci-details title="실행 중인 작업" >}}연관된 추적과 함께 실행 중인 작업 실행을 식별합니다.{{< /ci-details >}} |  |  |  |  |  | {{< X >}} | {{< X >}} |  |  | {{< X >}} |
| {{< ci-details title="부분 재시도" >}}부분 재시도(예: 작업의 하위 집합만 재시도된 경우)를 식별합니다.{{< /ci-details >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} |  {{< X >}} |
| {{< ci-details title="단계 세분성" >}}더 세분화된 가시성을 위해 단계 수준 스팬을 사용할 수 있습니다.{{< /ci-details >}} |  | {{< X >}} <br /> (_Datadog 통합 전용_) | {{< X >}} <br /> (_미리 보기_) |  | {{< X >}} | {{< X >}} |  | {{< X >}} <br />(_작업 스팬으로 표시됨_) |  |  {{< X >}} |
| {{< ci-details title="수동 단계" >}}전체 파이프라인에서 수동 승인 단계가 있는 작업을 식별합니다.{{< /ci-details >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  |  {{< X >}} |

### 자동 분석 및 조치 {#automatic-analysis-and-actions}

| <div style="width:200px"><div> | AWS CodePipeline | Azure Pipelines | Buildkite | CircleCI | Codefresh | GitHub Actions | GitLab | Jenkins | TeamCity | 기타 CI 공급자 |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| {{< ci-details title="Logs Analysis" >}}관련 로그에 LLM 모델을 사용하여 실패한 CI 작업의 근본 원인을 분석합니다. <a href="https://docs.datadoghq.com/continuous_integration/guides/use_ci_jobs_failure_analysis/">추가 정보</a>.{{< /ci-details >}} |  | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} | {{< X >}} | | {{< X >}} | {{< X >}} |
| {{< ci-details title="임계 경로" >}}파이프라인의 임계 경로에 있는 CI 작업을 식별합니다. <a href="https://docs.datadoghq.com/continuous_integration/guides/identify_highest_impact_jobs_with_critical_path/">추가 정보</a>{{< /ci-details >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |
| {{< ci-details title="자동 작업 재시도" >}}Datadog은 AI 오류 모델이 일시적인 것으로 분류한 실패 작업을 재시도합니다. <a href="https://docs.datadoghq.com/continuous_integration/pipelines/automatic_retries/">추가 정보</a>.{{< /ci-details >}} |  | {{< X >}} |  |  |  | {{< X >}} | {{< X >}} |  |  |  |

### 기간 분석 {#duration-breakdown}

| <div style="width:200px"><div> | AWS CodePipeline | Azure Pipelines | Buildkite | CircleCI | Codefresh | GitHub Actions | GitLab | Jenkins | TeamCity | 기타 CI 공급자 |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| {{< ci-details title="실행 시간" >}}파이프라인이 작업을 활발하게 실행한 시간입니다.{{< /ci-details >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |
| {{< ci-details title="대기 시간" >}}파이프라인 또는 작업이 실행되기 전에 대기열에 있었던 시간입니다.{{< /ci-details >}} |  |  | {{< X >}} |  | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  {{< X >}} |
| {{< ci-details title="승인 대기 시간">}}파이프라인 또는 작업이 수동 승인을 기다린 시간입니다.{{< /ci-details >}} | {{< X >}} | {{< X >}}  |  |  |   |  {{< X >}}  | {{< X >}} |  |  |  |

### 사용자 지정 및 확장성 {#customization-and-extensibility}

| <div style="width:200px"><div> | AWS CodePipeline | Azure Pipelines | Buildkite | CircleCI | Codefresh | GitHub Actions | GitLab | Jenkins | TeamCity | 기타 CI 공급자 |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| {{< ci-details title="사용자 지정 명령" >}}datadog-ci를 사용하여 명령 수준 이벤트를 CI Visibility로 전송해 파이프라인 워터폴 시각화에 통합할 수 있도록 지원합니다. 그런 다음 <a href="https://docs.datadoghq.com/continuous_integration/pipelines/custom_commands/">이러한 이벤트</a>를 쿼리하고 분석할 수 있습니다. {{< /ci-details >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} | {{< X >}} | {{< X >}} |  |  |
| {{< ci-details title="정적 태그" >}}실행 간에 변경되지 않는 CI 공급자의 정적 파이프라인 태그 설정을 지원합니다.{{< /ci-details >}} |  |  |  | {{< X >}} |  | {{< X >}} | {{< X >}} | {{< X >}} |  |  |
| {{< ci-details title="런타임 태그" >}}CI Visibility의 파이프라인 및 작업에 <a href="https://docs.datadoghq.com/continuous_integration/pipelines/custom_tags_and_measures/">사용자 정의 텍스트 및 숫자 태그</a>를 추가할 수 있도록 지원합니다.{{< /ci-details >}} |  | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} | {{< X >}} | {{< X >}} |  |  {{< X >}} |
| {{< ci-details title="파라미터" >}}사용자가 설정하는 사용자 지정 파이프라인 파라미터 추가를 지원합니다(예: <code>DYNAMICS_IS_CHILD:true</code>). 그런 다음 <a href="https://docs.datadoghq.com/continuous_integration/explorer/?tab=pipelineexecutions">CI Visibility Explorer</a>에서 이러한 파라미터를 사용하여 검색해 특정 파라미터가 있는 이벤트를 모두 찾을 수 있습니다.{{< /ci-details >}} |  |  |  |  | {{< X >}} |  | {{< X >}} | {{< X >}} |  |  {{< X >}} |

## CI 파이프라인 데이터 사용 {#use-ci-pipelines-data}

[CI Visibility Explorer][3]에서 파이프라인 실행에 대한 세부 정보를 살펴보세요. [대시보드][1] 또는 [노트북][2]을 생성하는 경우 검색 쿼리에서 CI 파이프라인 데이터를 사용할 수 있으며, 이는 시각화 위젯 옵션을 업데이트합니다. 자세한 내용은 [Dashboards][4] 및 [Notebooks 설명서][5]를 참조하세요.

## 파이프라인 데이터 경보 {#alert-on-pipeline-data}

{{< ui >}}Export{{< /ui >}} 버튼을 클릭하여 [{{< ui >}}Executions{{< /ui >}} 페이지][7] 또는 [{{< ui >}}Test Runs{{< /ui >}} 페이지][8]에서 검색 쿼리를 [CI 파이프라인 모니터][6]로 내보낼 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/dashboard/lists
[2]: https://app.datadoghq.com/notebook/list
[3]: /ko/continuous_integration/explorer/
[4]: /ko/dashboards
[5]: /ko/notebooks
[6]: /ko/monitors/types/ci
[7]: https://app.datadoghq.com/ci/pipeline-executions
[8]: https://app.datadoghq.com/ci/test-runs