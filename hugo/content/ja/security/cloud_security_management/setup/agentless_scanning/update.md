---
further_reading:
- link: /security/cloud_security_management/setup/agentless_scanning/enable
  tag: ドキュメント
  text: エージェントレススキャンの有効化
- link: /security/cloud_security_management/agentless_scanning
  tag: ドキュメント
  text: クラウドセキュリティのエージェントレススキャン
title: エージェントレススキャンの更新
---
このページの手順は、セルフホスト型スキャナーに適用されます。Datadog ホスト型のスキャンを使用している場合、Datadog が自動的にスキャナーを更新するため、操作は不要です。詳細については、[スキャナーの実行場所を選択する][4]を参照してください。

スキャナーインスタンスは 24 時間ごとに置き換えられ、デプロイメントで固定されたスキャナーバージョンの最新パッチリリースがインストールされます。新しいスキャナーバージョン、権限の変更、およびインフラストラクチャの修正を適用するには、デプロイメントを更新します。

<div class="alert alert-warning">デプロイメントでスキャナーのバージョンを上書きしないでください ( <code>ScannerVersion</code> CloudFormation パラメータ、 <code>scanner_version</code> Terraform 変数、または <code>DD_AGENTLESS_VERSION</code> カスタム cloud-init スクリプト内)。各テンプレートおよびモジュールのリリースで、推奨されるスキャナーのバージョンが設定されます。バージョンを固定すると、テンプレートやモジュールを更新した後でも、スキャナーは更新を受信できなくなります。すでに設定している場合は、デフォルトが適用されるように削除します。</div>

## CloudFormation スタックの更新 {#update-the-cloudformation-stack}

Datadog は、新機能やバグ修正がリリース時に利用できるよう、CloudFormation スタックを定期的に更新することを推奨します。

1. AWS コンソールにログインし、[CloudFormation Stacks](CloudFormation スタック) ページに移動します。
1. 親 {{< ui >}}DatadogIntegration{{< /ui >}} スタックを展開して、ネストされたサブスタックを表示します。{{< ui >}}DatadogIntegration-DatadogAgentlessScanning-...{{< /ui >}} サブスタックを選択し、[{{< ui >}}Update{{< /ui >}}]をクリックしてから、[{{< ui >}}Update nested stack{{< /ui >}}]をクリックします。
1. [{{< ui >}}Replace existing template{{< /ui >}}]をクリックします。
1. 以下の S3 URL: `https://datadog-cloudformation-template-quickstart.s3.amazonaws.com/aws/<VERSION>/datadog_agentless_scanning.yaml` で、`<VERSION>` を [aws_quickstart/version.txt][1] にあるバージョンに置き換えます。その URL を [{{< ui >}}Amazon S3 URL{{< /ui >}}] フィールドに貼り付けます。
1. [{{< ui >}}Next{{< /ui >}}]をクリックして、続く数ページは変更せずに進み、フォームを送信します。

## Terraform モジュールの更新 {#update-the-terraform-module}

Agentless Scanner モジュールの `source` 参照を最新リリースに更新します。最新バージョンは [GitHub Releases][2] で確認できます。

使用例については、[GitHub リポジトリ][3]を参照してください。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/cloudformation-template/blob/master/aws_quickstart/version.txt
[2]: https://github.com/DataDog/terraform-module-datadog-agentless-scanner/releases
[3]: https://github.com/DataDog/terraform-module-datadog-agentless-scanner/tree/main/examples
[4]: /ja/security/cloud_security_management/setup/agentless_scanning#choose-where-scanners-run