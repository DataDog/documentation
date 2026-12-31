---
description: Datadog のメールがフィルタリングされたり抑制されたりしないよう、Datadog を組織の信頼できるメール送信者に追加し、送信者認証を確認します。
further_reading:
- link: /account_management/email_delivery/troubleshooting_email_delivery/
  tag: ドキュメント
  text: すでに失敗したメールのトラブルシューティング
- link: /account_management/email_delivery/how_email_delivery_works/
  tag: ドキュメント
  text: バウンスと抑制の意味
private: true
site_support_id: email_delivery
title: 信頼性の高い配信の設定
---
## 概要 {#overview}

Datadog は、複数のアドレスとドメインからメールを送信します。このページを、組織のメールインフラストラクチャを管理している担当者と共有します。

## Datadog を信頼できる送信者に追加する {#add-datadog-to-your-trusted-senders}

<div class="alert alert-warning">許可された送信者は、スパムフィルタリングやなりすましフィルタリングをバイパスします。送信者認証 (SPF(Sender Policy Framework)、DKIM(DomainKeys Identified Mail)、DMARC(Domain-based Message Authentication, Reporting, and Conformance)) もバイパスするエントリは、本来フィルタリングされるはずのメールを攻撃者が配信できるリスクを生じさせます。これらのエントリに対して認証チェックを無効にしないでください。追加した例外を監視します。</div>

Datadog のメールが環境内でフィルタリングされている場合は、組織のメールセキュリティポリシーに沿った方法で、以下の送信者を信頼できるソースとして追加します。

これらを個別のメールアドレスとして追加します。

```text
noreply@datadoghq.com
alert@datadoghq.com
billing@datadoghq.com
marketplace-subscriptions@datadoghq.com
trust@datadoghq.com
security@datadoghq.com
```

これらをドメインとして追加します。

```text
dtdg.co
dtdg.eu
admin.dtdg.co
dtdg-trial.co
admin.dtdg.eu
dtdg-trial.eu
ddog-gov.com
```

**注**: これらのアドレスとドメインはすべて Datadog が所有しています。このリストは完全ではない可能性があります。ここに記載されていない送信者から Datadog のメールを受信した場合は、[Datadog サポート][1] までお問い合わせください。

## 送信者認証を確認する {#check-your-sender-authentication}

Datadog はこれらのドメインに対して SPF および DKIM レコードを公開しているため、Datadog からのメールはインバウンド認証チェックを通過するはずです。通過しない場合は、受信者のアドレスと概算の送信時刻を添えて [Datadog サポート][1] までお問い合わせください。

すでに発生した送信失敗については、[メールの送信が失敗する一般的な理由][2] を参照してください。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/help/
[2]: /ja/account_management/email_delivery/troubleshooting_email_delivery/#common-reasons-email-fails