---
aliases:
- /ja/logs/processing
description: Logs Configuration ページから、ログの処理、エンリッチメント、制御、管理を行ってください。
further_reading:
- link: https://learn.datadoghq.com/courses/debugging-log-pipelines
  tag: ラーニングセンター
  text: ログパイプラインのデバッグ
- link: /data_security/pci_compliance/
  tag: ドキュメント
  text: PCI DSS Compliance
- link: https://www.datadoghq.com/blog/logging-without-limits/
  tag: ブログ
  text: Logging without Limits* について詳しくはこちら
- link: https://www.datadoghq.com/blog/log-pipeline-scanner-datadog/
  tag: ブログ
  text: Datadog Log Pipeline Scanner を使用して、ログ処理を調査してください。
- link: /logs/guide/
  tag: ガイド
  text: Datadog でのログ記録に関するその他のガイド
- link: https://www.datadoghq.com/architecture/a-guide-to-log-management-indexing-strategies-with-datadog/
  tag: アーキテクチャセンター
  text: Datadog を使用した Log Management インデックス戦略ガイド
title: ログコンフィギュレーション
---
## 概要 {#overview}

Datadog Logging without Limits* は、ログの取り込みとインデックス作成を分離します。インデックス作成、保持、またはアーカイブするログを選択し、[{{< ui >}}Logs{{< /ui >}} > {{< ui >}}Pipelines{{< /ui >}}][1] にあるログ構成ページから設定と制御をトップレベルで管理してください。

Datadog MCP Server に接続された AI エージェントを通じて、ログパイプライン、インデックス、アーカイブを管理することもできます。`logs-configuration` ツールセットを有効にして、これらのリソースの表示、作成、更新、削除、並べ替えを行ってください。Agent を接続するには、[Datadog MCP Server のセットアップ][13]を参照してください。利用可能なツールとプロンプトの例については、[Logs Configuration ツール][14]を参照してください。

## 構成オプション {#configuration-options}

- [パイプライン][3]と[プロセッサ][4]を使用して、ログの処理方法を制御してください。
- [属性とエイリアス][5]を設定して、ログ環境を統一してください。
- 取り込まれたストリーム全体のログデータをコスト効率よく要約する方法として、[取り込まれたログからメトリクスを生成][6]してください。
- [ログインデックス][7]を使用して、ログ管理予算をきめ細かく制御してください。
- 取り込まれたログを独自のクラウドホスト型ストレージバケットに転送し、将来のトラブルシューティングやコンプライアンス監査のために[アーカイブ][8]として保持してください。
- Archive Search を使用して[アーカイブを検索][12]し、ストレージ内のログに対して直接リアルタイムでクエリを実行してください。プラットフォームへのフルアクセスや長期保存が必要な場合は、**Search & Rehydration** モードを使用してください。
- Databricks テーブルなどの[外部ソース][15]を接続し、Federated Logs を使用してデータプラットフォームに保存されているログを検索してください。
- 制限クエリを使用して、[ログデータへのアクセス][10]を制限してください。

## ログエクスプローラー {#log-explorer}

設定が完了したら、[Log Explorer][11]でログの調査とトラブルシューティングを開始してください。

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

<br>
*Logging without Limits は Datadog, Inc. の商標です。

[1]: https://app.datadoghq.com/logs/pipelines
[2]: /ja/data_security/pci_compliance/
[3]: /ja/logs/log_configuration/pipelines
[4]: /ja/logs/log_configuration/processors
[5]: /ja/logs/log_configuration/attributes_naming_convention/
[6]: /ja/logs/log_configuration/logs_to_metrics/
[7]: /ja/logs/log_configuration/indexes
[8]: /ja/logs/log_configuration/archives/
[10]: /ja/logs/guide/logs-rbac/
[11]: /ja/logs/explorer/
[12]: /ja/logs/explorer/archive_search/
[13]: /ja/mcp_server/setup/
[14]: /ja/mcp_server/tools/#logs-configuration
[15]: /ja/logs/log_configuration/external_sources/