---
title: ワークフロー自動化
---
## 概要 {#overview}

Datadog [Workflow Automation][8] の課金は、**ワークフロー実行**の数に基づいています。公開済みのワークフローがトリガーされるたびに、[料金に含まれる自動化](#included-automations)に記載された場合を除き、トリガー方法(手動、プログラム、自動)にかかわらず、1 回の実行として記録されます。

## サマリー {#summary}
- **課金メトリクス**: 契約した料金プランに応じて、コミット済み実行またはオンデマンド実行ごとに料金が発生します。具体的な料金については、[Workflow Automation の料金ページ][13]をご覧ください。
- **範囲**: 成否にかかわらず、公開済みワークフローの実行はすべて課金対象です。
- **可視性**: 使用状況とコストの内訳は、[Plan & Usage][1](プランと使用状況)で確認できます。
- **料金に含まれる自動化**: [Incident Management][9]、[On-Call][10]、[App Builder][11]、[Security][14] のイベントによってトリガーされた実行は、回数無制限で無料です。

## 料金モデル {#pricing-model}

### ワークフロー実行の定義 {#definition-of-workflow-execution}
ワークフロー実行とは、ステップ、アクション、反復、再試行の数にかかわらず、公開済みワークフローを最初から最後まで 1 回実行することです。課金は、実行の開始時に 1 回記録されます。仕様検証エラー、受け入れ上限への到達、ワークフローが非アクティブとマークされていることなどを理由に、開始前に拒否された実行は課金されません。実行は、次の方法でトリガーできます: 
- Datadog UI での手動開始
- API またはプログラムによるトリガー
- イベントベースのトリガー(モニター、インシデントなど)
- 他のワークフローからトリガーされるワークフロー
    - **注**: ワークフローが別のワークフローをトリガーする場合、課金はチェーンの最初の(ルート)トリガーによって決まります。ルートトリガーが課金対象のソース(モニターや API 呼び出しなど)である場合、チェーン内のすべてのワークフローが課金対象になります。ルートトリガーが無料のソース(Incident Management、On-Call、App Builder、Security など)である場合、チェーンの深さにかかわらず、チェーン全体が無料です。

未公開のワークフローの実行(テストまたは下書き)は**課金されません**。

<div class="alert alert-info">
失敗した実行も課金の対象となります。公開済みワークフローの実行はすべて、正常に開始されると、成否にかかわらず課金されます。これには、以下の実行が含まれます。
<ul>
    <li> エラーにより失敗する。
    <li> 中断またはキャンセルされる。
    <li> 実行中にタイムアウトする。
</ul>
</div>

### 課金メトリクス {#billing-metrics}
Workflow Automation は**実行ごと**に課金されます。つまり、ワークフローの実行はそれぞれ請求額の算定に含まれます。

課金オプションには、コミット済み実行とオンデマンド実行の 2 種類があります。コミット済み実行は事前に購入され、オンデマンド実行は発生した時点で課金されます。事前購入した実行は、オンデマンド実行よりも料金が安くなります。

### 使用状況の追跡 {#usage-tracking}
課金に関する最も信頼できる情報源は、実行の使用量が継続的に追跡されている [Datadog Plan & Usage ページ][1]です。{{< ui >}}Products{{< /ui >}} で、フィルターには {{< ui >}}Workflow Runs{{< /ui >}} のみを選択します。Datadog の組織が複数ある場合は、{{< ui >}}Sub-Orgs{{< /ui >}} で組織を絞り込めます。また、{{< ui >}}Usage Attribution{{< /ui >}} タブでチームやその他のタグによってさらに絞り込めます。

課金メトリクスを含まない使用状況の追跡元には、[Workflow Automation API][7] と [Workflows Overview ダッシュボード][2] もあります。APIを通じて、[特定のワークフローのすべてのインスタンス][12]などの詳細情報を表示できます。Workflows Overview ダッシュボードは、課金条件を適用する前の実行メトリクスに基づいています。さらに、このダッシュボードには、料金に含まれる自動化の無料実行など、課金上の複雑な条件は反映されません。

## 料金に含まれる自動化 {#included-automations}
以下の製品のイベントによって自動または手動でトリガーされたワークフローは**無料**で、その実行料金は各製品の SKU 料金に含まれます: 
- [**Incident Management**][9]
- [**On-Call**][10]
- [**App Builder**][11]
- [**Security**][14]

つまり、自動化がこれらのサービスのいずれかを起点とする場合、その実行は Workflow Automation の請求額に**算入されません**。例えば、インシデントの作成、オンコールハンドオーバー、またはセキュリティシグナルによってトリガーされたワークフローは、コストが発生しません。

<div class="alert alert-info">
セキュリティをトリガーとする実行の無料扱いは、すべての Cloud SIEM 料金プランを含む、すべての Datadog Security SKU と料金プランに適用されます。請求額を決めるのは SKU ではなく、実行を開始したトリガーです。
</div>

[1]: https://app.datadoghq.com/billing/usage?selected_cost_products=workflow_execution
[2]: https://app.datadoghq.com/dash/integration/30994/workflows-overview?fromUser=false&refresh_mode=sliding&from_ts=1760203373269&to_ts=1762885373269&live=true
[7]: /ja/api/latest/workflow-automation/
[8]: /ja/actions/workflows/
[9]: /ja/incident_response/incident_management/
[10]: /ja/incident_response/on-call/
[11]: /ja/actions/app_builder/
[12]: /ja/api/latest/workflow-automation/#list-workflow-instances
[13]: https://www.datadoghq.com/pricing/?product=workflow-automation#products
[14]: /ja/security/