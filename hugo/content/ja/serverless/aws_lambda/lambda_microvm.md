---
description: AWS Lambda MicroVM 向け Datadog Serverless Monitoring をセットアップします。
further_reading:
- link: https://docs.aws.amazon.com/lambda/latest/dg/lambda-microvms-guide.html
  tag: 外部サイト
  text: AWS Lambda MicroVM の概要
- link: https://docs.aws.amazon.com/lambda/latest/dg/microvms-how-it-works.html
  tag: 外部サイト
  text: AWS Lambda MicroVM の仕組み
- link: https://docs.aws.amazon.com/lambda/latest/dg/microvms-images-snapshots.html
  tag: 外部サイト
  text: AWS Lambda MicroVM のイメージとスナップショット
- link: /tracing/trace_collection/dd_libraries/nodejs/
  tag: ドキュメント
  text: Node.js アプリケーションのトレース
- link: /tracing/trace_collection/dd_libraries/python/
  tag: ドキュメント
  text: Python アプリケーションのトレース
- link: /tracing/other_telemetry/connect_logs_and_traces/
  tag: ドキュメント
  text: ログとトレースの関連付け
- link: /getting_started/tagging/unified_service_tagging/
  tag: ドキュメント
  text: 統合サービスタグ付け
- link: /serverless/google_cloud_run/containers/in_container/
  tag: ドキュメント
  text: Google Cloud Run コンテナ内でのインスツルメンテーション
title: AWS Lambda MicroVM の監視
---
{{< callout url=false btn_hidden="true" header="プレビューにご参加ください！" >}}
AWS Lambda MicroVM 向け Datadog Serverless Monitoring は現在プレビュー版です。サインアップするには、Datadog 担当者までご連絡ください。
{{< /callout >}}

Datadog は、[AWS Lambda MicroVM][11] のライフサイクル全体を通じて、ログ、トレース、CPU 使用率を含むメトリクスを収集します。MicroVM は、分離された [Firecracker][12] 仮想マシンでアプリケーションを実行します。各インスタンスはイメージスナップショットから起動し、アイドル状態になるとサスペンドし、その後メモリとディスクの状態を維持したまま再開できます。

## 前提条件 {#prerequisites}

AWS Lambda MicroVM 向け Datadog Serverless Monitoring を使用するには、以下が必要です。

- Datadog API キーと Datadog へのネットワークエグレス
- AWS MicroVM サービスモデルに従うアプリケーション

必要に応じて、トレースを収集するために、以下の最小バージョンを満たす Datadog SDK をインストールします。SDK がない場合でも、`serverless-init` はログとメトリクスを収集します。

| コンポーネント | 最小バージョン |
|---|---|
| Node.js SDK (`dd-trace`) | 6.15.0 |
| Python SDK (`ddtrace`) | 4.17.0 |

アプリケーションで OpenSSL を使用している場合は、スナップショット互換バージョンを使用します。AWS は `public.ecr.aws/lambda/microvms:al2023-minimal` コンテナベースイメージでスナップショット互換バージョンの OpenSSL を提供しています。パッチが適用された OpenSSL ライブラリを含む独自のベースイメージを使用することもできます。詳細については、[スナップショットに関する AWS のガイダンス][10] を参照します。

## セットアップ {#setup}

### イメージにインスツルメンテーションを施す {#instrument-the-image}

1. `serverless-init` v1.11.4 以降を MicroVM イメージに追加します。これをコンテナのエントリポイントとして設定し、アプリケーションをコマンドとして指定します。サイドカーモードはサポートされていません。このイメージは、[Docker Hub][7] および [Amazon ECR Public Gallery][8] で入手可能です。

   以下の例には、オプションのトレーシングが含まれており、ポート `8080` のアプリケーションとポート `9000` のライフサイクルフックを使用しています。必要に応じて、アプリケーションのファイル名と起動コマンドを置き換えます。

   {{< tabs >}}

   {{% tab "Node.js" %}}

   `dd-trace` v6.15.0 以降を `package.json` に追加し、`npm install dd-trace@6.15.0` などを使用して `package-lock.json` を更新します。スナップショット互換の OpenSSL を使用するには、Amazon Linux パッケージから Node.js をインストールします。

   ```dockerfile
   FROM public.ecr.aws/lambda/microvms:al2023-minimal
   WORKDIR /app
   RUN dnf install -y nodejs22 nodejs22-npm && dnf clean all
   COPY package.json package-lock.json ./
   RUN npm ci --omit=dev
   COPY . .
   COPY --from=datadog/serverless-init:1.11.4 /datadog-init /serverless-init
   ENV DD_AWS_MICROVM_USER_APP_PORT=8080 \
       DD_AWS_MICROVM_ENABLE_RUN=true
   EXPOSE 8080 9000
   ENTRYPOINT ["/serverless-init"]
   CMD ["node", "--require", "dd-trace/init", "app.js"]
   ```

   `--require dd-trace/init` オプションは、アプリケーションコードを読み込む前に SDK を初期化します。`app.js` が他のライブラリをインポートする前にすでに `require('dd-trace').init()` を呼び出している場合は、代わりに `CMD ["node", "app.js"]` を使用します。

   詳細については、[Node.js アプリケーションのトレース](/tracing/trace_collection/dd_libraries/nodejs/)を参照します。

   {{% /tab %}}

   {{% tab "Python" %}}

   `ddtrace` v4.17.0 以降を `requirements.txt` に追加します。依存関係をインストールしてから、`ddtrace-run` を使用してアプリケーションを起動します:

   ```dockerfile
   FROM public.ecr.aws/lambda/microvms:al2023-minimal
   WORKDIR /app
   RUN dnf install -y python3.12 python3.12-pip && dnf clean all
   COPY requirements.txt ./
   RUN python3.12 -m pip install --no-cache-dir -r requirements.txt
   COPY . .
   COPY --from=datadog/serverless-init:1.11.4 /datadog-init /serverless-init
   ENV PYTHONUNBUFFERED=1 \
       DD_AWS_MICROVM_USER_APP_PORT=8080 \
       DD_AWS_MICROVM_ENABLE_RUN=true
   EXPOSE 8080 9000
   ENTRYPOINT ["/serverless-init"]
   CMD ["ddtrace-run", "python3.12", "app.py"]
   ```

   `ddtrace-run` は、アプリケーションの起動前にトレーシングを初期化します。Python トレーシングは、Flask、Django、FastAPI、Starlette などの WSGI および ASGI アプリケーションをサポートしています。

   詳細については、[Python アプリケーションのトレース](/tracing/trace_collection/dd_libraries/python/)を参照します。

   {{% /tab %}}

   {{< /tabs >}}

   トレーシングを行うには、例に示すように `/run` フックをアプリケーションに転送します。MicroVM インスタンスは同じイメージスナップショットから起動するため、インスタンス間でトレース ID とスパン ID が重複する可能性があります。`/run` を転送することで、トレーサーはインスタンスごとに新しい ID を生成できるようになります。

   <div class="alert alert-info">トレーシングなしでログとメトリクスを収集するには、SDK の依存関係とトレーサーの初期化を省略します。使用する <code>CMD ["node", "app.js"]</code> Node.js用、または <code>CMD ["python3.12", "app.py"]</code> Python用。も省略できます <code>DD_AWS_MICROVM_USER_APP_PORT</code> および <code>DD_AWS_MICROVM_ENABLE_RUN</code> ただし、アプリケーションで転送されたライフサイクルフックが必要な場合は除きます。</div>

2. 次の環境変数を設定します。

   ```text
   DD_API_KEY=<DATADOG_API_KEY>
   DD_SITE=<DATADOG_SITE>
   DD_SERVICE=<SERVICE_NAME>
   DD_ENV=<ENVIRONMENT>
   DD_VERSION=<VERSION>
   ```

   `DD_SITE` を [Datadog サイト][1] に設定します:{{< region-param key="dd_site" code="true" >}}.

3. イメージ設定で AWS Lambda MicroVM ライフサイクルフックを有効にします。

   `serverless-init`がアプリケーションを起動し、監視します。これは、イメージのセットアップ中に `/ready` および `/validate` フックを処理し、実行時に `/run`、`/resume`、`/suspend`、および `/terminate` フックを処理します。

### ログを有効にする {#enable-logs}

ログを収集するには `DD_LOGS_ENABLED=true` を設定します。ログとトレースを関連付けるには、トレーサーでログインジェクションを有効にし、ログパイプラインを設定してトレース ID とスパン ID を解析します。ログインジェクションを有効にすると、JSON ログにアクティブなトレース ID とスパン ID が含まれます。サポートされている Node.js ロガーには、Bunyan、Pino、Winston があります。Python の場合は、`structlog` を使用してください。

[Node.js][5] および [Python][6] の [ログとトレースの関連付け][4] を参照してください。

### (任意) 追加のライフサイクルフックをアプリケーションに転送 {#optional-forward-additional-lifecycle-hooks-to-your-application}

[イメージにインスツルメンテーションを施す](#instrument-the-image) セクションの Dockerfile の例では、トレース用に `/run` フックが既に転送されています。

デフォルトでは、`serverless-init` はポート `9000` でライフサイクルフックを処理し、アプリケーションには転送しません。フックを転送するには、`DD_AWS_MICROVM_USER_APP_PORT` をアプリケーションが `127.0.0.1` でリッスンしているポートに設定し、対応する `DD_AWS_MICROVM_ENABLE_<HOOK>` 変数を `true` に設定します。アプリのポートとライフサイクルポートは異なる必要があります。両方の設定が必要です。どちらか一方だけでは、転送は無効のままです。

<table>
  <thead>
    <tr>
      <th style="white-space: nowrap; width: 320px; min-width: 320px;">環境変数</th>
      <th>説明</th>
      <th>デフォルト</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_LIFECYCLE_PORT</code></td>
      <td>ポート <code>serverless-init</code> でライフサイクルフックを待ち受けます。</td>
      <td><code>9000</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_USER_APP_PORT</code></td>
      <td>アプリケーションが待ち受けるポート <code>127.0.0.1</code>。フックの転送に必要です。</td>
      <td>未設定 (転送なし)</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_ENABLE_READY</code></td>
      <td>転送 <code>/ready</code> をアプリケーションに転送します。</td>
      <td><code>false</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_ENABLE_VALIDATE</code></td>
      <td>転送 <code>/validate</code> をアプリケーションに転送します。</td>
      <td><code>false</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_ENABLE_RUN</code></td>
      <td>転送 <code>/run</code> をアプリケーションに転送します。</td>
      <td><code>false</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_ENABLE_RESUME</code></td>
      <td>転送 <code>/resume</code> をアプリケーションに転送します。</td>
      <td><code>false</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_ENABLE_SUSPEND</code></td>
      <td>転送 <code>/suspend</code> をアプリケーションに転送します。</td>
      <td><code>false</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_ENABLE_TERMINATE</code></td>
      <td>転送 <code>/terminate</code> をアプリケーションに転送します。</td>
      <td><code>false</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_READY_TIMEOUT_MS</code></td>
      <td>転送された <code>/ready</code> フックのタイムアウト（ミリ秒単位）。</td>
      <td><code>30000</code> (30 s)</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_VALIDATE_TIMEOUT_MS</code></td>
      <td>転送された <code>/validate</code> フックのタイムアウト（ミリ秒単位）。</td>
      <td><code>30000</code> (30 s)</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_FORWARD_TIMEOUT_MS</code></td>
      <td>転送された <code>/run</code>,<code>/resume</code>,<code>/suspend</code>、および <code>/terminate</code> フックのタイムアウト（ミリ秒単位）。</td>
      <td><code>1000</code> (1 s)</td>
    </tr>
  </tbody>
</table>

タイムアウトは、転送されたフックにのみ適用されます。ログやメトリクスを収集するためにフックを転送する必要はありません。

## 収集されたデータ {#collected-data}

### メトリクス {#metrics}

Datadog は、追加設定なしで各 MicroVM について以下の CPU 使用率およびライフサイクルメトリクスを収集します。

| メトリクス | 説明 |
|---|---|
| `aws.lambda.microvm.enhanced.cpu.usage` | MicroVM の CPU 使用量(nanocores 単位)。|
| `aws.lambda.microvm.enhanced.cpu.limit` | ゲストが利用できる CPU の数(nanocores 単位)。|
| `aws.lambda.microvm.enhanced.validate` | 検証フックイベントの数。|
| `aws.lambda.microvm.enhanced.run` | 実行フックイベントの数。|
| `aws.lambda.microvm.enhanced.resume` | レジュームフックイベントの数。|
| `aws.lambda.microvm.enhanced.suspend` | サスペンドフックイベントの数。|
| `aws.lambda.microvm.enhanced.terminate` | 終了フックイベントの数。|
| `aws.lambda.microvm.enhanced.active_instances` | MicroVM の実行中または再開後に定期的に送信されるハートビート。これは定期的なサンプルであり、正確なインスタンス数ではありません。|

#### CPU メトリクス {#cpu-metrics}

`serverless-init` は、MicroVM の起動時から 3 秒ごとに CPU メトリクスをサンプリングします。CPU メトリクスはデフォルトで有効になっています。無効にするには、`DD_ENHANCED_METRICS_ENABLED=false` を設定します。ライフサイクルメトリクスとハートビートメトリクスは引き続き報告されます。

どちらの CPU メトリクスも nanocores 単位の生値を報告します: 1 CPU core は 1,000,000,000 nanocores に相当します。提供されたダッシュボードでは、値を `1e9` で割ることで、AWS が CPU 容量の単位として使用する cores に変換します。メトリクスは [`container.cpu.usage` および `container.cpu.limit`][9] と同じ単位を使用します。

CPU メトリクスは、cgroups の有無にかかわらず利用可能です。cgroups が利用できない場合、`cpu.limit` は MicroVM から見える CPU 数を反映しますが、これは AWS の CPU 容量とは異なる場合があります。

### タグ {#tags}

ログとトレースには、MicroVM イメージ ARN が `resource_id` として、イメージ名が `image_name` として、イメージバージョンが `lambda_microvm_image_version` として含まれます。CPU メトリクスとライフサイクルメトリクスには、`resource_id` および `image_name` タグが含まれます。インスタンスハートビートにも、イメージ ARN が `microvm_image_arn` として含まれます。

AWS が `/run` フックを送信した後、ログ、トレース、ライフサイクルメトリクス、およびインスタンスハートビートには `lambda_microvm_id` インスタンス ID タグも含まれます。CPU メトリクスはインスタンスタグではなく、イメージタグを使用します。設定されている場合、CPU メトリクス、ライフサイクルメトリクス、およびインスタンスハートビートには、統合サービスタグ `env`、`service`、および `version` が含まれます。

### サスペンドおよび終了時のデータフラッシュ {#data-flush-on-suspend-and-terminate}

MicroVM がサスペンドまたは終了すると、`serverless-init` は保留中のメトリクス、ログ、およびトレースを Datadog に送信します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/getting_started/site/
[4]: /ja/tracing/other_telemetry/connect_logs_and_traces/
[5]: /ja/tracing/other_telemetry/connect_logs_and_traces/nodejs/
[6]: /ja/tracing/other_telemetry/connect_logs_and_traces/python/
[7]: https://hub.docker.com/r/datadog/serverless-init
[8]: https://gallery.ecr.aws/datadog/serverless-init
[9]: /ja/integrations/container/
[10]: https://docs.aws.amazon.com/lambda/latest/dg/microvms-images-snapshots.html
[11]: https://docs.aws.amazon.com/lambda/latest/dg/lambda-microvms-guide.html
[12]: https://firecracker-microvm.github.io/