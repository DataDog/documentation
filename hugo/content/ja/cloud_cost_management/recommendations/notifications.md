---
description: 定義したスコープに一致する Cloud Cost Recommendations の概要を Slack または Microsoft Teams
  に定期的に送信する通知ルールを設定します。
further_reading:
- link: /cloud_cost_management/
  tag: ドキュメント
  text: Cloud Cost Management
- link: /cloud_cost_management/recommendations/
  tag: ドキュメント
  text: Cloud Cost Recommendations
- link: /cloud_cost_management/recommendations/cost_optimization_automation/
  tag: ドキュメント
  text: Cost Optimization Automations
title: 通知
---
## 概要 {#overview}

通知ルールは、リソースに対してアクションを実行せずに、定義したスコープに一致する [Cloud Cost Recommendations][1] の概要を Slack または Microsoft Teams に定期的に送信します。Datadog が自動的に変更を行うように設定せずに、新たなコスト削減の機会を把握したい場合は、通知ルールを使用します。

通知ルールは、定期的なスケジュールで推奨事項に対して直接アクションを実行する [Cost Optimization Automations][2] とは異なります。

## 前提条件 {#prerequisites}

- 通知ルールを作成または編集するための **Cloud Cost Management - Cloud Cost Management Write** 権限。
- Datadog アプリがインストールされた Slack ワークスペースまたは Microsoft Teams テナント。[Slack インテグレーション][3] または [Microsoft Teams インテグレーション][5] を参照します。プライベート Slack チャンネルの場合は、送信先として選択する前に、そのチャンネルに Datadog Slack アプリを追加します。

## 通知ルールの設定 {#set-up-a-notification-rule}

通知ルールを設定するには、次の手順に従います。

1. [{{< ui >}}Cloud Cost{{< /ui >}} > {{< ui >}}Optimize{{< /ui >}} > {{< ui >}}Automations{{< /ui >}}][4] に移動します。
1. [{{< ui >}}Notification{{< /ui >}}] タブを選択します。
1. [{{< ui >}}Set New Notification{{< /ui >}}] をクリックします。
1. 通知ルールの名前を入力します。
1. [{{< ui >}}Define scope{{< /ui >}}] セクションで、[{{< ui >}}Team{{< /ui >}}]、[{{< ui >}}Recommendation Type{{< /ui >}}]、および [{{< ui >}}Env{{< /ui >}}] のフィルターを使用して、通知の対象を条件に一致するリソースに絞り込みます。[{{< ui >}}\+ Filter{{< /ui >}}] をクリックして、フィルターを追加します。すべてのリソースを含めるには、フィルターを空のままにします。
1. (オプション) [{{< ui >}}Monthly savings range{{< /ui >}}] で、最小値、最大値、またはその両方を設定します。推定月間節約額がこの範囲内にある推奨事項のみが含まれます。各通知には、選択したスコープ内で節約額が最も大きい推奨事項が 5 件掲載されます。
1. [{{< ui >}}Set schedule{{< /ui >}}] セクションで、通知の頻度、実行日、実行時刻、およびタイムゾーンを選択します。
1. [{{< ui >}}Set destination{{< /ui >}}] セクションで、[{{< ui >}}Slack{{< /ui >}}] または [{{< ui >}}Microsoft Teams{{< /ui >}}] を選択し、ワークスペースとチャンネル (Slack)、またはテナント、チーム、およびチャンネル (Microsoft Teams) を選択します。Slack の場合は、オプションで {{< ui >}}@-mention targets{{< /ui >}} を追加して、通知メッセージ内で特定のユーザーにメンションできます。
1. (オプション) [{{< ui >}}Customize message{{< /ui >}}] セクションで、含める詳細を選択します。
   - 通知の詳細: {{< ui >}}Notification name{{< /ui >}}、{{< ui >}}Total est. savings{{< /ui >}}、および {{< ui >}}Custom text{{< /ui >}}。カスタムテキストは最大 500 文字に対応し、動的フィールド `{{total_savings}}`, `{{rec_count}}`, and `{{digest_date}}`.
   - 推奨事項の詳細: {{< ui >}}Why{{< /ui >}}、{{< ui >}}Risk{{< /ui >}}、および {{< ui >}}Effort{{< /ui >}}。推奨事項のタイプと推定節約額は常に含まれます。
   - タグ: [{{< ui >}}Include tags{{< /ui >}}] で、`env` や `service` などのタグキーを最大 10 個選択または入力します。各推奨事項には、一致するキーを持つタグのみが表示されます。すべてのタグを含めるには、フィールドを空のままにします。
1. (オプション) [{{< ui >}}Preview{{< /ui >}}] パネルで通知を確認します。[通知のプレビュー](#preview-a-notification)を参照します。
1. (オプション) [{{< ui >}}Test Notification{{< /ui >}}] をクリックして、選択した送信先に 1 回限りのメッセージを送信します。
1. (オプション) [{{< ui >}}Enabled{{< /ui >}}] トグルをオフにして、ルールを有効にせずに作成します。
1. [{{< ui >}}Save{{< /ui >}}] をクリックします。

## 通知のプレビュー {#preview-a-notification}

ルールの設定中、編集内容に合わせて [{{< ui >}}Preview{{< /ui >}}] パネルが更新されます。

- [{{< ui >}}Recommendations{{< /ui >}}]: ルールのスコープと月間節約額の範囲に一致する推奨事項です。
- [{{< ui >}}Notification message{{< /ui >}}]: ルールによって送信される Slack または Microsoft Teams のメッセージで、メッセージのカスタマイズ内容が含まれます。プレビューしても、ルールが保存されたりメッセージが送信されたりすることはありません。

ルールを保存する前にチャンネルでメッセージを確認するには、[{{< ui >}}Test Notification{{< /ui >}}] をクリックします。

## 通知ルールの管理 {#manage-notification-rules}

[{{< ui >}}Notification{{< /ui >}}] タブには、組織内のすべての通知ルールが一覧表示されます。このページでは、以下の操作が可能です。

- ルールを削除せずにオン/オフを切り替える
- ルールの名前、スコープ、節約額の範囲、スケジュール、送信先、またはメッセージのカスタマイズを編集する
- ルールを削除する

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/cloud_cost_management/recommendations/
[2]: /ja/cloud_cost_management/recommendations/cost_optimization_automation/
[3]: /ja/integrations/slack/
[4]: https://app.datadoghq.com/cost/optimize/automations
[5]: /ja/integrations/microsoft_teams/