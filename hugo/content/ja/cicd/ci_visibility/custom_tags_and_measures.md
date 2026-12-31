---
aliases:
- /ja/continuous_integration/pipelines/custom_tags_and_metrics
- /ja/continuous_integration/setup_pipelines/custom_tags_and_metrics
- /ja/continuous_integration/pipelines/custom_tags_and_measures/
further_reading:
- link: /continuous_integration/troubleshooting/
  tag: ドキュメント
  text: CI Visibility のトラブルシューティング
- link: https://www.datadoghq.com/blog/configure-pipeline-alerts-with-ci-monitors/
  tag: ブログ
  text: Datadog CI モニターによるパイプラインアラートの設定
title: パイプライントレースへのカスタムタグとメジャーの追加
---
## 概要 {#overview}

カスタムタグとメジャーのコマンドを使用して、[CI Pipeline Visibility][11] のパイプライントレースに、ユーザー定義のテキストタグと数値タグを追加します。[`datadog-ci` NPM package][1] を使用して、パイプライン、ジョブ、ステージ、またはステップのスパンにカスタムタグやメジャーを追加できます。これらのカスタムタグとメジャーから、ファセット (文字列値タグ) またはメジャー (数値タグ) を作成できます。

[CI Visibility Explorer][10] でファセットとメジャーを使用して、パイプラインのフィルタリング、可視化、モニターの作成を行うことができます。

### 互換性 {#compatibility}

カスタムタグとメジャーは、以下の CI プロバイダーで動作します。

- Buildkite
- CircleCI
- GitLab (SaaS またはセルフホスト >= 14.1)
- GitHub (SaaS または GitHub Enterprise Server (GHES) >= 3.5.0)
- Jenkins: Jenkins の場合は、[こちらの手順][5] に従ってパイプラインにカスタムタグを設定します。
- Azure DevOps Pipelines

## Datadog CI CLI のインストール {#install-the-datadog-ci-cli}

`npm` を使用して、[`datadog-ci`][1] (>=v1.15.0) CLI をグローバルにインストールします。

```shell
npm install -g @datadog/datadog-ci
```

<div class="alert alert-info">ほかのインストール方法については、datadog-ci リポジトリの <a href="https://github.com/DataDog/datadog-ci?tab=readme-ov-file#more-ways-to-install-the-cli">CLI のその他のインストール方法</a>を参照します。</div>

## パイプライントレースへのタグの追加 {#add-tags-to-pipeline-traces}

タグは、パイプライン、ジョブ、ステージ、またはステップのスパンに追加できます。

これを行うには、`tag` コマンドを実行します。

```shell
DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci tag [--level <pipeline|job|stage|step>] [--tags <tag1>] [--tags <tag2>] ...
```

環境変数 `DATADOG_API_KEY` を使用して有効な [Datadog API キー][3] を、環境変数 `DATADOG_SITE` を使用して [Datadog サイト][12] を指定する必要があります。

次の例では、パイプラインのスパンに `team` と `service` のタグを追加します。

```shell
DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci tag --level pipeline --tags team:backend --tags service:processor
```

次の例では、現在のジョブのスパンにタグ `go.version` を追加します。

```shell
DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci tag --level job --tags "go.version:`go version`"
```

タグからファセットを作成するには、[Pipeline Executions page][4] でタグ名の横にある歯車アイコンをクリックし、[**Create Facet**](ファセットを作成) をクリックします。

{{< img src="ci/custom-tags-create-facet.mp4" alt="カスタムタグのファセット作成" style="width:100%;" video="true">}}

## パイプライントレースへのメジャーの追加 {#add-measures-to-pipeline-traces}

パイプライン、ジョブ、ステージ、またはステップのスパンに数値タグを追加するには、`measure` コマンドを実行します: 

```shell
DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci measure [--level <pipeline|job|stage|step>] [--measures <measure1>] [--measures <measure2>]...
```

環境変数 `DATADOG_API_KEY` を使用して有効な [Datadog API キー][3] を、環境変数 `DATADOG_SITE` を使用して [Datadog サイト][12] を指定する必要があります。

次の例では、パイプラインのスパンに `error_rate` と `size` のメジャーを追加します。

```shell
DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci measure --level pipeline --measures "error_rate:0.56" --measures "size:2327"
```

次の例では、現在実行中のジョブのスパンにメジャー `binary.size` を追加します。

```shell
DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci measure --level job --measures "binary.size:`ls -l dst/binary | awk '{print \$5}' | tr -d '\n'`"
```

メジャーを作成するには、[Pipeline Executions page][4] でメジャー名の横にある歯車アイコンをクリックし、[**Create Measure**](メジャーを作成) をクリックします。

## トラブルシューティング {#troubleshooting}

### 制限事項 {#limitations}

- パイプラインまたはジョブに追加できるタグの最大数は 100 です。
- パイプラインまたはジョブに追加できるメジャーの最大数は 100 です。
- タグまたはメジャーの最大長は 300 文字 (キー + 値) です。

### GitHub Actions のカスタムコマンドが Datadog に表示されない問題 {#github-actions-custom-commands-not-appearing-in-datadog}

古いバージョンの datadog-ci CLI では、追加のセットアップが必要になる場合があります: 

{{% collapse-content title="GitHub Actions で datadog-ci のバージョン 4.1.1 より前を使用する場合" level="h4" expanded=false %}}

`datadog-ci` のバージョン `2.29.0` から `4.1.0` を使用しており、ジョブ名がワークフロー設定ファイルで定義されたエントリ (GitHub の [ジョブ ID][7]) と一致しない場合は、環境変数 `DD_GITHUB_JOB_NAME` にジョブ名を指定して公開する必要があります。例: 

1. [name プロパティ][8] を使用してジョブ名を変更する場合: 
    ```yaml
    jobs:
      build:
        name: My build job name
        env:
          DD_GITHUB_JOB_NAME: My build job name
        steps:
        - run: datadog-ci tag ...
    ```
2. [マトリックス戦略][9] を使用すると、ジョブ名の末尾に括弧付きでマトリックス値が追加され、GitHub によって複数のジョブ名が生成されます。その場合、`DD_GITHUB_JOB_NAME` 環境変数はマトリックス値に応じて条件付きにする必要があります: 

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

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.npmjs.com/package/@datadog/datadog-ci
[2]: https://github.com/datadog/datadog-ci#standalone-binary-beta
[3]: https://app.datadoghq.com/organization-settings/api-keys
[4]: https://app.datadoghq.com/ci/pipeline-executions
[5]: /ja/continuous_integration/pipelines/jenkins?tab=usingui#setting-custom-tags-for-your-pipelines
[6]: /ja/continuous_integration/pipelines/custom_tags_and_measures/?tab=linux#add-tags-and-measures-to-github-jobs
[7]: https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions#jobsjob_id
[8]: https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions#name
[9]: https://docs.github.com/en/actions/using-jobs/using-a-matrix-for-your-jobs#using-a-matrix-strategy
[10]: /ja/continuous_integration/explorer
[11]: /ja/continuous_integration/pipelines/
[12]: /ja/getting_started/site/