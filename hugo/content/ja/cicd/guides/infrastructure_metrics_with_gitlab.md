---
aliases:
- /ja/continuous_integration/guides/infrastructure_metrics_with_gitlab/
description: インフラストラクチャのメトリクスと GitLab Autoscale ジョブの実行を関連付ける方法を学びます。
further_reading:
- link: /continuous_integration/pipelines/gitlab
  tag: ドキュメント
  text: GitLab パイプラインで CI Visibility を設定する
- link: /continuous_integration/search/#pipeline-details-and-executions
  tag: ドキュメント
  text: パイプラインの実行を検索および管理する方法を学びます
title: Datadog でインフラストラクチャのメトリクスと GitLab ジョブを関連付ける
---
<div class="alert alert-info">この方法は、「Instance」または「Docker Autoscaler」エグゼキューターを使用するランナーにのみ適用されます。</div>

## 概要 {#overview}

[CI Visibility Explorer][9] で GitLab ジョブをクリックすると、ホスト、システム、ホストタグ、ホストメトリクスなどの情報がある **[Infrastructure]**(インフラストラクチャ) タブにアクセスできます。

{{< img src="continuous_integration/infrastructure_tab.png" alt="ホストとそのシステムに関する情報、および CPU 使用率やロードアベレージなどのホストメトリクスを表示する [Infrastructure] タブ。" style="width:100%;">}}

このガイドでは、GitLab の「Instance」または「Docker Autoscaler」エグゼキューターと [CI Visibility][1] を使用している場合に、インフラストラクチャのメトリクスと GitLab ジョブを関連付ける方法を説明します。

## 前提条件 {#prerequisites}

GitLab ジョブが実行される仮想マシン (VM) に Datadog Agent がインストールされている必要があります。Datadog Agent のインストール先は、[GitLab インスタンス][2] や [Docker Autoscaler][3] エグゼキューターが実行されている環境ではなく、fleeting プラグインで作成された VM です。

## インスタンスへの Datadog Agent のインストール確認 {#ensure-that-the-datadog-agent-is-installed-in-your-instances}

[AWS Autoscaling Group][4] を使用している場合は、テンプレートで構成されたマシンイメージが [Datadog Agent][5] と共に起動することを確認してください。

この手順が正常に完了したかどうかを確認するには、ジョブを実行し、[Infrastructure List] ページへのリンクである [Infrastructure List page][6] にホストが表示されるか確認します。

AWS を使用している場合は、ホスト名が `“i-xxxxx”` の形式であることを確認してください。そうでない場合は、インスタンスが IMDSv1 と互換性があることを確認してください。詳細については、[AWS 公式ドキュメント][7] を参照してください。

これは、AWS Autoscaling Group のテンプレート内で設定できます。Datadog Agent は、メタデータサービスエンドポイントを使用してホスト名を解決します。

## GitLab ジョブの CI Visibility とログ収集を設定する {#set-up-ci-visibility-and-log-collection-for-your-gitlab-jobs}

GitLab ジョブの CI Visibility を設定する手順については、[Set up Pipeline Visibility on a GitLab Pipeline][1] を参照してください。

設定が正常に完了したことを確認するには、試しに GitLab パイプラインを実行し、[**[Executions]** ページ][8]に表示されるかどうかを確認します。

ジョブログの収集を有効にする必要があります。パイプライン実行の [Logs](ログ) タブをクリックして、Datadog がログを正しく受信しているかどうかを確認できます。GitLab ジョブのログがインデックス化され、`Instance <hostname> connected` の形式のメッセージが含まれていることを確認してください。[Infrastructure] タブを表示するには、ユーザーに [ログの読み取り権限][11] も必要です。GitLab ジョブのログには `datadog.product:cipipeline` および `source:gitlab` タグが含まれており、これらは [Log Indexes][10] フィルターで使用できます。

これらの手順を完了すると、GitLab ジョブがインフラストラクチャメトリクスと関連付けられるようになります。異なるジョブが異なるホストで実行される可能性があるため、関連付けはパイプライン単位ではなくジョブ単位で行われます。**[Infrastructure]** タブは、ジョブが完了し、Datadog がそのジョブのログを受信した後に表示されます。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/continuous_integration/pipelines/gitlab
[2]: https://docs.gitlab.com/runner/executors/instance.html
[3]: https://docs.gitlab.com/runner/executors/docker_autoscaler.html
[4]: https://docs.aws.amazon.com/autoscaling/ec2/userguide/auto-scaling-groups.html
[5]: /ja/agent/
[6]: https://app.datadoghq.com/infrastructure
[7]: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html
[8]: https://app.datadoghq.com/ci/pipeline-executions
[9]: /ja/continuous_integration/explorer/?tab=pipelineexecutions
[10]: /ja/logs/indexes/
[11]: /ja/logs/guide/logs-rbac/