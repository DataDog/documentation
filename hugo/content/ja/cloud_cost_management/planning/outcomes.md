---
description: Cloud Cost Management で、クラウドと AI の支出を、それによって生み出されるビジネス成果と対応付けて、ユニットエコノミクスを測定します。
further_reading:
- link: /cloud_cost_management/planning/
  tag: ドキュメント
  text: プランニング
- link: /cloud_cost_management/ai_costs/
  tag: ドキュメント
  text: AI コスト
- link: /cloud_cost_management/planning/budgets
  tag: ドキュメント
  text: 予算
- link: /cloud_cost_management/tags/
  tag: ドキュメント
  text: タグ
- link: /metrics/custom_metrics/
  tag: ドキュメント
  text: カスタムメトリクス
title: Outcomes
---
<div class="alert alert-info">Outcomes はプレビュー版です。</div>

## 概要 {#overview}

Cloud Cost Management の Outcomes を使用すると、 {{< tooltip text="unit economics" tooltip="1 注文、1 アクティブユーザー、100 万トークンなど、1 単位の価値を提供するためのコストを、" >}} 価値の各単位にかかるコストを追跡することで把握できます。

成果は、支出の一部とそれが生み出す結果(処理されたトークン、アクティブユーザー、完了した注文など)を組み合わせ、経時的な単位あたりのコストを表示します。総支出額からはいくら支払っているかはわかりますが、それに対して何を得ているかはわかりません。請求額が上昇した際、Outcomes は各単位のコストも上昇しているかどうかを示します。上昇していない場合、支出は需要とともに増加しています。上昇している場合、コスト効率が悪化しています。

Outcomes を使用すると、以下のことが可能です。

- 機能、製品、または AI ツールの投資収益率を理解する
- 単位あたりのコストが時間の経過とともに改善しているか、悪化しているかを追跡する
- プロバイダー、チーム、サービス間で効率を比較する
- 推奨される成果から始めるか、ビジネスにとって重要な指標に合わせて独自の成果を作成する

## 開始方法 {#getting-started}

Outcomes を使用して、支出が何をもたらしているかを把握します。

1. [**Cloud Cost > Plan > Outcomes**][1] に移動します。
2. 組織が追跡している成果と、Datadog からの推奨成果を確認します。[推奨される成果](#suggested-outcomes)セクションを参照してください。
3. 自分にとって重要な提案の追跡を開始するか、測定したい機能やサービスのために[独自の成果を作成](#create-an-outcome)します。
4. 単位あたりのコストが上昇している成果を調査します。例については、[ユースケース](#use-cases)セクションを参照してください。

## Outcomes の表示 {#view-outcomes}

[Outcomes] ページには、組織が追跡している各成果がカードとして表示されるため、価値の各単位にかかるコストと、そのコストが上昇傾向にあるか下降傾向にあるかを一目で確認できます。

{{< img src="cloud_cost/planning/outcomes-overview-1.png" alt="[Outcomes] ページはチームごとにグループ化されており、カードには単位あたりのコスト、前の期間からの変化、および傾向グラフが表示されます。" style="width:100%;" >}}

各カードには以下が表示されます。

- {{< ui >}}Cost per unit{{< /ui >}}: 選択した期間中の各成果のコスト。
  - _例: `$14.98 / 1M tokens`は、100 万トークンが処理されるごとに 14.98 ドルを費やしたことを意味します。_
- {{< ui >}}vs. previous period{{< /ui >}}: 前の期間と比較した単位あたりのコストの変化率。
- {{< ui >}}Trend graph{{< /ui >}}: 時間の経過に伴う単位あたりのコスト。グラフにカーソルを合わせると、特定の日の値を確認できます。
- {{< ui >}}Created by{{< /ui >}}: 成果が Datadog によって提案されたものか、組織内の誰かによって作成されたものか、およびその成果に割り当てられたチームやタグ。

## 推奨される成果 {#suggested-outcomes}

OpenAI または Anthropic 向けに [AI コスト][2] を設定している場合、100 万 OpenAI トークンあたりのコスト、100 万 Anthropic トークンあたりのコスト、OpenAI ユーザーあたりのコスト、Anthropic ユーザーあたりのコストなどの提案が表示されることがあります。

{{< img src="cloud_cost/planning/outcomes-suggested-1.png" alt="OpenAI および Anthropic のトークンとユーザーに関する推奨される成果。それぞれに [Dismiss](非表示) ボタンと [Start tracking](追跡を開始) ボタンがあります。" style="width:100%;" >}}

{{< ui >}}Start tracking{{< /ui >}}をクリックして組織の成果に提案を追加するか、{{< ui >}}Dismiss{{< /ui >}}をクリックして関連のない提案を非表示にします。

## 成果の作成 {#create-an-outcome}

カスタム成果を使用すると、支出の対象となるあらゆるものの価値を測定できます。コストと使用状況のデータをスプレッドシートにエクスポートして手動で単位あたりのコストを計算する代わりに、支出の一部を Datadog の任意のメトリクスと組み合わせて、その比率を時系列で追跡できます。

1. [**Cloud Cost > Plan > Outcomes**][1]に移動し、{{< ui >}}New Outcome{{< /ui >}}をクリックします。
2. {{< ui >}}Name the feature to track{{< /ui >}}: 成果に `Cost per active Anthropic user` のような分かりやすい名前を付けます。
3. {{< ui >}}Define the cost{{< /ui >}}: 測定するコストを選択します。{{< ui >}}Simple filtering{{< /ui >}}を使用して{{< ui >}}Provider{{< /ui >}}、{{< ui >}}Org Type{{< /ui >}}、または{{< ui >}}Model{{< /ui >}}などの値を選択し、{{< ui >}}+ Filter{{< /ui >}}をクリックしてタグを追加します。より詳細に制御するには、{{< ui >}}Advanced filtering{{< /ui >}}を使用してコストクエリを作成します。
4. {{< ui >}}Define the outcome{{< /ui >}}: マージされたプルリクエスト、成功したチャットセッション、アクティブユーザーなど、支払いの対象となる結果を表すメトリクスをクエリします。
5. {{< ui >}}Add tags{{< /ui >}}: 成果を担当する[{{< ui >}}Teams{{< /ui >}}][4]に割り当て、フィルタリングに使用する{{< ui >}}Tags{{< /ui >}}を追加して、適切な担当者が成果を見つけて追跡できるようにします。
6. {{< ui >}}Preview{{< /ui >}}パネルを確認し、{{< ui >}}Save Outcome{{< /ui >}}をクリックします。

{{< img src="cloud_cost/planning/outcomes-create-1.png" alt="名前、コスト、成果、タグの各フィールドがある成果エディターと、Anthropicユーザーあたりのコストのプレビュー。" style="width:100%;" >}}

_例: 46人のアクティブユーザーに対するAnthropicのエンタープライズプランの支出が約37,300ドルの場合、Anthropicユーザーあたりのコストは809.92ドルとなります。_

## ダッシュボードとノートブックへの成果の追加 {#add-outcomes-to-dashboards-and-notebooks}

[ダッシュボード][7]や[ノートブック][8]に成果を追加して、ユニットエコノミクスを、それを左右する運用メトリクスと並べて追跡します。例えば、完了した注文あたりのコストをチェックアウトのレイテンシやエラー率の横に配置することで、パフォーマンスの変化が各注文のコストにどのような影響を与えるかを確認できます。

## ユースケース{#use-cases}

### AI ユーザー 1 人あたりのコスト {#understand-the-cost-of-each-ai-user}

組織でAnthropicのエンタープライズプランを契約しており、導入が進んでいます。財務部門は、アクティブユーザー1人あたりのコストと、利用者が増えてもそのコストが安定しているかどうかを知りたいと考えています。

これに答えるには、`Cost per active Anthropic user` という名前の成果を作成します。{{< ui >}}Define the cost{{< /ui >}}の下で、{{< ui >}}Provider{{< /ui >}}を`Anthropic`に、{{< ui >}}Org Type{{< /ui >}}を`enterprise`に設定します。{{< ui >}}Define the outcome{{< /ui >}}の下で、Anthropicのトークン使用量メトリクスをクエリし、`user_name`などのユーザータグで合計します。[`count_nonzero`][5]を適用して、期間中にトークンを使用した各ユーザーをカウントします。表示ラベルを`Anthropic user`に設定します。

この成果により、アクティブユーザーあたりのコストが時間の経過とともにどのように変化するかを確認できます。ユーザーあたりのコストが利用者数よりも速いペースで上昇している場合、少数のヘビーユーザーが支出の大部分を占めている可能性があります。各 AI プロバイダーに対応する成果を作成して並べて比較し、その結果をライセンスやシートの計画に役立てます。

人数よりも効率を重視する場合は、代わりに 100 万トークンあたりのコストを追跡します。ワークロードをより小さなモデルに移行した後に100万トークンあたりのコストが低下すれば、その変更によって各トークンのコストが削減されたことがわかります。

### 注文 1 件あたりのコスト {#understand-the-cost-of-each-order}

チェックアウトサービスはクラウドのコンピューティングリソースとマネージドデータベース上で稼働しており、そのインフラストラクチャの費用は毎月増加しています。その増加が注文数の増加によるものなのか、それともインフラストラクチャの効率低下によるものなのかを把握したいと考えています。

これに答えるには、`Cost per completed order`という名前の成果指標を作成します。{{< ui >}}Define the cost{{< /ui >}}で、`service:checkout`というタグが付いたリソースなど、チェックアウトを支えるリソースに絞り込みます。{{< ui >}}Define the outcome{{< /ui >}}の下で、アプリケーションが完了した注文ごとに発行する[カスタムメトリクス][6]をクエリし、表示ラベルを`order`に設定します。

総コストは上昇しているものの注文あたりのコストが横ばいである場合、支出は需要に合わせて拡大しています。注文あたりのコストが上昇している場合は、インフラストラクチャの効率を低下させた最近の変更がないか確認します。この成果指標を使用して、財務チームや製品チームが理解できる単位で、ライトサイジングや新しいコミットメントなどの最適化によるビジネスへの影響を示すこともできます。

同じアプローチは、マージされたプルリクエストあたりのコスト、成功したチャットセッションあたりのコスト、API(アプリケーションプログラミングインターフェース) リクエストあたりのコストなど、Datadog で測定可能なあらゆる結果に適用できます。

## 権限 {#permissions}

| アクション | 必要な権限 |
|--------|---------------------|
| 成果指標を表示 | `cloud_cost_management_read` |
| 成果指標の作成、編集、または削除 | `cloud_cost_management_write` |

CCM(Cloud Cost Management) の権限の完全なリストについては、[権限のドキュメント][3]を参照します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/cost/plan/outcomes
[2]: /ja/cloud_cost_management/ai_costs/
[3]: /ja/cloud_cost_management/setup/permissions
[4]: /ja/account_management/teams/
[5]: /ja/dashboards/functions/count/
[6]: /ja/metrics/custom_metrics/
[7]: /ja/dashboards/
[8]: /ja/notebooks/