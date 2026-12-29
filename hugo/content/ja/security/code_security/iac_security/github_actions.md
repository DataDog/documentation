---
description: Datadog と GitHub Actions を使用して、CI パイプラインで IaC Security スキャンを実行します。
further_reading:
- link: /security/code_security/iac_security/
  tag: ドキュメント
  text: IaC Security
- link: /security/code_security/iac_security/setup
  tag: ドキュメント
  text: IaC Security のセットアップ
- link: /security/code_security/iac_security/iac_rules/
  tag: ドキュメント
  text: IaC Security ルール
- link: https://www.datadoghq.com/blog/github-actions-iac-security/
  tag: ブログ
  text: 'ボットに先んじて CI/CD の構成ミスを見つける: Datadog IaC Security で GitHub Actions を保護する'
title: IaC Security と GitHub Actions
---
{{% site-region region="gov,gov2" %}}
<div class="alert alert-danger">GitHub Actions での IaC Security は、以下ではサポートされていません {{< region-param key=dd_site code="true" >}} site.</div>
{{% /site-region %}}

[`datadog-iac-scanner-github-action`][2]は、プッシュのたびにGitHub Actionsのワークフローで[Datadog IaC Scanner][7]を実行します。Infrastructure as Codeファイルの構成ミスを検出し、その結果を[IaC Security][1]にアップロードします。

## サポートされているプラットフォーム {#supported-platforms}

| OS      | Architecture    |
|---------|-----------------|
| Linux   | x86_64, arm64   |
| macOS   | x86_64, arm64   |
| Windows | x86_64          |

## 前提条件 {#prerequisites}

開始する前に、以下が準備されていることを確認してください。

- [Datadog APIキーおよびアプリケーションキー][5]（[GitHubリポジトリのシークレット][4]として保存されているもの）（`DD_API_KEY`および`DD_APP_KEY`）。
- ご利用の[Datadogサイト][6]（例: `datadoghq.com`または`datadoghq.eu`）。

## セットアップ {#setup}

GitHub Actions ワークフローに IaC スキャンを追加するには、リポジトリに `.github/workflows/datadog-iac-scanning.yml` ファイルを作成し、以下の内容を記述します。

```yaml
name: Datadog Infrastructure as Code Security
on: [push]

permissions:
  contents: read

jobs:
  iac-scanning:
    runs-on: ubuntu-latest
    name: Datadog IaC Scanner
    steps:
    - name: Checkout
      uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803 # v6.1.0
    - name: Check infrastructure code for security misconfigurations
      id: datadog-iac-scanning
      uses: DataDog/datadog-iac-scanner-github-action@69c436fe0c600efcffbad684ad032cbd0ce80aa9 # v1.0.2
      with:
        dd_api_key: ${{ secrets.DD_API_KEY }}
        dd_app_key: ${{ secrets.DD_APP_KEY }}
        dd_site: datadoghq.com
```

### オプションの入力 {#optional-inputs}

必須の入力項目`dd_api_key`、`dd_app_key`、`dd_site`に加えて、ワークフローファイルで以下のオプションパラメータを設定できます。

| 名前         | 説明                                                                                                  | デフォルト         |
|--------------|--------------------------------------------------------------------------------------------------------------|-----------------|
| `paths`      | スキャンするディレクトリとファイルのカンマ区切りリスト。                                                      | `.`             |
| `extra_args` | IaCスキャナーに渡される追加の引数。                                                             |                 |
| `datadog_ci_extra_args` | `datadog-ci`アップロードコマンドに渡される追加の引数。                                    |                 |

## 例 {#examples}

### 特定のディレクトリとファイルのスキャン {#scan-specific-directories-and-files}

```yaml
- uses: DataDog/datadog-iac-scanner-github-action@69c436fe0c600efcffbad684ad032cbd0ce80aa9 # v1.0.2
  with:
    paths: prepare,deploy,configs/config1.yaml
    dd_api_key: ${{ secrets.DD_API_KEY }}
    dd_app_key: ${{ secrets.DD_APP_KEY }}
```

### 別の Datadog サイトへの結果のアップロード {#upload-results-to-a-different-datadog-site}

```yaml
- uses: DataDog/datadog-iac-scanner-github-action@69c436fe0c600efcffbad684ad032cbd0ce80aa9 # v1.0.2
  with:
    dd_site: datadoghq.eu
    dd_api_key: ${{ secrets.DD_API_KEY }}
    dd_app_key: ${{ secrets.DD_APP_KEY }}
```

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/security/code_security/iac_security/
[2]: https://github.com/DataDog/datadog-iac-scanner-github-action
[3]: https://github.com/DataDog/datadog-ci
[4]: https://docs.github.com/en/actions/security-guides/using-secrets-in-github-actions#creating-secrets-for-a-repository
[5]: /ja/account_management/api-app-keys/
[6]: /ja/getting_started/site/
[7]: https://github.com/DataDog/datadog-iac-scanner