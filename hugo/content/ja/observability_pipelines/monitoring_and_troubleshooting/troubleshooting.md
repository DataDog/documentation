---
description: Worker の統計情報とログを表示する方法、および tap コマンドと top コマンドを使用してイベントを調査し、Observability
  Pipelines のセットアップに関する問題を診断する方法について説明します。
disable_toc: false
title: トラブルシューティング
---
## 概要 {#overview}

Datadog Observability Pipelines (OP) で予期しない動作が発生した場合は、調査できる一般的な問題がいくつかあり、このガイドは問題の迅速な解決に役立ちます。それでも問題が解決しない場合は、[Datadog サポート][1] にお問い合わせください。

## Observability Pipelines Worker の統計情報とログの表示 {#view-observability-pipelines-worker-stats-and-logs}

アクティブなパイプラインで実行されている Observability Pipelines Worker に関する情報を表示するには、次の手順を実行します。

1. [Observability Pipelines][2] に移動します。
1. パイプラインを選択します。
1. {{< ui >}}Workers{{< /ui >}} タブをクリックすると、Worker のメモリと CPU 使用率、トラフィックの統計情報、エラーを確認できます。
1. Worker のステータスとバージョンを表示するには、{{< ui >}}Latest Deployment & Setup{{< /ui >}} タブをクリックします。
1. Worker のログを表示するには、ページ右上の歯車アイコンをクリックし、{{< ui >}}View OPW Logs{{< /ui >}} を選択します。ログのフィルタリング方法の詳細については、[Logs Search Syntax][3] を参照してください。特定の Worker のログを表示するには、検索クエリに `@op_worker.id:<worker_id>` を追加します。<br>**注**: Observability Pipelines Worker のログが表示されない場合は、Worker のログを Log Management で[インデックス化][10]していることを確認してください。

## パイプライン経由で送信されたイベントの調査によるセットアップの問題の特定 {#inspect-events-sent-through-your-pipeline-to-identify-setup-issues}

Observability Pipelines Worker にローカルでアクセスできる場合は、`tap` コマンドを使用して、パイプラインのソースとプロセッサを通じて送信される生データを確認します。

### Observability Pipelines Worker API の有効化 {#enable-the-observability-pipelines-worker-api}

 Observability Pipelines Worker API を使用すると、`tap` コマンドと `top` コマンドで Worker のプロセスを操作できます。[パイプラインのセットアップ][4]時に提供された Helm チャートを使用している場合、API はすでに有効になっています。それ以外の場合は、`/etc/observability-pipelines-worker/bootstrap.yaml` で環境変数 `DD_OP_API_ENABLED` が `true` に設定されていることを確認します。詳細については、[Bootstrap options][5] を参照してください。これにより、API は `tap` の CLI が想定する `localhost` とポート `8686` でリッスンするように設定されます。

 **注**: `/health` エンドポイントを公開する方法については、[Enable liveness and readiness probe][15] を参照してください。エンドポイントを公開したら、ロードバランサーが `/health` API エンドポイントを使用して Worker の稼働状態を確認するように設定します。

### コンポーネント ID の確認 {#find-the-component-id}

ソース、プロセッサ、または送信先のコンポーネント ID は、そのコンポーネントに [`tap`](#use-tap-to-see-your-data) する場合や、`component_id` タグを使用して[コンポーネントのメトリクス][30]を表示する場合に必要です。

{{< tabs >}}
{{% tab "コマンドライン" %}}

`top` コマンドを使用してコンポーネント ID を見つけます。

```
observability-pipelines-worker top
```

コマンドとオプションのリストについては、[Worker CLI Commands][1] を参照してください。

[1]: /ja/observability_pipelines/monitoring_and_troubleshooting/worker_cli_commands/

{{% /tab %}}
{{% tab "UI" %}}

UI でコンポーネント ID をコピーするには、次の手順を実行します。

1. [Observability Pipelines][1] に移動します。
1. パイプラインを選択します。
1. コンポーネントのサイドパネルを開きます。
    - ソースまたは送信先の場合は、コンポーネントをクリックします。
    - プロセッサの場合は、コンポーネントにカーソルを合わせ、グラフアイコンをクリックします。
1. サイドパネル上部にあるコンポーネント名の横のコピーアイコンをクリックします。

[1]: https://app.datadoghq.com/observability-pipelines

{{% /tab %}}
{{< /tabs >}}

### `tap` を使用したデータの確認 {#use-tap-to-see-your-data}

Worker と同じホスト上にいる場合は、次のコマンドを実行して、コンポーネントの出力を `tap` します。

```
observability-pipelines-worker tap <component_ID>
```

コンテナ化された環境を使用している場合は、`docker exec` または `kubectl exec` コマンドを使用してコンテナのシェルに入り、上記の `tap` コマンドを実行します。

コマンドとオプションのリストについては、[Worker Commands][13] を参照してください。

## デバッグログを有効にする{#enable-debug-logs}

デバッグログを確認するには、環境変数 `VECTOR_LOG` を `debug` に設定して Worker を再起動します。たとえば、Docker で Worker を実行している場合は、`docker run` コマンドに `-e VECTOR_LOG=debug` を追加します。

```
docker run -i -e DD_API_KEY=<DATADOG_API_KEY> \
   -e DD_OP_PIPELINE_ID=<PIPELINE_ID> \
   -e VECTOR_LOG=debug \
   datadog/observability-pipelines-worker run
```

## Pod 名とクラスター名を使用した Kubernetes 環境内の Worker の識別 {#identify-workers-in-a-kubernetes-environment-using-pod-and-cluster-names}

{{% observability_pipelines/install_worker/pod_cluster_name_worker %}}

## Worker ログの問題 {#worker-logs-issues}

### Log Explorer に Worker ログが表示されない {#no-worker-logs-in-log-explorer}

[Log Explorer][12] に Worker ログが表示されない場合は、ログパイプラインで除外されていないことを確認してください。最適に機能させるには、Worker ログを Log Management でインデックス化する必要があります。ログには、Worker のステータス、バージョン、エラーなど、Observability Pipelines UI に表示されるデプロイ情報が記録されます。ログは、Worker やパイプラインの問題のトラブルシューティングにも役立ちます。Worker ログが Log Management でインデックス化されていない場合、[Latest Deploy and Setup](最新のデプロイとセットアップ) タブには現在の Worker のステータスが表示されず、読み込み中の状態が続きます。すべての Worker ログには `source:op_worker` タグが付いています。

### Observability Pipelines ログの重複 {#duplicate-observability-pipelines-logs}

[Log Explorer][7] で Observability Pipelines ログが重複して表示され、Agent が Docker コンテナで実行されている場合は、環境変数 `DD_CONTAINER_EXCLUDE_LOGS` を使用して Observability Pipelines ログを除外する必要があります。Helm の場合は、`datadog.containerExcludeLogs` を使用します。Worker も独自のログを Datadog に直接送信するため、これによりログの重複が防止されます。詳細については、[Docker Log Collection][8] または [Setting environment variables for Helm][9] を参照してください。

## Worker の問題とエラー {#worker-issues-and-errors}

### Worker の新しいバージョンのインストール時に発生するエラー {#getting-an-error-when-installing-a-new-version-of-the-worker}

古いバージョンの Worker が実行されているインスタンスに新しいバージョンの Worker をインストールしようとすると、エラーが発生します。新しいバージョンの Worker をインストールする前に、古いバージョンを[アンインストール][11]する必要があります。

### Worker が起動しない場合 {#worker-is-not-starting}

Worker が起動しない場合、Worker ログは Datadog に送信されず、トラブルシューティングのために Log Explorer で確認することもできません。ログをローカルで表示するには、次のコマンドを使用します。

- VM ベースの環境の場合:
    ```
    sudo journalctl -u observability-pipelines-worker.service -b
    ```

- Kubernetes の場合:
    ```
    kubectl logs <pod-name>
    ```
    An example of `<pod-name>` is `opw-observability-pipelines-worker-0`.

### Kubernetes で永続化を使用する際のマルチアタッチエラー {#multi-attach-error-when-using-persistence-on-kubernetes}

宛先に対して[ディスクバッファリング][24]を有効にしており、Kubernetes が Worker ポッドを新しいノードに再スケジュールした後、そのポッドが `Pending` の状態でボリュームのマルチアタッチエラーにより停止している場合、これは想定内の動作です。このエラーは、前のノードからの永続ボリュームのデタッチが完了していないために発生します。ポッドは自動的に復旧します。

Datadog では、このエラーが表示される場合でも、Worker StatefulSet のデフォルト設定である `podManagementPolicy: Parallel` を維持することを推奨しています。`OrderedReady` に切り替えるとエラーの発生頻度は低下しますが、終了するレプリカが正常なシャットダウンを完了するまで、StatefulSet のスケールアップがブロックされます。これにより、イベントの急増に対するパイプラインの応答が遅くなります。

### ディスクバッファライターでの回復不能なエラー {#disk-buffer-writer-has-encountered-an-unrecoverable-error}

Worker のログに `Disk buffer writer has encountered an unrecoverable error` と記録され、ポッドが最終的に `CrashLoopBackOff` の状態になる場合、[ディスクバッファ][24]を保存しているボリュームの空き容量がなくなっています。ボリュームがいっぱいになると、部分的な書き込みによってバッファが破損し、Worker は繰り返し復旧を試みます。復旧するには PVC(永続ボリューム要求)を手動で削除する必要がありますが、その際、PVC にバッファリングされていたすべてのイベントが破棄されます。

ボリュームの容量不足を防ぐには、ボリュームの容量をバッファサイズより少なくとも 20% 大きくし、ボリュームの空き容量を監視するモニターを設定します。詳細については、[Kubernetes での耐久性のあるディスクバッファの設定][33]を参照します。

### 証明書の検証失敗{#certificate-verify-failed}

`certificate verify failed` と `self-signed certificate in certificate chain` に関するエラーが表示される場合は、[TLS(トランスポート層セキュリティ)証明書][16]を参照します。Observability Pipelines は、安全ではないため、自己署名証明書を受け入れません。

### Remote Configuration の読み込みエラー{#remote-configuration-loading-errors}

Worker は [Remote Configuration][17] を使用して、Observability Pipelines UI でデプロイしたパイプラインを読み込みます。Worker が Remote Configuration に到達できない場合、現在のパイプラインの実行を継続し、再試行を続けます。Worker が読み込みに失敗する新しいパイプラインを受信した場合、以前のパイプラインを停止します。パイプラインが正常に読み込まれるまで、その Worker をデータは通過しません。

Worker は 5 秒ごとに構成の変更を確認するため、Datadog に到達できない Worker は 1 分間に約 12 件のエラーログを書き込みます。その頻度は再試行ループでは想定内であり、問題が悪化していることを意味するものではありません。対応が必要かどうかを判断するには、Worker が記録しているエラーと、そのエラーがどの程度継続しているかを確認します。

**注**: [パイプラインメトリクス][30]と[モニター][31]を使用してパイプラインの問題を検出し、Worker のエラーログと警告ログを使用して原因を調査します。

#### 対応が必要な Remote Configuration エラー{#remote-configuration-errors-that-require-action}

以下の各エラーに対して記載されているアクションを実行します。

`Fatal error, worker will now exit.`
: **説明**: 構成の再読み込み中に回復不能なエラーが発生しました。このメッセージは通常、`Failed to reload remote configuration.` ログの `errors` フィールドに表示されます。
: **影響**: Worker が停止します。
: **アクション**: 直ちに調査します。ログの `errors` フィールドと、Worker が再起動しているかどうかを確認します。

`Please ensure that the API key you are using is scoped for RC...`または `Please ensure your organisation is enabled for RC...`
: **説明**: API(アプリケーションプログラミングインターフェース)キーに Remote Configuration スコープがないか、組織で Remote Configuration が有効になっていません。
: **影響**: Worker は終了し、再試行しません。
: **アクション**: Remote Configuration が[組織および Worker API キーに対して有効][17]になっていることを確認してから、Worker を再起動します。Remote Configuration に実装されている保護対策については、[セキュリティに関する考慮事項][19]を参照します。

`Configuration is invalid.`
: **説明**: デプロイされたパイプラインの検証に失敗しました。
: **影響**: 前のパイプラインが停止し、そのパイプラインを通じてデータが送信されなくなります。Worker は `status:errored` を報告します。
: **アクション**: ログの `errors` フィールドで詳細を確認し、Observability Pipelines UI でパイプラインを修正して再デプロイします。Worker は無効なバージョンを再試行しませんが、次に受信した有効なバージョンを読み込みます。問題が解決しない場合は、[Datadog サポート][1]にお問い合わせください。

`Failed to reload remote configuration.`
: **説明**: 新しいパイプラインは構築されましたが、開始に失敗しました。例えば、ポートが既に使用中であるか、宛先設定が無効である場合などです。
: **影響**: 前のパイプラインが停止し、その Worker を通じてデータが流れません。Worker は `status:errored` を報告します。
: **アクション**: ログの `errors` フィールドで詳細を確認します。Worker は 5 秒ごとに同じパイプラインを再試行します。ポートが短時間使用中になる場合など、一時的な問題は自然に解消します。それ以外の場合は、パイプラインを修正して再デプロイします。問題が解決しない場合は、[Datadog サポート][1]にお問い合わせください。

`RC client wasn't initialized, will retry.`
: **説明**: Worker が起動時に Remote Configuration に到達できません。Worker は 30 秒ごとに再試行します。
: **影響**: その Worker ではパイプラインが実行されません。
: **アクション**: エラーが 5 分以上続く場合は、ネットワーク、プロキシ、DNS(ドメインネームシステム)、および `DD_SITE` の設定を確認します。詳細については、[ファイアウォール許可リストへのドメインの追加][21]を参照します。

`Received config is not valid JSON.`、`Received config version is invalid.`、または`Unexpected config type`
: **説明**: Worker が Remote Configuration から不正な形式のペイロードを受信しました。
: **影響**: 設定変更が適用されません。
: **アクション**: [Datadog サポート][1]にお問い合わせください。

#### 一時的な Remote Configuration エラー{#transient-remote-configuration-errors}

以下のエラーは、継続する場合にのみ調査します。

`Failed to update remote configuration.`または`Failed to fetch remote configuration target.`
: **説明**: ネットワークの問題、タイムアウト、またはサーバーエラーが原因で、Remote Configuration への単一のリクエストが失敗しました。
: **影響**: なし。現在のパイプラインは実行を継続します。
: **調査のタイミング**: エラーが 15 分以上続く場合、またはすべての Worker で同時に発生する場合。その場合、Worker は UI で行ったパイプラインの変更を受信しません。ファイアウォールとプロキシの設定で、Worker から[Datadog サイト][32]への送信トラフィックが許可されていることを確認します。許可するドメインのリストについては、[ファイアウォール許可リストへのドメインの追加][21]を参照します。

### Worker がソースからログを受信しない問題{#the-worker-is-not-receiving-logs-from-the-source}

ソースから Worker にログを送信するように設定している場合は、Worker がリッスンしているポートと、ソースがログを送信しているポートが同じであることを確認します。

RHEL(Red Hat Enterprise Linux)を使用していて、あるポート(例: UDP(ユーザーデータグラムプロトコル)/514)から Worker がリッスンしているポート(例: 非特権ポートである UDP/1514)にログを転送する必要がある場合は、[`firewalld`][14]を使用してポート 514 からポート 1514 にログを転送できます。

### 接続失敗エラー {#failed-to-connect-error}

以下のようなエラーが表示される場合:

```
Failed to connect to 34.44.228.240 port 80 after 56 ms: Couldn't connect to server
```

```
connect to 35.82.252.23 port 80  failed: Operation timed out
```

```
Failed to connect to ab52a1d16fxxxxxxxabd90c7526a1-1xxxx.us-west-2.elb.amazonaws.com port 80 after 225027 ms: Couldn't connect to server
```

さらに、以下に該当する場合:

- ソースと Worker の間にファイアウォールがある場合は、選択したポート経由でソースと Worker 間のトラフィックが許可されていることを確認します。
- Worker と送信先の間にファイアウォールがある場合は、定義されたポート経由で Worker から送信先へのトラフィックが許可されていることを確認します。

ソースマシンへのシェルアクセス権がある場合は、ソースの場所から `curl` コマンドを使用して、Observability Pipelines Worker エンドポイントへの接続をテストできます。例えば、Datadog Agent ソースを使用している場合、curl コマンドは以下のようになります:

```
curl --location 'http://ab52a1d102c6f4a3c823axxx-xxxxx.us-west-2.elb.amazonaws.com:80/api/v2/logs' -d '{"ddsource": "my_datadog","ddtags": "env:test","hostname": "i-02a4fxxxxx","message": "hello","service": "test"}' -v
```

使用する curl コマンドは、使用しているポート、ソースが使用するパス、およびソースから送信されるペイロードに基づいて決まります。

**注**: ファイアウォールを使用している場合に許可リストに追加する必要があるドメインのリストについては、[ファイアウォール許可リストへのドメインの追加][21]を参照します。

### ファイル数が多すぎるというエラー {#too-many-files-error}

`Too many files` というエラーが表示され、Worker プロセスが繰り返し再起動する場合は、ホストのファイル記述子の上限が低いことが原因である可能性があります。Linux 環境でこの問題を解決するには、systemd サービス設定で `LimitNOFILE` を `65,536` に設定し、ファイル記述子の上限を引き上げます。

### 送信途中でのソースからの送信の中断 {#source-send-interrupted-mid-flight}

`Source send interrupted mid-flight; pipeline may be overloaded or shutting down` エラーログが表示される場合、Worker がバッチ内のすべてのイベントをダウンストリームに送信する前に、何らかの問題で送信処理が中断されています。Worker はそのバッチ内の残りのイベントを破棄し、`component_discarded_events_total` メトリクスをインクリメントします。中断の原因としては、バックプレッシャー、Worker のシャットダウン、Worker の再起動などが考えられます。

中断が Worker の再起動またはシャットダウンによるものかを調査するには、エラーのタイムスタンプを、`Vector has stopped` や `Shutting down...` などの Worker ライフサイクルログ、または同じ時期のポッドやコンテナの再起動イベントと照合します。

エラーがバックプレッシャーによるものかを調査するには、[Observability Pipelines Overview][29] ダッシュボードを使用してトラブルシューティングを行います。パイプライン ID、ホスト、Worker ID、コンポーネントでフィルタリングできます。以下を確認します: 

1. 宛先バッファの使用率
    - バッファが最大容量に近い状態は、バックプレッシャーの兆候です。トラフィックの急増を吸収してバックプレッシャーを軽減するために、[ディスクバッファの選択][26] またはバッファサイズの増加を検討します。バッファの使用率を監視するには、[バッファメトリクス][25] を参照します。
2. Worker の CPU 使用率
    - トラフィックの急増時に Worker の CPU 使用率が高い状態が続く場合は、パイプラインの計算能力が不足していることを示しています。Worker のサイジングとオートスケーリングに関するガイダンスについては、[Best practices for scaling Observability Pipelines][27] を参照します。
    - Sensitive Data Scanner プロセッサは CPU 負荷が高く、CPU 使用率が上昇する原因となる場合があります。詳細については、[Best practices to optimize performance][28] を参照します。

## パイプラインの一般的な問題 {#general-pipeline-issues}

### 環境変数の不足 {#missing-environment-variable}

`Configuration is invalid. Missing environment variable $<env_var>` というエラーが表示される場合は、Worker のインストール時にソース、プロセッサ、宛先の環境変数を追加したことを確認します。ソース、プロセッサ、宛先の環境変数の一覧については、[Environment Variables][18] を参照します。

## ログパイプラインの問題 {#logs-pipeline-issues}

### 宛先に転送されないログ {#logs-are-not-getting-forwarded-to-the-destination}

コマンド `netstat -anp | find "<port_number>"` を実行し、宛先がリッスンしているポートを他のサービスが使用していないことを確認します。

### 宛先でのログの遅延 {#seeing-delayed-logs-at-the-destination}

Observability Pipelines の宛先は、ダウンストリームの統合先に送信する前にイベントをバッチ処理します。例えば、Amazon S3、Google Cloud Storage、Azure Storage の各宛先には、900 秒のバッチタイムアウトが設定されています。他のバッチパラメータ (最大イベント数と最大バイト数) が 900 秒のタイムアウト内に満たされない場合、バッチは 900 秒でフラッシュされます。これは、宛先コンポーネントがダウンストリームの統合先にイベントのバッチを送信するまでに最大 15 分かかる可能性があることを意味します。

各宛先のバッチパラメータは以下のとおりです: 

{{% observability_pipelines/destination_batching %}}

詳細については、[宛先のイベントバッチ処理][6] を参照します。

## コンポーネントの問題 {#component-issues}

### クォータ状態の同期失敗エラー {#failed-to-sync-quota-state-error}

クォータプロセッサは、Datadog 組織内のすべての Worker 間で同期されます。同期には、組織あたりの Worker 数にデフォルトで 50 のレート制限があります。組織の Worker 数が 50 を超える場合: 
- プロセッサは実行を継続しますが、他の Worker と正しく同期されないため、クォータ制限に達した後もログが送信される可能性があります。
- Worker は `Failed to sync quota state errors` を出力します。
- 組織あたりのデフォルトの Worker 数を増やしたい場合は、[サポートにお問い合わせください][20]。

### 生成されたメトリクスへのログのタイムスタンプではなく処理時刻の付与 {#generated-metrics-are-timestamped-with-the-processing-time-instead-of-the-log-timestamp}

Generate Metrics プロセッサによって生成されたメトリクスに、ログ上のタイムスタンプではなくログの処理時刻が付与されている場合は、ログの `timestamp` が文字列形式かどうかを確認します。Generate Metrics プロセッサでは、`timestamp` フィールドが解析済みのタイムスタンプ型である必要があります。手順については、[文字列のタイムスタンプをタイムスタンプ形式に変換する][23] を参照します。

###  タイムスタンプフィールドの変換エラー {#error-converting-timestamp-field}

Databricks (Zerobus) 宛先を使用していて、以下のような Worker エラーが表示される場合は、ログのタイムスタンプが文字列形式かどうかを確認します: 

```
Protobuf encoding failed: Error converting timestamp field: Can't convert '2012-04-23T10[41]15Z' to i64: invalid digit found in string
```

ログのタイムスタンプが文字列形式で、Databricks テーブルのタイムスタンプ列が `TIMESTAMP` 型として宣言されている場合は、文字列のタイムスタンプをタイムスタンプ形式に変換する必要があります。詳細については、[文字列のタイムスタンプをタイムスタンプ形式に変換する][22] を参照します。

[1]: /ja/help/
[2]: https://app.datadoghq.com/observability-pipelines
[3]: /ja/logs/explorer/search_syntax/
[4]: /ja/observability_pipelines/configuration/set_up_pipelines/#set-up-a-pipeline
[5]: /ja/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/#bootstrap-options
[6]: /ja/observability_pipelines/destinations/#event-batching-intro
[7]: https://app.datadoghq.com/logs/
[8]: /ja/containers/docker/log/?tab=containerinstallation#linux
[9]: /ja/containers/guide/container-discovery-management/?tab=helm#setting-environment-variables
[10]: /ja/observability_pipelines/configuration/install_the_worker/#index-your-worker-logs
[11]: /ja/observability_pipelines/install_the_worker#uninstall-the-worker
[12]: https://app.datadoghq.com/logs
[13]: /ja/observability_pipelines/monitoring_and_troubleshooting/worker_cli_commands/
[14]: https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/7/html/security_guide/sec-port_forwarding#sec-Adding_a_Port_to_Redirect
[15]: /ja/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/#enable-the-health-check-endpoint-and-the-liveness-and-readiness-probes
[16]: /ja/observability_pipelines/sources/#tls-certificates
[17]: https://app.datadoghq.com/organization-settings/remote-config/setup
[18]: /ja/observability_pipelines/guide/environment_variables/
[19]: /ja/remote_configuration/#security-considerations
[20]: /ja/help/
[21]: /ja/observability_pipelines/configuration/install_the_worker/#add-domains-to-firewall-allowlist
[22]: /ja/observability_pipelines/destinations/databricks#convert-string-timestamps-to-timestamp-format
[23]: /ja/observability_pipelines/processors/generate_metrics/#convert-string-timestamp-to-timestamp-format
[24]: /ja/observability_pipelines/scaling_and_performance/buffering_and_backpressure/#destination-buffers
[25]: /ja/observability_pipelines/scaling_and_performance/buffering_and_backpressure/#buffer-metrics
[26]: /ja/observability_pipelines/scaling_and_performance/buffering_and_backpressure/#choosing-buffer-types
[27]: /ja/observability_pipelines/scaling_and_performance/best_practices_for_scaling_observability_pipelines/
[28]: /ja/observability_pipelines/processors/sensitive_data_scanner/?tab=libraryrules#best-practices-to-optimize-performance
[29]: https://app.datadoghq.com/dash/integration/32326/observability-pipelines-overview
[30]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/?tab=sources#component-metrics
[31]: /ja/observability_pipelines/monitoring_and_troubleshooting/monitoring_pipelines/
[32]: /ja/getting_started/site/
[33]: /ja/observability_pipelines/guide/configure_durable_disk_buffers_on_kubernetes/