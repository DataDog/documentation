---
aliases:
- /ja/service_management/on-call/teams/
further_reading:
- link: /incident_response/on-call/
  tag: ドキュメント
  text: Datadog On-Call
title: チームをオンボードする
---
チームは [Datadog On-Call][2] の中心的な組織単位です。ページはチームに送信され、チームのスケジュールまたはエスカレーションポリシーによって、適切なチームメンバーにページがルーティングされます。

作成できるオンコールチームの数に制限はありません。

オンコールチームは [Datadog Teams][1] を拡張したものです。オンコールチームは、オンコール業務を行わないチームと並んで、[Teams][3] 概要ページに一覧表示されます。オンコールチームの発見可能性が高まるため、可能な限り既存のチームをオンコール構成に使用することをDatadogは推奨しています。

### 新規または既存のチームをオンボードする {#onboard-a-new-or-existing-team}

1. [**On-Call** > **Teams**][4] に移動し、[**Set Up Team**](チームを設定) を選択します。
1. 新しいチームを作成するか、既存のDatadogチームを選択するか、PagerDutyからチーム構成をインポートします。
  {{< tabs >}}
  {{% tab "新しいチーム" %}}
  [- **Team Name**](チーム名): チームの名前を入力します。組織内で広く使用されている頭字語でない限り、ここでは頭字語を使用しないことをDatadogは推奨しています。
  [- **Handle**](ハンドル): Datadog プラットフォーム全体でチームをページングするために使用されるハンドルです。チームのハンドルはいつでも変更できます。
  [- **Members**](メンバー): オンコール業務を行わないメンバーを含め、チームのメンバーを追加します。
  [- **Description**](説明): チームの責任についての説明を入力します。例: _当チームは [主な責任] を担当しています。[key objectives or activities] を確実に遂行し、[operational hours or conditions] に稼働します。_
  {{% /tab %}}
  {{% tab "既存のチーム" %}}
  ドロップダウンメニューから既存のDatadogチームを選択します。
  {{% /tab %}}
  {{< /tabs >}}
1. デフォルトのエスカレーションポリシーを追加します。
   {{< img src="incident_response/on-call/teams/escalation_policy_blank.png" alt="新しいエスカレーションポリシーの設定ビュー。提案された3つのスケジュールに通知します。" style="width:80%;" >}}
   - Datadog は、チーム向けに [_Interrupt Handler_](割り込み担当)、[_Primary_](プライマリ)、[_Secondary_](セカンダリ) のスケジュールを自動的に提案します。これらのスケジュールは次のステップで定義できます。
   - 別のチームが所有する既存のスケジュールに通知することもできます。

   詳細は[Escalation Policies][5]を参照してください。
1. 前のステップで作成したスケジュールを定義します。
   {{< img src="incident_response/on-call/teams/schedule_blank.png" alt="新しいスケジュールの設定ビュー。" style="width:80%;" >}}
   [- **Schedule Time Zone**](スケジュールのタイムゾーン): スケジュールを運用するタイムゾーンを選択します。引き継ぎ時刻などのその他の設定は、この選択に従います。
   [- **Schedule Rotations**](スケジュールのローテーション): 必要なローテーションを追加します。
   詳細は[Schedules][6]を参照してください。

### 次のステップ {#next-steps}

モニター、インシデント、またはその他のリソースを設定して、オンコールチームにページを送信します。[Send a Page][7]を参照してください。

オンコールチームのメンバーが[Notification Preferences][8]を設定していることを確認してください。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/teams/
[2]: /ja/incident_response/on-call/
[3]: https://app.datadoghq.com/organization-settings/teams
[4]: https://app.datadoghq.com/on-call/
[5]: /ja/incident_response/on-call/escalation_policies
[6]: /ja/incident_response/on-call/schedules
[7]: /ja/incident_response/on-call/pages/
[8]: /ja/incident_response/on-call/notification_preferences