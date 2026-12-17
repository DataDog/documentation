---
description: Network Path データを使用して宛先へのネットワークトラフィックの流れを監視し、往復時間、パケット損失、ジッターについてアラートを発行します。
further_reading:
- link: /monitors/notify/
  tag: ドキュメント
  text: モニター通知の設定
- link: /monitors/downtimes/
  tag: ドキュメント
  text: ダウンタイムをスケジュールしてモニターをミュートする
- link: /monitors/status/
  tag: ドキュメント
  text: モニターのステータスを確認する
- link: /network_monitoring/network_path/
  tag: ドキュメント
  text: Network Path の概要
title: Network Path モニター
---
## 概要 {#overview}

[Network Path][1] は、送信元から宛先までのネットワークトラフィックの流れを視覚的に示します。組織で Network Path を有効にした後、Network Path メトリクスが設定したしきい値を超えたときにアラートを発行する Network Path モニターを作成できます。たとえば、特定の送信元と宛先間のパケット損失率を監視し、この割合が設定したしきい値を超えたときにアラートを通知するように設定できます。

## モニターの作成 {#monitor-creation}

Datadog で Network Path モニターを作成するには、メインナビゲーションの [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}} > {{< ui >}}Network Path{{< /ui >}}][2] を使用します。

### 検索クエリの定義 {#define-search-query}

1. ダッシュボードの Network Path 時系列ウィジェットと同じロジックを使用して、検索クエリを作成します。
2. 監視するデータ型として {{< ui >}}Test Runs{{< /ui >}} または {{< ui >}}Hops{{< /ui >}} を選択します。
   * {{< ui >}}Test Runs{{< /ui >}} は、パスレベルのメタデータ (送信元や宛先など) と要約されたホップ情報を含む、エンドツーエンドの traceroute の結果を表します。このデータセットは、ほとんどの監視ユースケースで十分です。
   * {{< ui >}}Hops{{< /ui >}} は、連続するホップ間のレイテンシーやホップ固有の追加属性など、詳細なホップレベルのデータを表します。このデータセットは、より詳細なホップバイホップ分析を目的としており、使用頻度を抑える必要があります。
3. イベント数、ファセット、またはメジャーのいずれを監視するかを選択します。
   * **Network Path のイベント数を監視:** 必要に応じて検索バーを使用し、ファセットやメジャーは選択しません。Datadog は、選択したデータ型について、選択した期間内の Network Path イベント数を評価し、しきい値条件と比較します。
   {{< img src="monitors/monitor_types/network_path/event_count_network_path_query.png" alt="Network Path のイベント数を監視するための設定例" style="width:100%;" >}}

   * **ファセットを監視:** ファセットを選択すると、モニターはファセットの `Unique value count` に基づいてアラートを発行します。
   {{< img src="monitors/monitor_types/network_path/facet_network_path_query.png" alt="ファセットを監視するための設定例" style="width:100%;" >}}
   * **メジャーを監視:** メジャーを選択すると、モニターは Network Path ファセットの数値に基づいてアラートを発行します (メトリクスモニターと同様)。集計タイプ (`min`、`avg`、`sum`、`median`、`pc75`、`pc90`、`pc95`、`pc98`、`pc99`、または `max`) を選択します。
   {{< img src="monitors/monitor_types/network_path/measure_network_path_query.png" alt="メジャーを監視するための設定例" style="width:100%;" >}}
4. (任意) Network Path イベントを複数のディメンションでグループ化します:

   クエリに一致するすべての Network Path イベントは、最大 4 つのファセットの値に基づいてグループに集計されます。複数のディメンションでグループ化する場合、Datadog は最初のディメンションの上位の値、次にその値に含まれる 2 番目のディメンションの上位の値を決定し、以降も同様に処理します。ファセットごとの制限は、ディメンションの数によって異なります: 
   * **1 ファセット**: 上位 1000 件の値
   * **2 ファセット**: ファセットごとに上位 30 件の値 (最大 900 グループ)
   * **3 ファセット**: ファセットごとに上位 10 件の値 (最大 1000 グループ)
   * **4 ファセット**: ファセットごとに上位 5 件の値 (最大 625 グループ)

   Network Path モニターが複数のクエリや数式を使用する場合、各ディメンションの上位または下位の値の数をカスタマイズできます。

   ファセットの数に関係なく、組み合わせの上限は合計 1000 通りです。ディメンションの上限を増やして合計が 1000 を超えた場合、Datadog は組み合わせが 1000 以内に収まるように他のディメンションを調整します。デフォルトでは、最初の 3 つのディメンションはそれぞれ上位 10 件の値を使用し、4 番目のディメンションは上位 5 件の値を使用します。

   例えば、検索クエリを 4 つのディメンションでグループ化する Network Path モニターでは、以下のように設定できます:
   * **最初のファセット**: 上位 10 件の値
   * **2 番目のファセット**: 上位 10 件の値
   * **3 番目のファセット**: 上位 5 件の値
   * **4 番目のファセット**: 上位 2 件の値
5. (任意) 複数のクエリを追加し、数式や関数を適用します: 
   * **複数のクエリ**: 複数の異なる Network Path データセットを相互に関連付けて分析するには、[{{< ui >}}Add Query{{< /ui >}}] をクリックします。
   * **数式と関数**: 必要なクエリを追加した後、[{{< ui >}}Add Function{{< /ui >}}] アイコンをクリックして数式による計算を追加します。

### メトリクスの定義 {#metric-definitions}

次の表に、モニターを作成できるさまざまな Network Path メトリクスを示します。

| メトリクス | メトリクス名 | 定義 |
| ---| ---| ---|
| E2E プローブ RTT レイテンシー (平均) | `e2e_probe.rtt.avg` | プローブについて測定したエンドツーエンドの往復時間 (RTT: Round-Trip Time) で、すべてのプローブパケットについて宛先から応答を受信するまでの平均時間を表します。|
| E2E プローブ送信パケット数 | `e2e_probe.packets_sent` | 送信されたパケットの数。|
| E2E プローブ受信パケット数 | `e2e_probe.packets_received` | 応答を受信したパケットの数。|
| E2E プローブパケット損失率 | `e2e_probe.packet_loss_percentage` | 送信されたパケットのうち、応答を受信しなかったパケットの割合。|
| E2E プローブジッター | `e2e_probe.jitter` | 連続するパケット間の往復時間 (RTT) の変動。|

## アラート条件の設定 {#set-alert-conditions}

クエリ値がしきい値を超えた場合にトリガーされるようにモニターを設定し、復旧しきい値や評価遅延に関する高度なアラートオプションをカスタマイズします。詳細については、[モニターの設定][3] を参照してください。

## 通知 {#notifications}

{{< ui >}}Configure notifications and automations{{< /ui >}} セクションの詳細な手順については、[通知][4] ページを参照してください。

## 一般的なモニター {#common-monitors}

Network Path では、以下の一般的なモニターを作成できます。これらは、ネットワークトラフィックに問題や異常な動作が発生した場合にアラートを受け取るための優れた出発点となります。

### 往復時間 (RTT) {#round-trip-time-rtt}

RTT モニターは、送信元から宛先までのネットワークパスの平均往復時間がしきい値を超えた場合にアラートを発行します。これを監視することで、ネットワーク内のパフォーマンスの問題やボトルネックが深刻化する前に、事前に対処することができます。

{{< img src="monitors/monitor_types/network_path/common_monitors_round_trip_time_rtt.png" alt="[Source Display Name](ソース表示名) と [Destination Hostname](宛先ホスト名) でグループ化し、[Test Runs](テスト実行) における E2E Probe RTT の平均を表示するように設定した Network Path モニターのクエリ" style="width:80%;" >}}

### パケット損失{#packet-loss}

パケット損失モニターは、送信元から宛先に到達しないパケット数が増加した場合にアラートを通知します。パケット損失を監視することで、信頼性の高い接続を確保し、可用性やアプリケーションのパフォーマンスに影響を与える可能性のある問題を検出できます。

{{< img src="monitors/monitor_types/network_path/common_monitors_packet_loss.png" alt="[Source Display Name] と [Destination Hostname] でグループ化し、[Test Runs] における E2E Probe Packets Loss の平均を表示するように設定した Network Path モニターのクエリ" style="width:80%;" >}}

### ジッター {#jitter}
ジッターモニターは、ネットワークパスの RTT (往復時間) の分散が変化した場合にアラートを通知します。このモニターを使用してネットワークの一貫性を確保し、ネットワークの混雑、帯域幅の制限、機器の故障などの問題を追跡します。

{{< img src="monitors/monitor_types/network_path/common_monitors_jitter.png" alt="[Source Display Name] (ソース表示名) と [Destination Hostname] (宛先ホスト名) でグループ化し、[Test Runs] (テスト実行) における [E2E Probe Jitter] (E2E プローブジッター) の平均を表示するように構成された Network Path モニターのクエリ" style="width:80%;" >}}

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/network_monitoring/network_path/
[2]: https://app.datadoghq.com/monitors/create/network-path
[3]: /ja/monitors/configuration/
[4]: /ja/monitors/notify/