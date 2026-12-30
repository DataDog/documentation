---
description: Observability Pipelines Worker がどのようにログ内の異常を検出するかを学びます。
disable_toc: false
products:
- icon: logs
  name: ログ
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: ログ異常検知
---
{{< product-availability >}}

{{< callout url="#" btn_hidden="true" header="プレビューへの参加">}}
ログ異常検知はプレビュー版です。アクセスをリクエストするには、アカウントマネージャーにお問い合わせください。
{{< /callout >}}

## 概要 {#overview}

Observability Pipelines Worker は、宛先に送信されるログ内の異常を検出できます。Worker は、次の 2 種類の異常を検出します。

- 警告またはエラーのステータスを持つ新しいログパターン
- 警告またはエラーのステータスを持つログの急激な増加

Worker は、ログがすべてのプロセッサを通過した後、宛先に送信される前にこれらの異常を検出します。異常検知機能を使用すると、異常を集約して確認し、対処できます。例えば、大量の集約された `status:warn` ログを確認した場合、[Sample processor][1] を追加して、宛先に送信される前にそれらのログをサンプリングできます。

**注**: ログ異常検知は、Worker バージョン 2.25.0 以降で利用可能です。

## 異常の検出方法 {#how-anomalies-are-detected}

Worker は、以下のデータを Datadog に送信します。

- **ログシグネチャ**: 実際のログデータを含まず、ログの構造を記述するトークン化された表現。
- **サンプルログ**: 各 [ログパターン](#how-logs-are-grouped-by-patterns)のサンプルログで、1 分ごとに送信されます。シグネチャとは異なり、サンプルログにはログデータが含まれます。

Datadog はログをパターンにグループ化し、異常な動作を特定します。詳細については、[ログがパターンによってグループ化される仕組み](#how-logs-are-grouped-by-patterns) セクションを参照してください。

**注**: 新しいサービスから、または新しいパイプラインにログを送信する場合、Datadog はまずベースラインを確立するため、最初の異常を検知するまでに最大 24 時間かかることがあります。

### ログがパターンによってグループ化される仕組み {#how-logs-are-grouped-by-patterns}

ログは、以下の値が同じである場合に同じパターンと見なされます。

- シグネチャ (トークン化された `message` フィールド)
- `env`
- `source`
- `service`
- `status`
- パイプライン ID(識別子)
- 宛先

例えば、同じログが 2 つの宛先に送信された場合、それらは 2 つの別々のパターンを形成します。

### 異常ステータス {#anomaly-statuses}

各異常には、以下のいずれかのステータスが割り当てられます。

- {{< ui >}}Ongoing{{< /ui >}}: Worker が、異常なパターンを持つログを継続して受信しています。
- {{< ui >}}Resolved{{< /ui >}}: Worker が 10 分間、異常なパターンを持つログを受信していません。
- {{< ui >}}Expired{{< /ui >}}: [Sample processor][1] の追加などのアクションが取られないまま、異常が {{< ui >}}Ongoing{{< /ui >}} ステータスの状態で 48 時間以上経過しました。これらのパターンを持つログは、異常とは見なされなくなります。

## ログ異常検知の有効化 {#enable-log-anomaly-detection}

ログ異常検知を有効にするには、以下の手順を実行します。

1. [Observability Pipelines][2] に移動します。
1. パイプラインを選択します。
1. パイプラインページの右上にある歯車アイコンをクリックし、{{< ui >}}Pipeline Settings{{< /ui >}}を選択します。
1. {{< ui >}}Anomaly Detection{{< /ui >}}をオンにします。
1. {{< ui >}}Done{{< /ui >}}をクリックし、変更を反映させるためにパイプラインを再デプロイします。

## ログ異常の表示 {#view-log-anomalies}

ログ異常を表示するには、以下の手順を実行します。

1. [Observability Pipelines][2] に移動します。
1. {{< ui >}}Watchdog Insights{{< /ui >}}を展開します。
1. リスト内の異常をクリックしてサイドパネルを開き、エラーログの数などの詳細を表示します。

### Datadog Logs 宛先に送信されたログのパターンの表示 {#view-patterns-for-logs-sent-to-the-datadog-logs-destination}

Datadog Logs 宛先に送信され、Datadog で [インデックス化][3] されたログについては、検出されたログパターンの内訳を視覚的に確認できます。パターンを表示するには、以下の手順を実行します。

1. 異常のサイドパネルで、{{< ui >}}Next steps{{< /ui >}} セクションに移動してパターンリストを表示します。
1. {{< ui >}}Message{{< /ui >}} 列で、集計値にカーソルを合わせると {{< ui >}}Distribution of values by Pattern Inspector{{< /ui >}} が開き、値の分布をプレビューできます。
1. パターンをクリックすると、サンプルログのリストが表示されます。

{{< img src="observability_pipelines/log_anomaly_detection/pattern_distribution.png" alt="ログパターンのリストと、強調表示された集計値における値の分布を示す [Next steps](次のステップ) セクション。" style="width:100%;" >}}

[1]: /ja/observability_pipelines/processors/sample/
[2]: https://app.datadoghq.com/observability-pipelines
[3]: /ja/logs/log_configuration/indexes/