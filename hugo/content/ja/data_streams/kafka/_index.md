---
aliases:
- /ja/data_streams/live_messages
- /ja/data_streams/messages
- /ja/data_streams/kafka/messages
description: Kafka Consoleを使用して、Kafkaクラスターの健全性を監視し、サービスをトピックに接続し、スキーマとメッセージを調査します。
further_reading:
- link: https://www.datadoghq.com/blog/kafka-console/
  tag: ブログ
  text: Kafka Consoleを使用して、スタックのあらゆるレイヤーでKafkaの問題をトラブルシューティングします。
title: Kafka Console
---
Data Streams MonitoringのKafka Consoleでは、Datadog AgentチェックがKafkaクラスターに接続し、健全性とパフォーマンスのメトリクスの収集を開始します。Kafka Consoleでは、以下のことが可能です。

- **Kafkaの健全性を監視**: スループット、ラグ、レプリケーションメトリクスを使用して、クラスター、ブローカー、トピック、パーティションの健全性を確認します。
- **根本原因を特定**: 構成とスキーマの変更をラグ、スループット、エラーと関連付け、問題を正確なトピック、スキーマバージョン、または構成変更までトレースします。
- **サービスをトピックに接続**: リンクされた所有者、リポジトリ、オンコールローテーション、トレース、エラーログを使用して、各トピックとやり取りするプロデューサーとコンシューマーを確認します。
- **トピックのスキーマとメッセージを調査**: スキーマを表示し、バージョンを比較し、メッセージにアクセスして、ポイズンペイロードをデバッグしたり、トピックを調査したりします。
- **トピックを管理**: Kafka Consoleから直接トピックを作成および削除します。
- **アラートを送信して対応を自動化**: [推奨モニターテンプレート][4]を使用し、Kafkaの条件が満たされたときにWorkflow AutomationまたはWebhookを起動します。

開始するには、[Kafka Consoleのセットアップ][2]を参照してください。

## Workflows {#workflows}

### クラスターの健全性とパフォーマンスを監視する {#monitor-cluster-health-and-performance}

{{< ui >}}Clusters{{< /ui >}}、{{< ui >}}Topics{{< /ui >}}、および{{< ui >}}Brokers{{< /ui >}}タブには、Kafkaインフラストラクチャー全体の健全性ステータスが表示されます。各トピックについて、パーティション数、レプリケーション不足およびオフラインのパーティション、メッセージスループット、コンシューマーラグを確認できます。

{{< img src="data_streams/kafka_clusters_overview-2.png" alt="ブローカー数、トピック名、レプリケーションステータス、メッセージ受信レートを含むクラスターのリストを表示するKafka Consoleのクラスタービュー" >}}

任意のトピックをクリックすると、受信メッセージレート、全パーティションの最大ラグ、現在のラグが保持制限に近づいているかどうかなど、詳細な概要が表示されます。

{{< img src="data_streams/kafka_topic_summary-2.png" alt="受信メッセージレート0.8 msg/sec、現在のラグ1.15秒、ラグ対保持ステータスを表示するトピック詳細概要ページ" >}}

任意のメトリクスから、Datadogモニター、SLO、ダッシュボードを作成できます。

### 構成とスキーマの変更を健全性メトリクスと関連付ける {#correlate-configuration-and-schema-changes-with-health-metrics}

変更イベントはスループットとラグのグラフに直接オーバーレイされるため、構成やスキーマの変更がパフォーマンスの低下と一致しているかどうかを確認できます。

{{< img src="data_streams/kafka_topics_lag_change-2.png" alt="17:02:42のtopic_config変更アノテーションがトピック別ラググラフにオーバーレイ表示されたトピックビュー。変更イベントと相関するスパイクが表示されています。" >}}

何が変更されたかを正確に特定するには、オーバーレイ上の検出された変更をクリックし、{{< ui >}}View config change{{< /ui >}}を選択します。

{{< img src="data_streams/lag-by-topic-overlay.png" alt="バージョン625と626を比較するトピック構成差分ビュー。max.message.bytesが1000012から1024に変更された箇所が強調表示されています。" >}}

### プロデューサーサービスとコンシューマーサービスをトピックに接続する {#connect-producer-and-consumer-services-to-topics}

各トピックの{{< ui >}}Producers{{< /ui >}}および{{< ui >}}Consumers{{< /ui >}}セクションには、どのサービスがそのトピックから読み取り、書き込みを行っているかが表示されます。サービスにカーソルを合わせると、Service Catalogの所有権情報（チーム、コードリポジトリ、オンコールエンジニア、Slackチャンネル）が表示されます。

{{< img src="data_streams/kafka_topic_service_ownership.png" alt="所有権チーム（Frameworks）、コードリポジトリ、オンコールエンジニア、Slackチャンネル、健全性ステータスを表示するサービスパネルが開いたトピックプロデューサーおよびコンシューマービュー。" >}}

コンシューマーのラグが発生している場合やプロデューサーが正しく動作していない場合に、この情報を使用して適切なチームに連絡してください。

### トピックのスキーマとメッセージを調査する {#inspect-topic-schemas-and-messages}

{{< ui >}}Schema{{< /ui >}}セクションには、トピックのキーまたは値の現在のスキーマとバージョン履歴が表示されます。バージョンセレクターを使用して、バージョン間でスキーマを比較してください。

{{< ui >}}Messages{{< /ui >}}セクションでは、パーティションとオフセットを指定してメッセージを取得し、ペイロードを直接調査できます。これは、ポイズンペイロードのデバッグや、スキーマ変更後のメッセージ構造の検証に役立ちます。メッセージを取得するために必要な追加の前提条件と権限については、[Kafkaアクションを有効にする][3]を参照してください。

{{< img src="data_streams/kafka_schema_messages.png" alt="Protobufスキーマ定義と、日付、パーティション、オフセット、メッセージ値を含む最近のメッセージのテーブルを表示するトピックのスキーマとメッセージの画面。" >}}

### トピックの作成と削除{#create-and-delete-topics}

クラスター上にトピックを作成したり、不要になったトピックを削除したりできます。トピックの健全性、ラグ、所有者を監視するのと同じ場所から、別のKafka管理ツールに切り替えることなく、両方の操作を実行できます。必要な設定と権限については、[Kafkaアクションを有効にする][3]を参照してください。

[2]: /ja/data_streams/kafka/setup/
[3]: /ja/data_streams/kafka/setup/#enable-kafka-actions
[4]: /ja/data_streams/kafka/monitors_and_automation/

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}