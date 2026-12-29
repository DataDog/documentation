---
title: ワークフロー自動化
---
## 料金モデル {#pricing-model}

Datadog [Workflow Automation][8] は、実行ごとに課金されます。実行とは、公開されたワークフローを最初から最後まで1回実行することを指し、含まれるステップ、アクション、反復、再試行の数は問いません。実行は、Datadog UI(ユーザーインターフェース) から手動で、API(アプリケーションプログラミングインターフェース) を使用してプログラムから、またはイベントベースのトリガーを使用して自動的に開始できます。

Workflow Automation の課金は、実行が開始された時点で 1 回記録されます。公開済みワークフローの実行は、開始されると、成功したか失敗したかにかかわらずすべて課金されます。課金対象外の実行については、[課金対象外のワークフロー実行](#workflow-runs-exempt-from-billing) セクションをご覧ください。

### コミット済み実行とオンデマンド実行 {#committed-and-on-demand-runs}
ご利用の料金プランに応じて、コミット済み実行またはオンデマンド実行ごとに課金されます。コミット済み実行は事前に購入するため、発生時に課金されるオンデマンド実行よりも低コストです。料金については、[Workflow Automation の料金ページ][13] をご覧ください。

### 課金対象外のワークフロー実行 {#workflow-runs-exempt-from-billing}

以下の実行は課金対象外です。
* 未公開(テストまたはドラフト)のワークフローの実行。
* 開始前に拒否された実行。例えば、仕様の検証エラー、アドミッション制限、または非アクティブなワークフローなどが原因で実行が拒否されることがあります。
* SKU(在庫管理単位) 価格に Workflow Automation が含まれる製品によってトリガーされた実行。[対象に含まれる自動化](#included-automations) セクションをご覧ください。

<div class="alert alert-info">
失敗した実行は課金対象外ではありません。これには、以下のような実行が含まれます。
<ul>
    <li> エラーにより失敗する。
    <li> 中断またはキャンセルされる。
    <li> 実行中にタイムアウトする。
</ul>
</div>

### 対象に含まれる自動化 {#included-automations}
以下の製品のイベントによって自動または手動でトリガーされるワークフローは無料で、それぞれの SKU 料金に含まれています。
- [**Incident Management**][9]
- [**On-Call**][10]
- [**App Builder**][11]
- [**Security**][14]
  <div class="alert alert-info">
  セキュリティによってトリガーされる無料の実行は、すべての Cloud SIEM 料金プランを含む、すべての Datadog Security SKU と料金プランに適用されます。実行を開始するトリガーによって課金が決まり、SKU によって決まるわけではありません。
  </div>

自動化がこれらの製品のいずれかから開始された場合、その実行は Workflow Automation の請求対象にはなりません。例えば、インシデントの作成、オンコールの引き継ぎ、またはセキュリティシグナルによってトリガーされたワークフローには、コストが発生しません。

### 他のワークフローからトリガーされるワークフロー {#workflows-triggered-from-other-workflows}
あるワークフローが別のワークフローをトリガーする場合、課金はチェーンの最初の（ルート）トリガーによって決定されます。ルートトリガーが課金対象のソース（モニターやAPI呼び出しなど）である場合、チェーン内のすべてのワークフローが課金対象となります。ルートトリガーが無料のソース(Incident Management、On-Call、App Builder、Security など)である場合、チェーンの深さに関係なく全体が無料となります。

### Run Agent ステップを含むワークフロー {#workflows-with-a-run-agent-step}
[**Run Agent**][15] ステップは、ワークフロー実行の課金方法を変えません。他のワークフロー実行と同様に、トリガーによってその実行が課金対象か無料かが決まります。別途、エージェントは、このステップが実行されるたびに [AI Credits][16] を消費します。これには、[対象に含まれる自動化](#included-automations) セクションに記載された無料のワークフローも含まれます。

## 使用状況の追跡 {#usage-tracking}
[Plan & Usage][1] ページでは、実行の使用状況が継続的に追跡され、課金ルールが適用されるため、使用状況とコストの内訳に請求内容が反映されます。

Workflow Automation の使用状況を確認するには:
1. [Plan & Usage][1] に移動します。
1. {{< ui >}}Products{{< /ui >}} で、フィルターには {{< ui >}}Workflow Runs{{< /ui >}} のみを選択します。

   複数の Datadog 組織がある場合は、{{< ui >}}Sub-Orgs{{< /ui >}} で組織を絞り込めます。また、{{< ui >}}Usage Attribution{{< /ui >}} タブでチームやその他のタグによってさらに絞り込めます。

以下のソースでは実行アクティビティを確認できますが、課金情報は反映されません。
* [Workflow Automation API][7]: [特定のワークフローのすべてのインスタンス][12]など、詳細な情報を提供します。
* [Workflows Overview dashboard][2]: 課金ルールが適用される前の実行メトリクスを表示します。例えば、[対象に含まれる自動化](#included-automations) セクションに記載された自動化の実行もカウントされますが、これらは課金対象外のため、合計が課金対象の使用量を上回る場合があります。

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
[15]: /ja/actions/agents/#agent-orchestration
[16]: /ja/account_management/billing/ai_credits/