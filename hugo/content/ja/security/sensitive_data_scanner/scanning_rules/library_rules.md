---
aliases:
- /ja/sensitive_data_scanner/library_rules/
- /ja/sensitive_data_scanner/scanning_rules/library_rules
description: ログ、APM、RUM、クラウドストレージ全体でメールアドレス、クレジットカード番号、API キー、認証情報、IP アドレスなどの機密情報のパターンを検出するための
  Sensitive Data Scanner の定義済みルールライブラリを参照します。
further_reading:
- link: /security/sensitive_data_scanner/
  tag: ドキュメント
  text: Sensitive Data Scanner のセットアップ
title: Sensitive Data Scanner ライブラリルール
---
## 概要 {#overview}
スキャンルールライブラリは、メールアドレス、クレジットカード番号、API キー、認証トークンなどの一般的なパターンを検出するための定義済みルールのコレクションです。推奨キーワードは、ライブラリルールが作成される際にデフォルトで使用されます。

これらのルールは Datadog でも表示できます: 

1. [Sensitive Data Scanner][1] に移動します。
1. ページ右上の {{< ui >}}Scanning Rules Library{{< /ui >}} をクリックします。
1. ライブラリからスキャングループにルールを追加するには: <br />
   1. 追加するルールを選択します。<br />
   1. {{< ui >}}Add Rules to Scanning Group{{< /ui >}} をクリックします。<br />
   1. [Sensitive Data Scanner のセットアップ][2] の手順に従って、セットアップを完了します。

<div class="alert alert-info">ほとんどのライブラリルールは、すべてのデータソース (Logs、APM、RUM、Agent Observability、Observability Pipelines、Secret Scanning、Cloud Storage) で利用できます。各ルールが対応するデータソースは、[<b>Available For</b>](利用可能な対象) 列で確認します。</div>

{{< multifilter-search resource="sds_rules" >}}

## ID によるライブラリルールの参照 {#reference-library-rules-by-id}

各ライブラリルールには、ライブラリルールの表に表示される [**Rule ID**](ルール ID) (標準パターン ID とも呼ばれます) があります。Datadog は、修正や明確化のためにライブラリルールの名前を変更する場合がありますが、ルール ID は変更されません。Terraform や API でスキャンルールを管理する場合は、名前の変更で構成が壊れないよう、ライブラリルールを名前ではなくルール ID で参照します。

### Terraform {#terraform}

[`datadog_sensitive_data_scanner_standard_pattern`][3] データソースで、`filter` の代わりに `standard_pattern_id` を設定します。これには、Datadog Terraform プロバイダー v4.5.0 以降が必要です。

```terraform
data "datadog_sensitive_data_scanner_standard_pattern" "aws_access_key" {
  # AWS Access Key ID Scanner
  standard_pattern_id = "OfGqX8R9TRqAcorxenl2fQ"
}

resource "datadog_sensitive_data_scanner_rule" "aws_access_key" {
  name                = data.datadog_sensitive_data_scanner_standard_pattern.aws_access_key.name
  group_id            = datadog_sensitive_data_scanner_group.mygroup.id
  standard_pattern_id = data.datadog_sensitive_data_scanner_standard_pattern.aws_access_key.id
  
  is_enabled          = true
  tags                = datadog_sensitive_data_scanner_group.mygroup.tags
}
```

### API {#api}

ライブラリルールから [スキャンルールを作成][4] 際は、`relationships.standard_pattern.data.id` にルール ID を設定します。すべてのライブラリルールとその ID を一覧表示するには、[標準パターンの一覧表示][5] エンドポイントを使用します。


## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/organization-settings/sensitive-data-scanner/
[2]: /ja/security/sensitive_data_scanner/?#add-scanning-rules
[3]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/data-sources/sensitive_data_scanner_standard_pattern
[4]: /ja/api/latest/sensitive-data-scanner/#create-scanning-rule
[5]: /ja/api/latest/sensitive-data-scanner/#list-standard-patterns