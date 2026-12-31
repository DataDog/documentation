---
aliases:
- /ko/continuous_integration/pipelines/custom_tags_and_metrics
- /ko/continuous_integration/setup_pipelines/custom_tags_and_metrics
- /ko/continuous_integration/pipelines/custom_tags_and_measures/
further_reading:
- link: /continuous_integration/troubleshooting/
  tag: 설명서
  text: CI Visibility 문제 해결
- link: https://www.datadoghq.com/blog/configure-pipeline-alerts-with-ci-monitors/
  tag: 블로그
  text: Datadog CI 모니터로 파이프라인 알림 구성하기
title: 파이프라인 트레이스에 사용자 지정 태그 및 측정값 추가
---
## 개요 {#overview}

[CI Pipeline Visibility][11]에서 사용자 지정 태그 및 측정값 명령을 사용하여 파이프라인 트레이스에 사용자 정의 텍스트 및 숫자 태그를 추가하세요. [`datadog-ci` NPM 패키지][1]를 사용하여 파이프라인, 작업, 스테이지 또는 스텝 스팬에 사용자 지정 태그나 측정값을 추가할 수 있습니다. 이러한 사용자 지정 태그 및 측정값에서 패싯(문자열 값 태그) 또는 측정값(숫자 값 태그)을 생성할 수 있습니다.

[CI Visibility Explorer][10]에서 패싯과 측정값을 사용하여 파이프라인을 필터링하거나, 시각화를 생성하거나, 모니터를 생성할 수 있습니다.

### 호환성 {#compatibility}

사용자 지정 태그 및 측정값은 다음 CI 공급자와 함께 작동합니다.

- Buildkite
- CircleCI
- GitLab (SaaS 또는 자체 호스팅 >= 14.1)
- GitHub (SaaS 또는 GitHub Enterprise Server (GHES) >= 3.5.0)
- Jenkins: Jenkins의 경우 [이 지침][5]에 따라 파이프라인에 사용자 지정 태그를 설정하세요.
- Azure DevOps Pipelines

## Datadog CI CLI 설치 {#install-the-datadog-ci-cli}

`npm`를 사용하여 [`datadog-ci`][1] (>=v1.15.0) CLI를 전역으로 설치하세요.

```shell
npm install -g @datadog/datadog-ci
```

<div class="alert alert-info">대체 설치 옵션은 datadog-ci 리포지토리의 <a href="https://github.com/DataDog/datadog-ci?tab=readme-ov-file#more-ways-to-install-the-cli">More ways to install the CLI</a>를 참조하세요.</div>

## 파이프라인 트레이스에 태그 추가 {#add-tags-to-pipeline-traces}

태그는 파이프라인, 작업, 스테이지 또는 스텝 스팬에 추가할 수 있습니다.

이를 수행하려면 `tag` 명령을 실행하세요.

```shell
DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci tag [--level <pipeline|job|stage|step>] [--tags <tag1>] [--tags <tag2>] ...
```

환경 변수 `DATADOG_API_KEY`을 사용하여 유효한 [Datadog API 키][3]를 지정하고, 환경 변수 `DATADOG_SITE`를 사용하여 [Datadog 사이트][12]를 지정해야 합니다.

다음 예제는 파이프라인 스팬에 `team` 및 `service` 태그를 추가합니다.

```shell
DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci tag --level pipeline --tags team:backend --tags service:processor
```

다음 예제는 현재 작업의 스팬에 `go.version` 태그를 추가합니다.

```shell
DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci tag --level job --tags "go.version:`go version`"
```

태그에서 패싯을 만들려면 [파이프라인 실행 페이지][4]의 태그 이름 옆에 있는 톱니바퀴 아이콘을 클릭하고 **Create Facet**을 클릭합니다.

{{< img src="ci/custom-tags-create-facet.mp4" alt="사용자 지정 태그에 대한 패싯 생성" style="width:100%;" video="true">}}

## 파이프라인 트레이스에 측정값 추가 {#add-measures-to-pipeline-traces}

파이프라인, 작업, 스테이지 또는 스텝 스팬에 숫자 태그를 추가하려면 `measure` 명령을 실행합니다.

```shell
DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci measure [--level <pipeline|job|stage|step>] [--measures <measure1>] [--measures <measure2>]...
```

환경 변수 `DATADOG_API_KEY`을 사용하여 유효한 [Datadog API 키][3]를 지정하고, 환경 변수 `DATADOG_SITE`를 사용하여 [Datadog 사이트][12]를 지정해야 합니다.

다음 예제는 파이프라인 스팬에 `error_rate` 및 `size` 측정값을 추가합니다.

```shell
DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci measure --level pipeline --measures "error_rate:0.56" --measures "size:2327"
```

다음 예제는 현재 실행 중인 작업의 스팬에 `binary.size` 측정값을 추가합니다.

```shell
DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci measure --level job --measures "binary.size:`ls -l dst/binary | awk '{print \$5}' | tr -d '\n'`"
```

측정값을 만들려면 [파이프라인 실행 페이지][4]의 측정값 이름 옆에 있는 톱니바퀴 아이콘을 클릭하고 **Create Measure**를 클릭합니다.

## 문제 해결 {#troubleshooting}

### 제한 사항 {#limitations}

- 파이프라인이나 작업에 추가할 수 있는 태그의 최대 개수는 100개입니다.
- 파이프라인이나 작업에 추가할 수 있는 측정값의 최대 개수는 100개입니다.
- 태그 또는 측정값의 최대 길이는 300자 (키 + 값)입니다.

### Datadog에 표시되지 않는 GitHub Actions 사용자 지정 명령 {#github-actions-custom-commands-not-appearing-in-datadog}

이전 버전의 datadog-ci CLI에는 추가 설정이 필요할 수 있습니다.

{{% collapse-content title="GitHub Actions의 datadog-ci 4.1.1 이전 버전" level="h4" expanded=false %}}

`datadog-ci` 버전 `2.29.0`~`4.1.0`을 사용 중이고 작업 이름이 워크플로 구성 파일에 정의된 항목(GitHub [작업 ID][7])과 일치하지 않는 경우, `DD_GITHUB_JOB_NAME` 환경 변수를 노출하여 작업 이름을 가리키도록 해야 합니다. 예를 들면 다음과 같습니다.

1. [이름 속성][8]을 사용하여 작업 이름을 변경하는 경우입니다.
    ```yaml
    jobs:
      build:
        name: My build job name
        env:
          DD_GITHUB_JOB_NAME: My build job name
        steps:
        - run: datadog-ci tag ...
    ```
2. [매트릭스 전략][9]을 사용하는 경우, GitHub는 작업 이름 끝에 매트릭스 값을 괄호로 묶어 추가하여 여러 작업 이름을 생성합니다. 따라서 `DD_GITHUB_JOB_NAME` 환경 변수는 매트릭스 값에 따라 달라져야 합니다.

    ```yaml
    jobs:
      build:
        strategy:
          matrix:
            version: [1, 2]
            os: [linux, macos]
        env:
          DD_GITHUB_JOB_NAME: build (${{ matrix.version }}, ${{ matrix.os }})
        steps:
        - run: datadog-ci tag ...
    ```

{{% /collapse-content %}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.npmjs.com/package/@datadog/datadog-ci
[2]: https://github.com/datadog/datadog-ci#standalone-binary-beta
[3]: https://app.datadoghq.com/organization-settings/api-keys
[4]: https://app.datadoghq.com/ci/pipeline-executions
[5]: /ko/continuous_integration/pipelines/jenkins?tab=usingui#setting-custom-tags-for-your-pipelines
[6]: /ko/continuous_integration/pipelines/custom_tags_and_measures/?tab=linux#add-tags-and-measures-to-github-jobs
[7]: https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions#jobsjob_id
[8]: https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions#name
[9]: https://docs.github.com/en/actions/using-jobs/using-a-matrix-for-your-jobs#using-a-matrix-strategy
[10]: /ko/continuous_integration/explorer
[11]: /ko/continuous_integration/pipelines/
[12]: /ko/getting_started/site/