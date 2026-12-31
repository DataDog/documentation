---
aliases:
- /ja/service_management/incident_management/integrations/slack/
- /ja/incident_response/incident_management/integrations/slack/
description: Datadog のインシデントを Slack から直接管理します。
further_reading:
- link: integrations/slack/
  tag: ドキュメント
  text: Slack インテグレーションのインストール
- link: https://www.datadoghq.com/blog/slack-incident-management/
  tag: ブログ
  text: Datadog の Slack インテグレーションでインシデントをシームレスに管理
- link: https://www.datadoghq.com/blog/datadog-incident-response-ai-features/
  tag: ブログ
  text: Datadog Incident Response で AI を活用して調査を加速
- link: https://app.datadoghq.com/integrations/slack
  tag: アプリ
  text: アプリ内の Slack インテグレーションタイル
title: Slack と Datadog Incident Management を統合
---
## 概要 {#overview}

Slack は、チームがリアルタイムでコミュニケーションをとるために広く利用されているメッセージングおよびコラボレーションプラットフォームです。Datadog の Slack インテグレーションは、インシデント対応ワークフローを Slack に直接接続するため、チームはチャット環境から離れることなくインシデントを宣言、管理、解決できます。

このインテグレーションを使用すると、以下のことが可能です。

- Datadog のインシデントを Slack から直接宣言することで、より迅速に対応できます。
- Datadog のインシデントが宣言された際に、コラボレーション用の Slack チャンネルを自動的に作成します。
- Slack でインシデント対応を実行します。例えば、オンコールチームへのページング、対応担当者の役割の割り当て、重大度の更新などが行えます。

Slack インテグレーションのドキュメントは、Incident Management で Slack を使用する一般的なライフサイクルに基づいて構成されています。

1. [**Slack のインストールと接続**](#setup): Slack ワークスペースと Datadog 間のインテグレーションをセットアップします。
2. [**インシデントの宣言**](#declaring-incidents-from-slack): Slack コマンドやメッセージアクションを使用してインシデントを開始する方法を学びます。
3. [**インシデントチャンネルからインシデントを管理する**](#incident-channels): 専用の Slack チャンネルで、コマンド、同期、自動化機能を使用します。
4. [**グローバル通知を設定する**](#global-slack-notifications): 自動更新により、組織全体に情報を共有します。
5. **[Slack 設定オプション](#additional-slack-configurations)および [Slack コマンド](#slack-incident-commands)**を参照: 詳細な設定オプションを確認し、利用可能な Slack コマンドの全リストを参照して、インシデント対応ワークフローを調整、効率化します。

## 前提条件 {#prerequisites}

適切な [OAuth スコープ][6]を指定して、[Slack インテグレーションタイル][1]からインテグレーションをインストールします。詳細については、[Slack インテグレーション][2]のドキュメントを参照してください。

インテグレーションをインストールしたら、[**Incidents** > **Settings** > **Integrations**][3](インシデント > 設定 > インテグレーション)に移動し、Incident Management の Slack 機能を有効にします。

## Slack からのインシデント宣言 {#declaring-incidents-from-slack}

Slack ワークスペースを Datadog 組織に接続すると、ワークスペース内のユーザーは Incident Management に関連する Slack ショートカットを使用できるようになります。

インシデントは、以下のスラッシュコマンドで宣言できます。

```
/datadog incident
```

Slack メッセージからインシデントを宣言するには、メッセージにカーソルを合わせ、[**More actions**](その他のアクション)(縦に並んだ 3 つの点)をクリックして、[**Declare incident**](インシデントを宣言)を選択します。Datadog は、インシデントが作成されたことを確認するメッセージを、元のメッセージのスレッドに投稿します。

デフォルトでは、Datadog 組織に接続されている Slack ユーザーのみがインシデントを宣言できます。Slack ユーザーは、`/datadog connect` を実行することで Datadog 組織に接続できます。

ワークスペース内のすべての Slack ユーザーがインシデントを宣言できるようにするには、Incident Management の設定で [**Allow Slack users to declare incidents without a connected Datadog account**](Datadog アカウントを接続していない Slack ユーザーによるインシデントの宣言を許可)を有効にします。

## インシデントチャンネル {#incident-channels}

Incident Management を設定すると、定義した基準を満たす各インシデントについて専用の Slack チャンネルを自動的に作成できます。これにより、対応担当者はインシデントチャンネルから直接 Slack でインシデントを管理できます。

インシデントチャンネルを使用するには、**[Incident Response > Incident Management > Settings > Integrations][3]** に移動し、[**Create Slack channels for incidents**](インシデント用の Slack チャンネルを作成)を有効にします。

定義した **チャンネル名テンプレート** によって、Datadog が作成するインシデントチャンネルの名前が決まります。詳細については、[チャンネル名テンプレートでのみ使用できる変数][7]を参照してください。


### メッセージの同期（Slackミラーリング） {#message-syncing-slack-mirroring}

自動チャンネル作成を有効にすると、インシデントの Slack チャンネルに投稿されたすべてのメッセージをインシデントのタイムラインに同期できます。

同期を有効にするには、Incident Management の設定で [**Mirror all Slack channel messages to the incident timeline**](Slack チャンネルのすべてのメッセージをインシデントのタイムラインにミラーリング)を有効にします。Datadog がメッセージを同期するために、メッセージの作成者が Datadog 組織に接続されている必要はありません。

代わりに選択したメッセージのみを同期するには、[[**Pin To Timeline**](タイムラインにピン留め)絵文字アクション](#emoji-quick-actions)を使用します。ミラーリングがオンの場合、すべてのメッセージがすでにタイムライン上にあるため、[Pin To Timeline] は使用できません。

<!-- vale Datadog.words_case_insensitive = NO -->
### 絵文字クイックアクション {#emoji-quick-actions}
<!-- vale Datadog.words_case_insensitive = YES -->

インシデント Slack チャンネルのメッセージに絵文字でリアクションすると、Slack を離れることなく、そのメッセージに対する操作を実行できます。Datadog は、処理中に 👀 で反応し、完了すると ✅ で反応します。

| デフォルトの絵文字 | アクション               | 説明                                                     |
|---------------|----------------------|-----------------------------------------------------------------|
| 🆘            | **[Page](ページング)**             | メッセージについてオンコール担当者を呼び出すためのフォームを開きます。   |
| 🔔            | **[Notify](通知)**           | メッセージについて関係者に通知するためのフォームを開きます。         |
| 🔜            | **[Follow-up](フォローアップ)**        | メッセージを基にフォローアップの下書きを作成し、承認または編集できるようにします。  |
| ‼️            | **[Mark Important](重要としてマーク)**   | メッセージを重要としてマークします。                                |
| 📌            | **[Pin To Timeline]**  | メッセージをインシデントのタイムラインに追加します。                      |

<!-- vale Datadog.words_case_insensitive = NO -->
インシデントタイプごとに絵文字アクションを設定するには、[**Incidents**] > [**Settings**] > [**Integrations**][3] > [**Slack Settings**](Slack の設定)に移動し、[**Emoji quick actions**](絵文字クイックアクション)を開きます。以下の操作が可能です。
<!-- vale Datadog.words_case_insensitive = YES -->

* 各アクションの有効化または無効化。[**Pin To Timeline**] を除き、すべてのアクションはデフォルトで有効になっています。
* アクションのデフォルトの絵文字を、標準の絵文字または Slack ワークスペースのカスタム絵文字に置き換えます。各絵文字は1つのアクションしかトリガーできず、👀と✅は予約されています。

#### ワークスペースのカスタム絵文字の使用 {#use-custom-workspace-emoji}

Slack ワークスペースからカスタム絵文字を選択するには、Datadog Slack アプリにワークスペースの絵文字を読み取る権限が必要です。まだ権限がない場合、設定ページには組み込みの絵文字と [**Reinstall the Slack app**](Slack アプリを再インストール)リンクのみが表示されます。アプリを再インストールして権限を付与してから、ピッカーで任意のカスタム絵文字を選択します。

アクションで使用されているカスタム絵文字がワークスペースから削除されると、設定ページでその旨が通知されます。保存する前に、別の絵文字を選択します。

アクションが無効な状態でそのアクションの絵文字でリアクションすると、Datadog はリアクションした本人にだけ見えるメッセージで返信します。そのメッセージには、アクションを有効にする方法が記載されています。

アクションを実行するには、リアクションを行うユーザーが Datadog 組織に接続されている **必要があります**。メッセージの作成者には必要ありません。

インシデント管理が従量課金制の組織の場合: 

* Datadog に同期されるメッセージを作成しても、当月の課金対象ユーザーには **なりません**。
* 同期されるメッセージをピン留めすると、**課金対象ユーザーになります**。

インシデント管理がシートベースの組織の場合: 

* Datadogがメッセージをインシデント管理に同期するために、シートは**必要ありません**。
* メッセージのピン留めを含む絵文字アクションをトリガーするには、シートが**必要です**。シートをお持ちでない場合は、Datadogからシートを取得するよう求められます。

### インシデントチャンネルでのSlackコマンド{#slack-commands-in-the-incident-channel}

インシデントSlackチャンネルでは、Slackコマンドを実行して、インシデントのステータスや重大度の変更、レスポンダーの役割の割り当て、オンコールチームへのページングなどを行うことができます。

Slackコマンドの全リストについては、[Slackコマンド](#slack-commands)を参照してください。

### ミーティングのトランスクライバーを再招待する {#re-inviting-a-meeting-transcriber}

Datadogトランスクライバーがリンクされたミーティングから退出した場合、ミーティングカードのスレッドに再招待を促すメッセージが表示されることがあります。[**Yes**](はい) を選択してトランスクライバーを再招待するか、[**No**](いいえ) を選択してプロンプトを閉じます。要件やその他のトランスクライバーの再招待方法については、[Datadogトランスクライバーを再招待する][8]を参照してください。

### その他のインシデントチャンネル設定オプション {#other-incident-channel-configuration-options}

インシデント管理における Slack のすべての設定オプションには、[[**Incidents**](インシデント) > [**Settings**](設定) > [**Integrations**](インテグレーション)][3] ページからアクセスできます。

| 機能                                                   | 説明とメモ                                                                                                                             |
|-----------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------|
| **インシデントのタイムラインメッセージをSlackにプッシュ**              | DatadogからSlackチャンネルへ、インシデントのタイムライン更新を自動的に送信します。<br><br>チャンネル参加者がDatadogの更新情報を常に把握できるようにします。|
| **重要なリンクをチャンネルのブックマークに追加**              | インシデント関連のリンクをSlackチャンネルのブックマークに追加します。<br><br>リソースに簡単にアクセスできるようにします。                                    |
| **チームメンバーを自動的に追加**                        | Datadogチームがインシデントに追加されると、そのメンバーがSlackチャンネルに追加されます。                                                      |
| **インシデントの更新をSlackチャンネルに送信**            | チャンネルのトピックを、インシデントのステータス、重大度、インシデントコマンダーの情報で更新します。                                                               |
| **ミーティング開始時にSlack通知を送信**       | ミーティングが開始されたときに、参加者と参加リンクをSlackチャンネルに通知します。<br><br>インシデント対応の通話に簡単に参加できるようにします。    |
| **インシデントSlackチャンネルでBits AIを有効化**           | Datadogのインシデントコンテキストを使用するAI機能を有効にします。<br><br>選択したSlackワークスペース内のすべてのインシデントタイプに適用されます。               |
| **解決後にSlackチャンネルを自動的にアーカイブ** | インシデントが解決されると、インシデントSlackチャンネルをアーカイブします。<br><br>チャンネルの整理に役立ちます。                                            |
| **インシデントSlackアクションをカスタマイズ**                       | 各ステータスのインシデントアクショントレイに表示されるアクションをカスタマイズします。<br><br>よく使うアクションを見つけやすくします。                     |

## インシデント更新用のグローバルチャンネル {#global-channel-for-incident-updates}

インシデント管理を設定して、インシデントに関する更新を特定のSlackチャンネルに自動的に投稿するようにできます。これを有効にするには: 

1. Datadogで、**[Incident Response > Incident Management > Settings > Integrations][3]**に移動します。
1. Slack セクションで、[**Send all incident updates to a global channel**](すべてのインシデント更新をグローバルチャンネルに送信) を有効にします。
1. インシデントの更新を投稿するSlackワークスペースとSlackチャンネルを選択します。

Datadogは、新しく宣言されたインシデントや、インシデントのステータス、重大度、インシデント・コマンダーの変更について、選択したチャンネルに自動的に通知します。

この機能は、内部的には組み込みの非表示の[インシデント通知ルール][5]です。メッセージやそのトリガーをカスタマイズしたい場合は、この機能を無効にして、独自の通知ルールを定義してください。

## Slackコマンド{#slack-commands}

Slackで`/dd`（または`/datadog`）と入力してコマンド・モーダルを開くか、`/dd help`と入力して利用可能なコマンドのリストを表示します。インシデント・コマンドについては、[Slack Actions][9]を参照してください。

### アクション・トレイ・ボタン{#action-tray-buttons}

Datadog は、ステータスが変更されるとインシデントの Slack チャンネルにアクショントレイを直接投稿するため、担当者はコマンドを入力せずに重大度やステータスの更新などの一般的なアクションを実行できます。Slackで`/dd shortcuts`と入力してアクション・トレイを開くこともできます。

アクション・トレイでは、以下のボタンを利用できます。インシデント・タイプは、これらのデフォルト・ボタンで初期化されます。各インシデント・ステータスに対して表示されるボタンとその順序をカスタマイズするには、**Incidents** > **Settings** > [**Integrations**][3] > **Slack Settings**に移動し、**Incident Slack Actions**を設定します。

| ボタン| 説明| アクティブ時のデフォルト| 安定時のデフォルト| 解決時のデフォルト|
|--------------------------------------|---------------------------------------------------------------------------|:---:|:---:|:---:|
| ⚙️ [**Edit Incident**                | ](インシデントの編集) ステータス、重大度、影響、その他すべての属性を更新します | {{< X >}} | {{< X >}} |   |
| 🧑‍🚒 [**Edit Responders**](担当者の編集) | 役割を割り当て、チームメンバーをインシデントに追加します | {{< X >}} |   |   |
| 🔍 [**View All Actions**](すべてのアクションを表示) | このインシデントで利用可能な Slack アクションの全リストを開きます | {{< X >}} | {{< X >}} | {{< X >}} |
| 🏠 [**View Web App**](Web アプリを表示) | Datadog Incident Management でインシデントを開きます | {{< X >}} | {{< X >}} | {{< X >}} |
| ☎️ [**Page On-Call**](オンコール担当者を呼び出す) | 使用するサービスを通じて、進行中のインシデントについてチームを呼び出します | {{< X >}} |   |   |
| 🔔 [**Notify**](通知) | メール、プッシュ通知、またはサービスを通じて関係者にインシデントを通知します |   | {{< X >}} | {{< X >}} |
| ▶️ [**Create/Join Zoom**](Zoom ミーティングを作成・参加) | 新しいミーティングを開始するか、既存のミーティングに参加します | {{< X >}} |   |   |
| ▶️ [**Create/Join Google Meet**](Google Meet ミーティングを作成・参加) | 新しいミーティングを開始するか、既存のミーティングに参加します | {{< X >}} |   |   |
| ▶️ [**Run Workflow**](ワークフローを実行) | インシデント用に定義済みのワークフローを選択して実行します | {{< X >}} |   |   |
| 🟨 [**Set to Stable**](安定状態に設定) | 影響を軽減した後、インシデントを安定状態に設定します | {{< X >}} |   |   |
| ✅ [**Resolve Incident**](インシデントを解決) | インシデントを解決済みにします |   | {{< X >}} |   |
| ✨ [**Investigate with Bits AI**](Bits AI で調査) | Bits AI を使用してインシデントを調査します | {{< X >}} |   |   |
| 📋 [**Create Follow-Up**](フォローアップの作成)             | インシデント対応中に特定されたフォローアップタスクを作成します            |   | {{< X >}} | {{< X >}} |
| 📋 [**List Follow-Ups**](フォローアップ一覧)              | インシデントのフォローアップタスクを表示および追跡します                           |   |   | {{< X >}} |
| 📝 [**Create/View Postmortem**](ポストモーテムの作成/表示)       | インシデントのポストモーテムを作成または表示します                            |   |   | {{< X >}} |

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/integrations/slack/
[2]: /ja/integrations/slack/?tab=datadogforslack
[3]: https://app.datadoghq.com/incidents/settings?section=integrations
[4]: /ja/integrations/jira/
[5]: /ja/incident_response/incident_management/setup_and_configuration/notification_rules/
[6]: /ja/integrations/slack/?tab=datadogforslack#permissions
[7]: /ja/incident_response/incident_management/setup_and_configuration/variables/#variables-available-only-in-channel-name-templates
[8]: /ja/incident_response/incident_management/investigate/meeting_summaries_and_transcripts/#re-invite-the-datadog-transcriber