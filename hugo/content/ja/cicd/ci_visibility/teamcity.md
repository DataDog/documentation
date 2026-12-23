---
aliases:
- /ja/continuous_integration/setup_pipelines/teamcity
- /ja/continuous_integration/pipelines/teamcity/
further_reading:
- link: /continuous_integration/pipelines
  tag: ドキュメント
  text: パイプライン実行の結果とパフォーマンスを調査する
- link: /continuous_integration/troubleshooting/
  tag: ドキュメント
  text: CI 可視性のトラブルシューティング
title: CI 可視性のための TeamCity セットアップ
---
## 概要 {#overview}

[TeamCity][1] は、ソフトウェア開発プロセスを最適化および自動化する継続的インテグレーションおよびデリバリーサーバーです。

TeamCity の CI 可視性を設定して、パイプライン実行に関するデータを収集し、パフォーマンスのボトルネックをデバッグし、運用上の問題に対処し、開発ワークフローを最適化します。

### 互換性 {#compatibility}

| パイプラインの可視性 | プラットフォーム | 定義 |
|---|---|---|
| [部分的な再試行][14] | ビルド再試行トリガー | 部分的に再試行されたパイプライン実行を表示します。|
| [キュー時間][15] | キュー時間 | パイプラインジョブが処理される前にキューに留まる時間を確認します。|
| [パイプラインの失敗理由][16] | パイプラインの失敗理由 | エラーメッセージからパイプラインの失敗理由を特定します。|
| [クリティカルパス上の CI ジョブをフィルタリング][17] | クリティカルパス上の CI ジョブをフィルタリング | クリティカルパス上のジョブでフィルタリングします。|
| [実行時間][18] | 実行時間 | パイプラインがジョブを実行している時間を確認します。|
| [ログ分析][21] | ログ分析 | 関連するログに対して LLM モデルを使用し、失敗した CI ジョブの根本原因を分析します。|
| ログの相関付け | ログの相関付け | パイプラインおよびジョブのスパンをログに関連付けます。[ログストレージ](#logs-storage)が必要です。|

以下のTeamCityバージョンがサポートされています。

- TeamCity >= 2021.2 以降

### 用語 {#terminology}

この表は、Datadog CI Visibility と TeamCity 間の概念の対応を示しています。

| Datadog                    | TeamCity    |
|----------------------------|-------------|
| パイプライン                   | ビルドチェーン |
| ジョブ                        | ビルド       |
| _Datadog では利用不可_ | ステップ        |

## Datadog インテグレーションの構成 {#configure-the-datadog-integration}

[TeamCity][1] と Datadog CI Visibility 間のインテグレーションは、TeamCity プラグインを通じて提供されます。Datadog CI Integration プラグインの [ソースコード][8] は、Apache 2.0 ライセンスの下でオープンソースとして公開されています。

インテグレーションをセットアップするには: 

1. TeamCity サーバーで [Datadog CI Integration plugin][5] をダウンロードするには、次の場所に移動します: 
{{< ui >}}Administration{{< /ui >}} -> {{< ui >}}Plugins{{< /ui >}} -> {{< ui >}}Browse Plugin Repository{{< /ui >}}.
2. まだ作成していない場合は、ビルドチェーンの最後のビルドとして [TeamCity コンポジットビルド][6] を追加します。このビルドは、チェーンの現在の最後のビルドに依存している必要があり、他のビルドがこれに依存していてはいけません。

   コンポジットビルドで終了しないビルドチェーンは、プラグインによって無視されます。例えば、`Aggregating Results`が最後のコンポジットビルドとなる、以下のビルドチェーンを考えてみましょう。

   {{< img src="ci/teamcity_build_chain.png" alt="最後にコンポジットビルドがある TeamCity ビルドチェーン" style="width:100%;">}}

   最終的なコンポジットビルドは、VCS ルートが接続され、[VCS トリガー][13] が設定された状態で、バージョン管理設定の観点から適切に構成されている必要があります。

3. TeamCity プロジェクトには、以下の構成パラメータが存在する必要があります。

   * **datadog.ci.api.key**: Your [Datadog API Key][2].プラグインバージョン 0.0.5 以降では、**Password** 型をサポートしています。
   * **datadog.ci.site**:{{< region-param key="dd_site" code="true" >}}
   * **datadog.ci.enabled**: `true` (`false` を使用して、特定のプロジェクトでプラグインを無効にできます)。

   これらは、TeamCity サブプロジェクトまたは [TeamCity ルートプロジェクト][10] のいずれかに追加できます。ルートプロジェクトに追加すると、すべてのサブプロジェクトに伝播されます。たとえば、すべてのプロジェクトでプラグインを有効にするには、値が `true` の `datadog.ci.enabled` をルートプロジェクトに追加します。

   構成パラメータの定義の詳細については、[TeamCity プロジェクト階層ドキュメント][9] を参照してください。

4. プラグインを有効にするには、{{< ui >}}Administration{{< /ui >}} -> {{< ui >}}Plugins{{< /ui >}} ページで {{< ui >}}Enable uploaded plugins{{< /ui >}} をクリックします。
または、TeamCity サーバーを再起動します。

## ジョブログの管理 {#manage-job-logs}

### ログ分析 {#logs-analysis}

Logs Analysis は、LLM モデルを使用して、関連する TeamCity ログに基づきジョブの失敗を根本原因別に分類します。
詳細については、[Logs Analysis ガイド][21] を参照してください。

Logs Analysis は Datadog でデフォルトで有効になっていますが、以下で説明するように、ジョブログを送信するには TeamCity プラグインが必要です。
[CI/CD Optimization Repository settings][22] で、組織または
個々のリポジトリに対して Logs Analysis を有効または無効にできます。

ジョブログの転送には、Datadog CI Integration プラグインのバージョン 0.1.0 以降が必要です。

プラグインが有効になっている場合 (`datadog.ci.enabled` が `true` に設定されている場合)、各ビルドのログを自動的に送信します。
完了したビルドチェーン内でジョブとして報告されたビルドが対象です。

プロジェクトのジョブログ収集を無効にするには、`datadog.ci.logs.disabled` プロジェクト構成パラメータを
`true` に設定します。収集を再度有効にするには、`false` に設定するか、定義されている場所から削除します。空の値または認識できない
値でも収集は無効になります。すべての
サブプロジェクトでジョブログの収集を無効にするには、ルートプロジェクトにこのパラメーターを設定します。

プラグインは、最終的なコンポジットビルドが終了してから、完了した各ジョブのイベントを送信するまでの間に、ジョブログを送信します。
利用可能な場合、プラグインは TeamCity のログの重大度と最も内側のログブロックの名前を収集します。

### ログストレージ {#logs-storage}

[ログ分析](#logs-analysis) で説明されているように TeamCity プラグインを設定してジョブログを送信するようにした後、
[CI/CD Optimization Repository settings][22] に移動し、組織または個々のリポジトリに対してログストレージを有効にします。
保存されたログは、ジョブの {{< ui >}}Logs{{< /ui >}} タブに表示されます。

ログストレージは、CI Visibility とは別に課金されます。ログの保持期間、除外フィルター、インデックスの設定は、
[Log Management][20] で構成します。TeamCity のジョブログを見つけるには、`datadog.product:cipipeline` と `source:teamcity` でフィルターをかけます。

## 高度な設定 {#advanced-configuration}

### Git ユーザー情報の構成 {#configure-git-user-information}

プラグインは、[TeamCity のユーザー名スタイル][7] に基づいて Git の作成者名とメールアドレスを取得します。Datadog では、{{< ui >}}Author Name and Email{{< /ui >}} または {{< ui >}}Author Email{{< /ui >}} のユーザー名スタイルの使用を推奨しています。これらは
ユーザーのメールアドレスに関する情報を提供するためです。

他のユーザー名スタイル（{{< ui >}}UserId{{< /ui >}} または {{< ui >}}Author Name{{< /ui >}}）が使用されている場合、プラグインはユーザー名に `@Teamcity` を追加することで、ユーザーのメールアドレスを自動的に生成します。例えば、{{< ui >}}UserId{{< /ui >}} ユーザー名スタイルが使用され、Git 作成者のユーザー名が `john.doe` である場合、プラグインは `john.doe@Teamcity` を Git 作成者のメールアドレスとして生成します。ユーザー名スタイルは [VCS Roots][11] に対して定義されており、VCS Root の設定で変更できます。

<div class="alert alert-danger">Git の作成者のメールアドレスは
<a href="https://www.datadoghq.com/pricing/?product=ci-visibility#ci-visibility">請求目的</a>で使用され、
そのため、メールアドレスを提供しないユーザー名スタイル
(<strong>UserId</strong> または <strong>Author Name</strong>) を使用すると、コストに影響する可能性があります。ユースケースについてご質問がある場合は、<a href="/help/">Datadog サポートチームにお問い合わせください</a>。
</div>

## Datadog でのパイプラインデータの可視化 {#visualize-pipeline-data-in-datadog}

パイプラインの終了後、[**CI Pipeline List**][3] (CI パイプライン一覧) ページと [**Executions**][4] (実行) ページでデータを確認します。

{{< ui >}}CI Pipeline List{{< /ui >}} ページには、各リポジトリのデフォルトブランチのデータのみが表示されます。詳細については、[CI パイプラインの検索と管理][12]を参照します。

## トラブルシューティング {#troubleshooting}

### ジョブログの欠落または不完全な状態 {#missing-or-incomplete-job-logs}

[Logs](ログ) タブにログが表示されない場合は、[Logs Storage](ログストレージ) が
[CI/CD Optimization Repository settings][22] (CI/CD Optimization のリポジトリ設定) で有効になっていることを確認します。
ビルドチェーンが完了し、`datadog.ci.enabled` が `true` であることを確認します。プロジェクトの
`datadog.ci.logs.disabled` の有効値は、`false` であるか、未設定である必要があります。アップロードエラーについては、プラグインのメッセージを
`teamcity-server.log` で確認してください。TeamCity で、{{< ui >}}Administration{{< /ui >}} -> {{< ui >}}Diagnostic{{< /ui >}} ->
{{< ui >}}Server Logs{{< /ui >}}.

### テスト実行が TeamCity ジョブにリンクされない {#test-runs-are-not-linked-to-teamcity-jobs}

Datadog CI Integration プラグインは、TeamCity のパイプラインやジョブの実行と、Test Optimization のテスト実行を関連付けません。Test Optimization にテストが表示されていても、対応する CI Visibility ジョブでは **Test Runs: 0** と表示される場合があります。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.jetbrains.com/teamcity/
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: https://app.datadoghq.com/ci/pipelines
[4]: https://app.datadoghq.com/ci/pipeline-executions
[5]: https://plugins.jetbrains.com/plugin/20852-datadog-ci-integration
[6]: https://www.jetbrains.com/help/teamcity/composite-build-configuration.html
[7]: https://www.jetbrains.com/help/teamcity/git.html#General+Settings
[8]: https://github.com/DataDog/ci-teamcity-plugin
[9]: https://www.jetbrains.com/help/teamcity/project-administrator-guide.html#Project+Hierarchy
[10]: https://www.jetbrains.com/help/teamcity/project-administrator-guide.html#Root+Project
[11]: https://www.jetbrains.com/help/teamcity/configuring-vcs-roots.html
[12]: /ja/continuous_integration/search/#search-for-pipelines
[13]: https://www.jetbrains.com/help/teamcity/configuring-vcs-triggers.html#Trigger+build+on+changes+in+snapshot+dependencies
[14]: /ja/glossary/#partial-retry
[15]: /ja/glossary/#queue-time
[16]: /ja/glossary/#pipeline-failure
[17]: /ja/continuous_integration/guides/identify_highest_impact_jobs_with_critical_path/
[18]: /ja/glossary/#pipeline-execution-time
[20]: /ja/logs/guide/best-practices-for-log-management/
[21]: /ja/continuous_integration/guides/use_ci_jobs_failure_analysis/
[22]: https://app.datadoghq.com/ci/settings/ci-cd/repositories