---
algolia:
  tags:
  - static analysis
  - static analysis rules
  - static application security testing
  - SAST
aliases:
- /ja/continuous_integration/static_analysis
- /ja/static_analysis
- /ja/security/code_security/static_analysis/circleci_orbs/
- /ja/code_analysis/static_analysis/setup/
description: Datadog Static Code Analysis について学ぶことで、コードが本番環境に到達する前に、コードの品質問題やセキュリティ脆弱性をスキャンすることができます。
is_beta: false
title: Static Code Analysis (SAST) のセットアップ
---
{{% site-region region="gov,gov2" %}}
<div class="alert alert-warning">
    Code Security は、この {{< region-param key="dd_site_name" >}} サイトでは利用できません。
</div>
{{% /site-region %}}

## 概要 {#overview}
Datadog SAST をアプリ内でセットアップするには、[[{{< ui >}}Security{{< /ui >}}] (セキュリティ) > [{{< ui >}}Code Security{{< /ui >}}]][1] に移動します。

## Static Code Analysis スキャンの実行場所を選択 {#select-where-to-run-static-code-analysis-scans}
### Datadog ホスト型スキャンでスキャンする {#scan-with-datadog-hosted-scanning}

Datadog のインフラストラクチャー上で直接 Datadog Static Code Analysis (SAST) スキャンを実行できます。サポートされているリポジトリタイプには以下が含まれます。
- [GitHub][18] ([Git Large File Storage][17] を使用しているリポジトリを除く)
- [GitLab.com および GitLab Self-Managed][20]
- [Azure DevOps][19]
- [Bitbucket Cloud][21]

開始するには、[[{{< ui >}}Code Security{{< /ui >}}] ページ][1]に移動します。

### CI パイプラインでスキャンする {#scan-in-ci-pipelines}
Datadog Static Code Analysis は、[`datadog-ci` CLI][8] を使用して CI パイプラインで実行されます。

まず、Datadog の API キーとアプリケーションキーを構成します。`DD_APP_KEY` と`DD_API_KEY` をシークレットとして追加します。Datadog のアプリケーションキーに `code_analysis_read` スコープがあることを確認してください。

次に、選択した CI プロバイダーの以下の手順に従って Static Code Analysis を実行します。

{{< whatsnext desc="CI プロバイダー別の手順を参照してください。">}}
    {{< nextlink href="security/code_security/static_analysis/setup/github_actions" >}}GitHub Actions{{< /nextlink >}}
    {{< nextlink href="security/code_security/static_analysis/setup/generic_ci_providers" >}}汎用 CI プロバイダー{{< /nextlink >}}
{{< /whatsnext >}}

## ソースコード管理プロバイダーを選択する {#select-your-source-code-management-provider}
Datadog Static Code Analysis は、すべてのソースコード管理プロバイダーに対応しており、GitHub、GitLab、Azure DevOps、および Bitbucket Cloud Premium に対してネイティブサポートを提供しています。

{{< tabs >}}
{{% tab "GitHub" %}}

[GitHub インテグレーションタイル][1]を使用して GitHub App を構成し、インラインコードスニペットと[プルリクエストコメント][3]を有効にするために[ソースコードインテグレーション][2]を設定します。

GitHub App をインストールする際には、特定の機能を有効にするために以下の権限が必要です。

- `Content: Read` は、Datadog に表示されるコードスニペットを確認できるようにします。
- `Pull Request: Read & Write` は、Datadog が[プルリクエストコメント][3]を使用してプルリクエスト内で違反に対するフィードバックを直接追加できるようにし、[脆弱性を修正][4]のためのプルリクエストを開くことも可能にします。
- `Checks: Read & Write` は、SAST 違反に対するチェックを作成してプルリクエストをブロックできるようにします

[1]: /ja/integrations/github/#link-a-repository-in-your-organization-or-personal-account
[2]: /ja/integrations/guide/source-code-integration
[3]: /ja/security/code_security/dev_tool_int/github_pull_requests
[4]: /ja/security/code_security/dev_tool_int/

{{% /tab %}}
{{% tab "GitLab" %}}

GitLab リポジトリを Datadog に接続するための [GitLab ソースコードセットアップ手順][1]を参照してください。GitLab.com と Self-Managed インスタンスの両方がサポートされています。

[1]: /ja/integrations/gitlab-source-code/#setup 

{{% /tab %}}
{{% tab "Azure DevOps" %}}

**注:** Azure DevOps インテグレーションは Microsoft Entra テナントに接続されている必要があります。Azure DevOps Server は**サポートされていません**。

Azure DevOps リポジトリを Datadog に接続するための [Azure ソースコードセットアップ手順][4]を参照してください。

[1]: https://app.datadoghq.com/security/configuration/code-security/setup
[2]: https://portal.azure.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade
[3]: https://app.datadoghq.com/organization-settings/api-keys
[4]: /ja/integrations/azure-devops-source-code/#setup
[5]: /ja/getting_started/site/

{{% /tab %}}
{{% tab "Bitbucket Cloud" %}}

Bitbucket Cloud ワークスペースを Datadog に接続するには、[Bitbucket ソースコードセットアップ手順][1] を参照してください。

[1]: /ja/integrations/bitbucket-source-code/#setup

{{% /tab %}}
{{% tab "その他" %}}

別のソースコード管理プロバイダーを使用している場合は、`datadog-ci` CLI ツールを使用して CI パイプラインで実行し、Datadog に [結果をアップロード](#upload-third-party-static-analysis-results-to-datadog)するように Static Code Analysis を構成します。
結果を [{{< ui >}}Code Security{{< /ui >}}] ページに表示するためには、リポジトリのデフォルトブランチで分析を実行しておく**必要があります**。

{{% /tab %}}
{{< /tabs >}}

## 構成をカスタマイズする {#customize-your-configuration}

デフォルトでは、Datadog Static Code Analysis (SAST) は、各プログラミング言語に対して [Datadog のデフォルトルールセット][6]を使用してリポジトリをスキャンします。Datadog または `code-security.datadog.yaml` ファイル内で、実行するルールセットやルール、その他のパラメーターをカスタマイズできます。完全な構成リファレンスについては、[Static Code Analysis (SAST) 構成][27]を参照してください。

## Datadog のサービスとチームに検出結果をリンクする{#link-findings-to-datadog-services-and-teams}

{{% security-products/link-findings-to-datadog-services-and-teams %}}


## 差分認識スキャン {#diff-aware-scanning}

差分認識スキャンを使用すると、Datadog の静的アナライザーは、機能ブランチのコミットで変更されたファイルのみをスキャンできます。スキャンするたびにリポジトリ内のすべてのファイルを分析する必要がなくなるため、スキャン時間を大幅に短縮できます。CI パイプラインで差分認識スキャンを有効にするには、次の手順に従ってください。

1. CI パイプラインで `DD_APP_KEY`、`DD_SITE`、および `DD_API_KEY` 変数が設定されていることを確認します。
2. 静的アナライザーを起動する前に、`datadog-ci git-metadata upload` の呼び出しを追加します。このコマンドを実行することで、Git メタデータが Datadog バックエンドで確実に利用可能になります。Git メタデータは、分析対象のファイル数を算出するために必要です。
3. datadog-static-analyzer がフラグ `--diff-aware` を指定して起動するようにします。

コマンドの実行順の例 (これらのコマンドは Git リポジトリ内で実行する必要があります)

```bash
datadog-ci git-metadata upload

datadog-static-analyzer -i /path/to/directory -g -o sarif.json -f sarif –-diff-aware <...other-options...>
```

**注:** 差分認識スキャンを実行できない場合は、ディレクトリ全体がスキャンされます。

## サードパーティの静的分析結果を Datadog にアップロードする{#upload-third-party-static-analysis-results-to-datadog}

<div class="alert alert-info">
  SARIF のインポートは、Snyk、CodeQL、Semgrep、Gitleaks、および Sysdig でテストされています。ほかの SARIF 準拠ツールに問題が発生した場合は、<a href="/help">Datadog サポート</a>にお問い合わせください。
</div>

サードパーティの静的分析ツールから Datadog に分析結果を送信することができます (相互運用可能な[静的分析結果交換フォーマット (SARIF)][2] であることが条件)。Node.js バージョン 14 以降が必要です。

SARIF レポートをアップロードするには、次のようにします。

1. [`DD_API_KEY` および `DD_APP_KEY` 変数が定義されていること][4]を確認してください。
2. 必要に応じて [`DD_SITE` 変数][7]を設定します (デフォルトは `datadoghq.com` です)。
3. `datadog-ci` ユーティリティをインストールします。

   ```bash
   npm install -g @datadog/datadog-ci
   ```

4. サードパーティの静的分析ツールをコード上で実行し、結果を SARIF 形式で出力します。
5. 結果を Datadog にアップロードします。

   ```bash
   datadog-ci sarif upload $OUTPUT_LOCATION
   ```

## SARIF サポートガイドライン{#sarif-support-guidelines}

Datadog は、[2.1.0 SARIF スキーマ][15]に準拠したサードパーティの SARIF ファイルの取り込みをサポートしています。SARIF
スキーマは、静的アナライザーツールでは使用方法が異なります。サードパーティの SARIF ファイルを Datadog に送信する場合は、
以下の詳細に準拠していることを確認してください。

 - 違反の場所は、結果の `physicalLocation` オブジェクトを通じて指定されます。
    - `artifactLocation` とその `uri` は、リポジトリのルートからの **相対パスである必要があります**。
    - `region` オブジェクトは、Datadog UI に示されるコードで強調表示されています。
 - `partialFingerprints` は、リポジトリ全体で検出結果を一意に識別するために使用されます。
 - `properties` と `tags` は詳細情報を追加します。
    - タグ `DATADOG_CATEGORY` は、検出結果のカテゴリを示します。指定できる値は `SECURITY`、`PERFORMANCE`、`CODE_STYLE`、`BEST_PRACTICES`、`ERROR_PRONE` です。
    - カテゴリ `SECURITY` で注釈が付けられた違反は、脆弱性エクスプローラーとリポジトリビューの [Security](セキュリティ) タブに表示されます。
 - `tool` セクションには、`name` 属性と `version` 属性を持つ有効な `driver` セクションが必要です。

たとえば、Datadog によって処理された SARIF ファイルの例は次のとおりです。


```json

{
    "runs": [
        {
            "results": [
                {
                    "level": "error",
                    "locations": [
                        {
                            "physicalLocation": {
                                "artifactLocation": {
                                    "uri": "missing_timeout.py"
                                },
                                "region": {
                                    "endColumn": 76,
                                    "endLine": 6,
                                    "startColumn": 25,
                                    "startLine": 6
                                }
                            }
                        }
                    ],
                    "message": {
                        "text": "timeout not defined"
                    },
                    "partialFingerprints": {
                        "DATADOG_FINGERPRINT": "b45eb11285f5e2ae08598cb8e5903c0ad2b3d68eaa864f3a6f17eb4a3b4a25da"
                    },
                    "properties": {
                        "tags": [
                            "DATADOG_CATEGORY:SECURITY",
                            "CWE:1088"
                        ]
                    },
                    "ruleId": "python-security/requests-timeout",
                    "ruleIndex": 0
                }
            ],
            "tool": {
                "driver": {
                    "informationUri": "https://www.datadoghq.com",
                    "name": "<tool-name>",
                    "rules": [
                        {
                            "fullDescription": {
                                "text": "Access to remote resources should always use a timeout and appropriately handle the timeout and recovery. When using `requests.get`, `requests.put`, `requests.patch`, etc. - we should always use a `timeout` as an argument.\n\n#### Learn More\n\n - [CWE-1088 - Synchronous Access of Remote Resource without Timeout](https://cwe.mitre.org/data/definitions/1088.html)\n - [Python Best Practices: always use a timeout with the requests library](https://www.codiga.io/blog/python-requests-timeout/)"
                            },
                            "helpUri": "https://link/to/documentation",
                            "id": "python-security/requests-timeout",
                            "properties": {
                                "tags": [
                                    "CWE:1088"
                                ]
                            },
                            "shortDescription": {
                                "text": "no timeout was given on call to external resource"
                            }
                        }
                    ],
                    "version": "<tool-version>"
                }
            }
        }
    ],
    "version": "2.1.0"
}
```

## SARIF から CVSS への重大度マッピング {#sarif-to-cvss-severity-mapping}

[SARIF フォーマット][15]は、none、note、warning、および error の 4 つの重大度を定義しています。
ただし、Datadog は[共通脆弱性評価システム][16] (CVSS) を使用して違反および脆弱性の重大度を報告しており、
そこでは critical、high、medium、low、none の 5 つの重大度が定義されています。

SARIF ファイルを取り込む際、Datadog は以下のマッピングルールを使用して SARIF の重大度を CVSS の重大度にマッピングします。


| SARIF 重大度 | CVSS 重大度 |
|----------------|---------------|
| Error          | Critical      |
| Warning        | High          |
| Note           | Medium        |
| None           | Low           |

## データ保持 {#data-retention}

Datadog は、当社の [Data Retention Periods](https://docs.datadoghq.com/ja/data_security/data_retention_periods/) に従って検出結果を保存します。Datadog はお客様のソースコードを保存または保持しません。

## <!-- 参考資料

{{< partial name="whats-next/whats-next.html" >}} -->

[1]: https://app.datadoghq.com/security/configuration/code-security/setup
[2]: https://www.oasis-open.org/committees/tc_home.php?wg_abbrev=sarif
[3]: /ja/ide_plugins/idea/code_security/
[4]: /ja/account_management/api-app-keys/
[6]: /ja/security/code_security/static_analysis/static_analysis_rules
[7]: /ja/getting_started/site/
[8]: https://github.com/DataDog/datadog-ci
[9]: /ja/integrations/github/#link-a-repository-in-your-organization-or-personal-account
[10]: /ja/integrations/guide/source-code-integration
[11]: /ja/security/code_security/dev_tool_int/github_pull_requests
[12]: /ja/security/code_security/dev_tool_int/github_pull_requests#fixing-a-vulnerability-directly-from-datadog
[13]: https://docs.github.com/en/actions/security-for-github-actions/security-guides
[15]: https://docs.oasis-open.org/sarif/sarif/v2.1.0/sarif-v2.1.0.html
[16]: https://www.first.org/cvss/
[17]: https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage
[18]: /ja/security/code_security/static_analysis/setup/?tab=github#select-your-source-code-management-provider
[19]: /ja/security/code_security/static_analysis/setup/?tab=azuredevops#select-your-source-code-management-provider
[20]: /ja/security/code_security/static_analysis/setup/?tab=gitlab#select-your-source-code-management-provider
[21]: /ja/security/code_security/static_analysis/setup/?tab=bitbucketcloud#select-your-source-code-management-provider
[22]: https://docs.datadoghq.com/ja/internal_developer_portal/catalog/entity_model/?tab=v30#migrating-to-v30
[24]: https://docs.datadoghq.com/ja/account_management/teams/
[25]: https://github.com/DataDog/datadog-static-analyzer/blob/main/doc/legacy_config.md
[27]: /ja/security/code_security/static_analysis/configuration/
[101]: https://docs.datadoghq.com/ja/internal_developer_portal/catalog/entity_model/
[102]: https://docs.datadoghq.com/ja/internal_developer_portal/catalog/entity_model/?tab=v30#codelocations
[103]: https://docs.datadoghq.com/ja/data_security/data_retention_periods/