---
aliases:
- /ja/code_analysis/software_composition_analysis/generic_ci_providers/
- /ja/code_analysis/software_composition_analysis/github_actions/
- /ja/code_analysis/software_composition_analysis/setup/
description: Datadog Software Composition Analysis について学び、本番環境にリリースする前に、インポートしたオープンソースライブラリに既知のセキュリティ脆弱性がないかスキャンします。
disable_toc: false
title: リポジトリで SCA をセットアップする
---
## 概要 {#overview}

Datadog Software Composition Analysis (SCA) は、リポジトリ内のオープンソースライブラリをスキャンし、本番環境へリリースする前に既知のセキュリティ脆弱性を検出します。

開始するには:
1. [Code Security settings] (コードセキュリティ設定) [2]を開きます。
2. {{< ui >}}Activate scanning for your repositories{{< /ui >}} で、{{< ui >}}Manage Repositories{{< /ui >}} をクリックします。
3. [SCA スキャンを実行する場所](#select-where-to-run-static-sca-scans) (Datadog ホスト型または CI パイプライン)を選択します。
4. ソースコードプロバイダーのセットアップ手順に従います。

## サポートされている言語と依存関係マニフェスト {#supported-languages-and-dependency-manifests}
Datadog SCA は、依存関係マニフェスト(ロックファイルやその他のサポートされているマニフェストファイルなど)を使用して以下の言語のライブラリをスキャンし、脆弱性のある依存関係を特定します。

| 言語   | パッケージマネージャー    | ファイル                                |
|------------|-------------------|------------------------------------------|
| C#         | .NET              | `packages.lock.json`, `.csproj` ファイル    |
| C++        | Conan             | `conan.lock`                             |
| Dart       | pub               | `pubspec.lock`                           |
| Go         | mod               | `go.mod`                                 |
| JVM        | Gradle            | `gradle.lockfile`                        |
| JVM        | Maven             | `pom.xml`                                |
| Node.js    | Bun               | `bun.lock`                               |
| Node.js    | npm               | `package-lock.json`                      |
| Node.js    | pnpm              | `pnpm-lock.yaml`                         |
| Node.js    | yarn              | `yarn.lock`                              |
| PHP        | composer          | `composer.lock`                          |
| Python     | PDM               | `pdm.lock`                               |
| Python     | pip               | `requirements.txt`, `Pipfile.lock`       |
| Python     | poetry            | `poetry.lock`                            |
| Python     | UV                | `uv.lock`                                |
| Ruby       | bundler           | `Gemfile.lock`                           |
| Rust       | Cargo             | `cargo.lock`                             |
| Swift      | SwiftPM           | `Package.swift`, `Package.resolved`      |
| YAML       | GitHub Actions    | `.yml` および `.yaml` ファイル (`.github/workflows/` および `.github/workflow-templates/` 内)、`action.yml`、`action.yaml` |

静的 SCA は、サポートされている依存関係マニフェストおよびロックファイルにリストされているライブラリの脆弱性を検出します。静的 SCA は、Go と .NET を除く言語ランタイム(PHP インタープリターや JVM など)の脆弱性を検出しません。言語ランタイムの対応範囲については、[コンポーネントタイプ別の検出範囲][28]を参照します。

**注:** `packages.lock.json` ファイルと `.csproj` ファイルの両方が存在する場合、`packages.lock.json` が優先され、より正確にバージョンを特定できます。

**注:** GitHub Actions の場合、SCA は `uses:` キーで参照されるアクションと再利用可能なワークフロー(`actions/checkout@v4` など)を報告し、それらのバージョンに既知の脆弱性がないか確認します。ワークフローファイルは `.github/workflows/` および `.github/workflow-templates/` でスキャンされ、複合アクションの `action.yml` および `action.yaml` ファイルは任意のディレクトリでスキャンされます。ローカルアクション(`./path`)および Docker イメージ(`docker://`)は報告されません。

## ロックファイルなしのスキャン {#lockfile-less-scanning}

Datadog SCA は、**サポートされているロックファイルが検出されない場合にのみ**マニフェストファイルをスキャンします。ロックファイルが存在する場合、それが優先され、マニフェストはスキャンされません。

| 言語 | パッケージマネージャー        | ファイル             |
|----------|------------------------|------------------|
| Node.js  | npm, yarn, pnpm, Bun   | `package.json`   |
| Python   | Poetry, PDM, UV, pip   | `pyproject.toml` |

**サポートされているセクション:** 
- `package.json`: `dependencies`、`devDependencies`、および `optionalDependencies`
- `pyproject.toml`: PEP 621 の `dependencies` および `optional-dependencies`、PEP 735 の `dependency-groups`、Poetry の依存関係セクション

<div class="alert alert-info">
マニフェストでは、バージョン範囲（たとえば <code>^2.3.4</code> または <code>&gt;=1.0,&lt;2</code>）を固定バージョンの代わりに宣言できるため、Datadogは各範囲を満たす公開済みの最新バージョンを選択して解決します。プレリリースバージョンは除外されます。
</div>

## 静的 SCA スキャンを実行する場所を選択 {#select-where-to-run-static-sca-scans}
デフォルトでは、有効なリポジトリでサポートされている依存関係マニフェストまたはロックファイルを更新する変更をコミットしたときにスキャンが実行されます。CI パイプラインで SCA を実行することもできます。CI ジョブは `push` イベントに対応しています。

### Datadog ホスト型スキャンを使用する {#scan-with-datadog-hosted-scanning}

Datadog Static SCA スキャンは、Datadog インフラストラクチャ上で直接実行できます。サポートされているリポジトリタイプは以下の通りです。
- [GitHub](/security/code_security/software_composition_analysis/setup_static/?tab=github#select-your-source-code-management-provider) ([Git Large File Storage][21] を使用するリポジトリを除く)
- [GitLab.com および GitLab Self-Managed](/security/code_security/software_composition_analysis/setup_static/?tab=gitlab#select-your-source-code-management-provider)
- [Azure DevOps](/security/code_security/software_composition_analysis/setup_static/?tab=azuredevops#select-your-source-code-management-provider)
- [Bitbucket Cloud](/security/code_security/software_composition_analysis/setup_static/?tab=bitbucketcloud#select-your-source-code-management-provider)

開始するには、[{{< ui >}}Code Security{{< /ui >}} ページ][2]に移動します。

<div class="alert alert-info">
Datadog ホスト型 SCA スキャンは、255 文字を超えるファイル名を含むリポジトリではサポートされていません。<br>
その場合は、CI パイプラインを使用してスキャンします。
</div>

### CI パイプラインでスキャンする {#scan-in-ci-pipelines}

Datadog Software Composition Analysis は、[`datadog-ci` CLI][8] を使用して CI パイプライン内で実行されます。

<div class="alert alert-info">
結果を {{< ui >}}Code Security{{< /ui >}} に表示するには、まずデフォルトブランチを少なくとも 1 回スキャンする必要があります。
</div>

{{< whatsnext desc="CI プロバイダー別の手順を参照します。">}}
    {{< nextlink href="security/code_security/software_composition_analysis/setup_static/github_actions" >}}GitHub Actions{{< /nextlink >}}
    {{< nextlink href="security/code_security/software_composition_analysis/setup_static/gitlab_ci" >}}GitLab CI/CD{{< /nextlink >}}
    {{< nextlink href="security/code_security/software_composition_analysis/setup_static/azure_devops" >}}Azure DevOps{{< /nextlink >}}
    {{< nextlink href="security/code_security/software_composition_analysis/setup_static/generic_ci_providers" >}}汎用 CI プロバイダー{{< /nextlink >}}
{{< /whatsnext >}}

Java プロジェクトで Maven や Gradle のマニフェストを使用せず、サードパーティの JAR をリポジトリに直接チェックインしている場合は、[Java JAR ディレクトリのスキャン][27]を参照します。

## ソースコード管理プロバイダーの選択 {#select-your-source-code-management-provider}

使用するスキャンモードに関係なく、ソースコード管理プロバイダーを接続することで、インラインコードスニペットやプルリクエストコメントなどのネイティブ機能が有効になります。Datadog SCA はすべてのプロバイダーをサポートし、GitHub、GitLab、Azure DevOps、Bitbucket Cloud Premium をネイティブにサポートしています。

{{< tabs >}}
{{% tab "GitHub" %}}

[GitHub インテグレーションタイル][1]で GitHub App を設定し、[ソースコードインテグレーション][2]をセットアップして、インラインコードスニペットと[プルリクエストコメント][3]を有効にします。

GitHub App をインストールする際、特定の機能を有効にするために以下の権限が必要です。

- `Content: Read`。Datadog に表示されるコードスニペットを確認できるようにします
- `Pull Request: Read & Write`。Datadog が[プルリクエストコメント][3]を使用して、違反に対するフィードバックをプルリクエストに直接追加できるようにします
- `Checks: Read & Write`。SAST 違反に関するチェックを作成し、プルリクエストをブロックできるようにします

[1]: /ja/integrations/github/#link-a-repository-in-your-organization-or-personal-account
[2]: /ja/integrations/guide/source-code-integration
[3]: /ja/security/code_security/dev_tool_int/github_pull_requests

{{% /tab %}}
{{% tab "GitLab" %}}

GitLab を Datadog に接続するには、[GitLab ソースコードのセットアップ手順][1]を参照します。GitLab.com と Self-Managed インスタンスの両方がサポートされています。

[1]: /ja/integrations/gitlab-source-code/#setup

{{% /tab %}}
{{% tab "Azure DevOps" %}}

**注:** Azure DevOps の統合は、Microsoft Entra テナントに接続されている必要があります。Azure DevOps Server は サポートされて**いません**。

Azure DevOps リポジトリを Datadog に接続するには、[Azure ソースコードのセットアップ手順][4]を参照します。

[1]: https://app.datadoghq.com/security/configuration/code-security/setup
[2]: https://portal.azure.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade
[3]: https://app.datadoghq.com/organization-settings/api-keys
[4]: /ja/integrations/azure-devops-source-code/#setup
[5]: /ja/getting_started/site/

{{% /tab %}}
{{% tab "Bitbucket Cloud" %}}

Bitbucket Cloud ワークスペースを Datadog に接続するには、[Bitbucket ソースコードのセットアップ手順][1]を参照します。

[1]: /ja/integrations/bitbucket-source-code/#setup

{{% /tab %}}
{{% tab "その他" %}}

別のソースコード管理プロバイダーを使用している場合は、`datadog-ci` CLI ツールを使用して CI(継続的インテグレーション)パイプラインで SCA(ソフトウェア構成分析)を実行するように構成し、[結果を Datadog にアップロード](#upload-third-party-sbom-to-datadog)します。

{{% /tab %}}
{{< /tabs >}}

## 検出結果を Datadog のサービスおよびチームにリンクする {#link-findings-to-datadog-services-and-teams}

{{% security-products/link-findings-to-datadog-services-and-teams %}}

## サードパーティの SBOM(ソフトウェア部品表)を Datadog にアップロードする {#upload-third-party-sbom-to-datadog}

Datadog は [Datadog SBOM generator][10]の使用を推奨していますが、サードパーティの SBOM を取り込むこともできます。

他のツールで生成された SBOM が以下の要件を満たしている場合、アップロードできます。
- 有効な CycloneDX [1.4][18]、[1.5][19]、または [1.6][20] JSON スキーマ
- すべてのコンポーネントのタイプが `library` であること
- すべてのコンポーネントに有効な `purl` 属性があること

サードパーティの SBOM ファイルは、[`datadog-ci`](https://github.com/DataDog/datadog-ci/?tab=readme-ov-file#how-to-install-the-cli) コマンドを使用して Datadog にアップロードされます。

オプションの引数やその他の情報については、`datadog-ci` [README][22]を参照します。

以下のコマンドを使用して、サードパーティの SBOM をアップロードできます。環境変数 `DD_API_KEY`、`DD_APP_KEY`、`DD_SITE` が
それぞれ API キー、APP キー、[Datadog サイト][12]に設定されていることを確認します。

```bash
datadog-ci sbom upload /path/to/third-party-sbom.json
```

<div class="alert alert-info">
リポジトリに対して自動スキャンが既に有効になっている場合、手動でアップロードすると、そのコミットの既存の結果はすべて置き換えられます。
</div>


## 到達可能な脆弱性でフィルタリング {#filter-by-reachable-vulnerabilities}

Datadog は、依存関係にある脆弱なコードパスがアプリケーションコード内で参照されているかどうかをチームが評価できるよう、静的到達可能性分析を提供しています。この機能は、静的に到達不可能であり、差し迫ったリスクがごく小さい脆弱性を特定することで、より効果的な優先順位付けをサポートします。

この機能は、`--reachability` フラグを有効にして [Datadog SBOM Generator][1]を使用する場合、または Datadog がホストするインフラストラクチャを通じてスキャンを実行する場合にのみサポートされます。

到達可能性分析は Java プロジェクトでのみ利用可能であり、定義された一連の精査済みセキュリティアドバイザリにのみ適用されます。このセットに含まれていない脆弱性は、到達可能性評価の対象外となります。

{{% collapse-content title="サポートされているアドバイザリ" level="h3" expanded=true id="supported-advisories" %}}
静的到達可能性分析は、以下のセキュリティアドバイザリで利用可能です。
- [GHSA-h7v4-7xg3-hxcc](https://osv.dev/vulnerability/GHSA-h7v4-7xg3-hxcc)
- [GHSA-jfh8-c2jp-5v3q](https://osv.dev/vulnerability/GHSA-jfh8-c2jp-5v3q)
- [GHSA-7rjr-3q55-vv33](https://osv.dev/vulnerability/GHSA-7rjr-3q55-vv33)
- [GHSA-2p3x-qw9c-25hh](https://osv.dev/vulnerability/GHSA-2p3x-qw9c-25hh)
- [GHSA-cm59-pr5q-cw85](https://osv.dev/vulnerability/GHSA-cm59-pr5q-cw85)
- [GHSA-qrx8-8545-4wg2](https://osv.dev/vulnerability/GHSA-qrx8-8545-4wg2)
- [GHSA-p8pq-r894-fm8f](https://osv.dev/vulnerability/GHSA-p8pq-r894-fm8f)
- [GHSA-64xx-cq4q-mf44](https://osv.dev/vulnerability/GHSA-64xx-cq4q-mf44)
- [GHSA-g5w6-mrj7-75h2](https://osv.dev/vulnerability/GHSA-g5w6-mrj7-75h2)
- [GHSA-xw4p-crpj-vjx2](https://osv.dev/vulnerability/GHSA-xw4p-crpj-vjx2)
- [GHSA-cxfm-5m4g-x7xp](https://osv.dev/vulnerability/GHSA-cxfm-5m4g-x7xp)
- [GHSA-3ccq-5vw3-2p6x](https://osv.dev/vulnerability/GHSA-3ccq-5vw3-2p6x)
- [GHSA-mjmj-j48q-9wg2](https://osv.dev/vulnerability/GHSA-mjmj-j48q-9wg2)
- [GHSA-36p3-wjmg-h94x](https://osv.dev/vulnerability/GHSA-36p3-wjmg-h94x)
- [GHSA-ww97-9w65-2crx](https://osv.dev/vulnerability/GHSA-ww97-9w65-2crx)
- [GHSA-8jrj-525p-826v](https://osv.dev/vulnerability/GHSA-8jrj-525p-826v)
- [GHSA-4wrc-f8pq-fpqp](https://osv.dev/vulnerability/GHSA-4wrc-f8pq-fpqp)
- [GHSA-4cch-wxpw-8p28](https://osv.dev/vulnerability/GHSA-4cch-wxpw-8p28)
- [GHSA-6w62-hx7r-mw68](https://osv.dev/vulnerability/GHSA-6w62-hx7r-mw68)
- [GHSA-2q8x-2p7f-574v](https://osv.dev/vulnerability/GHSA-2q8x-2p7f-574v)
- [GHSA-rmr5-cpv2-vgjf](https://osv.dev/vulnerability/GHSA-rmr5-cpv2-vgjf)
- [GHSA-4jrv-ppp4-jm57](https://osv.dev/vulnerability/GHSA-4jrv-ppp4-jm57)
- [GHSA-mw36-7c6c-q4q2](https://osv.dev/vulnerability/GHSA-mw36-7c6c-q4q2)
- [GHSA-hph2-m3g5-xxv4](https://osv.dev/vulnerability/GHSA-hph2-m3g5-xxv4)
- [GHSA-j9h8-phrw-h4fh](https://osv.dev/vulnerability/GHSA-j9h8-phrw-h4fh)
- [GHSA-3gm7-v7vw-866c](https://osv.dev/vulnerability/GHSA-3gm7-v7vw-866c)
- [GHSA-645p-88qh-w398](https://osv.dev/vulnerability/GHSA-645p-88qh-w398)
- [GHSA-g5h3-w546-pj7f](https://osv.dev/vulnerability/GHSA-g5h3-w546-pj7f)
- [GHSA-c27h-mcmw-48hv](https://osv.dev/vulnerability/GHSA-c27h-mcmw-48hv)
- [GHSA-r4x2-3cq5-hqvp](https://osv.dev/vulnerability/GHSA-r4x2-3cq5-hqvp)
- [GHSA-24rp-q3w6-vc56](https://osv.dev/vulnerability/GHSA-24rp-q3w6-vc56)
- [GHSA-c9hw-wf7x-jp9j](https://osv.dev/vulnerability/GHSA-c9hw-wf7x-jp9j)
- [GHSA-4gq5-ch57-c2mg](https://osv.dev/vulnerability/GHSA-4gq5-ch57-c2mg)
- [GHSA-vmfg-rjjm-rjrj](https://osv.dev/vulnerability/GHSA-vmfg-rjjm-rjrj)
- [GHSA-crg9-44h2-xw35](https://osv.dev/vulnerability/GHSA-crg9-44h2-xw35)
- [GHSA-qmqc-x3r4-6v39](https://osv.dev/vulnerability/GHSA-qmqc-x3r4-6v39)
- [GHSA-4w82-r329-3q67](https://osv.dev/vulnerability/GHSA-4w82-r329-3q67)
- [GHSA-qr7j-h6gg-jmgc](https://osv.dev/vulnerability/GHSA-qr7j-h6gg-jmgc)
- [GHSA-9mxf-g3x6-wv74](https://osv.dev/vulnerability/GHSA-9mxf-g3x6-wv74)
- [GHSA-f3j5-rmmp-3fc5](https://osv.dev/vulnerability/GHSA-f3j5-rmmp-3fc5)
{{% /collapse-content %}}

## データ保持 {#data-retention}

Datadog は、Datadog の [データ保持期間](https://docs.datadoghq.com/ja/data_security/data_retention_periods/)に従って検出結果を保存します。Datadogは、お客様のソースコードを保存または保持しません。

## 参考文献 {#further-reading}

{{< whatsnext desc="SCA の詳細: ">}}
    {{< nextlink href="/security/code_security/software_composition_analysis/setup_runtime/" >}}ライブラリの脆弱性のランタイム検出を設定{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="リポジトリ向けのその他の Code Security スキャン: ">}}
    {{< nextlink href="/security/code_security/static_analysis/" >}}静的コード解析 (SAST){{< /nextlink >}}
    {{< nextlink href="/security/cloud_security_management/iac_scanning/" >}}Infrastructure as Code (IaC){{< /nextlink >}}
    {{< nextlink href="/security/code_security/secret_scanning/" >}}シークレットスキャン{{< /nextlink >}}
{{< /whatsnext >}}

[1]: /ja/security/code_security/software_composition_analysis/
[2]: https://app.datadoghq.com/security/configuration/code-security/setup
[3]: /ja/security/code_security/software_composition_analysis/setup_static
[4]: https://app.datadoghq.com/ci/code-analysis
[5]: /ja/getting_started/code_security/?tab=datadoghosted#linking-services-to-code-violations-and-libraries
[6]: /ja/account_management/api-app-keys/
[7]: /ja/integrations/github
[8]: https://github.com/DataDog/datadog-ci
[9]: /ja/security/code_security/dev_tool_int/github_pull_requests/
[10]: https://github.com/DataDog/datadog-sbom-generator
[12]: /ja/getting_started/site/
[13]: https://github.com/DataDog/datadog-static-analyzer-github-action
[14]: https://github.com/DataDog/datadog-ci?tab=readme-ov-file#sbom
[15]: https://docs.datadoghq.com/ja/internal_developer_portal/catalog/entity_model/
[16]: https://docs.datadoghq.com/ja/account_management/teams/
[17]: https://app.datadoghq.com/source-code/repositories
[18]: https://cyclonedx.org/docs/1.4/json/
[19]: https://cyclonedx.org/docs/1.5/json/
[20]: https://cyclonedx.org/docs/1.6/json/
[21]: https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage
[22]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-sbom
[23]: https://docs.datadoghq.com/ja/internal_developer_portal/catalog/entity_model/?tab=v30#codelocations
[24]: https://docs.datadoghq.com/ja/internal_developer_portal/catalog/entity_model/?tab=v30#migrating-to-v30
[25]: https://docs.datadoghq.com/ja/data_security/data_retention_periods/
[26]: https://docs.datadoghq.com/ja/account_management/teams/
[101]: https://docs.datadoghq.com/ja/internal_developer_portal/catalog/entity_model/
[102]: https://docs.datadoghq.com/ja/internal_developer_portal/catalog/entity_model/?tab=v30#codelocations
[103]: https://docs.datadoghq.com/ja/data_security/data_retention_periods/
[27]: /ja/security/code_security/troubleshooting/#scan-java-jar-directories
[28]: /ja/security/code_security/software_composition_analysis/#detection-coverage-by-component-type