---
aliases:
- /ja/service_management/on-call/guides/configure-mobile-device-for-on-call/
further_reading:
- link: /incident_response/on-call/
  tag: ドキュメント
  text: On-Call に関するドキュメント
title: Datadog On-Call 用にモバイルデバイスをセットアップする
---
<div class="alert alert-info">
モバイルで On-Call にのみアクセスする必要があり、モバイルデバイス上の機密テレメトリデータへのアクセスを制限したい場合は、Datadog サポートにお問い合わせください。
</div>

On-Call の場合、インシデントに効果的に対応するため、信頼性が高くタイムリーな通知を受信できることが必要です。このガイドでは、Datadog On-Call で最適なパフォーマンスが得られるようにモバイルデバイスを構成する手順を説明します。

1. [Datadog モバイルアプリ][1] をインストールします。
2. [プッシュ通知を設定する](#set-up-push-notifications): Datadog モバイルアプリから通知を受信できるようにデバイスを設定します。
3. [ミュートとおやすみモードを回避する](#circumvent-mute-and-do-not-disturb-mode-for-on-call): デバイスがおやすみモードのときでも、プッシュ通知、音声通話、SMS を受信します。

## プッシュ通知を設定する {#set-up-push-notifications}
<div class="alert alert-info">
Datadog モバイルアプリに初めてログインすると、オンボーディングフローによって通知設定や権限が設定されます。
</div>

ただし、デフォルトでは、Datadog モバイルアプリから通知を送信することは許可されません。プッシュ通知を受信するには、以下の手順に従います。

{{< tabs >}}
{{% tab "iOS" %}}

1. Datadog モバイルアプリで、**Settings** > **Notifications** に移動します。

   {{< img src="mobile/push_notification/ios_settings_may_2025.png" alt="Datadog モバイルアプリの iOS 版で通知設定を探します。" style="width:35%;" >}}

2. **Allow Notifications** のトグルをオンにします。初めて通知を有効にする場合、権限を求めるプロンプトが表示されます。権限を許可してから、もう一度 **Enable Notifications** をタップして、iOS のシステム設定に移動します。

   {{< img src="mobile/push_notification/ios_notification_may_2025.png" alt="iOS デバイスのシステム通知設定を構成します。" style="width:100%;" >}}

3. iOS のシステム設定内で、**Allow Notifications** のトグルがオンになっていることを確認してください。Datadog では、**Sound** および **Badges** のトグルもオンにすることを強く推奨します。

モバイルアプリに必要な権限を付与していることを確認してください。
{{% /tab %}}

{{% tab "Android" %}}
1. Datadog モバイルアプリで、**Settings** > **Notifications** に移動します。

   {{< img src="mobile/push_notification/android_settings_may_2025.png" alt="Datadog モバイルアプリの Android バージョンで通知設定を見つけます。" style="width:35%;" >}}

2. **Allow notifications** のトグルをオンにします。Datadog では、**Sound and vibration** および **Show content on Lock screen** も有効にすることを強く推奨します。

   {{< img src="mobile/push_notification/android_notification_may_2025.png" alt="Android デバイスのシステム通知設定を構成します。" style="width:100%;" >}}

{{% /tab %}}
{{< /tabs >}}

### カスタムサウンド {#custom-sounds}
iOS と Android の両方で、デフォルトのシステム通知音を上書きするオプションがあります。Datadog モバイルアプリには、あらかじめ選ばれたカスタムサウンドがプリロードされています。

## On-Call 用にミュートおよびおやすみモードを回避する {#circumvent-mute-and-do-not-disturb-mode-for-on-call}
プッシュ通知 (Datadog モバイルアプリからのもの) と電話通知 (音声通話や SMS など) の両方について、デバイスのシステム音量とおやすみモードを無効にできます。

### 重要なプッシュ通知 {#critical-push-notifications}
{{< tabs >}}
{{% tab "iOS" %}}

{{< img src="mobile/push_notification/ios_critical_may_2025.png" alt="iOS デバイスのシステム音量と「おやすみモード」を上書きします。" style="width:100%;" >}}

1. Datadog モバイルアプリで、**Settings** > **On-Call** に移動します。

2. **Critical Alerts** のトグルをオンにします。重要なアラートは、ミュートスイッチと「おやすみモード」を無視します。重要なアラートをオンにすると、デバイスのミュート設定や「おやすみモード」の設定に関係なく、システムは重要なアラート音を再生します。

3. iOS のシステム設定内で、**Critical Alerts** のトグルがオンになっていることを確認してください。モバイルアプリに必要な権限を付与していることを確認してください。

4. Notification Preferences セクションで、**High Urgency Notifications** および/または **Low Urgency Notifications** 用のデバイスを選択します。

5. **Test push notifications** をタップして、重要なプッシュ通知の設定をテストします。

{{% /tab %}}
{{% tab "Android" %}}

{{< img src="mobile/push_notification/android_critical_may_2025.png" alt="Android デバイスのシステム音量と「通知をミュート」を上書きします。" style="width:100%;" >}}

1. Datadog モバイルアプリで、**Settings** > **On-Call** に移動します。

{{< img src="mobile/push_notification/android_allow_notification_may_2025.png" alt="Android デバイスのシステム音量と「通知をミュート」を上書きします。" style="width:100%;" >}}

2. 通知の権限がない場合は、**Bypass Do Not Disturb** をタップし、システム設定で **Allow notifications** を有効にします。

{{< img src="mobile/push_notification/android_override_system_may_2025.png" alt="Android デバイスのシステム音量と「通知をミュート」を上書きします。" style="width:100%;" >}}

3. 次に **Bypass Do Not Disturb** をタップし、システム設定で High Urgency On-Call 向けに **Override Do Not Disturb** を有効にします。

**Samsung の場合:**デバイスの **Settings** > **Notifications** > **Do Not Disturb** > **App notification** オプションに移動します。Do Not Disturb をバイパスするアプリとして Datadog を選択します。

{{< img src="mobile/push_notification/android_override_system_volume_may_2025.png" alt="Android デバイスのシステム音量と「通知をミュート」を上書きします。" style="width:100%;" >}}

4. システム音量を上書きするには、**Override system volume** をタップし、システム設定で **Mode access** を許可して **Override system volume** をオンにします。

5. Web 上で、**High Urgency Notifications** および/または **Low Urgency Notifications** の通知設定を行います。

6. **Test push notifications** をタップして、重要なプッシュ通知の設定をテストします。

<div class="alert alert-warning">
Android を仕事用プロファイルで使用している場合、Datadog モバイルアプリはシステム音量や「通知をミュート」の設定をバイパスできません。Datadog は、組織のポリシー次第ですが、個人用プロファイルに Datadog モバイルアプリをインストールすることを推奨しています。
</div>

{{% /tab %}}
{{< /tabs >}}
### 重要なプッシュ通知のカスタムサウンドと音量 {#custom-sounds-and-volume-for-critical-push}
緊急度の高い通知について、システムサウンドと音量設定をカスタマイズすることを Datadog は強く推奨します。これにより、アラートがより明確で認識しやすくなるだけでなく、注意を引く効果も高まります。通知設定をテストして、期待どおりに動作することを確認してください。

### テレフォニーチャンネル (音声通話および SMS) {#telephony-channels-voice-calls-and-sms}

信頼性を確保するため、Datadog はローテーションされる電話番号セットを使用して連絡します。Datadog On-Call からの通話やメッセージをスマートフォンが識別できるように、デジタル連絡先カードを作成できます。このカードは、Datadog の最新の電話番号で自動的に更新されます。システム設定でこの連絡先に特別な権限を割り当てることで、おやすみモードの回避など、機能を強化できます。

{{< tabs >}}
{{% tab "iOS" %}}

1. Datadog モバイルアプリで、{{< ui >}}Settings{{< /ui >}} > {{< ui >}}Notifications{{< /ui >}} > {{< ui >}}On-Call{{< /ui >}} に移動します。

2. **Automatic Contact Card Sync** をオンに切り替えます。これにより「Datadog On-Call」という名前の連絡先が作成され、Datadog の最新の電話番号で定期的に更新されます。

3. この連絡先が作成されたら、iOS のシステム設定を開き、**Focus** > **Do Not Disturb** に移動します。

4. **People** で、Datadog On-Call の連絡先からの通知を許可します。Datadog プッシュアプリケーションの重要な通知を有効にしている場合、Datadog モバイルアプリも **Apps** (アプリ) の下に表示されます。

5. サイレントモードをバイパスするには、Datadog On-Call の連絡先に移動 >> **Ringtone** をタップ >> **Emergency Bypass** を有効にします。
{{% /tab %}}

{{% tab "Android" %}}

{{< img src="incident_response/on-call/guides/configure-mobile-device-for-on-call/android_sync_card_may_2025.png" alt="Android デバイスの SMS および音声通話の「おやすみモード」を上書きします。" style="width:100%;" >}}

1. Datadog モバイルアプリで、**Settings** > **On-Call** に移動します。

2. **Phone & SMS** で、**Automatic Contact Card Sync** を有効にします。これにより「Datadog On-Call」という名前の連絡先が作成され、Datadog の最新の電話番号で定期的に更新されます。

3. この連絡先が作成されたら、お気に入りとしてマークします。

4. Android のシステム設定を開き、**Sound & vibration** > **Do Not Disturb** に移動します。Datadog On-Call の連絡先に対して例外を作成します。

{{% /tab %}}
{{< /tabs >}}

<div class="alert alert-info">
<a href="https://datadog-on-call.s3.amazonaws.com/datadog-on-call.vcf">Datadog On-Call の連絡先カードの最新バージョンをダウンロードします</a>。<strong>注</strong>: 連絡先カードは予告なく変更される場合があります。
</div>

## On-Call モバイルウィジェット {#on-call-mobile-widgets}
On-Call のホーム画面ウィジェットとロック画面ウィジェットを追加して、Pages やシフトに簡単にアクセスします。

### On-Call ホーム画面ウィジェット {#on-call-home-screen-widget}

Datadog ウィジェットを使用して、モバイルホーム画面で On-Call シフトと On-Call Pages を表示します。

On-Call シフトウィジェットは、以下でフィルタリングしてカスタマイズできます。

- Organization
- 期間

On-Call Page ウィジェットは、以下の項目でフィルタリングしてカスタマイズできます。

- Organization
- チーム
- 順序

**注**: On-Call Pages ウィジェットに追加のフィルターを設定できます。

#### On-Call シフトウィジェットを編集 {#edit-an-on-call-shift-widget}

{{< tabs >}}
{{% tab "iOS" %}}

{{< img src="mobile/widgets/ios_shifts_widget_may_2025.png" alt="iOS 画面に On-Call シフトウィジェットが表示されている、構成済みのホーム画面" responsive="true" style="width:100%; background:none; border:none; box-shadow:none;">}}

1. ウィジェットを長押しして構成します。
2. **Edit Widget** をタップして構成画面を表示します。
3. On-Call シフトを表示する **Organization** と **Period** を選択します。
4. ウィジェットの外側をタップして選択内容を確定し、構成画面を終了します。


{{% /tab %}}
{{% tab "Android" %}}

{{< img src="mobile/widgets/android_shifts_widget_may_2025.png" alt="Android 画面に On-Call シフトウィジェットが表示されている、構成済みのホーム画面" responsive="true" style="width:100%; background:none; border:none; box-shadow:none;">}}

1. ウィジェットをタップして構成します。
2. On-Call シフトを表示する **Organization** と **Time Period** を選択します。
3. **✓** をタップして構成を保存します。
4. ウィジェットを長押しして、好みに合わせてサイズを変更します。

{{% /tab %}}
{{< /tabs >}}

### On-Call ロック画面ウィジェット {#on-call-lock-screen-widget}

On-Call ロック画面ウィジェットには、On-Call ステータスが表示されます。ロック画面ウィジェットが利用できるのは iOS のみです。

1. ロック画面を長押しします。
2. **Customize** をタップし、**Lock Screen** をタップします。
3. ロック画面のウィジェットスペースをタップして、**Add Widgets** カードを表示します。
4. **Datadog** アプリまでスクロールしてタップします。
4. On-Call ロック画面ウィジェットをタップします。
5. ロック画面のウィジェットをタップして、構成パネルを表示します。
6. On-Call ステータスを表示する組織を選択します。

**注**: 新しいウィジェットを追加するには、ロック画面に空きスペースが必要です。ロック画面のウィジェットを削除するには、削除したいウィジェットの左上にある **-** ボタンをタップします。

## トラブルシューティング {#troubleshooting}
トラブルシューティングのヘルプについては、[Datadog サポートにお問い合わせ][2]ください。また、[Datadog 公開 Slack][3] [#mobile-app][4] チャンネルでメッセージをお送りいただくことも可能です。

[1]: /ja/mobile/?tab=ios
[2]: /ja/help/
[3]: https://chat.datadoghq.com/
[4]: https://datadoghq.slack.com/archives/C0114D5EHNG