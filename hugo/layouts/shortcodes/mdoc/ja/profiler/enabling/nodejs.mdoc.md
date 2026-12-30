<!--
Node.js profiler setup — self-contained.
No Configuration section: all configuration is shown inline in Installation.
-->

プロファイラーは Datadog SDK (ソフトウェア開発キット) に同梱されています。アプリケーションですでに [APM (Application Performance Monitoring) を使用してトレースを収集][1]している場合は、ライブラリのインストールを省略して、プロファイラーの有効化に進むことができます。

## 要件 {% #requirements %}

すべての言語における最小および推奨のランタイムとトレーサーバージョンの概要については、[サポートされている言語とトレーサーのバージョン][2]をお読みください。

Datadog プロファイラーには、Node.js 18 以上が必要です。

Continuous Profiler のサポートは、[AWS Lambda][4] などの一部のサーバーレスプラットフォームでプレビュー版として提供されています。

Continuous Profiler のサポートは、Google Cloud Run でプレビュー版として提供されています。

## インストール {% #installation %}

アプリケーションのプロファイリングを開始するには:

1. Datadog Agent v6 以降がインストールされ、稼働していることを確認します。Datadog は、[Datadog Agent v7 以降][3] の使用を推奨しています。

2. インストール `dd-trace`:

   ```shell
   npm install --save dd-trace@latest
   ```

3. プロファイラーを有効にします:

   {% tabs %}

   {% tab label="環境変数" %}
   ```shell
   export DD_PROFILING_ENABLED=true
   export DD_ENV=prod
   export DD_SERVICE=my-web-app
   export DD_VERSION=1.0.3
   ```

   {% alert %}
   すでに Datadog APM を使用している場合は、`init` を呼び出しているため、再度呼び出す必要はありません。使用していない場合は、SDK とプロファイラーが一緒に読み込まれていることを確認します。

   ```javascript
   node -r dd-trace/init app.js
   ```
   {% /alert %}
   {% /tab %}

   {% tab label="コード内" %}
   ```js
   const tracer = require('dd-trace').init({
     profiling: true,
     env: 'prod',
     service: 'my-web-app',
     version: '1.0.3'
   })
   ```

   {% alert %}
   すでに Datadog APM を使用している場合は、`init` を呼び出しているため、再度呼び出す必要はありません。使用していない場合は、SDK とプロファイラーが一緒に読み込まれていることを確認します。

   ```javascript
   const tracer = require('dd-trace/init')
   ```
   {% /alert %}
   {% /tab %}

   {% /tabs %}

4. 数分後、プロファイルが [Datadog APM > Profiler page][6] に表示されます。表示されない場合は、[トラブルシューティング][7]ガイドを参照してください。

5. オプション: [Source Code Integration][5] を設定して、プロファイリングデータを Git リポジトリに関連付けます。

6. オプション: [ソースマップをアップロード][8] (プレビュー)。

   {% callout url="" btn_hidden=true header="プレビューへの参加" %}
   アップロードされたソースマップのプロファイラーサポートはプレビュー版です。
   {% /callout %}

   アプリケーションと共にソースマップをデプロイすると、プロファイラーがそれを読み取り、プロファイル内にマッピングされたソースコード上の位置を生成します。`.map`ファイル内のソースマップとインラインソースマップの両方がサポートされています。デプロイサイズを削減するため (サーバーレス環境など)、ソースマップをデプロイせず、代わりに Datadog にアップロードできます。

   {% alert %}
   アップロードされたソースマップを使用するには、dd-trace バージョン 5.93.0 以降が必要です。プロファイラーがアップロードされたマップを使用できるように、デプロイされたソースファイルにも `@sourceMappingURL` アノテーションを含める必要があります。
   {% /alert %}

[1]: /ja/tracing/trace_collection/
[2]: /ja/profiler/enabling/supported_versions/
[3]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[4]: /ja/serverless/aws_lambda/profiling/
[5]: /ja/integrations/guide/source-code-integration/?tab=nodejs
[6]: https://app.datadoghq.com/profiling
[7]: /ja/profiler/profiler_troubleshooting/nodejs/
[8]: /ja/real_user_monitoring/guide/upload-javascript-source-maps/
