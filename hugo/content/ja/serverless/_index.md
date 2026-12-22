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
  text: サーバーレスモニタリングの導入
- link: https://dtdg.co/fe
  tag: 基盤のイネーブルメント
  text: インタラクティブなセッションでサーバーレスモニタリングについて詳しく学ぶ
- link: https://www.datadoghq.com/state-of-serverless
  tag: ブログ
  text: サーバーレスの現状
- link: https://www.datadoghq.com/blog/azure-container-apps/
  tag: ブログ
  text: Datadog で Azure Container Apps を監視する
- link: https://app.datadoghq.com/release-notes?category=Serverless
  tag: リリースノート
  text: 最新のサーバーレス関連リリースを確認(アプリへのログインが必要です)。
title: サーバーレス
---
{{< vimeo url="https://player.vimeo.com/progressive_redirect/playback/543362476/rendition/1080p/file.mp4?loc=external&signature=4927d13b131aea1e3b4f77efca5af49bb509f5e7f1d6ca06a5267ba02a8c194a" poster="/images/poster/serverless.png" >}}

<br/>

<div class="alert alert-info"><a href="https://datadoghq.slack.com/archives/CFDPB83M4">#serverless</a> チャンネルの <a href="https://chat.datadoghq.com/">Datadog Slack コミュニティ</a>で行われている議論をぜひ確認してください。</div>

{{< learning-center-callout header="イネーブルメントウェビナーセッションに参加する" hide_image="true" btn_title="サインアップ" btn_url="https://www.datadoghq.com/technical-enablement/sessions/?tags.topics-0=Serverless">}}
サーバーレスモニタリングを活用することで、チームがアジリティを維持し、運用オーバーヘッドを削減しながら、収益を生み出すアプリケーションの構築に時間を集中させる方法を学びましょう。
{{< /learning-center-callout >}}

[Datadog Serverless Monitoring][1] は、サーバーレスコンピューティングや、それに関連するフルマネージドの API、キュー、ストリーム、データストアからリアルタイムのメトリクス、ログ、トレースを統合することで、サーバーレスアプリケーションを支えるすべてのマネージドサービスを完全に可視化します。

Datadog は、[AWS Lambda](#aws-lambda)、[Azure App Service](#azure-app-service)、[Azure Container Apps](#azure-container-apps)、[Azure Functions](#azure-functions)、[Google Cloud Run](#google-cloud-run)、および [Vercel](#vercel) を監視するためのソリューションを提供しています。

### AWS Lambda {#aws-lambda}

[Serverless Monitoring for AWS Lambda][2] を使用すると、AWS リソースの高レベルのメトリクスと Lambda 関数のメトリクスを関連付けることができるため、問題を迅速に特定し、調査を開始できます。

Datadog で `aws.lambda.enhanced` のプレフィックスが付いて表示される [Enhanced Lambda metrics][3] は、秒単位の粒度で、ほぼリアルタイムで利用可能です。すべての Lambda 関数において、コールドスタート、推定 AWS コスト、タイムアウト、メモリ不足エラー、メモリ使用量に関するアラートや SLO に、拡張 Lambda メトリクスを使用できます。

Lambda 関数から [カスタムメトリクス][4] を送信するには、ログやトレースからメトリクスを生成するか、Datadog Lambda Extension を使用するか、Datadog Forwarder Lambda を使用します。

[分散トレーシング][5] を使用すると、サーバーレストレースをメトリクスに関連付け、アプリケーションのパフォーマンスを豊富なコンテキストとともに把握できます。Datadog の Python、Node.js、Ruby、Go、Java、および .NET SDK は、AWS Lambda の分散トレーシングをサポートしています。

[デプロイメントトラッキング][6] は、サーバーレスコード、構成、デプロイメントの変更を、関数からのメトリクス、トレース、ログと関連付けるのに役立ち、これらの変更がアプリケーションの健全性とパフォーマンスにどのような影響を与えるかをリアルタイムで把握できます。

### AWS Step Functions {#aws-step-functions}

AWS Step Functions は、開発者が AWS でマルチステップのアプリケーションワークフローを作成および管理できるようにするサーバーレスオーケストレーションサービスです。

[AWS Step Functions インテグレーション][13] からのメトリクスとログを監視して、{{< ui >}}Serverless{{< /ui >}} アプリビュー内でクラウドネイティブなテレメトリを表示します。

[実行トレース][14] を使用して、バグやボトルネックを特定します。Step Functions のトレースは、Step Function のログから生成でき、ステートマシンの実行パス、各ステップの入力と出力、ステップの実行時間など、詳細な実行情報を提供します。

Datadog で `aws.states.enhanced` というプレフィックスで表示される拡張 Step Function メトリクスは、秒単位の粒度で利用可能であり、Datadog 内で直接生成されます。

### Azure App Service {#azure-app-service}

[Datadog extension for Azure App Service][7] は、Azure Web Apps のトレース機能を提供します。

[{{< ui >}}Azure App Service{{< /ui >}}ビュー][8]を使用して、以下のことを行います。

- 高レイテンシーやエラーが発生しているアプリを迅速に特定する

- Web Apps、Function Apps、App Service プランの利用状況を追跡する

- アクティブなインスタンス数を可視化し、Datadog にトレースやログを送信しているアプリを実行しているインスタンスを確認することで、App Service プランのコストに関する洞察を得る

- App Service プランで実行されているアプリをマッピングし、コストやパフォーマンスに影響を与えている可能性のあるアプリを特定する

Datadog extension for Azure App Service は、Azure Web Apps のトレース機能を提供します。Azure でのトレース設定の詳細については、[Azure App Service][7] を参照します。

### Azure Container Apps {#azure-container-apps}

Azure Container Apps は、コンテナベースのアプリケーションをデプロイおよびスケーリングするためのフルマネージドのサーバーレスプラットフォームです。Datadog は、[Azure インテグレーション][9] を通じて Container Apps の監視とログ収集を提供します。

Datadog は、[Container Apps アプリケーションのインスツルメンテーション][10] を行うためのソリューションも提供しており、Serverless Agent を使用してトレーシング、カスタムメトリクス、ログの直接収集を可能にします。

### Azure Functions {#azure-functions}

Azure Functions は、HTTP リクエスト、キューメッセージ、タイマーなどのトリガーに応答してコードを実行する、イベント駆動型のサーバーレスコンピューティングサービスです。Datadog は、[Azure インテグレーション][20] を通じて Azure Functions のメトリクスを収集します。

Datadog は、[Azure Functions のインスツルメンテーション][21] を行うためのソリューションも提供しており、トレーシング、拡張メトリクス、カスタムメトリクスを可能にします。インスツルメンテーションは、Windows および Linux 上の .NET、Node.js、Python、Java 関数をサポートしており、Dedicated、Premium、Consumption、Flex Consumption の各ホスティングプランに対応しています。

### Google Cloud Run {#google-cloud-run}

Google Cloud Run は、小規模で単一目的の関数を作成できる、軽量なイベントベースの非同期コンピューティングソリューションです。Google Cloud 上で実行されるサーバーレス関数を監視するには、[Google Cloud インテグレーション][11] を有効にします。

Datadog は、[Cloud Run アプリケーションのインスツルメンテーション][12] を行うためのソリューションも提供しており、Serverless Agent を使用してトレーシング、カスタムメトリクス、ログの直接収集を可能にします。

### Vercel {#vercel}

Vercel は、Next.js アプリケーションなどのフロントエンドフレームワークやサーバーレス関数をデプロイするためのプラットフォームです。[Vercel インテグレーション][15] は、Vercel の Log Drains および Trace Drains を通じてログ、メトリクス、トレースを収集します。Datadog ライブラリやコードの変更は必要ありません。{{< ui >}}Serverless{{< /ui >}} アプリビューには、各 Vercel プロジェクトのリクエスト、エラー、ログが表示されます。

Vercel Functions のログ内のエラーは、[Error Tracking][16] で問題としてグループ化されます。これには、`console.error` 出力、Pino または Winston で記録されたエラー、捕捉されない例外、および関数のクラッシュが含まれます。Error Tracking はトレースなしでログのみから機能しますが、組織でログ向けの Error Tracking を有効にする必要があります。問題では Vercel プロジェクト名が `service` として使用され、{{< ui >}}Serverless{{< /ui >}} アプリビュー内の各プロジェクトのページに表示されます。インテグレーションのログパイプラインが抽出する内容については、[Vercel Error Tracking][17] を参照します。

開始するには、[Vercel Marketplace の Datadog][18] をインストールし、[Vercel インテグレーションの設定][19] に従います。

## 関連情報 {#further-reading}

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
[20]: /ja/integrations/azure_functions/
[21]: /ja/serverless/azure_functions/