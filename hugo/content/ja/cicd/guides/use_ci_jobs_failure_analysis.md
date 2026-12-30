---
aliases:
- /ja/continuous_integration/guides/use_ci_jobs_failure_analysis/
description: Logs Analysis を使用して、CI パイプラインで発生する障害の最も一般的な根本原因を特定する方法を学びます。
further_reading:
- link: /continuous_integration/search/#pipeline-details-and-executions
  tag: ドキュメント
  text: パイプライン実行の検索および管理方法を学びます
- link: /continuous_integration/guides/identify_highest_impact_jobs_with_critical_path
  tag: ドキュメント
  text: クリティカルパス上の CI ジョブを特定してパイプラインの所要時間を短縮する
title: Logs Analysis を使用して失敗した CI ジョブの根本原因を特定する
---
## 概要 {#overview}

このガイドでは、Logs Analysis を使用して失敗した CI ジョブの最も一般的な根本原因を特定する方法を説明します。これは、CI パイプラインのユーザーエクスペリエンスの向上に役立ちます。

Datadog は、この分類器を、一時的な原因で失敗した可能性が高いジョブを再実行する[自動ジョブ再試行][10]にも使用しています。

### Logs Analysis の理解 {#understanding-logs-analysis}

CI Visibility は LLM モデルを使用して、失敗したすべての CI ジョブから収集された関連ログに基づき、強化されたエラーメッセージを生成し、それらをドメインとサブドメインに分類します。

{{< img src="continuous_integration/failed_jobs_ai_gen_errors.png" alt="LLM によって生成されたエラーを含む失敗した CI ジョブ" width="90%">}}

#### CI Visibility による CI ジョブの関連ログの特定{#how-does-ci-visibility-identify-the-relevant-logs-of-a-ci-job}

CI Visibility は、その CI ジョブの過去の成功した実行から収集されたログに現れていないログ行を、関連があると見なします。ログの関連性は、失敗した CI ジョブから取得されたログに対してのみ計算されます。

ログ行が関連ありと見なされたかどうかは、Log Explorer で `@relevant:true` タグを使用して確認できます。

#### LLM モデルが入力として使用する情報{#what-information-does-the-llm-model-use-as-input}

失敗した CI ジョブに関連ログがある場合、LLM モデルは関連ログの最後の 100 行を入力として使用します。失敗した CI ジョブに関連ログがない場合、CI Visibility は最後の 100 行のログを送信します。

各ログ行は、使用前に事前スキャンされ、機密情報の可能性がある箇所がマスキングされます。

<div class="alert alert-info">
LLM モデルは、類似したメッセージを持つエラーを、別個でありながら関連性のあるサブドメインに分類できます。例えば、エラーメッセージが <code>Cannot connect to docker daemon</code>の場合、通常は <code>domain:platform</code> および <code>subdomain:network</code>の下に分類されます。しかし、LLM モデルは時折、代わりに <code>subdomain:infrastructure</code> の下に分類することがあります。
</div>

#### ドメインおよびサブドメイン {#domains-and-subdomains}

エラーはドメインとサブドメインで分類されます: 

##### ドメイン {#domains}

| ドメイン   | 説明                                                                                                                                                       |
|----------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `code`     | CI パイプラインでビルドおよびテストされているコードに起因する障害。これらは、コードを変更した開発者が修正する必要があります。          |
| `platform` | ビルドおよびテスト対象のコード以外の理由に起因する障害。これらの障害は、CI プロバイダー、基盤となるインフラストラクチャ、または外部依存関係に起因する可能性があります。これらは開発者によるコード変更とは無関係であり、多くの場合、CI システム全体を管理するチームが修正する必要があります。|
| `unknown`  | ログからジョブ失敗の明確な根本原因が特定できない場合に使用されます。                                                                                               |

##### サブドメイン {#subdomains}

ドメインタブをクリックして、対応するサブドメインを確認します: 

{{< tabs >}}
{{% tab "コード" %}}

| サブドメイン | 原因                                     | 例                                                                                                                   |
|-----------|-------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------|
| `build`     | コンパイルまたはビルドのエラー。| `Compilation error in processor_test.go:28:50`                                                                             |
| `test`      | テストの失敗。             | `7 failed tests. Error: Can't find http.request.headers.x-amzn-trace-id in span's meta.`                                   |
| `quality`   | フォーマットまたはリンティングの失敗。    | `Detected differences in files after running 'go fmt'. To fix, run 'go fmt' on the affected files and commit the changes.` |
| `security`  | セキュリティ違反。         | `Security violation: Use of weak SHA1 hash for security. Consider usedforsecurity=False.`                                  |

{{% /tab %}}
{{% tab "プラットフォーム" %}}

| サブドメイン      | 原因                                                                                         | 例                                                                                                                                              |
|----------------|-----------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------|
| `assembly`       | アーティファクト生成時のエラー、またはスクリプト実行中のアセンブリエラー。| `Artifact generation failed due to rejected file 'domains/backend/cart-shopping-proto/mod.info' that exists in the repository.`                       |
| `deployment`     | デプロイ中のエラー、またはデプロイ設定に関連するエラー。            | `Subprocess command returned non-zero exit status 1 during deployment config generation.`                                                             |
| `infrastructure` | ジョブが実行されたインフラストラクチャに関連するエラー。                | `Invalid docker image reference format for tag 'registry.gitlab.com/cart-shopping/infrastructure/backend-deploy-image:AE/create-kubectl-image'.`      |
| `network`        | 他の依存関係との接続に関するエラー。                                 | `Connection refused when accessing localhost:8080.`                                                                                                   |
| `credentials`    | 認証に関するエラー、資格情報の不足または誤り。                         | `Failed to get image auth for docker.elastic.co. No credentials found. Unable to pull image 'docker.elastic.co/elasticsearch/elasticsearch:7.17.24'.` |
| `dependencies`   | ジョブの実行に必要な依存関係のインストールまたは更新に関するエラー。      | `Package 'systemd-container' cannot be installed. Depends on 'libsystemd-shared' v255.4-1ubuntu8.4 but v255.4-1ubuntu8.5 is to be installed.`         |
| `git`            | git コマンドの実行に関するエラー。                                                  | `Automatic merge failed due to conflicts between branches 'cart-shopping-new-feature' and 'staging'.`                                                 |
| `checks`         | CI ジョブの実行中に必須のチェックに合格できなかったことによるエラー。           | `Release note not found during changelog validation`                                                                                                  |
| `setup`          | CI ジョブのセットアップに関するエラー。                                                | `Execution failed during the TLS setup or client dialing process.`                                                                                    |
| `script`         | CI ジョブ内のスクリプトの構文エラー。                                    | `No tests ran due to file or directory not found.`                                                                                                    |

{{% /tab %}}
{{% tab "不明" %}}

| サブドメイン | 説明                     | 例                                                 |
|-----------|---------------------------------|---------------------------------------------------------|
| unknown   | エラーを分類できませんでした。 | `Job failed with exit code 1. View full logs or trace.` |

{{% /tab %}}
{{< /tabs >}}

### サポートされている CI プロバイダー {#supported-ci-providers}

Logs Analysis は、以下の CI プロバイダーで利用可能です: 

* [Azure Pipelines][8]
* [Buildkite][12]
* [CircleCI][13]
* [GitHub Actions][1]
* [GitLab][2]
* [TeamCity][14]
* [その他の CI プロバイダー][15]

**注:**  Logs Analysis には、CI プロバイダー固有の設定が必要な場合があります。お使いのプロバイダーの[Pipeline Visibility 設定ページ][6]にある **Logs Analysis** セクションを確認します。

<div class="alert alert-info">Logs Analysis に関心があるものの、お使いの CI プロバイダーがまだサポートされていない場合は、<a href="https://forms.gle/vSrqS5QwitgHf9wG6" target="_blank">こちらのフォーム</a>に記入します。</div>

## CI パイプラインで最も頻繁に発生するエラーを特定する {#identify-the-most-recurrent-errors-in-your-ci-pipelines}

### CI Health ページの利用 {#using-the-ci-health-page}

[CI Health][3]は、CI パイプラインの健全性とパフォーマンスの概要を提供します。DevOps チームやエンジニアリングチームが CI ジョブを監視し、失敗を検出し、ビルドパフォーマンスを最適化するのに役立ちます。

このページでは、CI パイプライン内のエラーの内訳をエラードメイン別に確認できます。CI パイプラインをクリックし、{{< ui >}}Failed Executions{{< /ui >}} セクションの {{< ui >}}Breakdown{{< /ui >}} 列を確認します。

{{< img src="continuous_integration/ci_health_failed_executions_breakdown.png" alt="CI Health における CI ジョブ失敗分析の内訳" width="90%">}}

### ファセットの使用{#using-facets}

ファセット `@error.message`、`@error.domain`、`@error.subdomain` を使用して、CI パイプラインで最も頻繁に発生するエラーを特定します。これらのファセットを使用して、カスタムダッシュボードやノートブックを作成できます。

{{< img src="continuous_integration/failed_jobs_ai_gen_errors_facets.png" alt="error.domain および error.subdomain でフィルタリングされた失敗した CI ジョブ" width="90%">}}

これらのファセットは、クエリで `ci_level:job` を使用している場合にのみ利用可能です。CI ジョブの失敗分析を計算できない場合(サポートされていない CI プロバイダーを使用している場合など)、これらのファセットには CI プロバイダーからのエラー情報が含まれます。

### ダッシュボードテンプレートの使用{#using-the-dashboard-template}

{{< ui >}}CI Visibility - CI Jobs Failure Analysis{{< /ui >}} ダッシュボードテンプレートをインポートできます: 

1. [civisibility-ci-jobs-failure-analysis-dashboard.json][4] ダッシュボードテンプレートを開き、内容をクリップボードにコピーします。
2. Datadog で [[New Dashboard]][5](新しいダッシュボード)を作成します。
3. コピーした内容を新しいダッシュボードに貼り付けます。
4. ダッシュボードを保存します。

{{< img src="continuous_integration/ci_jobs_failure_analysis_dashboard.png" alt="Logs Analysis ダッシュボード" width="90%">}}

### PR コメントの使用 {#using-pr-comments}

PR コメントに Logs Analysis を追加できます。

{{< img src="continuous_integration/pr_comment.png" alt="Logs Analysis を含む PR コメント" width="90%">}}

PR コメントを投稿するには、リポジトリが Datadog と統合されている必要があります。詳細については、[Git リポジトリを Datadog に接続する][7]を参照します。

[**[CI/CD Optimization](CI/CD 最適化)** > **[Settings](設定)** > **[Repositories](リポジトリ)**][11]から PR コメントを有効にします: 

1. 設定を適用する場所を選択します: 
   - すべてのリポジトリでデフォルトで PR コメントを有効にするには、**[Organization](組織)** タブを選択します。
   - 単一のリポジトリで PR Comments を有効にするには、[**Repository-specific**](リポジトリ固有) タブを選択します。
1. [**General**](全般) で、[**PR Comments**] をオンにします。


## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]:/ja/continuous_integration/pipelines/github/
[2]:/ja/continuous_integration/pipelines/gitlab/
[3]:https://app.datadoghq.com/ci/pipelines/health/
[4]:/ja/resources/json/civisibility-ci-jobs-failure-analysis-dashboard.json
[5]:/ja/dashboards/
[6]:/ja/continuous_integration/pipelines/#setup
[7]:/ja/integrations/guide/source-code-integration/#connect-your-git-repositories-to-datadog
[8]:/ja/continuous_integration/pipelines/azure/
[10]:/ja/continuous_integration/pipelines/automatic_retries/
[11]:https://app.datadoghq.com/ci/settings/ci-cd/repositories
[12]:/ja/continuous_integration/pipelines/buildkite/
[13]:/ja/continuous_integration/pipelines/circleci/
[14]:/ja/continuous_integration/pipelines/teamcity/
[15]:/ja/continuous_integration/pipelines/custom/