---
description: ファイルローテーション後に報告された未読ログデータを調査し、Datadog Agent のログパイプラインにおけるバックプレッシャーを特定します。
further_reading:
- link: /agent/logs/log_transport/
  tag: ドキュメント
  text: ログ用 Agent トランスポート
- link: /agent/logs/advanced_log_collection/
  tag: ドキュメント
  text: 高度なログ収集
- link: /logs/guide/mechanisms-ensure-logs-not-lost/
  tag: ガイド
  text: ログの損失を防ぐメカニズム
- link: /agent/troubleshooting/send_a_flare/
  tag: ドキュメント
  text: Agent Flare の送信
title: 欠落したログバイトのトラブルシューティング
---
## 概要 {#overview}

Datadog Agent はアプリケーションログを収集し、Datadog に送信します。ファイルにログを書き込むアプリケーションの場合、Agent は新しいエントリが追加されるたびにそれらのファイルを読み取ります。アプリケーションは多くの場合、ログファイルがサイズや期間の制限に達すると、アクティブなファイルを新しいものに置き換えてローテーションします。

Agent がローテーションされたファイルの末尾に到達する前に読み取りを停止した場合、残りのデータは Datadog に送信されません。Agent はこれを **欠落したログバイト**として報告します。[Log Explorer][11] でログに欠落が見つかったり、[Agent ログファイル][10]に警告が表示されたりすることがあります: 

```text
WARN | After rotation close timeout (60s), there were 148213 bytes remaining unread for file "/var/log/app/app.log". These unread logs are now lost. Consider increasing DD_LOGS_CONFIG_CLOSE_TIMEOUT
```

Agent はローテーションを検出した後、`logs_config.close_timeout`(デフォルトでは 60 秒)の間、ローテーションされたファイルの読み取りを継続します。このタイムアウトが経過した時点で未読データが残っている場合、Agent はファイルを閉じ、上記の警告を書き込みます。

## 考えられる原因 {#possible-causes}

バックプレッシャーは、Agent のログパイプラインのステージが処理に追いつけず、前のステージやファイルの読み取りが遅くなったときに発生します。頻繁なローテーションや大量のログも、Agent がタイムアウト内に処理を完了できない原因となる可能性があります。

- ネットワーク、プロキシ、認証、またはインテークのエラーが原因で、Agent が Datadog インテークにペイロードを配信できません。
- ネットワークまたはインテークのレイテンシーにより、正常に送信されるログの送信速度が低下しています。
- エンコーディング、バッチ処理、または圧縮がログパイプラインを制限しています。
- 処理ルールまたは複数行処理がログパイプラインを制限しています。
- ログの生成速度が、Agent で利用可能な CPU またはネットワークの処理能力を超えています。
- ダウンストリームのパイプラインが飽和していない場合でも、ローテーション間隔中に書き込まれたデータを Agent が読み取る前に、影響を受けるファイルがローテーションされます。

## 欠落したログバイトの診断 {#diagnose-missing-log-bytes}

1. [Agent ログファイル][10]でローテーションの警告を検索します。影響を受けるファイルパス、タイムスタンプ、および未読バイト数を記録します。
2. Agent 7.82.0 以降を使用している場合は、[status コマンド][1]を実行し、[Logs Agent のバックプレッシャーを解釈する](#interpret-logs-agent-backpressure)セクションを確認します。保持されている履歴と警告のタイムスタンプを比較します。
3. **Logs Agent のバックプレッシャー**テーブルの複数の行が飽和状態になっている場合は、`destination_reliable_N`、`worker`、`strategy`、`processor`の順に調査します。[チューニングアクションを選択する](#choose-a-tuning-action)セクションを使用して、リスト内の最初の飽和コンポーネントに対する次のステップを選択します。
4. 関連する変更を 1 つ適用し、別のコンポーネントに対処する前に、代表的なログ量の下で[結果を検証する](#verify-the-result)セクションに従って結果を検証します。
5. Agent が必要なログ量を処理できない場合は、[ログ量を減らす](#reduce-log-volume)セクションに従います。

Agent ログファイルを検索せずに欠落したログバイトを検出するには、`datadog.agent.logs.bytes_missed`メトリクスを使用します。このメトリクスは、Agent がローテーションされたファイルを閉じる前に読み取れなかったバイト数をカウントします。Agent がログデータを失ったときにアラートを受け取るには、このメトリクスで[メトリクスモニター][13]を作成します。

### Logs Agent のバックプレッシャーを解釈する {#interpret-logs-agent-backpressure}

Agent バージョン 7.82.0 以降では、[status コマンド][1]に**Logs Agent のバックプレッシャー**セクションが含まれます。このセクションでは、プロセッサ、バッチ処理戦略、送信側ワーカー、および送信先の最近の利用状況を報告します。ピーク時の利用率を約 10 時間、飽和状態の継続時間の詳細を 30 分間保持します。

{{< code-block lang="shell" >}}sudo datadog-agent status{{< /code-block >}}

このセクションは、[Agent flare][2] 内の `status.log`にもあります。履歴は Agent の再起動時にリセットされるため、再起動前に flare を取得します。

```text
Logs Agent Backpressure
=======================

  Overall state: SATURATED
  Reason: destination_reliable_0 pipeline q0s0 is currently saturated (saturated for 3m20s in the last 30m)

  Component              Instance Current   5m avg/max    30m avg/max    2h max    5h max    10h max    30m saturated    Last saturated
  processor              0        20%       18/26%        15/41%         55%       55%       55%        0s               -
  strategy               0        14%       12/19%        13/22%         22%       22%       22%        0s               -
  worker                 q0s0     46%       43/63%        27/63%         63%       63%       63%        0s               -
  destination_reliable_0 q0s0     93%       82/93%        71/93%         93%       93%       93%        3m20s            12:09:42
```

`destination_reliable_0`が飽和状態であるため、プロセッサやバッチ処理の設定を変更する前に、[配信エラーを解決する](#resolve-delivery-errors)セクションに従います。

#### 全体の状態 {#overall-state}

| 状態 | 意味 |
| --- | --- |
| `HEALTHY` | どのコンポーネントも飽和しておらず、過去 30 分間に飽和したコンポーネントもありません。|
| `WARNING` | 飽和しているコンポーネントはありませんが、過去 30 分間に少なくとも 1 つが飽和していました。`Last saturated`を欠落バイトの警告タイムスタンプと比較します。|
| `SATURATED` | 少なくとも 1 つのコンポーネントが、現在の 15 秒間のウィンドウ内で飽和しきい値に達しました。|

飽和とは、コンポーネントがサンプリングされた時間の少なくとも 90% を、待機ではなく稼働に費やしたことを意味します。ローテーション警告を使用して損失を確認し、テーブルを使用して考えられる制約を特定します。

#### テーブルの列 {#table-columns}

| 列 | 意味 |
| --- | --- |
| `Component` | ログのパイプラインステージ。[チューニングアクションを選択する](#choose-a-tuning-action)セクションを参照します。|
| `Instance` | パイプラインまたは送信先インスタンス。|
| `Current` | 約 15 秒間にわたって平滑化された利用率。|
| `5m avg/max`および `30m avg/max` | 指定されたウィンドウ期間中の平均利用率とピーク利用率。 |
| `2h max`、`5h max`、および`10h max` | 指定された期間中のピーク利用率。|
| `30m saturated` | 過去 30 分間に利用率が 90% 以上だった時間。|
| `Last saturated` | 保持されている最新の飽和サンプルの時刻。`-`は、保持されたサンプルが利用できないことを意味します。|

## Agent によるローテーション済みファイルの読み取り時間の延長 {#give-the-agent-more-time-to-read-rotated-files}

Agent がローテーションされたファイルの読み取りを完了するのにデフォルトの 60 秒以上かかる場合は、`logs_config.close_timeout`を増やします。180 秒のタイムアウトを使用するには: 

{{< tabs >}}
{{% tab "設定ファイル" %}}

{{< code-block lang="yaml" filename="datadog.yaml" >}}
logs_config:
  close_timeout: 180
{{< /code-block >}}

{{% /tab %}}
{{% tab "環境変数" %}}

```shell
DD_LOGS_CONFIG_CLOSE_TIMEOUT=180
```

{{% /tab %}}
{{< /tabs >}}

タイムアウトを変更した後、代表的なログ量の下で[Agent ログファイル][10]を検索し、新しいローテーション警告がないか確認します。警告が続く場合は、タイムアウトを再度増やすか、[チューニングアクションを選択する](#choose-a-tuning-action)セクションを使用して、飽和状態のコンポーネントに対するアクションを選択します。タイムアウトを長くすると、ローテーションされたファイルが開いたままになり、ファイル記述子とディスクの使用量が増加する可能性があります。

Agent が一致するすべてのファイルを追跡していない場合は、代わりに `logs_config.open_files_limit`を確認します。設定の詳細については、[Agent が追跡するログファイル数を増やす][3]を参照します。

## Agent のチューニング{#tune-the-agent}

### チューニングアクションの選択 {#choose-a-tuning-action}

| コンポーネント| 解釈| 最初に参照するセクション|
| --- | --- | --- |
| `destination_reliable_N` | ログの送信が遅延しているか、再試行されています。| [配信エラーを解決する](#resolve-delivery-errors) |
| `worker` | ペイロードが送信待ちの状態です。| [配信エラーを解決する](#resolve-delivery-errors) |
| `strategy` | エンコーディング、バッチ処理、または圧縮の処理能力が上限に達しています。| [圧縮を無効にする](#disable-compression)か、[パイプラインの並列度を上げる](#increase-pipeline-parallelism) |
| `processor` | ログの処理能力が上限に達しています。| [ログ処理を削減する](#reduce-log-processing)か、[パイプラインの並列度を上げる](#increase-pipeline-parallelism) |

### 配信エラーを解決する{#resolve-delivery-errors}

`destination_reliable_N`が飽和状態の場合は、[Agent ログファイル][10]を開き、バイト欠落の警告が出た時刻付近のエントリを調べて、送信の失敗や再試行がないか確認します。認証、拒否、プロキシ、DNS、および接続エラーを解決します。[プロキシ設定][5]、[Datadog エンドポイントへのネットワークアクセス][6]、および [Datadog サイト][4]を確認します。

### 圧縮を無効にする{#disable-compression}

HTTPS 配信の場合、圧縮はデフォルトで有効になっています。`strategy`が飽和状態で、Agent の CPU 使用率が高い場合は、圧縮の無効化を検討します。これにより圧縮作業は軽減されますが、ペイロードサイズとログ取り込み先に送信されるバイト数が増加します:

{{< code-block lang="yaml" filename="datadog.yaml" >}}
logs_config:
  use_compression: false
{{< /code-block >}}

変更後、[status コマンド][1]を実行し、`strategy`の飽和時間が短縮されたことを確認します。ネットワーク使用量が上限に達した場合、または [Agent ログファイル][10]に新しい配信エラーが表示された場合は、圧縮を再度有効にします。

### パイプラインの並列度を上げる{#increase-pipeline-parallelism}

デフォルトでは、Agent は利用可能な論理 CPU ごとに 1 つ、最大 4 つのログパイプラインを実行します。

`processor`または `strategy`が飽和状態で、ホストの CPU に余裕がある場合は、`logs_config.pipelines`を増やします。例えば、Agent が利用できる論理 CPU が 8 つあるホストの場合:

{{< code-block lang="yaml" filename="datadog.yaml" >}}
logs_config:
  pipelines: 8
{{< /code-block >}}

パイプラインを追加すると、Agent が複数のログソースから収集する場合に役立ちます。1つのソースは、1つのパイプラインに割り当てられたままです。パイプラインを増やすと、Agent の CPU 使用量、メモリ使用量、および HTTP 送信の合計同時実行数が増加する可能性があります。変更後、[status コマンド][1]を実行し、対象のコンポーネントの飽和時間が短縮されたことを確認します。

### ログ処理を削減する{#reduce-log-processing}

`processor`が飽和状態の場合は、設定済みの[処理ルール][7]を確認します。グローバルルールは、Agent によって収集されたすべてのログに対して実行されます。ルールが 1 つのソースに適用される場合は、そのソースの統合設定に移動します:

{{< code-block lang="yaml" filename="conf.d/myapp.d/conf.yaml" >}}
logs:
  - type: file
    path: /var/log/app/app.log
    service: myapp
    source: myapp
    log_processing_rules:
      - type: exclude_at_match
        name: exclude_debug
        pattern: \[DEBUG\]
{{< /code-block >}}

グローバル `logs_config.processing_rules`およびソースレベルの `log_processing_rules`から重複するルールを削除します。Agent 7.82.0 以降、[自動複数行検出][8]がデフォルトで有効になっています。`processor`コンポーネントが飽和状態で、ログに複数行の集約が必要ない場合は、無効化を検討します:

{{< code-block lang="yaml" filename="datadog.yaml" >}}
logs_config:
  auto_multi_line_detection: false
{{< /code-block >}}

ソースの複数行フォーマットが既知である場合は、自動検出を使用する代わりに、[ソースレベルの `multi_line`処理ルールを設定][12]します。変更後、[status コマンド][1]を実行してプロセッサの飽和状態を比較し、[Log Explorer][11]で関連する行が正しくグループ化されたままになっていることを確認します。

## ログ量を削減する{#reduce-log-volume}

Agent が利用可能なホストとネットワークの容量内で必要なログ量を処理できない場合は、不要なログをフィルタリングします。`exclude_at_match`処理ルールは、一致するログがホストから送信される前に破棄します:

{{< code-block lang="yaml" filename="datadog.yaml" >}}
logs_config:
  processing_rules:
    - type: exclude_at_match
      name: exclude_health_checks
      pattern: GET /health
{{< /code-block >}}

フィルタが 1 つのログソースにのみ適用される場合は、代わりにソースレベルの `log_processing_rules`エントリを使用します。

## 結果を確認する{#verify-the-result}

実際の運用を想定したログ量で各変更をテストします:

1. status コマンドを実行します:
   {{< code-block lang="shell" >}}sudo datadog-agent status{{< /code-block >}}
2. 対象のコンポーネントの利用率が 90% 以上である時間が短縮されたことを確認します。全体的な状態は、飽和が解消された後も最大 30 分間は `WARNING`のままです。
3. [Agent ログファイル][10]で新しい `remaining unread`警告を検索します。

変更によって飽和状態または新たなローテーション警告の発生頻度が減らない場合は、変更を元に戻します。次に、[チューニングアクションの選択](#choose-a-tuning-action)セクションから次のアクションを選択します。飽和が別のコンポーネントに移動した場合は、そのコンポーネントに対してリストされているアクションを使用します。

## Datadog Support への問い合わせ{#contact-datadog-support}

このページの手順で問題が解決しない場合は、[Datadog Support に連絡][9]してください。パイプラインが飽和状態にある間、Agent を再起動する前に[フレア][2]を送信します。


## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/agent/configuration/agent-commands/#agent-status-and-information
[2]: /ja/agent/troubleshooting/send_a_flare/
[3]: /ja/logs/guide/increase-number-of-log-files-tailed/
[4]: /ja/getting_started/site/
[5]: /ja/agent/configuration/proxy/
[6]: /ja/agent/configuration/network/
[7]: /ja/agent/logs/advanced_log_collection/
[8]: /ja/agent/logs/auto_multiline_detection/
[9]: /ja/help/
[10]: /ja/agent/configuration/agent-log-files/
[11]: /ja/logs/explorer/
[12]: /ja/agent/logs/advanced_log_collection/#manually-aggregate-multi-line-logs
[13]: /ja/monitors/types/metric/