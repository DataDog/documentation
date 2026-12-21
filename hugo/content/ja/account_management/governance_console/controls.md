---
description: Datadog 環境全体で一貫した構成と組織のベストプラクティスを適用するために Governance Console Controls
  を使用する方法
further_reading:
- link: https://www.datadoghq.com/blog/governance-console/
  tag: ブログ
  text: Datadog Governance Console でオブザーバビリティ管理を一元化する
title: コントロール
---
## 概要 {#overview}
Governance Console のコントロールは、組織の標準を監査し、適用します。これらのコントロールを使用して、未使用の API キーの管理やタグ付け標準の適用など、通常は手作業が必要な環境の健全性維持や品質管理のタスクを自動化できます。

## コントロールの使用 {#using-controls}

1. Governance Console の [Controls][1] ページで、コントロールを選択します。
2. {{< ui >}}Configure detection{{< /ui >}}.

   {{< ui >}}Scope detections{{< /ui >}}の下で、コントロールの動作を定義するパラメータを入力します。Datadog のデフォルト設定はベストプラクティスに基づいていますが、各パラメータの値を調整して、組織の基準を緩和または強化できます。

   <div class="alert alert-info">複数の Datadog サブ組織を使用している場合、コントロールの動作とスコープは組織ごとに定義され、組織間にはまたがりません。</div>

   構成を確認するには、{{< ui >}}Manual Mitigation{{< /ui >}}タブを使用して、このコントロールによって何が検出されているかを確認します。

   コントロールが予想よりも少ないアセットを検出した場合は、使用履歴のないアセットが除外されていないか確認します。デフォルトでは、{{< ui >}}Unused API Keys{{< /ui >}}および{{< ui >}}Unused Application Keys{{< /ui >}}コントロールは使用履歴のないキーをスキップします。{{< ui >}}Unused Dashboards{{< /ui >}}コントロールも、閲覧履歴のないダッシュボードをスキップします。これらのアセットを含めるには、{{< ui >}}Include Keys Without Usage History{{< /ui >}}または{{< ui >}}Include Dashboards Without View History{{< /ui >}}を{{< ui >}}True{{< /ui >}}に設定します。その場合、コントロールは、アセットがコントロールの非アクティブしきい値よりも長く存在した後に、履歴のないアセットにフラグを立てます。

3. {{< ui >}}Configure notifications{{< /ui >}}.
   
   {{< ui >}}Notify users{{< /ui >}}で、通知の受信者と頻度を選択します。通知メールには、特定された検出結果と未解決の検出結果がまとめられており、確認と対処のために Governance Console のコントロールに戻るリンクが含まれています。
   


4. {{< ui >}}Configure automatic enforcement{{< /ui >}}.

   {{< ui >}}Enforce control{{< /ui >}}が無効になっている場合、コントロールによって検出された問題には手動での対処が必要です。{{< ui >}}Enforce control{{< /ui >}}をオンにすると、標準を自動的に適用するアクションが有効になります。自動化により、管理者は各変更を手動で確認して適用することなく、クリーンアップ作業を自動化できます。

   {{< ui >}}Select automated mitigation{{< /ui >}}については、緩和策を選択します。{{< ui >}}Manual{{< /ui >}} (デフォルト) を選択すると、コントロールは非準拠のアセットを検出し、これらの検出結果に基づいて手動でアクションを実行できます。[手動による緩和](#manual-mitigation)を参照してください。

   {{< ui >}}Workflow{{< /ui >}} を選択した場合は、コントロールが非準拠のアセットを検出したときに実行する既存の Datadog Workflow を検索して選択します。[ワークフローによる緩和](#workflow-mitigation)を参照してください。

   ワークフローを選択した後、{{< ui >}}Edit{{< /ui >}}を使用してワークフロー全体を表示または編集するか、{{< ui >}}Change Associated Workflow{{< /ui >}}を使用して別のワークフローを選択します。

   緩和を遅延させるには、{{< ui >}}Remediation Delay{{< /ui >}}で日数を入力します。修復は最大 1 週間まで遅延させることができます。これにより、自動的な強制措置が実行される前に、管理者が追加の措置を講じるための時間を確保できます。

## 手動による緩和 {#manual-mitigation}

{{< ui >}}Manual Mitigation{{< /ui >}}タブを使用して、すべての検出結果を表示します。

{{< img src="account_management/governance_console/manual-mitigation-2.png" alt="検出結果の検索可能なリストを表示する [Manual Mitigation] (手動による緩和) タブ。各検出結果には、[Delay mitigation] (緩和を遅延)、[Ignore detection] (検出を無視)、[Mitigate now] (今すぐ緩和) の 3 つのオプションがあります。" style="width:100%;" >}}

各検出結果にカーソルを合わせると、次のオプションが表示されます: 
- {{< ui >}}Delay mitigation{{< /ui >}}: このアセットの緩和措置を最大 1 週間延期します。これにより、自動的な強制措置が実行される前に、管理者または所有者が追加のアクションを実行するための猶予期間が与えられます。
- {{< ui >}}Ignore detection{{< /ui >}}: この検出結果を無視し、緩和措置の検討対象から除外します。
- {{< ui >}}Mitigate now{{< /ui >}}: 非準拠のアセットは、コントロールの構成に従って緩和されます。このアクションは 1 回のみ適用され、後続の検出には引き継がれません。緩和措置には、そのアセットを変更するための関連権限が必要です。コントロールがワークフローによる緩和で構成されている場合、即座に緩和するのではなく、確認画面が開きます。[ワークフローによる緩和](#workflow-mitigation)を参照してください。

## ワークフローによる緩和 {#workflow-mitigation}

{{< ui >}}Workflow{{< /ui >}} を緩和タイプとして使用し、コントロールを既存の Datadog Workflow に接続します。Datadogの組み込み自動アクションに頼る代わりに、コントロールが非準拠のアセットを検出した際に独自の修復ワークフローをトリガーできます。

コントロールにワークフローが設定されている場合、{{< ui >}}Enforce control{{< /ui >}}が有効であればワークフローが自動的に実行されます。{{< ui >}}Manual Mitigation{{< /ui >}}タブからオンデマンドでワークフローを実行することもできます。

ワークフローの緩和措置を手動で実行するには: 

1. {{< ui >}}Manual Mitigation{{< /ui >}} タブで、1 つ以上の検出結果を選択します。
2. {{< ui >}}Mitigate now{{< /ui >}}をクリックします。
3. 選択した検出と実行されるワークフローが表示される確認画面を確認します。
4. テキストボックスに`Mitigate Detections`と入力し、{{< ui >}}Mitigate Detections{{< /ui >}}をクリックして、選択した検出に対してワークフローを実行します。

ワークフローの実行ステータスは、{{< ui >}}Manual Mitigation{{< /ui >}}タブの各検出の横に表示されます。

## 利用可能なすべてのコントロール{#all-available-controls}

コントロールは、セキュリティ、コスト最適化、データハイジーンという利用上の観点ごとに整理されています。

{{% collapse-content title="セキュリティ" level="h3" expanded=false id="security" %}}

セキュリティコントロールは、Datadogアカウントにおけるセキュリティインシデントのリスクを高める可能性のある設定を検出し、修正します。

{{< account_management/governance_controls usage_concern="Security" >}}
{{% /collapse-content %}}

{{% collapse-content title="コスト最適化" level="h3" expanded=false id="cost-optimization" %}}

コスト最適化コントロールは、価値の低い使用に対する支出の増加につながる可能性のある設定を検出し、修正します。

{{< account_management/governance_controls usage_concern="Cost Optimization" >}}
{{% /collapse-content %}}

{{% collapse-content title="データハイジーン" level="h3" expanded=false id="data-hygiene" %}}

データハイジーンコントロールは、品質が低い、または所有者が不明確なアセットの増加につながる可能性のある設定を検出し、修正します。

{{< account_management/governance_controls usage_concern="Data Hygiene" >}}
{{% /collapse-content %}}

[1]: https://app.datadoghq.com/governance/controls

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}