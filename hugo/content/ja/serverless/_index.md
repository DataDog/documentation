---
aliases:
- /ja/graphing/infrastructure/cloudfunctions
- /ja/graphing/infrastructure/serverless_functions
- /ja/graphing/infrastructure/serverless/
- /ja/infrastructure/serverless/
- /ja/tracing/serverless_functions/datadog_apm
- /ja/integrations/amazon_lambda/docs.datadoghq.com/serverless/
cascade:
  algolia:
    rank: 70
further_reading:
- link: /serverless/installation/
  tag: ドキュメント
  text: サーバーレスモニタリングのインストール
- link: https://dtdg.co/fe
  tag: 基盤の有効化
  text: サーバーレスモニタリングの詳細を学ぶインタラクティブセッションに参加する
- link: https://www.datadoghq.com/state-of-serverless
  tag: ブログ
  text: サーバーレスの現状
- link: https://www.datadoghq.com/blog/azure-container-apps/
  tag: ブログ
  text: DatadogでAzure Container Appsを監視する
- link: https://app.datadoghq.com/release-notes?category=Serverless
  tag: リリースノート
  text: サーバーレス関連の最新リリースを確認します！(アプリへのログインが必要です)。
title: サーバーレス
---
{{< vimeo url="https://player.vimeo.com/progressive_redirect/playback/543362476/rendition/1080p/file.mp4?loc=external&signature=4927d13b131aea1e3b4f77efca5af49bb509f5e7f1d6ca06a5267ba02a8c194a" poster="/images/poster/serverless.png" >}}

<br/>

<div class="alert alert-info"><a href="https://datadoghq.slack.com/archives/CFDPB83M4">#serverless</a> チャンネルで行われている議論を、<a href="https://chat.datadoghq.com/">Datadog Slack community</a> で確認します。</div>

{{< learning-center-callout header="イネーブルメントウェビナーセッションに参加する" hide_image="true" btn_title="サインアップ" btn_url="https://www.datadoghq.com/technical-enablement/sessions/?tags.topics-0=Serverless">}}
サーバーレスモニタリングによって、チームが俊敏性を維持し、運用上の負担を減らしながら、収益を生み出すアプリケーションの構築に時間を集中できる仕組みを学びます。
{{< /learning-center-callout >}}

[Datadog Serverless Monitoring][1] は、サーバーレスコンピューティングや関連するフルマネージドの API、キュー、ストリーム、データストアからリアルタイムのメトリクス、ログ、トレースを収集・統合することで、サーバーレスアプリケーションを支えるすべてのマネージドサービスを完全に可視化します。

Datadog は、[AWS Lambda](#aws-lambda)、[Azure App Service](#azure-app-service)、[Azure Container Apps](#azure-container-apps)、[Google Cloud Run](#google-cloud-run)、および [Vercel](#vercel) を監視するためのソリューションを提供しています。

### AWS Lambda {#aws-lambda}

[Serverless Monitoring for AWS Lambda][2] を使用すると、AWS リソースの高レベルメトリクスと Lambda 関数のメトリクスを関連付けられるため、問題を迅速に特定し、調査を開始できます。

`aws.lambda.enhanced` というプレフィックスで Datadog に表示される [Enhanced Lambda metrics][3] は、秒単位の粒度で、ほぼリアルタイムで利用可能です。すべての Lambda 関数で、コールドスタート、推定 AWS コスト、タイムアウト、メモリ不足エラー、メモリ使用量に関するアラートや SLO に拡張 Lambda メトリクスを使用できます。

ログやトレースからメトリクスを生成するか、Datadog Lambda Extension または Datadog Forwarder Lambda を使用することで、Lambda 関数から [custom metrics][4] を送信できます。

[Distributed Tracing][5] を使用すると、サーバーレスのトレースとメトリクスを関連付け、アプリケーションのパフォーマンスを背景情報も含めて把握できます。Datadog の Python、Node.js、Ruby、Go、Java、および .NET SDK は、AWS Lambda の分散トレースをサポートしています。

[Deployment Tracking][6] は、サーバーレスのコード、構成、デプロイの変更と、関数のメトリクス、トレース、ログを関連付け、これらの変更がアプリケーションの健全性やパフォーマンスに与える可能性のある影響をリアルタイムで把握するのに役立ちます。

### AWS Step Functions {#aws-step-functions}

AWS Step Functions は、開発者が AWS で複数ステップのアプリケーションワークフローを作成・管理できるサーバーレスオーケストレーションサービスです。

[AWS Step Functions Integration][13] からのメトリクスとログを監視し、{{< ui >}}Serverless{{< /ui >}} アプリビューでクラウドネイティブのテレメトリを表示します。

[execution traces][14] を使用して、バグやボトルネックを特定します。Step Function のトレースは Step Function のログから生成でき、ステートマシンの実行パス、各ステップの入力と出力、ステップの実行時間など、詳細な実行情報を提供します。

`aws.states.enhanced` というプレフィックスで Datadog に表示される拡張 Step Function メトリクスは、秒単位の粒度で利用でき、Datadog 内で直接生成されます。

### Azure App Service {#azure-app-service}

[Datadog extension for Azure App Service][7] は、Azure Web Apps のトレース機能を提供します。

[{{< ui >}}Azure App Service{{< /ui >}} view][8] を使用して、以下のことを行います。

- 高レイテンシーやエラーが発生しているアプリを迅速に特定する

- Web Apps、Function Apps、App Service プランの利用状況を追跡する

- アクティブなインスタンス数を可視化し、Datadog にトレースやログを送信しているアプリを実行するインスタンスを確認して、App Service プランのコストを把握する

- App Service プランで実行されているアプリをマッピングし、コストやパフォーマンスに影響を与えている可能性のあるアプリを特定する

Datadog extension for Azure App Service は、Azure Web Apps のトレース機能を提供します。Azure でのトレース設定の詳細については、[Azure App Service][7] を参照します。

### Azure Container Apps {#azure-container-apps}

Azure Container Apps は、コンテナベースのアプリケーションをデプロイおよびスケーリングするためのフルマネージドのサーバーレスプラットフォームです。Datadog は、[Azure インテグレーション][9] を通じて Container Apps の監視とログ収集を提供します。

Datadog は、Serverless Agent を使用して [Container Apps アプリケーションにインスツルメンテーションを行う][10] ソリューションも提供し、トレース、カスタムメトリクス、ログの直接収集を可能にします。

### Google Cloud Run {#google-cloud-run}

Google Cloud Run は、小規模で単一目的の関数を作成できる、軽量でイベントベースの非同期コンピューティングソリューションです。Google Cloud で実行されているサーバーレス関数を監視するには、[Google Cloud インテグレーション][11] を有効にします。

Datadog は、Serverless Agent を使用して [Cloud Run アプリケーションにインスツルメンテーションを行う][12] ソリューションも提供し、トレース、カスタムメトリクス、ログの直接収集を可能にします。

### Vercel {#vercel}

Vercel は、Next.js アプリケーションなどのフロントエンドフレームワークやサーバーレス関数をデプロイするためのプラットフォームです。[Vercel インテグレーション][15] は、Vercel の Log Drains と Trace Drains を通じてログ、メトリクス、トレースを収集します。Datadog ライブラリやコードの変更は必要ありません。{{< ui >}}Serverless{{< /ui >}} アプリビューには、各 Vercel プロジェクトのリクエスト、エラー、ログが表示されます。

Vercel Functions のログ内のエラーは、[Error Tracking][16] でイシューとしてグループ化されます。これには、`console.error` 出力、Pino または Winston で記録されたエラー、捕捉されなかった例外、関数のクラッシュが含まれます。Error Tracking はトレースがなくてもログだけで機能しますが、組織でログ用の Error Tracking を有効にする必要があります。イシューでは Vercel プロジェクト名を `service` として使用し、{{< ui >}}Serverless{{< /ui >}} アプリビュー内の各プロジェクトのページに表示されます。インテグレーションのログパイプラインが抽出する内容については、[Vercel Error Tracking][17] を参照します。

開始するには、[Vercel Marketplace から Datadog をインストール][18] し、[Vercel インテグレーションのセットアップ][19] に従います。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: http://app.datadoghq.com/functions
[2]: /ja/serverless/aws_lambda
[3]: /ja/serverless/enhanced_lambda_metrics
[4]: /ja/serverless/custom_metrics
[5]: /ja/serverless/distributed_tracing
[6]: /ja/serverless/deployment_tracking
[7]: /ja/serverless/azure_app_service/#overview
[8]: https://app.datadoghq.com/functions?cloud=azure&config_serverless-azure-app=true&group=service
[9]: /ja/integrations/azure/#log-collection
[10]: /ja/serverless/azure_container_apps
[11]: /ja/integrations/google_cloud_platform/
[12]: /ja/serverless/google_cloud_run
[13]: /ja/integrations/amazon_step_functions
[14]: /ja/serverless/step_functions/installation
[15]: /ja/integrations/vercel/
[16]: /ja/error_tracking/backend/logs/
[17]: /ja/integrations/vercel/#error-tracking
[18]: https://vercel.com/marketplace/datadog
[19]: /ja/integrations/vercel/#setup