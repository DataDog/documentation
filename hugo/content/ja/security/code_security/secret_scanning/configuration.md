---
algolia:
  tags:
  - static analysis
  - ci pipeline
  - SAST
  - secret scanning
description: Datadog Secret Scanning のルールとスキャン対象のファイルを構成します。
title: 構成
---
デフォルトでは、Datadog Secret Scanning は、[Sensitive Data Scanner の Secrets & Credentials カテゴリにあるすべてのルール][1]を使用して、有効なリポジトリをスキャンします。SDS の[{{< ui >}}Code{{< /ui >}}構成ページ][2]で、実行するルールのカスタマイズ、デフォルトルールの変更、カスタムルールの作成を行うことができます。

このページで説明されているルール、スキャングループ、カスタムルールは、Datadog で構成されます。リポジトリ内の構成ファイルを使用すると、スキャン対象のファイルを別途制御できます。[ファイル構成](#file-configuration)を参照してください。
## スキャングループ{#scanning-groups}
Secret Scanning ルールを構成するスキャングループは 2 つあります。
### 管理スキャングループ{#managed-scanning-group}
{{< callout url="https://www.datadoghq.com/product-preview/generic-secret-scanning-in-code/" header="コード内の汎用シークレットの検索" >}}
汎用シークレットスキャンはプレビュー版です。プロバイダーパターンに一致しない内部トークンやパスワードを検索します。
{{< /callout >}}

管理スキャングループは、Datadog のセキュリティチームによって管理されています。新しいルールやルールの更新が自動的に適用され、すべての組織でデフォルトで有効になっています。

{{< img src="/code_security/secret_scanning/managed_scanning_group_not_customized.png" alt="管理スキャングループ" style="width:100%;">}}

### カスタムルールスキャングループ{#custom-rule-scanning-group}
カスタムスキャングループは、ユーザー組織によって管理されます。[カスタム正規表現ルールを作成およびテスト][3]したり、SDS ルールライブラリからルールを追加したりできます。

{{< img src="/code_security/secret_scanning/custom_scanning_group.png" alt="カスタムスキャングループ" style="width:100%;">}}

## ルールの設定{#configuring-rules}
### デフォルトルールのカスタマイズ{#customizing-default-rules}
管理対象のデフォルトルールの重要度とキーワードをカスタマイズするには、ルールにカーソルを合わせ、右側の鉛筆アイコンをクリックします。
{{< img src="/code_security/secret_scanning/customize_default_rule.png" alt="ルールの編集" style="width:100%;">}}

編集ダイアログが開きます。
{{< img src="/code_security/secret_scanning/configure_default_rule.png" alt="ルール編集ポップアップ" style="width:100%;">}}

ルールを編集して右下の {{< ui >}}Update{{< /ui >}} をクリックすると、変更されたルールが管理スキャングループに {{< ui >}}Customized{{< /ui >}} として表示されます。

{{< img src="/code_security/secret_scanning/disable_rule.png" alt="管理グループ内のカスタマイズされたシークレットスキャンルール" style="width:100%;">}}

<div class="alert alert-info">カスタマイズされたルールは、Datadog のセキュリティチームから重要度やデフォルトのキーワードの更新を自動的に受け取ることはありません。ルールを管理状態に戻すには、カスタマイズされたルールにカーソルを合わせ、右側の復元アイコンをクリックします。 </div>

### カスタムルールの作成{#creating-custom-rules}
カスタムルールを作成するには、カスタムスキャングループに移動し、下部の {{< ui >}}Add scanning rule{{< /ui >}} または右上の {{< ui >}}Add rule{{< /ui >}} をクリックします。正規表現ルールを作成し、重要度とキーワードを設定します。有効にすると、次のコミット時に新しいルールでリポジトリがスキャンされます。

{{< img src="/code_security/secret_scanning/add_to_custom.png" alt="カスタムグループにルールを追加" style="width:100%;">}}

カスタムルールを更新するには、ルールにカーソルを合わせ、右側の鉛筆アイコンをクリックします。

### ルールの無効化{#disabling-rules}
右側の青いトグルをクリックして、ルールを無効にします。

<div class="alert alert-info">特定のルールが無効になると、そのルールによる既存の検出結果は、次のコミット時に Secret Scanning で自動的にクローズされます。</div>

## ファイル構成 {#file-configuration}

ルールは、[ルールの設定](#configuring-rules)セクションで説明されているように、Datadog で構成されます。Secret Scanning がどのファイルを読み取るかは、Code Security 設定の `secrets` キーで構成されます。Datadog で定義するか、リポジトリのルートにある `code-security.datadog.yaml` ファイルで定義します。

設定の場所、優先順位、マージの詳細については、[Code Security Configuration Reference][4]を参照してください。

設定は `schema-version` キーで始まり、その後にリポジトリ全体の設定を制御する `global-config` オブジェクトを含む `secrets` キーを指定する必要があります。`secrets` キーは `schema-version: v1.5` で導入されました。各フィールドには独自の最小 `schema-version` があるため、設定するフィールドで必要な最も高いバージョンを使用します。

| **プロパティ** | **型** | **説明** | **デフォルト** | **最小`schema-version`** |
| --- | --- | --- | --- | --- |
| `only-paths` | 配列 | ファイルパスまたはグロブパターン。一致するファイルのみが分析されます。| なし | `v1.5` |
| `ignore-paths` | 配列 | 除外するファイルパスまたはグロブパターン。一致するファイルは分析されません。| なし | `v1.5` |
| `use-gitignore` | ブール値 | `.gitignore` ファイルの項目を `ignore-paths` に含めるかどうか。| `true` | `v1.5` |
| `ignore-generated-files` | ブール値 | 一般的な生成ファイルパターンを `ignore-paths` に含めるかどうか。| `true` | `v1.5` |
| `max-file-size-kb` | 数値 | 分析対象のファイルの最大サイズ (kB 単位)。これより大きいファイルは無視されます。| `10240` | `v1.5` |

### 設定例 {#example-configuration}

{{< code-block lang="yaml" >}}
schema-version: {{< version key="code_security_schema_version" >}}
secrets:
  global-config:
    # Only analyze the following paths/files
    only-paths:
      - "src"
      - "**/*.py"
    # Do not analyze the following paths/files
    ignore-paths:
      - "tests"
      - "**/*.lock"
    use-gitignore: true
    ignore-generated-files: true
    max-file-size-kb: 10240
{{< /code-block >}}

[1]: /ja/security/sensitive_data_scanner/scanning_rules/library_rules/?category=Secrets+and+credentials
[2]: https://app.datadoghq.com/sensitive-data-scanner/configuration/code
[3]: /ja/security/sensitive_data_scanner/scanning_rules/custom_rules/
[4]: /ja/security/code_security/guides/configuration/