---
algolia:
  tags:
  - trace view
aliases:
- /ja/tracing/visualization/trace/
description: フレームチャート、スパンリスト、ウォーターフォール、マップを使用して個々のトレースを可視化・分析し、スパンの詳細情報を確認します。
further_reading:
- link: https://www.datadoghq.com/blog/rum-product-analytics-bridging-teams
  tag: ブログ
  text: 'パフォーマンスからインパクトへ: 共有コンテキストを通じてフロントエンドチームをつなぐ'
- link: /tracing/trace_collection/
  tag: ドキュメント
  text: アプリケーションで APM トレーシングをセットアップする方法を学ぶ
- link: /internal_developer_portal/catalog/
  tag: ドキュメント
  text: Datadog にデータを送信しているサービスを検出し、カタログ化します
- link: /tracing/services/service_page/
  tag: ドキュメント
  text: Datadog のサービスについて詳しく学ぶ
- link: /tracing/services/resource_page/
  tag: ドキュメント
  text: リソースのパフォーマンスとトレースを詳しく調べる
- link: /tracing/trace_explorer/trace_view/
  tag: ドキュメント
  text: Datadog トレースの読み方を理解する
title: トレースビュー
---
{{< img src="tracing/trace_view/trace-view-flame-chart.png" alt="トレースヘッダー、凡例付きの [Flame Chart](フレームチャート) タブ、選択したスパンの詳細を表示するトレースビューのサイドパネル" style="width:90%;">}}

## 概要 {#overview}

個々の [トレース][1] を表示して、そのすべての [スパン][2] と関連するメタデータを確認します。各トレースは、フレームチャート、スパンリスト、ウォーターフォール、またはマップとして可視化できます。

トレースヘッダーには、ルートスパンのサービス名、リソース名、トレース ID、エンドツーエンドのトレース所要時間、トレース開始時間など、重要なトレース情報が表示されます。トレースへのパーマリンクを取得するには、{{< ui >}}Open Full Page{{< /ui >}} をクリックして URL を保存します。

{{< img src="tracing/trace_view/trace_header.png" alt="トレースヘッダー" style="width:90%;">}}


## トレースの可視化 {#trace-visualizations}

{{< tabs >}}
{{% tab "フレームチャート" %}}

{{< img src="tracing/trace_view/flame-chart.png" alt="タイムライン上の色分けされたスパン、ミニマップ、実行時間に占めるサービス別の割合を示す凡例を表示する [Flame Chart] タブ" style="width:90%;">}}

フレームチャートは、トレース内の色分けされたすべてのスパンをタイムライン上に表示するデフォルトの可視化です。これは、リクエストの実行パスと、トレース全体でどこに時間が費やされたかを理解するのに役立ちます。

グラフを操作するには、スクロールしてズームし、クリックしてドラッグすることで移動し、ミニマップで選択したスパンにズームインするか、トレース全体にズームアウトします。

凡例には、フレームチャートの色分けの詳細が記載されています。{{< ui >}}Color by{{< /ui >}} ドロップダウンを使用して、{{< ui >}}Service{{< /ui >}} (デフォルト)、{{< ui >}}[Base Service][1]{{< /ui >}} (スパンが送出されたサービス)、{{< ui >}}Host{{< /ui >}}、{{< ui >}}Entity Type{{< /ui >}}、{{< ui >}}Service Override{{< /ui >}}、または {{< ui >}}Container{{< /ui >}} に基づいてスパンを色分けします。凡例では、グループごとのトレース実行時間の割合 ({{< ui >}}% Exec Time{{< /ui >}}) またはスパン数 ({{< ui >}}Spans{{< /ui >}}) のいずれを表示するかを選択します。トレース内のスパンにエラーがある場合は、スパンフィルターの横にある {{< ui >}}Errors{{< /ui >}} チェックボックスを選択して、フレームチャートでエラーを強調表示します。

{{< site-region region="ap1,ap2,us3,us5,eu,us,uk1" >}}
[推定サービス][2] のスパンは、破線の輪郭で表されます。

[2]: /ja/tracing/services/inferred_services
{{< /site-region >}}

{{< img src="tracing/trace_view/flame-chart-legend.mp4" alt="[Color by](色分け) オプションを変更し、凡例を [% Exec Time](実行時間の割合) と [Spans](スパン数) の間で切り替える" video="true" style="width:90%;">}}

[1]: /ja/tracing/guide/service_overrides#base-service
{{% /tab %}}
{{% tab "スパンリスト" %}}

{{< img src="tracing/trace_view/spanlist.png" alt="トレースビュー" style="width:90%;">}}

グループごとに [リソース][1] (デフォルトでは [サービス][2]) を表示し、スパン数に基づいて並べ替えます。この可視化は、リソースやグループごとにレイテンシ情報をざっと確認するのに役立ちます。

対応するボタンとテキスト検索を使用して、リソースをタイプや名前に関する情報でフィルタリングします。

{{< img src="tracing/trace_view/spanlist_headers.png" alt="スパンリストのヘッダー" style="width:90%;">}}

対応する列ヘッダーをクリックすると、{{< ui >}}RESOURCE{{< /ui >}}、{{< ui >}}SPANS{{< /ui >}}、平均所要時間 ({{< ui >}}AVG DURATION{{< /ui >}})、実行時間 ({{< ui >}}EXEC TIME{{< /ui >}})、トレース実行時間の割合 ({{< ui >}}% EXEC TIME{{< /ui >}}) でグループを並べ替えられます。

[1]: /ja/tracing/glossary/#resources
[2]: /ja/tracing/glossary/#services
{{% /tab %}}
{{% tab "ウォーターフォール" %}}

{{< img src="tracing/trace_view/waterfall2.png" alt="ウォーターフォール" style="width:100%;">}}

トレースのすべてのスパンをタイムライン上に表示し、各行が1つのスパンに対応しています。この可視化は、トレースの関連する部分を絞り込んで確認するのに役立ちます。

各行 (スパン) は以下を示します: 

- **相対的なスパンの所要時間**: 色分けされたバーの長さは、トレース全体の所要時間に対する割合に対応しています。
- **スパンの絶対的な所要時間**: 絶対時間を ms (ミリ秒) で示します。
- **スパンの詳細**: 対応するサービス名とリソース名が表示されます。
- **ステータス**: 該当する場合、HTTP ステータスコードが表示されます。
- **色分け**: スパンはサービス (デフォルト)、ホスト、またはコンテナごとに色分けされます。スパンの色分け方法を変更するには、{{< ui >}}Color by{{< /ui >}} ドロップダウンを使用します。

{{< site-region region="ap1,ap2,us3,us5,eu,us,uk1" >}}
[推定サービス][1] のスパンは、破線の下線で表されます。

[1]: /ja/tracing/services/inferred_services
{{< /site-region >}}

スパンの子孫を展開または折りたたむには、行のシェブロン (>) アイコンをクリックします。すべてのスパンを展開または折りたたむには、{{< ui >}}Expand all{{< /ui >}} (+) または {{< ui >}}Collapse all{{< /ui >}} (-) ボタンをクリックします。

{{% /tab %}}
{{% tab "マップ" %}}

{{< img src="tracing/trace_view/trace-map.png" alt="トレースマップ" style="width:100%;">}}

トレースマップには、単一のトレースに関与するすべてのサービスが表示されます。これは、サービスレベルでのトランザクションライフサイクルの概要を提供し、サービスの依存関係を示します。

マップ上の各ノードは、トランザクションライフサイクル内のサービスを表します。マップ上の循環依存関係を防ぐため、元のサービスによって既に呼び出されたサービスを再度呼び出すサービスは、重複したノードとして表現されます。[推定サービス][2] は、破線の輪郭と紫色の背景で表されます。

サービスノードには {{< ui >}}total execution time{{< /ui >}} の割合が明示的に表示され、サービスレベルでのトレース所要時間の内訳が示されます。

[サービスエントリスパン][1] がエラー状態にある場合、対応するサービスノードは赤い枠線で示され、障害のあるサービスが強調表示されます。サービス出口スパンでエラーが発生した場合、次のサービスへの呼び出しを示すエッジも赤く強調表示されます。

各ノードのサービスエントリスパンに関する詳細情報を表示するには、エラー状態にカーソルを合わせます。ツールチップには、サービスエントリスパンの操作とリソース名に関する詳細情報、およびエラーメッセージが表示されます。詳細を調査するには、{{< ui >}}View Entry Span{{< /ui >}} をクリックしてウォーターフォールビューに切り替えます。

[1]: /ja/glossary/#service-entry-span
[2]: /ja/tracing/services/inferred_services
{{% /tab %}}
{{< /tabs >}}

### スパンにフォーカスする {#focus-on-a-span}
ウォーターフォールとフレームチャートの可視化では、スパンにフォーカスすると、そのスパンと子スパンに表示を絞り込めます。これは大規模なトレースで役立ちます。フォーカスすることで、トレースの残りの部分に邪魔されずに、特定の操作グループを分離して調査できます。

フレームチャートでは、スパンを選択し、ミニマップの横にあるフォーカスアイコンをクリックします。ウォーターフォールでは、スパンにカーソルを合わせ、右側にあるフォーカスアイコンをクリックします。可視化は選択したスパンを新しいルートとして再スケーリングされ、その子スパンがタイムライン全体に表示されます。完全なトレースに戻るには、フォーカスをリセットします。

{{< img src="tracing/trace_view/flame-chart-focus-on-span.mp4" alt="フレームチャートでスパンを選択し、フォーカスアイコンをクリックして、そのスパンと子スパンに合わせて表示を再スケーリングする" video="true" style="width:90%;">}}
{{< img src="tracing/trace_view/waterfall-focus-on-spans.mp4" alt="ウォーターフォールのスパンへのフォーカス" video="true" style="width:90%;">}}

<div class="alert alert-info">フォーカスは表示内容のみを変更します。検索結果からスパンを除外したり、基盤となるトレースを変更したりすることはありません。</div>

### トレースプレビュー {#trace-preview}
トレースサイズが 100MB を超えると、デフォルトのトレースサイドパネルでは完全に可視化できません。そのような場合、トレースプレビューモードが有効になります。このモードでは、調査を継続できるように最も重要なスパンのみが返されます。これらには以下が含まれます。

- サービスエントリレベルのスパン
- エラースパン
- 長時間実行されるスパン
- 他のスパンやトレースにリンクされたスパン

大規模なトレースで利用可能な視覚化オプションは、ウォーターフォールビューとマップビューに限定されています。プレビューモードでは、ウォーターフォールビューに、デフォルトでは含まれていないスパンを取得するための追加オプションが用意されています。これらのスパンはグループ化され、番号付きのピル型ラベルで表示されます。各ピルには、そのグループで利用可能なスパンの合計数が表示されます。数値のピルをクリックすると、そのグループ内のすべてのスパンを展開して表示できます。

{{< img src="tracing/visualization/trace/trace-preview.png" alt="トレースプレビュー" style="width:100%;">}}

## スパン検索 {#span-search}

ウォーターフォールおよびフレームチャートの視覚化では、検索オプションを使用して特定のクエリに一致するスパンを見つけることができます。検索クエリに一致するスパンはトレースビューで強調表示され、検索バーの横にある矢印を使用してそれらの検索結果間を移動できます。

<img src="https://github.com/user-attachments/assets/4c6fc35a-65b7-42ee-bc24-fcb9adb9d0b8" alt="Search bar" style="width:90%;">

**注**: `Error` チェックボックスが選択されている場合、検索結果にはクエリに一致し、エラー状態にあるスパンが返されます。

トレースサイドパネルの検索クエリでは、以下のオプションがサポートされています。

- **フリーテキスト検索:** 
フリーテキスト検索では、サービス名、リソース名、または操作名でフィルタリングできます。これらのカテゴリ内で指定されたテキストを含むスパンが強調表示されます。
例: `web`
- **キーと値の検索:**
key:value 式を使用して、特定のキーと値のペアを持つスパンをフィルタリングします。
例: `service:web-ui`

**注**: トレース検索バーではワイルドカードはサポートされていません。

**サポートされている式:**
- グループ式: `language:(go OR python)`
- ブール式: `service:event-query OR terminator`
- 範囲式: `duration:>200ms`

**注**: 数値には、`<`、`>`、`<=`、`>=` の式を使用できます。


## 詳細情報 {#more-information}

Trace View の高さを調整できる下部には、選択したスパンとトレースの情報が表示されます。

<div class="alert alert-tip">エラーを含むトレースでは、トレース詳細パネルの [<strong>Investigate With Bits AI</strong>] をクリックして、自動調査を開始します。Bits AI はスパンツリーをたどってリクエストが失敗した箇所を特定し、調査結果を関連するログと照合します。詳細については、<a href="/bits_ai/bits_chat/">Bits Chat</a> を参照してください。</div>

スパンヘッダーには、選択したスパンのサービス名、オペレーション名、リソース名、およびレイテンシー情報が含まれています。ネーミングピルをクリックすると、プラットフォームの別の機能に移動したり、[Trace Explorer][5] の検索を絞り込んだりできます。

{{< img src="tracing/trace_view/span_header.png" alt="スパンヘッダー" style="width:90%;">}}

{{< site-region region="ap1,ap2,us3,us5,eu,us,uk1" >}}
計測対象のサービスからデータベース、キュー、またはサードパーティサービスへのクライアント呼び出しをスパンが表す場合、スパンヘッダーにはそのサービスと推定エンティティが表示されます。

{{< img src="tracing/trace_view/span_header_inferred.png" alt="推定エンティティを含むスパンヘッダー" style="width:90%;">}}
{{< /site-region >}}

{{< tabs >}}
{{% tab "スパン情報" %}} 

カスタムタグを含む、すべてのスパンメタデータを表示します。スパンタグをクリックすると、Trace Explorer の検索クエリを更新するか、タグの値をクリップボードにコピーできます。

その他の情報は、さまざまな条件下で表示される場合があります。
- エラーメッセージとスタックトレース (エラーが発生したスパンの場合)
- SQL クエリのマークアップ (データベーススパンの場合)
- RUM コンテキストおよびメタデータ (RUM スパンの場合)
- Spark メトリクス (Spark ジョブのスパンの場合)
- git に関する警告メッセージ (CI テストで git 情報が欠落している場合)

{{< img src="tracing/trace_view/info_tab.png" alt="スパン情報タブ" style="width:90%;">}}

{{< site-region region="ap1,ap2,us3,us5,eu,us,uk1" >}}
サービス名がベースサービス名からオーバーライドされている場合、情報セクションの上部に以下が表示されます。
- {{< ui >}}[Base service][2]{{< /ui >}}: `@base_service` 属性によって識別される、スパンを発行したサービス。
- {{< ui >}}[Service override][3]{{< /ui >}}: ベースサービス名とは異なるサービス名。Datadog インテグレーションで自動的に設定されるか、プログラムによる API で変更されます。サービスオーバーライドは、`service` 予約属性によって識別されます。
- {{< ui >}}[Inferred service][4]{{< /ui >}}(_該当する場合_): ベースサービスが呼び出す推定エンティティの名前。[ピア属性][5] のいずれかで識別されます。

{{< img src="tracing/trace_view/base_override_inferred_service.png" alt="ベース、オーバーライド、および推定サービス" style="width:80%;">}}

[2]: /ja/tracing/guide/service_overrides#base-service
[3]: /ja/tracing/guide/service_overrides
[4]: /ja/tracing/services/inferred_services
[5]: /ja/tracing/services/inferred_services#peer-tags
{{< /site-region >}}

[1]: /ja/tracing/glossary/#trace
{{% /tab %}}
{{% tab "インフラストラクチャ" %}}

選択したスパンについて、ホストレベルとコンテナレベル（利用可能な場合）のインフラストラクチャ情報を切り替えます。

関連するタグのほか、トレースが発生した時点を重ねて表示した、CPU、メモリ、I/O などの重要なホスト/コンテナのメトリクスグラフを表示します。

{{< img src="tracing/trace_view/infrastructure_tab.png" alt="インフラストラクチャタブ" style="width:90%;">}}

{{% /tab %}}
{{% tab "ログ" %}}

トレース発生時のサービスに関連するログを表示します。ログにカーソルを合わせると、そのタイムスタンプを示す線がトレースのフレームチャート上に表示されます。ログをクリックすると、[ログエクスプローラー検索][1]に移動します。

{{< img src="tracing/connect_logs_and_traces/logs-trace-correlation.png" alt="トレース内のログ" style="width:100%;">}}


[1]: /ja/logs/explorer/search/
{{% /tab %}}
{{% tab "プロセス" %}}

サービスのスパンをクリックすると、その基盤となるインフラストラクチャで実行されているプロセスを確認できます。サービスのスパンのプロセスは、リクエスト時にそのサービスが実行されているホストまたはポッドと関連付けられています。CPU や RSS メモリなどのプロセスメトリクスをコードレベルのエラーと併せて分析することで、アプリケーション固有の問題とより広範なインフラストラクチャの問題を区別できます。プロセスをクリックすると、[Live Processes ページ][1] に移動します。スパン固有のプロセスを表示するには、[プロセス収集][2] を有効にします。関連プロセスは、現在サーバーレスおよびブラウザのトレースではサポートされていません。

{{< img src="tracing/trace_view/processes_tab.png" alt="プロセスタブ" style="width:90%;">}}

[1]: https://docs.datadoghq.com/ja/infrastructure/process/?tab=linuxwindows
[2]: https://docs.datadoghq.com/ja/infrastructure/process/?tab=linuxwindows#installation
{{% /tab %}}

{{% tab "ネットワーク" %}}

サービスのスパンをクリックすると、リクエストを行っているサービスのネットワーク依存関係を確認できます。ボリューム、エラー (TCP 再送)、ネットワークレイテンシー (TCP ラウンドトリップタイム) などの主要なネットワークパフォーマンスメトリクスを使用して、特にコードエラーが発生していない場合に、アプリケーション固有の問題とネットワーク全体の問題を区別できます。例えば、ネットワークテレメトリを使用して、高いリクエストレイテンシーが関連するアプリケーションのトラフィック過負荷によるものか、ダウンストリームのポッド、セキュリティグループ、またはその他のタグ付けされたエンドポイントとの依存関係の不具合によるものかを判断できます。プロセスをクリックすると、[Network Analytics][1] ページに移動します。スパン固有のプロセスを表示するには、[Cloud Network Monitoring][2] を有効にしてください。

**注**: 関連するネットワークテレメトリは、現在サーバーレストレースではサポートされていません。

{{< img src="tracing/trace_view/network_tab.png" alt="ネットワークタブ" style="width:90%;">}}

[1]: /ja/network_monitoring/performance/network_analytics
[2]: /ja/network_monitoring/performance/setup
{{% /tab %}}

{{% tab "セキュリティ" %}}

分散トレースに含まれるサービスを標的とした攻撃の試みを確認します。攻撃者が使用したパターン、攻撃を検知したルール、および攻撃者がサービス内の脆弱性を発見したかどうかを確認できます。

{{< ui >}}View in AAP{{< /ui >}} をクリックして、[Datadog App and API Protection][1] を使用して詳しく調査します。

{{< img src="tracing/trace_view/security_tab.png" alt="セキュリティタブ" style="width:90%;">}}

[1]: /ja/security/application_security/how-it-works/
{{% /tab %}}
{{% tab "プロファイル" %}}

[プロファイル][1] を表示して、パフォーマンスの問題に関連するコード行を特定します。左側の値は、選択したスパン中に各メソッド呼び出しに費やされた時間を表します。

{{< img src="profiler/profiles_tab.png" alt="選択したスパンの各メソッドに費やされた時間を示すプロファイルタブ" style="width:90%;">}}

[1]: /ja/profiler/connect_traces_and_profiles/#identify-code-hotspots-in-slow-traces

{{% /tab %}}
{{% tab "スパンリンク" %}}

[スパンリンク][4] は、因果関係はあるものの、一般的な親子関係にはない 1 つ以上のスパンを関連付けます。

フレームチャート内のスパンをクリックすると、スパンリンクで接続されたスパンが表示されます: 

{{< img src="tracing/span_links/span_links_tab_2.png" alt="スパンリンクタブ" style="width:90%;">}}

**注**: スパンリンクは、対応するスパンが取り込まれてインデックス化された場合にのみ表示されます (例: [保持フィルター][1] を使用した場合)。

スパンリンクの詳細や、カスタムインストルメンテーションを使用してスパンリンクを追加する方法については、[スパンリンク][4] を参照してください。

[1]: /ja/tracing/trace_pipeline/trace_retention/
[2]: /ja/tracing/trace_collection/custom_instrumentation/php#adding-span-links-beta
[3]: /ja/tracing/trace_collection/otel_instrumentation/java#requirements-and-limitations
[4]: /ja/tracing/trace_collection/span_links/

{{% /tab %}}
{{< /tabs >}}

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/glossary/#trace
[2]: /ja/tracing/glossary/#spans
[3]: /ja/tracing/glossary/#services
[4]: /ja/tracing/glossary/#resources
[5]: /ja/tracing/trace_explorer
[6]: /ja/glossary/#service-entry-span