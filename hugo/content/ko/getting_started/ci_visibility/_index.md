---
algolia:
  tags:
  - pipeline visibility
  - pipelines
  - ci pipeline
description: 추적, 메트릭 및 분석을 통해 CI 파이프라인 상태와 성능을 모니터링하여 개발 속도를 최적화하고 비용을 절감하세요.
further_reading:
- link: https://www.datadoghq.com/blog/monitor-ci-pipelines/
  tag: 블로그
  text: Datadog으로 모든 CI 파이프라인 모니터링
- link: https://www.datadoghq.com/blog/best-practices-for-ci-cd-monitoring/
  tag: 블로그
  text: CI/CD 모니터링 모범 사례
- link: /continuous_integration/pipelines
  tag: 설명서
  text: CI Pipeline Visibility 소개
- link: /monitors/types/ci
  tag: 설명서
  text: CI Pipeline Monitors 소개
- link: /account_management/billing/ci_visibility
  tag: 설명서
  text: CI Visibility 청구 시 고려 사항 알아보기
title: CI Visibility 시작
---
## 개요 {#overview}

CI Visibility(또는 CI Pipeline Visibility)를 사용하면 CI 파이프라인의 상태를 모니터링하고 파이프라인 실행 성능을 트레이스로 시각화할 수 있으며, 여기서 스팬은 파이프라인의 다양한 수준을 나타냅니다. 

{{< img src="/getting_started/ci_visibility/pipelines_list.png" alt="Datadog CI Visibility의 CI 파이프라인 목록 보기" style="width:100%" >}}

CI 작업 로그를 전달하고 CI Visibility의 파이프라인과 자동으로 연관시킬 수 있습니다. 사용 중인 공급자에 따라 [{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Repositories{{< /ui >}}][1]에서 작업 로그 수집을 활성화하거나 공급자의 설정에서 Datadog과 통합할 수 있습니다.

또한 `datadog-ci` CLI를 사용하여 파이프라인의 [명령 추적][2]을 수행하거나, [사용자 지정 태그 및 측정 명령][3]을 사용하여 파이프라인 트레이스에 사용자 정의 텍스트 및 숫자 태그를 추가할 수 있습니다.

CI Visibility는 DevOps 및 플랫폼 엔지니어링 조직에 포괄적인 모니터링과 분석 기능을 제공하며, 병목 현상을 정확히 찾아 해결하고 리소스 할당을 최적화하며 CI 비용을 절감할 수 있도록 지원합니다. 

성능 메트릭, 로그 및 경보를 통합함으로써 조직은 개발 속도를 개선하고 파이프라인의 안정성을 높이며 클라우드 및 자체 호스팅 환경 전반에서 데이터에 기반한 의사결정을 내릴 수 있습니다.

## CI 공급자 설정{#set-up-your-ci-provider}

CI Visibility는 CI 파이프라인의 성능과 결과를 추적하며, 파이프라인이 완료된 후 결과를 표시합니다. 

파이프라인 메트릭 전송을 시작하려면 아래 Datadog에서 지원하는 CI 공급자 중 하나에 대한 문서를 참조하세요.

{{< card-grid card_width="200px">}}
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

사용 중인 CI 공급자가 지원되지 않는 경우, 프로그래밍 방식으로 파이프라인 이벤트를 Datadog에 전송할 수 있습니다. [Datadog에 파이프라인 이벤트 전송 섹션](#send-pipeline-events-to-datadog)을 참조하세요.

선택한 CI 공급자에 따라 CI Visibility가 파이프라인의 모든 수준(스테이지, 작업, 스텝 또는 명령)을 지원하지 않을 수도 있습니다. CI Visibility에서 CI 파이프라인을 정의하는 방법에 대한 자세한 내용은 [용어 섹션][4]을 참조하세요.

## CI 파이프라인 데이터 사용{#use-ci-pipeline-data}

파이프라인 메트릭(대기 시간, 지속 시간, 백분위수, 상태 등)에 액세스하여 CI 공급자 전반에서 수집된 데이터를 사용하여 중요한 추세와 패턴을 파악해 보세요. 

{{< img src="/getting_started/ci_visibility/pipelines_dashboard.png" alt="CI Visibility에서 파이프라인, 작업 및 스테이지에서 수집된 데이터를 표시하는 위젯이 포함된 기본 대시보드" style="width:100%" >}}

[대시보드][5]를 생성하여 파이프라인에서 오류가 발생하는 지점을 시각화하거나, CI Visibility에서 수집된 데이터로 채워진 위젯이 포함된 [기본 대시보드][6]를 사용하여 CI 파이프라인, 스테이지 및 작업의 상태와 성능을 시각화할 수 있습니다.

## CI 파이프라인 검색 및 관리 {#search-and-manage-your-ci-pipelines}

[{{< ui >}}CI Pipeline List{{< /ui >}} 페이지][7]는 기본 브랜치에 대한 CI 파이프라인의 성능 및 안정성에 대한 포괄적인 보기를 제공합니다. 파이프라인에 대한 집계된 통계, 추세 및 정보에 액세스하여 실패 및 회귀와 같은 문제를 식별하고 해결하세요.

문제 해결을 강화하고 파이프라인 관리 프로세스를 간소화하려면 파이프라인을 클릭하여 인사이트에 액세스하고, 실행 기록을 검토하고, 로그 및 관련 텔레메트리 데이터로 피벗하세요. 자세한 내용은 [CI 파이프라인 검색 및 관리][8]를 참조하세요.

## CI Visibility Explorer에서 결과 검토 {#examine-results-in-the-ci-visibility-explorer}

[CI Visibility Explorer][9]를 사용하면 CI 공급자로부터 수집된 데이터를 사용하여 시각화를 생성하고 파이프라인 스팬을 필터링할 수 있습니다. 각 파이프라인 실행은 스테이지 및 작업 정보를 포함하는 트레이스로 보고됩니다. 

{{< tabs >}}
{{% tab "파이프라인" %}}

[{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}CI Visibility{{< /ui >}} > {{< ui >}}Executions{{< /ui >}}][101]로 이동하여 {{< ui >}}Pipeline{{< /ui >}} 항목을 선택하면 파이프라인 스팬 결과 필터링을 시작할 수 있습니다. 

{{< img src="/getting_started/ci_visibility/pipeline_view.png" alt="Shopist 리포지토리로 필터링한 CI Visibility Explorer의 파이프라인 실행 결과" style="width:100%" >}}

[101]: https://app.datadoghq.com/ci/pipeline-executions?query=ci_level%3Apipeline

{{% /tab %}}
{{% tab "스테이지" %}}

[{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}CI Visibility{{< /ui >}} > {{< ui >}}Executions{{< /ui >}}][101]로 이동하여 {{< ui >}}Stage{{< /ui >}} 항목을 선택하면 스테이지 스팬 결과 필터링을 시작할 수 있습니다. 

{{< img src="/getting_started/ci_visibility/stage_view.png" alt="Shopist 리포지토리로 필터링한 CI Visibility Explorer의 스테이지 결과" style="width:100%" >}}

[101]: https://app.datadoghq.com/ci/pipeline-executions?query=ci_level%3Astage

{{% /tab %}}
{{% tab "작업" %}}

[{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}CI Visibility{{< /ui >}} > {{< ui >}}Executions{{< /ui >}}][101]로 이동하여 {{< ui >}}Job{{< /ui >}} 항목을 선택하면 작업 스팬 결과 필터링을 시작할 수 있습니다. 

{{< img src="/getting_started/ci_visibility/job_view.png" alt="Shopist 리포지토리로 필터링한 CI Visibility Explorer의 작업 결과" style="width:100%" >}}

[101]: https://app.datadoghq.com/ci/pipeline-executions?query=ci_level%3Ajob

{{% /tab %}}
{{% tab "단계" %}}

[{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}CI Visibility{{< /ui >}} > {{< ui >}}Executions{{< /ui >}}][101]로 이동하여 {{< ui >}}Step{{< /ui >}} 항목을 선택하면 단계 스팬 결과 필터링을 시작할 수 있습니다. 

{{< img src="/getting_started/ci_visibility/step_view.png" alt="Shopist 리포지토리로 필터링한 CI Visibility Explorer의 단계 결과" style="width:100%" >}}

[101]: https://app.datadoghq.com/ci/pipeline-executions?query=ci_level%3Astep

{{% /tab %}}
{{< /tabs >}}

[패싯][9]을 사용하여 검색 쿼리를 사용자 지정하고 파이프라인의 각 수준에서 소요된 시간의 변화를 파악하세요.

파이프라인을 클릭하면 {{< ui >}}Pipeline Executions{{< /ui >}} 섹션에 나열된 개별 파이프라인 실행에 액세스할 수 있습니다. 파이프라인 실행을 클릭하면 {{< ui >}}Trace{{< /ui >}} 탭에서 플레임 차트나 스팬 목록을 볼 수 있습니다. 

{{< img src="/getting_started/ci_visibility/executions.png" alt="Staging Build and Test 파이프라인에 대해 플레임 차트로 시각화된 파이프라인 실행 결과" style="width:100%" >}}

파이프라인의 병목 현상을 식별하고 실행 시간 비율이 가장 큰 것부터 작은 것 순으로 정렬된 개별 노드를 검토할 수 있습니다. 

Test Optimization을 설정한 후에는 파이프라인 실행의 사이드 패널에 있는 {{< ui >}}Test Runs{{< /ui >}} 탭에서 테스트 상태(Failed, New Flaky, Passed 또는 Skipped)를 포함하여 CI 파이프라인에서 실행된 테스트에 대한 정보에 액세스할 수 있습니다. 자세한 내용은 [불안정한 테스트 관리 설명서][10]를 참조하세요.

파이프라인 실행의 사이드 패널에 있는 {{< ui >}}Logs{{< /ui >}} 탭에서 클라우드 및 자체 호스팅 러너 전반의 파이프라인 또는 작업 로그에 액세스하고 러너에 대한 정보를 확인할 수 있습니다.

[지원되는 공급자][11]를 사용하는 경우 인프라 메트릭과 GitLab 작업 간의 상관관계를 분석하고 GitLab 작업의 호스트, 시스템, 호스트 태그 및 호스트 메트릭 정보에 액세스할 수 있습니다. 자세한 내용은 [Datadog에서 Infrastructure 메트릭과 GitLab 작업의 상관관계 분석하기][12]를 참조하세요.

## Datadog으로 파이프라인 이벤트 전송 {#send-pipeline-events-to-datadog}

다른 파이프라인 공급자 및 사용자 지정 파이프라인의 경우 [CI Visibility Pipelines API][16]를 사용하여 프로그래밍 방식으로 Datadog에 파이프라인 이벤트를 전송할 수 있습니다. 자세한 내용은 [파이프라인 데이터 모델 및 실행 유형][13]을 참조하세요.

파이프라인 실행을 트리거한 커밋의 Git 정보(리포지토리 URL, 커밋 SHA 및 작성자 이메일)를 요청에 포함하세요.

## CI 파이프라인 모니터 생성 {#create-a-ci-pipeline-monitor}

[CI 모니터][14]를 사용하여 CI 파이프라인에서 오류가 발생하거나 지속 시간 임계값을 초과할 때 조직 내 관련 팀에 파이프라인 상태 및 성능 저하를 경고할 수 있습니다.

{{< img src="/getting_started/ci_visibility/avg_duration_monitor.png" alt="지난 하루 동안 Test and Deploy Cart 파이프라인의 평균 지속 시간이 5분을 초과할 때 경보가 트리거되도록 구성된 CI 파이프라인 모니터" style="width:100%" >}}

지난 하루 동안의 평균 지속 시간이 5분 임계값을 초과할 때 CI 파이프라인에 대해 경고하는 모니터를 설정하려면.

1. [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}}][15]로 이동하여 {{< ui >}}CI{{< /ui >}}을 선택합니다. 
1. 시작하려면 CI 파이프라인에 일반적으로 사용되는 모니터 유형(예: 파이프라인이 너무 오래 실행될 때 경보를 트리거하는 {{< ui >}}Long Running Pipeline{{< /ui >}} 또는 작업 실패 시 경보를 트리거하는 {{< ui >}}Failed Job{{< /ui >}})을 선택하거나 직접 검색 쿼리를 사용자 지정합니다. 이 예제에서는 `@ci.pipeline.name:test_and_deploy_cart`을 입력하고 `Duration (@duration)`의 평균을 선택합니다.
1. {{< ui >}}Evaluate the query over the{{< /ui >}} 섹션에서 {{< ui >}}last 1 day{{< /ui >}}을 선택합니다. 
1. 평가된 값이 임계값 {{< ui >}}above{{< /ui >}}일 때 경보가 트리거되도록 조건을 설정하고, `Alert threshold > 300000000000`와 같이 경보 또는 경고 임계값을 지정합니다.
1. {{< ui >}}Configure notifications and automations{{< /ui >}} 섹션에서 모니터의 알림 설정을 구성합니다.
1. 모니터에 대한 권한을 설정합니다.
1. {{< ui >}}Create{{< /ui >}}를 클릭합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
[2]: /ko/continuous_integration/pipelines/custom_commands/
[3]: /ko/continuous_integration/pipelines/custom_tags_and_measures/
[4]: /ko/continuous_integration/pipelines/?tab=githubactions#terminology
[5]: /ko/dashboards/
[6]: https://app.datadoghq.com/dash/integration/30516/ci-visibility---pipelines-dashboard
[7]: https://app.datadoghq.com/ci/pipelines
[8]: /ko/continuous_integration/search/
[9]: /ko/continuous_integration/explorer
[10]: /ko/tests/flaky_test_management/
[11]: /ko/continuous_integration/pipelines/?tab=githubactions#supported-features
[12]: /ko/continuous_integration/guides/infrastructure_metrics_with_gitlab/
[13]: /ko/continuous_integration/guides/pipeline_data_model/
[14]: /ko/monitors/types/ci/?tab=pipelines
[15]: https://app.datadoghq.com/monitors/create
[16]: /ko/api/latest/ci-visibility-pipelines/