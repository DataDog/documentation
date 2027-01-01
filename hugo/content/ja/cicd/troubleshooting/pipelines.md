---
aliases:
- /ja/continuous_integration/troubleshooting/
further_reading:
- link: /continuous_integration/tests
  tag: ドキュメント
  text: CI テストの監視方法を学ぶ
- link: /continuous_integration/pipelines
  tag: ドキュメント
  text: CI パイプラインの監視方法を学ぶ
- link: /tests/test_impact_analysis
  tag: ドキュメント
  text: Test Impact Analysis について学ぶ
title: CI Visibility のトラブルシューティング
---
## 概要 {#overview}

このページでは、CI Visibility の問題のトラブルシューティングに役立つ情報を提供します。追加のサポートが必要な場合は、[Datadog Support][2] にお問い合わせください。

## Jenkins インスタンスがインストルメント化されていても Datadog にデータが表示されない {#your-jenkins-instance-is-instrumented-but-datadog-isnt-showing-any-data}

1. 少なくとも 1 つのパイプラインの実行が完了していることを確認します。パイプラインの実行情報は、パイプラインの完了後にのみ送信されます。
2. Datadog Agent ホストが適切に構成され、Datadog Plugin から到達できることを確認します。Jenkins プラグインの設定 UI で {{< ui >}}Check connectivity with the Datadog Agent{{< /ui >}} ボタンをクリックすると、接続をテストできます。
3. Jenkins のログにエラーがないか確認します。[`logging.properties` ファイルを作成][1]し、次の行を追加すると、Datadog プラグインのデバッグレベルのログを有効にできます: `org.datadog.level = ALL`。

## パイプラインが見つかりません {#pipeline-not-found}

「パイプラインが見つかりません」というメッセージは、[`running` パイプラインをサポートしていない CI プロバイダー][15]の場合、進行中のパイプラインから送られる不完全なデータをクリックすると表示されます。データは、ステージ、ジョブ、またはカスタムコマンドごとに段階的に受信されます。パイプラインが完了するまで待ってから、再試行します。

## [Pipelines](パイプライン) ページにパイプラインが表示されない {#missing-pipelines-on-the-pipelines-page}

[Pipelines] ページには、Git 情報がないパイプライン、または Git リポジトリのデフォルトブランチに属する Git 情報を持つパイプラインのみが表示されます。

## サマリーテーブルにステージまたはジョブが表示されない {#missing-stages-or-jobs-in-summary-tables}

{{< ui >}}Pipeline Details{{< /ui >}} ページにステージまたはジョブが表示されない場合、設定が間違っている可能性があります。ステージまたはジョブの実行に保存されているパイプライン名が、親パイプラインの名前と **同じ** であることを確認します。カスタムパイプラインを使用している場合は、[パブリック API エンドポイント仕様][15]を参照します。

## GitLab パイプラインの変数が欠落している {#missing-variables-in-gitlab-pipelines}

[GitLab のユーザー定義変数][16]は、CI Visibility の `@ci.parameters` フィールドに報告される必要があります。ただし、この情報はダウンストリームパイプラインなど一部のケースでしか存在せず、GitLab が Datadog に[この情報を常に報告するとは限らない][17]ため、その他のケースでは欠落している可能性があります。

## 実行中のパイプラインに関する制限 {#limitations-on-running-pipelines}

### CI プロバイダーによる Webhook イベントの配信は保証されない {#delivery-of-webhook-events-is-not-guaranteed-by-ci-providers}

実行中のパイプラインのサポートは、CI プロバイダーから送信される実行ステータスを示すデータに依存しています。このデータが利用できない場合、Datadog で `Running` とマークされた実行はすでに終了している可能性があります。

### パイプライン実行の最大期間 {#maximum-duration-for-a-pipeline-execution}

パイプライン実行は、最大 3 日間 `Running` ステータスを維持できます。その期間を過ぎても実行中の場合、そのパイプライン実行は CI Visibility に表示されません。パイプライン実行が 3 日後に終了した場合、終了したパイプライン実行は、対応する最終ステータス (`Success`、`Error`、`Canceled`、`Skipped`) と正しい所要時間とともに CI Visibility に表示されます。

## 実行中のジョブに関する制限 {#limitations-on-running-jobs}

まだ実行を開始していないジョブは、ランナーがそのジョブを引き受けるまで、CI Visibility に実行中のジョブとして表示されません。これには、`Pending`、`Queued`、または `Manual` の状態のジョブが含まれます。たとえば、トリガーが必要な GitLab の手動ジョブは、トリガーされてランナーが実行を開始するまで CI Visibility に表示されません。

## パイプラインからの完了済みジョブに関する制限 {#limitations-on-finished-jobs-from-pipelines}

ジョブデータは、完了後 3 日以内に処理される必要があります。パイプラインの受信より 3 日以上前に完了したジョブが含まれている場合、それらのジョブは処理されず、CI Visibility にも表示されません。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.jenkins.io/doc/book/system-administration/viewing-logs/
[2]: /ja/help/
[3]: /ja/continuous_integration/tests/
[4]: https://app.datadoghq.com/ci/test-runs
[5]: https://app.datadoghq.com/ci/test-services
[6]: /ja/tracing/troubleshooting/tracer_debug_logs
[7]: /ja/continuous_integration/tests/containers/
[8]: /ja/continuous_integration/tests/junit_upload/?tabs=linux#collecting-environment-configuration-metadata
[9]: https://app.datadoghq.com/source-code/repositories
[10]: /ja/tests/test_impact_analysis
[11]: https://developer.harness.io/kb/continuous-integration/articles/using_git_credentials_from_codebase_connector_in_ci_pipelines_run_step/
[12]: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/working-with-forks/syncing-a-fork#syncing-a-fork-branch-from-the-web-ui
[13]: /ja/api/latest/ci-visibility-pipelines/#send-pipeline-event
[14]: /ja/continuous_integration/tests/#supported-features
[15]: /ja/continuous_integration/pipelines/#supported-features
[16]: https://docs.gitlab.com/ee/ci/variables/#define-a-cicd-variable-in-the-gitlab-ciyml-file
[17]: https://gitlab.com/gitlab-org/gitlab/-/issues/29539