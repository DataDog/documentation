---
description: Datadog アカウントのログインエラーのトラブルシューティング
further_reading:
- link: /getting_started/site/
  tag: ドキュメント
  text: Datadog サイトの利用開始
- link: /account_management/saml/troubleshooting/
  tag: ドキュメント
  text: SAML トラブルシューティング
- link: /account_management/org_switching/
  tag: ドキュメント
  text: 組織の切り替え
- link: /account_management/saml/
  tag: ドキュメント
  text: SAML を使用したシングルサインオン
title: ログインのトラブルシューティング
---
## 概要 {#overview}

このページでは、一般的な Datadog のログインエラーのトラブルシューティング手順を説明します。ログインできないユーザーと、そのユーザーをサポートする Datadog 管理者を対象としています。

SAML エラーについては、[SAML トラブルシューティング][2]を参照してください。ログインはできるが間違った組織にアクセスしてしまう場合は、[組織の切り替え][3]を参照してください。

## 一般的なエラー {#common-errors}

以下のセクションから発生しているエラーや症状を見つけ、手順に従ってください。

### 「Your account may be in a different region」エラー {#your-account-may-be-in-a-different-region-error}

このエラーは、ログインページで認証情報を認証できない場合に表示されます。一般的な原因は、アカウントが属する Datadog サイトとは異なるサイトでログインしていることです。各サイトには独自のログインページがあり、あるサイトのアカウントは別のサイトでは機能しません。

1. ログインページのサイトセレクターでサイトを選択するか、そのサイトのログイン URL に直接アクセスします。サイトの全リストについては、[Datadog サイトの利用開始][4]を参照してください。
2. エラーが解決しない場合、またはアカウントがどのサイトに属しているか不明な場合は、全リージョン共通のログインページを使用します:
    1. エラーメッセージ内の {{< ui >}}Login (all regions){{< /ui >}} リンクを選択するか、[全リージョン共通のログインページ][1]にアクセスします。
    1. メールアドレスを入力します。
    1. Datadog からメールで送信された 8 桁の確認コードを入力します。
    1. 組織を選択します。

<div class="alert alert-info">全リージョン共通のログインは、US1-FED では利用できません。</div>

### 確認コードまたはパスワードリセットのメールが届かない {#the-verification-code-or-password-reset-email-does-not-arrive}

スパムフィルタや会社のメールフィルタリングによって、確認コードやパスワードリセットのメールがブロックされることがあります。メッセージが、想定とは異なるアドレスに送信されている可能性もあります。

- 迷惑メールフォルダまたはジャンクメールフォルダを確認します。
- Datadog アカウントに使用しているメールアドレスを入力したことを確認します。
- Datadog からのメッセージがメールフィルタリングによってブロックされていないか、会社の IT チームに問い合わせてください。確認コードのメールは `no-reply@dtdg.co` から送信されます。

組織でシングルサインオン (SSO) または Google サインインが必須の場合、パスワードリセットは適用されません。<a href="#a-password-does-not-work-in-an-organization-that-requires-sso-or-google-sign-in">SSO または Google サインインが必須の組織でパスワードが機能しない場合を参照してください。

### SSO または Google サインインが必須の組織でパスワードが機能しない場合 {#a-password-does-not-work-in-an-organization-that-requires-sso-or-google-sign-in}

Datadog 管理者は、組織で許可するログイン方法を制限できます。SAML シングルサインオンまたは Google サインインのみが許可されている場合、以前は正しかったパスワードでも機能しません。

- 組織で使用するログイン方法について、Datadog 管理者または IT チームに問い合わせてください。
- ログインページで、SAML の場合は {{< ui >}}Using Single Sign-On?{{< /ui >}} を選択するか、{{< ui >}}Sign in with Google{{< /ui >}} を選択します。
- Datadog 管理者は、{{< ui >}}Organization Settings{{< /ui >}} の [Login Methods][5](ログイン方法) ページで許可されている方法を確認できます。

シングルサインオンを選択した後に SAML エラーが発生する場合は、[SAML トラブルシューティング][2]を参照してください。

### 招待の有効期限切れ、またはアカウントの無効化 {#an-invite-has-expired-or-the-account-is-not-active}

招待には有効期限があり、一度も有効化されていないアカウントや無効化されたアカウントではログインできません。

- Datadog 管理者に新しい招待を送信してもらうか、アカウントが有効であることを確認してもらってください。
- 最新の招待メールを開き、その中のリンクを使用します。

### MFA デバイスにアクセスできない場合 {#you-do-not-have-access-to-your-mfa-device}

認証アプリにアクセスできない場合は、ログイン時に {{< ui >}}Don't have access to your authenticator?{{< /ui >}} を選択します。その後、リカバリコードを使用するか、メールでワンタイムリカバリリンクをリクエストできます。手順については、[MFA リカバリ][7]および [MFA レスキュー][8]を参照してください。

どちらの方法も機能しない場合は、アクセスを回復するために Datadog 管理者または [Datadog Support](#contact-datadog-support) に連絡してください。

### ログインページのエラーまたはブラウザで繰り返されるリダイレクト {#the-login-page-fails-or-keeps-redirecting-in-the-browser}

ブラウザの Cookie や拡張機能は、特に複数の Datadog サイトや組織を切り替える場合に、ログインフローを中断させることがあります。

- プライベートウィンドウまたはシークレットウィンドウを試します。
- Datadog サイトのドメイン (例: `datadoghq.com` または `datadoghq.eu`) の Cookie を削除します。
- 別のブラウザを試します。

## Datadog サポートへの問い合わせ {#contact-datadog-support}

これらの手順で問題が解決しない場合は、[Datadogサポートに連絡][6]してください。ログインを試みた際の画面録画と、以下の質問への回答を添えてください:

- ログインできないのはあなただけですか、それとも Datadog 組織の全員が影響を受けていますか？
- どの Datadog 組織およびサイトにアクセスしようとしていますか (例: US1、US3、EU1)？
- ログイン方法は、パスワード、Google、SAML シングルサインオンのどれですか？SAML の場合、どの ID プロバイダー (IdP) を使用していますか？
- 正確なエラーメッセージは何ですか？

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://login.datadoghq.com/preview
[2]: /ja/account_management/saml/troubleshooting/
[3]: /ja/account_management/org_switching/
[4]: /ja/getting_started/site/
[5]: https://app.datadoghq.com/organization-settings/login-methods
[6]: /ja/help/
[7]: /ja/account_management/multi-factor_authentication/#mfa-recovery
[8]: /ja/account_management/multi-factor_authentication/#mfa-rescue