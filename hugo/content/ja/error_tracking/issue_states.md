---
further_reading:
- link: /error_tracking/regression_detection/
  tag: ドキュメント
  text: 回帰検出
title: Error Tracking における課題ステータス
---
## 概要 {#overview}

Error Tracking のすべての課題には、トリアージや優先順位付け、または不要な情報の除外に役立つステータスが設定されています。ステータスは 5 種類あります。

- {{< ui >}}FOR REVIEW{{< /ui >}}: 注意が必要な、新規または再発した課題。
- {{< ui >}}REVIEWED{{< /ui >}}: 今すぐ、または後で修正が必要な、トリアージ済みの課題。
- {{< ui >}}RESOLVED{{< /ui >}}: 修正済みで、現在は発生していない課題。
- {{< ui >}}IGNORED{{< /ui >}}: これ以上調査や対応が必要ない課題。また、課題を[スヌーズ](#snoozing-an-issue)して、条件が満たされるまで無視することもできます。
- {{< ui >}}EXCLUDED{{< /ui >}}: これ以上調査が必要なく、新しいエラーの収集を停止し、使用量や請求の対象にも含まれなくなる課題。

すべての課題は、最初は [FOR REVIEW](要確認) ステータスになります。Error Tracking は、以下の場合に自動的にステータスを更新しますが、[手動でステータスを更新](#updating-the-issue-status)することもできます。また、特定のエラーのステータス変更の[履歴を表示](#issue-history)することもできます。

以下の図は、Error Tracking のステータスが自動および手動でどのように更新されるかを示しています。
{{< img src="error_tracking/issue-states-diagram.png" alt="Error Tracking の課題ステータス" style="width:75%;" >}}

## 自動レビュー {#automatic-review}

以下のいずれかのアクションが実行された場合、Error Tracking は自動的に課題を {{< ui >}}REVIEWED{{< /ui >}} としてマークします。

- 課題が割り当てられた
- 課題から作業項目が作成された

{{< img src="error_tracking/auto-review-actions-2.png" alt="Error Tracking の自動レビューアクション" style="width:75%;" >}}

## 自動解決{#automatic-resolution}

Error Tracking は、最近エラーが発生していないために非アクティブまたは解決済みと思われる課題を、自動的に {{< ui >}}RESOLVED{{< /ui >}} としてマークします: 

- 課題が最後に報告されたバージョンがリリースから 14 日を超えており、より新しいバージョンがリリースされていても同じエラーが報告されていない場合、Error Tracking は自動的にその課題を解決します。自動解決でサービスのバージョンが考慮されるよう、サービスにバージョンタグを設定します([APM][1]、[RUM][2]、[Logs][3] の手順を参照)。
- `version` タグが設定されておらず、過去 14 日間にその課題に関する新しいエラーが報告されていない場合、Error Tracking はその課題を自動的に解決します。

**注**: 自動解決ロジックは `version` を考慮しません。

## 回帰検出による自動再オープン {#automatic-re-opening-through-regression-detection}

[回帰検出][4] を参照します。

## 課題ステータスの更新{#updating-the-issue-status}

課題ステータスは、課題リストや特定の課題の詳細パネルなど、課題を表示できるすべての場所に表示されます。課題のステータスを手動で更新するには、ステータスをクリックし、ドロップダウンメニューから別のステータスを選択します。

{{< img src="error_tracking/updating-issue-status.png" alt="Error Tracking の課題のアクティビティタイムライン" style="width:100%;" >}}

## 課題の除外{#excluding-an-issue}

`EXCLUDED`ステータスを使用すると、特定のエラーが追跡されないようにし、それらが収集されたり課金対象としてカウントされたりしないようにできます。これにより、複雑な除外ルールを使わずに、対応不要なエラーや予期された障害によって発生した課題を除外できます。

課題を除外するには、そのステータスをクリックし、ドロップダウンメニューから{{< ui >}}EXCLUDED{{< /ui >}}を選択します。除外された課題は、引き続き{{< ui >}}IGNORED{{< /ui >}}タブからアクセスできます。いつでも履歴を確認できます。

{{< img src="error_tracking/issue-states-excluded.png" alt="課題ステータスのドロップダウン内の「除外」" style="width:100%;" >}}

除外された課題のエラー収集を再開するには、{{< ui >}}EXCLUDED{{< /ui >}} 以外のステータスを選択します。

## 課題をスヌーズする{#snoozing-an-issue}

課題をスヌーズすると、定義した条件が満たされるまで、その課題は{{< ui >}}IGNORED{{< /ui >}}に移動します。条件が満たされると、Error Trackingは課題を{{< ui >}}FOR REVIEW{{< /ui >}}に戻します。課題に対処するかどうかを決める前にさらに根拠が必要な場合は、影響が拡大すれば課題が再び表示されるようにしながら、受信トレイから課題を除外できるスヌーズ機能を使用します。

たとえば、10人の異なるユーザーに影響が出るまで課題を無視することができます。

### スヌーズ条件{#snooze-conditions}

以下のいずれかの条件が満たされるまで、課題をスヌーズできます。

- **発生回数**: 新たなエラーの発生回数が指定した回数に達したとき。
- **影響を受けるユーザー数**: 影響を受けた異なるユーザーの数が指定した人数に達したとき。この条件を使用するには、エラーに`@usr.id`属性が必要です。
- **経過時間**: 課題をスヌーズしてから一定期間が経過したとき。

発生回数と影響を受けるユーザー数は、課題をスヌーズした時点からカウントされます。スヌーズ前に発生したエラーは、条件のカウントに含まれません。

複数の条件を組み合わせたり、任意のエラー属性(例: `@account.id`)の一意の値をカウントしたりするには、Datadog MCP Server の [`update_datadog_error_tracking_issue`][5] ツールを使用します。たとえば、10人の異なるユーザーに影響が出るか、1週間が経過するかのいずれか早い方まで、課題を無視することができます。これにより、重要度が増した課題を確実に把握しながら、バックログを整理できます。

### 課題のスヌーズ {#snooze-an-issue}

1. 課題リストまたは課題詳細パネルで、課題のステータスをクリックします。
2. ドロップダウンメニューで、{{< ui >}}IGNORED{{< /ui >}}にカーソルを合わせます。
3. 以下のオプションから1つを選択し、値を選択します。
   - {{< ui >}}For...{{< /ui >}} 課題を一定期間スヌーズします。
   - {{< ui >}}Until this occurs again...{{< /ui >}} 新たな発生件数が指定した数に達するまで課題をスヌーズします。
   - {{< ui >}}Until this affects an additional...{{< /ui >}} 新たに影響を受けるユーザー数が指定した数に達するまで課題をスヌーズします。

{{< img src="error_tracking/issue-snooze.png" alt="スヌーズオプション" style="width:100%;" >}}

スヌーズされた課題は{{< ui >}}IGNORED{{< /ui >}}タブに表示されます。

### スヌーズのキャンセル {#cancel-a-snooze}

スヌーズをキャンセルするには、課題のステータスを手動で変更します。{{< ui >}}IGNORED{{< /ui >}}を含むいずれかのステータスを選択すると、有効なスヌーズがキャンセルされ、その条件は適用されなくなります。

## 課題履歴 {#issue-history}
{{< ui >}}Activity Timeline{{< /ui >}}を使用して、課題アクティビティの履歴を表示します。Error Tracking の課題の詳細パネルで、{{< ui >}}Activity{{< /ui >}} タブをクリックしてアクティビティタイムラインを表示します。

{{< img src="error_tracking/issue-status-history-3.png" alt="Error Tracking の課題のアクティビティタイムライン" style="width:80%;" >}}

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/services/deployment_tracking
[2]: /ja/real_user_monitoring/guide/setup-rum-deployment-tracking/?tab=npm
[3]: /ja/getting_started/tagging/unified_service_tagging/
[4]: /ja/error_tracking/regression_detection/
[5]: /ja/mcp_server/tools/#update_datadog_error_tracking_issue