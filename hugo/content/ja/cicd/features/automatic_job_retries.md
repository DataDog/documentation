---
aliases:
- /ja/continuous_integration/pipelines/automatic_retries/
further_reading:
- link: /continuous_integration/pipelines
  tag: ドキュメント
  text: パイプラインの実行結果とパフォーマンスを調査する
- link: /continuous_integration/pipelines/github/
  tag: ドキュメント
  text: GitHub Actions の CI Visibility を設定する
- link: /continuous_integration/pipelines/gitlab/
  tag: ドキュメント
  text: GitLab の CI Visibility を設定する
- link: /continuous_integration/pipelines/azure/
  tag: ドキュメント
  text: Azure Pipelines の CI Visibility を設定する
- link: /continuous_integration/troubleshooting/
  tag: ドキュメント
  text: CI Visibility のトラブルシューティング
title: 自動ジョブ再試行
---
## 概要 {#overview}

自動ジョブ再試行は、ネットワークタイムアウト、インフラストラクチャの障害、不安定なテストなど、一時的な原因による可能性が高い失敗したジョブを再実行することで、開発者の時間を節約します。実際のコードの欠陥は再試行されません。Datadog は、失敗した各ジョブを AI 搭載のエラー分類器で分析します。失敗が再試行可能と判定されると、Datadog は手動介入なしで CI プロバイダーの API を通じて再試行を実行します。

自動再試行により、開発者が手動で再実行するパイプラインの数が減り、フィードバックループが短縮され、パイプラインの成功に関するメトリクスが一時的でない失敗を反映するようになります。

<div class="alert alert-info">自動ジョブ再試行は、<a href="/continuous_integration/pipelines/github/">GitHub Actions</a>、<a href="/continuous_integration/pipelines/gitlab/">GitLab</a>、および <a href="/continuous_integration/pipelines/azure/">Azure Pipelines</a> で利用できます。</div>

## 自動ジョブ再試行の仕組み {#how-automatic-job-retries-work}

CI パイプライン内のジョブが失敗した場合、次のように処理されます。
1. Datadog の AI エラー分類器がジョブのログとエラーのコンテキストを調べ、その失敗が一時的なものかどうかを判断します。
   - これは [Logs Analysis][6] で使用されるものと同じ AI エラー分類器で、関連するジョブのログを読み取って失敗が一時的なものかどうかを判断します。
1. 失敗が再試行可能と分類された場合、Datadog はプロバイダーの API を通じて再試行を要求します。
1. Datadog は、無限の再試行ループを防ぐため、失敗した各ジョブを最大試行回数 (Datadog が設定) まで再試行します。再試行はジョブとコミットの組み合わせごとにカウントされるため、同じジョブが新しいコミットで再び失敗した場合はカウンターがリセットされます。
1. Datadog は、元のパイプラインに再試行の結果を CI/CD Optimization で記録します。

**注**: 再試行の動作はプロバイダーによって異なります ([プロバイダー固有の動作](#provider-specific-behavior)を参照します)。Azure Pipelines では、Datadog は単一のジョブではなくステージを再試行しますが、各ステージの再試行は最大 1 回で、ステージ内で失敗したすべてのジョブが再試行可能と分類された場合に限られます。

Datadog が再試行したジョブを確認するには、`@ci.job.retry_reason:auto_retry` でフィルタリングした [**CI/CD Optimization** > **Executions**][13] を開きます。

## 前提条件 {#prerequisites}

自動ジョブ再試行を使用するには:
- [GitHub Actions][1]、[GitLab][2]、または [Azure Pipelines][9] の統合で CI Visibility が有効になっている必要があります。
- GitHub Actions の場合、[Datadog GitHub App][8] に **Actions: Write** 権限が必要です。
- Azure Pipelines の場合、Azure DevOps 組織が [Azure DevOps Source Code integration][10] を通じて接続されている必要があります。統合のサービスプリンシパルには、プロジェクトのパイプラインに対する **Queue builds** 権限が必要です。この権限がない場合、Azure DevOps は再試行を拒否します。権限を付与するには、Azure DevOpsドキュメントの[パイプライン権限の設定][12]を参照してください。
- 自動再試行を使用するリポジトリに [Datadog Source Code Integration][3] が設定されている必要があります。
- 自動再試行を使用するリポジトリに Logs Analysis が設定されている必要があります ([Logs Analysis for GitHub Actions][4]、[Logs Analysis for GitLab][5]、または [Logs Analysis for Azure Pipelines][11] を参照します)。
- この機能を有効にするには、Datadog で **CI Provider Settings Write** 権限が必要です。

## 自動ジョブ再試行を有効にする {#enable-automatic-job-retries}

前提条件を満たした後、CI/CD Optimization の設定から自動ジョブ再試行を有効にします:

1. [**CI/CD Optimization** > **Settings** > **Repositories**][7] を開きます。
1. 設定を適用する場所を選択します:
   - [**Organization**](組織) タブを選択して、すべてのリポジトリでデフォルトで自動ジョブ再試行を有効にします。
   - [**Repository-specific**](リポジトリ固有) タブを選択して、1 つのリポジトリで自動ジョブ再試行を有効にします。複数のリポジトリに一度に適用するには、対象のリポジトリを選択し、[**Bulk Apply Settings**](設定の一括適用) を使用します。
1. [**Mitigation**](緩和策) で [**Auto Job Retries**](自動ジョブ再試行) をオンにします。

{{< img src="continuous_integration/auto_job_retries_settings.png" alt="CI/CD の [Settings] にある [Auto Job Retries] のトグル" style="width:100%" >}}

## プロバイダー固有の動作 {#provider-specific-behavior}

{{< tabs >}}
{{% tab "GitHub Actions" %}}

### GitHub Actions の自動ジョブ再試行 {#github-actions-automatic-job-retries}

GitHub Actions には、再試行の仕組みに影響するプロバイダーレベルの制限が 2 つあります:

- **再試行はワークフローの終了後に行われます。**GitHub API では、ワークフローの残りの部分が実行されている間、個別のジョブを再試行できません。Datadog は、ワークフローが最終状態に達するまで待ってから再試行します。
- **再試行不可と分類されたジョブを含め、失敗したすべてのジョブがまとめて再試行されます。**GitHub API は、ワークフロー内の他のジョブも失敗している場合、単一のジョブの再試行をサポートしていません。Datadog は、1 回の GitHub API 呼び出しで、ワークフロー内の失敗したすべてのジョブを再実行します。これにより、GitHub Actions のコンピューティング使用量が増える可能性があります。

Datadog が GitHub Actions で再試行したジョブを確認するには、[**CI/CD Optimization** > **Executions**][101] を開きます。

### 保護されたブランチ {#protected-branches}

Datadog GitHub App のデフォルトの権限では、保護されたブランチでの再試行は許可されていません。保護されたブランチ (デフォルトブランチなど) で自動再試行を有効にするには、アプリに組織全体で Maintainer レベルのアクセス権を付与します。権限を拡張する前に、組織のポリシーを確認してください。

[101]: https://app.datadoghq.com/ci/pipeline-executions?query=ci_level%3Ajob%20%40ci.provider.name%3Agithub%20%40ci.job.retry_reason%3Aauto_retry

{{% /tab %}}
{{% tab "GitLab" %}}

### GitLab の自動ジョブ再試行 {#gitlab-automatic-job-retries}

GitLab でジョブが失敗すると、再試行可能と分類された場合、Datadog はすぐにそのジョブを再実行します。再試行可能と分類されていない他の失敗したジョブや、成功したジョブは影響を受けません。再試行されたジョブ以外に追加の CI コストは発生しません。

自動ジョブ再試行は、SaaS (GitLab.com) とセルフホスト型の GitLab インスタンスの両方で機能します。

Datadog が GitLab で再試行したジョブを確認するには、[**CI/CD Optimization** > **Executions**][101] を開きます。

[101]: https://app.datadoghq.com/ci/pipeline-executions?query=ci_level%3Ajob%20%40ci.provider.name%3Agitlab%20%40ci.job.retry_reason%3Aauto_retry

{{% /tab %}}
{{% tab "Azure Pipelines" %}}

### Azure Pipelines の自動ジョブ再試行 {#azure-pipelines-automatic-job-retries}

Azure Pipelines では、Datadog は個別のジョブではなくステージを再試行します:

- **Datadog は、失敗したジョブを含むステージを再試行します。**Azure Pipelines は、そのステージ内で失敗したジョブのみを再実行します。成功したジョブは再実行されません。
- **ステージ内の失敗したすべてのジョブが再試行可能である必要があります。**ステージ内で失敗したジョブのいずれかが再試行不可と分類されている場合、Datadog はそのステージを再試行しません。
- **再試行は、パイプラインの実行が終了した後に発生します。**Datadog は、実行が最終状態に達するまで待機してからステージを再試行します。
- **Datadog は各ステージを最大 1 回再試行します。**再試行したジョブが再度失敗した場合、Datadog はそのステージを 2 回目は再試行しません。

再試行後も、Azure DevOps の UI (ユーザーインターフェース)には実行の元の要求者が表示されたままであり、Datadog がステージを再試行したことは示されません。Azure Pipelines で Datadog が再試行したジョブを確認するには、[**CI/CD Optimization** > **Executions**][101] を開きます。

[101]: https://app.datadoghq.com/ci/pipeline-executions?query=ci_level%3Ajob%20%40ci.provider.name%3Aazurepipelines%20%40ci.job.retry_reason%3Aauto_retry

{{% /tab %}}
{{< /tabs >}}

## 失敗したジョブが再試行されない場合{#when-is-a-failed-job-not-retried}

失敗したジョブが再試行されないのは、次のような場合です。

- AI (人工知能)分類器がその失敗を再試行不可と分類した場合(コンパイルエラーやアサーションによるテストの失敗など)。
- ジョブがすでに手動で、またはプロバイダー固有の再試行ルールによって再試行されている場合。
- Azure Pipelines において、ステージがすでに再試行されている場合、または同じステージ内の別の失敗したジョブが再試行不可と分類されている場合。

**注:**  GitHub Actions では、同じワークフロー内の別のジョブが再試行可能と分類されている場合、再試行不可の失敗ジョブも再実行されることがあります。Datadog は「rerun failed jobs」という GitHub API (アプリケーションプログラミングインターフェース)呼び出しを 1 回行い、ワークフロー内の失敗したすべてのジョブ(再試行不可のジョブを含む)を再実行します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/continuous_integration/pipelines/github/
[2]: /ja/continuous_integration/pipelines/gitlab/
[3]: /ja/integrations/guide/source-code-integration/
[4]: /ja/continuous_integration/pipelines/github/#logs-analysis
[5]: /ja/continuous_integration/pipelines/gitlab/#logs-analysis
[6]: /ja/continuous_integration/guides/use_ci_jobs_failure_analysis/
[7]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
[8]: /ja/continuous_integration/pipelines/github/#configure-a-github-app
[9]: /ja/continuous_integration/pipelines/azure/
[10]: /ja/integrations/azure-devops-source-code/
[11]: /ja/continuous_integration/pipelines/azure/#logs-analysis
[12]: https://learn.microsoft.com/en-us/azure/devops/pipelines/policies/permissions?view=azure-devops#set-pipeline-permissions-in-azure-pipelines
[13]: https://app.datadoghq.com/ci/pipeline-executions?query=ci_level%3Ajob%20%40ci.job.retry_reason%3Aauto_retry