---
aliases:
- /ja/getting_started/code_analysis/
description: SAST、SCA、IAST ツールを使用してアプリケーションを保護し、自社コードやオープンソースライブラリの脆弱性を検出します。
further_reading:
- link: https://learn.datadoghq.com/courses/code-security-SAST
  tag: ラーニングセンター
  text: Datadog Code Security でセキュアなコードを記述する
title: Code Security を始める
---
## 概要 {#overview}

Datadog Code Security は、自社コードとオープンソースライブラリを開発から本番運用まで安全に保ち、メンテナンスするのに役立ちます。

ソフトウェア開発ライフサイクル全体にわたってコードのセキュリティを確保するために、以下のツール群を提供します:

- **Static Code Analysis (SAST)** は、Static Application Security Testing 方式を用いてリポジトリをスキャンし、自社コードにおけるセキュリティや品質上の問題を検出します。問題が本番環境に到達する前に修正案を提示します。
- **Software Composition Analysis (SCA)** は、リポジトリ内に存在し、実行時にサービスに影響を与える脆弱なオープンソースライブラリを検出し、ソフトウェアサプライチェーンの安全性を維持するのに役立ちます。
- **Runtime Code Analysis (IAST)** は、インタラクティブアプリケーションセキュリティテスト方式を用いて、稼働中のサービスに影響を与える脆弱性を検出します。

## Code Security のセットアップ{#set-up-code-security}

### オープンソースライブラリ{#open-source-libraries}

Datadog Software Composition Analysis は、コードベースや実行中のサービスで使用されているライブラリの脆弱性を検出し、依存関係をカタログ化します。

静的および/または実行時のライブラリ脆弱性検出を設定するには、[Software Composition Analysis][1] を参照してください。

### 自社コード{#first-party-code}

{{< whatsnext desc="Datadog を使用して自社コードを保護して維持するには、2 つの方法があります。">}}
    {{< nextlink href="security/code_security/static_analysis/setup/" >}}Static Code Analysis (SAST) のセットアップ{{< /nextlink >}}
    {{< nextlink href="security/code_security/iast/setup/" >}}Runtime Code Analysis (IAST) のセットアップ{{< /nextlink >}}
{{< /whatsnext >}}

## 開発者向けツールインテグレーション{#developer-tool-integrations}

### プルリクエストコメントを有効にする{#enable-pull-request-comments}

Datadog は自動コードレビュアとして動作し、GitHub のプルリクエストで脆弱性や品質違反をフラグ付けできます。詳細については、[GitHub プルリクエスト][2]を参照してください。

{{< img src="/security/application_security/code_security/github_suggestion.png" alt="GitHub での Datadog コードレビュー" style="width:100%;" >}}

### IDE インテグレーションをインストールする{#install-ide-integrations}

[Datadog IDE プラグイン][5]をインストールすると、コードエディター上で直接 Code Security の問題を特定できるようになります。IDE に応じて、プラグインは以下の機能をサポートしています。

- Static Code Analysis (SAST)
- Software Composition Analysis (SCA)
- Runtime Code Analysis (IAST)
- Secret Scanning
- Infrastructure as Code (IaC) スキャン

{{< whatsnext desc="セットアップ手順やサポートされている機能の詳細については、使用するコードエディターのドキュメントを参照してください。">}}
    {{< nextlink href="ide_plugins/idea/code_security/" >}}<u>JetBrains IDE</u>: IntelliJ IDEA、GoLand、PyCharm、RubyMine、WebStorm、PhpStorm{{< /nextlink >}}
    {{< nextlink href="ide_plugins/vscode/code_security/" >}}<u>Visual Studio Code & Cursor</u>{{< /nextlink >}}
{{< /whatsnext >}}

### リポジトリの設定をカスタマイズする{#customize-your-repository-settings}
[Code Security Settings][3] では、どのリポジトリで PR コメントを有効にするかの管理や、リポジトリ全体またはリポジトリごとに適用する Static Code Analysis (SAST) ルールの[構成をカスタマイズ][11]できます。Datadog が提供するデフォルトのルール一覧については、[SAST Rules][4] を参照してください。

### PR Gates をセットアップする{#set-up-pr-gates}

Datadog では、プラットフォーム機能として [PR Gates][6] を提供しており、コードベースに対する変更においてセキュリティと品質の基準を維持・適用できます。詳しくは、[PR Gate のセットアップ][7]を参照してください。

## ランタイムコンテキストを活用して脆弱性に優先順位を付ける{#prioritize-vulnerabilities-with-runtime-context}

Code Security は、静的なリポジトリスキャンおよび実行時のサービス検出の両方から検出されたライブラリとコードの脆弱性を、**脆弱性中心のビュー**で提供します。

### 脆弱性を調査する{#explore-vulnerabilities}

ライブラリの脆弱性については、テーブルの各行がライブラリのバージョンに影響を与える特定の脆弱性を表しています。[{{< ui >}}Detected In{{< /ui >}}] 列には、Static SCA が脆弱性を検出したリポジトリの数と、Runtime SCA が脆弱性を検出したサービスの数が表示されます。

リスクが最も高い脆弱性に絞り込むには、[{{< ui >}}Risks{{< /ui >}}] グループの [{{< ui >}}Reachable{{< /ui >}}]、[{{< ui >}}Public Exploit Availability{{< /ui >}}]、[{{< ui >}}Service in Production{{< /ui >}}] などのファセットでフィルタリングします。ランタイムリスクの仕組みについては、[ランタイムのコンテキストを使用した検出結果の優先順位付け][12]を参照してください。

SCA の単一ライブラリ脆弱性を示すサイドパネルには、脆弱性の詳細に加えて、Datadog による以下の情報が示されます。

-  リポジトリとサービス全体で確認された、この脆弱性のインスタンスのうち最も深刻度が高いものの {{< ui >}}Severity Breakdown{{< /ui >}}。リポジトリまたはサービス内で脆弱性が検出された場所ごとに、Datadog は環境要因に基づいて脆弱性の基本深刻度スコアを調整します。スコアの計算方法については、[Datadog の深刻度スコア][8]を参照してください。
- リポジトリ内で脆弱性が検出されたすべてのインスタンスを一覧表示する {{< ui >}}Repositories{{< /ui >}} テーブル。各インスタンスについて、Datadog は、依存関係が直接かトランジティブか、脆弱性の修正状況、具体的な修正手順などを表示します。
- このライブラリの脆弱性の影響を受ける、稼働中のすべてのサービスを示す {{< ui >}}Impacted Services{{< /ui >}} テーブル。ランタイム時にライブラリが読み込まれ、Datadog のアプリケーション SDK によって検出された場合、そのサービスはライブラリの脆弱性の影響を受けているとみなされます。

 重大度は、以下の基準でスコアが決定されます。
| CVSS スコア    | 定性的評価
| --------------| -------------------|
|   `0.0`         | なし                |
|   `0.1 - 3.9`   | Low                 |
|   `4.0 - 6.9`   | Medium              |
|   `7.0 - 8.9`   | High                |
|   `9.0 - 10.0`  | Critical            |

### リポジトリごとの結果を調査する{#explore-results-per-repository}

Code Security では、静的スキャンの結果を**リポジトリ中心のビュー**でも提供しており、スキャン済みリポジトリのすべてのブランチやコミットを詳細にフィルタリングできます。

{{< ui >}}Repositories{{< /ui >}} ページでリポジトリをクリックすると、より詳細な表示にアクセスでき、デフォルトブランチ (最初に表示される) や最新から始まるコミットなどで検索クエリをカスタマイズできます。

{{< tabs >}}
{{% tab "Static Code Analysis (SAST)" %}}

[{{< ui >}}Code Vulnerabilities{{< /ui >}}] タブを使用してコード内のセキュリティリスクを特定して解決し、[{{< ui >}}Code Quality{{< /ui >}}] タブを使用して不適切なコーディング慣行を改善します。ルール、共通脆弱性タイプ一覧のカテゴリ、ソースファイル、利用可能な修正のファセットで結果をフィルタリングします。

検出結果から直接、提案された修正にアクセスして、セキュリティ脆弱性への対応やコード品質の向上を図ることができます。

{{< img src="/getting_started/code_analysis/suggested_fix.png" alt="コード分析結果の [修正] タブに提示されたコード修正案" style="width:100%" >}}

{{% /tab %}}
{{% tab "Software Composition Analysis" %}}

[{{< ui >}}Vulnerable Libraries{{< /ui >}}] タブを使用してサードパーティライブラリのセキュリティリスクを特定して対処し、[{{< ui >}}Library Catalog{{< /ui >}}] タブを使用してライブラリの一覧を確認します。[{{< ui >}}Library Name{{< /ui >}}]、[{{< ui >}}Service{{< /ui >}}]、[{{< ui >}}Team{{< /ui >}}]、[{{< ui >}}Datadog Severity{{< /ui >}}] などのファセットでライブラリをフィルタリングします。

デフォルトでは、[{{< ui >}}Vulnerable Libraries{{< /ui >}}] タブには本番環境のコードで使用されているライブラリのみが表示されます。開発用ライブラリを含めるには、[{{< ui >}}Library scope{{< /ui >}}] フィルターを変更します。

脆弱性レポートにアクセスし、ファイルのコード所有者に関する情報とともに、プロジェクト内で脆弱性が発見されたソースファイルを検索できます。

{{< img src="/security/application_security/code_security/sci_vulnerabilities.png" alt="検出されたライブラリの脆弱性から GitHub 上のソースコードへ直接移動できるリンク" style="width:100%" >}}

{{% /tab %}}
{{< /tabs >}}

## 通知、修正、レポート{#notify-remediate-and-report}

Code Security を使用すると、検出結果の追跡や修正対応の管理を行うためのワークフローを設定できます:

- [通知ルール][9]を設定し、Slack、Jira、E メールなどを介してチームに新たな検出内容を通知します
- {{< ui >}}Code Security Summary{{< /ui >}} ページでサービスやチームごとに脆弱性を追跡します

## Datadog のサービスとチームに検出結果をリンクする{#link-findings-to-datadog-services-and-teams}

{{% security-products/link-findings-to-datadog-services-and-teams %}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/security/code_security/software_composition_analysis/
[2]: /ja/security/code_security/dev_tool_int/github_pull_requests/
[3]: https://app.datadoghq.com/security/configuration/code-security/setup
[4]: /ja/security/code_security/static_analysis/static_analysis_rules/
[5]: /ja/security/code_security/dev_tool_int/ide_plugins/
[6]: /ja/pr_gates/
[7]: /ja/pr_gates/setup
[8]: /ja/security/code_security/software_composition_analysis/#datadog-severity-score
[9]: https://app.datadoghq.com/security/configuration/notification-rules
[10]: /ja/account_management/teams/
[11]: /ja/security/code_security/static_analysis/setup/#customize-your-configuration
[12]: /ja/security/code_security/runtime_context/