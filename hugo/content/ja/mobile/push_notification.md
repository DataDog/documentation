---
description: iOS および Android で、オンコールアラート、インシデント、ワークフローの更新に関するプッシュ通知を、緊急アラートの設定とともに構成します。
further_reading:
- link: /incident_response/on-call/
  tag: ドキュメント
  text: オンコールドキュメント
- link: /incident_response/incident_management/notification/
  tag: ドキュメント
  text: インシデント通知ルールドキュメント
- link: /getting_started/workflow_automation/
  tag: ドキュメント
  text: ワークフロー自動化ドキュメント
title: モバイルアプリでのプッシュ通知の設定
---
{{< site-region region="gov2" >}}
<div class="alert alert-danger">選択した <a href="/getting_started/site">Datadog サイト</a>では、インシデント管理のプッシュ通知のみがサポートされています ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}
[オンコールアラート](#circumvent-mute-and-Do-Not-Disturb-mode-for-On-Call)、[インシデント](#incident-notifications)、[ワークフロー自動化の更新](#workflow-automation-notifications)に関するモバイルプッシュ通知を受信することで、Datadog モバイルアプリからリアルタイムで情報を把握できます。

## プッシュ通知の設定 {#set-up-push-notifications}

デフォルトでは、モバイルアプリは通知を送信できないようになっています。プッシュ通知を受信するには: 

{{< tabs >}}
{{% tab "iOS" %}}

1. Datadog モバイルアプリで、{{< ui >}}Settings{{< /ui >}} > {{< ui >}}Notifications{{< /ui >}}に移動します。

   {{< img src="mobile/push_notification/ios_settings_may_2025.png" alt="Datadog モバイルアプリの iOS 版で通知設定を探します。" style="width:40%; background:none; border:none; box-shadow:none;" >}}

2. {{< ui >}}Allow Notifications{{< /ui >}} トグルを有効にします。初めて通知を有効にする場合は、権限を求めるプロンプトが表示されます。権限を許可してから、もう一度 {{< ui >}}Enable Notifications{{< /ui >}}をタップして iOS のシステム設定に移動します。

   {{< img src="mobile/push_notification/ios_notification_may_2025.png" alt="iOS デバイスのシステム通知設定を構成します。" style="width:100%; background:none; border:none; box-shadow:none;" >}}

3. iOS のシステム設定で、{{< ui >}}Allow Notifications{{< /ui >}}トグルが有効になっていることを確認します。Datadog では、{{< ui >}}Sound{{< /ui >}}および {{< ui >}}Badges{{< /ui >}}トグルも有効にすることを推奨しています。

モバイルアプリに必要な権限を付与していることを確認してください。

### カスタムサウンド{#custom-sounds}

Datadog モバイルアプリにプリロードされているカスタムサウンドを使用して、デフォルトのシステム通知音を上書きできます。

通知音をカスタマイズするには: 

1. Datadog モバイルアプリで、{{< ui >}}Settings{{< /ui >}} > {{< ui >}}Notifications{{< /ui >}} > {{< ui >}}Notification categories{{< /ui >}}に移動します。
2. カスタマイズする通知カテゴリを選択します。
3. 利用可能なオプションからサウンドを選択します。

{{% /tab %}}

{{% tab "Android" %}}
1. Datadog モバイルアプリで、{{< ui >}}Settings{{< /ui >}} > {{< ui >}}Notifications{{< /ui >}}に移動します。

   {{< img src="mobile/push_notification/android_settings_may_2025.png" alt="Datadog モバイルアプリの Android 版で通知設定を探します。" style="width:40%; background:none; border:none; box-shadow:none;" >}}

2. {{< ui >}}Allow notifications{{< /ui >}}トグルを有効にします。Datadog では、{{< ui >}}Sound and vibration{{< /ui >}}および {{< ui >}}Show content on Lock screen{{< /ui >}}も有効にすることを強く推奨します。

   {{< img src="mobile/push_notification/android_notification_may_2025.png" alt="Android デバイスのシステム通知設定を構成します。" style="width:100%; background:none; border:none; box-shadow:none;" >}}

### カスタムサウンド{#custom-sounds-1}

Datadog モバイルアプリにプリロードされているカスタムサウンドを使用して、デフォルトのシステム通知音を上書きできます。

通知音をカスタマイズするには: 

1. {{< ui >}}Device Settings{{< /ui >}} > {{< ui >}}Notifications{{< /ui >}} > {{< ui >}}Advanced Settings{{< /ui >}}に移動します。
2. {{< ui >}}Manage notification categories for each app{{< /ui >}}を選択し、Datadog が選択されていることを確認します。
3. Datadog モバイルアプリで、{{< ui >}}Settings{{< /ui >}} > {{< ui >}}Notifications{{< /ui >}} > {{< ui >}}Notification categories{{< /ui >}}に移動します。
4. カスタマイズする通知カテゴリを選択します。
5. 利用可能なオプションからサウンドを選択します。

**注**: プッシュ通知の音量は、デバイスのシステム音量設定によって決まります。

{{% /tab %}}
{{< /tabs >}}

## On-Call 向けの消音とおやすみモードの回避{#circumvent-mute-and-do-not-disturb-mode-for-on-call}
プッシュ通知 (Datadog モバイルアプリから) と電話通知 (音声通話や SMS など) の両方について、デバイスのシステム音量とおやすみモードを上書きできます。

詳細については、[On-Call 用にモバイルデバイスを設定するガイド][4]を参照します。

### 重要なプッシュ通知{#critical-push-notifications}
{{< site-region region="gov2" >}}
<div class="alert alert-danger">選択した <a href="/getting_started/site">Datadog サイト</a>では On-Call はサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}
<div class="alert alert-info">
重要なプッシュ通知は On-Call でのみ利用可能です。Datadog モバイルアプリで初めて On-Call を設定する場合、オンボーディングフローによって通知設定と権限が処理されます。
</div>
{{< tabs >}}
{{% tab "iOS" %}}

{{< img src="mobile/push_notification/ios_critical_may_2025.png" alt="iOS デバイスのシステム音量とおやすみモードを上書きします。" style="width:100%; background:none; border:none; box-shadow:none;" >}}

1. Datadog モバイルアプリで、{{< ui >}}Settings{{< /ui >}} > {{< ui >}}On-Call{{< /ui >}}に移動します。

2. {{< ui >}}Critical Alerts{{< /ui >}}のトグルを有効にします。重要なアラートは、消音スイッチと「おやすみモード」を無視します。重要なアラートを有効にすると、デバイスの消音設定や「おやすみモード」の設定に関係なく、システムは重要なアラート音を再生します。

3. iOS のシステム設定で、{{< ui >}}Critical Alerts{{< /ui >}}のトグルが有効になっていることを確認します。モバイルアプリに必要な権限を付与していることを確認してください。

4. Notification Preferences セクションで、{{< ui >}}High Urgency Notifications{{< /ui >}}および/または {{< ui >}}Low Urgency Notifications{{< /ui >}}に使用するデバイスを選択します。

5. {{< ui >}}Test push notifications{{< /ui >}}をタップして、重要なプッシュ通知の設定をテストします。

{{% /tab %}}
{{% tab "Android" %}}

{{< img src="mobile/push_notification/android_critical_may_2025.png" alt="Android デバイスのシステム音量とサイレント モードを上書きします。" style="width:100%; background:none; border:none; box-shadow:none;" >}}

1. Datadog モバイルアプリで、{{< ui >}}Settings{{< /ui >}} > {{< ui >}}On-Call{{< /ui >}}に移動します。

{{< img src="mobile/push_notification/android_allow_notification_may_2025.png" alt="Android デバイスのシステム音量とサイレント モードを上書きします。" style="width:100%; background:none; border:none; box-shadow:none;" >}}

2. 通知の権限がない場合は、{{< ui >}}Bypass Do Not Disturb{{< /ui >}}をタップし、システム設定で {{< ui >}}Allow notifications{{< /ui >}}を有効にします。

{{< img src="mobile/push_notification/android_override_system_may_2025.png" alt="Android デバイスのシステム音量とサイレント モードを上書きします。" style="width:100%; background:none; border:none; box-shadow:none;" >}}

3. 次に {{< ui >}}Bypass Do Not Disturb{{< /ui >}}をタップし、システム設定で High Urgency On-Call 用の {{< ui >}}Override Do Not Disturb{{< /ui >}}を有効にします。

   **Samsung デバイスの場合**: {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Notifications{{< /ui >}} > {{< ui >}}Do Not Disturb{{< /ui >}} > {{< ui >}}App notifications{{< /ui >}}の順に移動します。Datadog を選択し、サイレント モードの回避を許可します。

{{< img src="mobile/push_notification/android_override_system_volume_may_2025.png" alt="Android デバイスのシステム音量とサイレント モードを上書きします。" style="width:100%; background:none; border:none; box-shadow:none;" >}}

4. システム音量を上書きするには、{{< ui >}}Override system volume{{< /ui >}}をタップし、システム設定で {{< ui >}}Mode access{{< /ui >}}を許可して {{< ui >}}Override system volume{{< /ui >}}をオンにします。

5. Notification Preferences セクションで、{{< ui >}}High Urgency Notifications{{< /ui >}}および/または {{< ui >}}Low Urgency Notifications{{< /ui >}}に使用するデバイスを選択します。

6. {{< ui >}}Test push notifications{{< /ui >}}をタップして、重要なプッシュ通知の設定をテストします。

<div class="alert alert-warning">
Android では、Work Profile 内で使用する場合、Datadog モバイルアプリはシステムの音量設定やサイレント モードの設定を回避できません。回避策として、個人のプロファイルに Datadog モバイルアプリをインストールします。
</div>

<div class="alert alert-info">
オンコールの呼び出しを確認して対応するには、ログインしている必要があります。ただし、モバイルアプリからログアウトしていても、オンコールのプッシュ通知は引き続き受信します。
</div>

{{% /tab %}}
{{< /tabs >}}

### 重要なプッシュ通知のカスタムサウンドと音量{#custom-sounds-and-volume-for-critical-push}

<div class="alert alert-info">音量とサウンドのコントロールは、On-Call 通知でのみ利用可能です。インシデント通知およびワークフロー通知は、デバイスのデフォルトのシステム設定を使用します。</div>

緊急度の高い通知については、システムのサウンドと音量設定をカスタマイズすることを強くお勧めします。これにより、アラートがより明確で認識しやすくなるだけでなく、注意を引く効果も高まります。重要なプッシュ通知の設定をテストして、期待どおりに動作することを確認します。

## インシデント通知{#incident-notifications}
[Web 上のインシデント用通知ルール][2]を設定すると、アクティブなインシデントに関するステータス更新を受信できます。

1. [Incidents](インシデント) で、{{< ui >}}Settings{{< /ui >}} > [{{< ui >}}Notification Rules{{< /ui >}}][1]の順に移動します。
2. 右上の{{< ui >}}\+ New Rule{{< /ui >}}ボタンをクリックします。
3. {{< ui >}}When an incident is...{{< /ui >}}および{{< ui >}}And meets the following conditions...{{< /ui >}}の希望する条件フィールドを入力します。デフォルトでは、これらのフィルターは空であり、通知ルールはすべてのインシデントに対してトリガーされます。
4. [{{< ui >}}Notify...{{< /ui >}}] で通知の受信者を選択します。受信者のモバイルデバイスに通知する場合は、名前に {{< ui >}}(Mobile Push Notification){{< /ui >}} が含まれるオプションを選択します。このオプションを表示するには、受信者が Datadog モバイルアプリで通知を有効にしている必要があります。
5. {{< ui >}}With Template:{{< /ui >}}通知ルールで使用するメッセージテンプレートを選択します。
6. {{< ui >}}Renotify on updates to:{{< /ui >}}通知をトリガーするインシデントのプロパティを選択します。選択したプロパティのいずれかが変更されるたびに、新しい通知が送信されます。
7. [{{< ui >}}Save{{< /ui >}}] をクリックします。

デフォルトでは、プッシュ通知が有効で、インシデントのコマンダーに割り当てられている場合、そのインシデントのプッシュ通知を自動的に受信します。

## ワークフロー自動化の通知{#workflow-automation-notifications}
{{< site-region region="gov2" >}}
<div class="alert alert-danger">選択した <a href="/getting_started/site">Datadog サイト</a> では、ワークフロー自動化はサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

モバイルプッシュ通知を送信する[ワークフロー自動化][3]を作成します。

1. ワークフローキャンバスで、{{< ui >}}\+{{< /ui >}}アイコンをクリックします。
2. {{< ui >}}Send mobile push notification{{< /ui >}}を検索します。
3. [{{< ui >}}To{{< /ui >}}] で通知の受信者を選択します。このオプションを表示するには、受信者が Datadog モバイルアプリで通知を有効にしている必要があります。
4. メッセージ{{< ui >}}Body{{< /ui >}}を入力します。

### 関連情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]:https://app.datadoghq.com/incidents/settings?_gl=1*334tvl*_gcl_aw*R0NMLjE3NDUwMDYwODQuQ2p3S0NBand0ZGlfQmhBQ0Vpd0E5N3k4QkxnWmU4cTdmazJtUlJoQ3o1OTZXcTNmRWJIQTk1Rzg4dnAtUmZtUHBQUGx0OVNVSjRlSk9Sb0Nwek1RQXZEX0J3RQ..*_gcl_au*MTAxODMyNDk1My4xNzQwNDk1NzA3LjExNzUxOTU1MTUuMTc0NjQ5NTU3OS4xNzQ2NDk1NTc5*_ga*MjExMzI1MjUyOS4xNzQ1ODU2NjMx*_ga_KN80RDFSQK*czE3NDY0OTQzMzYkbzU4JGcxJHQxNzQ2NDk5MzA0JGowJGwwJGg5NTQ2NTk0Ng..*_fplc*Q2V5WVJmNnRSV2R0RmljTDZyWmg3ZEVZMFZPeDNlTFhLZkxnenFCOXBvTUslMkZTWWk0a3JzVEw1cDU5YlZzTW55TE5YazY5bjdhJTJGOXpySzJ0TFMxTEozZms0WTVlOWVibEN5ZFBNNm1XYmJJQll0R0d4YnlralJ2eU1CS1NoUSUzRCUzRA..#Rules
[2]: /ja/incident_response/incident_management/setup_and_configuration/notification_rules/
[3]: https://docs.datadoghq.com/ja/getting_started/workflow_automation/
[4]: /ja/incident_response/on-call/guides/configure-mobile-device-for-on-call