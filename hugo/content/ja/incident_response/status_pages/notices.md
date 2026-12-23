---
description: ステータスページで機能低下を公開し、メンテナンス期間をスケジュールして、サービスへの影響を伝えます。
further_reading:
- link: /incident_response/status_pages/
  tag: ドキュメント
  text: Datadog Status Pages
title: 通知
---
通知とは、システムのステータスを伝えるためにステータスページに公開されるメッセージです。Status Pages は、予定外のサービスへの影響を伝える **機能低下**と、計画的なダウンタイムを伝える **メンテナンス期間**の 2 種類の通知をサポートしています。

{{< img src="incident_response/status_pages/select_notice_type_status_page.png" alt="機能低下とスケジュール済みメンテナンスのオプションがあるステータスページの通知タイプセレクター" style="width:60%;" >}}

## 機能低下の公開{#publish-a-degradation}

{{< img src="incident_response/status_pages/shopist_status_page_degradations2.png" alt="サービスコンポーネントで機能低下が発生していることを示すステータスページの例" style="width:100%;" >}}

機能低下の通知は、インシデントやサービスの中断など、**予定外のサービスへの影響**を伝えます。機能低下の通知を使用して、問題の調査、影響の緩和、解決の状況をユーザーに知らせます。

ステータスページで [**Publish Notice**](通知を公開) をクリックして [**Degradation**](機能低下) を選択し、以下の情報を入力します。

| フィールド| 説明|
| ---- | ---- |
| **[Notice title](通知タイトル)** | 問題の簡潔で明確な説明 <br>*例: 米国リージョンでのエラー率の上昇* |
| **[Status](ステータス)** | 問題の現在の状態: <br>- [Investigating](調査中) <br>- [Identified](特定済み) <br>- [Monitoring](監視中) <br>- [Resolved](解決済み) |
| **[Message](メッセージ)** | ユーザー向けの追加情報 <br>*例: 問題を認識しており、修正に取り組んでいます。* |
| **[Components impacted](影響を受けるコンポーネント)** | 機能低下の影響を受ける 1 つ以上のコンポーネント |
| **[Impact](影響)** | コンポーネントごとの影響レベル: <br>- [Operational](稼働中) <br>- [Degraded Performance](パフォーマンス低下) <br>- [Partial Outage](部分的な停止) <br>- [Major Outage](大規模な停止) |
| **[Notify subscribers](サブスクライバーに通知)** | オンにすると、登録ユーザーに更新情報が送信されます。メール通知には、ページレベルの [**Notify subscribers**][1] 設定も必要です。|

{{< img src="incident_response/status_pages/publish_status_page_degradation_1.png" alt="機能低下の通知を公開するモーダルの例" style="width:60%;" >}}

機能低下の通知が確認および公開されると、以下のようになります。
- [**Status Pages List**](ステータスページ一覧) の [Active Notices](アクティブな通知) に表示されます。
- 影響を受けるコンポーネントの稼働率バーを更新します。[**Partial Outage**] または [**Major Outage**] に設定されたコンポーネントは、影響が続く間、稼働率も低下します。
- 通知履歴のタイムラインに表示されます。

時間の経過に応じて更新情報を公開し、問題の影響が完全に緩和されたら、通知を [**Resolved**] に設定できます。

**注**: 各ステータスページで同時に公開できるアクティブな(未解決の)機能低下は、最大 100 件です。

## 機能低下のバックフィル{#backfill-a-degradation}

機能低下のバックフィルにより、以前に発表されていなかったサービスの中断を遡及的に記録できます。各更新には元のタイムスタンプを割り当てることができるため、稼働率の履歴にインシデントのタイムラインが正確に表示されます。

ステータスページで [**Publish Notice**] の横にあるドロップダウンを選択し、[**Publish Backfilled Notice**](バックフィル通知を公開) > [**Degradation**] を選択してから、以下の情報を入力します。

| フィールド | 説明 |
| ---- | ---- |
| **[Notice title]** | インシデントの簡潔で明確な説明 <br>*例: 米国リージョンでのエラー率の上昇* |
| **[Updates](更新)** | 機能低下の開始と終了を示す、タイムスタンプ付きの更新 2 件。各更新には、開始タイムスタンプ、ステータス([Investigating] または [Resolved])、説明、影響を受けるコンポーネントが必要です。|

{{< img src="incident_response/status_pages/publish_status_page_backfill_degradation.png" alt="バックフィルされた機能低下通知の公開モーダルの例" style="width:60%;" >}}

## 機能低下の更新の編集{#edit-a-degradation-update}

機能低下の更新を公開した後、そのステータスとメッセージを編集して、誤字の修正、不正確なステータス選択の修正、または説明の明確化を行うことができます。更新を編集するには、ステータスページで機能低下の通知を開き、変更したい更新にカーソルを合わせて、表示される編集アイコンをクリックします。[**Edit Update**](更新を編集) モーダルで変更します。

{{< img src="incident_response/status_pages/edit_degradation_update.png" alt="[Edit Update] モーダルに表示された [Notice Status](通知ステータス) の選択肢と [Message] フィールド" style="width:60%;" >}}

[**Notice Status**] フィールドと [**Message**] フィールドのみ編集できます。通知を解決したり、影響を受けるコンポーネントを更新したりするには、代わりに新しい更新を追加します。[**Save Changes**](変更を保存) をクリックして、編集内容を適用します。

## 機能低下の更新の削除{#delete-a-degradation-update}

誤って投稿した更新を削除するには、ステータスページで機能低下の通知を開き、削除する更新にカーソルを合わせて、表示される削除アイコンをクリックします。[**Delete Update**](更新を削除) モーダルで確定します。

{{< img src="incident_response/status_pages/delete_degradation_update.png" alt="[Delete Update] の確認モーダル" style="width:60%;" >}}

更新を削除すると、タイムライン上のその更新は、ページ管理者によって削除されたことを示す注記に置き換わります。この操作は取り消すことができません。

## メンテナンス期間のスケジュール{#schedule-a-maintenance-window}

{{< img src="incident_response/status_pages/shopist_maintenance_example.png" alt="メンテナンス中のサービスコンポーネントを表示するステータスページの例" style="width:100%;" >}}

メンテナンス期間を設定することで、計画的なダウンタイムやサービスへの影響が発生する前に通知できます。予定外のインシデントに使用する機能低下の通知とは異なり、メンテナンス期間は、インフラストラクチャのアップグレード、システムメンテナンス、データベース移行などの計画的な作業に対して事前にスケジュールします。これにより、顧客に情報を提供し、サポートの件数を減らすことができます。

ステータスページで [**Schedule Maintenance**](メンテナンスをスケジュール) をクリックするか、[**Publish Notice**] をクリックして [**Scheduled Maintenance**](スケジュール済みメンテナンス) を選択します。次に、以下の情報を入力します。

| フィールド| 説明|
| ---- | ---- |
| **[Notice title]** | メンテナンス作業の明確な説明 <br>*例: データベースインフラストラクチャのアップグレード* |
| **[Maintenance window](メンテナンス期間)** | メンテナンスの予定開始時刻と終了時刻 |
| **[Messages](メッセージ)** | メンテナンスの進行に伴い自動的に公開されるメッセージ |
| **[Components impacted]** | メンテナンス期間中に影響を受けるコンポーネント |
| **[Notify subscribers]** | オンにすると、登録ユーザーに事前通知を送信します。メール通知には、ページレベルの [**Notify subscribers**][1] 設定も必要です。|

{{< img src="incident_response/status_pages/publish_status_page_maintenance.png" alt="メンテナンス期間の公開通知モーダルの例" style="width:60%;" >}}

確認とスケジュール設定の後、メンテナンス期間は次のようになります。
- ステータスページの [**Upcoming Maintenance**](今後のメンテナンス) に表示されます
- 期間が始まると、コンポーネントのステータスが自動的に [**Maintenance**](メンテナンス中) に更新されます
- 期間が終わると、コンポーネントは [**Operational**] に戻ります(手動で上書きした場合を除く)

計画が変更された場合は更新情報を投稿し、必要に応じてメンテナンス期間の予定を変更できます。

**注**: 各ステータスページでは、予定されている、または進行中のメンテナンス期間を一度に最大 100 件まで設定できます。

## メンテナンス期間をキャンセルする {#cancel-a-maintenance-window}

予定されているメンテナンス期間を開始前にキャンセルするには、メンテナンス通知を開き、三点リーダーアイコンをクリックして、[**Cancel Maintenance**](メンテナンスをキャンセル) を選択します。表示されるダイアログでキャンセルを確定します。

{{< img src="incident_response/status_pages/cancel-maintenance-window.png" alt="予定されているメンテナンス期間の [Cancel Maintenance] 確認ダイアログ" style="width:60%;" >}}

メンテナンス期間をキャンセルすると、ステータスページの [**Upcoming Maintenance**](今後のメンテナンス) から削除されます。この操作は取り消すことができません。

**注**: 進行中のメンテナンス期間はキャンセルできません。

## メンテナンス期間をバックフィルする {#backfill-a-maintenance-window}

バックフィルされたメンテナンス期間を使用すると、以前に通知されていなかった計画的なダウンタイムを遡及的に記録できます。各更新には元のタイムスタンプを割り当てることができるため、稼働履歴にメンテナンスのタイムラインが正確に表示されます。

ステータスページで、[**Publish Notice**](通知を公開) の横にあるドロップダウンを選択し、[**Publish Backfilled Notice**](過去の日付の通知を公開) > [**Scheduled Maintenance**](予定されているメンテナンス) を選択して、以下を入力します。

| フィールド | 説明 |
| ---- | ---- |
| **[Notice title](通知タイトル)** | メンテナンス作業の内容が明確に伝わる説明 <br>*例: データベースインフラストラクチャのアップグレード* |
| **[Updates](更新)** | メンテナンス期間の開始と終了を示す、タイムスタンプ付きの更新がちょうど 2 件。各更新には、開始日時のタイムスタンプ、ステータス ([In Progress](進行中) または [Completed](完了))、説明、および影響を受けるコンポーネントが必要です。 |

{{< img src="incident_response/status_pages/publish_status_page_backfill_maintenance.png" alt="メンテナンス期間のバックフィル通知を公開するモーダルの例" style="width:60%;" >}}

## メンテナンス更新を編集する {#edit-a-maintenance-update}

メンテナンス更新を公開した後、そのメッセージを編集して、誤字を修正したり説明を明確にしたりできます。過去の更新を編集するには、ステータスページでメンテナンス通知を開き、タイムライン上で変更したい更新にカーソルを合わせて、表示される編集アイコンをクリックします。[**Edit Update**](更新を編集) モーダルで変更します。

{{< img src="incident_response/status_pages/edit_maintenance_update.png" alt="過去のメンテナンス更新の [Message](メッセージ) フィールドが表示されている [Edit Update] モーダル" style="width:60%;" >}}

[**Message**] フィールドのみ編集可能です。[**Save Changes**](変更を保存) をクリックして、編集内容を適用します。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/incident_response/status_pages/subscriptions/#enable-email-subscriptions