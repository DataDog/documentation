---
aliases:
- /ko/continuous_integration/troubleshooting/
further_reading:
- link: /continuous_integration/tests
  tag: 설명서
  text: CI 테스트 모니터링 방법 알아보기
- link: /continuous_integration/pipelines
  tag: 설명서
  text: CI 파이프라인 모니터링 방법 알아보기
- link: /tests/test_impact_analysis
  tag: 설명서
  text: Test Impact Analysis 알아보기
title: CI Visibility 문제 해결
---
## 개요 {#overview}

이 페이지는 CI Visibility 관련 문제를 해결하는 데 도움이 되는 정보를 제공합니다. 추가 지원이 필요하면 [Datadog 지원][2]에 문의하세요.

## Jenkins 인스턴스가 계측되었지만 Datadog에 데이터가 표시되지 않음 {#your-jenkins-instance-is-instrumented-but-datadog-isnt-showing-any-data}

1. 최소 하나의 파이프라인 실행이 완료되었는지 확인하세요. 파이프라인 실행 정보는 파이프라인이 완료된 후에만 전송됩니다.
2. Datadog Agent 호스트가 올바르게 구성되어 있고 Datadog 플러그인에서 연결할 수 있는지 확인하세요. Jenkins 플러그인 구성 UI에서 {{< ui >}}Check connectivity with the Datadog Agent{{< /ui >}} 버튼을 클릭하여 연결을 테스트할 수 있습니다.
3. Jenkins 로그에서 오류가 있는지 확인하세요. [`logging.properties` 파일을 생성][1]하고 `org.datadog.level = ALL` 줄을 추가하여 Datadog 플러그인의 디버그 수준 로그를 활성화할 수 있습니다.

## 파이프라인을 찾을 수 없음 {#pipeline-not-found}

[`running` 파이프라인을 지원하지 않는 CI 공급자][15]의 경우 진행 중인 파이프라인에서 들어오는 불완전한 데이터를 클릭하면 '파이프라인을 찾을 수 없음' 메시지가 표시됩니다. 스테이지, 작업 또는 사용자 지정 명령에 대한 데이터가 점진적으로 수신됩니다. 파이프라인이 완료될 때까지 기다린 후 다시 시도하세요.

## Pipelines 페이지에 파이프라인이 누락됨 {#missing-pipelines-on-the-pipelines-page}

파이프라인 페이지에는 Git 정보가 없는 파이프라인이나 Git 리포지토리의 기본 브랜치에 속하는 Git 정보가 있는 파이프라인만 표시됩니다.

## 요약 테이블에 스테이지 또는 작업이 누락됨 {#missing-stages-or-jobs-in-summary-tables}

{{< ui >}}Pipeline Details{{< /ui >}} 페이지에 스테이지나 작업이 누락된 것은 잘못된 구성 때문일 수 있습니다. 스테이지 또는 작업 실행에 저장된 파이프라인 이름이 상위 파이프라인의 **동일한** 이름과 일치하는지 확인하세요. 사용자 지정 파이프라인을 사용하는 경우 [공용 API 엔드포인트 사양][15]을 참조하세요.

## Gitlab 파이프라인에서 누락된 변수 {#missing-variables-in-gitlab-pipelines}

[Gitlab의 사용자 정의 변수][16]는 CI Visibility의 `@ci.parameters` 필드에 보고되어야 합니다. 그러나 이 정보는 다운스트림 파이프라인과 같은 일부 경우에만 존재하며, Gitlab이 Datadog에 [항상 이 정보를 보고하지는 않기][17] 때문에 나머지 경우에는 누락될 수 있습니다.

## 실행 중인 파이프라인의 제한 사항 {#limitations-on-running-pipelines}

### CI 공급자가 보장하지 않는 웹훅 이벤트 전달 {#delivery-of-webhook-events-is-not-guaranteed-by-ci-providers}

실행 중인 파이프라인에 대한 지원은 CI 공급자가 전송하는 실행 상태 데이터에 의존합니다. 이 데이터를 사용할 수 없는 경우, Datadog에서 `Running`로 표시된 실행은 이미 완료되었을 수 있습니다.

### 파이프라인 실행의 최대 지속 시간 {#maximum-duration-for-a-pipeline-execution}

파이프라인 실행은 최대 3일 동안 `Running` 상태를 유지할 수 있습니다. 그 시간이 지난 후에도 계속 실행 중이면 해당 파이프라인 실행은 CI Visibility에 나타나지 않습니다. 파이프라인 실행이 3일 후에 완료되면, 완료된 파이프라인 실행은 해당 최종 상태(`Success`, `Error`, `Canceled`, `Skipped`)와 정확한 지속 시간으로 CI Visibility에 나타납니다.

## 실행 중인 작업의 제한 사항 {#limitations-on-running-jobs}

아직 실행을 시작하지 않은 작업은 러너가 작업을 가져올 때까지 CI Visibility에 실행 중인 작업으로 나타나지 않습니다. 여기에는 `Pending`, `Queued` 또는 `Manual` 상태의 작업이 포함됩니다. 예를 들어, 트리거가 필요한 GitLab 수동 작업은 트리거되고 러너가 실행을 시작할 때까지 CI Visibility에 표시되지 않습니다.

## 파이프라인에서 완료된 작업의 제한 사항 {#limitations-on-finished-jobs-from-pipelines}

작업 데이터는 완료 후 3일 이내에 처리되어야 합니다. 파이프라인에 파이프라인이 수신되기 3일 이상 전에 완료된 작업이 포함된 경우, 해당 작업은 처리되지 않으며 CI Visibility에 나타나지 않습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.jenkins.io/doc/book/system-administration/viewing-logs/
[2]: /ko/help/
[3]: /ko/continuous_integration/tests/
[4]: https://app.datadoghq.com/ci/test-runs
[5]: https://app.datadoghq.com/ci/test-services
[6]: /ko/tracing/troubleshooting/tracer_debug_logs
[7]: /ko/continuous_integration/tests/containers/
[8]: /ko/continuous_integration/tests/junit_upload/?tabs=linux#collecting-environment-configuration-metadata
[9]: https://app.datadoghq.com/source-code/repositories
[10]: /ko/tests/test_impact_analysis
[11]: https://developer.harness.io/kb/continuous-integration/articles/using_git_credentials_from_codebase_connector_in_ci_pipelines_run_step/
[12]: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/working-with-forks/syncing-a-fork#syncing-a-fork-branch-from-the-web-ui
[13]: /ko/api/latest/ci-visibility-pipelines/#send-pipeline-event
[14]: /ko/continuous_integration/tests/#supported-features
[15]: /ko/continuous_integration/pipelines/#supported-features
[16]: https://docs.gitlab.com/ee/ci/variables/#define-a-cicd-variable-in-the-gitlab-ciyml-file
[17]: https://gitlab.com/gitlab-org/gitlab/-/issues/29539