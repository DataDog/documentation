---
description: GitHub Actions で Datadog Software Composition Analysis を使用して、オープンソースライブラリの脆弱性を検出します。
title: GitHub Actions での SCA (Software Composition Analysis) のセットアップ
---
GitHub Actions ワークフローで Datadog Software Composition Analysis (SCA) ジョブを実行します。このアクションは、Datadog が推奨する SBOM (ソフトウェア部品表) ツールの [Datadog SBOM Generator][1] をコードベースで実行し、結果を Datadog にアップロードします。

<div class="alert alert-danger">
Datadog Software Composition Analysis の CI ジョブがサポートされるのは、 <code>push</code> イベントトリガーのみです。その他のイベントトリガー (例: <code>pull_request</code>) はサポートされておらず、製品で問題が発生する可能性があります。
</div>

## 入力 {#inputs}

Software Composition Analysis には、以下のパラメータを設定できます。

| 名前         | 説明                                                                                                                                        | 必須 | デフォルト         |
|--------------|----------------------------------------------------------------------------------------------------------------------------------------------------|----------|-----------------|
| `dd_api_key` | Datadog API キー。このキーは [Datadog 組織][5] によって作成され、[シークレット][6] として保存する必要があります。                                | はい      |                 |
| `dd_app_key` | Datadog アプリケーションキー。このキーは [Datadog 組織][5] によって作成され、`code_analysis_read` スコープを含める必要があり、[シークレット][6] として保存する必要があります。| はい      |                 |
| `dd_site`    | 情報を送信する [Datadog サイト][2]。                                                                                                     | いいえ       | `datadoghq.com` |

## ワークフローをセットアップする {#set-up-the-workflow}

`.github/workflows/datadog-sca.yml` に以下の内容でファイルを作成します。`dd_site` 属性を、使用している [Datadog サイト][2] に置き換えます。

{{< code-block lang="yaml" filename="datadog-sca.yml" collapsible="true" >}}
name: Datadog Software Composition Analysis
on: [push]

permissions:
  contents: read

jobs:
  software-composition-analysis:
    runs-on: ubuntu-latest
    name: Datadog SBOM Generation and Upload
    steps:
    - name: Checkout
      uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803 # v6.1.0
    - name: Check imported libraries are secure and compliant
      id: datadog-software-composition-analysis
      uses: DataDog/datadog-sca-github-action@37d973e751cff3de3d5dd4fc46160262688e1fa7 # v4.5.0
      with:
        dd_api_key: ${{ secrets.DD_API_KEY }}
        dd_app_key: ${{ secrets.DD_APP_KEY }}
        dd_site: "datadoghq.com"
{{< /code-block >}}


## 関連する GitHub Actions {#related-github-actions}

ファーストパーティコードを分析するには、[Datadog Static Code Analysis (SAST)][3] と [`datadog-static-analyzer-github-action`][4] を使用します。

[1]: https://github.com/DataDog/datadog-sbom-generator
[2]: /ja/getting_started/site/
[3]: /ja/getting_started/code_security/?tab=datadoghosted#linking-services-to-code-violations-and-libraries
[4]: https://github.com/DataDog/datadog-static-analyzer-github-action
[5]: /ja/account_management/api-app-keys/
[6]: https://docs.github.com/en/actions/security-guides/using-secrets-in-github-actions#creating-secrets-for-a-repository