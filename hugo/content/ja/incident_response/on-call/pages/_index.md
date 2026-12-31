---
aliases:
- /ja/service_management/on-call/pages/
- /ja/service_management/on-call/triggering_pages/
- /ja/incident_response/on-call/triggering_pages/
further_reading:
- link: /incident_response/on-call/
  tag: ドキュメント
  text: Datadog On-Call
- link: /incident_response/incident_management/
  tag: ドキュメント
  text: インシデント管理
title: ページ
---
ページとは、オンコール担当者の対応が必要なアラートのことです。ページは以下のライフサイクルを経て進行します。

[- **Triggered**](トリガー済み): ページは送信されましたが、まだ誰も対応を引き受けていません。エスカレーションポリシーは設定に従って実行され、定義された時間枠内に誰も応答しない場合は、追加の担当者に通知します。
[- **Acknowledged**](確認済み): 担当者がページの対応を引き受けました。エスカレーション通知は停止し、担当者は問題の対応を開始します。
[- **Resolved**](解決済み): 原因となった問題への対処が完了し、ページがクローズされました。

このガイドでは、ページのトリガー、確認、再割り当て、解決の方法を説明します。

## ページのトリガー {#trigger-a-page}

ページはチームに送信され、そのエスカレーションポリシーとスケジュールに従ってルーティングされます。チームが [Datadog On-Call にオンボード][1]された後、ページングを開始できます。

### モニターからのページのトリガー {#trigger-pages-from-monitors}

`oncall-` を先頭に付けてチームのハンドルをメンションすることで、ページを送信します。例えば、Checkout Operations Team (`@checkout-operations`) にページを送信するには、`@oncall-checkout-operations` とメンションします。

{{< img src="incident_response/on-call/notification_page.png" alt="オンコールチームをメンションする通知。" style="width:80%;" >}}

モニター、インシデント管理、セキュリティ検出ルール、イベント管理など、@ハンドルがサポートされている場所であればどこでも、オンコールチームにページを送信できます。

#### ページの自動解決 {#resolving-pages-automatically}

モニターが復旧したとき、復旧通知にオンコールチームへのメンション (例: `@oncall-payments`) が含まれていれば、そのモニターがトリガーしたページは自動的に `Resolved` に設定されます。

メンションがアラートテンプレート内 (例: `{{#is_alert}} ...{{/is_alert}}`) にのみ含まれ、復旧メッセージに含まれていない場合、ページは自動解決されません。

#### モニターと動的緊急度{#monitors-and-dynamic-urgencies}

モニターアラートを通じてページを送信し、チームのルーティングルールで動的緊急度を使用している場合:
- WARN しきい値を超えると、ページの緊急度は `low` に設定されます。
- ALERT しきい値を超えると、ページの緊急度は `high` に設定されます。

#### モニターの再通知 {#monitor-renotification}

モニターがオンコールチームへの[再通知を送信][8]するように設定されている場合、その動作はページの現在の状態によって異なります。

- **ページが解決済み**: モニターが再通知を行い、新しいページを作成します。これはチームのエスカレーションポリシーに従ってルーティングされます。
- **ページが確認済み**: モニターが再通知を行い、ページが再トリガーされます。エスカレーションポリシーは、ページが確認された時点で進行中だったステップから再開されます。
- **ページがトリガー済み**: エスカレーションポリシーのすべてのステップが既に実行されている場合、モニターの再通知によってページが再トリガーされ、エスカレーションポリシーの最後のステップが最初からやり直されます。エスカレーションポリシーのすべてのステップがまだ実行されていない場合、再通知は影響しません。

### メールによるページのトリガー {#trigger-pages-through-email}

{{< site-region region="gov" >}}
<div class="alert alert-danger">メールによるページのトリガーは、以下ではサポートされていません {{< region-param key=dd_datacenter code="true" >}}.</div>
{{< /site-region >}}

一意のメールアドレスを生成して、チームのオンコール担当者に直接ページをトリガーします。このアドレスに送信されたメールは、チームが設定したルーティングおよびエスカレーションポリシーに従います。

一部のチームでは、このアドレスを人が読んでわかる配布リスト (例: `page-network@company.com`) に含め、識別しやすくしています。

メールでチームにページを送信するには:

1. チームのページに移動し、[**Custom Triggering Sources**](カスタムトリガーソース) までスクロールします。
1. メールトリガーセクションで、[**Generate**](生成) をクリックします。

### インシデントからのページのトリガー {#trigger-pages-through-incidents}

アクティブなインシデントから直接ページをトリガーすることで、ワークフローを離れることなくエスカレーションを行い、追加の対応者を参加させることができます。詳細な手順については、[インシデントからページをトリガーする][5]を参照します。

### 通話によるページのトリガー {#trigger-pages-through-calls}

専用の電話番号に電話をかけ、[Live Call Routing][3] を使用してページをトリガーします。

### ページの手動トリガー {#trigger-pages-manually}

Datadog プラットフォームから、または Slack や Microsoft Teams などのツールを通じてページを送信します。これにより、オンコール中でない場合でも、チームや個人に直接アラートを送信できます。

#### Datadog 経由 {#through-datadog}

1. [[**On-Call**] > [**Teams**]][2](チーム) に移動します。
1. 呼び出したいチームを見つけます。[**Page**](ページ) を選択します。
   {{< img src="incident_response/on-call/pages/manual_page.png" alt="Checkout Operations Team を表示するオンコールチームのリスト。[Schedules](スケジュール)、[Escalation Policies](エスカレーションポリシー)、[Page] の 3 つのボタンが表示されます。" style="width:80%;" >}}
1. [**Page title**](ページタイトル) を入力し、[**Description**](説明) フィールドに詳細を追加します。[**Page**] を選択します。

Datadog を通じて手動で送信されたページは、常に `high` の緊急度となります。

#### Slack 経由 {#through-slack}

1. Datadog Slack アプリをインストールします。
1. `/datadog page` または `/dd page` を入力します。
1. ページを送信するチームを選択します。

Slack から送信されたページは、常に `high` の緊急度になります。

Slack でページ通知を受け取るには、[ルーティングルール][4]を参照します。

#### Microsoft Teams 経由 {#through-microsoft-teams}

1. [Datadog Microsoft Teams アプリ][9]をインストールします。
1. 任意のチャンネルまたはチャットで、`@Datadog page` と入力します。
1. ページを送信するチームを選択します。

Microsoft Teams から送信されたページは、常に `high` の緊急度になります。

## ページへの対応 {#respond-to-a-page}

[[**On-Call**] > [**Pages**]][7](ページ) に移動して、すべてのアクティブなページと過去のページを表示します。ページをクリックしてサイドパネルを開き、アクションを実行するか、1 つ以上のページの横にあるチェックボックスを選択して一括編集します。

{{< img src="incident_response/on-call/pages/on-call-pages-list.png" alt="[Active](アクティブ)、[Triggered]、[Acknowledged]、[Resolved]、[All](すべて) のサブタブと、各ページの名前、ステータス、チーム、対応者、作成日を表示する表を備えた [On-Call Pages](オンコールページ) のリストビュー" style="width:100%;" >}}

### ページの確認 {#acknowledge-a-page}

ページを確認すると、そのページに対応中であることが示され、エスカレーションポリシーによる次の階層の対応者への通知が停止します。ページを確認しない場合、エスカレーションが継続され、追加の対応者が呼び出される可能性があります。

ページを確認するには:

1. ページをクリックしてサイドパネルを開きます。
1. [**Next Steps**](次のステップ) で、[**Acknowledge**](確認) を選択します。

ページのステータスが `Acknowledged` に変更されます。

{{< img src="incident_response/on-call/pages/on-call-page-next-steps.png" alt="ページのステータス、緊急度、対応者、サービスと、[Acknowledge]、[Reassign](再割り当て)、[Resolve](解決)、[Escalate](エスカレーション)、[Snooze](スヌーズ)、[Declare Incident](インシデントの宣言) の [Next Steps] ボタンを表示する On-Call のページのサイドパネル" style="width:70%;" >}}

### Page を Snooze{#snooze-a-page}

Snooze すると、確認済みでもまだ対応する準備ができていない Page のエスカレーションポリシーを、確認して対応を引き受けることなく一時停止できます。現在その Page の通知を受けている対応者だけが、Page を Snooze できます。エスカレーションを一時停止する期間を選択し、その期間が終わるまでに誰も Page を確認または解決しなかった場合は、エスカレーションポリシーが再開してオンコール対応者に再度通知します。

Page を Snooze するには: 

1. Page をクリックしてサイドパネルを開きます。
1. [**Next Steps**](次のステップ)で、[**Snooze**](スヌーズ)の横にある矢印を選択してプリセットの期間を選ぶか、[**At a specific time**](特定の時刻)を選択して日時を指定します。

   {{< img src="incident_response/on-call/pages/on-call-snooze-page.png" alt="Snooze のドロップダウンを開いた On-Call Page のサイドパネル。10 分後、30 分後、1 時間後、4 時間後、12 時間後、または特定の時刻に現在のエスカレーションレベルへ再通知する選択肢が表示されています。" style="width:70%;" >}}

1. [**Snooze**]をクリックします。

**注**: Page の Snooze は Datadog モバイルアプリでも利用できます。

Page のステータスは、Snooze 中も `Triggered` のままです。Snooze 期間が終了すると、エスカレーションポリシーが再開し、現在のエスカレーションレベルに再度通知します。

### Page の再割り当て{#reassign-a-page}

Page が誤った担当者や Team にルーティングされた場合、または対応に適した別の担当者に対応を引き継ぐ必要がある場合は、Page を再割り当てします。Page を再割り当てしても、Page の履歴は保持されます。

Page を再割り当てするには: 

1. Page をクリックしてサイドパネルを開きます。
1. [**Next Steps**]で、[**Reassign**](再割り当て)を選択します。これにより、[**Reassign Page**](Page の再割り当て)モーダルが開きます。

   {{< img src="incident_response/on-call/pages/on-call-reassign-page.png" alt="Team または User への再割り当てを切り替えるトグル、Team 選択ドロップダウン、任意のコメント欄を備えた [Reassign Page] モーダル" style="width:60%;" >}}

1. 再割り当て先のユーザーまたは Team を選択します。
1. 必要に応じて、引き継ぎに関するコメントを追加します。
1. [**Reassign**]をクリックします。

新しい担当者に即座に通知されます。

**注**: 再割り当てできるのは、ステータスが `Triggered` または `Acknowledged` の Page のみです。

### Page の解決{#resolve-a-page}

根本的な問題に対処したら、Page を解決します。これにより Page がクローズされ、ステータスが `Resolved` に設定されます。

Page を解決するには: 

1. Page をクリックしてサイドパネルを開きます。
1. [**Next Steps**]で、[**Resolve**](解決)を選択します。

Page がモニターによってトリガーされた場合、復旧通知に On-Call Team へのメンションが含まれていれば、モニターの復旧時に Page は自動的に解決されます。詳細は [Page のトリガー](#trigger-a-page) を参照してください。

### Page からのインシデント宣言{#declare-an-incident-from-a-page}

Page にチーム間の調整、関係者との連絡、または正式な追跡が必要な場合は、Page をインシデントに昇格させます。これにより、Page の情報が事前入力されたインシデントが [インシデント管理][6] に作成されます。

インシデントを宣言するには: 

1. Page をクリックしてサイドパネルを開きます。
1. [**Next Steps**]で、[**Declare Incident**](インシデントを宣言)を選択します。
1. 必要に応じて、事前入力された詳細を確認し、調整します。

   {{< img src="incident_response/on-call/pages/on-call-declare-incident-demo.png" alt="Page のタイトルと概要が事前入力され、インシデントタイプ、重大度レベル、インシデントコマンダー、Team のフィールドがある [Declare Incident] モーダル" style="width:100%;" >}}

1. [**Declare Incident**]を選択して確定します。

インシデントの重大度レベルと対応者の役割については、[インシデント管理][6] を参照してください。

### コメントの追加{#add-a-comment}

Page のタイムラインは、Page がトリガーされた日時、通知を受けた担当者、エスカレーションの進行状況を記録するアクティビティログです。独自のコメントを追加して、他の対応者に状況を伝えることができます。

{{< img src="incident_response/on-call/pages/on-call-timeline-demo.png" alt="コメント入力欄と、Page のトリガー、送信された通知、確認などのイベントを時系列で示すログが表示された On-Call Page の Timeline セクション" style="width:60%;" >}}

コメントの用途: 
- 調査済みまたは除外した内容を記録する
- 別の対応者に引き継ぐ際に状況を説明する
- 対応に影響を与えた外部要因を記録する

コメントを追加するには、Page を開き、[**Timeline**](タイムライン)セクションにテキストを入力します。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/incident_response/on-call/teams
[2]: https://app.datadoghq.com/on-call/teams
[3]: /ja/incident_response/on-call/pages/live_call_routing
[4]: /ja/incident_response/on-call/routing_rules/#send-pages-to-slack-or-microsoft-teams
[5]: /ja/incident_response/incident_management/notification/#trigger-a-page-from-an-incident
[6]: /ja/incident_response/incident_management/
[7]: https://app.datadoghq.com/on-call/pages
[8]: /ja/monitors/notify/#renotify
[9]: /ja/integrations/microsoft-teams/