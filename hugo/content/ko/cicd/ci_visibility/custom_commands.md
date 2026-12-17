---
aliases:
- /ko/continuous_integration/setup_pipelines/custom_commands
- /ko/continuous_integration/pipelines/custom_commands/
further_reading:
- link: /continuous_integration/pipelines/custom_commands/
  tag: 설명서
  text: CI Visibility 문제 해결
title: 파이프라인 트레이스에 사용자 지정 명령 추가
---
사용자 지정 명령은 CI 파이프라인에서 개별 명령을 트레이스하는 방법을 제공하여, 작업에 포함될 수 있는 설정 또는 해제 작업(예: Docker 이미지 다운로드 또는 Kubernetes 기반 인프라에서 사용 가능한 노드 대기)을 고려하지 않고 명령이 수행되는 시간을 측정할 수 있게 합니다. 이 스팬은 파이프라인 트레이스의 일부로 나타납니다.

{{< img src="ci/ci-custom-spans.png" alt="사용자 지정 명령이 포함된 단일 파이프라인에 대한 세부 정보" style="width:100%;">}}

## 호환성 {#compatibility}

사용자 지정 명령은 다음 CI 공급자에서 작동합니다.

- GitHub.com(SaaS, datadog-ci CLI >= 2.40 사용).
- GitLab(SaaS 또는 자체 호스팅 >= 14.1, datadog-ci CLI >= 2.40 사용).
- Jenkins(Datadog 플러그인 >= v3.2.0 사용)
- CircleCI
- Azure DevOps Pipelines with datadog-ci CLI >= 2.40.
- AWS Codepipeline(datadog-ci CLI >= 2.40 사용). AWS Codepipeline에서 사용자 지정 명령을 설정하려면 [사용자 지정 명령 추가][6]의 안내를 따르세요.
- Buildkite with datadog-ci CLI >= 2.40.

## Datadog CI CLI 설치 {#install-the-datadog-ci-cli}

`npm`을 사용하여 [`datadog-ci`][1](>=v0.17.0) CLI를 전역으로 설치하세요.

{{< code-block lang="shell" >}}
npm install -g @datadog/datadog-ci
{{< /code-block >}}

<div class="alert alert-info">대체 설치 옵션은 datadog-ci 리포지토리의 <a href="https://github.com/DataDog/datadog-ci?tab=readme-ov-file#more-ways-to-install-the-cli">CLI 설치 방법 더 보기</a>를 참조하세요.</div>

## 명령줄 트레이스 {#trace-a-command-line}

명령줄을 트레이스하려면 다음을 실행하세요.

{{< code-block lang="shell" >}}
datadog-ci trace [--name <name>] -- <command>
{{< /code-block >}}

`DATADOG_API_KEY` 환경 변수에 유효한 [Datadog API 키][2]를 지정하세요. 예를 들면 다음과 같습니다.

{{< site-region region="us,us3,eu,ap1,ap2,uk1" >}}
<pre>
<code>
DATADOG_API_KEY=&lt;key&gt; DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci trace \
--name "Greet" \
-- \
echo "Hello World"
</code>
</pre>
{{< /site-region >}}
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">CI Visibility는 선택한 사이트에서 사용할 수 없습니다({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

### 구성 설정 {#configuration-settings}

이 옵션들은 `datadog-ci trace` 명령에 사용할 수 있습니다.

`--name`
: 사용자 지정 명령의 표시 이름입니다.<br/>
**기본값**: `<command>`<br/>과 동일한 값
**예시**: `Wait for DB to be reachable`

`--tags`
: 사용자 지정 명령에 첨부할 `key:value` 형식의 키-값 쌍(`--tags` 매개변수는 여러 번 지정할 수 있음). `DD_TAGS`을 사용하여 태그를 지정할 때는 쉼표로 구분하세요(예: `team:backend,priority:high`).<br/>
**환경 변수**: `DD_TAGS`<br/>
**기본값**: (없음)<br/>
**예시**: `team:backend`<br/>
**참고**: `--tags`을 사용하여 지정한 태그와 `DD_TAGS` 환경 변수로 지정한 태그가 병합됩니다. `--tags` 및 `DD_TAGS` 모두에 동일한 키가 나타나는 경우, 환경 변수 `DD_TAGS`의 값이 우선합니다.

`--measures`
: 사용자 지정 명령에 숫자 값으로 첨부할 `key:value` 형식의 키-값 쌍(`--measures` 매개변수는 여러 번 지정할 수 있음).<br/>
_(Requires datadog-ci >=v2.35.0)_ <br/>
**기본값**: (없음)<br/>
**예시**: `size:1024`<br/>

`--no-fail`
: 지원되지 않는 CI 공급자에서 실행되더라도 datadog-ci가 실패하지 않도록 방지합니다. 이 경우 명령은 실행되지만 Datadog에는 아무것도 보고되지 않습니다.<br/>
**기본값**: `false`

`--dry-run`
: datadog-ci가 사용자 지정 스팬을 Datadog으로 보내지 못하도록 방지합니다. 다른 모든 검사는 수행됩니다.<br/>
**기본값**: `false`

위치 인수
: 실행 및 추적되는 명령입니다.

지원되는 환경 변수는 다음과 같습니다.

`DATADOG_API_KEY` (필수)
: 요청을 인증하는 데 사용되는 [Datadog API 키][2]입니다.<br/>
**기본값**: (없음)

{{< site-region region="us3,us5,eu,ap1,ap2,uk1" >}}
또한 선택한 Datadog 사이트를 사용하도록 구성하세요({{< region-param key="dd_site_name" >}}):

`DATADOG_SITE`
: 결과를 업로드할 Datadog 사이트입니다.<br/>
**기본값**: `datadoghq.com`<br/>
**선택된 사이트**: {{< region-param key="dd_site" code="true" >}}
{{< /site-region >}}

## 명령 블록 추적 {#trace-a-command-block}

시작 및 종료 타임스탬프(또는 지속 시간)를 수동으로 지정하여 여러 명령줄을 한 번에 추적할 수 있습니다.

{{< code-block lang="shell" >}}
datadog-ci trace span [--name <name>] [--start-time <timestamp-ms>] [--end-time <timestamp-ms>] # [--duration <duration-ms>] can be used instead of start / end time
{{< /code-block >}}

`DATADOG_API_KEY` 환경 변수에 유효한 [Datadog API 키][2]를 지정하세요. 예를 들면 다음과 같습니다.

{{< site-region region="us,us3,eu,ap1,ap2,uk1" >}}
<pre>
<code>
DATADOG_API_KEY=&lt;key&gt; DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci trace span \
--name "Build Step" \
--duration 10000
</code>
</pre>
{{< /site-region >}}
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">CI Visibility는 선택한 사이트에서 사용할 수 없습니다({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

### 구성 설정 {#configuration-settings-1}

이 옵션들은 `datadog-ci trace span` 명령에 사용할 수 있습니다.

`--name`
: 사용자 지정 스팬의 표시 이름입니다.<br/>
**예시**: `Build Step`

`--start-time`
: 스팬의 시작 시간을 나타내는 UNIX 에포크 이후의 밀리초 단위 타임스탬프입니다.<br/>
**참고**: `--start-time` 및 `--end-time`을 사용하거나 `--duration`를 사용하여 시작 및 종료 시간을 지정하는 두 가지 방법이 있습니다.

`--end-time`
: 스팬의 종료 시간을 나타내는 UNIX 에포크 이후의 밀리초 단위 타임스탬프입니다.<br/>
**참고**: `--start-time` 및 `--end-time`을 사용하거나 `--duration`를 사용하여 시작 및 종료 시간을 지정하는 두 가지 방법이 있습니다.

`--duration`
: 밀리초 단위의 지속 시간입니다. 이를 사용하면 종료 시간은 이 명령을 실행할 때의 현재 시간이 됩니다.<br/>
**참고**: `--start-time` 및 `--end-time`을 사용하거나 `--duration`를 사용하여 시작 및 종료 시간을 지정하는 두 가지 방법이 있습니다.

`--tags`
: 사용자 지정 스팬에 첨부할 `key:value` 형식의 키-값 쌍입니다(`--tags` 매개변수는 여러 번 지정할 수 있습니다). `DD_TAGS`을 사용하여 태그를 지정할 때는 쉼표로 구분하세요(예: `team:backend,priority:high`).<br/>
**환경 변수**: `DD_TAGS`<br/>
**기본값**: (없음)<br/>
**예시**: `team:backend`<br/>
**참고**: `--tags`를 사용하여 지정한 태그와 `DD_TAGS` 환경 변수를 통해 지정한 태그가 병합됩니다. `--tags`와 `DD_TAGS` 모두에 동일한 키가 나타나면 환경 변수 `DD_TAGS`의 값이 우선합니다.

`--measures`
: 사용자 지정 스팬에 숫자 값으로 첨부할 `key:value` 형식의 키-값 쌍(`--measures` 매개변수는 여러 번 지정할 수 있음).<br/>
_(Requires datadog-ci >=v2.35.0)_ <br/>
**기본값**: (없음)<br/>
**예시**: `size:1024`<br/>

`--dry-run`
: datadog-ci가 사용자 지정 스팬을 Datadog으로 보내지 못하도록 방지합니다. 다른 모든 검사가 수행됩니다.<br/>
**기본값**: `false`

지원되는 환경 변수는 다음과 같습니다.

`DATADOG_API_KEY` (필수)
: 요청을 인증하는 데 사용되는 [Datadog API 키][2].<br/>
**기본값**: (없음)

{{< site-region region="us3,us5,eu,ap1,ap2,uk1" >}}
또한 선택한 Datadog 사이트를 사용하도록 구성하세요({{< region-param key="dd_site_name" >}}):

`DATADOG_SITE`
: 결과를 업로드할 Datadog 사이트입니다.<br/>
**기본값**: `datadoghq.com`<br/>
**선택된 사이트**: {{< region-param key="dd_site" code="true" >}}
{{< /site-region >}}

## 문제 해결 {#troubleshooting}

### 페이로드 너무 큼 {#payload-too-large}
크기 제한은 약 `4MB`입니다. 이 오류의 가장 일반적인 원인은 매우 큰 태그입니다.
`--dry-run` 옵션을 사용하여 Datadog에 전송하기 전에 추적된 명령의 내용을 확인합니다.

### Datadog에 표시되지 않는 GitHub Actions 사용자 지정 명령 {#github-actions-custom-commands-not-appearing-in-datadog}

이전 버전의 datadog-ci CLI에는 추가 설정이 필요할 수 있습니다.

{{% collapse-content title="datadog-ci 4.1.1 이전 버전의 경우" level="h4" expanded=false %}}

`datadog-ci` 버전 `2.29.0`~`4.1.0`을 사용 중이고 작업 이름이 워크플로 구성 파일에 정의된 항목(GitHub [작업 ID][3])과 일치하지 않는 경우, `DD_GITHUB_JOB_NAME` 환경 변수를 노출하여 작업 이름을 가리키도록 해야 합니다. 예를 들면 다음과 같습니다.

1. [이름 속성][4]을 사용해 작업 이름을 변경하는 경우.
    ```yaml
    jobs:
      build:
        name: My build job name
        env:
          DD_GITHUB_JOB_NAME: My build job name
        steps:
        - run: datadog-ci trace ...
    ```
2. [매트릭스 전략][5]을 사용하는 경우, GitHub는 작업 이름 끝에 매트릭스 값을 괄호 안에 추가하여 여러 작업 이름을 생성합니다. 따라서 `DD_GITHUB_JOB_NAME` 환경 변수는 매트릭스 값에 따라 달라져야 합니다.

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
        - run: datadog-ci trace ...
    ```

{{% /collapse-content %}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.npmjs.com/package/@datadog/datadog-ci
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions#jobsjob_id
[4]: https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions#name
[5]: https://docs.github.com/en/actions/using-jobs/using-a-matrix-for-your-jobs#using-a-matrix-strategy
[6]: /ko/continuous_integration/pipelines/awscodepipeline/#add-the-pipeline-execution-id-as-an-environment-variable