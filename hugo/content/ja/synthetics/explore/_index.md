---
aliases:
- /ja/synthetics/search/
description: Synthetic テストの検索および管理方法を学びます。
further_reading:
- link: https://www.datadoghq.com/blog/test-creation-best-practices/
  tag: ブログ
  text: エンドツーエンドテスト作成のベストプラクティス
- link: https://www.datadoghq.com/blog/test-maintenance-best-practices/
  tag: ブログ
  text: エンドツーエンドテスト維持のベストプラクティス
- link: /synthetics/explore/saved_views
  tag: ドキュメント
  text: Saved Views について学ぶ
- link: /synthetics/explore/results_explorer
  tag: ドキュメント
  text: Synthetic Monitoring & Testing Results Explorer の概要
- link: /events/explorer
  tag: ドキュメント
  text: Events Explorer の概要
title: Synthetic テストの検索と管理
---
## 概要 {#overview}

[Synthetic Tests page][1] では、すべてのテストにアクセスし、[検索](#search-for-tests)および[管理](#manage-tests)できます。

{{< img src="synthetics/search/synthetic_tests_page_2.png" alt="Synthetic Monitoring テストページ" style="width:100%" >}}

## テストの検索 {#search-for-tests}

### 列のカスタマイズ {#customize-columns}

ページ右側の{{< ui >}}Customize{{< /ui >}}歯車アイコンをクリックし、必要に応じて次の列を追加します:

- [Steps](ステップ)
- [Frequency](頻度)
- [Devices](デバイス)
- [Locations](ロケーション)
- [Mobile Application](モバイルアプリケーション)
- [Creator](作成者)
- [CI Execution](CI 実行)
- [Monitor](モニター)
- [Last Runs](直近の実行履歴)

{{< img src="synthetics/search/synthetic_tests_customize_column.png" alt="列のドロップダウンが選択された Synthetic Monitoring テストページ" style="width:100%" >}}

### ファセットとタグ {#facets-and-tags}

左側の{{< ui >}}Synthetic Monitoring Filters{{< /ui >}}パネルには、テストの検索に使用できるデフォルトのファセットが一覧表示されます。

[ファセット](#facets-and-tags)を使用すると、次の操作を実行できます。

- 特定の Synthetic テストの検索
- 一括操作によるテストの管理

デフォルトのファセットには以下が含まれます。

| ファセット          | 説明                                                                   |
|----------------|-------------------------------------------------------------------------------|
| `Type`         | Synthetic テストのタイプ: `browser`、`api`、`api-multi`、`api-websocket`、`api-ssl`、`api-dns`、`api-tcp`、`api-udp`、`api-icmp`、または `api-grpc`。|
| `Status`       | Synthetic テストのステータス: `OK`、`Alert`、または `No Data`。                      |
| `Creator`      | Synthetic テストの作成者。                                           |
| `Team`         | Synthetic テストへの対応を担当するチーム。                   |
| `Region`       | Synthetic テストを実行する管理対象ロケーションおよびプライベートロケーション。        |
| `State`        | Synthetic テストの状態: `live`または `paused`。                         |
| `Notification` | Synthetic テストの通知に使用されるハンドル。                     |
| `Env`          | Synthetic テストが実行されている環境。                            |
| `CI/CD Execution Rule` | テスト実行のステータス: `Blocking`、`Non-blocking`、または `Skipped`。|
| `Endpoint`     | テストのターゲットとなる URL またはドメイン。                                      |

<div class="alert alert-info">アクセス権のないテストに由来するファセット値が表示される場合があります。</div>

以下の{{< ui >}}Tags{{< /ui >}}パネル{{< ui >}}Synthetic Filters{{< /ui >}}には、テストの識別に使用できるデフォルトのタグがいくつか表示されています。

デフォルトのタグには、以下が含まれます。

| タグ          | 説明                                                                     |
|----------------|-------------------------------------------------------------------------------|
| `Tag`          | Synthetic テストに割り当てられたタグ。                                      |
| `Service`      | Synthetic テストが実行されているサービス。                                |
| `Private Locations`| プライベートロケーションが有効かどうか: `true`または `false`。         |

詳細については、[タグの使用][4]を参照してください。

### 検索クエリの作成 {#create-a-search-query}

左側のファセットをクリックするか、検索バーに独自のカスタムクエリを入力して、テストを検索します。クエリを編集すると、検索結果がリアルタイムで更新されます。

ファセットを選択または選択解除すると、検索バーにその変更が自動的に反映されます。同様に、検索バーのクエリを変更したり、検索バーにクエリを一から記述したりすることで、左側のファセットを選択または選択解除することもできます。

* **フリーテキストで検索**: 検索バーにテキストを入力して、テスト名を検索します。
* **単一のファセットで検索**: ファセットの値をクリックすると、そのファセットの値のみを含む検索クエリが作成されます。例: `type:api`。同じファセットの別の値を追加して検索するには、追加する値のチェックボックスをクリックします。`OR`ブール演算子を使用して追加の値を加え、引用符と括弧で値を囲むこともできます。例えば、`type:("api" OR "api-ssl")`。
* **複数のファセットとテキストで検索**: 異なるファセットタイプのファセット値をクリックして、複数のファセットでフィルタリングする検索クエリをカスタマイズします。例えば、`type:api region:"aws:us-east-2"`。ファセットとテキストを組み合わせることもできます。例えば、`checkout type:browser`。表示はされませんが、複数の用語で検索する場合、`AND`ブール演算子が適用されます。
* **タグで検索**: `tag:`を使用してタグで検索します。`<KEY>:<VALUE>`タグを引用符で囲みます。例えば、`tag:"team:unicorn"`。`<KEY>:<VALUE>`タグでワイルドカードを使用するには、引用符を使用する代わりにバックスラッシュでコロンをエスケープします。例えば、`tag:team\:uni*`。複数のタグで検索するには、それぞれに対して`tag:`を繰り返します。例えば、`(tag:"team:unicorn" OR tag:"team:dragon")`。タイプなどのテスト属性でフィルタリングするには、タグではなくファセット (`type:api`) を使用します。
* **メッセージで検索**: メッセージを追加して、[テストモニター][5]で構成されたテストの通知メッセージでフィルタリングする検索クエリを作成します。例えば、`message:testcontent`。
* **ファセットまたはテキストを除外**: すでにチェックが入っているチェックボックスをクリックしてファセット値の選択を解除するか、用語の前に`-`を付けて検索クエリから除外します。例えば、`-state:paused`。
* **カスタムマッチを実行**: ワイルドカード (`*`) を使用します。例えば、`valid*`。
* **特殊文字の検索**: 角括弧などの特殊文字をバックスラッシュでエスケープするか、テキストを引用符で囲みます。例: `\[TO_DELETE\]`または `"[TO_DELETE]"`。

Synthetic Monitoring テストのタイプで検索するには、{{< ui >}}Type{{< /ui >}}ファセットの下でテストタイプを選択します。

{{< img src="synthetics/search/facet_search_2.mp4" alt="Tests ページのファセットを使用したテストの検索" video=true >}}

## テストの管理{#manage-tests}

### 一括アクション{#bulk-actions}

[Synthetic Tests page][1] で 1 つ以上のテストを選択して Synthetic テストを一括管理し、{{< ui >}}Run Tests Now{{< /ui >}}、{{< ui >}}Pause/Resume Scheduling{{< /ui >}}、{{< ui >}}Download CSV{{< /ui >}}、{{< ui >}}Edit Tags{{< /ui >}}、{{< ui >}}Edit Envs{{< /ui >}}、{{< ui >}}Edit Teams{{< /ui >}}、または {{< ui >}}Delete{{< /ui >}}などのアクションを選択します。

{{< img src="synthetics/search/edit_tags_3.mp4" alt="Synthetic テストのタグの一括編集" video=true >}}

### テストアクション{#test-actions}

テストの右側にあるケバブメニューをクリックすると、{{< ui >}}Pause{{< /ui >}}、{{< ui >}}Run Test Now{{< /ui >}}、{{< ui >}}Edit Test{{< /ui >}}、{{< ui >}}Clone{{< /ui >}}、{{< ui >}}Delete{{< /ui >}}などのオプションアイコンが表示されます。{{< ui >}}Edit Recording{{< /ui >}}オプションは、ブラウザテストで利用できます。

{{< img src="synthetics/search/test_option_2.mp4" alt="Synthetic テストの右側にあるケバブメニューをクリックするとオプションが表示されます" video="true" width="100%">}}

### イベントの追跡{#track-events}

Synthetic テスト、グローバル変数、プライベートロケーションを作成、追加、削除すると、[Events Explorer][6] にイベントが生成されます。イベントは発生した変更内容を記述し、その変更を実行したユーザーを表示します。

{{< img src="synthetics/search/synthetic_events_2.png" alt="Events Explorer での Synthetic テストアラート" style="width:100%" >}}

検索バーでテストモニターのアラートを検索するか、{{< ui >}}Event{{< /ui >}}テンプレート変数でイベントタイプを選択して、Synthetic Monitoring に関連するすべての変更を検索します。例: `Event Type:synthetics_alert`。

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/synthetics/list
[2]: /ja/synthetics/metrics/
[3]: /ja/synthetics/dashboards/
[4]: /ja/getting_started/tagging/using_tags/#synthetics
[5]: /ja/synthetics/guide/synthetic-test-monitors/
[6]: https://app.datadoghq.com/event/explorer