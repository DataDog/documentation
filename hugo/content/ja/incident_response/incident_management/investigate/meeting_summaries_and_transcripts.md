---
description: AI によるミーティングの要約を確認し、ライブミーティングの文字起こしを閲覧し、インシデント発生時に Datadog Transcriber
  を再招待します。
further_reading:
- link: /incident_response/incident_management/investigate/incident_ai
  tag: ドキュメント
  text: Incident AI の概要
- link: /incident_response/incident_management/investigate/timeline
  tag: ドキュメント
  text: インシデントタイムラインの概要
title: ミーティングの要約と文字起こし
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">選択した Datadog サイトでは、ミーティングの要約とライブミーティングの文字起こしを利用できません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Incident AI は、[Zoom][1]、[Google Meet][2]、[Microsoft Teams][3] の 3 つのミーティングプラットフォームをサポートしています。これらのプラットフォームでのインシデントミーティングでは、Incident AI は会話を要約し、文字起こしできます。

- **ミーティングの要約**: AI が生成した通話の要約で、インシデントタイムラインとチャットチャンネルに投稿されます。要約はミーティング中に定期的に投稿され、終了時にも再度投稿されます。
- **ライブミーティングの文字起こし**: 通話の未編集の文字起こしで、ミーティング中に更新される Datadog ノートブックに保存されます。文字起こしは対応者に会話の記録を提供し、Incident AI は調査中にその記録を使用できます。

{{< img src="/incident_response/incident_management/investigate/meeting_summaries_transcripts.png" alt="[Generate AI meeting summaries](AI ミーティングの要約を生成) と [Generate meeting transcripts](ミーティングの文字起こしを生成) のトグルをオンにした Zoom インテグレーションの設定。" caption="Zoom のミーティングの要約と文字起こしの設定。Google Meet と Microsoft Teams も同じ設定を使用します。" style="width:100%;" >}}

ライブミーティングの文字起こしは、ミーティングの要約に追加できるオプション機能です。いずれかの機能を設定するには、使用するミーティングプラットフォームのインテグレーションページを参照します。

設定の変更は、保存後に開始される録画にのみ適用されます。進行中の録画には影響せず、過去の録画に対してノートブックを作成することもありません。[**Generate meeting transcripts**] をオフにしても、ミーティングの要約は有効のままです。[**Generate AI meeting summaries**] をオフにすると、[**Generate meeting transcripts**] もオフになります。

どちらの機能も Datadog Transcriber を使用します。インシデントに紐づくミーティングが始まると、Datadog Transcriber はそのミーティングへの参加を試みます。参加には 10〜30 秒かかる場合があります。ミーティングにロビーまたは待機室がある場合、文字起こしを開始するには、参加者が Datadog Transcriber の入室を許可する必要があります。デフォルトでは、Incident AI はプライベートインシデントのミーティングを要約しません。

## ミーティングの要約 {#meeting-summaries}

Datadog Transcriber が参加すると、ミーティング中に次の場所へ定期的にライブ要約を投稿します。

- **インシデントタイムライン**上の [**Meeting Summary**](ミーティングの要約) エントリ。
- **インシデントチャットチャンネル**のミーティングカードのスレッドと、チャンネルへのメッセージ。

ミーティングが終了すると、Datadog Transcriber は最終的な要約を同じ場所に投稿します。

要約が投稿された後、承認、テキストの編集、または拒否を行うことができます。これらの操作は Datadog のインシデントタイムラインから実行できます。要約がインシデントチャットチャンネルにも投稿されている場合は、そこからも実行できます。

インシデントタイムラインから要約を確認するには:

1. Datadog でインシデントを開き、タイムライン上の [**Meeting Summary**] エントリを探します。
2. チェックマークアイコンをクリックして要約を承認するか、鉛筆アイコンをクリックしてテキストを編集するか、拒否アイコンをクリックしてタイムラインから削除します。

ユーザーが要約を承認または編集すると、Datadog は操作したユーザーを記録します。要約を編集すると承認できなくなり、編集後のバージョンが優先されます。要約を拒否すると、全員のインシデントタイムラインから削除され、接続されているチャットチャンネルではその内容が非表示になります。拒否すると元に戻せないため、Datadog は拒否前に確認を求めます。

要約がインシデントチャットチャンネルに投稿されている場合は、メッセージの [**Approve**](承認)、[**Edit**](編集)、または [**Reject summary**](要約を拒否) ボタンを使用します。

## ライブミーティングの文字起こし {#live-meeting-transcripts}

ライブミーティングの文字起こしでは、インシデントミーティングの会話を Datadog ノートブックに保存し、話者名とユーザーのタイムゾーンでのタイムスタンプを記録します。ノートブックはミーティング中に更新され、終了後も利用できます。

### 文字起こしの閲覧 {#view-a-transcript}

録音が始まったら、次のいずれかの場所から文字起こしのノートブックを開きます。

- インシデントタイムライン上の [**Meeting Transcript**](ミーティングの文字起こし) エントリ。
- リンクされたミーティングの [**View Transcript**](文字起こしを表示) アクション。
- インシデントの Slack チャンネルにあるミーティングカードのスレッド内の文字起こしへのリンク。

ノートブックには、インシデントカード、ミーティングへの参加リンク、録音セッションごとのセクションが含まれます。Datadog Transcriber が録音中に収録した発話のみが含まれます。

録音が終了すると、Datadog は文字起こしを確定し、タイムラインエントリのステータスが [**LIVE**](ライブ) から [**ENDED**](終了) に変わります。Datadog Transcriber を再招待すると、Datadog は同じノートブックにセッションを追加し、ミーティングのタイムラインエントリを再利用します。以前のセッションは保持されます。

### 文字起こしのノートブックへのアクセス {#transcript-notebook-access}

Datadog は、インシデントの公開範囲と対応者リストに基づいて文字起こしのノートブックへのアクセス権を設定し、いずれかが変わるとアクセス権を更新します。例えば、組織全体に公開されていたインシデントが非公開になった場合、アクセス権はインシデント対応者に限定されます。インシデントへのアクセス権を失った対応者は、機密情報が含まれる可能性のある文字起こしへのアクセス権も失います。

次の表は、文字起こしのノートブックにアクセスできるユーザーを示しています。

| インシデントの公開範囲 | 録音中 | すべての録音の終了後 |
| --- | --- | --- |
| 組織全体に公開 | 組織のメンバーには [Viewer](閲覧者) アクセス権が付与されます。| 組織のメンバーには [Editor](編集者) アクセス権が付与されます。|
| 非公開 | インシデント対応者には [Viewer] アクセス権が付与されます。| インシデント対応者には [Editor] アクセス権が付与されます。|

Datadog Transcriber を再招待すると、録音が終了するまでノートブックのアクセス権は [Viewer] に戻ります。アクセス権の更新が反映されるまで時間がかかる場合があります。

## 保持と削除 {#retention-and-deletion}

<div class="alert alert-info">ミーティングの要約が有効な場合、Datadog の <a href="https://www.datadoghq.com/legal/subprocessors/">サブプロセッサ</a> がミーティングの音声を録音し、文字起こしします。7 日間の保持期間が経過すると、サブプロセッサは保持しているデータを自動的に削除します。この保持期間はライブミーティングの文字起こしには適用されず、文字起こしは Datadog ノートブックが存在する限り、そのノートブックに保持されます。</div>

ミーティングの要約と文字起こしを削除するには:

- **ミーティングの要約**: 要約を拒否します。手順については、[ミーティングの要約](#meeting-summaries) セクションを参照します。
- **ライブミーティングの文字起こし**: 文字起こしのノートブックを削除するか、関連する文字起こしのノートブックも削除されるインシデントを削除します。

**注**: 録音中にノートブックを削除すると、そのノートブックの更新が止まり、Datadog はその録音用のノートブックを再作成しません。Datadog Transcriber は会議に残ります。

## Datadog Transcriber を再招待する {#re-invite-the-datadog-transcriber}

再招待にはインシデントの編集権限と、シートベースの課金を採用している組織では [Incident Management または Incident Response のシート][4] が必要です。再招待しても、プライベートインシデントがデフォルトで除外されることを含め、要約を妨げる条件は変わりません。

Datadog Transcriber が会議から退出した場合は、要約と文字起こしを再開するため、同じリンク先の会議に再招待します: 

1. Datadog でインシデントを開きます。
2. インシデントヘッダーで、リンクされた会議のメニューを開きます。
3. 会議の横にある **[Add Transcriber](トランスクライバーを追加)** (ロボットアイコン) をクリックします。
4. 必要に応じて、会議のロビーまたは待機室で Datadog Transcriber の入室を許可し、文字起こしを開始できるようにします。

ロボットアイコンは、文字起こしツールが会議に参加しようとしているか、すでに参加しているかを示します。文字起こしツールを追加できない場合は、アイコンにカーソルを合わせて理由を確認します。

文字起こしツールが退出した後、インシデントの Slack または Microsoft Teams の会議カードスレッドに再招待のプロンプトが表示されることもあります。これは、入室許可や参加者を待っている間にタイムアウトした後、全員が会議から退出した後、または誰かが文字起こしツールを削除した後に発生する可能性があります。**[Yes](はい)** を選択して文字起こしツールを再招待するか、**[No](いいえ)** を選択してプロンプトを閉じます。

## あわせて読みたい記事 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/incident_response/incident_management/setup_and_configuration/integrations/zoom_integration/#meeting-summaries
[2]: /ja/incident_response/incident_management/setup_and_configuration/integrations/google_meet/#meeting-summaries
[3]: /ja/incident_response/incident_management/setup_and_configuration/integrations/microsoft_teams/#meeting-summaries
[4]: /ja/account_management/billing/incident_response/#allocate-seats