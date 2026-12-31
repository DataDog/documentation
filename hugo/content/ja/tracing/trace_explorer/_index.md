---
aliases:
- /ja/tracing/tracing_without_limits/
- /ja/tracing/livesearch/
- /ja/tracing/trace_search_and_analytics/
description: Trace Explorer
further_reading:
- link: tracing/trace_explorer/search
  tag: ドキュメント
  text: スパンの検索
- link: https://learn.datadoghq.com/courses/getting-started-apm
  tag: Learning Center
  text: APM メトリクスとトレースの入門
- link: https://learn.datadoghq.com/courses/diagnosing-bugs-with-apm
  tag: Learning Center
  text: Datadog APM を使用したアプリケーションのバグの診断
title: Trace Explorer
---
{{< img src="tracing/apm_lifecycle/trace_explorer.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="Trace Explorer" >}}

## 概要 {#overview}

[Trace Explorer][1] を使用すると、任意のスパンの任意のタグを使って、取り込まれたスパンやインデックス済みのスパンをすべて検索できます。クエリで見つかるスパンは、Live 検索(直近 15 分間に取り込まれたすべてのスパンを対象とするローリングウィンドウ)と、インデックス済みスパンの検索(カスタムフィルターによって 15 日間保持されるスパンが対象)のどちらを使用するかによって異なります。

計測されたアプリケーションは、設定された[取り込み制御][2]に基づいて Datadog にトレースを送信します。取り込まれたトレースは、15 分間のローリングウィンドウで Live トレースとして利用できます。

Trace Explorer では、Live モードのときに {{< ui >}}Live Search - All ingested data{{< /ui >}} インジケーターが表示されます: 

{{< img src="tracing/trace_explorer/live_search.png" alt="Live Search インジケーター" style="width:75%;" >}}

取り込まれたすべてのトレースは、次のフィルターを通過します: 
- [カスタム保持フィルター][3]（インデックスを作成するスパンを決定するために作成可能）。カスタム保持フィルターによってインデックスが作成されると、トレースは **15 日間**保持されます。
- 多様なトレースセットを保持するデフォルトの[インテリジェント保持フィルター][4]。インテリジェント保持フィルターによってインデックスが作成されると、トレースは **30 日間**保持されます。

Trace Explorer では、[インデックス済みスパン][5]を検索すると {{< ui >}}Search - Only Indexed Data{{< /ui >}} インジケーターが表示されます: 

{{< img src="tracing/trace_explorer/historical_search.png" alt="インデックス済みデータのみのインジケーター" style="width:75%;" >}}

[Live Search](ライブ検索) は、[Traces](トレース) ページのデフォルトビューです。右上の時間セレクターを使用して、[Live Search] から [Indexed Data Search](インデックス済みデータ検索)に切り替えます。

### Trace Patterns {#trace-patterns}

{{< callout url="https://www.datadoghq.com/product-preview/apm-trace-patterns/" btn_hidden="false" header="プレビューに参加！" >}}
Trace Patterns はプレビュー版です。このフォームを使用して、リクエストを送信します。
{{< /callout >}}

Trace Patterns は、構造と属性が似ているスパンを繰り返し現れるパターンにグループ化するため、数千ものトレースを個別に読む代わりに、動作を一度に分析できます。クエリで返されるスパンが多すぎてトレースごとに確認できない場合、たとえば今週新たに現れたエラーのパターンや、デプロイ後に変化したレイテンシーのパターンを調べる場合に、Trace Patterns を使用します。

### トレースボリュームの制御{#trace-volume-control}

[取り込みと保持][6]の両方の設定をカスタマイズして、最も関連性の高いデータのみを正確に送信および保持できます。

#### 取り込み{#ingestion}

[Datadog Agent の設定オプション][7]を使用して全体のトレース量を制御するか、Datadog APM で計測されたサービスごとに細かな[取り込みルール][8]を設定します。


#### インデックス作成{#indexing}

サービスを計測してトレースを取り込んだ後、Datadog アプリ内でタグベースの[保持フィルター][3]を設定し、関連するスパンを Datadog が保持するようにします。

**注:** 取り込まれたスパンとインデックス済みのスパンの両方が請求額に影響する場合があります。詳細については、[APM の請求][9]を参照してください。

## 15 分間の Live Search {#live-search-for-15-minutes}

{{< img src="tracing/apm_lifecycle/trace_explorer_live_search.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="Live Search" >}}

[Live Search] を使用すると、Datadog は Datadog Agent からスパンが送信されるとすぐに、保持フィルターでインデックスが作成される前のスパンを表示します。取り込まれたすべてのスパンは、直近 15 分間(ローリングウィンドウ)利用でき、サンプリングせずに表示されます。

{{< tabs >}}
{{% tab "リストビュー" %}}

{{< img src="tracing/live_search/live-search.mp4" alt="Live Search のリストビュー" video="true" >}}

{{< ui >}}List view{{< /ui >}}を使用すると、次のことができます。

- すべてのタグの`version_id`でフィルタリングして、新しいデプロイがスムーズに行われたかどうかを監視します。
- 問題のある子スパンに関連付けられた特定の `org_id` または `customer_id` を対象に、取り込まれたトレースの 100% を検索し、障害に関する情報をリアルタイムで表示します。
- `process_id` と入力し、新しいプロセス ID を子スパンのタグとしてオートコンプリートすることで、プロセスが正しく開始されたかどうかを確認します。
- 子リソースの所要時間でフィルタリングして、エンドポイントに対する負荷テストとパフォーマンスへの影響を監視します。
- トレースパネルビューから直接、任意のスパンまたはタグに対してワンクリック検索クエリを実行します。
- スパンタグに基づく列を追加、削除、並べ替えて、ビューをカスタマイズします。

毎秒受信するスパン数は、トレーステーブルの上部に表示されます。毎秒数千ものスパンが流れるストリームは人間には読み取れないため、スパンのスループットが高い場合は、見やすさを考慮して一部のスパンのみが表示されます。検索クエリですべての利用可能なスパンを検索できます。[Live Search] のクエリバーでスパンストリームをフィルタリングし、画面右上の {{< ui >}}Pause/Play{{< /ui >}} ボタンでストリームを一時停止または再開します。

{{< img src="tracing/live_search/play-pause-button.png" alt="ライブストリームの一時停止または再開" style="width:75%;" >}}

**注**: いずれかのスパンを選択するとストリームが一時停止し、選択したスパンの詳細がトレースサイドパネルに表示されます。

{{% /tab %}}
{{% tab "時系列ビュー" %}}

{{< img src="tracing/live_search/live-analytics.mp4" alt="Live Search の時系列ビュー" video="true" >}}

{{< ui >}}Timeseries view{{< /ui >}}を使用して、スパンをリストではなく時系列として視覚化します。Live Search の時系列ビューは、次のような指定した条件に一致するリクエストやエラーをグラフ化するのに役立ちます: 

- カートの値が `$100` 以上である `ShoppingCart##checkout` サービスとエンドポイントのエラー。これらの条件に一致するトレースも個別に表示できます。

- 重要なアプリケーション更新のカナリアデプロイメントをリアルタイムで監視します。

- iOS アプリケーションの最新バージョンに対象を絞り、地域間のレイテンシーを比較します。

クエリに一致するリクエストの時系列を表示することに加え、障害や調査の際に、最も影響を受けている顧客、アベイラビリティーゾーン、またはその他のタグのトップリストとしてスパンを視覚化することもできます。

**注:** ダッシュボードおよびモニターへのエクスポートは、保持されたスパンを使用する場合にのみ可能です。

{{% /tab %}}
{{< /tabs >}}

### フィルタリング {#filtering}

{{< img src="tracing/live_search/service_entry_root_spans.mp4" alt="すべてのスパンの検索" video="true" >}}

検索バーで有効なクエリを入力すると、**すべてのスパン**の中から検索条件に一致するトレースが表示されます。[Live Search] ビューの検索構文は他のトレースビューと同じですが、ここではインデックス済みのスパンだけでなく、取り込まれたすべてのトレースの **任意のスパン**と **任意のタグ**に対してクエリが照合されます。

トレーステーブルの上にあるボックスで選択肢を変更すると、[サービスエントリスパン][10]、[ルートスパン][11]、またはすべてのスパンを検索対象に選べます。高トラフィックのアプリケーションでこの機能を使用して、表示されるスパンの数を減らし、サービスの入り口スパンまたはトレースの入り口のみを表示します。このボックスを選択しても、フィルタリングされるのはリストに表示されるスパンだけです。スパンをクリックしてトレースの詳細を表示すると、他のスパンもフレームグラフに引き続き表示されます。

ファセットとして定義されていない属性でフィルタリングすることもできます。例えば、`cart.value`属性でフィルタリングするには、2つのオプションがあります。

- トレース詳細パネルで`cart.value`属性をクリックし、検索クエリに追加します。
{{< img src="tracing/live_search/add-attribute-to-query.mp4" alt="クエリへの属性の追加" video="true" >}}

- 検索クエリバーに "cart.value" と入力して、`cart.value` 属性を持つすべてのスパンをフィルタリングします: 
{{< img src="tracing/live_search/filter-by-attribute2.mp4" alt="属性による Live Search のフィルタリング" video="true" >}}

### 統合されたインサイトによる異常の分析 {#analyzing-anomalies-with-integrated-insights}

Trace Explorer は、Watchdog による自動的な外れ値検出と TAG Analysis を組み合わせ、問題の根本原因を迅速に特定できるようにします。Watchdog がエラーやレイテンシーの高いスパンで統計的に過剰に出現するタグを検出すると、これらのインサイトが複数の場所に表示されます。

- **検索候補**: 検索バーに入力すると、外れ値タグが候補として表示され、エラーやレイテンシーの問題との相関を示すインジケーターが表示されます。
- **グループ化の推奨事項**: グループ化する属性を選択すると、調査の指針となる外れ値のファセットが強調表示されます。
- **ファセットサイドバー**: 外れ値タグは、ファセットリストの最上部にある専用の [OUTLIERS](外れ値) セクションに表示されます。
- **RED(レート、エラー、所要時間) メトリクス**: エラーおよびレイテンシーのグラフの横にある [Analyze](分析) ボタンは、関連する外れ値が検出されると強調表示されます。

{{< img src="tracing/trace_explorer/visualize/trace_explorer_outliers.mp4" alt="統合されたインサイトによる異常の分析" video="true" >}}

<div class="alert alert-tip">トレースリストを <strong>[Duration](所要時間)</strong> で並べ替えるときは、<strong>[Investigate With Bits AI](Bits AI で調査)</strong> をクリックして、レイテンシーの自動調査を開始します。Bits AI は、表示されたトレース全体にわたるボトルネックとタグの乖離を分析します。詳細については、<a href="/bits_ai/bits_chat/">Bits Chat</a>を参照してください。</div>

## 保持期間 15 日のインデックス化されたスパンの検索 {#indexed-spans-search-with-15-day-retention}

{{< img src="tracing/apm_lifecycle/trace_explorer_indexed_search.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="インデックス検索" >}}

保持されたトレースは、Live Search と同じ方法で検索できます。ライブデータの検索から保持データの検索に切り替えるには、時間セレクターを 15 分より長い期間に変更します。保持フィルターによってインデックス付けされたすべてのスパンは、検索からアクセス可能です。これらのスパンは、保持フィルターによってインデックス付けされてから 15 日間、Datadog によって保持されます。

{{< img src="tracing/live_search/searching-retained-traces.mp4" alt="保持されたトレースの検索" video="true" >}}

{{< tabs >}}
{{% tab "[List view](リストビュー)" %}}

カスタム保持フィルター *および* インテリジェント保持フィルターによってインデックス付けされたすべてのスパンは、[List view] で検索できます。ただし、どの保持フィルターによってもインデックス付けされていないスパンにのみ存在するタグでフィルタリングした場合、[Live Search](#live-search-for-15-minutes) を使用する場合とは異なり、検索結果は返されません。

{{% /tab %}}
{{% tab "[Timeseries View](時系列ビュー)" %}}

カスタム保持フィルターまたはインテリジェント保持フィルターによってインデックス付けされたすべてのスパンは、トレース分析を使用する際に検索可能です。

[Timeseries View] からクエリを [ダッシュボード][1]、[モニター][2]、または [ノートブック][3] にエクスポートして、さらに調査するか、スパンの集計数が特定のしきい値を超えたときに自動的にアラートを発するように設定します。

**注**: インテリジェント保持フィルターによってインデックス付けされたスパンは、APM トレース分析モニターの評価から除外されます。詳細については、[トレースの保持][4]を参照してください。

[1]: /ja/dashboards/widgets/timeseries/
[2]: /ja/monitors/types/apm/?tab=analytics
[3]: /ja/notebooks
[4]: /ja/tracing/trace_pipeline/trace_retention/#trace-search-and-analytics-on-indexed-spans

{{% /tab %}}
{{< /tabs >}}

### 保持設定 {#retention-configuration}

どのスパンを保持するか、またどの程度の保持率にするかをカスタマイズできます。デフォルトでは、[Datadog のインテリジェント保持フィルター][4]が適用され、エラーやレイテンシーの多様性があるトレースと、スループットの低いリソースが自動的に保持されます。デフォルトのインテリジェント保持フィルターの詳細や、独自の追加フィルターを作成する方法については、[保持フィルターのドキュメント][3]を参照してください。独自のフィルターを作成または変更するには、Datadog アプリ内の [Retention Filters page][12] に移動します。

## 詳細資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/apm/traces
[2]: /ja/tracing/trace_pipeline/ingestion_controls
[3]: /ja/tracing/trace_pipeline/trace_retention/#retention-filters
[4]: /ja/tracing/trace_pipeline/trace_retention/#datadog-intelligent-retention-filter
[5]: /ja/tracing/glossary/#indexed-span
[6]: /ja/tracing/trace_pipeline/
[7]: /ja/tracing/trace_pipeline/ingestion_mechanisms/#in-the-agent
[8]: /ja/tracing/trace_pipeline/ingestion_mechanisms/#in-tracing-libraries-user-defined-rules
[9]: /ja/account_management/billing/apm_distributed_tracing/
[10]: /ja/glossary/#service-entry-span
[11]: /ja/glossary/#trace-root-span
[12]: https://app.datadoghq.com/apm/traces/retention-filters