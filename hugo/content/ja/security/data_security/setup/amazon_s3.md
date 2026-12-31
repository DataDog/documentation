---
description: AWS (Amazon Web Services) アカウントにデプロイした Agentless スキャナーを使用し、Data Security
  で Amazon S3 バケット内の機密データをスキャンします。
disable_toc: false
further_reading:
- link: /security/cloud_security_management/setup/agentless_scanning/enable/
  tag: ドキュメント
  text: Agentless Scanning の有効化
- link: /remote_configuration/
  tag: ドキュメント
  text: Remote Configuration
- link: /security/data_security/findings/
  tag: ドキュメント
  text: Data Security の検出結果の調査
title: Amazon S3 向け Data Security のセットアップ
---
{{< callout url="https://www.datadoghq.com/product-preview/dspm/" btn_hidden="false" header="プレビューへの参加">}}
Data Security は現在プレビュー版です。アクセスをリクエストするには、フォームに記入します。
{{< /callout >}}

## 概要 {#overview}

Data Security は、お客様が AWS アカウントにデプロイする EC2 (Elastic Compute Cloud) インスタンスである Agentless スキャナーを使用して、Amazon S3 バケットをスキャンします。スキャナーはバケットごとに最大 1,000 個のファイルを読み取り、一致箇所のメタデータのみを Datadog に送信します。スキャンされたデータが AWS アカウントから外部へ送信されることはありません。Data Security は、各バケットを 7 日間に最大 1 回スキャンします。

Data Security は、CSV (カンマ区切り値)、JSON (JavaScript Object Notation)、Parquet、プレーンテキスト、Microsoft Office (DOCX、XLSX、PPTX など)、OpenDocument (ODT など)、および ZIP ファイルをスキャンします。画像、バイナリファイル、その他の形式はスキップされます。

## 前提条件 {#prerequisites}

- お客様の Datadog ロールに Data Scanner Write 権限が付与されていること。
- スキャナーがスキャン対象のバケットに対して、`s3:GetObject`、`s3:ListBucket`、`kms:Decrypt`、`kms:GenerateDataKey` の権限を持っていること。Datadog が提供する CloudFormation テンプレートおよび Terraform モジュールには、これらの権限が含まれています。
- 組織で [Remote Configuration][1] が有効になっており、スキャナーで使用される API (アプリケーションプログラミングインターフェース) キーでも Remote Configuration が有効になっています。

## コスト {#costs}

スキャナーはお客様の AWS アカウント内で実行されるため、そのコンピューティングコストとネットワークコストは AWS の請求書に記載されます。見積もりについては、[Datadog Customer Success Manager][5] にお問い合わせください。

## AWS アカウントを追加 {#add-an-aws-account}

その AWS アカウントで既に Cloud Security 向けの Agentless Scanning が実行されている場合は、追加する必要はありません。[Data Security configuration page][2] の {{< ui >}}AWS{{< /ui >}} タブで、アカウントを編集します。{{< ui >}}Enable Sensitive Data Scanner{{< /ui >}} の下で、{{< ui >}}Enabled{{< /ui >}} トグルをオンにします。

AWS アカウントを追加するには: 

1. [Data Security configuration page][2] に移動し、{{< ui >}}AWS{{< /ui >}} タブをクリックします。
1. AWS アカウントを追加します。以下のいずれかの方法を選択します。
   - {{< ui >}}CloudFormation{{< /ui >}} (単一アカウントの場合)。
   - {{< ui >}}Manual setup{{< /ui >}} ([Terraform module for Agentless scanners][3] を使用する場合)。
   - {{< ui >}}Multiple accounts{{< /ui >}} (CloudFormation StackSet を使用する場合)。
1. ダイアログのステップに従います。各方法の詳細については、[Enable Agentless Scanning][4] を参照してください。

## スキャンするバケットの選択 {#choose-the-buckets-to-scan}

{{< ui >}}AWS{{< /ui >}} タブでは、スキャングループによって Data Security がスキャンするバケットを定義します。スキャングループでは、AWS タグを含む {{< ui >}}Define resources to scan{{< /ui >}} フィルターを使用してバケットを選択します。プレビューには、フィルターに一致するバケットが一覧表示されます。

## スキャンを無効にする{#disable-scanning}

1. [Data Security configuration page][2] に移動し、{{< ui >}}AWS{{< /ui >}} タブをクリックします。
1. AWS アカウントを編集します。{{< ui >}}Enable Sensitive Data Scanner{{< /ui >}} の下で、{{< ui >}}Enabled{{< /ui >}} トグルをオフにします。

AWS アカウントからスキャナーを削除するには、それらを作成した CloudFormation スタックまたは Terraform リソースを削除します。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/remote_configuration/
[2]: https://app.datadoghq.com/sensitive-data-scanner/configuration/data-security/aws
[3]: https://github.com/DataDog/terraform-module-datadog-agentless-scanner
[4]: /ja/security/cloud_security_management/setup/agentless_scanning/enable/
[5]: mailto:success@datadoghq.com