---
aliases:
- /ja/continuous_integration/setup_pipelines/github
- /ja/continuous_integration/pipelines/github/
further_reading:
- link: /continuous_integration/pipelines
  tag: ドキュメント
  text: パイプラインの実行結果とパフォーマンスを確認する
- link: /continuous_integration/troubleshooting/
  tag: ドキュメント
  text: CI Visibility のトラブルシューティング
- link: /continuous_integration/pipelines/custom_tags_and_measures/
  tag: ドキュメント
  text: カスタムタグとメジャーを追加して Pipeline Visibility を拡張する
- link: https://www.datadoghq.com/blog/datadog-github-actions-ci-visibility/
  tag: ブログ
  text: Datadog CI Visibility で GitHub Actions ワークフローを監視する
title: GitHub Actions 向け CI Visibility のセットアップ
---
## 概要 {#overview}

[GitHub Actions][1] は、GitHub 上でコードをビルド、テスト、デプロイできる自動化ツールです。開発プロセスのあらゆるステップを自動化するワークフローを作成し、リポジトリに統合された CI/CD(継続的インテグレーション/継続的デリバリー)機能によってソフトウェアの更新を効率化し、コードの品質を向上させます。

GitHub Actions 向けに CI Visibility を設定して、ワークフローの実行を追跡し、パフォーマンスのボトルネックを特定し、運用上の問題に対処し、デプロイプロセスを最適化します。

### 互換性 {#compatibility}

| Pipeline Visibility | プラットフォーム | 定義 |
|---|---|---|
| [実行中のパイプライン][2] | 実行中のパイプライン | 実行中のパイプラインの実行状況を表示します。キューに入っている、または待機中のパイプラインは、Datadog 上ではステータス [Running](実行中) で表示されます。|
| [実行中のジョブ][28] | 実行中のジョブ | 現在実行中のジョブを表示します。|
| [Logs Analysis][23] | Logs Analysis | 関連するログに LLM(大規模言語モデル)を使用し、失敗した CI ジョブの根本原因を分析します。|
| ログの相関 | ログの相関 | パイプラインとジョブのスパンをログに関連付けます。[Logs Storage](#logs-storage) が必要です。|
| [部分的な再試行][3] | 部分的なパイプライン | 部分的に再試行されたパイプラインの実行を表示します。|
| [ジョブの自動再試行][27] | ジョブの自動再試行 | Datadog は、失敗したジョブのうち、AI(人工知能)エラーモデルによって一時的なエラーと分類されたものを再試行します。|
| インフラストラクチャメトリクスの相関 | インフラストラクチャメトリクスの相関 | GitHub ジョブを [インフラストラクチャホストメトリクス][4] と関連付けます。|
| [カスタムタグ][5] [および実行時のメジャー][6] | カスタムタグおよび実行時のメジャー | 実行時に [カスタムタグとメジャー][7] を設定します。|
| [キュー時間][8] | キュー時間 | パイプラインジョブが処理される前にキューに留まる時間を確認します。|
| [承認待ち時間][9] | 承認待ち時間 | ワークフローの実行とワークフローのジョブが手動承認を待機する時間を確認します。|
| [カスタムスパン][10] | カスタムスパン | パイプラインのカスタムスパンを設定します。|
| [クリティカルパス上の CI ジョブをフィルタリング][24] | クリティカルパス上の CI ジョブをフィルタリング | クリティカルパス上のジョブでフィルタリングします。|
| [実行時間][25] | 実行時間  | パイプラインがジョブを実行している時間を確認します。|


以下の GitHub バージョンがサポートされています。

- GitHub.com (SaaS)
- GitHub Enterprise Server (GHES) 3.5.0 以降

### 用語 {#terminology}

この表は、Datadog CI Visibility と GitHub Actions の概念の対応を示しています。

| Datadog  | GitHub Actions |
|----------|----------------|
| パイプライン | ワークフロー       |
| ジョブ      | ジョブ            |
| ステップ     | ステップ           |

## Datadog インテグレーションの設定 {#configure-the-datadog-integration}

### GitHub App の設定 {#configure-a-github-app}

[GitHub Actions][1] インテグレーションは、プライベートな [GitHub App][11] を使用してワークフロー情報を収集します。すでにアプリがある場合は、次のセクションに進みます。

1. [GitHub インテグレーションのタイル][12] に移動します。
2. {{< ui >}}\+ Create GitHub App{{< /ui >}}をクリックします。
3. 個人アカウントまたは組織アカウント向けにインテグレーションを設定し、GitHub 組織の名前を入力します。
3. GitHub App で有効にする Datadog 機能を選択します。
4. {{< ui >}}Edit Permissions{{< /ui >}}セクションで、`Actions: Read Only`アクセス権を付与します。
5. {{< ui >}}Create App in GitHub{{< /ui >}} をクリックして、GitHub でのアプリ作成プロセスを完了します。
6. アプリに名前を付けます(例: `Datadog CI Visibility`)。
7. {{< ui >}}Install GitHub App{{< /ui >}} をクリックし、GitHub の指示に従います。

### GitHub Actions 向け CI Visibility の設定 {#configure-ci-visibility-for-github-actions}

GitHub App の作成とインストールが完了したら、可視化したいアカウントやリポジトリで CI Visibility を有効にします。

CI Visibility は現在 <a href="/continuous_integration/cicd_optimization/">CI/CD Optimization</a> の一部となっており、CI Visibility と Test Optimization が 1 つのインターフェースに統合されています。両方のインターフェースが利用可能ですが、設定ページは新しいインターフェースでは [**Software Delivery**] > [**CI/CD Optimization**] に、元のインターフェースでは [**Software Delivery**] > [**CI Visibility**] にあります。以下の手順はどちらも同じです。

1. Datadog で、[[**Software Delivery**] > [**CI/CD Optimization**] > [**Add a Pipeline Provider**]][13] に移動し、[**GitHub**] を選択します。元のインターフェースを使用している場合は、代わりに [[**Software Delivery**] > [**CI Visibility**] > [**Add a Pipeline Provider**]][13] に移動します。
2. 有効にするアカウントの{{< ui >}}Enable Account{{< /ui >}}をクリックします。
3. {{< ui >}}Enable CI Visibility{{< /ui >}} の横にあるトグルをクリックして、アカウント全体で CI Visibility を有効にします。
4. または、リポジトリリストをスクロールして{{< ui >}}Enable CI Visibility{{< /ui >}}トグルをクリックすることで、個別のリポジトリを有効にすることもできます。

アカウントまたはリポジトリで CI Visibility を有効にすると、すぐにパイプラインが表示されます。

### GitHub Actions 向け CI Visibility の無効化 {#disable-ci-visibility-for-github-actions}

CI Visibility の GitHub Actions インテグレーションを無効にするには: 

1. [**CI/CD Optimization** > **Settings** > **GitHub Actions**][14]を開きます。
2. CI Visibility を無効にする GitHub アカウントを選択し、{{< ui >}}Account Enabled{{< /ui >}} をクリックします。
3. {{< ui >}}Enable CI Visibility{{< /ui >}}のトグルをオフにするか、無効にするリポジトリを個別に選択します。

### ジョブログの管理 {#manage-job-logs}

#### Logs Analysis {#logs-analysis}

Logs Analysis は、LLM モデルを使用して、GitHub Actions から送信される関連ログに基づき、ジョブの失敗を根本原因別に分類します。

詳細については、[Logs Analysis の使用][23] に関するガイドを参照してください。

Logs Analysis は、Datadog でデフォルトで有効になっています。Logs Analysis の設定を管理するには、[CI/CD Repository settings][29] に移動し、Datadog 組織レベルまたは対象のリポジトリで Logs Analysis を設定します。

Logs Analysis を PR コメントに追加することもできます。[PR コメントの使用][26]に関するガイドを参照します。

Logs Analysis が有効になっていることは、[自動ジョブ再試行][27]の前提条件でもあります。

#### Logs Storage {#logs-storage}

Logs Storage を有効にするには、[CI/CD Repository settings][29]に移動し、Datadog 組織レベルまたは対象のリポジトリで Logs Storage を有効にします。

Logs Storage は、CI Visibility とは別に課金されます。ログの保持、除外、インデックスは、[Log Management][16]で設定されます。GitHub ジョブのログは、`datadog.product:cipipeline` タグと `source:github` タグで識別できます。

ジョブログは [Log Management][15] に収集され、保存後、CI Visibility の GitHub Actions ワークフローと自動的に関連付けられます。1 GiB を超えるログファイルは切り捨てられます。

### インフラストラクチャメトリクスをジョブに関連付ける {#correlate-infrastructure-metrics-to-jobs}

GitHub Actions CI Visibility インテグレーションにより、インフラストラクチャとジョブを関連付けられます。これを実現するには、ジョブが実行されるホストで [Datadog Agent][20] が実行されていることを確認します。構成によっては、追加の手順が必要になる場合があります:

- [Actions Runner Controller][21] の場合: 追加のセットアップは不要です。Datadog Agent の制限により、Datadog Agent の最小収集間隔よりも短いジョブでは、インフラストラクチャとの関連付けを示すメトリクスが表示されない場合があります。この値を調整するには、[Agent 構成ファイル][22]で `min_collection_interval` を 15 秒未満に設定します。

- その他の構成の場合: ジョブを実行するホストとジョブを関連付けるには、GitHub ランナー名がマシンのホスト名と一致していることを確認します。

メトリクスを表示するには、トレースビューでジョブスパンをクリックします。ウィンドウが開き、{{< ui >}}Infrastructure{{< /ui >}} タブにホストのメトリクスが表示されます。

## Datadog でパイプラインデータを可視化する {#visualize-pipeline-data-in-datadog}

[**CI Pipeline List**][17] ページと [**Executions**][18] ページには、パイプラインの終了後にデータが表示されます。

{{< ui >}}CI Pipeline List{{< /ui >}} ページには、各リポジトリのデフォルトブランチのデータのみが表示されます。詳細については、[CI パイプラインの検索と管理][19]を参照します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.github.com/actions
[2]: /ja/glossary/#running-pipeline
[3]: /ja/glossary/#partial-retry
[4]: /ja/continuous_integration/pipelines/github/#correlate-infrastructure-metrics-to-jobs
[5]: /ja/glossary/#custom-tag
[6]: /ja/glossary/#measure
[7]: /ja/continuous_integration/pipelines/custom_tags_and_measures/?tab=linux
[8]: /ja/glossary/#queue-time
[9]: /ja/glossary/#approval-wait-time
[10]: /ja/glossary/#custom-span
[11]: https://docs.github.com/developers/apps/getting-started-with-apps/about-apps
[12]: https://app.datadoghq.com/integrations/github/
[13]: https://app.datadoghq.com/ci/setup/pipeline?provider=github
[14]: https://app.datadoghq.com/ci/settings/ci-cd/github
[15]: /ja/logs/
[16]: /ja/logs/guide/best-practices-for-log-management/
[17]: https://app.datadoghq.com/ci/pipelines
[18]: https://app.datadoghq.com/ci/pipeline-executions
[19]: /ja/continuous_integration/search/#search-for-pipelines
[20]: /ja/agent
[21]: https://github.com/actions/actions-runner-controller
[22]: /ja/agent/configuration/agent-configuration-files/
[23]: /ja/continuous_integration/guides/use_ci_jobs_failure_analysis/
[24]: /ja/continuous_integration/guides/identify_highest_impact_jobs_with_critical_path/
[25]: /ja/glossary/#pipeline-execution-time
[26]: /ja/continuous_integration/guides/use_ci_jobs_failure_analysis/#using-pr-comments
[27]: /ja/continuous_integration/pipelines/automatic_retries/
[28]: /ja/glossary/#running-job
[29]: https://app.datadoghq.com/ci/settings/ci-cd/repositories