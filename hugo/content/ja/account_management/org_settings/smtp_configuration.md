---
description: 独自の SMTP サーバーを接続して、独自のドメインからステータスページのサブスクリプションメールを送信します。
further_reading:
- link: /incident_response/status_pages/
  tag: ドキュメント
  text: ステータスページ
title: SMTP 設定
---
## 概要 {#overview}

[Organization Settings](組織設定) の [SMTP Configuration](SMTP 設定) ページでは、独自の SMTP サーバーを接続できます。これにより、ステータスページのサブスクリプションメールを、Datadog のデフォルトの送信元アドレスではなく、独自のドメインから送信できます。これにより、ブランディングが向上し、サブスクライバーの信頼が高まり、通知がスパムとしてフィルタリングされる可能性が低くなります。

<div class="alert alert-danger">次の権限が必要です: <code>org_management</code> SMTP サーバーを追加および管理する権限。</div>

## SMTP サーバーを追加 {#add-an-smtp-server}

1. Datadog で、[**[Organization Settings]** > **[SMTP Configuration]**][1] に移動します。
1. **[Add SMTP Server](SMTP サーバーを追加)** をクリックします。
1. メールプロバイダーから提供された情報を必須フィールドに入力し、**[Add SMTP Server]** をクリックします。
1. サーバーを選択し、**[Test Connection](接続をテスト)** をクリックして設定を検証します。

SMTP サーバーを追加して検証した後、[ステータスページ][2] のメール送信者ドメインとしてそのサーバーを選択できます。

<div class="alert alert-info">
選択した SMTP サーバーで障害が発生した場合、通知は <strong>[Datadog Default]</strong> (<code>no-reply@dtdg.co</code>).
</div>

## サポートされているプロバイダー {#supported-providers}

以下のメールプロバイダーがサポートされています。

| プロバイダー | SMTP ホスト | TLS ポート |
|---|---|---|
| SendGrid | `smtp.sendgrid.net` | 587, 465 |
| Mailgun | `smtp.mailgun.org` | 587, 465 |
| Amazon SES | `*.amazonaws.com` | 587, 465 |
| Postmark | `smtp.postmarkapp.com` | 587, 465 |
| SparkPost | `smtp.sparkpostmail.com` | 587, 465 |
| Mandrill (Mailchimp Transactional) | `smtp.mandrillapp.com` | 587, 465 |
| Brevo (旧 Sendinblue) | `smtp-relay.brevo.com` | 587, 465 |
| Elastic Email | `smtp.elasticemail.com` | 587, 465 |
| Google Workspace / Gmail | `smtp.gmail.com` | 587, 465 |
| Google Workspace / Gmail (リレー) | `smtp-relay.gmail.com` | 587, 465 |
| Microsoft 365 / Outlook | `smtp.office365.com` | 587, 465 |

プロバイダーがリストにない場合は、[リクエストを送信][3]して追加を依頼してください。

## 関連記事 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/organization-settings/smtp-configuration/smtp-servers
[2]: /ja/incident_response/status_pages/subscriptions/#configure-a-custom-email-sender-domain
[3]: https://app.datadoghq.com/forms/share/0e60439939478dc5063c2bc665a8cfdaf1b9ec19f6df55821c82096cbd3f9672