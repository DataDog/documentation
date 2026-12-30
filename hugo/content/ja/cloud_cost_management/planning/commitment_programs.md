---
description: クラウド割引プログラムのパフォーマンスとステータスを管理する方法を学びます。
further_reading:
- link: /cloud_cost_management/
  tag: ドキュメント
  text: Cloud Cost Management について学ぶ
- link: /cloud_cost_management/cost_changes/monitors/
  tag: ドキュメント
  text: Cloud Cost Monitors について学ぶ
title: Commitment Programs
---
<div class="alert alert-info">
  CCM (Cloud Cost Management) の Commitment Programs は、以下のクラウドコミットメントをサポートしています。
  <ul>
    <li><strong>AWS:</strong> EC2、RDS、ElastiCache のリザーブドインスタンス、Compute Savings Plans、EC2 Instance Savings Plans、Database Savings Plans。</li>
    <li><strong>Azure:</strong> すべての対象サービスの予約、節約プラン、事前購入プラン。利用率、未使用コスト、事前購入プランの残高を表示するには、<a href="/cloud_cost_management/setup/azure/#unused-commitment-costs">請求アカウントスコープのエクスポート</a>が必要です。</li>
    <li><strong>Google Cloud:</strong> Compute フレキシブル確約利用割引 (CUD)。確約日、確約金額、有効期限のアラートを表示するには、<a href="/cloud_cost_management/setup/google_cloud/#optional-enable-committed-use-discounts-metadata-export">CUD メタデータのエクスポート</a>が必要です。</li>
  </ul>
{{< site-region region="gov,gov2" >}}
**注**: この {{< region-param key="dd_site_name" >}} サイトでは、Commitment Programs は AWS のコミットメントのみをサポートしています。Azure と Google Cloud のコミットメントはまだ利用できません。
{{< /site-region >}}
</div>

## 概要 {#overview}

クラウドプロバイダーは、次のようなコミットメントベースの割引プログラムを提供しています。 {{< tooltip text="Reserved Instance (RI)" tooltip="1 年または 3 年の期間、特定のインスタンス構成を使用することを約束することで適用される請求額の割引。" >}} および {{< tooltip text="Savings Plans" tooltip="一定の使用額 ($/hour で測定) を期間中にわたって約束する代わりに、料金が低くなる柔軟なクラウド割引プログラム。" >}}、予測可能な使用量に対するコスト削減に役立ちます。Datadog の Commitment Programs 機能を使用すると、クラウド環境全体でこれらの割引を監視、最適化し、その価値を最大化できます。

Commitment Programs では、以下のことが可能です: 
- 未使用または十分に活用されていないコミットメントを追跡し、対処します
- 高額な {{< tooltip text="on-demand" tooltip="コミットメントや割引プログラムが適用されず、標準料金で請求されるクラウドリソース。" >}} 支出に対し、追加のコミットメントを適用します
- 有効期限を監視し、適切なタイミングでの更新を計画します
- [コミットメントアラート](#commitment-alerts)を設定して、利用率の低下、カバレッジの低下、またはコミットメントの期限切れについてチームに通知します

## 開始方法{#getting-started}

Commitment Programs を使用して、クラウドのコミットメントを把握し、最適化します。

1. Cloud Cost Management で [**Cloud Cost > Planning > Commitment Programs**][1] に移動します。
2. プロダクトセレクターを使用してコミットメントタイプを選択し、期間セレクターを使用してレポート期間を設定します。
3. KPI、コミットメントコスト、更新の推奨事項に関するインサイトを得ます: 
   - [[Commitments overview](#commitments-overview)](コミットメントの概要) セクションで KPI を確認します。
   - [[On-demand hot-spots](#on-demand-hot-spots)](オンデマンドのホットスポット) セクションでオンデマンド支出が多い領域を分析し、カバレッジの改善方法を把握します。
   - [[Commitments inventory](#commitments-inventory)](コミットメントの一覧) テーブルで、タイプ別に有効なコミットメントを確認します。
   - [[Least used savings plans](#least-used-savings-plans)](利用率の低い節約プラン) で、最も無駄が多い節約プランを特定します。
4. これらのインサイトに基づいて対応します: 
   - ワークロードを調整してコミットメントをより適切に活用し、追加のオンデマンド料金を回避します。
   - 使用状況データに基づいてコミットメントを購入または変更し、更新します。
   - 更新を計画するか、期限が切れる前にコミットメントを終了します。
   - Datadog の推奨事項を使用して支出を最適化し、節約額を増やして無駄を減らします。

## Commitments overview {#commitments-overview}

クラウドプロバイダーとサービスについて、以下の主要業績評価指標 (KPI) を確認します: 

{{< img src="cloud_cost/planning/commitments-inventory.png" alt="主な節約指標と、コミットメントコストを同等のオンデマンドコストと時系列で比較する棒グラフを示す Commitments Overview ダッシュボード。" style="width:100%;" >}}

- {{< ui >}}Effective Savings Rate (ESR){{< /ui >}}: 利用されているコミットメントと十分に利用されていないコミットメントの両方を考慮した、オンデマンド料金と比較して割引プログラムで達成されたコスト削減率。
  - _例: RI (リザーブドインスタンス) の割引率が 62% でも、ESR (実効節約率) が 45% にとどまる場合、コミットメントの利用不足によって実際の節約額が減少します。_
- {{< ui >}}Realized Savings{{< /ui >}}: オンデマンド料金と比較して、コミットメントプログラムの利用によって節約できた合計金額（ドル）。
  - _例: 先月クラウドサービスに $10,000 を支払いましたが、オンデマンド料金なら $14,000 かかっていたため、節約額は $4,000 です。_

## On-demand hot-spots {#on-demand-hot-spots}

[On-demand hot-spots] はオンデマンドコストの高い領域を示し、追加のコミットメントを購入する機会がある可能性を示します。

{{< img src="cloud_cost/planning/commitments-on-demand-2.png" alt="リージョン、インスタンスファミリー、DB エンジン、カバレッジ率、オンデマンドコストを示す AWS RDS の On-Demand Hot-Spots テーブル。" style="width:100%;" >}}

{{< ui >}}Cost{{< /ui >}}タブと{{< ui >}}Hours{{< /ui >}}タブを使用して、オンデマンド支出（ドル）と使用量（時間）を切り替えます。利用可能なフィルターを使用して結果を絞り込みます。フィルターの種類は選択した製品によって異なります。

テーブルの列は選択した製品のフィルターに対応しており、オンデマンド使用量を特徴付けるディメンション（リージョン、インスタンスファミリー、データベースエンジンなど）と、{{< ui >}}Coverage{{< /ui >}}（コミットメントでカバーされている使用量の割合）、{{< ui >}}On-Demand Cost{{< /ui >}}（最も支出の多いホットスポットを最初に表示するために降順でソート）が表示されます。

## Commitments inventory {#commitments-inventory}

[Commitments Inventory] では、選択した期間中に有効なコミットメントをタイプ別に詳しく確認できます。これには、まもなく期限が切れるコミットメント (30 日以内) や、表示時点ですでに期限が切れているコミットメントが含まれます。

{{< img src="cloud_cost/planning/commitments-inventory-1.png" alt="利用率チャートと EC2 Savings Plans のコミットメント一覧を示す [Savings Plans](節約プラン) タブが表示された Commitments Inventory セクション。" style="width:100%;" >}}

{{< ui >}}Savings Plans{{< /ui >}}タブと{{< ui >}}Reserved Instances{{< /ui >}}タブを使用して、コミットメントタイプを切り替えます。各タブには以下が表示されます: 

- {{< ui >}}Utilization{{< /ui >}}: 選択した期間中に使用された、そのタイプのコミットメントの割合。
- {{< ui >}}Unused spend{{< /ui >}}: 未使用のコミットメントに対する支出総額。
- {{< ui >}}Daily chart{{< /ui >}}: 使用済みと未使用のコミットメントへの支出額と利用率の推移を示します。

{{< ui >}}Only show Expiring{{< /ui >}}チェックボックスを使用して、終了日が近づいているコミットメントでテーブルをフィルタリングします。

テーブルには、有効なコミットメントが一覧表示されます。列は製品やコミットメントタイプによって異なりますが、一般的な列には以下が含まれます: 

| 列 | 説明 |
|---|---|
| [Savings Plan ARN](Savings Plan の ARN)、[Reservation ARN](予約の ARN)、または [Commitment ID](コミットメント ID) | コミットメントの一意の識別子 (Azure の場合は Commitment ID)。|
| [Benefit Name](特典名) | Azure の節約プランまたは予約特典の名前。|
| [Payment Model](支払いモデル) | 支払いオプション (例: [No Upfront](前払いなし)、[Partial Upfront](一部前払い)、[All Upfront](全額前払い))。|
| [Term](期間) | コミットメントの期間 (例: [1 Year](1 年)、[3 Years](3 年))。|
| [Type](タイプ) | コミットメントのタイプ (例: `ComputeSavingsPlans`)。|
| [Committed Spend/HR](1 時間あたりの確約支出額) | プランで確約した 1 時間あたりの支出額。|
| [End Date](終了日) | コミットメントの有効期限。|
| [Utilization](利用率) | 選択した期間中に使用されたコミットメントの割合。|

{{< ui >}}Columns{{< /ui >}} ボタンを使用して、追加の列を表示または非表示にします。

## 利用率の低いセービングプラン {#least-used-savings-plans}

利用率の低いセービングプランでは、最も無駄が生じているセービングプランを特定できます。このセクションを使用して、無駄が発生する時期を特定し、利用率を改善するための対策を講じます。

{{< img src="cloud_cost/planning/commitment-programs-least-used-savings-plans-1.png" alt="利用率の低いセービングプランのセクション。曜日別の未使用のセービングプラン支出額の日次平均を示す棒グラフ、無駄になった金額、利用率、ARN を示す無駄の多いセービングプランの表、および曜日・時間帯別の未使用のコミットメント額の割合を示すヒートマップが表示されます。" style="width:100%;" >}}

{{< ui >}}Daily average unused Savings Plans{{< /ui >}}: 曜日ごとの未使用のセービングプラン支出額の日次平均を示す棒グラフ。これを使用して、ワークロードが低下する可能性のある週末に無駄が増えるなどのパターンを見つけることができます。

{{< ui >}}Savings Plans with most waste{{< /ui >}}: 無駄になった合計金額で並べ替えた、利用率の低いセービングプランの表。列には以下が含まれます: 

- {{< ui >}}Waste{{< /ui >}}: 選択した期間中に未使用となったコミットメント額の合計。
- {{< ui >}}Utilization{{< /ui >}}: セービングプランの利用率。パーセンテージと進捗バーで表示されます。
- {{< ui >}}Savings Plan ARN{{< /ui >}}: セービングプランの一意の識別子。

{{< ui >}}Hourly unused committed spend percentage{{< /ui >}}: 時間帯 (協定世界時、UTC) と曜日別に、未使用となったコミットメント額の割合を示すヒートマップ。セルの色が濃いほど未使用率が高いことを示し、コミットメントの利用率が継続的に低い時間帯を特定できます。

## Savings Plan シミュレーション {#savings-plan-simulation}

<div class="alert alert-info">Savings Plan シミュレーションはプレビュー版です。AWS Savings Plans をサポートしており、<a href="https://docs.aws.amazon.com/organizations/latest/userguide/orgs_getting-started_concepts.html#management-account">AWS 管理アカウント</a> レベルで実行されます。</div>

Savings Plan シミュレーションを使用すると、新しい Savings Plan を購入する前に、請求額への影響を見積もることができます。Cost Explorer のエクスポートとスプレッドシートを組み合わせる代わりに、過去の使用量に基づいてコミットメントをモデル化できます。結果には、予測されるカバレッジ、利用率、節約額が表示されます。

このシミュレーションは遡及的なものです。選択した期間のオンデマンド使用量について、Savings Plan が有効であったと仮定して料金を再計算します。結果は、将来の使用量の予測ではなく、コストと節約額が_どうなっていたか_を示しています。

{{< img src="cloud_cost/planning/commitment-simulation.png" alt="入力パラメーター、変更前後の指標を比較する表を含む [Estimated Impact](推定される影響) の概要、および [Simulated Cost](シミュレーションされたコスト) の時系列チャートを表示する Savings Plan シミュレーション。" style="width:100%;" >}}

### シミュレーションの実行 {#run-a-simulation}

1. [**Cloud Cost > Planning > Commitment Programs**] の [**Simulator**][2] タブに移動します。
2. Savings Plan のタイプを選択し、コミットメントの設定として所有者アカウント、期間、支払いモデルを指定します。
3. 追加の 1 時間あたりのコミットメントを入力し、シミュレーションの対象となる使用期間 (過去最大 3 か月間) を選択します。期間はデフォルトで過去 30 日間に設定されています。
4. {{< ui >}}Estimated Impact{{< /ui >}}および{{< ui >}}Estimated Service Breakdown{{< /ui >}}セクションで予測結果を確認します。

[AWS Cost Optimization Hub][3] に組織向けの Savings Plan の推奨事項がある場合、コールアウトに表示されます。コールアウトには、推奨される 1 時間あたりのコミットメント、期間、支払いオプションが表示されます。コールアウトをクリックして、推奨された設定をシミュレーションに適用します。Cost Optimization Hub は、Compute Savings Plans に対してのみこれらの推奨事項を生成します。

これらの推奨事項を受け取るには、AWS 統合の IAM (Identity and Access Management) ロールに `cost-optimization-hub:GetRecommendation` と `cost-optimization-hub:ListRecommendations` の権限が含まれていることを確認してください。設定手順については、[AWS Cost Optimization Hub の推奨事項に必要な権限][4]を参照してください。

### 結果の解釈 {#interpret-the-results}

すべての出力は選択した期間中の使用量に基づく見積もりであり、実際の節約額は将来の使用量によって異なります。Savings Plans は [Consolidated Billing Family][5] 全体で共有されるため、コミットメントは複数のアカウントの使用量に適用される可能性があります。Datadogにその期間のコストデータがない場合、シミュレーターは結果を不完全としてフラグを立てます。

結果は 2 つのセクションに表示されます: 

- {{< ui >}}Estimated Impact{{< /ui >}}: シミュレーションされたコミットメントの適用前後の主要な指標を比較し、選択した期間の {{< ui >}}Simulated Cost{{< /ui >}} チャートも表示します。
- {{< ui >}}Estimated Service Breakdown{{< /ui >}}: AWS サービスごとの推定コストとカバレッジの内訳を表示します。

## コミットメントアラート {#commitment-alerts}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">コミットメントアラートは以下では利用できません {{< region-param key="dd_site_name" >}} site.</div>
{{< /site-region >}}

コミットメントアラートを使用すると、Commitment Programs から直接 Datadog の [Cloud Cost モニター][7]を作成および管理できます。これらを使用して、コミットメントの利用率やカバレッジが低下したとき、またはコミットメントの有効期限が近づいたときにチームに通知します。

| アラートタイプ | サポートされているプロバイダーとスコープ | 監視対象 |
|---|---|---|
| {{< ui >}}Under-utilization{{< /ui >}} | **Azure**: すべての対象サービスの予約およびセービングプラン。[請求アカウントスコープのエクスポート][8]が必要です。| 請求が完了した 1 日、7 日、または 30 日間の平均コミットメント利用率が、割合のしきい値を下回った場合。|
| {{< ui >}}Under-coverage{{< /ui >}} | **Azure**: すべての対象サービスの予約およびセービングプラン。| 請求が完了した 1 日、7 日、または 30 日間の対象使用量に対する平均コミットメントカバレッジが、割合のしきい値を下回った場合。|
| {{< ui >}}Upcoming expiration{{< /ui >}} | **AWS**: EC2、RDS、ElastiCache のリザーブドインスタンス、および Compute Savings Plans、EC2 Instance Savings Plans、Database Savings Plans。<br>**Azure**: 予約およびセービングプラン (事前購入プランを除く)。<br>**Google Cloud**: Compute Flexible CUD。[CUDメタデータエクスポート][9]が必要です。終了日のないコミットメントは監視されません。| 有効期限まで指定された日数以内にあるアクティブなコミットメント（オプションの警告しきい値付き）。|

### コミットメントアラートの設定 {#set-up-a-commitment-alert}

コミットメントアラートを作成、編集、テスト、または削除するには、`cloud_cost_management_write`および`monitors_write`の権限が必要です。詳細については、[Cloud Cost Management の権限][10]を参照してください。

1. [**Cloud Cost > Planning > Commitment Programs**][1] に移動して [{{< ui >}}Settings{{< /ui >}}] > [{{< ui >}}Alerts{{< /ui >}}] を選択するか、[Commitment Alerts ページ][6]を開きます。
2. 設定するアラートの [{{< ui >}}Create{{< /ui >}}] をクリックします。
3. アラート条件を設定します。
   - {{< ui >}}Under-utilization{{< /ui >}} および {{< ui >}}Under-coverage{{< /ui >}} については、任意のグループ化タグ、割合のしきい値、平均化期間 (1 日、7 日、または 30 日) を選択します。
   - {{< ui >}}Upcoming expiration{{< /ui >}} については、クラウドプロバイダー、アラートのしきい値 (日数)、任意の警告しきい値 (日数) を選択します。
4. 通知の受信者を追加し、必要に応じて [{{< ui >}}Send test{{< /ui >}}] をクリックして配信を確認してから、[{{< ui >}}Save{{< /ui >}}] をクリックします。

### Monitors でのコミットメントアラートのカスタマイズ {#customize-a-commitment-alert-in-monitors}

各コミットメントアラートは、30 分ごとに評価を行う [Cloud Cost モニター][7]を作成します。カスタムフィルター、カスタムメッセージ、モニターの複製などの高度なオプションを設定するには、アラートを開いて [{{< ui >}}Customize in Monitors{{< /ui >}}] をクリックします。

[Monitors](モニター) でモニターを [Commitment Alerts](コミットメントアラート) ページがサポートしていない方法で変更すると、アラートのステータスが {{< ui >}}Customized{{< /ui >}} に変わります。[Monitors] で編集を続けるか、{{< ui >}}Reset to default{{< /ui >}} をクリックして [Monitors] でのカスタマイズを破棄し、[Commitment Programs] から再び管理します。

## 使用例{#example-use-cases}

### 利用率の低いコミットメントの特定{#identify-underutilized-commitments}

**シナリオ**: カバレッジが高いにもかかわらず、実効節約率 (ESR) が予想より低くなっています。

**コミットメントプログラムの使用方法**:  
1. {{< ui >}}Commitments Overview{{< /ui >}} に移動し、利用率の KPI (重要業績評価指標) を確認します。
2. {{< ui >}}Commitments inventory{{< /ui >}} で、利用率を昇順に並べ替え、利用率が最も低いコミットメントを特定します。セービングプランについては、[利用率が最も低いセービングプラン](#least-used-savings-plans) セクションの {{< ui >}}Savings Plans with most waste{{< /ui >}} テーブルも確認します。
3. これらのコミットメントをより効果的に利用できるようワークロードを再割り当てするか、クラウドプロバイダーが許可している場合は未使用のコミットメントの変更または売却を検討します。

### 期限が近いコミットメントへの対応計画{#plan-for-expiring-commitments}

**シナリオ**: 複数の Reserved Instances の期限が間もなく切れるため、予期しないオンデマンド料金を回避したいと考えています。

**コミットメントプログラムの使用方法**: 
1. {{< ui >}}Commitments Explorer{{< /ui >}} で、コミットメントの一覧と有効期限を確認します。
2. フィルターを使用して、期限が近いコミットメントに絞り込みます。
3. カバレッジを維持し、節約額を最大化するため、更新や置き換えを事前に計画します。

### オンデマンド支出が多い領域への対策{#target-high-on-demand-spend}

**シナリオ**: クラウドコストを見ると、特定のサービスやリージョンでオンデマンドの利用が継続的に多いことが分かります。

**コミットメントプログラムの使用方法**: 
1. {{< ui >}}On-demand hot-spots{{< /ui >}} を使用して、オンデマンドコストが高額で継続して発生しているサービス、リージョン、アカウントを特定します。
2. 使用パターンを分析して、それらが予測可能であることを確認します。
3. 新しいコミットメントを購入して、継続的な利用をカバーし、コストを削減します。

### ワークロードの移行による未使用のセービングプランの活用と無駄の削減{#reduce-waste-by-shifting-workloads-to-cover-unused-savings-plans}

**シナリオ**: 十分に活用されていないセービングプランがある一方で、高額なオンデマンドコストが発生しています。

**コミットメントプログラムの使用方法**: 
1. {{< ui >}}Least used savings plans{{< /ui >}} セクションを使用して、利用率が低い状態が繰り返されるパターン (例えば、特定の曜日や時間帯に容量が継続して使われていない状態) を特定します。
2. 未使用のセービングプランの適用枠を活用するために、利用率の低い時間帯に実行できるオンデマンドワークロードを特定します。
3. それらのワークロードを移行または再スケジュールして、オンデマンド支出を削減し、セービングプランの利用率を向上させます。

## 参考資料{#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/cost/plan/commitment-programs
[2]: https://app.datadoghq.com/cost/plan/commitment-programs/simulator
[3]: https://docs.aws.amazon.com/cost-management/latest/userguide/cost-optimization-hub.html
[4]: /ja/cloud_cost_management/setup/aws/#permissions-for-aws-cost-optimization-hub-recommendations
[5]: https://docs.aws.amazon.com/savingsplans/latest/userguide/sp-applying.html
[6]: https://app.datadoghq.com/cost/plan/commitment-programs/alerts
[7]: /ja/cloud_cost_management/cost_changes/monitors/
[8]: /ja/cloud_cost_management/setup/azure/#unused-commitment-costs
[9]: /ja/cloud_cost_management/setup/google_cloud/#optional-enable-committed-use-discounts-metadata-export
[10]: /ja/cloud_cost_management/setup/permissions/