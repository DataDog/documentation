---
further_reading:
- link: /tracing/guide/alert_anomalies_p99_database/
  tag: 3 分
  text: データベースサービスの異常な p99 レイテンシーに関するアラート
- link: /tracing/guide/week_over_week_p50_comparison/
  tag: 2 分
  text: サービスのレイテンシーを前週と比較する
- link: /tracing/guide/apm_dashboard/
  tag: 4分
  text: APM(アプリケーションパフォーマンスモニタリング) メトリクスを追跡し、相関関係を調べるためのダッシュボードを作成する
- link: /tracing/guide/
  tag: ''
  text: すべてのガイド
title: Web サービスの最も遅いエンドポイントで最も遅いトレースをデバッグする
---
_完了まで 3 分_

{{< img src="tracing/guide/slowest_request_daily/slowest_trace_1_cropped.mp4" video="true" alt="最も遅いトレースを特定し、そのホストメトリクスを見つける" style="width:90%;">}}

Datadog APM を使用すると、エンドポイントのパフォーマンスを調査し、応答の遅いリクエストを特定し、レイテンシーの問題の根本原因を調査できます。この例では、e コマースのチェックアウトエンドポイントにおけるその日の最も遅い [トレース][1] と、CPU(中央処理装置) 使用率の高さが原因でどのように遅延が発生しているかを示しています。

1. **[[Catalog][2]](カタログ)を開きます**。

    このページには、Datadog にデータを送信しているすべてのサービスのリストが含まれています。キーワードで検索したり、`env-tag`でフィルタリングしたり、時間枠を設定したりできます。

2. **関連するアクティブな Web サービスを検索し、[Service Page](サービスページ)を開きます**。

    この例では、`web-store`サービスを使用します。

    {{< img src="tracing/guide/slowest_request_daily/slowest_trace_2_cropped.png" alt="最も遅いトレースを特定し、その原因となっているボトルネックを見つける" style="width:90%;">}}

    In addition to throughput, latency, and error rate information, the service details page contains a list of Resources (major operations like API endpoints, SQL queries, and web requests) identified for the service.

3. **リソーステーブルを p99 レイテンシーで並べ替え**、最も遅いリソースをクリックします。
    **注**: p99 レイテンシー列が表示されない場合は、歯車アイコン {{< ui >}}Change Columns{{< /ui >}}をクリックし、`p99`のスイッチを切り替えます。

    [[Resource][4]](リソース)ページには、スループット、レイテンシー、エラー率など、このリソースに関する概要メトリクスと、このリソースから呼び出される各ダウンストリームサービスに費やされた時間の内訳が表示されます。さらに、リソースを通過する特定の [トレース][1] と、これらのトレースを構成する [スパン][5] の集計ビューも含まれています。

     {{< img src="tracing/guide/slowest_request_daily/slowest_trace_3_cropped.png" alt="最も遅いトレースを特定し、その原因となっているボトルネックを見つける" style="width:90%;">}}

4. 時間フィルターを`1d One Day`に設定します。[Traces](トレース) テーブルまでスクロールし、**所要時間で並べ替え**、テーブルの一番上のトレースにカーソルを合わせて {{< ui >}}View Trace{{< /ui >}}をクリックします。

    これはフレイムグラフと関連情報です。ここでは、トレース内の各ステップの所要時間と、エラーが発生しているかどうかを確認できます。これは、低速なコンポーネントやエラーが発生しやすいコンポーネントを特定するのに役立ちます。フレイムグラフは、自然な操作でズーム、スクロール、探索が可能です。フレイムグラフの下には、関連するメタデータ、Logs、Host 情報が表示されます。

    フレイムグラフは、スタック内のエラーが発生している箇所や遅延している箇所を正確に特定するのに最適な方法です。エラーは赤色で強調表示され、所要時間はスパンの水平方向の長さで表されます。つまり、スパンが長いほど処理に時間がかかっています。フレイムグラフの使用方法の詳細については、[トレースビューガイド][6] を参照してください。

    フレイムグラフの下には、すべてのタグ([カスタムタグ][7] を含む)が表示されます。ここから、関連するログ([ログをトレースに接続][8] している場合)や、CPU やメモリの使用量などのホストレベルの情報も確認できます。

    {{< img src="tracing/guide/slowest_request_daily/slowest_trace_4_cropped.png" alt="最も遅いトレースを特定し、その原因となっているボトルネックを見つける" style="width:90%;">}}

5. {{< ui >}}Host{{< /ui >}}タブをクリックし、リクエストが処理されていた間のホストの CPU とメモリのパフォーマンスを確認します。
6. {{< ui >}}Open Host Dashboard{{< /ui >}}をクリックして、ホストに関するすべての関連データを表示します。

Datadog APM は、インフラストラクチャのメトリクスや Logs など、Datadog の他のメトリクスや情報とシームレスに連携します。フレイムグラフを使用すると、この情報だけでなく、トレースとともに送信している [カスタムメタデータ][7] も利用できます。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/glossary/#trace
[2]: https://app.datadoghq.com/services
[3]: /ja/tracing/glossary/#services
[4]: /ja/tracing/glossary/#resources
[5]: /ja/tracing/glossary/#spans
[6]: /ja/tracing/trace_explorer/trace_view/?tab=spanmetadata
[7]: /ja/tracing/guide/adding_metadata_to_spans/
[8]: /ja/tracing/other_telemetry/connect_logs_and_traces/