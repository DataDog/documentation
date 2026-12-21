---
aliases:
- /ja/real_user_monitoring/ai_investigations/multi_view_ai_investigation/
- /ja/real_user_monitoring/ai_investigations/operation_ai_investigation/
- /ja/real_user_monitoring/bits_ai/optimize_performance/
description: RUM の推奨カードから Bits Investigation を開始し、Core Web Vitals と重要なユーザージャーニーの健全性を改善します。
further_reading:
- link: /real_user_monitoring/investigate_problems/troubleshoot_with_ai/
  tag: ドキュメント
  text: RUM における Bits
- link: /real_user_monitoring/application_monitoring/browser/optimizing_performance/
  tag: ドキュメント
  text: パフォーマンスの最適化
- link: /real_user_monitoring/track_critical_operations/
  tag: ドキュメント
  text: Operations Monitoring
- link: https://www.datadoghq.com/blog/rum-operations-monitoring/
  tag: ブログ
  text: RUM オペレーションを使用して、ユーザージャーニーの重要なステップのパフォーマンスを監視する
title: Bits AI でパフォーマンスを最適化する
---
## 概要 {#overview}

RUM はセッションを分析し、ページや重要なユーザージャーニー全体で最も影響の大きい改善点を指摘する推奨カードを表示します。どのカードからでも [Bits Investigation][1] を開始して問題を分析できます。Source Code Integration が設定されている場合は、原因となるコードも分析対象に含まれます。

調査は以下の 2 か所から開始できます。

[- [Optimization page](#optimization-page)](最適化ページ): 特定のページの Core Web Vitals を改善する場合
[- [Operations Monitoring](#operations-monitoring)]: オペレーションの成功率とレイテンシを改善する場合

## [ Optimization page {#optimization-page}]

[**Optimization** page][2] では、アプリケーションの各ページが特定のバイタルでどのようなパフォーマンスを示しているかを確認できます。ページとバイタルごとに、RUM は影響度順にランク付けされた推奨カードを表示します。各カードには、レンダリングをブロックするスクリプト、メインスレッドでの長時間タスク、Largest Contentful Paint を遅延させる低速なリソースなど、パフォーマンス低下の考えられる原因が記載されています。

以下のバイタルについては、推奨カードから Bits Investigation を開始できます。

| プラットフォーム | バイタル |
|---|---|
| ブラウザ | Largest Contentful Paint (LCP)、Interaction to Next Paint (INP) |
| モバイル | Time to Initial Display (TTID) |

### 調査を開始する {#start-an-investigation}

1. [**Optimization** page][2] に移動し、アプリケーションを選択します。
2. ページとサポートされているバイタルを選択します。
3. 推奨カードで [**Investigate**](調査) をクリックします。

Bits Investigation が新しいタブで開き、カードのページ、バイタル、時間枠にスコープが設定されます。

{{< img src="real_user_monitoring/bits_ai/optimization-recommendation-cards-2.png" alt="ページの Largest Contentful Paint に関する [Optimization](最適化) ページには、影響度順にランク付けされた推奨カードが表示され、それぞれに [Investigate] ボタンがあります。" style="width:100%;" >}}

### Bits の調査対象 {#what-bits-investigates}

Bits は低速なページ読み込みと高速なページ読み込みを比較し、バイタルに至るまでにどのリソースが読み込まれ、どのスクリプトが実行され、どの長時間タスクがメインスレッドをブロックしたかを再構築します。ページのリクエストが [APM(アプリケーションパフォーマンスモニタリング) トレースと相関付けられている][3] 場合、Bits は低速なリクエストをバックエンドサービスまで追跡します。[Source Code Integration][4] が設定されている場合、Bits は問題を原因となるファイルや関数に関連付けます。

{{< img src="real_user_monitoring/bits_ai/optimization-bits-investigation.png" alt="[Optimization](最適化) の推奨カードから開始された Bits Investigation では、ヒーロー画像の検出が遅れたことでホームページの Largest Contentful Paint が悪化したと結論付けられ、その影響、タイムライン、推奨される次のステップが表示されます。" style="width:100%;" >}}

## Operations Monitoring {#operations-monitoring}

[Operations Monitoring][5] は、サインアップ、検索、チェックアウトなど、アプリケーションにおけるユーザージャーニーの成功率とレイテンシを追跡します。オペレーションを開くと、RUM は重大度順にランク付けされた推奨カードを表示します。各カードは 1 種類の問題を扱います。

### 調査を開始する {#start-an-investigation-1}

1. [Operations Monitoring][5] に移動し、オペレーションを選択します。
2. 推奨カードで [**Investigate**] をクリックします。オペレーションテーブルの [**Investigate with Bits**](Bits で調査) をクリックすることもできます。

Bits Investigation が新しいタブで開き、オペレーション、問題の種類、カードの時間枠にスコープが設定されます。

{{< img src="real_user_monitoring/bits_ai/operations-recommendation-cards.png" alt="Operations Monitoring のオペレーションページには、エラーとタイムアウトの推奨カードが重大度順に表示され、それぞれに [Investigate] ボタンがあります。" style="width:100%;" >}}

### Bits の調査対象 {#what-bits-investigates-1}

Bits は、カードの問題の種類に合わせて次のように分析します。

| 問題の種類 | Bits が調査する内容 |
|---|---|
| エラー | オペレーションの失敗の内訳と傾向、失敗の多いエンドポイント、失敗した実行に偏って見られる属性、および関連するバックエンドトレース。|
| 離脱 | ユーザーが諦めるまでに待機した時間、離脱時に読み込み中だったリソース、次に移動した先、および離脱が特定のブラウザ、デバイス、国、またはアプリケーションバージョンに集中しているかどうか。|
| クラッシュ | 影響を受けたセッションのスタックトレース、およびクラッシュが特定のアプリケーションバージョン、デバイス、またはオペレーティングシステムに集中しているかどうか。|
| 低速化 | 低速な実行と高速な実行を比較して、バックエンド、フロントエンド、リソースの読み込みのどこに時間がかかっているかを特定し、原因となっているバックエンドトレースや長時間タスクまで追跡します。|
| タイムアウト | 計測の欠落がタイムアウトの原因であるかどうか（名前が変更されたルートや再グループ化されたパスと一致しなくなったオペレーション定義など）。Bits はパフォーマンスを調査する前にこれを確認します。 |

{{< img src="real_user_monitoring/bits_ai/operations-bits-investigation.png" alt="Operations Monitoring の推奨カードから開始された Bits Investigation には、サードパーティの決済 API(アプリケーションプログラミングインターフェース) のレート制限を使い切ったことでチェックアウトが機能しなくなったという結論と、その影響、タイムライン、推奨される次のステップが表示されます。" style="width:100%;" >}}

## 調査後 {#after-the-investigation}

RUM から開始された調査は、標準の Bits Investigation です。以下の操作が可能です。

- 後で [Bits Investigations の一覧][6] から見つけて、チームと共有する。
- [フィードバックを送信][7] して、Bits の今後の調査に反映させる。
- 調査結果を [Bits Code][8] に送信して、推奨されるコード変更を生成したり、プルリクエストを作成したりする。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/bits_ai/bits_investigation/
[2]: https://app.datadoghq.com/rum/optimization
[3]: /ja/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
[4]: /ja/source_code/
[5]: /ja/real_user_monitoring/track_critical_operations/
[6]: https://app.datadoghq.com/bits-ai/investigations
[7]: /ja/bits_ai/bits_investigation/improve_accuracy/
[8]: /ja/bits_ai/bits_code/