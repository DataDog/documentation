---
description: Weekly Security Digest を、標準の Cloud SIEM、Cloud Security、Code Security、および
  App and API Protection ダッシュボードのスケジュールレポートに置き換えます。
disable_toc: false
further_reading:
- link: /dashboards/sharing/scheduled_reports/
  tag: ドキュメント
  text: スケジュールレポート
- link: /dashboards/
  tag: ドキュメント
  text: ダッシュボード
- link: /bits_ai/bits_chat/
  tag: ドキュメント
  text: Bits Chat
title: Weekly Security Digestからスケジュールレポートへの移行
---
## 概要 {#overview}

Weekly Security Digest は非推奨となりました。2027-01-18 をもって、Datadog はダイジェストの送信を停止し、既存のサブスクリプションを無効にします。これらのサブスクリプションは、{{< ui >}}Security{{< /ui >}} > {{< ui >}}Configuration{{< /ui >}} > [{{< ui >}}Reports{{< /ui >}}][1] で管理されます。

セキュリティアクティビティの定期的な概要を継続して受け取るには、代わりに標準のセキュリティダッシュボードでレポートをスケジュールします。[スケジュールレポート][2] は、ダッシュボードを PDF(ポータブルドキュメントフォーマット) として定期的に送信し、ダイジェストよりも詳細な制御を可能にします: 

- **コンテンツ**: 送信するダッシュボード、対象期間、およびフィルタリングに使用するテンプレート変数の値を指定します。独自のダッシュボードを送信することも可能です。
- **頻度**: レポートを送信する頻度と時刻を選択します。
- **受信者**: レポートをメールアドレス、Slackチャンネル、またはMicrosoft Teamsチャンネルに送信し、ユーザーごとではなくレポート全体で受信者を管理します。

## 前提条件{#prerequisites}

- **Dashboards Report Write** [権限][3] が必要です。
- 組織でスケジュールレポートを有効にする必要があります。**Org Management**権限を持つユーザーは、{{< ui >}}Organization Settings{{< /ui >}} > [{{< ui >}}Public Sharing{{< /ui >}}][4] > {{< ui >}}Settings{{< /ui >}}で有効にできます。
- レポートを Slack または Microsoft Teams に送信するには、[Slack][5] または [Microsoft Teams][6] のインテグレーションをインストールします。

## セキュリティダッシュボードからレポートをスケジュール{#schedule-a-report-from-a-security-dashboard}

製品のホームページまたはダッシュボード自体から {{< ui >}}Schedule Report{{< /ui >}} ダイアログを開くことができます。どちらのエントリポイントも、標準ダッシュボードとカスタムダッシュボードの両方で機能します。

### 製品のホームページから{#from-the-product-homepage}

1. レポートを作成する製品のホームページに移動します: 
   - [Cloud SIEM][10]
   - [Cloud Security][11]
   - [Code Security][12]
   - [App and API Protection][13]
1. サイドナビゲーションで {{< ui >}}Dashboards{{< /ui >}} セクションに移動し、送信するダッシュボードを見つけます。ダッシュボードのアクションメニューを開き、{{< ui >}}Schedule a report{{< /ui >}} を選択します。ダッシュボードが新しいタブで開き、{{< ui >}}Schedule Report{{< /ui >}} ダイアログが表示されます。

   または、ダッシュボードを開き、[ダッシュボードから](#from-the-dashboard) セクションにあるいずれかのエントリポイントを使用します。
1. [レポートの設定](#set-up-the-report) セクションの説明に従って、レポートを設定します。

**注**: Workload Protection ダッシュボードなど一部のダッシュボードは、標準のダッシュボードではなく、組み込みの製品ページとして開きます。これらのページで、{{< ui >}}Schedule Report{{< /ui >}} ボタンをクリックします。

### ダッシュボードから{#from-the-dashboard}

ダッシュボードを開き、次のいずれかの手順を使用します。

- {{< ui >}}Configure{{< /ui >}} をクリックし、{{< ui >}}Schedule a report{{< /ui >}} を選択します。ダッシュボードに既にレポートがある場合、この項目は {{< ui >}}Manage reports{{< /ui >}} と表示され、その後にレポート数が続きます。
- {{< ui >}}Share{{< /ui >}} をクリックし、{{< ui >}}Schedule report{{< /ui >}} を選択します。

どちらの手順からも {{< ui >}}Schedule Report{{< /ui >}} ダイアログが開きます。ダッシュボードに既にレポートがある場合、{{< ui >}}Manage reports{{< /ui >}} がそれらを最初に一覧表示します。そこから、新しいレポートを追加するか、編集するレポートを選択します。

### レポートの設定{#set-up-the-report}

{{< ui >}}Schedule Report{{< /ui >}}ダイアログには3つのステップがあります。

1. **スケジュールの設定**: レポートの送信頻度と送信時刻を選択します。スケジュールプレビューには、今後のレポート送信日が一覧表示されます。
1. **レポートの設定**: {{< ui >}}Report Name{{< /ui >}} を入力し、レポートの対象となる {{< ui >}}Time Frame{{< /ui >}} を選択します。この期間は、ダッシュボードの期間とは異なる場合があります。レポートをフィルタリングするには、{{< ui >}}Variables{{< /ui >}} の下にある {{< ui >}}Edit Variables{{< /ui >}} をクリックし、テンプレート変数の値を設定します。これらの値は、ダッシュボードのデフォルト設定を変更するものではありません。
1. **受信者の追加**: メールアドレスを入力するか、Slack または Microsoft Teams のチャンネルを選択します。自分のメールアドレスがデフォルトで追加されますが、削除できます。

必要に応じて、{{< ui >}}Send Test Email{{< /ui >}} または {{< ui >}}Send Test Message{{< /ui >}} をクリックしてレポートをプレビューします。次に、{{< ui >}}Schedule Report{{< /ui >}} をクリックします。

各設定の詳細については、[Scheduled Reports][2] を参照します。

### レポートの管理{#manage-your-reports}

ダッシュボードのレポートを確認、一時停止、編集、または削除するには、ダッシュボードを開いて {{< ui >}}Configure{{< /ui >}} > {{< ui >}}Manage reports{{< /ui >}} をクリックします。ダッシュボードには複数のレポートを設定でき、それぞれに独自のスケジュール、期間、受信者を指定できます。詳細については、[レポートの管理][7] を参照します。

## Bits AI による独自のダッシュボードの作成 {#build-your-own-dashboard-with-bits-ai}

標準のダッシュボードでカバーされていないデータについてレポートを作成するには、独自のダッシュボードを作成し、そのダッシュボードのレポートをスケジュールします。

1. [Bits Chat][8] を開き、必要なダッシュボードについて説明します。例: 
   - `Build me a dashboard that shows new high and critical Cloud SIEM signals by rule and by source over the last seven days`
   - `Build me a dashboard that shows open critical vulnerabilities by service and by team`
1. Bits AI が作成したダッシュボードを確認し、必要に応じてウィジェットを編集します。レポートは、iframe や画像ウィジェットなど、一部のウィジェットタイプをサポートしていません。全リストについては、[サポートされていないウィジェットタイプ][9] を参照します。
1. 保存を求められたら、ダッシュボードを保存します。
1. ダッシュボード上で {{< ui >}}Configure{{< /ui >}} をクリックし、{{< ui >}}Schedule a report{{< /ui >}} を選択して、[レポートの設定](#set-up-the-report) の手順に従います。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/configuration/reports
[2]: /ja/dashboards/sharing/scheduled_reports/
[3]: /ja/account_management/rbac/permissions/
[4]: /ja/account_management/org_settings/#public-sharing
[5]: /ja/integrations/slack/
[6]: /ja/integrations/microsoft_teams/
[7]: /ja/dashboards/sharing/scheduled_reports/#managing-reports
[8]: /ja/bits_ai/bits_chat/
[9]: /ja/dashboards/sharing/scheduled_reports/#unsupported-widget-types
[10]: https://app.datadoghq.com/security/siem/home
[11]: https://app.datadoghq.com/security/csm
[12]: https://app.datadoghq.com/security/code-security/summary
[13]: https://app.datadoghq.com/security/appsec/landing