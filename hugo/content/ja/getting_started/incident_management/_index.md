---
description: 共同作業のワークフロー、タイムライン、ポストモーテムを使用して、宣言から解決まで問題を追跡し、情報を共有します。
further_reading:
- link: https://learn.datadoghq.com/courses/getting-started-incident-management
  tag: ラーニングセンター
  text: インシデント管理の開始方法
- link: https://www.youtube.com/watch?v=QIambwILy_M
  tag: 動画
  text: Datadog によるインシデント管理について
- link: /monitors/incident_management
  tag: ドキュメント
  text: インシデント管理
- link: https://dtdg.co/fe
  tag: 基礎トレーニング
  text: インシデント管理を改善するためのインタラクティブなセッションへの参加
- link: https://www.datadoghq.com/blog/incident-response-with-datadog/
  tag: ブログ
  text: Datadogによるインシデント管理
- link: /incident_response/incident_management/incident_settings
  tag: ドキュメント
  text: 通知ルール
- link: /integrations/slack/?tab=slackapplicationus#using-datadog-incidents
  tag: ドキュメント
  text: インシデントとSlackの連携
- link: https://www.datadoghq.com/blog/mobile-incident-management-datadog/
  tag: ブログ
  text: Datadog Mobile App を使用した外出先でのインシデントの管理と解決
- link: https://www.datadoghq.com/blog/incident-postmortem-process-best-practices/
  tag: ブログ
  text: インシデントのポストモーテムを作成するためのベストプラクティス
- link: https://www.datadoghq.com/blog/how-datadog-manages-incidents/
  tag: ブログ
  text: Datadogにおけるインシデント管理の方法
title: インシデント管理の開始方法
---
## 概要 {#overview}

Datadog Incident Management は、メトリクス、トレース、またはログで特定した問題を追跡し、その問題について情報を共有するためのものです。

このガイドでは、Datadog サイトを使用してインシデントを宣言し、調査と修復の進捗に合わせてインシデントを更新し、インシデントが解決した際にポストモーテムを生成する方法を説明します。この例では、[Slack統合][1]が有効になっていることを前提としています。

## 問題の検出からインシデントの解決までの流れ {#walking-through-an-incident-from-issue-detection-to-resolution}

### インシデントの宣言 {#declaring-an-incident}

**シナリオ：** モニターが多数のエラーについてアラートを発しており、複数のサービスで処理が遅くなっている可能性があります。顧客に影響が出ているかどうかは不明です。

このガイドでは、[Datadog Clipboard][2] を使用してインシデントを宣言する方法を説明します。Clipboard を使用すると、グラフ、モニター、ダッシュボード全体、[ノートブック][3] など、さまざまなソースから情報を収集できます。これにより、インシデントを宣言する際に可能な限り多くの情報を提供できるようになります。

1. Datadog で [{{< ui >}}Dashboard List{{< /ui >}}][15] に移動し、[{{< ui >}}System - Metrics{{< /ui >}}] を選択します。
2. いずれかのグラフにカーソルを合わせ、次のいずれかのコマンドを使用して Clipboard にコピーします: 
    - {{< ui >}}Ctrl{{< /ui >}}/{{< ui >}}Cmd{{< /ui >}} + {{< ui >}}C{{< /ui >}}
    - グラフ上の {{< ui >}}Export{{< /ui >}} アイコンをクリックし、[{{< ui >}}Copy{{< /ui >}}] を選択します。
3. 左側の Datadog メニューで、[{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}Monitors List{{< /ui >}}][16] に移動し、[{{< ui >}}[Auto] Clock in sync with NTP{{< /ui >}}] を選択します。
4. Clipboard を開きます: {{< ui >}}Ctrl{{< /ui >}}/{{< ui >}}Cmd{{< /ui >}} + {{< ui >}}Shift{{< /ui >}} + {{< ui >}}K{{< /ui >}}。
5. Clipboard で [{{< ui >}}Add current page{{< /ui >}}] をクリックし、モニターを Clipboard に追加します。
{{< img src="getting_started/incident_management/copy_to_clipboard.png" alt="Clipboard にコピー" responsive="true" style="width:100%;">}}
6. [{{< ui >}}Select All{{< /ui >}}] をクリックし、次に [{{< ui >}}Export items to…{{< /ui >}}] をクリックします。
7. [{{< ui >}}Declare Incident{{< /ui >}}] を選択します。
8. 何が起きているかを説明します: 
|                          |                                                                                                                                                                                                                                                                                                        |
|--------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| {{< ui >}}Title{{< /ui >}}                    | チームで定めたインシデントのタイトルの命名規則に従います。これは実際のインシデントではないため、テストインシデントであることが明確になるように `TEST` という単語を含めます。タイトルの例: `[TEST] My incident test`                                                                      |
| {{< ui >}}Severity Level{{< /ui >}}           | 顧客が影響を受けているかどうか、また関連サービスがどのように影響を受けているかが不明なため、[{{< ui >}}Unknown{{< /ui >}}] に設定します。各重大度レベルの意味についてはアプリ内の説明を参照し、チームのガイドラインに従います。                                                                               |
| {{< ui >}}Incident Commander{{< /ui >}}       | 担当者は自分のままにします。実際のインシデントでは、これはインシデント調査のリーダーに割り当てられます。インシデント調査の進行に伴い、あなたや他のメンバーがインシデントコマンダーの担当者を変更できます。                                                                                |
9. [{{< ui >}}Declare Incident{{< /ui >}}] をクリックしてインシデントを作成します。
   [グラフ][4]、[モニター][5]、または[インシデントAPI][6]からインシデントを宣言することもできます。APM(アプリケーションパフォーマンスモニタリング) ユーザーの場合、任意の APM グラフ上のインシデントアイコンをクリックしてインシデントを宣言できます。
Slack 連携の一環として、`/datadog incident` ショートカットを使用してインシデントを宣言し、タイトル、重大度、顧客への影響を設定することもできます。
10. インシデントのページで [{{< ui >}}Slack Channel{{< /ui >}}] をクリックすると、そのインシデントの Slack チャンネルに移動します。
   
新しいインシデントが発生すると、そのインシデント専用の Slack チャンネルが自動的に作成されるため、チームとのコミュニケーションを集約し、トラブルシューティングを開始できます。組織の Slack 連携がグローバルなインシデントチャンネルを更新するように設定されている場合、そのチャンネルが新しいインシデントの情報で更新されます。

Slack 連携が有効になっていない場合は、[{{< ui >}}Add Chat{{< /ui >}}] をクリックして、インシデントについて話し合うために使用しているチャットサービスへのリンクを追加します。

[{{< ui >}}Add Video Call{{< /ui >}}] をクリックして、インシデントについて話し合っている通話へのリンクを追加します。

### トラブルシューティングとインシデントの更新 {#troubleshooting-and-updating-the-incident}

Incident ページには、{{< ui >}}Overview{{< /ui >}}、{{< ui >}}Timeline{{< /ui >}}、{{< ui >}}Post-Incident{{< /ui >}}、{{< ui >}}Notifications{{< /ui >}} の 4 つの主要なセクションがあります。インシデントの進行に合わせてこれらのセクションを更新し、現在の状況を全員に知らせます。

#### 概要 {#overview-1}

**シナリオ:** 調査の結果、根本的な原因がホストのメモリ不足であることが判明しました。また、ごく一部のお客様が影響を受けており、ページの読み込みが遅くなっているとの報告も受けています。お客様からの最初の報告は15分前に届きました。これは SEV-3 インシデントです。

{{< ui >}}Overview{{< /ui >}} セクションでは、調査の進行に合わせて、インシデントのフィールドと顧客への影響を更新できます。

重大度レベルと根本原因を更新するには: 
1. [{{< ui >}}Severity{{< /ui >}}] ドロップダウンをクリックし、[{{< ui >}}SEV-3{{< /ui >}}] を選択します。
2. 最初にモニターから問題の通知を受けたため、[{{< ui >}}What happened{{< /ui >}}] の [{{< ui >}}Detection Method{{< /ui >}}] ドロップダウン ([Unknown](不明) が選択されています) で [{{< ui >}}Monitor{{< /ui >}}] を選択します。
1. [{{< ui >}}Why it happened{{< /ui >}}] フィールドに追加します: `TEST: Host is running out of memory.`
4. [{{< ui >}}Save{{< /ui >}}] をクリックしてプロパティを更新します。
    Slack から、`/datadog incident update` コマンドを使用して、進行中の問題のタイトル、重大度、またはステータスを更新することもできます。

顧客への影響を追加するには: 
1. [{{< ui >}}Impact{{< /ui >}}] セクションの [{{< ui >}}\+ Add{{< /ui >}}] をクリックします。
2. 最初のお客様からの報告が届いたのは 15 分前なので、タイムスタンプを 15 分前に変更します。
3. [説明] フィールドに追加します: `TEST: Some customers seeing pages loading slowly.`
4. [{{< ui >}}Save{{< /ui >}}] をクリックしてフィールドを更新します。{{< ui >}}Impact{{< /ui >}} セクションが更新され、顧客への影響がどれくらい続いているかが表示されます。{{< ui >}}Overview{{< /ui >}} ページで行われたすべての変更は、{{< ui >}}Timeline{{< /ui >}} に追加されます。

#### タイムライン {#timeline}

{{< ui >}}Timeline{{< /ui >}} には、インシデントのフィールドや情報への追加・変更が時系列で表示されます。

{{< img src="getting_started/incident_management/flag_event.png" alt="イベントにフラグを立てる" responsive="true" style="width:50%;">}}

1. [{{< ui >}}Timeline{{< /ui >}}] タブをクリックします。
2. [{{< ui >}}Impact added{{< /ui >}}] イベントを見つけ、フラグアイコンをクリックして [{{< ui >}}Important{{< /ui >}}] としてマークします。
3. タイムラインにメモを追加します: `I found the host causing the issue.`
4. 問題の原因となっているホストを実際に発見したのは 10 分前なので、メモのイベントにカーソルを合わせ、鉛筆アイコンをクリックしてメモのタイムスタンプを変更します。
5. メモを {{< ui >}}Important{{< /ui >}} としてフラグ付けします。
6. [{{< ui >}}Slack Channel{{< /ui >}}] をクリックして、インシデントの Slack チャンネルに戻ります。
7. チャンネルに `I am working on a fix.` というメッセージを投稿します。
8. メッセージのアクションコマンドアイコン (メッセージにカーソルを合わせると右側に表示される 3 つの点) をクリックします。
9. [{{< ui >}}Add to Incident{{< /ui >}}] を選択して、メッセージをタイムラインに送信します。

{{< img src="getting_started/incident_management/add_from_slack.png" alt="Slack から追加" responsive="true" style="width:40%;">}}

インシデントチャネル内の Slack コメントはすべてタイムラインに追加できるため、インシデントの調査や影響の軽減に関連する重要なコミュニケーションを集約できます。

#### インシデント後 {#post-incident}

**シナリオ:** この種の問題への対処方法を記載したノートブックがあり、問題の修正に必要なタスクも含まれています。

 [{{< ui >}}Post-Incident{{< /ui >}}] セクションでは、問題の調査やインシデント後の是正タスクに関するドキュメントやタスクを追跡できます。

1. [{{< ui >}}Post-Incident{{< /ui >}}] タブをクリックします。
2. [{{< ui >}}Documents{{< /ui >}}] ボックスのプラスアイコン `+` をクリックし、[Datadog ノートブック][7]へのリンクを追加します。[{{< ui >}}Documents{{< /ui >}}] セクションへのすべての更新は、[{{< ui >}}Incident Update{{< /ui >}}] タイプとしてタイムラインに追加されます。
3. [{{< ui >}}Incident Tasks{{< /ui >}}] ボックスにタスクの説明を入力してタスクを追加します。例: `Run the steps in the notebook.`
4. [{{< ui >}}Create Task{{< /ui >}}] をクリックします。
5. [{{< ui >}}Assign To{{< /ui >}}] をクリックし、タスクを自分に割り当てます。
6. [{{< ui >}}Set Due Date{{< /ui >}}] をクリックして、日付を今日に設定します。
    すべてのタスクの追加と変更は [{{< ui >}}Timeline{{< /ui >}}] に記録されます。
    [{{< ui >}}Post-Incident{{< /ui >}}] セクションにインシデント後のタスクを追加して、追跡することもできます。

#### 通知 {#notifications}

**シナリオ:** 問題の影響は緩和され、チームが状況を監視しています。インシデントのステータスは安定しています。

[{{< ui >}}Notifications{{< /ui >}}] セクションでは、インシデントのステータスに関する更新通知を送信できます。

1. [{{< ui >}}Overview{{< /ui >}}] セクションに戻ります。
2. ドロップダウンメニューでステータスを [{{< ui >}}ACTIVE{{< /ui >}}] から [{{< ui >}}STABLE{{< /ui >}}] に変更します。
4. [{{< ui >}}Notifications{{< /ui >}}] タブに移動します。
5. [{{< ui >}}New Notification{{< /ui >}}] をクリックします。
    デフォルトのメッセージには、件名にインシデントのタイトルが、本文にインシデントの現在のステータスに関する情報が含まれています。
    実際のインシデントでは、関係者に更新情報を送信します。この例では、自分にのみ通知を送信します。
6. [{{< ui >}}Recipients{{< /ui >}}] フィールドに自分を追加します。
7. [{{< ui >}}Send{{< /ui >}}] をクリックします。
    メッセージが記載されたメールが届くはずです。
    カスタマイズされた [メッセージテンプレート][8] を作成できます。[{{< ui >}}Category{{< /ui >}}] フィールドを使用してテンプレートをグループ化します。

### 解決とポストモーテム {#resolution-and-postmortem}

**シナリオ:** 問題が顧客に影響を与えなくなり、問題が解決されたことが確認されました。チームは、何が問題だったのかを振り返るためのポストモーテムを求めています。

1. [{{< ui >}}Overview{{< /ui >}}] セクションに移動します。
3. ステータスを [{{< ui >}}STABLE{{< /ui >}}] から [{{< ui >}}RESOLVED{{< /ui >}}] に変更して、インシデントを非アクティブにします。顧客への影響がもっと早く終了していた場合は、影響が終了した日時を変更することもできます。
7. インシデントのステータスを解決済みに設定すると、上部に [{{< ui >}}Generate Postmortem{{< /ui >}}] ボタンが表示されます。[{{< ui >}}Generate Postmortem{{< /ui >}}] をクリックします。
8. タイムラインセクションでは、[{{< ui >}}Important{{< /ui >}}] イベントのみがポストモーテムに追加されるように [{{< ui >}}Marked as Important{{< /ui >}}] を選択します。
9. [{{< ui >}}Generate{{< /ui >}}] をクリックします。

ポストモーテムには、調査および修復中に参照されたタイムラインイベントとリソースが含まれます。これにより、問題の原因と将来の防止策をレビューし、さらに文書化することが容易になります。詳細については、[Incident Postmortems][17] を参照してください。

問題の再発を防ぐために自分とチームが完了する必要のあるフォローアップタスクがある場合は、それらを追加して、インシデント後の [{{< ui >}}Incident Tasks{{< /ui >}}] セクションで追跡します。

{{< img src="getting_started/incident_management/generate_postmortem.png" alt="ポストモーテムの生成" responsive="true" style="width:80%;">}}
## インシデント管理ワークフローのカスタマイズ {#customizing-your-incident-management-workflow}

<!-- vale Datadog.words_case_insensitive = NO -->
カスタムステータスを設定するには、[ライフサイクル][9] を参照してください。
<!-- vale Datadog.words_case_insensitive = YES -->

各インシデントタイプの重大度レベルをカスタマイズしたり、関連する APM (アプリケーションパフォーマンスモニタリング) サービスやチームをインシデントに追加したりすることもできます。

インシデントの重大度レベルに基づいて、特定の担当者やサービスに自動的に通知する通知ルールを設定することもできます。詳細については、[インシデント設定][10] のドキュメントを参照してください。

インシデント管理をカスタマイズするには、[インシデント設定ページ][11] に移動します。左側の Datadog メニューから、[{{< ui >}}Monitors{{< /ui >}}] > [{{< ui >}}Incidents{{< /ui >}}] に移動します (インシデント管理のウェルカム画面が表示された場合は、[{{< ui >}}Get Started{{< /ui >}}] をクリックします)。次に、上部の [{{< ui >}}Settings{{< /ui >}}] をクリックします。

## モバイルでのインシデントの作成と管理 {#create-and-manage-incidents-on-mobile}

[Apple App Store][13] と [Google Play Store][14] で入手できる [Datadog Mobile App][12] では、Datadog アカウントでアクセスできるすべてのインシデントを作成、表示、検索、フィルタリングできます。ノートパソコンを開かずに迅速に対応し、解決できます。

また、インシデントの宣言や編集を行い、Slack や Zoom などとの連携を通じてチームと迅速に連絡を取ることもできます。

{{< img src="incident_response/incident_management/iOS_Incident_V2.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="Datadog Mobile App の 2 つのビュー: 各インシデントの概要を示すインシデント一覧と、1 件のインシデントの詳細を示すパネル">}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/integrations/slack/
[2]: /ja/dashboards/guide/datadog_clipboard
[3]: /ja/notebooks/#overview
[4]: /ja/incident_response/incident_management/#from-a-graph
[5]: /ja/incident_response/incident_management/#from-a-monitor
[6]: /ja/api/latest/incidents/#create-an-incident
[7]: https://app.datadoghq.com/notebook/list
[8]: https://app.datadoghq.com/incidents/settings#Messages
[9]: /ja/incident_response/incident_management/setup_and_configuration/information/#status-levels
[10]: /ja/incident_response/incident_management/incident_settings
[11]: https://app.datadoghq.com/incidents/settings
[12]: /ja/mobile/
[13]: https://apps.apple.com/app/datadog/id1391380318
[14]: https://play.google.com/store/apps/details?id=com.datadog.app
[15]: https://app.datadoghq.com/dashboard/lists
[16]: https://app.datadoghq.com/monitors/manage
[17]: /ja/incident_response/incident_management/post_incident/postmortems