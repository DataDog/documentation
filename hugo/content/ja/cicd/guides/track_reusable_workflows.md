---
aliases:
- /ja/continuous_integration/guides/track_reusable_workflows/
description: カスタムタグを使用して、組織全体で GitHub Reusable Workflows のどのバージョンと参照が使用されているかを追跡する方法を学びます。
further_reading:
- link: /continuous_integration/pipelines/custom_tags_and_measures/
  tag: ドキュメント
  text: パイプラインのトレースへのカスタムタグとメジャーの追加
- link: /continuous_integration/pipelines/github/
  tag: ドキュメント
  text: GitHub Actions 向け CI Visibility の設定
- link: /continuous_integration/explorer/
  tag: ドキュメント
  text: CI Visibilityエクスプローラー
- link: https://docs.github.com/en/actions/sharing-automations/reusing-workflows
  tag: 外部
  text: Reusable Workflows に関する GitHub ドキュメント
title: カスタムタグを使用した GitHub Reusable Workflow の使用状況の追跡
---
## 概要 {#overview}

[GitHub Reusable Workflows][1] を使用すると、組織は CI/CD ロジックを共有ワークフローファイルに集約し、他のリポジトリから呼び出すことができます。利用が増えるにつれて、どのリポジトリが再利用可能ワークフローの特定のバージョンを使用しているかや、呼び出し元が古い参照に固定されているかどうかを追跡することが困難になります。

CI Visibility は、再利用可能ワークフローのメタデータ(バージョン、参照、ソースリポジトリなど)を自動的に抽出しません。ただし、[カスタムタグ][2]を使用してこの情報をパイプラインおよびジョブスパンに付加することで、ダッシュボード、モニター、クエリを構築し、組織全体での再利用可能ワークフローの使用状況を追跡できるようになります。

## 前提条件 {#prerequisites}

- [GitHub Actions 向け CI Visibility][3] が設定されており、パイプラインデータが Datadog に送信されていること。
- [`datadog-ci` CLI][4] (>=v1.15.0) がワークフローで使用可能であること。ステップとしてインストールするか、`npx` を使用できます。
- 有効な [Datadog API キー][5] が GitHub Actions シークレットとして保存されていること(例: `DD_API_KEY`)。

## 呼び出されるワークフローからの再利用可能ワークフローのタグの追加 {#add-reusable-workflow-tags-from-the-called-workflow}

再利用可能ワークフローのメタデータをタグ付けする最も確実な方法は、_再利用可能ワークフロー自体の中に_タグ付けステップを追加し、すべての呼び出し元に自動的にタグが付くようにすることです。

GitHub Actions の [`job` context][6] は、現在のジョブを定義するワークフローファイルの識別情報を公開します。ステップが再利用可能ワークフロー内で実行される場合、これらのプロパティは_呼び出された_ワークフローを指します。(`github.workflow_ref` コンテキストは、対照的に、_呼び出し元_ワークフローの ref に解決されます。)コンテキストから直接読み取ることができます: 

**再利用可能ワークフロー:**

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

**呼び出し元ワークフロー:**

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

これにより、ジョブスパンに以下のタグが生成されます: 

| タグ | 値の例 | 説明 |
|-----|--------------|-------------|
| `reusable_workflow.ref` | `my-org/shared-workflows/.github/workflows/build.yml@refs/tags/v2.1.0` | リポジトリ、パス、Git ref を含む、呼び出されたワークフローファイルの完全な ref。|
| `reusable_workflow.sha` | `a1b2c3d4e5f67890abcdef1234567890abcdef12` | 呼び出されたワークフローファイルのコミット SHA。|
| `reusable_workflow.repo` | `my-org/shared-workflows` | 呼び出されたワークフローを含むリポジトリの`owner/repo`。|
| `reusable_workflow.file_path` | `.github/workflows/build.yml` | リポジトリのルートを基準とした、呼び出されたワークフローファイルへのパス。|
| `reusable_workflow.caller_repo` | `my-org/frontend-app` | 再利用可能ワークフローを呼び出したリポジトリ。|

{{< img src="ci/guides/track_reusable_workflows/reusable_workflow_tags.jpg" alt="CI Visibility のジョブスパン上の再利用可能ワークフローのカスタムタグ" style="width:80%;" >}}

**注**: `job.workflow_*` コンテキストプロパティには、GitHub Actions ランナー v2.334.0 以降が必要です。古いバージョンのセルフホストランナーについては、[フォールバックとして REST API を使用する](#use-the-rest-api-as-a-fallback)を参照してください。

### フォールバックとしての REST API の使用 {#use-the-rest-api-as-a-fallback}

セルフホストランナーのバージョンが v2.334.0 より古い場合は、ワークフロー内から [GitHub Actions REST API][8] に問い合わせて、現在の実行の `referenced_workflows` を調べます: 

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

## 呼び出し元ワークフローからの再利用可能ワークフローのタグの追加 {#add-reusable-workflow-tags-from-the-caller-workflow}

共有ワークフローを変更できない場合は、代わりに_呼び出し元_ワークフローの別のジョブからメタデータにタグを付けることができます。この場合、`job.workflow_*` コンテキストプロパティは呼び出し元自身のワークフローファイルを指すため、[GitHub Actions REST API][8] を使用して、呼び出されたワークフローの ref を調べます。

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

## 再利用可能ワークフローの入力の追跡 {#track-reusable-workflow-inputs}

再利用可能ワークフローがビルドの動作に影響する[入力][7] (ターゲット環境、機能フラグ、ランタイムバージョンなど)を受け入れる場合は、それらにもタグを付けて、ワークフローがどのように呼び出されているかを把握できます: 

```yaml
      - name: Tag workflow inputs
        env:
          DATADOG_API_KEY: ${{ secrets.DD_API_KEY }}
          DATADOG_SITE: {{< region-param key="dd_site" >}}
        run: |
          npx @datadog/datadog-ci tag --level job \
            --tags "reusable_workflow.input.build_target:${{ inputs.build-target }}"
```

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.github.com/en/actions/sharing-automations/reusing-workflows
[2]: /ja/continuous_integration/pipelines/custom_tags_and_measures/
[3]: /ja/continuous_integration/pipelines/github/
[4]: https://www.npmjs.com/package/@datadog/datadog-ci
[5]: https://app.datadoghq.com/organization-settings/api-keys
[6]: https://docs.github.com/en/actions/reference/workflows-and-actions/contexts#job-context
[7]: https://docs.github.com/en/actions/sharing-automations/reusing-workflows#using-inputs-and-secrets-in-a-reusable-workflow
[8]: https://docs.github.com/en/rest/actions/workflow-runs#get-a-workflow-run