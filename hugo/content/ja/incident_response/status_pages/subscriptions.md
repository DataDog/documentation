---
description: 訪問者がメール、Slack、Microsoft Teams、webhook、または RSS や Atom フィードでステータスページの更新を購読できるようにし、購読者を管理します。
further_reading:
- link: /incident_response/status_pages/
  tag: ドキュメント
  text: Datadog Status Pages
title: 購読
---
ステータスページの訪問者は、メール、Slack、Microsoft Teams、webhook、または RSS や Atom フィードで更新を購読できます。各購読タイプは、ステータスページごとに個別にオンまたはオフに切り替えられます。[**Notify subscribers**](購読者に通知)を有効にして告知や予定メンテナンスを公開すると、メール、Slack、Microsoft Teams、webhook の購読者は、フォローしているコンポーネントの更新を受け取ります。

複数の購読タイプが有効な場合、公開ページで [**Subscribe**](購読)をクリックすると、有効なタイプごとにタブがあるモーダルが開きます。

## メール購読{#email-subscriptions}

ステータスページのメール購読は**ダブルオプトイン**です。購読するためにメールアドレスを入力すると、ユーザーには確認メールが届き、購読を有効にするには確認リンクをクリックする必要があります。このプロセス中に、ユーザーはステータスページ全体の通知を受け取るか、監視したい特定のコンポーネントを選択するかを選ぶことができます。通知内のタイムスタンプの表示形式に使用する希望のタイムゾーンを設定できます。ユーザーは、通知メールに含まれる購読管理リンクから、いつでも設定を管理し、購読を更新できます。

**内部**ステータスページでは、購読の手順は同じですが、購読を確認して通知を受け取るには、ユーザーは同じ Datadog 組織にログインする必要があります。

**プライベート**ステータスページの場合、訪問者はページのメールルールに一致するメールアドレスでのみ購読できます。

{{< img src="/incident_response/status_pages/status_pages_subscription_1.png" alt="フィールドが入力されたステータスページ購読モーダルのスクリーンショット" style="width:70%;" >}}

### メール購読の有効化{#enable-email-subscriptions}

メール購読は、次の2つの設定で制御されます。

[- **Notify subscribers**]: 新しい更新が公開されると、すべての購読者にメールを送信します。無効にしても、SlackやMicrosoft Teamsなど、他の購読タイプへの通知は引き続き送信されます。
[- **Show subscribe option to visitors**](訪問者に購読オプションを表示): 公開ページに [**Subscribe**] オプションを追加します。

1. ステータスページで [**Settings**](設定)をクリックし、[**Subscriptions**](購読)の下にある [**Email**](メール)を選択します。
2. [**Notify subscribers**] を有効にします。
3. (任意) [**Show subscribe option to visitors**] を有効にします。このオプションには [**Notify subscribers**] が必要です。
4. (任意) [**Email Header Image**](メールヘッダー画像)で、通知メールの上部に表示する画像をアップロードします。

{{< img src="incident_response/status_pages/status_pages_enable_email.png" alt="[Notify subscribers] と [Show subscribe option to visitors] の切り替えスイッチが表示されているステータスページのメール購読設定" style="width:80%;" >}}

他のステータスページからの移行時、ページの廃止時、または更新の受信者を特定の対象者に限定する場合などには、[**Show subscribe option to visitors**] をオフにして、更新の受信者を制御します。管理者は引き続き[購読者の追加またはインポート](#add-or-import-subscribers)を行うことができ、既存の購読者は通知を受け取り続けます。

### 購読者の追加またはインポート{#add-or-import-subscribers}

ページを公開する前、または [**Notify subscribers**] を有効にする前に、購読者を追加またはインポートできます。

1. ステータスページで [**Settings**] をクリックし、[**Subscriptions**] の下にある [**Email**] を選択します。
2. [**Email Subscribers**](メール購読者)で、次のいずれかを行います。
   - 購読者を 1 人追加するには、[**Add Subscriber**](購読者を追加)をクリックし、メールアドレスを入力します。
   - リストをインポートするには、[**Import Subscribers**](購読者をインポート)をクリックし、1 行に 1 つのメールアドレスを記載した `.txt` ファイルをアップロードします。一度に最大1,000人の購読者をインポートできます。

新しい購読者は、通知を受け取る前にメールアドレスを確認する必要があります: 

- **公開ページ**: Datadog は確認メールをすぐに送信します。
- **未公開ページ**: 購読者は [**pending**](保留中)として保存されます。Datadog は、[ページを公開][2]したときに確認メールを送信します。

ページを非公開にしても、既存の購読者には影響しません。

### カスタムメール送信者ドメインの設定{#configure-a-custom-email-sender-domain}

デフォルトでは、ステータスページの購読メールは Datadog のメールアドレスから送信されます。独自のドメインから通知を送信するには、[Organization Settings](組織設定)でカスタム SMTP サーバーを設定します。

<div class="alert alert-danger">その <code>org_management</code> 権限が、[Organization Settings] で SMTP サーバーを追加するために必要です。その <code>status_pages_settings_write</code> 権限が、ステータスページでメール送信者ドメインを選択するために必要です。</div>

1. ステータスページで [**Settings**] をクリックし、[**Subscriptions**] の下にある [**Email**] を選択します。
2. [**Email Sender Domain**](メール送信者ドメイン)で、[**Organization Settings**] をクリックします。
3. [Organization Settings] で、[SMTP サーバーを追加して検証][1]します。
4. ステータスページの [**Settings**] に戻り、[**Subscriptions**] の下にある [**Email**] を選択して、SMTP サーバーをメール送信者ドメインとして選択します。

<div class="alert alert-info">
選択した SMTP サーバーに障害が発生した場合、通知は [<strong>Datadog Default</strong>](Datadog のデフォルト)を通じて購読者に送信されます(<code>no-reply@dtdg.co</code>).
</div>

## Slack 購読{#slack-subscriptions}

訪問者は、**Datadog Status Pages** Slack アプリを通じて、ステータスページの更新を購読できます。[**Notify subscribers**] を有効にして告知や予定メンテナンスを公開すると、アプリはページ名と Slack アプリのアイコンを送信者として使用し、各チャンネルがフォローしているコンポーネントの更新を購読中の各チャンネルに投稿します。

### Slack 購読の有効化{#enable-slack-subscriptions}

1. ステータスページで [**Settings**] をクリックし、[**Subscriptions**] の下にある [**Slack**] を選択します。
2. [**Slack subscriptions**](Slack 購読)を有効にします。
3. (任意) [**Slack App Icon**](Slack アプリのアイコン)で、Slack 通知の送信者アバターとして使用する画像をアップロードします。

{{< img src="incident_response/status_pages/status_pages_enable_slack.png" alt="[Slack subscriptions] の切り替えスイッチと [Slack App Icon] のアップロード欄が表示されているステータスページの設定" style="width:80%;" >}}

公開ページで [**Subscribe**] をクリックすると、有効な購読タイプごとにタブがあるモーダルが開きます。

### Slack での購読{#subscribe-in-slack}

Slack 購読が有効な公開ページから: 

1. [**Subscribe**] をクリックし、[**Slack**] タブを開きます。
1. (任意) [**Subscribe to specific services**](特定のサービスを購読)を選択して個別のコンポーネントを指定するか、選択せずにページ全体をフォローします。
1. [**Subscribe via Slack**](Slack 経由で購読)をクリックします。
   {{< img src="incident_response/status_pages/status_pages_slack_subscription_modal.png" alt="[Slack] タブが選択され、[Subscribe via Slack](Slack 経由で登録) ボタンが表示された [Subscribe to Updates](更新情報の登録) モーダル" style="width:70%;" >}}
1. **Datadog Status Pages** アプリにワークスペースへのアクセスを許可し、更新情報を受信するチャンネルを選択します。
   {{< img src="incident_response/status_pages/status_pages_slack_oauth.png" alt="Datadog Status Pages アプリにワークスペースとチャンネルへのアクセスを許可する Slack の承認画面" style="width:70%;" >}}

登録後、選択したチャンネルに登録を確認するウェルカムメッセージが届きます。

**プライベートチャンネル**: 登録後、ユーザーの Slack アプリの [**Messages**](メッセージ) タブに、**Datadog Status Pages** ボットをチャンネルに招待するよう促すメッセージが届きます。ボットが更新情報を投稿するには、事前に招待されている必要があります。ダイレクトメッセージ (DM) チャンネルはサポートされていません。**内部**ステータスページで登録するには、ユーザーが同じ Datadog 組織にログインしている必要があります。

### サブスクリプションの管理 {#manage-subscriptions}

登録者は、どの Slack 通知からでも [**Manage Preferences**](設定の管理) リンクを使って、フォローするコンポーネントをいつでも変更したり、登録を解除したりできます。

ステータスページの所有者は、登録済みの Slack ワークスペースとチャンネルが一覧表示されるステータスページの設定で、登録者を確認できます。ワークスペースを削除すると、そのワークスペースのすべてのチャンネルの登録がページから解除されます。

## Microsoft Teams サブスクリプション {#microsoft-teams-subscriptions}

訪問者は Teams のワークフローを通じて、Microsoft Teams のチャンネルをステータスページの更新情報の受信先として登録できます。お知らせまたは予定メンテナンスを [**Notify subscribers**](登録者に通知) を有効にして公開すると、Datadog は登録済みの各チャンネルに、そのチャンネルがフォローするコンポーネントについての Adaptive Card を投稿します。

### Microsoft Teams サブスクリプションの有効化 {#enable-microsoft-teams-subscriptions}

1. ステータスページで [**Settings**](設定) をクリックし、[**Subscriptions**](サブスクリプション) の下にある [**Microsoft Teams**] を選択します。
1. [**Enable Microsoft Teams subscriptions**](Microsoft Teams サブスクリプションを有効にする) トグルをオンにします。
1. [**Save**](保存) をクリックします。

{{< img src="incident_response/status_pages/status_pages_enable_microsoft_teams.png" alt="[Enable Microsoft Teams subscriptions] トグルが表示されたステータスページの設定" style="width:80%;" >}}

公開済みページで [**Subscribe**](登録) をクリックすると、有効になっているサブスクリプションの種類ごとにタブがあるモーダルが開きます。[**Enable Microsoft Teams subscriptions**] をオフにすると、[**Microsoft Teams**] タブが削除され、Microsoft Teams の通知の送信が停止します。

### Microsoft Teams での登録 {#subscribe-in-microsoft-teams}

Microsoft Teams のサブスクリプションでは、更新情報を受信するチャンネルのワークフロー Webhook URL を使用します。まず、Microsoft Teams で URL を作成します: 

1. Microsoft Teams で、更新情報を受信するチャンネルを開きます。
1. チャンネルの [**More options**](その他のオプション) (`...`) メニューをクリックし、[**Workflows**](ワークフロー) を選択して、チャンネル名が付いた [**Send webhook alerts to**](Webhook アラートを送信) テンプレート (例: [**Send webhook alerts to devops**]) を検索します。
1. チームとチャンネルを選択し、画面の案内に従ってワークフローを作成してから、Webhook URL をコピーします。
   {{< img src="incident_response/status_pages/status_pages_microsoft_teams_workflow_config.png" alt="チームとチャンネルのフィールドが表示された Microsoft Teams の [Send webhook alerts] ワークフローの設定画面" style="width:80%;" >}}

次に、Microsoft Teams のサブスクリプションが有効な公開済みページで、以下の操作を行います: 

1. [**Subscribe**] をクリックし、[**Microsoft Teams**] タブを開きます。
1. [**Microsoft Teams URL**] にワークフローの Webhook URL を貼り付けます。例:

   ```text
   https://default0a1b2c3d4e5f.0a.environment.api.powerplatform.com:443/powerautomate/automations/direct/cu/01/workflows/0123456789abcdef0123456789abcdef/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=EXAMPLE_SIGNATURE
   ```

1. (任意) [**Subscribe to specific services**](特定のサービスを登録) を選択して個別のコンポーネントを指定するか、選択せずにページ全体をフォローします。
1. [**Subscribe**] をクリックします。
   {{< img src="incident_response/status_pages/status_pages_microsoft_teams_subscription_modal.png" alt="[Microsoft Teams] タブが選択され、[Microsoft Teams URL] フィールドと [Subscribe] ボタンが表示された [Subscribe to Updates] モーダル" style="width:70%;" >}}

登録後、確認メッセージが表示されます。

URL は HTTPS を使用する Power Automate のワークフロー URL で、ホストが `.logic.azure.com` または `.environment.api.powerplatform.com` で終わる必要があります。[**Subscribe**] ボタンは、URL が有効になるまで無効のままです。同じ URL を同じページに登録できるのは 1 回だけです。**内部**ステータスページで登録するには、ユーザーが同じ Datadog 組織にログインしている必要があります。

### 通知{#notifications}

Microsoft Teams の各通知は、以下の情報を含む Adaptive Card です: 

- ページ名、ステータスページ上のお知らせへのリンクが付いたお知らせのタイトル、および次のイベントの種類: [**New Degradation**](新規の機能低下)、[**Degradation Updated**](機能低下の更新)、[**Scheduled Maintenance**](予定メンテナンス)、[**Maintenance Schedule Changed**](メンテナンススケジュールの変更)、[**Maintenance Canceled**](メンテナンスの中止)、または [**Maintenance Updated**](メンテナンスの更新)。
- 更新のメッセージ（存在する場合）。
- お知らせの [**Status**](ステータス)。メンテナンス期間については、カードに [**Start**](開始) 時刻と [**End**](終了) 時刻が表示され、期間が再スケジュールされた場合は以前の時刻も表示されます。
- [**Components Impacted**](影響を受けるコンポーネント) のリスト。各コンポーネントのステータスが表示されますが、予定メンテナンスの通知にはコンポーネント名のみが表示されます。長いリストは [**+N more**](ほかに N 件) という行で省略されます。
[- **Manage subscription**](サブスクリプションの管理) ボタンと [**Unsubscribe**](登録解除) ボタン。

[**Active**](有効) なサブスクリプションのみが通知を受信します。

### サブスクリプションの管理{#manage-subscriptions-1}

登録者は、どの通知からでも [**Manage subscription**] ボタンと [**Unsubscribe**] ボタンを使って、フォローするコンポーネントを変更したり、登録を解除したりできます。

ステータスページの所有者は、ステータスページの設定で登録者を確認できます。公開済みページでは、[**Microsoft Teams Subscribers**](Microsoft Teams の登録者) リストに各サブスクリプションの URL、コンポーネント、登録日、ステータスが表示され、ステータスで絞り込めます。省略表示された URL にカーソルを合わせると、URL 全体が表示されます。登録者を削除するには、1 つ以上の行を選択し、[**Unsubscribe**] をクリックします。

Datadog が更新情報を配信している間、サブスクリプションのステータスは [**Active**] です。ワークフローが削除または無効化されたなどの理由で Datadog が URL に更新情報を配信できない場合、サブスクリプションは [**Undeliverable**](配信不能) とマークされ、更新情報を受信できなくなります。更新情報の受信を再開するには、リストからサブスクリプションを削除し、動作する URL を使って再度登録します。

## Webhook サブスクリプション {#webhook-subscriptions}

訪問者は、たとえば更新情報を独自のツールに取り込むために、HTTPS エンドポイントをステータスページの更新情報の受信先として登録できます。Datadog は、登録先がフォローするコンポーネントの更新ごとに、エンドポイントへ JSON `POST` リクエストを送信します。

### Webhook サブスクリプションの有効化 {#enable-webhook-subscriptions}

1. ステータスページで [**Settings**](設定) をクリックし、[**Subscriptions**](サブスクリプション) の下にある [**Webhook**] を選択します。
1. [**Enable webhook subscriptions**](Webhook サブスクリプションを有効にする) トグルをオンにします。
1. [**Save**](保存) をクリックします。

### Webhook による購読{#subscribe-with-a-webhook}

Webhookサブスクリプションが有効になっている公開ページから、以下を行います。

1. [**Subscribe**](購読) をクリックし、[**Webhook**] タブを開きます。
1. [**Webhook URL**] にエンドポイント URL を入力します。HTTPS を使用し、インターネット上でアクセス可能なアドレスに名前解決される必要があります。
1. [**Email Address**](メールアドレス) に、購読の確認と、更新を配信できない場合のアラート受信に使用するメールアドレスを入力します。**プライベート**ステータスページでは、メールアドレスがページのメールアドレスに関するルールに適合している必要があります。
1. (任意) 個別のコンポーネントを選ぶには [**Subscribe to specific services**](特定のサービスを購読する) を選択し、ページ全体をフォローするには選択しないままにします。
1. [**Subscribe**] をクリックし、メールアドレスに送信された確認リンクをクリックします。購読が確認されると、更新の受信が始まります。

1 つの URL で同じページを購読できるのは 1 回のみです。Microsoft Teams のワークフロー URL は受け付けられません。代わりに [Microsoft Teams サブスクリプション](#microsoft-teams-subscriptions)を使用します。**内部**ステータスページを購読するには、ユーザーは同じ Datadog 組織にログインしている必要があります。

### Webhook ペイロード{#webhook-payload}

例えば、新たな機能低下が発生すると、以下が送信されます: 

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

| フィールド| 説明|
| ----- | ----------- |
| `event_type` | `degradation.created`、`degradation.updated`、`degradation.resolved`、`maintenance.scheduled`、`maintenance.updated`、`maintenance.schedule_changed`、`maintenance.canceled`、または`maintenance.completed`。|
| `event_timestamp` | 通知が最後に変更された日時。|
| `page` | ステータスページ`id`、`name`、および`url`。|
| `notice.type` | `degradation`または`maintenance`。|
| `notice.status` | 機能低下の場合: `investigating`、`identified`、`monitoring`、または `resolved`。メンテナンスの場合: `scheduled`、`in_progress`、`completed`、または `canceled`。|
| `notice.description` | 更新のメッセージ。更新にメッセージがない場合は省略されます。|
| `notice.components_affected` | 影響を受ける各コンポーネントの `id`、`name`、および `status`: `operational`、`degraded`、`partial_outage`、`major_outage`、または `maintenance`。|
| `notice.start`, `notice.end` | メンテナンスのみ。予定されている期間。|
| `notice.previous_start`, `notice.previous_end` | `maintenance.schedule_changed`のみ。変更前の予定期間。|
| `notice.published_at` | 通知が最初に公開された日時。|
| `manage_url`, `unsubscribe_url` | フォローするコンポーネントを変更したり、購読を解除したりするためのリンク。これらのリンクを持つ人は誰でもサブスクリプションを管理できるため、他人が閲覧できる場所に保存しないでください。|

### 配信と再試行{#delivery-and-retries}

Webhook は Datadog サイトから送信されます。購読者のエンドポイントが IP アドレスで受信トラフィックを制限している場合は、`webhooks` の `https://ip-ranges.` に記載されたアドレスを許可リストに追加する必要があります。{{< region-param key="dd_site" code="true" >}}.

リクエストには `Content-Type: application/json` ヘッダーが含まれます。エンドポイントが 10 秒以内に `2xx` レスポンスを返すと、配信は成功とみなされます。タイムアウトおよび `5xx` レスポンスは、バックオフを伴って再試行されます。`4xx` などのその他のレスポンスは再試行されません。

3 回連続で配信に失敗すると、購読は [**Undeliverable**](配信不能) とマークされ、更新の受信が停止し、Datadog から購読に使用したメールアドレスにメールが送信されます。更新を再開するには、エンドポイントを修正し、同じ URL で再度購読します。

### サブスクリプションの管理{#manage-subscriptions-2}

ステータスページの所有者は、[**Settings**] > [**Subscriptions**] > [**Webhook**] で購読者を確認できます。リストには、各購読の URL、コンポーネント、購読日、ステータス ([**Active**](有効) または [**Undeliverable**]) が表示されます。購読者を登録解除するには、1 つ以上の行を選択して [**Unsubscribe**](登録解除) をクリックします。

## RSS および Atom フィード{#rss-and-atom-feeds}

公開ステータスページでは、通知履歴を RSS(Really Simple Syndication) 2.0 または Atom フィードとして公開できます。訪問者は任意のフィードリーダーでフィードを購読し、新しい通知や更新情報を受け取ることができます。

フィードは公開ステータスページでのみ利用可能です。

### フィードを有効にする{#enable-feeds}

1. ステータスページで [**Settings**] をクリックし、[**Subscriptions**] の下にある [**RSS**] を選択します。
1. [**RSS feed**](RSS フィード) を有効にします。
1. [**Save Settings**](設定を保存) をクリックします。

### フィード URL{#feed-urls}

ページが公開されると、そのフィードは以下のパスで提供されます。

| フィード| URL|
| ---- | --- |
| RSS 2.0 | `https://<prefix>.statuspage.datadoghq.com/history.rss` |
| Atom | `https://<prefix>.statuspage.datadoghq.com/history.atom` |

[カスタムドメインを設定][3]している場合、フィードはそのドメインからも提供されます。例えば `https://status.acme.com/history.rss` で、`status.acme.com` は設定済みのカスタムドメインです。

各フィードエントリはページに公開された通知に対応しており、通知のタイトル、ステータス、メッセージ、および更新が投稿された時刻が含まれます。解決済みの通知は、ページ履歴の一部としてフィードに残ります。最新の 20 件の通知がフィードに表示されます。

**注**: フィードの閲覧に認証は必要ありません。ステータスページを閲覧できる人は誰でも、そのフィードを読み取ることができます。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/org_settings/smtp_configuration
[2]: /ja/incident_response/status_pages/#publish-your-status-page
[3]: /ja/incident_response/status_pages/#set-a-custom-domain