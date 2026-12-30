---
description: Datadog と GitHub を使用して、CI(継続的インテグレーション) パイプラインのコード内で公開されたシークレットを検出します。
is_beta: true
title: Secret Scanning と GitHub Actions
---
GitHub Actions のワークフローで [Datadog Secret Scanning][1] ジョブを実行します。このアクションは、シークレットをスキャンする [Datadog Static Analyzer][8] をラップし、コードベースに対して実行して、結果を Datadog にアップロードします。

<div class="alert alert-info"><a href="/security/code_security/secret_scanning/#detect-secrets-in-git-history">Git の履歴スキャン</a>は、ホスト型スキャンでのみ利用できます。CI ベースのスキャンは、チェックアウトされたコミットを分析します。</div>

## ワークフロー {#workflow}

`.github/workflows` にファイルを作成して、Datadog Secret Scanning ジョブを実行します。

以下はサンプルワークフローファイルです。

```yaml
name: Datadog Secret Scanning
on: [push]

permissions:
  contents: read

jobs:
  secret-scanning:
    runs-on: ubuntu-latest
    name: Datadog Secret Scanner
    steps:
      - name: Checkout
        uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803 # v6.1.0
      - name: Check code does not contain exposed secrets
        id: datadog-secret-scanning
        uses: DataDog/datadog-static-analyzer-github-action@8340f18875fcefca86844b5f947ce2431387e552 # v3.0.0
        with:
          dd_app_key: ${{ secrets.DD_APP_KEY }}
          dd_api_key: ${{ secrets.DD_API_KEY }}
          dd_site: "datadoghq.com"
          cpu_count: 2
          enable_performance_statistics: false
          static_analysis_enabled: false
          secrets_enabled: true
```

Datadog の API(アプリケーションプログラミングインターフェイス) キーとアプリケーションキーを、組織レベルまたはリポジトリレベルで [GitHub リポジトリのシークレット][4] として **必ず**設定します。Datadog アプリケーションキーに `code_analysis_read` スコープを追加します。詳細については、[API キーとアプリケーションキー][2] を参照してください。

`dd_site` を、使用している Datadog サイトに置き換えます。

## 入力 {#inputs}

以下のパラメータを設定できます。

| 名前         | 説明                                                                                                                                             | 必須 | デフォルト         |
|--------------|---------------------------------------------------------------------------------------------------------------------------------------------------------|----------|-----------------|
| `dd_api_key` | Datadog API キー。このキーは [Datadog 組織][2] によって作成され、[シークレット][2] として保存する必要があります。                                     | はい     |                 |
| `dd_app_key` | Datadog アプリケーションキー。このキーは [Datadog 組織][2] によって作成され、[シークレット][4] として保存する必要があります。                             | はい     |                 |
| `dd_site`    | 情報の送信先となる [Datadog サイト][3]。                                                                                                          | いいえ      | `datadoghq.com` |
| `cpu_count`  | アナライザーが使用する CPU(中央処理装置) の数を設定します。                                                                                                        | いいえ      | `2`             |
| `enable_performance_statistics` | 解析されたファイルの実行時間統計を取得します。                                                                                                  | いいえ      | `false`         |
| `debug`      | デバッグに役立つ追加ログをアナライザーが出力できるようにします。有効にするには、`yes` に設定します。                                                                 | いいえ      | `no`            |



<!-- ## Further Reading

Additional helpful documentation, links, and articles:

- [Learn about Code Security][1] -->

[1]: /ja/security/code_security/
[2]: https://docs.datadoghq.com/ja/account_management/api-app-keys/
[3]: https://docs.datadoghq.com/ja/getting_started/site/
[4]: https://docs.github.com/en/actions/security-guides/using-secrets-in-github-actions#creating-secrets-for-a-repository
[6]: /ja/security/code_security/static_analysis/static_analysis_rules/
[7]: https://github.com/DataDog/datadog-sca-github-action
[8]: https://github.com/DataDog/datadog-static-analyzer