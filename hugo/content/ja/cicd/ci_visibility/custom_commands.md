---
aliases:
- /ja/continuous_integration/setup_pipelines/custom_commands
- /ja/continuous_integration/pipelines/custom_commands/
further_reading:
- link: /continuous_integration/pipelines/custom_commands/
  tag: ドキュメント
  text: CI Visibility のトラブルシューティング
title: パイプライントレースへのカスタムコマンドの追加
---
カスタムコマンドを使用すると、CI パイプライン内の個々のコマンドをトレースし、ジョブのセットアップやティアダウンの処理(Docker イメージのダウンロードや Kubernetes ベースのインフラストラクチャで利用可能なノードの待機など)を含めずに、コマンドの実行時間を測定できます。これらのスパンは、パイプラインのトレースの一部として表示されます。

{{< img src="ci/ci-custom-spans.png" alt="カスタムコマンドを含む単一パイプラインの詳細" style="width:100%;">}}

## 互換性 {#compatibility}

カスタムコマンドは、以下の CI プロバイダーで動作します。

- GitHub.com (SaaS)、datadog-ci CLI >= 2.40 を使用。
- GitLab (SaaS またはセルフホスト >= 14.1)、datadog-ci CLI >= 2.40 を使用。
- Jenkins（Datadog プラグイン >= v3.2.0 を使用）
- CircleCI
- Azure DevOps Pipelines（datadog-ci CLI >= 2.40 を使用）
- AWS Codepipeline、datadog-ci CLI >= 2.40 を使用。AWS Codepipeline でカスタムコマンドを設定するには、[カスタムコマンドの追加][6] に従います。
- Buildkite（datadog-ci CLI >= 2.40 を使用）

## Datadog CI CLI のインストール {#install-the-datadog-ci-cli}

`npm` を使用して、[`datadog-ci`][1] (>=v0.17.0) CLI をグローバルにインストールします。

{{< code-block lang="shell" >}}
npm install -g @datadog/datadog-ci
{{< /code-block >}}

<div class="alert alert-info">その他のインストール方法については、datadog-ci リポジトリの <a href="https://github.com/DataDog/datadog-ci?tab=readme-ov-file#more-ways-to-install-the-cli">CLI をインストールするその他の方法</a> を参照します。</div>

## コマンドラインのトレース {#trace-a-command-line}

コマンドラインをトレースするには、以下を実行します。

{{< code-block lang="shell" >}}
datadog-ci trace [--name <name>] -- <command>
{{< /code-block >}}

`DATADOG_API_KEY` 環境変数に有効な [Datadog API キー][2] を指定します。例: 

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
<div class="alert alert-danger">CI Visibility は選択されたサイトでは利用できません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

### 構成設定 {#configuration-settings}

これらのオプションは `datadog-ci trace` コマンドで使用できます: 

`--name`
: カスタムコマンドの表示名。<br/>
**デフォルト**: `<command>`<br/> と同じ値
**例**: `Wait for DB to be reachable`

`--tags`
: カスタムコマンドに添付する `key:value` 形式のキーと値のペア（`--tags` パラメータは複数回指定可能）。`DD_TAGS` を使用してタグを指定する場合は、カンマで区切ります (例: `team:backend,priority:high`)。<br/>
**環境変数**: `DD_TAGS`<br/>
**デフォルト**: (なし)<br/>
**例**: `team:backend`<br/>
**注**: `--tags` を使用して指定されたタグと、`DD_TAGS` 環境変数のタグはマージされます。`--tags` と `DD_TAGS` の両方に同じキーが存在する場合、環境変数 `DD_TAGS` の値が優先されます。

`--measures`
: カスタムコマンドに数値として添付する `key:value` 形式のキーと値のペア（`--measures` パラメータは複数回指定可能）。<br/>
_(datadog-ci >=v2.35.0 が必要)_ <br/>
**デフォルト**: (なし)<br/>
**例**: `size:1024`<br/>

`--no-fail`
: サポートされていない CI プロバイダーで実行された場合でも、datadog-ci が失敗しないようにします。この場合、コマンドは実行されますが、Datadog には何も報告されません。<br/>
**デフォルト**: `false`

`--dry-run`
: datadog-ci がカスタムスパンを Datadog に送信するのを防ぎます。他のすべてのチェックが実行されます。<br/>
**デフォルト**: `false`

位置引数
: 起動およびトレースされるコマンド。

以下の環境変数がサポートされています。

`DATADOG_API_KEY`（必須）
: リクエストの認証に使用される[Datadog API キー][2]。<br/>
**デフォルト**: (なし)

{{< site-region region="us3,us5,eu,ap1,ap2,uk1" >}}
さらに、選択したサイトを使用するように Datadog サイトを設定します ({{< region-param key="dd_site_name" >}}):

`DATADOG_SITE`
: 結果をアップロードする Datadog サイト。<br/>
**デフォルト**: `datadoghq.com`<br/>
**選択されたサイト**:{{< region-param key="dd_site" code="true" >}}
{{< /site-region >}}

## コマンドブロックのトレース {#trace-a-command-block}

開始タイムスタンプと終了タイムスタンプ（または継続時間）を手動で指定することで、複数のコマンドラインを一度にトレースできます。

{{< code-block lang="shell" >}}
datadog-ci trace span [--name <name>] [--start-time <timestamp-ms>] [--end-time <timestamp-ms>] # [--duration <duration-ms>] can be used instead of start / end time
{{< /code-block >}}

`DATADOG_API_KEY` 環境変数に有効な [Datadog API キー][2] を指定します。例:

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
<div class="alert alert-danger">CI Visibility は選択されたサイトでは利用できません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

### 構成設定 {#configuration-settings-1}

これらのオプションは `datadog-ci trace span` コマンドで使用できます:

`--name`
: カスタムスパンの表示名。<br/>
**例**: `Build Step`

`--start-time`
: スパンの開始時刻を表す、UNIX エポックからの経過時間をミリ秒単位で示すタイムスタンプです。<br/>
**注**: 開始時刻と終了時刻の指定方法は 2 通りあります。`--start-time` と `--end-time` を使用する方法と、`--duration` を使用する方法です。

`--end-time`
: スパンの終了時刻を表す、UNIX エポックからの経過時間をミリ秒単位で示すタイムスタンプです。<br/>
**注**: 開始時刻と終了時刻を指定する方法は、`--start-time` と `--end-time` を使用する方法と、`--duration` を使用する方法の 2 通りです。

`--duration`
: ミリ秒単位の継続時間。これを使用すると、終了時刻はこのコマンドを実行した時刻になります。<br/>
**注**: 開始時刻と終了時刻を指定する方法は、`--start-time` と `--end-time` を使用する方法と、`--duration` を使用する方法の 2 通りです。

`--tags`
: カスタムスパンに付加する `key:value` 形式のキーと値のペアです (`--tags` パラメータは複数回指定できます)。`DD_TAGS` を使用してタグを指定する場合は、カンマで区切ります (例: `team:backend,priority:high`)。<br/>
**環境変数**: `DD_TAGS`<br/>
**デフォルト**: (なし)<br/>
**例**: `team:backend`<br/>
**注**: `--tags` を使用して指定されたタグと、`DD_TAGS` 環境変数で指定されたタグはマージされます。`--tags` と `DD_TAGS` の両方に同じキーが存在する場合、環境変数 `DD_TAGS` の値が優先されます。

`--measures`
: カスタムスパンに数値として付加する `key:value` 形式のキーと値のペアです (`--measures` パラメータは複数回指定できます)。<br/>
_(datadog-ci >=v2.35.0 が必要)_ <br/>
**デフォルト**: (なし)<br/>
**例**: `size:1024`<br/>

`--dry-run`
: datadog-ci がカスタムスパンを Datadog に送信するのを防ぎます。その他のすべてのチェックが実行されます。<br/>
**デフォルト**: `false`

以下の環境変数がサポートされています:

`DATADOG_API_KEY` (必須)
: リクエストの認証に使用される [Datadog API キー][2]。<br/>
**デフォルト**: (なし)

{{< site-region region="us3,us5,eu,ap1,ap2,uk1" >}}
さらに、選択したサイトを使用するように Datadog サイトを設定します ({{< region-param key="dd_site_name" >}}):

`DATADOG_SITE`
: 結果をアップロードする Datadog サイト。<br/>
**デフォルト**: `datadoghq.com`<br/>
**選択されたサイト**:{{< region-param key="dd_site" code="true" >}}
{{< /site-region >}}

## トラブルシューティング {#troubleshooting}

### ペイロードのサイズ超過 {#payload-too-large}
サイズ制限は約 `4MB` です。このエラーの最も一般的な原因は、タグが非常に大きいことです。
`--dry-run` オプションを使用し、Datadog に送信する前に、トレースされたコマンドの内容を確認します。

### GitHub Actions のカスタムコマンドが Datadog に表示されない {#github-actions-custom-commands-not-appearing-in-datadog}

datadog-ci CLI の古いバージョンでは、追加の設定が必要になる場合があります。

{{% collapse-content title="4.1.1 より前の datadog-ci バージョンの場合" level="h4" expanded=false %}}

`datadog-ci` バージョン `2.29.0` から `4.1.0` を使用しており、ジョブ名がワークフロー設定ファイルで定義されたエントリ (GitHub の [ジョブ ID][3]) と一致しない場合は、`DD_GITHUB_JOB_NAME` 環境変数を公開し、その値にジョブ名を設定する必要があります。例:

1. [name プロパティ][4] を使用してジョブ名を変更する場合:
    ```yaml
    jobs:
      build:
        name: My build job name
        env:
          DD_GITHUB_JOB_NAME: My build job name
        steps:
        - run: datadog-ci trace ...
    ```
2. [マトリックス戦略][5] を使用する場合、GitHub はジョブ名の末尾に括弧で囲んだマトリックス値を追加することで、複数のジョブ名を生成します。その場合、`DD_GITHUB_JOB_NAME` 環境変数はマトリックス値に応じて条件付きにする必要があります。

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

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.npmjs.com/package/@datadog/datadog-ci
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions#jobsjob_id
[4]: https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions#name
[5]: https://docs.github.com/en/actions/using-jobs/using-a-matrix-for-your-jobs#using-a-matrix-strategy
[6]: /ja/continuous_integration/pipelines/awscodepipeline/#add-the-pipeline-execution-id-as-an-environment-variable