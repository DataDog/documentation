---
description: Worker の統計とログを確認する方法、および tap コマンドと top コマンドを使用してイベントを調査し、Observability
  Pipelines のセットアップに関する問題を診断する方法について説明します。
disable_toc: false
title: トラブルシューティング
---
## 概要 {#overview}

Datadog Observability Pipelines (OP) で想定外の動作が発生した場合、このガイドでよくある問題を確認すると迅速に解決できる可能性があります。引き続き問題が解決しない場合は、[Datadog サポート][1]へお問い合わせください。

## Observability Pipelines Worker の統計とログを表示する {#view-observability-pipelines-worker-stats-and-logs}

アクティブなパイプラインで実行されている Observability Pipelines Workers に関する情報を表示するには、以下を実行します。

1. [Observability Pipelines][2] に移動します。
1. パイプラインを選択します。
1. タブ {{< ui >}}Workers{{< /ui >}} をクリックして、Worker のメモリと CPU の利用率、トラフィックの統計、およびエラーを確認します。
1. Worker のステータスとバージョンを確認するには、{{< ui >}}Latest Deployment & Setup{{< /ui >}} タブをクリックします。
1. Worker のログを確認するには、ページの右上にある歯車アイコンをクリックし、{{< ui >}}View OPW Logs{{< /ui >}} を選択します。ログをフィルタリングする方法の詳細については、[Logs Search Syntax][3] を参照してください。特定の Worker のログを表示するには、検索クエリに `@op_worker.id:<worker_id>` を追加します。<br>**注**: Observability Pipelines Worker のログが表示されない場合は、Log Management に[ワーカーログをインデックス化している][10]ことを確認します。

## パイプラインを通じて送信されたイベントを確認してセットアップの問題を特定する {#inspect-events-sent-through-your-pipeline-to-identify-setup-issues}

Observability Pipelines Workers にローカルアクセスできる場合は、`tap` コマンドを使用して、パイプラインのソースとプロセッサーを通じて送信された生データを表示します。

### Observability Pipelines Worker API を有効にする {#enable-the-observability-pipelines-worker-api}

 Observability Pipelines Worker API を使用すると、`tap` および `top` コマンドを使用して Worker のプロセスとやり取りできます。[パイプラインを設定する][4]際に提供される Helm チャートを使用している場合、API はすでに有効になっています。使用していない場合は、環境変数 `DD_OP_API_ENABLED` が `/etc/observability-pipelines-worker/bootstrap.yaml` で`true` に設定されていることを確認してください。詳細については、[ブートストラップオプション][5]を参照してください。これにより、API が `localhost` とポート `8686` でリッスンするように設定されます。これは `tap` の CLI で想定されている設定です。

 **注**: `/health` エンドポイントを公開する方法の手順については、[ライブネスプローブとレディネスプローブを有効にする][15]を参照してください。エンドポイントが公開された後、ロードバランサーを構成して `/health` API エンドポイントを使用し、Worker が起動および実行していることを確認します。

### コンポーネント ID を見つける {#find-the-component-id}

ソース、プロセッサー、または送信先のコンポーネント ID は、それらに [`tap`](#use-tap-to-see-your-data) したり、`component_id` タグを使用して[コンポーネントメトリクス][30]を表示したりするために必要です。

{{< tabs >}}
{{% tab "コマンドライン" %}}

`top` コマンドを使用してコンポーネント ID を見つけます。

```
observability-pipelines-worker top
```

コマンドとオプションのリストについては、[Worker CLI コマンド][1]を参照してください。

[1]: /ja/observability_pipelines/monitoring_and_troubleshooting/worker_cli_commands/

{{% /tab %}}
{{% tab "UI" %}}

UI でコンポーネント ID をコピーするには、以下を実行します。

1. [Observability Pipelines][1] に移動します。
1. パイプラインを選択します。
1. コンポーネントのサイドパネルを開きます。
    - ソースまたは送信先については、コンポーネントをクリックします。
    - プロセッサーについては、コンポーネントにカーソルを合わせ、グラフアイコンをクリックします。
1. サイドパネル上部にあるコンポーネント名の横のコピーアイコンをクリックします。

[1]: https://app.datadoghq.com/observability-pipelines

{{% /tab %}}
{{< /tabs >}}

### `tap` を使用してデータを表示する {#use-tap-to-see-your-data}

Worker と同じホスト上にいる場合、次のコマンドを実行してコンポーネントの出力を `tap` します。

```
observability-pipelines-worker tap <component_ID>
```

コンテナ化環境を使用している場合、`docker exec` または `kubectl exec` コマンドを使用してコンテナ内でシェルを起動し、上記の `tap` コマンドを実行します。

コマンドとオプションのリストについては、[Worker コマンド][13]を参照してください。

## デバッグログの有効化 {#enable-debug-logs}

デバッグログを表示するには、`VECTOR_LOG` 環境変数を `debug` に設定して Worker を再起動します。たとえば、Docker で Worker を実行している場合は、`-e VECTOR_LOG=debug` を `docker run` コマンドに追加します。

```
docker run -i -e DD_API_KEY=<DATADOG_API_KEY> \
   -e DD_OP_PIPELINE_ID=<PIPELINE_ID> \
   -e VECTOR_LOG=debug \
   datadog/observability-pipelines-worker run
```

## Pod とクラスター名を使用して Kubernetes 環境で Worker を特定する {#identify-workers-in-a-kubernetes-environment-using-pod-and-cluster-names}

{{% observability_pipelines/install_worker/pod_cluster_name_worker %}}

## Worker ログの問題 {#worker-logs-issues}

### Log Explorer に Worker ログがない {#no-worker-logs-in-log-explorer}

[Log Explorer][12] に Worker ログが表示されない場合は、ログパイプラインで除外されていないことを確認します。Worker ログは、最適な機能のために Log Management にインデックスされる必要があります。ログは、Worker のステータス、バージョン、エラーなどのデプロイ情報を提供し、Observability Pipelines UI に表示されます。ログは、Worker またはパイプラインの問題をトラブルシューティングする上でも役立ちます。Worker ログが Log Management にインデックスされていない場合、最新のデプロイとセットアップタブには現在の Worker のステータスではなく、読み込み中の状態が表示され続けます。すべての Worker ログには `source:op_worker` タグがあります。

### Observability Pipelines ログの重複 {#duplicate-observability-pipelines-logs}

[Log Explorer][7] に重複した Observability Pipelines ログが表示され、Agent が Docker コンテナで実行されている場合は、`DD_CONTAINER_EXCLUDE_LOGS` 環境変数を使用して Observability Pipelines ログを除外する必要があります。Helm については、`datadog.containerExcludeLogs` を使用します。これにより、Worker が独自のログを Datadog に直接送信するため、重複ログが防止されます。詳細については、[Docker Log Collection][8] または [Helm の環境変数を設定する][9]を参照してください。

## Worker の問題とエラー {#worker-issues-and-errors}

### Worker の新しいバージョンをインストールする際のエラー発生 {#getting-an-error-when-installing-a-new-version-of-the-worker}

古いバージョンの Worker が実行されているインスタンスに新しいバージョンの Worker をインストールしようとすると、エラーが発生します。新しいバージョンの Worker をインストールする前に、古いバージョンを[アンインストール][11]する必要があります。

### Worker が起動しない {#worker-is-not-starting}

Worker が起動しない場合、Worker ログは Datadog に送信されておらず、トラブルシューティングのために Log Explorer に表示されていません。ローカルでログを表示するには、次のコマンドを使用します。

- VM ベース環境の場合:
    ```
    sudo journalctl -u observability-pipelines-worker.service -b
    ```

- Kubernetes の場合:
    ```
    kubectl logs <pod-name>
    ```
    An example of `<pod-name>` is `opw-observability-pipelines-worker-0`.

### Kubernetes で永続化を使用する場合のマルチアタッチエラー {#multi-attach-error-when-using-persistence-on-kubernetes}

送信先で[ディスクバッファリング][24]を有効にしていて、Kubernetes が Worker Pod を新しいノードに再スケジュールした後、その Pod がボリュームのマルチアタッチエラーによって `Pending` の状態で停止している場合、これは想定される動作です。このエラーは、前のノードの永続ボリュームのデタッチが完了していないために発生します。Pod は自動的に復旧します。

Datadog では、このエラーが発生した場合でも、Worker StatefulSet のデフォルトの `podManagementPolicy: Parallel` 設定を維持することを推奨しています。`OrderedReady` に切り替えるとエラーの発生頻度は低下しますが、終了中のレプリカが正常なシャットダウンを完了するまで、StatefulSet のスケールアップがブロックされます。これにより、イベントの急増に対するパイプラインの応答が遅くなります。

### 証明書の検証に失敗 {#certificate-verify-failed}

`certificate verify failed` と `self-signed certificate in certificate chain` に関するエラーが表示された場合は、[TLS 証明書][16]を参照してください。Observability Pipelines は、安全でないため自己署名証明書を受け入れません。

### Remote Configuration の読み込みエラー {#remote-configuration-loading-errors}

Worker は [Remote Configuration][17] を使用して、Observability Pipelines UI でデプロイしたパイプラインを読み込みます。Worker は Remote Configuration に到達できない場合、現在のパイプラインの実行を継続し、再試行を繰り返します。Worker は読み込みに失敗する新しいパイプラインを受信した場合、以前のパイプラインを停止します。パイプラインが正常に読み込まれるまで、その Worker を通じてデータが流れることはありません。

Worker は 5 秒ごとに構成の変更を確認するため、Datadog に到達できない Worker は 1 分間に約 12 件のエラーログを書き込みます。このレートは再試行ループでは想定される動作であり、問題が悪化していることを意味するものではありません。対処が必要かどうかを判断するには、Worker が記録しているエラーと、そのエラーが続いている期間を確認します。

**注**: [パイプラインメトリクス][30]と[モニター][31]を使用してパイプラインの問題を検出し、Worker のエラーログと警告ログを使用して原因を調査します。

#### 対応が必要な Remote Configuration エラー {#remote-configuration-errors-that-require-action}

以下の各エラーについて、記載されているアクションを実行します。

`Fatal error, worker will now exit.`
: **説明**: 構成の再読み込み中に回復不能なエラーが発生しました。このメッセージは通常、`Failed to reload remote configuration.` ログの `errors` フィールドに表示されます。
: **影響**: Worker が停止します。
: **アクション**: 直ちに調査してください。ログの `errors` フィールドを確認し、Worker が再起動しているかどうかを確認します。

`Please ensure that the API key you are using is scoped for RC...`または `Please ensure your organisation is enabled for RC...`
: **説明**: API キーに Remote Configuration スコープがないか、組織で Remote Configuration が有効になっていません。
: **影響**: Worker が終了し、再試行しません。
: **アクション**: Remote Configuration が[組織および Worker API キーに対して有効][17]になっていることを確認してから、Worker を再起動します。Remote Configuration のために実装されている安全対策に関する情報は、[セキュリティに関する考慮事項][19]を参照してください。

`Configuration is invalid.`
: **説明**: デプロイされたパイプラインの検証に失敗しました。
: **影響**: 以前のパイプラインが停止し、そのパイプラインを通じてデータが送信されなくなります。Worker は `status:errored` を報告します。
: **アクション**: ログの `errors` フィールドで詳細を確認し、Observability Pipelines UI でパイプラインを修正および再デプロイします。Worker は無効なバージョンを再試行しませんが、次に受信する有効なバージョンを読み込みます。問題が解決しない場合は、[Datadog サポート][1]にお問い合わせください。

`Failed to reload remote configuration.`
: **説明**: 新しいパイプラインが構築されましたが、開始に失敗しました。たとえば、ポートがすでに使用されているか、送信先設定が無効です。
: **影響**: 以前のパイプラインが停止し、その Worker をデータが流れなくなります。Worker は `status:errored` を報告します。
: **アクション**: 詳細については、ログの `errors` フィールドを確認してください。Worker は 5 秒ごとに同じパイプラインを再試行します。一時的に使用されているポートなど、一時的な問題は自動的に解決されます。それ以外の場合は、パイプラインを修正して再デプロイします。問題が解決しない場合は、[Datadog サポート][1]にお問い合わせください。

`RC client wasn't initialized, will retry.`
: **説明**: Worker が起動時に Remote Configuration に到達できません。Worker は 30 秒ごとに再試行します。
: **影響**: その Worker ではパイプラインが実行されません。
: **アクション**: エラーが 5 分以上続く場合は、ネットワーク、プロキシ、DNS、および `DD_SITE` 設定を確認してください。詳細については、[ファイアウォール許可リストにドメインを追加する][21]を参照してください。

`Received config is not valid JSON.`、`Received config version is invalid.`、または `Unexpected config type`
: **説明**: Worker が Remote Configuration から不正な形式のペイロードを受信しました。
: **影響**: 構成の変更が適用されません。
: **アクション**: [Datadog サポート][1]にお問い合わせください。

#### 一時的な Remote Configuration エラー {#transient-remote-configuration-errors}

以下のエラーが続く場合にのみ調査します。

`Failed to update remote configuration.` または `Failed to fetch remote configuration target.`
: **説明**: ネットワークの問題、タイムアウト、またはサーバーエラーが原因で、Remote Configuration への単一のリクエストが失敗しました。
: **影響**: なし。現在のパイプラインは実行を継続します。
: **調査のタイミング**: エラーが 15 分以上続く場合、またはすべての Worker で同時に発生する場合。その場合、Worker は UI で行ったパイプラインの変更を受け取りません。ファイアウォールとプロキシ設定で、Worker から [Datadog サイト][32]へのアウトバウンドトラフィックが許可されていることを確認します。許可するドメインの一覧については、[ファイアウォール許可リストにドメインを追加する][21]を参照してください。

### Worker がソースからログを受信していない {#the-worker-is-not-receiving-logs-from-the-source}

ソースが Worker にログを送信するように設定されている場合、Worker がリッスンしているポートとソースがログを送信しているポートが同じであることを確認します。

RHEL を使用していて、1 つのポート (例: UDP/514) から Worker がリッスンしているポート (例: UDP/1514、特権のないポート) にログを転送する必要がある場合、[`firewalld`][14] を使用してポート 514 からポート 1514 にログを転送できます。

### 接続失敗エラー {#failed-to-connect-error}

次のようなエラーが表示された場合:

```
Failed to connect to 34.44.228.240 port 80 after 56 ms: Couldn't connect to server
```

```
connect to 35.82.252.23 port 80  failed: Operation timed out
```

```
Failed to connect to ab52a1d16fxxxxxxxabd90c7526a1-1xxxx.us-west-2.elb.amazonaws.com port 80 after 225027 ms: Couldn't connect to server
```

行うべきこと:

- ソースと Worker の間にファイアウォールがある場合、ソースと Worker の間で選択されたポートを介してトラフィックが許可されていることを確認します。
- Worker と送信先の間にファイアウォールがある場合、定義されたポートを介して Worker から送信先へのトラフィックが許可されていることを確認します。

ソースの場所から `curl` コマンドを使用して、Observability Pipelines Worker エンドポイントへの接続性をテストできます。ただし、ソースマシンへのシェルアクセスが必要です。たとえば、Datadog Agent ソースがある場合、curl コマンドは次のようになります。

```
curl --location 'http://ab52a1d102c6f4a3c823axxx-xxxxx.us-west-2.elb.amazonaws.com:80/api/v2/logs' -d '{"ddsource": "my_datadog","ddtags": "env:test","hostname": "i-02a4fxxxxx","message": "hello","service": "test"}' -v
```

使用する curl コマンドは、使用しているポート、パス、およびソースからの想定されるペイロードに基づいています。

**注**: ファイアウォールを使用している場合、許可リストに追加する必要があるドメインのリストについては、[ファイアウォール許可リストにドメインを追加する][21]を参照してください。

### ファイルが多すぎるエラー {#too-many-files-error}

`Too many files` エラーが表示され、Worker プロセスが繰り返し再起動する場合、ホストのファイル記述子制限が低いためかもしれません。Linux 環境でこの問題を解決するには、systemd サービス構成で `LimitNOFILE` を `65,536` に設定してファイル記述子制限を増やします。

### ソース送信が途中で中断された {#source-send-interrupted-mid-flight}

`Source send interrupted mid-flight; pipeline may be overloaded or shutting down` エラーログが表示される場合、Worker がバッチ内のすべてのイベントをダウンストリームに送信する前に、何らかの問題によって送信操作が中断されています。Worker はそのバッチ内の残りのイベントを破棄し、`component_discarded_events_total` メトリクスをインクリメントします。中断の原因としては、バックプレッシャー、Worker のシャットダウン、または Worker の再起動などが考えられます。

中断が Worker の再起動またはシャットダウンによるものかどうかを調査するには、エラーのタイムスタンプと、`Vector has stopped`、`Shutting down...` などの Worker のライフサイクルログ、または同時期の Pod やコンテナの再起動イベントを関連付けて確認します。

エラーがバックプレッシャーによるものかどうかを調査するには、[Observability Pipelines Overview][29] ダッシュボードを使用してトラブルシューティングを行います。パイプライン ID、ホスト、Worker ID、およびコンポーネントでフィルタリングできます。次の項目を確認します。

1. 送信先バッファの使用率
    - 最大容量に近いバッファは、バックプレッシャーの兆候です。[ディスクバッファの選択][26]を検討するか、バッファサイズを増やしてトラフィックの急増を吸収し、バックプレッシャーを軽減します。バッファの使用率を監視するには、[バッファメトリクス][25]を参照してください。
2. Worker CPU 使用率
    - トラフィックの急増時に Worker の CPU 使用率が高い状態が続く場合は、パイプラインの計算能力が不足していることを示します。Worker のサイジングとオートスケーリングに関するガイダンスについては、[Observability Pipelines スケーリングのベストプラクティス][27]を参照してください。
    - Sensitive Data Scanner プロセッサーは CPU 負荷が高く、CPU 使用率が高くなる原因にもなります。詳細については、[パフォーマンスを最適化するためのベストプラクティス][28]を参照してください。

## 一般的なパイプラインの問題 {#general-pipeline-issues}

### 環境変数の欠落 {#missing-environment-variable}

`Configuration is invalid. Missing environment variable $<env_var>` エラーが表示された場合、Worker をインストールする際に、ソース、プロセッサー、および送信先の環境変数を追加することを確認します。ソース、プロセッサー、および送信先の環境変数のリストについては、[環境変数][18]を参照してください。

## ログパイプラインの問題 {#logs-pipeline-issues}

### ログが送信先に転送されていない {#logs-are-not-getting-forwarded-to-the-destination}

`netstat -anp | find "<port_number>"` コマンドを実行して、送信先がリッスンしているポートがほかのサービスによって使用されていないことを確認します。

### 送信先での遅延ログの確認 {#seeing-delayed-logs-at-the-destination}

Observability Pipelines の送信先は、下流のインテグレーションに送信する前にイベントをバッチ処理します。たとえば、Amazon S3、Google Cloud Storage、Azure Storage の送信先には、900 秒のバッチタイムアウトがあります。ほかのバッチパラメーター (最大イベント数と最大バイト数) が 900 秒のタイムアウト内に満たされない場合、バッチは 900 秒でフラッシュされます。これは、送信先コンポーネントが下流のインテグレーションにイベントのバッチ送信に最大 15 分かかる可能性があることを意味します。

各送信先のバッチパラメーターは次のとおりです。

{{% observability_pipelines/destination_batching %}}

詳細については、[送信先のイベントのバッチ処理][6]を参照してください。

## コンポーネントの問題 {#component-issues}

### クォータ状態の同期失敗エラー {#failed-to-sync-quota-state-error}

クォータプロセッサーは、Datadog 組織内のすべての Worker で同期されています。同期には、組織ごとに 50 Worker のデフォルトのレート制限があります。組織の Worker が 50 を超える場合:
- プロセッサーは実行を続けますが、ほかの Worker と正しく同期しないため、クォータ制限を超えた後にログが送信されることがあります。
- Worker は `Failed to sync quota state errors` を出力します。
- 組織ごとのデフォルトの Worker 数を増やしたい場合は、[サポートにお問い合わせ][20]ください。

### 生成されたメトリクスには、ログのタイムスタンプではなく処理時間がタイムスタンプとして付与されます {#generated-metrics-are-timestamped-with-the-processing-time-instead-of-the-log-timestamp}

Generate Metrics プロセッサーによって生成されたメトリクスに、ログのタイムスタンプではなくログの処理時間が付与されている場合は、ログの `timestamp` が文字列形式になっているかどうかを確認します。Generate Metrics プロセッサーでは、`timestamp` フィールドが解析済みのタイムスタンプ型である必要があります。詳細については、[文字列タイムスタンプをタイムスタンプ形式に変換する][23]を参照してください。

###  タイムスタンプフィールドの変換エラー {#error-converting-timestamp-field}

Databricks (Zerobus) 送信先を使用していて、以下のような Worker エラーが表示された場合は、ログのタイムスタンプが文字列形式になっているかどうかを確認します。

```
Protobuf encoding failed: Error converting timestamp field: Can't convert '2012-04-23T10[41]15Z' to i64: invalid digit found in string
```

ログのタイムスタンプが文字列形式で、Databricks テーブルに `TIMESTAMP` タイプとして宣言されたタイムスタンプ列がある場合、文字列タイムスタンプをタイムスタンプ形式に変換する必要があります。詳細については、[文字列タイムスタンプをタイムスタンプ形式に変換する][22]を参照してください。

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