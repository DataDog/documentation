---
aliases:
- /ja/continuous_integration/guides/developer_workflows
- /ja/continuous_integration/guides/pull_request_comments
- /ja/continuous_integration/integrate_tests/developer_workflows
- /ja/continuous_integration/tests/developer_workflows
- /ja/tests/developer_workflows/
description: Datadog Test Optimization を他の Datadog 機能と組み合わせて使用し、開発プロセスを加速させる方法を学びます。
further_reading:
- link: https://www.datadoghq.com/blog/datadog-github-actions-ci-visibility/
  tag: ブログ
  text: Datadog CI Visibility で GitHub Actions ワークフローを監視する
- link: /integrations/github/
  tag: ドキュメント
  text: GitHub インテグレーションについて学ぶ
- link: /integrations/guide/source-code-integration
  tag: ドキュメント
  text: ソースコードインテグレーションについて学ぶ
- link: /incident_response/work_management
  tag: ドキュメント
  text: Work Management について学ぶ
title: Datadogによる開発者ワークフローの強化
---
## 概要 {#overview}

[Test Optimization][5] は、他の開発者向け Datadog 製品や GitHub などの外部パートナーと統合されており、以下のような機能で開発者のワークフローを効率化します: 

- [GitHub プルリクエストのコメントでテストサマリーを有効にする](#test-summaries-in-github-pull-requests)
- [GitHub の Issue を作成して開く](#create-and-open-github-issues) 
- [Work Management を通じて Jira の Issue を作成する](#create-jira-issues)
- [GitHub や IDE でテストを開く](#open-tests-in-github-and-your-ide)

これらの機能はすべての Test Optimization のお客様が利用でき、[Datadog GitHub インテグレーション][4] を使用する必要はありません。

## GitHub プルリクエスト内のテストサマリー {#test-summaries-in-github-pull-requests}

Test Optimization は GitHub と統合されており、テスト結果のサマリーをプルリクエストのコメントに直接表示します。各サマリーには、テスト実行の概要、不安定なテスト（フラッキーテスト）に関する情報、失敗したテストのエラーメッセージが含まれています。

{{< img src="ci/github_comments_light.png" alt="Datadog GitHub プルリクエストコメントのプレビュー" style="width:100%;">}}

この情報により、開発者はテスト結果に関するフィードバックを即座に得ることができ、プルリクエストの画面を離れることなく、失敗したテストや不安定なテストをデバッグできます。

<div class="alert alert-info">この統合は、以下でホストされているテストサービスでのみ利用できます <code>github.com</code>.</div>

## テストサマリーを有効にする {#enable-test-summaries}

以下の手順で、プルリクエストのテストサマリーを有効にできます: 

1. [GitHub インテグレーション][4] をインストールします: 
   1. [GitHub インテグレーションタイル][6] の {{< ui >}}Configuration{{< /ui >}} タブに移動し、{{< ui >}}\+ Create GitHub App{{< /ui >}} をクリックします。
   1. アプリケーションにプルリクエストの読み取りおよび書き込み権限を付与します。
1. [{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Repositories{{< /ui >}}][3] を開きます。
1. 設定を適用する場所を選択します: 
   - {{< ui >}}Organization{{< /ui >}} タブを選択して、すべてのリポジトリで PR コメントをデフォルトで有効にします。
   - {{< ui >}}Repository-specific{{< /ui >}} タブを選択して、1 つのリポジトリで PR コメントを有効にします。
1. {{< ui >}}General{{< /ui >}} で、{{< ui >}}PR Comments{{< /ui >}} をオンに切り替えます。

{{< img src="ci/enable-settings-github-comments-1.png" alt="CI/CD 設定ページの PR コメントのトグル" style="width:100%;">}}

コメントは、有効化されたリポジトリで少なくとも 1 回テストが実行されたプルリクエストにのみ表示されます。

## GitHub の Issue を作成して開く {#create-and-open-github-issues}

Test Optimization を使用すると、テストに関連する情報や Datadog へのディープリンクがあらかじめ入力された GitHub の Issue を作成して開くことができ、デバッグワークフローを効率化できます。Test Optimization から直接 Issue を作成することで、テストの失敗や不安定なテストを追跡し、対応の責任を明確にできます。

### アプリ内のエントリーポイント {#in-app-entry-points}

Test Optimization 内の以下の 3 つの領域から、あらかじめ入力済みの GitHub の Issue を作成できます。

- [[Commit Overview](コミットの概要) ページ({{< ui >}}Commits{{< /ui >}} テーブルから)](#commit-overview) 
- [[Branch Overview](ブランチの概要) ページ](#branch-overview)
- [[Test Details](テスト詳細) サイドパネル](#test-details-view)

#### [Commit Overview](コミットの概要) {#commit-overview}

コミットの概要ページは、特定のブランチまたは特定のテスト内から確認できます。

{{< img src="ci/github_issues_commit_overview_updated.png" alt="Datadog GitHub の Issue のプレビュー" style="width:100%;">}}

[Commit Overview] ページで、`Failed Tests` または `New Flaky Tests` テーブルの任意の行をクリックし、{{< ui >}}Open issue in GitHub{{< /ui >}} を選択します。

#### [Branch Overview](ブランチの概要) {#branch-overview}
このページで、{{< ui >}}Flaky Tests{{< /ui >}} テーブルの任意の行をクリックし、{{< ui >}}Open issue in GitHub{{< /ui >}} を選択します。

{{< img src="ci/github_issues_flaky_test_updated.png" alt="Datadog の GitHub の Issue に関する不安定なテストのテーブルのプレビュー" style="width:100%;">}}

#### [Test Details View](テスト詳細ビュー) {#test-details-view}
特定のテスト実行で {{< ui >}}Actions{{< /ui >}} ボタンをクリックし、{{< ui >}}Open issue in GitHub{{< /ui >}} を選択します。

{{< img src="ci/github_issues_detail_light.png" alt="Datadog の GitHub の Issue に関するテスト詳細ビューのプレビュー" style="width:100%;">}}

テスト詳細を他の場所に貼り付けるために、Markdown 形式で Issue の説明をコピーすることもできます。Markdown 形式の説明には、テスト実行リンク、サービス、ブランチ、コミット、作成者、エラーなどの情報が含まれています。

{{< img src="ci/github_issues_markdown.png" alt="GitHub の Issue 用に Markdown 形式で Issue の説明をコピーする" style="width:50%;">}}

### GitHub の Issue のサンプル {#sample-github-issue}
以下は、あらかじめ入力済みの GitHub の Issue の例です。
{{< img src="ci/prefilled_github_issue.png" alt="あらかじめ入力済みの GitHub の Issue" style="width:80%;">}}

## Jira 課題を作成する {#create-jira-issues}

[Work Management][8] を使用すると、テストに関連する情報や Datadog へのディープリンクがあらかじめ入力された Jira 課題を作成して開くことができ、デバッグワークフローを効率化できます。Test Optimization から直接 Jira 課題を作成することで、テストの失敗や不安定なテストを追跡し、対応の責任を明確にできます。

Jira 課題のステータスを更新すると、Work Management のステータスも更新され、最新の作業項目のステータスが反映されます。

### アプリ内のエントリーポイント {#in-app-entry-points-1}

[Jira 連携の設定][7] が完了したら、Test Optimization 内の 3 つの領域から作業項目を作成できます。

- [[Commit Overview](コミットの概要) ページ({{< ui >}}Commits{{< /ui >}} テーブルから)](#commit-overview-1) 
- [不安定なテストセクション](#branch-overview-1)
- [テスト実行サイドパネル](#test-runs-view)

[Work Management][9] の作業項目から `Shift + J` をクリックして、手動で Jira 課題を作成できます。

### [Commit Overview](コミットの概要) {#commit-overview-1}

コミットの概要ページは、特定のブランチまたは特定のテスト内から確認できます。

[Commit Overview] ページで、`Failed Tests` または `New Flaky Tests` テーブルの任意の行をクリックし、{{< ui >}}Create work item{{< /ui >}} を選択します。

#### [Branch Overview](ブランチの概要) {#branch-overview-1}
このページで、{{< ui >}}Flaky Tests{{< /ui >}} テーブルの任意の行をクリックし、{{< ui >}}Create work item{{< /ui >}} を選択します。

#### [Test Runs View](テスト実行ビュー) {#test-runs-view}
特定のテスト実行で {{< ui >}}Actions{{< /ui >}} ボタンをクリックし、{{< ui >}}Create work item{{< /ui >}} を選択します。

Jira 連携の設定について詳しくは、[Work Management ドキュメント][7] を参照してください。

## GitHub および IDE でテストを開く {#open-tests-in-github-and-your-ide}

### アプリ内のエントリーポイント {#in-app-entry-points-2}

Datadog で失敗したテストや不安定なテストを検出したら、そのテストを GitHub または IDE で開いてすぐに修正できます。

テスト実行の {{< ui >}}Overview{{< /ui >}} タブにある {{< ui >}}Error Message{{< /ui >}} セクションで、{{< ui >}}View Code{{< /ui >}} ボタンをクリックすると、Visual Studio Code、IntelliJ、または GitHub でそのテストに関連するコード行を表示できます。

{{< img src="continuous_integration/error_message_code.png" alt="クリックすると GitHub または IDE でソースコードを表示できるボタンが付いたインラインコードスニペット" style="width:100%;">}}

このドロップダウンのオプションの順序は、テストが記述された言語によって変わります。

- Java ベースのテストでは IntelliJ が優先されます
- JavaScript および Python ベースのテストでは Visual Studio Code が優先されます

### GitHub でソースコードを表示する {#viewing-source-code-in-github}

必要に応じて [GitHub 連携][10] を設定し、失敗したテストや不安定なテストのソースコードを GitHub で開くこともできます。

テスト実行の {{< ui >}}Overview{{< /ui >}} タブにある {{< ui >}}Source Code{{< /ui >}} セクションで、{{< ui >}}View on GitHub{{< /ui >}} ボタンをクリックすると、そのテストに関連するコード行を GitHub で表示できます。

{{< img src="continuous_integration/source_code_integration.png" alt="クリックすると GitHub または IDE でソースコードを表示できるボタンが付いたインラインコードスニペット" style="width:100%;">}}

### IDE プラグインのインストール {#installing-ide-plugins}

IDE でテストを表示するには、IDE プラグインおよび拡張機能が必要です。

- VS Code 拡張機能がインストールされていない場合は、{{< ui >}}View in VS Code{{< /ui >}} をクリックして、VS Code で拡張機能を直接開き、インストールします。
- IntelliJ プラグインがインストールされていない場合は、{{< ui >}}View in IntelliJ{{< /ui >}} をクリックして拡張機能をインストールします。互換性のある Datadog のバージョンは、[プラグインバージョンページ][2]で確認できます。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/continuous_integration/guides/pull_request_comments/
[2]: https://plugins.jetbrains.com/plugin/19495-datadog/versions
[3]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
[4]: /ja/integrations/github/
[5]: /ja/continuous_integration/tests/
[6]: https://app.datadoghq.com/integrations/github
[7]: /ja/incident_response/work_management/settings/#jira
[8]: /ja/incident_response/work_management/view_and_manage#take-action
[9]: https://app.datadoghq.com/work
[10]: /ja/integrations/github/#link-a-repository-in-your-organization-or-personal-account