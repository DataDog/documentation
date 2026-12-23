---
aliases:
- /ja/cloudprem/configure/retention/
- /ja/cloudprem/configure/indexes/
description: BYOC for Logs クラスターで、カスタムフィルターと保持ポリシーを使用して複数のインデックスを構成する方法を学習します。
further_reading:
- link: /byoc-logs/configure/pipelines/
  tag: ドキュメント
  text: 処理パイプラインの構成
- link: /byoc-logs/operate/search_logs/
  tag: ドキュメント
  text: ログの検索
title: インデックス
---
デフォルトでは、BYOC (Bring Your Own Cloud) for Logs クラスターは、単一の保持ポリシーが設定された 1 つのインデックスにすべてのログを保存します。複数のインデックスを使用すると、フィルタークエリを定義し、各インデックスに異なる保持期間を割り当てることで、ログをセグメント化できます。例えば、監査ログを 1 年間保持し、デバッグログを 3 日間だけ保持することができます。

BYOC インデックスを表示および管理するには、Datadog の [BYOC for Logs のページ][1]に移動します。クラスターを選択し、{{< ui >}}View Indexes{{< /ui >}}をクリックしてインデックス構成にアクセスします。

{{< img src="cloudprem/indexes/indexes_configuration.png" alt="フィルターと保持期間が設定された 3 つのインデックスを表示する BYOC インデックス構成ページ" style="width:80%;">}}

## インデックスフィルター{#indexes-filters}

ログが取り込まれると、BYOC は各インデックスのフィルターを上から順に評価し、**最初に一致したインデックス**にログをルーティングします。つまり、インデックスの順序が重要になります。

- より具体的なフィルターを持つインデックスを、より広範なフィルターを持つインデックスの上に配置します。例えば、`source:security env:production`は`source:security`の上に配置する必要があります。
- 一番下に`*`フィルターを持つキャッチオールインデックスを配置することで、ログが破棄されないようにします。
- ログは最大で1つのインデックスに一致します。

行をドラッグするか、{{< ui >}}Move to{{< /ui >}}アクションを使用して、いつでもインデックスの順序を変更できます。

## インデックスごとの保持期間{#retention-per-index}

各インデックスには独自の保持期間があり、ログが自動削除されるまでの保存期間が決定されます。

<div class="alert alert-info">以前の BYOC バージョンからアップグレードする場合、Datadog UI で設定されたインデックスの保持期間が、Helm チャートの値で設定されたグローバルな保持期間よりも優先されます。</div>

## インデックスを横断した検索{#searching-across-indexes}

BYOC に保存されたログをクエリするには、[Log Explorer][2] で 1 つ以上の BYOC インデックスを選択します。特定のインデックスを選択して検索範囲を絞り込むことも、クラスター内のすべてのインデックスを選択してインデックスを横断して検索することもできます。インデックス設定ページから、{{< ui >}}View in Log Explorer{{< /ui >}}を使用して特定のインデックスのフィルタリングされたビューを開きます。

詳細については、[Search BYOC for Logs][3] を参照してください。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/byoc-logs
[2]: /ja/logs/explorer/
[3]: /ja/byoc-logs/operate/search_logs