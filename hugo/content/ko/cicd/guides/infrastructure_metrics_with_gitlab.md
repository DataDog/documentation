---
aliases:
- /ko/continuous_integration/guides/infrastructure_metrics_with_gitlab/
description: GitLab Autoscale 작업 실행과 인프라 메트릭을 상호 연관시키는 방법을 알아보세요.
further_reading:
- link: /continuous_integration/pipelines/gitlab
  tag: 설명서
  text: GitLab 파이프라인에서 CI Visibility 설정
- link: /continuous_integration/search/#pipeline-details-and-executions
  tag: 설명서
  text: 파이프라인 실행 검색 및 관리 방법 알아보기
title: Datadog에서 인프라 메트릭을 GitLab 작업과 상호 연관시키기
---
<div class="alert alert-info">이 방법은 'Instance' 또는 'Docker Autoscaler' 실행기를 사용하는 러너에만 적용됩니다.</div>

## 개요 {#overview}

[CI Visibility Explorer][9]에서 GitLab 작업을 클릭하면 호스트, 시스템, 호스트 태그, 호스트 메트릭 등에 대한 정보가 포함된 **Infrastructure** 탭에 액세스할 수 있습니다.

{{< img src="continuous_integration/infrastructure_tab.png" alt="호스트와 해당 시스템에 대한 정보 및 CPU 사용량과 로드 평균 같은 호스트 메트릭을 표시하는 Infrastructure 탭입니다." style="width:100%;">}}

이 가이드에서는 GitLab 'Instance' 또는 'Docker Autoscaler' 실행기와 [CI Visibility][1]를 사용하는 경우 인프라 메트릭을 GitLab 작업과 상호 연관시키는 방법을 설명합니다.

## 전제 조건 {#prerequisites}

Datadog Agent는 GitLab 작업이 실행될 가상 머신(VM)에 설치되어 있어야 합니다. 여기는 [GitLab 인스턴스][2]나 [Docker Autoscaler][3] 실행기가 실행되는 곳이 아니라, fleeting 플러그인으로 생성된 VM입니다.

## 인스턴스의 Datadog Agent 설치 확인{#ensure-that-the-datadog-agent-is-installed-in-your-instances}

[AWS Autoscaling Group][4]을 사용하는 경우, 템플릿에 구성된 머신 이미지가 [Datadog Agent][5]와 함께 시작되도록 해야 합니다.

이 단계를 성공적으로 수행했는지 테스트하려면 작업을 실행하고 [Infrastructure List 페이지][6]에 호스트가 나타나는지 확인하세요.

AWS를 사용하는 경우 호스트 이름이 `“i-xxxxx”` 형식인지 확인하세요. 그렇지 않은 경우 인스턴스가 IMDSv1과 호환되는지 확인해야 합니다. 자세한 내용은 [공식 AWS 문서][7]를 참조하세요.

AWS Autoscaling Group의 템플릿 내에서 이를 설정할 수 있습니다. Datadog Agent는 메타데이터 서비스 엔드포인트를 사용하여 호스트 이름을 확인합니다.

## GitLab 작업에 대한 CI Visibility 및 로그 수집 설정{#set-up-ci-visibility-and-log-collection-for-your-gitlab-jobs}

GitLab 작업에 대한 CI Visibility 설정 지침은 [GitLab 파이프라인에서 Pipeline Visibility 설정][1]을 참조하세요.

설정을 성공적으로 완료했는지 테스트하려면 GitLab 파이프라인을 실행해 보고 [**Executions** 페이지][8]에 표시되는지 확인할 수 있습니다.

작업 로그 수집을 활성화해야 합니다. 파이프라인 실행의 Logs 탭을 클릭하여 Datadog이 로그를 올바르게 수신하고 있는지 확인할 수 있습니다. GitLab 작업 로그가 인덱싱되고 `Instance <hostname> connected` 형식의 메시지가 포함되어 있는지 확인하세요. Infrastructure 탭을 보려면 사용자에게 [로그 읽기 권한][11]도 필요합니다. GitLab 작업 로그에는 [Log Indexes][10] 필터에서 사용할 수 있는 `datadog.product:cipipeline` 및 `source:gitlab` 태그가 포함되어 있습니다.

이 단계를 완료하면 GitLab 작업이 인프라 메트릭과 연관될 것입니다. 서로 다른 작업이 서로 다른 호스트에서 실행될 수 있으므로 상관 관계는 파이프라인이 아닌 작업 단위로 지정됩니다. **Infrastructure** 탭은 작업이 완료되고 Datadog이 해당 작업에 대한 로그를 수신한 후에 나타납니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/continuous_integration/pipelines/gitlab
[2]: https://docs.gitlab.com/runner/executors/instance.html
[3]: https://docs.gitlab.com/runner/executors/docker_autoscaler.html
[4]: https://docs.aws.amazon.com/autoscaling/ec2/userguide/auto-scaling-groups.html
[5]: /ko/agent/
[6]: https://app.datadoghq.com/infrastructure
[7]: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html
[8]: https://app.datadoghq.com/ci/pipeline-executions
[9]: /ko/continuous_integration/explorer/?tab=pipelineexecutions
[10]: /ko/logs/indexes/
[11]: /ko/logs/guide/logs-rbac/