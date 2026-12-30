---
description: 訪問者がメール、Slack、Microsoft Teams、webhook、または RSS や Atom フィードでステータスページの更新を購読できるようにし、購読者を管理します。
further_reading:
- link: /incident_response/status_pages/
  tag: ドキュメント
  text: Datadog Status Pages
- link: /events/
  tag: ドキュメント
  text: イベント管理
- link: /incident_response/on-call/
  tag: ドキュメント
  text: Datadog On-Call
title: 購読
---
ステータスページの訪問者は、メール、Slack、Microsoft Teams、webhook、または RSS や Atom フィードで更新を購読できます。各購読タイプは、ステータスページごとに個別にオンまたはオフに切り替えられます。[**Notify subscribers**](購読者に通知) を有効にして告知や予定されたメンテナンスが公開されると、メール、Slack、Microsoft Teams、webhook の購読者は、フォローしているコンポーネントの更新を受け取ります。

複数の購読タイプが有効になっている場合、公開ページで [**Subscribe**](購読) をクリックすると、有効なタイプごとにタブが表示されたモーダルが開きます。

## メール購読 {#email-subscriptions}

ステータスページでのメール購読は**ダブルオプトイン**です。購読のためにメールアドレスを入力すると、ユーザーに確認メールが送信され、確認リンクをクリックして購読を有効にする必要があります。このプロセス中に、ユーザーはステータスページ全体の通知を受け取るか、監視したい特定のコンポーネントを選択するかを選ぶことができます。通知内のタイムスタンプの表示に使用するタイムゾーンを設定できます。ユーザーは、通知メールに含まれる購読管理リンクから、いつでも設定を管理し、購読を更新できます。

**内部**ステータスページの場合、購読プロセスは同じですが、ユーザーは同じ Datadog 組織にログインして購読を確認し、通知を受け取る必要があります。

**プライベート**ステータスページの場合、訪問者はページのメールルールに一致するメールアドレスでのみ購読できます。

{{< img src="/incident_response/status_pages/status_pages_subscription_1.png" alt="フィールドが入力されたステータスページ購読モーダルのスクリーンショット" style="width:70%;" >}}

### メール購読の有効化 {#enable-email-subscriptions}

メール購読は、次の2つの設定で管理します。

[- **Notify subscribers**]: 新しい更新が公開されたときに、すべての購読者にメールを送信します。無効にしても、告知は Slack や Microsoft Teams など、他の購読タイプには送信されます。
[- **Show subscribe option to visitors**](訪問者に購読オプションを表示): 公開ページに [**Subscribe**] オプションを追加します。

1. ステータスページから [**Settings**](設定) をクリックし、[**Subscriptions**](購読) の下にある [**Email**](メール) を選択します。
2. [**Notify subscribers**] を有効にします。
3. (オプション) [**Show subscribe option to visitors**] を有効にします。このオプションには [**Notify subscribers**] が必要です。
4. (オプション) [**Email Header Image**](メールヘッダー画像) で、通知メールの上部に表示する画像をアップロードします。

{{< img src="incident_response/status_pages/status_pages_enable_email.png" alt="[Notify subscribers] と [Show subscribe option to visitors] の切り替えスイッチが表示された、ステータスページのメール購読設定のスクリーンショット" style="width:80%;" >}}

別のステータスページから移行する場合や、ページを廃止する場合、特定の対象者にのみ更新を配信する場合などは、[**Show subscribe option to visitors**] をオフにして、更新を受け取るユーザーを制御します。管理者は引き続き[購読者の追加やインポート](#add-or-import-subscribers)を行うことができ、既存の購読者は通知を受け取り続けます。

### 購読者の追加またはインポート{#add-or-import-subscribers}

ページを公開する前や [**Notify subscribers**] を有効にする前に、購読者を追加またはインポートできます。

1. ステータスページから [**Settings**] をクリックし、[**Subscriptions**] の下にある [**Email**] を選択します。
2. [**Email Subscribers**](メール購読者) で、次のいずれかを行います。
   - 購読者を 1 人追加するには、[**Add Subscriber**](購読者を追加) をクリックし、メールアドレスを入力します。
   - リストをインポートするには、[**Import Subscribers**](購読者をインポート) をクリックし、1 行に 1 つのメールアドレスを記載した `.txt` ファイルをアップロードします。一度に最大1,000人の購読者をインポートできます。

新しい購読者は、通知を受け取る前にメールアドレスを確認する必要があります。

- **公開ページ**: Datadog は確認メールをすぐに送信します。
- **未公開ページ**: 購読者は **保留中**として保存されます。Datadog は、[ページを公開][2]したときに確認メールを送信します。

ページを非公開にしても、既存の購読者には影響しません。

### カスタムメール送信者ドメインの設定 {#configure-a-custom-email-sender-domain}

デフォルトでは、ステータスページの購読メールは Datadog のメールアドレスから送信されます。独自のドメインから通知を送信するには、[Organization Settings](組織設定) でカスタム SMTP (Simple Mail Transfer Protocol) サーバーを設定します。

<div class="alert alert-danger">その <code>org_management</code> 権限は、[Organization Settings] に SMTP サーバーを追加するために必要です。その <code>status_pages_settings_write</code> 権限は、ステータスページのメール送信者ドメインを選択するために必要です。</div>

1. ステータスページから [**Settings**] をクリックし、[**Subscriptions**] の下にある [**Email**] を選択します。
2. [**Email Sender Domain**](メール送信者ドメイン) で、[**Organization Settings**] をクリックします。
3. [Organization Settings] で、[SMTP サーバーを追加して検証][1]します。
4. ステータスページの [**Settings**] に戻り、[**Subscriptions**] の下にある [**Email**] を選択して、メール送信者ドメインとして SMTP サーバーを選択します。

<div class="alert alert-info">
選択した SMTP サーバーが機能しない場合、通知は [<strong>Datadog Default</strong>](Datadog のデフォルト) を通じて購読者に送信されます (<code>no-reply@dtdg.co</code>).
</div>

## Slack 購読 {#slack-subscriptions}

訪問者は、**Datadog Status Pages** Slack アプリを通じてステータスページの更新を購読できます。[**Notify subscribers**] を有効にして告知または予定されたメンテナンスが公開されると、アプリはページ名と Slack アプリのアイコンを送信者として使用し、購読している各チャンネルに、そのチャンネルがフォローしているコンポーネントの更新を投稿します。

### Slack 購読の有効化 {#enable-slack-subscriptions}

1. ステータスページから [**Settings**] をクリックし、[**Subscriptions**] の下にある [**Slack**](Slack) を選択します。
2. [**Slack subscriptions**](Slack 購読) を有効にします。
3. (オプション) [**Slack App Icon**](Slack アプリのアイコン) で、Slack の通知に送信者のアバターとして表示する画像をアップロードします。

{{< img src="incident_response/status_pages/status_pages_enable_slack.png" alt="[Enable Slack subscriptions](Slack 購読を有効にする) の切り替えスイッチと [Slack App Icon] のアップロード欄が表示されたステータスページ設定" style="width:80%;" >}}

公開ページで [**Subscribe**] をクリックすると、有効な購読タイプごとのタブが表示されたモーダルが開きます。

### Slack で購読 {#subscribe-in-slack}

Slack 購読が有効な公開ページで、次の操作を行います。

1. [**Subscribe**] をクリックし、[**Slack**] タブを開きます。
1. (オプション) [**Subscribe to specific services**](特定のサービスを購読) を選択して個別のコンポーネントを指定するか、選択せずにページ全体をフォローします。
1. [**Subscribe via Slack**](Slack で登録) をクリックします。
   {{< img src="incident_response/status_pages/status_pages_slack_subscription_modal.png" alt="[Slack] タブが選択され、[Subscribe via Slack] ボタンが表示されている [Subscribe to Updates](更新を購読) モーダル" style="width:70%;" >}}
1. **Datadog Status Pages** アプリをワークスペースで承認し、更新を受け取るチャンネルを選択します。
   {{< img src="incident_response/status_pages/status_pages_slack_oauth.png" alt="Datadog Status Pages アプリにワークスペースとチャンネルへのアクセス権を付与する Slack 承認画面" style="width:70%;" >}}

登録後、選択したチャンネルに登録を確認するウェルカムメッセージが送信されます。

**プライベートチャンネル**: 登録後、ユーザーには Slack アプリの [**Messages**](メッセージ) タブで、**Datadog Status Pages** ボットをチャンネルに招待するよう促すメッセージが届きます。更新を投稿するには、事前にボットを招待する必要があります。ダイレクトメッセージ(DM) チャンネルはサポートされていません。**内部**ステータスページに登録するには、ユーザーは同じ Datadog 組織にログインしている必要があります。

### 登録の管理 {#manage-subscriptions}

登録者は、Slack 通知内の [**Manage Preferences**](設定の管理) リンクから、いつでもフォローするコンポーネントを変更したり、登録を解除したりできます。

ステータスページの所有者は、登録済みの Slack ワークスペースとチャンネルが一覧表示されるステータスページ設定で登録者を確認できます。ワークスペースを削除すると、そのワークスペースのすべてのチャンネルについて、ページの更新通知の登録が解除されます。

## Microsoft Teams サブスクリプション {#microsoft-teams-subscriptions}

訪問者は、Teams ワークフローを通じて、Microsoft Teams チャンネルをステータスページの更新に登録できます。[**Notify subscribers**](登録者に通知) を有効にして通知や予定メンテナンスが公開されると、Datadog は、登録済みの各チャンネルがフォローしているコンポーネントについて、そのチャンネルにアダプティブカードを投稿します。

### Microsoft Teams サブスクリプションの有効化 {#enable-microsoft-teams-subscriptions}

1. ステータスページで [**Settings**](設定) をクリックし、[**Subscriptions**](サブスクリプション) の [**Microsoft Teams**] を選択します。
1. [**Enable Microsoft Teams subscriptions**](Microsoft Teams サブスクリプションの有効化) トグルをオンにします。
1. [**Save**](保存) をクリックします。

{{< img src="incident_response/status_pages/status_pages_enable_microsoft_teams.png" alt="[Enable Microsoft Teams subscriptions] トグルが表示されているステータスページ設定" style="width:80%;" >}}

公開ページで [**Subscribe**](登録) をクリックすると、有効な各登録タイプのタブが表示されたモーダルが開きます。[**Enable Microsoft Teams subscriptions**] をオフにすると、[**Microsoft Teams**] タブが削除され、Microsoft Teams への通知送信が停止されます。

### Microsoft Teams で登録 {#subscribe-in-microsoft-teams}

Microsoft Teams サブスクリプションでは、更新を受信するチャンネルのワークフロー Webhook URL を使用します。まず、Microsoft Teams で URL を作成します:

1. Microsoft Teams で、更新を受信するチャンネルを開きます。
1. チャンネルの [**More options**](その他のオプション) (`...`) メニューをクリックし、[**Workflows**](ワークフロー) を選択して、チャンネル名にちなんだ [**Send webhook alerts to**] テンプレートを検索します(例: [**Send webhook alerts to devops**])。
1. チームとチャンネルを選択し、画面の指示に従ってワークフローを作成してから、Webhook URL をコピーします。
   {{< img src="incident_response/status_pages/status_pages_microsoft_teams_workflow_config.png" alt="チームとチャンネルのフィールドがある Microsoft Teams の [Send webhook alerts] ワークフロー設定" style="width:80%;" >}}

次に、Microsoft Teams サブスクリプションが有効になっている公開ページで、以下の操作を行います。

1. [**Subscribe**] をクリックし、[**Microsoft Teams**] タブを開きます。
1. [**Microsoft Teams URL**] フィールドに、ワークフローの Webhook URL を貼り付けます。例: 

   ```text
   https://default0a1b2c3d4e5f.0a.environment.api.powerplatform.com:443/powerautomate/automations/direct/cu/01/workflows/0123456789abcdef0123456789abcdef/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=EXAMPLE_SIGNATURE
   ```

1. (任意) [**Subscribe to specific services**](特定のサービスに登録) を選択して個々のコンポーネントを選ぶか、選択しないままにしてページ全体をフォローします。
1. [**Subscribe**] をクリックします。
   {{< img src="incident_response/status_pages/status_pages_microsoft_teams_subscription_modal.png" alt="[Microsoft Teams] タブが選択され、[Microsoft Teams URL] フィールドと [Subscribe] ボタンがある [Subscribe to Updates] モーダル" style="width:70%;" >}}

登録後、確認メッセージが表示されます。

URL は HTTPS を使用し、ホストが `.logic.azure.com` または `.environment.api.powerplatform.com` で終わる Power Automate ワークフロー URL である必要があります。URL が有効になるまで、[**Subscribe**] ボタンは無効のままです。同じ URL を同じページに登録できるのは 1 回だけです。**内部**ステータスページに登録するには、ユーザーは同じ Datadog 組織にログインしている必要があります。

### 通知{#notifications}

各 Microsoft Teams 通知は、以下を含むアダプティブカードです。

- ページ名と、ステータスページ上の通知にリンクされた通知タイトルに続き、イベントの種類が表示されます: [**New Degradation**](新たな障害)、[**Degradation Updated**](障害の更新)、[**Scheduled Maintenance**](予定されたメンテナンス)、[**Maintenance Schedule Changed**](メンテナンス予定の変更)、[**Maintenance Canceled**](メンテナンスの中止)、または [**Maintenance Updated**](メンテナンスの更新)。
- 更新のメッセージ（ある場合）。
- 通知の [**Status**](ステータス)。メンテナンス期間の場合、カードには [**Start**](開始) と [**End**](終了) の時刻が表示され、期間が再スケジュールされた場合は変更前の時刻も表示されます。
- [**Components Impacted**](影響を受けるコンポーネント) のリスト。各コンポーネントのステータスが表示されますが、予定されたメンテナンスの通知ではコンポーネント名のみが表示されます。長いリストは [**+N more**](ほか N 件) という行で省略されます。
[- **Manage subscription**] ボタンと [**Unsubscribe**](登録解除) ボタン。

[**Active**](有効) なサブスクリプションのみが通知を受け取ります。

### サブスクリプションの管理 {#manage-subscriptions-1}

登録者は、通知内の [**Manage subscription**] ボタンと [**Unsubscribe**] ボタンを使用して、いつでもフォローするコンポーネントを変更したり、登録を解除したりできます。

ステータスページの所有者は、ステータスページの設定で登録者を確認できます。公開ページでは、[**Microsoft Teams Subscribers**](Microsoft Teams の登録者) リストに各登録の URL、コンポーネント、登録日、ステータスが表示され、ステータスで絞り込めます。省略表示された URL にカーソルを合わせると、完全な値が表示されます。登録者を削除するには、1 つ以上の行を選択し、[**Unsubscribe**] をクリックします。

Datadog が更新を配信している間、その登録のステータスは [**Active**] です。ワークフローが削除または無効化されたなどの理由で Datadog が URL に更新を配信できない場合、登録のステータスは [**Undeliverable**](配信不能) になり、更新を受信しなくなります。更新を再開するには、リストから登録を削除し、機能する URL で再度登録します。

## Webhook サブスクリプション {#webhook-subscriptions}

訪問者は、独自のツールや Datadog Event Management に更新を取り込むためなどに、HTTPS エンドポイントをステータスページの更新に登録できます([Datadog に更新を送信](#send-updates-to-datadog)を参照)。Datadogは、フォローしているコンポーネントの更新ごとに、JSON `POST` リクエストをエンドポイントに送信します。

### Webhook サブスクリプションを有効にする {#enable-webhook-subscriptions}

1. ステータスページで [**Settings**](設定) をクリックし、[**Subscriptions**](サブスクリプション) の下にある [**Webhook**] を選択します。
1. [**Enable webhook subscriptions**](Webhook サブスクリプションを有効にする) トグルをオンにします。
1. [**Save**](保存) をクリックします。

### Webhook でサブスクライブする {#subscribe-with-a-webhook}

Webhook サブスクリプションが有効な公開ページで: 

1. [**Subscribe**](サブスクライブ) をクリックし、[**Webhook**] タブを開きます。
1. [**Webhook URL**](Webhook URL) にエンドポイント URL を入力します。HTTPS を使用し、公開アドレスに解決される必要があります。
1. [**Email Address**](メールアドレス) に、サブスクリプションの確認と、更新を配信できない場合のアラート受信に使用するメールアドレスを入力します。**private** ステータスページでは、メールアドレスがページのメールルールに一致する必要があります。
1. (任意) 個別のコンポーネントを選ぶには [**Subscribe to specific services**](特定のサービスをサブスクライブ) を選択し、ページ全体をフォローするには選択せずにおきます。
1. [**Subscribe**] をクリックし、入力したメールアドレスに送信された確認リンクをクリックします。サブスクリプションが確認されると、更新が開始されます。

1 つの URL で同じページをサブスクライブできるのは 1 回だけです。Microsoft Teams のワークフロー URL は受け付けられません。代わりに [Microsoft Teams subscriptions](#microsoft-teams-subscriptions) を使用します。**internal** ステータスページをサブスクライブするには、ユーザーは同じ Datadog 組織にログインしている必要があります。

### Datadog に更新を送信する {#send-updates-to-datadog}

[Event Management][4] でステータスページの機能低下やメンテナンスを追跡するには、Event Management の取り込み URL を指す Webhook を使ってページをサブスクライブします。Webhook サブスクリプションが有効なステータスページなら、他の組織がホストするページもサブスクライブできます。イベントは、URL 内の API キーを所有する組織に送信されます。

この URL を [**Webhook URL**] として使用します: 

```text
https://event-management-intake.<DATADOG_SITE>/api/v2/events/webhook?dd-api-key=<DATADOG_API_KEY>&integration_id=status-pages
```

- `<DATADOG_SITE>`: [Datadog サイト][5](例: `datadoghq.com`)。
- `<DATADOG_API_KEY>`: イベントを受信する Datadog 組織の [API キー][6]。キーが取り消されると配信に失敗し、3 回連続で失敗するとサブスクリプションは [**Undeliverable**](配信不能) とマークされます([Delivery and retries](#delivery-and-retries) を参照)。

[Datadog On-Call][7] Team に Page を送信するには、URL に `&oncall_team=<TEAM_HANDLE>` を追加します。この `<TEAM_HANDLE>` は Team のハンドルです。`error` または `warn` ステータスのイベントは Team に Page を送信します。解決済みの機能低下や、どの段階の予定メンテナンスでも、`ok` ステータスのイベントは Page を送信せず、同じ通知に対する Team の未解決の Page を解決済みにします。Page を Team が所有するコンポーネントに限定するには、[**Subscribe to specific services**] を選択します。

`source:status_pages` が設定されたイベントは、各更新から数分以内に [Event Explorer][8] に表示されます。セットアップを確認するには、専用のテスト用ステータスページで [**Notify subscribers**](購読者に通知) を有効にして、テスト通知を公開します。公開中のページでは、テスト通知はメール、Slack、Microsoft Teams、Webhook のすべての購読者に届きます。

各イベント: 

- 通知タイトルをイベントタイトルとして、更新メッセージをイベントメッセージとして使用します。
- ステータスページの通知にリンクします。
- 影響を受ける各コンポーネントに対して`status_page_id`、`status_page_notice_id`、`status_page_notice_type`、および`status_page_component:<COMPONENT_NAME>`のタグが付けられます。
- 同じ通知に対する他のイベントと集約キーを共有するため、Event Management はその通知のすべての更新をまとめてグループ化します。

イベントのステータスは更新によって異なります: 

| 更新 | イベントステータス |
| ------ | ------------ |
| `partial_outage` または `major_outage` | `error` | のコンポーネントを含む機能低下
| リストされているすべてのコンポーネントが `operational` | `ok` | である機能低下の更新
| その他の未解決の機能低下(例: コンポーネントが `degraded` のみのもの、またはすべてのコンポーネントが `operational` | `warn` | である新しいもの)
| 解決済みの機能低下 | `ok` |
| 予定メンテナンス（あらゆる段階） | `ok` |

### Webhook ペイロード {#webhook-payload}

例えば、新しい機能低下では以下が送信されます: 

```json
{
  "event_type": "degradation.created",
  "event_timestamp": "2026-10-19T14:05:00Z",
  "page": {
    "id": "7c1f0e52-3b4a-4d8e-9a61-2f5d8b0c4e17",
    "name": "Acme Status",
    "url": "https://status.acme.com"
  },
  "notice": {
    "id": "b3a9d6f4-81c2-4e0b-a7d5-9c64e1f2a038",
    "type": "degradation",
    "title": "Elevated API error rates",
    "status": "investigating",
    "description": "We are seeing elevated error rates on the public API. We are investigating.",
    "components_affected": [
      {
        "id": "0d8f2c63-a1e4-4b97-9c35-6e7a4b1d8f20",
        "name": "API",
        "status": "partial_outage"
      }
    ],
    "published_at": "2026-10-19T14:05:00Z"
  },
  "manage_url": "https://status.acme.com/subscriptions/manage#<TOKEN>",
  "unsubscribe_url": "https://status.acme.com/subscriptions/unsubscribe#<TOKEN>"
}
```

| フィールド | 説明 |
| ----- | ----------- |
| `event_type` | `degradation.created`、`degradation.updated`、`degradation.resolved`、`maintenance.scheduled`、`maintenance.updated`、`maintenance.schedule_changed`、`maintenance.canceled`、または `maintenance.completed`。|
| `event_timestamp` | 通知が最後に変更された日時。|
| `page` | ステータスページの `id`、`name`、および `url`。|
| `notice.type` | `degradation` または `maintenance`。|
| `notice.status` | 機能低下の場合: `investigating`、`identified`、`monitoring`、または `resolved`。メンテナンスの場合: `scheduled`、`in_progress`、`completed`、または `canceled`。|
| `notice.description` | 更新のメッセージ。更新にメッセージがない場合は省略されます。|
| `notice.components_affected` | 影響を受ける各コンポーネントの `id`、`name`、および `status`: `operational`、`degraded`、`partial_outage`、`major_outage`、または `maintenance`。|
| `notice.start`、`notice.end` |  メンテナンスのみ。予定されている期間。|
| `notice.previous_start`、`notice.previous_end` | `maintenance.schedule_changed` のみ。変更前の期間。|
| `notice.published_at` | 通知が最初に公開された日時。|
| `manage_url`、`unsubscribe_url` |  フォロー中のコンポーネントを変更する、またはサブスクリプションを解除するためのリンク。これらのリンクを持つ人は誰でもサブスクリプションを管理できるため、他人が閲覧できる場所に保存しないでください。|

### 配信と再試行{#delivery-and-retries}

Webhook は Datadog サイトから送信されます。サブスクライバーのエンドポイントが IP アドレスによって受信トラフィックを制限している場合は、`https://ip-ranges.` の `webhooks` に記載されているアドレスを許可リストに追加する必要があります。{{< region-param key="dd_site" code="true" >}}.

リクエストには `Content-Type: application/json` ヘッダーが含まれます。エンドポイントが 10 秒以内に `2xx` レスポンスを返すと、配信は成功します。タイムアウトおよび `5xx` レスポンスは、バックオフを伴って再試行されます。`4xx` など、その他のレスポンスは再試行されません。

3 回連続で配信に失敗すると、サブスクリプションは [**Undeliverable**] とマークされ、更新の受信が停止し、Datadog は登録先のメールアドレスにメールを送信します。更新を再開するには、エンドポイントを修正してから、同じ URL で再度サブスクライブします。

### サブスクリプションの管理{#manage-subscriptions-2}

ステータスページの所有者は、[**Settings**] > [**Subscriptions**] > [**Webhook**] で登録者を確認できます。リストには、各サブスクリプションの URL、コンポーネント、登録日、ステータス([**Active**](アクティブ) または [**Undeliverable**]) が表示されます。登録者を削除するには、1 つ以上の行を選択して [**Unsubscribe**](登録解除) をクリックします。

## RSS および Atom フィード{#rss-and-atom-feeds}

公開ステータスページでは、通知履歴を RSS 2.0 または Atom フィードとして公開できます。訪問者は任意のフィードリーダーでフィードを購読し、新しい通知や更新情報を受け取ることができます。

フィードは公開ステータスページでのみ利用可能です。

### フィードの有効化{#enable-feeds}

1. ステータスページから [**Settings**](設定) をクリックし、[**Subscriptions**](サブスクリプション) の下にある [**RSS**] を選択します。
1. [**RSS feed**](RSS フィード) を有効にします。
1. [**Save Settings**](設定を保存) をクリックします。

### フィード URL{#feed-urls}

ページが公開されると、そのフィードは以下のパスで提供されます。

| フィード | URL |
| ---- | --- |
| RSS 2.0 | `https://<prefix>.statuspage.datadoghq.com/history.rss` |
| Atom | `https://<prefix>.statuspage.datadoghq.com/history.atom` |

[カスタムドメインを設定][3]すると、フィードはそのドメインからも配信され、たとえば `https://status.acme.com/history.rss` のような URL で利用でき、`status.acme.com` は設定したカスタムドメインです。

各フィードエントリは、ページ上で公開された通知に対応し、通知のタイトル、ステータス、メッセージ、更新が投稿された時刻を含みます。解決済みの通知は、ページ履歴の一部としてフィードに残ります。最新の 20 件の通知がフィードに表示されます。

**注**: フィードの閲覧に認証は不要です。ステータスページを閲覧できる人は誰でも、そのフィードを読み取ることができます。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/org_settings/smtp_configuration
[2]: /ja/incident_response/status_pages/#publish-your-status-page
[3]: /ja/incident_response/status_pages/#set-a-custom-domain
[4]: /ja/events/
[5]: /ja/getting_started/site/
[6]: https://app.datadoghq.com/organization-settings/api-keys
[7]: /ja/incident_response/on-call/
[8]: https://app.datadoghq.com/event/explorer?query=source%3Astatus_pages