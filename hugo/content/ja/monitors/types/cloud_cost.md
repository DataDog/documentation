---
description: リアルタイムの AI コストやクラウドコンピューティングコストの増加を含め、クラウドコストの変動、しきい値、予測、異常を監視します。
further_reading:
- link: https://docs.datadoghq.com/cloud_cost_management/?tab=aws#overview
  tag: ドキュメント
  text: クラウドコスト管理
- link: /monitors/notify/
  tag: ドキュメント
  text: モニター通知を設定する
- link: /monitors/downtimes/
  tag: ドキュメント
  text: ダウンタイムをスケジュールしてモニターをミュートする
- link: /monitors/status/
  tag: ドキュメント
  text: モニターのステータスを確認する
- link: https://www.datadoghq.com/blog/cloud-cost-management-oci
  tag: ブログ
  text: Datadog Cloud Cost Management で OCI コストを管理および最適化する
- link: https://www.datadoghq.com/blog/ccm-cost-monitors/
  tag: ブログ
  text: Datadog Cloud Cost Management のコストモニターでコスト超過に迅速に対応する
- link: https://www.datadoghq.com/blog/google-cloud-cost-management/
  tag: ブログ
  text: Datadog を使用して、エンジニアが Google Cloud のコストを自律的に管理できるようにする
- link: https://www.datadoghq.com/blog/how-kubernetes-dra-can-improve-gpu-utilization-and-cut-costs/
  tag: ブログ
  text: Kubernetes DRA が GPU 使用率を向上させ、コストを削減する方法
title: Cloud Cost Monitor
---
## 概要 {#overview}

Cloud Cost Monitors を使用すると、コストの変動を事前に検知し、予算を超過する見込みがあるかどうかを把握して、原因を調査できます。

-   すべてのコストモニターを即座に表示し、チーム、サービス、タグ、プロバイダー、またはアラートステータスでフィルタリングや検索を行います。
-   設定されているモニターの数、アラートを発しているモニター、追跡されているクラウド支出の領域の概要を確認します。
-   テンプレートを使用して新しいコストモニターを作成し、対応が必要なモニターに対してアクションを実行します。

クラウドコストモニターを設定するには、[Cloud Cost Management][1] がセットアップされている必要があります。

アラートの対象にするコストデータに適した設定を選択します: 

-   [モニターを作成](#create-a-monitor)して、コストの変動、しきい値、予測、予算、および確定したコストの異常を監視します。これらのモニターでは、確定した請求データを使用して 30 分ごとに評価し、請求データが使用後 48 時間経つまで利用できない場合があるため、評価を 48 時間遅らせます。例えば、1月15日に評価される7日間のルックバックでは、1月6日から1月13日までのコストデータを調査します。
-   [リアルタイム異常モニターを作成し](#create-a-real-time-anomaly-monitor)、推定 AI コスト([Agent Observability][102] から取得)または推定クラウドコンピューティングコスト([Real-Time Costs][105] から取得)が予期せず増加した場合に、15 分以内にアラートを送信します。
-   Commitment Programs で[コミットメントアラートを設定][108]し、Azure のコミットメントの使用率やカバレッジが低い場合、または AWS、Azure、Google Cloud のコミットメントが期限切れになる場合にアラートを送信します。

## モニターを作成 {#create-a-monitor}

この手順は、確定した請求データを使用するクラウドコストモニター（変動、しきい値、予測、予算、および確定した異常モニター）を対象としています。推定 AI コストまたはクラウドコンピューティングコストについて 15 分以内にアラートを送信するには、[リアルタイム異常モニターを作成](#create-a-real-time-anomaly-monitor)セクションを参照します。

Datadog でクラウドコストモニターを作成するには、[{{< ui >}}Cloud Cost > Analyze > Cost Monitors{{< /ui >}}][4] に移動し、[{{< ui >}}\+ New Cost Monitor{{< /ui >}}] をクリックします。

または、[{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}} > {{< ui >}}Cloud Cost{{< /ui >}}][3]、メインナビゲーション、[Cloud Cost Explorer][5]、または [Terraform][2] から設定することもできます。

{{< img src="/monitors/monitor_types/cloud_cost/cost-monitors-create-new.png" alt="[Cost Monitor](コストモニター) ページの [Create Monitor](モニターを作成) ボタン" style="width:100%;" >}}

### コストモニタータイプを選択{#select-a-cost-monitor-type}

以下のモニタータイプから選択できます。

| モニタータイプ| コストメトリクスベース| 目的| 例|
| ------------ | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| 変動| はい| 日次、週次、または月次のコスト変動を検出します。                                                                                                                                                                                                           | 今日のコストと前週の同じ日のコストの差が 5% を超えた場合にアラートを送信します。                    |
| 異常| はい| 異常または予期しないコストパターンを特定します。<br> <br>確定したデータを使用するモニターでは、アルゴリズムのトレーニングに履歴データが必要なため、データが揃っていない日を除外し、少なくとも 1 か月分のクラウドコストデータが必要です。[リアルタイム異常モニター](#create-a-real-time-anomaly-monitor)は、推定 AI コストまたはクラウドコンピューティングコストについて 15 分以内にアラートを送信します。| 過去 30 日間のうち 3 日間で履歴データと比較して大幅なコスト異常が見られた場合にアラートを送信するか、AI またはクラウドコンピューティングコストが予期せず増加した場合に 15 分以内にアラートを送信します。|
| しきい値| はい| コストが設定値を超えた場合にアラートを送信します。                                                                                                                                                                                                                     | 本日の合計コストが $10,000 を超えた場合にアラートを設定します。|
| 予測| はい| 予測コストがしきい値を超えた場合にアラートを送信します。                                                                                                                                                                                                           | 今月の予測コストが $500 を超えると予想される場合に毎日アラートを送信します。|
| 予算| いいえ| 実績コストまたは[予測][8]コストが[予算][7]を超えた場合にアラートを送信します。                                                                                                                                                                                        | 月間コストが、割り当てられた $10,000 の予算の 90% を超えると予測された場合にアラートを送信します。     |

### 追跡するコストの指定 {#specify-which-cost-to-track}

{{< tabs >}}
{{% tab "コストメトリクスベース" %}}

Datadogに報告されるあらゆるコストタイプまたはメトリクスをモニターに使用できます。カスタムメトリクスやオブザーバビリティメトリクスをコストメトリクスと併用して、ユニットエコノミクスを監視できます。

| ステップ| 必須| デフォルト| 例|
| ------------------------ | -------- | ----------------- | ----------------------- |
| コストメトリクスを選択| はい| すべてのプロバイダー| `azure.cost.actual`     |
| 定義`filter by`   | いいえ| なし| `aws_product:s3`        |
| グループ化| いいえ| なし| `aws_availability_zone` |
| オブザーバビリティメトリクスを追加| いいえ| `system.cpu.user` | `aws.s3.all_requests`   |

エディターを使用して、コストタイプまたはエクスポートを定義します。

{{< img src="monitors/monitor_types/cloud_cost/cost-monitors-specify-cost.png" alt="追跡するコストを指定するためのクラウドコストおよびメトリクスデータソースオプション" style="width:100%;" >}}

{{% /tab %}}
{{% tab "予算ベース" %}}

ドロップダウンから監視する既存の予算を選択します。

{{< img src="monitors/monitor_types/cloud_cost/budget-monitor-select-budget.png" alt="コストを追跡する予算を指定するためのドロップダウン" style="width:100%;" >}}

{{% /tab %}}
{{< /tabs >}}

詳細については、[Cloud Cost Management ドキュメント][1]を参照します。

### アラート条件の設定 {#set-alert-conditions}

{{< tabs >}}
{{% tab "変動" %}}

{{< ui >}}Cost Changes{{< /ui >}}モニタータイプを使用している場合、コストが`increases`または`decreases`し、その変動が設定したしきい値を超えたときにアラートをトリガーできます。しきい値は、{{< ui >}}Percentage Change{{< /ui >}}に設定するか、{{< ui >}}Dollar Amount{{< /ui >}}に設定することができます。

{{< ui >}}Percentage Change{{< /ui >}}を使用している場合、特定の金額のしきい値を下回る変動を除外できます。たとえば、コストの変動額が $500 を超え、変化率が 5% を超えた場合に、モニターがアラートを送信します。

{{% /tab %}}

{{% tab "異常" %}}

これらの条件は、{{< ui >}}Alert on{{< /ui >}}が{{< ui >}}finalized{{< /ui >}}の場合に適用されます。推定 AI コストまたはクラウドコンピューティングコストについて 15 分以内にアラートを送信するには、[リアルタイム異常モニターを作成](#create-a-real-time-anomaly-monitor)セクションを参照します。

{{< ui >}}Cost Anomalies{{< /ui >}}モニタータイプの場合、観測されたコストが履歴データに基づくしきい値に対して`above`、`below`、または`above or below`である場合にアラートをトリガーできます。

`agile` [異常アルゴリズム][101]は、2 つの境界と月次の季節性を使用します。

[101]: /ja/dashboards/functions/algorithms/

{{% /tab %}}

{{% tab "しきい値" %}}

{{< ui >}}Cost Threshold{{< /ui >}}モニタータイプの場合、クラウドコストがしきい値に対して`above`、`below`、`above or equal`、または`below or equal to`である場合にアラートをトリガーできます。

{{% /tab %}}
{{% tab "予測" %}}

{{< ui >}}Cost Forecast{{< /ui >}} モニタータイプの場合、クラウドコストがしきい値に対して `above`、`below`、`above or equal`、`below or equal to`、`equal to`、または `not equal to` である場合にアラートをトリガーできます。

{{% /tab %}}

{{% tab "予算" %}}
{{< ui >}}Budget{{< /ui >}} モニタータイプの場合、実際のクラウドコストまたは予測されたクラウドコストが、前のステップで選択した予算の一定割合を超えたときにアラートをトリガーできます。

| ステップ              | 目的                                                                           | 値                                 |
| ----------------- | --------------------------------------------------------------------------------- | -------------------------------------- |
| 評価基準  | モニターが実際の支出と予測支出のどちらを予算と比較するか。 | `actual`、`forecasted`                 |
| 粒度       | コストを評価する詳細レベル。                                  | `overall` (合計コスト)、`per_row`      |
| アラートしきい値   | アラートをトリガーする予算の割合 (`Over Budget`)。必須。          | 100% 以上                           |
| 警告しきい値 | 警告をトリガーする予算の割合 (`At Risk`)。任意。              | 1% 以上、アラートしきい値未満  |
| 期間         | しきい値を超過したかどうかを評価するために使用される評価期間。                    | `all_months`、`current_month`          |

{{< ui >}}is forecasted to reach{{< /ui >}} を選択すると、モニターは予算カードや予算ステータスページと同じ [予測モデル][8] を使用します。

コストが予算を超過する前に通知を受け取るには、警告しきい値を設定します。例えば、警告しきい値を 80%、アラートしきい値を 100% に設定した場合、コストが予算の 80% を超えるとモニターが警告を発し、予算全体を超えるとアラートを発します。警告しきい値を空のままにすると、モニターはアラートのみを発します。[予算の作成または編集][7] 時に両方のしきい値を設定することもできます。

予算モニターが警告状態にある場合、予算ステータスページには、警告中のモニターを一覧表示する黄色の {{< ui >}}Warning{{< /ui >}} バッジが表示されます。アラート状態のモニターは、警告よりも優先されます。

**注**: アラートしきい値が 100% 未満の既存の予算モニターは、変更を保存する前に、アラートしきい値を 100% 以上に引き上げる必要があります。

[7]: /ja/cloud_cost_management/planning/budgets/#create-an-alert-for-your-budget
[8]: /ja/cloud_cost_management/planning/forecasting/
{{% /tab %}}
{{< /tabs >}}

<br>

### 通知と自動化の構成 {#configure-notifications-and-automations}

{{< ui >}}Configure notifications and automations{{< /ui >}} セクションの詳細な手順については、[通知][6] ページを参照します。

### 権限と監査通知の定義 {#define-permissions-and-audit-notifications}

モニターの **表示** または **編集** を許可するチーム、ロール、ユーザー、またはサービスアカウントを選択します。デフォルトでは、組織の全メンバーがアクセスできます。

{{< ui >}}Audit Notifications{{< /ui >}} をオンにすると、モニターが変更された際に、モニターの作成者と受信者に通知することもできます。

<a id="create-a-real-time-ai-anomaly-monitor"></a>

## リアルタイム異常モニターの作成 {#create-a-real-time-anomaly-monitor}

リアルタイム異常モニターは、推定コストの予期しない増加を検出し、コストが請求データに表示される前に、15 分以内にアラートを発します。Datadog は、推定コストの 8 時間の移動評価ウィンドウから異常を特定します。

リアルタイム異常モニターは、以下の 2 つのコストタイプをサポートしています。

| コストタイプ | プロバイダー | 推定コストソース |
|---|---|---|
| {{< ui >}}AI cost{{< /ui >}} | OpenAI、Anthropic、Amazon Bedrock、Gemini、Vertex AI | [Agent Observability][102] ([`ml_obs.span.llm.total.cost`][104]) |
| {{< ui >}}Cloud / SaaS cost{{< /ui >}} | AWS (Amazon EC2)、Azure (Virtual Machines)、Google Cloud (Compute Engine) | [Real-Time Costs][105] (`aws.cost.net.amortized.realtime.estimated`、`azure.cost.amortized.realtime.estimated`、`gcp.cost.amortized.realtime.estimated`) |

組織全体のリアルタイム異常通知を単一のフォームから設定するには、[Real-time anomaly notifications][106] を参照します。カスタム通知メッセージが必要な場合や、プロバイダーごとに複数の設定が必要な場合は、代わりにモニターを作成します。

### 前提条件{#prerequisites}

リアルタイム異常モニターには以下が必要です。

- 監視対象のコストタイプに関する推定コストデータ：
  - **AI コスト**: [Agent Observability][102] からの LLM コストデータ。Datadog は、トークン数とプロバイダーの価格設定からコストを推定します。[Agent Observability costs][103] を参照します。
  - **クラウドコンピューティングコスト**: プロバイダー用に設定された [Real-Time Costs][105] (インスタンス上の Datadog Agent を含む)。[Real-Time Costs requirements][107] を参照します。
- 少なくとも 3 日分のコストデータ。Datadog では、より優れた検出品質を得るために 21 日間を推奨しています。

リアルタイムメトリクスが報告されると、{{< ui >}}real time{{< /ui >}} オプションが表示されます。各クラウドプロバイダーは、そのプロバイダーのメトリクスが報告されると、{{< ui >}}Scope to{{< /ui >}} リストに表示されます。

### モニターの設定 {#configure-the-monitor}

1. [{{< ui >}}Cloud Cost{{< /ui >}} > {{< ui >}}Analyze{{< /ui >}} > {{< ui >}}Cost Monitors{{< /ui >}}][4] に移動し、{{< ui >}}\+ New Cost Monitor{{< /ui >}} をクリックします。
2. {{< ui >}}Cost Anomalies{{< /ui >}} を選択します。
3. {{< ui >}}Alert on{{< /ui >}} を {{< ui >}}real time{{< /ui >}} に設定し、コストタイプとして {{< ui >}}AI cost{{< /ui >}} または {{< ui >}}Cloud / SaaS cost{{< /ui >}} を選択します。
4. モニターのスコープを設定します: 
   - {{< ui >}}AI cost{{< /ui >}} については、必要に応じて {{< ui >}}Providers{{< /ui >}} を選択します。デフォルトでは、このモニターはすべての AI プロバイダーを対象としており、組織が後から利用を開始したプロバイダーも含まれます。
   - {{< ui >}}Cloud / SaaS cost{{< /ui >}} については、{{< ui >}}Scope to{{< /ui >}} で AWS、Azure、または Google Cloud を選択します。
5. 必要に応じて、{{< ui >}}Filter cost to{{< /ui >}} でコストをフィルタリングし、{{< ui >}}Detect anomalies on{{< /ui >}} を使って最大 2 つのタグでグループ化できます。
6. 最小コストインパクトを設定します。このモニターは、Datadog が異常を検出し、かつ今後 24 時間の異常コストが以下のいずれか高い方を上回る可能性がある場合にのみアラートを送信します。
   - 組織の通貨での金額: 0 より大きい整数 (デフォルト: 500)
   - ベースラインコストのパーセンテージ: 0-100% (デフォルト: 5%)
7. [通知を設定する][6]。

代わりに確定したクラウド請求データを監視するには、{{< ui >}}Alert on{{< /ui >}} を {{< ui >}}finalized{{< /ui >}} に設定し、[モニターを作成](#create-a-monitor) の手順に従います。確定済みデータの異常モニターは、アジャイル異常検知アルゴリズムを使用し、データが不完全な日を除外し、少なくとも 1 か月分のクラウドコスト履歴を必要とします。

## その他の実行可能なアクション{#other-actions-you-can-take}

{{< img src="/monitors/monitor_types/cloud_cost/cost-monitors-other-actions.png" alt="アクションメニューが開き、Cloud Cost Explorer でモニターを表示するオプションのほか、モニターを編集、複製、削除するオプションが表示されます。" style="width:100%;" >}}

-   {{< ui >}}View in Monitors{{< /ui >}} をクリックすると、モニターのアラート履歴の確認、視覚化の調整、アラートがトリガーされた頻度の確認ができます。
-   {{< ui >}}View in Explorer{{< /ui >}}Cloud Cost Explorer でモニターを開き、詳細な分析を行います。
-   {{< ui >}}Edit{{< /ui >}}モニターの設定や構成を更新します。
-   {{< ui >}}Clone{{< /ui >}}{{< ui >}}Actions{{< /ui >}} > {{< ui >}}Clone{{< /ui >}} を選択して、既存のモニターのコピーを作成します。
-   {{< ui >}}Delete{{< /ui >}}不要になったモニターを完全に削除します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/cloud_cost_management/
[2]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/monitor
[3]: https://app.datadoghq.com/monitors/create/cost
[4]: https://app.datadoghq.com/cost/analyze/monitors
[5]: https://app.datadoghq.com/cost/explorer
[6]: /ja/monitors/notify/
[7]: /ja/cloud_cost_management/planning/budgets/
[8]: /ja/cloud_cost_management/planning/forecasting/
[102]: /ja/llm_observability/
[103]: /ja/llm_observability/investigate/cost/
[104]: /ja/llm_observability/investigate/metrics/
[105]: /ja/cloud_cost_management/cost_changes/real_time_costs/
[106]: /ja/cloud_cost_management/cost_changes/anomalies/#real-time-anomaly-notifications
[107]: /ja/cloud_cost_management/cost_changes/real_time_costs/#requirements
[108]: /ja/cloud_cost_management/planning/commitment_programs/#commitment-alerts