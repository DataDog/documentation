---
description: ダッシュボード、モニターのステータスページ、サービスページ、RUM Explorer でリグレッションの原因である可能性が最も高い変更を見つけるか、Change
  Explorer、Semantic Search、ウィジェット、Bits Chat を使って変更を検索します。
further_reading:
- link: https://www.datadoghq.com/blog/ai/investigate-production-alerts/
  tag: ブログ
  text: 本番環境のアラートの原因となった変更を特定するために Qwen3.5-9B をファインチューニングした方法
- link: /change_tracking/change_types/
  tag: ドキュメント
  text: 追跡される変更タイプ
- link: /dashboards/change_overlays/
  tag: ドキュメント
  text: 変更オーバーレイ
- link: /watchdog/faulty_deployment_detection/
  tag: ドキュメント
  text: 問題のあるデプロイの検出
- link: /monitors/status/
  tag: ドキュメント
  text: モニターのステータスページ
title: 関連する変更を使った調査
---
## 概要 {#overview}

Change Tracking により、ダッシュボード、モニターのステータスページ、サービスページ、RUM Explorer など、Datadog 製品全体で変更を確認できるようになります。Bits Chat で変更について質問したり、ダッシュボードやノートブックのウィジェットで変更データをクエリしたり、症状から変更を検索したりすることもできます。

## Datadog 製品全体での変更の調査 {#investigate-changes-across-datadog-products}

Change Tracking は、Datadog の複数のページで利用できます。

| 場所 | 表示内容 | 要件 |
| --- | --- | --- |
| ダッシュボード | ダッシュボードの上部にある変更タイムライン、時系列ウィジェットの変更オーバーレイ、ダッシュボードの異常から開くトリアージカード内の変更。| 変更オーバーレイには、少なくとも 1 つの時系列ウィジェットが必要です。[変更オーバーレイ][1] を参照します。|
| ダッシュボードおよびノートブックのウィジェット | Timeseries、Table、Top List などのウィジェットでデータソースとして使用する変更データ。| {{< ui >}}Service{{< /ui >}} は必須のフィルターです。|
| モニターのステータスページ | ページ上部にある、アラートのイベントグラフと時間軸が揃った変更タイムライン。| モニターのクエリ、グループ、またはタグは、サービス、ホスト、Kubernetes リソース、RUM アプリケーション、LLM Observability アプリケーション、クラウドリソースなど、Change Tracking が照合できる対象にスコープを絞る必要があります。評価グラフを持たないモニタータイプ (Synthetic モニターや複合モニターなど) には、変更タイムラインは表示されません。|
| サービスページ | {{< ui >}}Service Summary{{< /ui >}}セクション内の変更タイムライン。| APM サービス。デプロイを表示するには、サービスに `version` タグが必要です。[追跡される変更タイプ][2] を参照します。|
| RUM Explorer | フロントエンドのリグレッションとフロントエンドのデプロイやフィーチャーフラグの変更を関連付けるために、RUM Explorer の List ビューのグラフ上部に表示される変更マーカー。| [RUM デプロイ追跡][3]、およびフラグの変更については [RUM フィーチャーフラグ追跡][4] を参照します。Explorer を RUM アプリケーションまたはビューで絞り込みます。|
| Change Explorer | 変更やその影響を自然言語で記述できる Semantic Search を含む、現在表示しているページの変更タイムライン以外での変更の検索。| Change Explorer はプレビュー版です。Semantic Search は、フィーチャーフラグとデプロイの変更に利用できます。デプロイの Semantic Search には、[ソースコード統合][5] が必要です。|

これらのページのいずれかで変更をクリックすると、サイドパネルが開きます。

### ダッシュボードで {#on-a-dashboard}

ダッシュボードでは、Datadog は表示内容に最も関連性の高い変更を表示します。デフォルトでは、変更オーバーレイはダッシュボード検索バーのフィルターを使用します。Datadog は、利用可能な場合に最も関連性の高いサービスを、サポートされているテンプレート変数とともに自動的に選択します。

{{< img src="/change_tracking/change-tracking-dashboard-overlays.png" alt="変更オーバーレイが有効で、最も関連性の高いサービスの変更タイムラインが表示されているダッシュボード。" style="width:100%;" >}}

1. [ダッシュボード][6] に移動します。
1. 変更オーバーレイがまだオンになっていない場合は、ページ上部の {{< ui >}}Show Overlays{{< /ui >}} をクリックします。
1. (オプション) 表示する変更を選択するには、APM または RUM の変更タイプを選択し、フィルターを追加します。
1. 変更インジケーターまたはオーバーレイにカーソルを合わせて概要を表示するか、クリックしてサイドパネルを開きます。

変更は、ダッシュボードウィジェットの強調表示された異常から開くトリアージカードにも表示されます。{{< ui >}}Relevant changes{{< /ui >}} セクションには、異常の直前に発生し、異常の原因となった可能性のある変更が表示されます。変更をクリックしてサイドパネルを開くか、{{< ui >}}View all{{< /ui >}} をクリックして関連するすべての変更を一覧表示します。

{{< img src="/change_tracking/change-tracking-dashboard-triage-card.png" alt="ダッシュボードのグラフ上のスパイクから開かれ、スパイクの 9 分前に発生したデプロイが [Relevant changes](関連する変更) セクションに表示されているトリアージカード。" style="width:80%;" >}}

### ダッシュボードとノートブックのウィジェット {#in-dashboard-and-notebook-widgets}

ダッシュボードとノートブックのウィジェットで Change Tracking をデータソースとして使用し、変更データを直接クエリします。

1. ダッシュボードまたはノートブックで、対応するウィジェットタイプ (Timeseries、Query Value、Table、Treemap、Top List、Pie Chart、Change、Bar Chart) を追加または編集します。
1. {{< ui >}}data source{{< /ui >}} ドロップダウンから {{< ui >}}Change Tracking{{< /ui >}} を選択します。
1. フィルターを設定します。{{< ui >}}Service{{< /ui >}} は必須です。
1. (オプション) グループ化に対応するウィジェットでは、{{< ui >}}Group by{{< /ui >}} を使用して結果を分割します。

{{< img src="/change_tracking/change-tracking-datasource-edit-widget.png" alt="データソースとして Change Tracking が選択されているウィジェットエディター。" style="width:100%;" >}}

時系列ウィジェットでは、Change Tracking を {{< ui >}}Event Overlay{{< /ui >}} として有効にし、系列の上に変更を描画することもできます。

ウィジェットからサイドパネルを開くには、データポイントをクリックして {{< ui >}}View changes{{< /ui >}} を選択します。

### モニターのステータスページ {#on-a-monitor-status-page}

モニターのステータスページでは、変更タイムラインの上の概要バナーに、現在の期間内の変更数が表示されます。モニターがその期間内にアラートを発した場合、バナーには Datadog が問題のある可能性が高いと判断した変更も表示されます。Datadog は、新しいエラーの発生やエラー率の増加をもたらしたデプロイを特定する [Watchdog Faulty Deployment Detection][7] などのシグナルに基づいて、これらの変更にフラグを立てます。モニターのステータスページやダッシュボードでは、フラグが立てられた変更はピンク色で強調表示されます。

APM サービスを対象としており、現在の期間内にアラートを発したモニターについては、Datadog はサービスの依存関係への変更を含め、アラートの原因である可能性が高い順に関連する変更を自動的にランク付けします。最新のアラートの原因である可能性が最も高い変更が、サイドパネルの最初に表示されます。その他のモニターについては、Datadog はモニターのスコープに一致するすべての変更を表示します。

{{< img src="/change_tracking/change-tracking-monitor-status-timeline.png" alt="変更タイムラインの上に不具合のあるデプロイを示すバナーが表示されたモニターのステータスページ。" style="width:100%;" >}}

1. 調査対象のモニターの [モニターのステータスページ][8] に移動します。
1. 複数のグラフ (モニタークエリの `group by` で指定された各グループに 1 つずつ) があるモニターの場合は、個別のグループに絞り込んで変更タイムラインを表示します。
1. ページ上部にある変更タイムラインを確認します。タイムラインが折りたたまれている場合は、展開します。
1. タイムラインとイベントグラフを照らし合わせて、変更とアラートの発生時期を関連付けます。
1. 変更インジケーター、またはバナー内の変更カウントをクリックして、サイドパネルを開きます。ランク付けされた変更は、デフォルトで関連性の高い順に並べ替えられます。

### サービスページ {#on-a-service-page}

1. 調査対象のサービスの [サービスページ][9] に移動します。
1. {{< ui >}}Service Summary{{< /ui >}} セクションで変更タイムラインを確認します。
1. 変更インジケーターをクリックして、サイドパネルを開きます。

### RUM Explorer で {#on-the-rum-explorer}

{{< img src="/change_tracking/change-tracking-rum-explorer-list-view.png" alt="Session count グラフの上部に変更マーカーが表示された、List view の RUM Explorer。" style="width:100%;" >}}

1. [RUM Explorer][10] に移動します。
1. {{< ui >}}Visualize as{{< /ui >}} を {{< ui >}}List{{< /ui >}} に設定し、RUM Explorer を RUM アプリケーションまたはビューでフィルタリングします。変更マーカーは、RUM Explorer がアプリケーションまたはビューでフィルタリングされている場合にのみ、List view に表示されます。
1. グラフの上部にある変更マーカーを見つけます。マーカーは、単一の変更または変更のグループを表すことができます。縦棒が付いたマーカーは、単一の変更です。
1. マーカーをクリックしてサイドパネルを開きます。

### Change Explorer での変更の検索 {#search-for-changes-with-change-explorer}

自然言語で変更を検索するには、[Bits Chat][11] で Bits に質問します。Bits 以外で変更を検索するには、Change Explorer を使用します。

{{< callout url="https://www.datadoghq.com/product-preview/change-explorer/" btn_hidden="false" header="プレビューへの参加" >}}
Change Explorer はプレビュー版です。[<strong>Request Access</strong>](アクセスをリクエスト) をクリックし、フォームに記入してアクセスをリクエストします。
{{< /callout >}}

Change Explorer を使用して、表示中のページの変更タイムライン以外にある変更を検索します。Semantic Search を使用すると、変更内容やその影響を自然言語で説明して変更を検索できます。Semantic Search は、フィーチャーフラグとデプロイの変更に使用できます。

**前提条件**: Semantic Search でデプロイを検索するには、そのデプロイに関連するサービスとリポジトリに対して [Source Code Integration][5] を設定します。フィーチャーフラグの変更は、それがなくても検索できます。

1. Change Explorer で {{< ui >}}<i class="icon-magic-wand-wui"></i> Preview{{< /ui >}} をクリックし、検索バーを Semantic Search に切り替えます。
1. 変更内容やその影響を自然言語で記述します。例：「送信ボタンが消えたため、ユーザーがチェックアウトを完了できない」

## Change Analysis による変更の把握 {#understand-a-change-with-change-analysis}

Change Analysis は、変更のサイドパネルに表示される AI(人工知能) 生成の要約です。フィーチャーフラグの変更やデプロイによって何が更新されたかを説明し、その変更が影響を与えたリソースを一覧表示します。

- **フィーチャーフラグ**: [Source Code Integration][5] が設定されている場合、Change Analysis はソースコードを使用します。設定されていない場合、Change Analysis はフラグ名やその他のフラグのメタデータを使用します。
- **デプロイ**: Change Analysis はソースコードから生成されるため、[Source Code Integration][5] が必要です。デプロイの Change Analysis はプレビュー版です。アクセスをリクエストするには、[Semantic Search for Changes Preview][12] に参加します。

## AI への変更に関する質問 {#ask-about-changes-with-ai}

Datadog または独自の AI ツールから、変更について自然言語で質問できます:

- [Bits Chat][11] で、サービスにどのような変更があったかを Bits に尋ねます。
- 独自の AI エージェントから、次の [Datadog MCP Server][13] ツールを使用して変更にアクセスします:
  - `get_change_stories` (`core` ツールセット) は、指定した期間の APM サービスの変更イベントを取得します。環境、タグ、変更タイプでのフィルタリングも可能です。
  - `semantic_search_change_stories` (`apm` ツールセット、プレビュー版) は、変更の Semantic Search を実行します。プレビューツールは `toolsets=all` に含まれていません。`apm` を名前で指定して `toolsets` パラメータに追加します。

## 詳細はこちら {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/dashboards/change_overlays/
[2]: /ja/change_tracking/change_types/
[3]: /ja/real_user_monitoring/guide/setup-rum-deployment-tracking/
[4]: /ja/real_user_monitoring/enrich_rum_data/track_feature_flags/
[5]: /ja/source_code/
[6]: /ja/dashboards/
[7]: /ja/watchdog/faulty_deployment_detection/
[8]: /ja/monitors/status/
[9]: /ja/tracing/services/service_page/
[10]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/
[11]: /ja/bits_ai/bits_chat/
[12]: https://www.datadoghq.com/product-preview/semantic-search-changes/
[13]: /ja/mcp_server/