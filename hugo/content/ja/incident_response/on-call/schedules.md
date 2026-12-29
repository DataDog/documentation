---
aliases:
- /ja/service_management/on-call/schedules/
further_reading:
- link: /incident_response/on-call/
  tag: ドキュメント
  text: Datadog On-Call
title: スケジュール
---
Datadog On-Callでは、スケジュールによって、チームメンバーがページ通知に対応できる時間帯が定義されます。スケジュールは、異なるタイムゾーンやシフトにわたるチームメンバーの可用性を整理および管理します。

### 概念 {#concepts}

オンコールスケジュールはレイヤー構造になっており、各レイヤーが週内の異なる時間帯や特定の担当範囲をカバーします。

次のスケジュール例を見てみましょう。

{{< img src="incident_response/on-call/schedule.png" alt="JP、EU、US の営業時間に対応する複数のレイヤーを持つサンプルスケジュール" style="width:100%;" >}}

レイヤーは4つあります。
- **日本 (JP) の営業時間**: DM という担当者が、UTC 基準では各日の始まりに当たる日本の営業時間を担当します。月曜日から金曜日まで毎日繰り返されます。
- **欧州 (EU) の営業時間**: 次に、DB が欧州の営業時間を担当します。月曜日から金曜日まで毎日繰り返されます。
- **米国 (US) の営業時間**: 最後に、BS が、UTC 基準では各日の終わりに当たる米国の営業時間のオンコールを担当します。月曜日から金曜日まで毎日繰り返されます。
- **オーバーライド**: オーバーライドは、一時的なシフト調整や休日など、スケジュールの変更に対応します。[オーバーライド](#overrides)を参照します。

**最終スケジュール**は、すべてのレイヤーで構成されます。下位のレイヤーが上位のレイヤーよりも優先されます。

### スケジュールの作成 {#create-a-schedule}

1. [**On-Call** > **Schedules**][1]に移動します。
1. [**+ New Schedule**][2] を選択します。
1. スケジュールの [**Name**](名前) を入力し、使用する [**Schedule Time Zone**](スケジュールのタイムゾーン) を選択して、このスケジュールを所有する [**Teams**](チーム) を選択します。
1. レイヤーを追加します:
   [- **Starts**](開始): スケジュールが有効になる日時です。この日時より前にはシフトは表示されません。
   [- **Shift length**](シフトの長さ): 各シフトの長さであり、実質的にスケジュールが繰り返される期間です。オプションには以下が含まれます。
      [- _One Day_](1 日) (24 hours)
      [- _One Week_](1 週間) (168 hours)
      [- _Custom_](カスタム)
   [- **Handoff Time**](引き継ぎ時間): シフトが次の担当者に引き継がれる日時です。
   [- **End time**](終了時間): このレイヤーで、それ以降シフトがスケジュールされなくなる日時です。
   [- **Conditions**](条件): 各シフトに適用される時間条件です。これにより、オンコールシフトの時間枠を制限できます。例えば、月曜日から金曜日の午前9時から午後5時までなどです。
   [- **Members**](メンバー): オンコール業務を担当する人の一覧です。これらの個人は、リストに追加した順序でシフトを担当します。
1. [**Create**](作成) を選択します。

### エスカレーションポリシー内でのスケジュールの参照 {#reference-a-schedule-within-an-escalation-policy}
特定のスケジュールのオンコール担当者にページを送信するには、エスカレーションポリシー内でそのスケジュールを参照します。エスカレーションポリシーを作成または編集する際は、エスカレーションステップの [**Notify**](通知) ドロップダウンメニューで目的のスケジュールを検索して選択します。エスカレーションポリシーは、ページがトリガーされたときにオンコールの担当者にページを送信します。

### オーバーライド {#overrides}
オーバーライドとは、スケジュールされたオンコールシフトに対して行われる変更のことです。一時的なシフト調整や休日に伴う変更などに対応できます。

{{< img src="incident_response/on-call/schedules/schedule_override.png" alt="スケジュールを編集する際、シフトが選択されます。[Override](オーバーライド) ボタンのあるダイアログが表示されます。" style="width:100%;" >}}

シフトを完全または部分的にオーバーライドするには、シフトを選択して [**Override**] をクリックします。

#### Slack または Microsoft Teams でのオーバーライドのリクエスト {#request-overrides-in-slack-or-microsoft-teams}

オンコールローテーションに参加しており、シフト中に不在になることがわかっている場合は、Slack または Microsoft Teams でオーバーライドをリクエストできます: 

- **Slack**: `/dd override` と入力し、オーバーライドする期間を選択して、説明を追加します。
- **Microsoft Teams**: チャネルで [**+**] をクリックし、[**Request an Override**](オーバーライドをリクエスト) を選択してから、期間を選択して説明を追加します。

これにより、チャネルにリクエストが送信されます。

{{< img src="incident_response/on-call/schedules/schedule_override_request.png" alt="Slack では、Datadog Staging からのメッセージに「@Daljeet からオーバーライドのリクエストがあります。スケジュール: [Primary] Payments & Transactions (payments-transactions)。開始: 本日、午後1:00。終了: 本日、午後3:00。期間: 2時間。備考: 医師の診察。オーバーライドの謝礼としてクッキーを提供します。」メッセージの最後に [Take it] ボタンが表示されます。" style="width:80%;" >}}

他のチャネルメンバーは [**Take it**] を選択して、あなたのシフトを代わる担当者として自身をスケジュールに登録できます。

### スケジュールのエクスポート {#export-schedules}

Export Shifts 機能を使用すると、`.webcal` リンクを使って、オンコールスケジュールを任意のカレンダーアプリ (Google Calendar、Apple Calendar、Outlook など) に統合できます。**自分のシフトのみ**を同期するか、**スケジュール全体**を同期するかを選択します。

---

##### 📆 *自分の*シフトのエクスポート {#export-my-shifts}

1. アカウントの [**On-Call** > **Schedules**][1] セクションに移動します。
2. [**Export My Shifts**](自分のシフトをエクスポート) を選択します。個人用の `.webcal` リンクが自動的に生成されます。
3. [**Copy Link**](リンクをコピー) をクリックします。
4. カレンダーアプリにリンクを貼り付けます。例：
    - **Google Calendar**: [リンクを使用して公開カレンダーを追加する][3]。
    - **Outlook**：[インターネットカレンダーを購読する][4]。
    - **Appleカレンダー**：[MacまたはiPhoneで購読する][5]。

オンコールシフトが変更されると、カレンダーが自動的に更新されます。以前に共有したリンクへのアクセスを取り消すには、新しいリンクを生成してください。これにより、以前のリンクは無効になります。

---

##### 🌐 *全*スケジュールのエクスポート {#export-entire-schedule}

1. アカウントの [**On-Call** > **Schedules**][1] セクションに移動します。
2. エクスポートするスケジュールを開きます。
3. [**Export Schedule**](スケジュールをエクスポート) を選択します。すべての参加者とシフトを含む、完全なスケジュールの `.webcal` リンクが生成されます。
4. [**Copy Link**] をクリックします。
5. リンクをカレンダーアプリに貼り付けます。
    - **Google Calendar**: [リンクを使用して公開カレンダーを追加する。][3]
    - **Outlook**: [インターネットカレンダーを購読する。][4]
    - **Apple Calendar**: [Mac または iPhone で購読する。][5]

---

##### 🔔 通知を受け取る {#get-notified}

カレンダーアプリで今後のシフトのリマインダーを有効にします。[Datadog On-Call の通知設定][6]から、SMS、プッシュ通知、またはメールによるカスタムシフト通知を設定することもできます。


#### スケジュールエクスポートのトラブルシューティング {#troubleshooting-schedule-exports}

On-Call スケジュールフィードを Google カレンダー(「URL を取得できませんでした」など)または Outlook(「カレンダーをインポートできませんでした。再試行してください」)にエクスポートする際に問題が発生した場合は、URL 経由でカレンダーを初めて登録する際に、以下の対処法を試します:

- URLの先頭にある `webcal://` を `http://` または `https://` に変更します。例えば、`webcal://<your_personal_link>` を `http://<your_personal_link>` に変更します。

### ユーザーが組織を離れる際の対応 {#managing-user-departures}

チームメンバーが組織を離れても、On-Call スケジュールから自動的には削除されません。

- **スケジュールのメンバーシップ**: 組織を離れたユーザーは、手動で削除されるまで On-Call スケジュールに残ります。スケジュールを更新して、以前のチームメンバーを削除し、そのシフトを再割り当てする必要があります。
- **通知**: Datadog アカウントが無効化されたユーザーは、予定されたシフトに割り当てられている場合でも、On-Call 通知(SMS、メール、プッシュ通知など)を受け取らなくなります。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/on-call/schedules
[2]: https://app.datadoghq.com/on-call/schedules/create
[3]: https://support.google.com/calendar/answer/37100?hl=en&co=GENIE.Platform%3DDesktop
[4]: https://support.microsoft.com/en-us/office/import-or-subscribe-to-a-calendar-in-outlook-com-or-outlook-on-the-web-cff1429c-5af6-41ec-a5b4-74f2c278e98c
[5]: https://support.apple.com/en-us/102301
[6]: /ja/incident_response/on-call/notification_preferences/