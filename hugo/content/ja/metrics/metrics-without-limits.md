---
algolia:
  tags:
  - metrics without limits
aliases:
- /ja/metrics/faq/metrics-without-limits/
- /ja/metrics/guide/metrics-without-limits-getting-started/
- /ja/metrics/faq/why-is-my-save-button-disabled/
description: カスタムメトリクスの取り込みとインデックス作成を分離し、クエリ可能なタグを選択することで、ボリュームとコストを制御します。
further_reading:
- link: https://dtdg.co/fe
  tag: 基盤の有効化
  text: インタラクティブなセッションに参加して、メトリクスの可能性を最大限に引き出しましょう。
- link: https://www.datadoghq.com/blog/metrics-without-limits
  tag: ブログ
  text: Metrics without Limits™ によるカスタムメトリクスのボリュームの動的な制御
title: Metrics without Limits™
---
## 概要 {#overview}

Metrics without Limits™ は、カスタムメトリクスの取り込みとインデックス作成を分離することで、カスタムメトリクスのボリュームを柔軟に制御できるようにします。組織にとって価値のあるカスタムメトリクスタグに対してのみ料金が発生します。

Metrics without Limits™ では、Datadog 全体でクエリ可能な状態に保つタグの許可リストを選択して、すべてのメトリクスタイプのタグをアプリ内で設定することで、アプリケーションレベルのメトリクスやビジネスメトリクスに付いた不要なタグ (例: `host`) を自動的に除外できます。あるいは、除外するタグのブロックリストをアプリ内で設定することで、チームにビジネス価値をもたらす残りの重要なタグを自動的に保持できます。どちらも [[Metrics Catalog] ページ][1](メトリクスカタログページ)で設定できます。

このページでは、オブザーバビリティの予算内でカスタムメトリクスのボリュームを管理するのに役立つ、Metrics without Limits™ の主要コンポーネントを紹介します。

### 単一メトリクスのタグ設定 {#configuration-of-tags-for-a-single-metric}

#### タグの許可リスト {#allowlist-of-tags}

1. 任意のメトリクス名をクリックして、詳細サイドパネルを開きます。
2. {{< ui >}}Manage Tags{{< /ui >}} をクリックし、続いて {{< ui >}}Include tags{{< /ui >}} をクリックして、ダッシュボード、ノートブック、モニター、その他の Datadog 製品でクエリ可能な状態に保つタグを設定します。
3. タグの許可リストを定義します。
デフォルトでは、タグ設定モーダルに、過去 30 日間にダッシュボード、ノートブック、モニター、または API を通じて実際にクエリされたタグを含む Datadog 推奨の許可リストが事前入力されます。推奨タグには折れ線グラフのアイコンが表示されます。
   a. さらに、アセット (ダッシュボード、モニター、ノートブック、SLO) で使用されているタグを含めます。これらのタグはアセットで使用されていますが、積極的にはクエリされておらず、ターゲットアイコンで示されます。これらを追加することで、重要なアセットの可視性を失うことがなくなります。
4. このタグ設定によって生じる、インデックス化されたカスタムメトリクスの *[Estimated New Volume](推定される新しいボリューム)* を確認します。
5. {{< ui >}}Save{{< /ui >}} をクリックします。

{{< img src="metrics/mwl_example_include_tags-compressed_03182025.mp4" alt="許可リストを使用したタグの構成" video=true style="width:100%" >}}

{{< img src="metrics/tags_used_assets.png" alt="アセットで使用されているタグを MWL 構成に追加できることの顧客への説明" style="width:100%" >}}

Metrics API を使用して、タグ設定の[作成][2]、[編集][3]、[削除][4]、[影響の推定][5]ができます。

#### タグのブロックリスト {#blocklist-of-tags}

1. 任意のメトリクス名をクリックして、詳細サイドパネルを開きます。
2. {{< ui >}}Manage Tags{{< /ui >}} をクリックし、続いて {{< ui >}}Exclude Tags{{< /ui >}} をクリックします。
3. タグのブロックリストを定義します。ブロックリストに指定したタグは、ダッシュボードやモニターでクエリ**できません**。過去 30 日間にダッシュボード、ノートブック、モニター、または API を通じて実際にクエリされたタグには、折れ線グラフのアイコンが表示されます。
4. このタグ設定によって生じる、インデックス化されたカスタムメトリクスの *[Estimated New Volume]* を確認します。
5. {{< ui >}}Save{{< /ui >}} をクリックします。

{{< img src="metrics/mwl-example-tag-exclusion-compressed_04032025.mp4" alt="タグ除外を使用したタグの構成" video=true style="width:100%" >}}

Metrics API でパラメーター `exclude_tags_mode: true` を設定し、タグのブロックリストを[作成][2]および[編集][3]します。

**注:**メトリクスのタグを管理するには、そのメトリクスのタイプが宣言されている必要があります。タイプは通常、メトリクスの送信時に宣言されますが、Metrics Catalog ページで対象のメトリクスの {{< ui >}}Edit{{< /ui >}} ボタンを使用して手動で設定することもできます。

#### API の使用 {#use-the-api}

Metrics API を使用して、タグ設定の[作成][2]、[編集][3]、[削除][4]、[影響の推定][5]ができます。

### 複数のメトリクスの一括設定 {#configure-multiple-metrics-at-a-time}

名前空間内のすべてのメトリクスなど、複数のメトリクスのタグを設定するには、[Tag Indexing Rules][16] を使用します。Tag Indexing Rules はメトリクス名、名前空間、またはすべてのカスタムメトリクスに適用され、一致する新しいメトリクスも自動的に管理します。既存の Metrics without Limits™ 設定は、Tag Indexing Rules よりも優先されます。

Tag Indexing Rules をプログラムから管理するには、[Tag Indexing Rules API][17] を使用します。

## Metrics without Limits™ の課金 {#metrics-without-limits-billing}

タグを設定することで、クエリ可能なカスタムメトリクスを制御でき、課金対象となるカスタムメトリクスの数を削減できます。Metrics without Limits™ は、取り込みコストとインデックス作成コストを分離します。引き続きすべてのデータを Datadog に送信し (すべて取り込まれます)、Datadog プラットフォームでクエリ可能な状態に保つタグの許可リストを指定できます。設定したメトリクスについて Datadog が取り込むデータのボリュームと、インデックス化する残りの少ないボリュームが異なる場合は、[Usage] ページと [Metrics Catalog] ページで 2 つの異なるボリュームを確認できます。

- {{< ui >}}Ingested Custom Metrics{{< /ui >}}: 取り込まれたすべてのタグに基づく、カスタムメトリクスの元のボリューム。
- {{< ui >}}Indexed Custom Metrics{{< /ui >}}: Datadog プラットフォームで引き続きクエリ可能なカスタムメトリクスのボリューム (Metrics without Limits™ の設定に基づく)。

**注: カーディナリティ課金では、設定されたメトリクスのみが取り込まれたカスタムメトリクスのボリュームに算入されます。**Metrics without Limits™ で設定されていないメトリクスについては、そのインデックス化されたカスタムメトリクスのボリュームに対してのみ課金されます。

詳しくは、[カスタムメトリクスの課金][8]を参照してください。

### メトリクス名課金の場合{#under-metric-name-pricing}

組織でカーディナリティ課金ではなく[メトリクス名課金][15]を使用している場合、取り込み量とインデックス化量の関係は異なります。

| 項目                                       | カーディナリティ課金                                              | メトリクス名課金                                                                  |
|----------------------------------------------|------------------------------------------------------------------|--------------------------------------------------------------------------------------|
| 取り込みボリュームに算入されるメトリクス   | Metrics without Limits™ で設定されたメトリクスのみ             | すべてのメトリクス (送信されたすべてのデータポイント)                                              |
| 分散メトリクスの乗数               | 動作は Metrics without Limits™ の設定によって異なります        | 設定にかかわらず、取り込み済みとインデックス済みの両方に適用されます                     |

モデルの詳細については、[カスタムメトリクスのメトリクス名価格設定][15]を参照してください。

## Metrics without Limits™ の利用開始 {#getting-started-with-metrics-without-limits}

1. [Plan & Usage] ページで上位 20 個のメトリクスを特定し、[Metrics Catalog] ページまたは [API][2] を使用して設定します。
   複数のメトリクスのタグを設定するには、[Tag Indexing Rules][16] を使用します。

**注:**[Create Tag Configuration API][2] を使用する場合は、タグ設定を作成する前に、まず [tag configuration cardinality estimator API][5] を使用して、タグ設定による影響を検証します。UI またはエスティメーター API が返すインデックス済みの数が取り込まれた数よりも大きい場合は、タグ設定を保存しないでください。

2. クエリされていないメトリクスのタグのインデックスを解除します。

   Datadog プラットフォームで一度もクエリされていないノイズの多いメトリクスをチームが整理し続ける中で、それらのタグのインデックスを解除することで、クエリされていないメトリクスのコストを最小限に抑えることができます。インデックス解除されたタグはクエリできなくなりますが、Datadog は引き続きそれらを取り込みます。多くのクエリされていないメトリクス全体でタグのインデックスを解除するには、それらのメトリクス名または名前空間にスコープを設定した[タグインデックスルール][16]を作成します。単一のメトリクスを設定するには、そのメトリクスのタグ許可リストを空にします。

3. 使用量と請求を確認します。メトリクスの設定後、変更の影響は以下の 3 つの方法で検証できます: 

   - 設定を保存する前に、タグ設定カーディナリティエスティメーターがインデックス済みカスタムメトリクスの推定数を返します。この数は、取り込まれたカスタムメトリクスのボリュームよりも少ないはずです。
   - 設定を保存した後、[Metrics Catalog](メトリクスカタログ) ページのメトリクス詳細サイドパネルには、インデックス済みカスタムメトリクスの数が取り込まれたカスタムメトリクスのボリュームより少ないことが表示されるはずです。
   - 設定を保存してから 24 時間後、[Plan & Usage](プランと使用量) ページの {{< ui >}}Top Custom Metrics{{< /ui >}} テーブルで影響を確認することもできます。このテーブルの{{< ui >}}Month-to-Date{{< /ui >}}タブと{{< ui >}}Most Recent Day{{< /ui >}}タブの間で、カスタムメトリクスのボリュームが減少しているはずです。

## ベストプラクティス {#best-practices}

- リアルタイムの[推定カスタムメトリクス使用量][10]メトリクスにアラートを設定することで、カスタムメトリクスの急増と設定を関連付けることができます。

- Metrics without Limits™ の[ロールベースのアクセス制御][11]も利用でき、課金に影響するこの機能を使用できるユーザーを制御できます。

- 監査イベントを使用すると、カスタムメトリクスの急増に関連している可能性のあるタグ構成やパーセンタイル集計の変更を追跡できます。[Events Stream][12] で "tags:audit" と "queryable tag configuration"、または "percentile aggregations" を検索します。

\*Metrics without Limits は Datadog, Inc. の商標です。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/metric/catalog
[2]: /ja/api/latest/metrics/#create-a-tag-configuration
[3]: /ja/api/latest/metrics/#update-a-tag-configuration
[4]: /ja/api/latest/metrics/#delete-a-tag-configuration
[5]: /ja/api/latest/metrics/#tag-configuration-cardinality-estimator
[6]: /ja/metrics/#time-and-space-aggregation
[8]: /ja/account_management/billing/custom_metrics/
[9]: https://app.datadoghq.com/billing/usage
[10]: /ja/account_management/billing/usage_metrics/
[11]: /ja/account_management/rbac/permissions/?tab=ui#metrics
[12]: https://app.datadoghq.com/event/stream
[15]: /ja/account_management/billing/metric_name_pricing/
[16]: /ja/metrics/guide/tag-indexing-rules/
[17]: /ja/api/latest/metrics/#create-a-tag-indexing-rule