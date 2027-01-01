---
aliases:
- /ja/security_platform/guide/automate-the-remediation-of-detected-threats/
- /ja/security_platform/cloud_siem/guide/automate-the-remediation-of-detected-threats/
further_reading:
- link: /security/cloud_siem/triage_and_investigate/investigate_security_signals
  tag: ドキュメント
  text: シグナルエクスプローラーでシグナルの調査を開始する
- link: https://learn.datadoghq.com/courses/cloud-siem-automated-remediation
  tag: ラーニングセンター
  text: セキュリティワークフローによる脅威の調査と修復の自動化
title: Webhooks で検出された脅威の修復を自動化する
---
## 概要{#overview}

[Cloud SIEM][1] では、自動修復ワークフローをトリガーする検知ルールを設定できます。Datadog の [Webhook 統合][2] を使用して、[検知ルール][3] がトリガーされるたびに、自動化したいサービスにペイロードを配信する Webhook を設定してください。すべての Webhook ペイロードには、トリガーとなったイベントに関する情報と、ダウンストリームのサービスを開始するために使用できるカスタムメッセージが含まれています。Webhook URL を持つあらゆるサービスに対してコマンドを自動化してください。セキュリティオーケストレーションおよび自動化対応ツールは、着信 HTTP リクエストを受け入れ、これらの Webhook によって、ユーザーが定義した任意のワークフローが開始されます。

以下のセキュリティシナリオを選択して、修復の自動化を開始します。

{{% sec-hipaa-limits %}}

## 誤って構成されたセキュリティグループを削除する {#delete-misconfigured-security-groups}

クラウド環境では、誤って構成されたリソースは作成されたらすぐに削除することが重要です。このシナリオでは、[Webhook 統合][2] を構成して、クラウドプロバイダーの API 管理サービスに [Webhook][2] を送信できます。

{{< img src="security/security_monitoring/guide/automate-the-remediation-of-detected-threats/automation-diagram.png" alt="クラウドプロバイダーの API に送信される Webhook の図" >}}

設定が完了すると、AWS 環境内で AWS ユーザーが不適切に構成されたリソース（権限が過度に広いセキュリティグループやユーザーロールなど）を作成した場合、Datadog Log Management が関連するログを取り込み、それによってセキュリティグループベースの検知ルールがトリガーされます。このプロセスにより、Webhook の JSON ペイロードが指定された Amazon API Gateway URL に自動的に送信され、それが AWS Lambda 関数をアクティブ化して、問題のあるリソースを自動的に削除します。

## 不審な IP アドレスをブロックする {#ban-a-suspicious-ip-address}

認識できない IP アドレスからのサインインは、攻撃者が信頼されているユーザーの認証情報を操作してデータにアクセスしたり、お使いの環境内でのパーシステンスを獲得したりしている可能性があります。

この種の攻撃に対抗するには、選択した期間のアカウントの履歴データを分析し、クラウドログのこれまで見られなかった値を警告する[新値検出方法][4]が有効です。

まず、新値検出方法で[新しい検出ルール][5]を設定します。

そして、このルールがトリガーされたときに未知の IP を禁止するために、クラウドの Identity and Access Management (IAM) サービスにペイロードを送信する [Webhook][2] を設定します。

{{< img src="security/security_monitoring/guide/automate-the-remediation-of-detected-threats/webhook-ip.png" alt="不明な IP アドレスをブロックする新しい Webhook" >}}

次の例は、Datadog によってセキュリティシグナルが生成されたときに、関連する Webhook ペイロードがどのように見えるかを示しています。

{{< code-block lang="json" filename="webhook-payload.json" >}}
{
  "SECURITY_RULE_NAME": "Request from unexpected IP address",
  "SECURITY_SIGNAL_ID": "abcd1234",
  "SECURITY_SIGNAL_ATTRIBUTES": {
    "network": {
      "client": {
        "ip": [
          "1.2.3.4"
        ]
      }
    }
  }
}
{{< /code-block >}}

## アプリケーションの悪用および詐欺 {#application-abuse-and-fraud}

Datadog Cloud SIEM を使用すると、アプリケーション全体で [悪用や詐欺][6] のパターンを明らかにできます。たとえば、ユーザーが無効なクレジットカード情報を使用してアプリケーションで繰り返し購入を試みたときにトリガーされる [検知ルール][7] を設定してください。次に、ユーザーの資格情報を無効にするサービスに、修復手順を含むペイロードを送信する Webhook を設定してください。

次の例は、Datadog によってセキュリティシグナルが生成されたときに、関連する Webhook ペイロードがどのように見えるかを示しています。

{{< code-block lang="json" filename="webhook-payload.json" >}}
{
  "SECURITY_RULE_NAME": "Fraudulent Credit Card Authorizations",
  "SECURITY_SIGNAL_ID": "efgh5678",
  "SECURITY_SIGNAL_ATTRIBUTES": {
    "usr": {
      "id": "john.doe@your_domain.com"
    },
    "evt": {
      "name": "credit_card_authorization",
      "outcome": "fail"
    },
    "network": {
      "client": {
        "ip": [
          "1.2.3.4"
        ]
      }
    }
  }
}
{{< /code-block >}}

Datadog はセキュリティシグナルを生成し、違反行為だけでなく、IP アドレスやユーザー ID などの不審なユーザーの情報を詳細に説明します。また、Webhook ペイロードを使用してサービスに修復指示を送信し、ユーザーの認証情報を無効化します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/security/cloud_siem/
[2]: https://app.datadoghq.com/account/settings#integrations/webhooks
[3]: /ja/security/detection_rules/
[4]: https://www.datadoghq.com/blog/new-term-detection-method-datadog/
[5]: /ja/security/cloud_siem/detect_and_monitor/custom_detection_rules/create_rule/?cloud_siem_detection_rule_detection_method=new_value
[6]: https://www.datadoghq.com/blog/detect-abuse-of-functionality-with-datadog/
[7]: /ja/security/cloud_siem/detect_and_monitor/custom_detection_rules/create_rule/#define-your-search-query