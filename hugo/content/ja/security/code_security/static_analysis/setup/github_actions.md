---
aliases:
- /ja/continuous_integration/static_analysis/github_actions
- /ja/static_analysis/github_actions
- /ja/security/code_security/static_analysis/github_actions
description: Datadog と GitHub を使用して、CI (継続的インテグレーション) パイプラインで静的コード解析ジョブを実行します。
title: 静的コード解析と GitHub Actions
---
## 概要 {#overview}

[Datadog Static Code Analysis][1] ジョブを GitHub Actions のワークフローでアクションとして実行します。このアクションは [Datadog Static Analyzer][8] をラップし、
コードベースに対して呼び出し、結果を Datadog にアップロードします。

## ワークフロー {#workflow}

`.github/workflows` にファイルを作成して、Datadog Static Code Analysis ジョブを実行します。

以下はワークフローファイルのサンプルです。

```yaml
name: Datadog Static Code Analysis
on: [push]

permissions:
  contents: read

jobs:
  static-analysis:
    runs-on: ubuntu-latest
    name: Datadog Static Analyzer
    steps:
      - name: Checkout
        uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803 # v6.1.0
      - name: Check code meets quality and security standards
        id: datadog-static-analysis
        uses: DataDog/datadog-static-analyzer-github-action@8340f18875fcefca86844b5f947ce2431387e552 # v3.0.0
        with:
          dd_app_key: ${{ secrets.DD_APP_KEY }}
          dd_api_key: ${{ secrets.DD_API_KEY }}
          dd_site: "datadoghq.com"
          cpu_count: 2
          enable_performance_statistics: false
```

Datadog API キーとアプリケーションキーを、組織レベルまたはリポジトリレベルで、[GitHub リポジトリのシークレット][4]として**必ず**設定します。Datadog アプリケーションキーに `code_analysis_read` スコープを追加します。詳細については、[API キーとアプリケーションキー][2]を参照します。

`dd_site` を[使用している Datadog サイト][3]に置き換えます。

<div id="unsupported-trigger" class="alert alert-danger">
Datadog Static Code Analysis ジョブをアクションとして実行する場合、サポートされるのは <code>push</code> イベントトリガーのみです。その他のイベントトリガー (<code>pull_request</code>など) はサポートされていません。
</div>

## 入力 {#inputs}

静的コード解析には、以下のパラメータを設定できます。

| 名前         | 説明                                                                                                                                             | 必須 | デフォルト         |
|--------------|---------------------------------------------------------------------------------------------------------------------------------------------------------|----------|-----------------|
| `dd_api_key` | Datadog API キー。このキーは[Datadog 組織][2]によって作成され、[シークレット][2]として保存する必要があります。                                     | はい     |                 |
| `dd_app_key` | Datadog アプリケーションキー。このキーは[Datadog 組織][2]によって作成され、[シークレット][4]として保存する必要があります。                             | はい     |                 |
| `dd_site`    | 情報の送信先となる[Datadog サイト][3]。                                                                                                          | いいえ      | `datadoghq.com` |
| `cpu_count`  | アナライザーが使用する CPU (中央処理装置) の数を設定します。                                                                                                        | いいえ      | `2`             |
| `enable_performance_statistics` | 解析されたファイルの実行時間統計を取得します。                                                                                                  | いいえ      | `false`         |
| `debug`      | デバッグに役立つ追加ログをアナライザーに出力させます。有効にするには、`yes` に設定します。                                                                 | いいえ      | `no`            |
| `subdirectory` | 解析対象を限定するサブディレクトリのパターンまたはグロブ (あるいはスペース区切りのサブディレクトリパターン)。例: "src" または "src packages"。| `false` |                 |
| `diff_aware` | [差分認識スキャンモード][5]を有効にします。                                                                                                                  | いいえ      | `true`          |

### メモ {#notes}

1. 差分認識スキャンは、フィーチャーブランチを分析する際、コミットによって変更されたファイルのみをスキャンします。差分認識スキャンはデフォルトで有効になっています。差分認識スキャンを無効にするには、GitHub Actions の `diff_aware` パラメータを `false` に設定します。

## ルールのカスタマイズ {#customizing-rules}

デフォルトでは、[Datadog Static Analyzer][8] がコードベースの言語を検出し、デフォルトのルールセットを使用して
コードベースを分析します。

使用するルールセットを定義するには、`code-security.datadog.yaml` ファイルをリポジトリのルートディレクトリに追加します。例: 

```yaml
schema-version: v1.0
sast:
  use-default-rulesets: false
  use-rulesets:
    - <ruleset-name>
    - <ruleset-name>
```

ルールセットの完全なリストについては、[Datadog のドキュメント][6]を参照します。

リポジトリ設定は、Datadog ホスト型スキャンでも使用されます。`use-default-rulesets: false` を設定すると、デフォルトの AI (人工知能) ネイティブ SAST (静的アプリケーションセキュリティテスト) ルールセットと従来の SAST ルールセットが無効になります。AI ネイティブ SAST を有効に保つには、デフォルトのルールセットを維持するか、該当する `<language>-ai_sast` ルールセットを `use-rulesets` に含めます。詳細については、[AIネイティブSASTの設定][9]を参照してください。

### Python の例 {#example-for-python}

Python ベースのリポジトリの例を次に示します。

```yaml
schema-version: v1.0
sast:
  use-default-rulesets: false
  use-rulesets:
    - python-code-style
    - python-best-practices
    - python-inclusive
```


## その他の便利な GitHub Actions {#other-useful-github-actions}

Datadog Software Composition Analysis (ソフトウェア構成分析、SCA) では、依存関係をスキャンして、
脆弱性やライセンスを検出することもできます。この製品は [`datadog-sca-github-action`][7] と併用できます。


<!-- ## Further Reading

Additional helpful documentation, links, and articles:

- [Learn about Code Security][1] -->

[1]: /ja/security/code_security/
[2]: https://docs.datadoghq.com/ja/account_management/api-app-keys/
[3]: https://docs.datadoghq.com/ja/getting_started/site/
[4]: https://docs.github.com/en/actions/security-guides/using-secrets-in-github-actions#creating-secrets-for-a-repository
[5]: https://github.com/DataDog/datadog-static-analyzer/blob/main/README.md#diff-aware-scanning
[6]: /ja/security/code_security/static_analysis/static_analysis_rules/
[7]: https://github.com/DataDog/datadog-sca-github-action
[8]: https://github.com/DataDog/datadog-static-analyzer
[9]: /ja/security/code_security/static_analysis/configuration/#configure-ai-native-sast