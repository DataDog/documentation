---
description: APM(アプリケーションパフォーマンスモニタリング) データを、他の Datadog 製品で収集されたテレメトリーと関連付ける方法を学びます。
further_reading:
- link: /logs/guide/ease-troubleshooting-with-cross-product-correlation/
  tag: ドキュメント
  text: 製品間の関連付けによるトラブルシューティングの効率化
- link: https://www.datadoghq.com/blog/link-dbm-and-apm/
  tag: ブログ
  text: DBM(データベースモニタリング) と APM のテレメトリーをシームレスに関連付け、エンドツーエンドのクエリパフォーマンスを把握
title: APM データと他のテレメトリーの関連付け
---
さまざまな Datadog 製品のデータを関連付けることで、ビジネスへの影響を推定し、数回のクリックで問題の根本原因を見つけるためのコンテキストが得られます。受信データ間の接続を設定し、エクスプローラーやダッシュボードで表示をすばやく切り替えられるようにします。

## Database Monitoring とトレースの関連付け {#correlate-database-monitoring-and-traces}

DBM のデータ収集にトレース ID(識別子) を挿入し、2 つのデータソースを関連付けます。APM でデータベース情報を、DBM で APM 情報を表示し、システムのパフォーマンスを包括的に確認します。設定方法については、[DBM とトレースの接続][4] を参照します。

{{< img src="database_monitoring/dbm_filter_by_calling_service.png" alt="データベースホストを、それらを呼び出す APM サービスでフィルタリングします。">}}


## ログとトレースの関連付け {#correlate-logs-and-traces}

ログにトレース ID を挿入し、統合サービスタグ付けを活用して、特定のサービスとバージョンに関連するログや、観測されたトレースに関連付けられたすべてのログを見つけます。設定方法については、[ログとトレースの接続][1] を参照します。

{{< img src="tracing/connect_logs_and_traces/logs-trace-correlation.png" alt="ログとトレースの接続" style="width:100%;">}}

## RUM(リアルユーザーモニタリング) とトレースの関連付け {#correlate-rum-and-traces}

[RUM とトレースの接続][2] により、フロントエンドのビューで収集されたデータをバックエンドのトレースやスパンと関連付けます。スタック内のどこで問題が発生しているかを特定し、ユーザーが何を経験しているかを把握します。

{{< img src="tracing/index/RumTraces.png" alt="RUM セッションとトレースの接続" style="width:100%;">}}

## シンセティックテストとトレースの関連付け {#correlate-synthetic-tests-and-traces}

関連するトレースを掘り下げることで、失敗したシンセティックテストのデータから根本原因まで直接追跡できます。[Synthetics とトレースの接続][3] を使用して、コードのトラブルシューティングを迅速化します。

{{< img src="tracing/index/Synthetics.png" alt="シンセティックテスト" style="width:100%;">}}

## プロファイルとトレースの関連付け {#correlate-profiles-and-traces}

トレースとプロファイリングの両方が有効になっているアプリケーションコードのパフォーマンスデータは自動的に関連付けられるため、2種類の分析を切り替えてトラブルシューティングや問題解決を行うことができます。スパン情報から {{< ui >}}Profiles{{< /ui >}} タブにあるプロファイリングデータに直接移動し、パフォーマンスの問題に関連する特定のコード行を見つけることができます。同様に、低速でリソースを消費するエンドポイントを Profiling UI で直接デバッグすることもできます。

詳細については、[低速なトレースやエンドポイントの調査][5] を参照します。

{{< img src="profiler/profiles_tab.png" alt="[Profiles](プロファイル) タブに表示される APM トレーススパンのプロファイリング情報" >}}

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/other_telemetry/connect_logs_and_traces/
[2]: /ja/tracing/other_telemetry/rum/
[3]: /ja/synthetics/apm/
[4]: /ja/database_monitoring/connect_dbm_and_apm/
[5]: /ja/profiler/connect_traces_and_profiles/