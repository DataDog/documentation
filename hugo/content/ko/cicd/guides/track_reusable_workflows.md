---
aliases:
- /ko/continuous_integration/guides/track_reusable_workflows/
description: 조직 전체에서 GitHub 재사용 가능 워크플로의 어떤 버전과 참조가 사용되는지 추적하기 위해 사용자 지정 태그를 사용하는
  방법을 알아보세요.
further_reading:
- link: /continuous_integration/pipelines/custom_tags_and_measures/
  tag: 설명서
  text: 파이프라인 추적에 사용자 지정 태그 및 측정값 추가
- link: /continuous_integration/pipelines/github/
  tag: 설명서
  text: GitHub Actions용 CI Visibility 설정하기
- link: /continuous_integration/explorer/
  tag: 설명서
  text: CI Visibility Explorer
- link: https://docs.github.com/en/actions/sharing-automations/reusing-workflows
  tag: 외부
  text: GitHub 재사용 가능 워크플로 관련 문서
title: 사용자 지정 태그로 GitHub 재사용 가능한 워크플로 사용량 추적하기
---
## 개요 {#overview}

[GitHub 재사용 가능 워크플로][1]를 사용하면 조직이 다른 리포지토리에서 호출되는 공유 워크플로 파일로 CI/CD 논리를 중앙 집중화할 수 있습니다. 사용량이 증가함에 따라 어떤 리포지토리가 재사용 가능 워크플로의 특정 버전을 사용하는지 또는 호출자가 오래된 참조에 고정되어 있는지 추적하기가 어려워집니다.

CI Visibility는 재사용 가능 워크플로 메타데이터(버전, 참조 또는 소스 리포지토리 등)를 자동으로 추출하지 않습니다. 그러나 [사용자 지정 태그][2]를 사용하여 이 정보를 파이프라인 및 작업 스팬에 첨부하면 조직 전체의 재사용 가능 워크플로 사용량을 추적하기 위한 대시보드, 모니터 및 쿼리를 구축할 수 있습니다.

## 전제 조건 {#prerequisites}

- [GitHub Actions용 CI Visibility][3]가 설정되어 Datadog으로 파이프라인 데이터를 전송하고 있습니다.
- [`datadog-ci` CLI][4] (>=v1.15.0)를 워크플로에서 사용할 수 있습니다. 단계로 설치하거나 `npx`을 사용하면 됩니다.
- 유효한 [Datadog API 키][5]가 GitHub Actions 비밀(예: `DD_API_KEY`)으로 저장되어 있습니다.

## 호출된 워크플로 에서 재사용 가능 워크플로 태그 추가{#add-reusable-workflow-tags-from-the-called-workflow}

재사용 가능 워크플로 메타데이터에 태그를 지정하는 가장 안정적인 방법은 _재사용 가능 워크플로 자체 내부에_ 태그 지정 단계를 추가하는 것이며, 이렇게 하면 모든 호출자가 자동으로 태그를 가져옵니다.

GitHub Actions [`job` 컨텍스트][6]는 현재 작업을 정의하는 워크플로 파일의 ID를 노출합니다. 단계가 재사용 가능 워크플로 내에서 실행될 때 이러한 속성은 _호출된_ 워크플로를 가리킵니다. (반면 `github.workflow_ref` 컨텍스트는 _호출자_ 워크플로의 참조를 가리킵니다.) 컨텍스트에서 직접 읽을 수 있습니다.

**재사용 가능 워크플로:**

```yaml
# my-org/shared-workflows/.github/workflows/build.yml
name: Shared Build Workflow

on:
  workflow_call:
    inputs:
      build-target:
        required: true
        type: string
    secrets:
      DD_API_KEY:
        required: true

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Tag reusable workflow metadata in CI Visibility
        env:
          DATADOG_API_KEY: ${{ secrets.DD_API_KEY }}
          DATADOG_SITE: {{< region-param key="dd_site" >}}
        run: |
          npx @datadog/datadog-ci tag --level job \
            --tags "reusable_workflow.ref:${{ job.workflow_ref }}" \
            --tags "reusable_workflow.sha:${{ job.workflow_sha }}" \
            --tags "reusable_workflow.repo:${{ job.workflow_repository }}" \
            --tags "reusable_workflow.file_path:${{ job.workflow_file_path }}" \
            --tags "reusable_workflow.caller_repo:${{ github.repository }}"

      - name: Build
        run: echo "Building ${{ inputs.build-target }}"
```

**호출자 워크플로:**

```yaml
# In a caller repository's workflow
name: CI

on: [push]

jobs:
  call-shared-build:
    uses: my-org/shared-workflows/.github/workflows/build.yml@v2.1.0
    with:
      build-target: production
    secrets:
      DD_API_KEY: ${{ secrets.DD_API_KEY }}
```

작업 스팬에 다음 태그가 생성됩니다:

| 태그 | 예시 값 | 설명 |
|-----|--------------|-------------|
| `reusable_workflow.ref` | `my-org/shared-workflows/.github/workflows/build.yml@refs/tags/v2.1.0` | 리포지토리, 경로 및 Git 참조를 포함한 호출된 워크플로 파일의 전체 참조입니다. |
| `reusable_workflow.sha` | `a1b2c3d4e5f67890abcdef1234567890abcdef12` | 호출된 워크플로 파일의 커밋 SHA입니다. |
| `reusable_workflow.repo` | `my-org/shared-workflows` | 호출된 워크플로를 포함하는 리포지토리의 `owner/repo`입니다. |
| `reusable_workflow.file_path` | `.github/workflows/build.yml` | 리포지토리 루트를 기준으로 한 호출된 워크플로 파일의 경로입니다. |
| `reusable_workflow.caller_repo` | `my-org/frontend-app` | 재사용 가능 워크플로를 호출한 리포지토리입니다. |

{{< img src="ci/guides/track_reusable_workflows/reusable_workflow_tags.jpg" alt="CI Visibility의 작업 스팬에 있는 재사용 가능 워크플로 사용자 지정 태그" style="width:80%;" >}}

**참고**: `job.workflow_*` 컨텍스트 속성을 사용하려면 GitHub Actions 러너 v2.334.0 이상이 필요합니다. 이전 버전을 사용하는 자체 호스팅 러너의 경우 [대체 수단으로 REST API 사용](#use-the-rest-api-as-a-fallback)을 참조하세요.

### 대체 수단으로 REST API 사용 {#use-the-rest-api-as-a-fallback}

자체 호스팅 러너가 v2.334.0 이전 버전인 경우, 워크플로 내에서 [GitHub Actions REST API][8]를 쿼리하여 현재 실행에 대한 `referenced_workflows`을 조회하세요.

```yaml
      - name: Tag reusable workflow metadata in CI Visibility
        env:
          DATADOG_API_KEY: ${{ secrets.DD_API_KEY }}
          DATADOG_SITE: {{< region-param key="dd_site" >}}
          GH_TOKEN: ${{ github.token }}
        run: |
          # Look up the reusable workflow ref from the GitHub API
          WORKFLOW_REF=$(gh api repos/${{ github.repository }}/actions/runs/${{ github.run_id }} \
            --jq '.referenced_workflows[0] | "\(.path)@\(.ref)"')

          # Extract the version or branch ref (the part after '@')
          WORKFLOW_VERSION="${WORKFLOW_REF##*@}"

          # Extract the workflow path (the part before '@')
          WORKFLOW_PATH="${WORKFLOW_REF%%@*}"

          # Extract the source repository
          WORKFLOW_REPO="${WORKFLOW_PATH%%/.github/*}"

          npx @datadog/datadog-ci tag --level job \
            --tags "reusable_workflow.ref:${WORKFLOW_VERSION}" \
            --tags "reusable_workflow.path:${WORKFLOW_PATH}" \
            --tags "reusable_workflow.repo:${WORKFLOW_REPO}" \
            --tags "reusable_workflow.caller_repo:${{ github.repository }}"
```

## 호출자 워크플로에서 재사용 가능 워크플로 태그 추가 {#add-reusable-workflow-tags-from-the-caller-workflow}

공유 워크플로를 수정할 수 없는 경우, 대신 _호출자_ 워크플로의 별도 작업에서 메타데이터에 태그를 지정할 수 있습니다. 이 경우 `job.workflow_*` 컨텍스트 속성은 호출자의 자체 워크플로 파일로 확인되므로, [GitHub Actions REST API][8]를 사용하여 호출된 워크플로의 참조를 조회하세요.

```yaml
# In a caller repository's workflow
name: CI

on: [push]

jobs:
  call-shared-build:
    uses: my-org/shared-workflows/.github/workflows/build.yml@v2.1.0
    with:
      build-target: production
    secrets: inherit

  tag-workflow-metadata:
    runs-on: ubuntu-latest
    needs: call-shared-build
    steps:
      - name: Tag reusable workflow version
        env:
          DATADOG_API_KEY: ${{ secrets.DD_API_KEY }}
          DATADOG_SITE: {{< region-param key="dd_site" >}}
          GH_TOKEN: ${{ github.token }}
        run: |
          WORKFLOW_REF=$(gh api repos/${{ github.repository }}/actions/runs/${{ github.run_id }} \
            --jq '.referenced_workflows[0] | "\(.path)@\(.ref)"')

          WORKFLOW_VERSION="${WORKFLOW_REF##*@}"
          WORKFLOW_PATH="${WORKFLOW_REF%%@*}"
          WORKFLOW_REPO="${WORKFLOW_PATH%%/.github/*}"

          npx @datadog/datadog-ci tag --level pipeline \
            --tags "reusable_workflow.ref:${WORKFLOW_VERSION}" \
            --tags "reusable_workflow.path:${WORKFLOW_PATH}" \
            --tags "reusable_workflow.repo:${WORKFLOW_REPO}"
```

## 재사용 가능 워크플로 입력 추적 {#track-reusable-workflow-inputs}

재사용 가능 워크플로가 빌드 동작에 영향을 주는 [입력][7](예: 대상 환경, 기능 플래그 또는 런타임 버전)을 허용하는 경우, 해당 입력에도 태그를 지정하여 워크플로가 어떻게 호출되는지 파악할 수 있습니다.

```yaml
      - name: Tag workflow inputs
        env:
          DATADOG_API_KEY: ${{ secrets.DD_API_KEY }}
          DATADOG_SITE: {{< region-param key="dd_site" >}}
        run: |
          npx @datadog/datadog-ci tag --level job \
            --tags "reusable_workflow.input.build_target:${{ inputs.build-target }}"
```

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.github.com/en/actions/sharing-automations/reusing-workflows
[2]: /ko/continuous_integration/pipelines/custom_tags_and_measures/
[3]: /ko/continuous_integration/pipelines/github/
[4]: https://www.npmjs.com/package/@datadog/datadog-ci
[5]: https://app.datadoghq.com/organization-settings/api-keys
[6]: https://docs.github.com/en/actions/reference/workflows-and-actions/contexts#job-context
[7]: https://docs.github.com/en/actions/sharing-automations/reusing-workflows#using-inputs-and-secrets-in-a-reusable-workflow
[8]: https://docs.github.com/en/rest/actions/workflow-runs#get-a-workflow-run