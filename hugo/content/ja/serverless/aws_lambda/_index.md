---
aliases:
- /ja/serverless/aws
further_reading:
- link: /serverless/configuration/
  tag: ドキュメント
  text: Serverless Monitoring を構成する
- link: /integrations/amazon-lambda/
  tag: ドキュメント
  text: AWS Lambda インテグレーション
- link: /serverless/guide/disable_serverless
  tag: ドキュメント
  text: Serverless Monitoring を無効にする
- link: /opentelemetry/setup/otlp_ingest/serverless/?tab=aws#lambda
  tag: ドキュメント
  text: OTLP を使用して AWS Lambda トレースを Datadog に送信する
- link: https://www.datadoghq.com/blog/monitoring-lambda-containers/
  tag: ブログ
  text: コンテナイメージを使用してデプロイされた AWS Lambda 関数を監視する
- link: https://www.datadoghq.com/blog/manage-serverless-logs-datadog/
  tag: ブログ
  text: サーバーレスログの収集と管理に関するベストプラクティス
- link: https://www.datadoghq.com/blog/aws-serverless-application-design/
  tag: ブログ
  text: 本番環境に対応した AWS サーバーレスアプリケーションの設計
- link: https://www.datadoghq.com/blog/well-architected-serverless-applications-best-practices/
  tag: ブログ
  text: AWS Well-Architected Framework に準拠したサーバーレスアプリケーション構築のベストプラクティス
- link: https://www.datadoghq.com/blog/aws-lambda-functions-ephemeral-storage-monitoring/
  tag: ブログ
  text: AWS Lambda 関数のエフェメラルストレージ使用量を監視する
- link: https://www.datadoghq.com/blog/serverless-cold-start-traces/
  tag: ブログ
  text: Cold Start Tracing でサーバーレス関数のパフォーマンスを把握する
- link: https://www.datadoghq.com/blog/identifying-deprecated-lambda-functions/
  tag: ブログ
  text: Datadog を使用して非推奨の Lambda 関数を特定する
- link: https://www.datadoghq.com/blog/monitoring-lwa-with-datadog/
  tag: ブログ
  text: Lambda Web Adapter インテグレーションを使用して Lambda ホスト型 Web アプリを監視する
- link: https://www.datadoghq.com/blog/lambda-managed-instances
  tag: ブログ
  text: Datadog を使用して AWS Lambda マネージドインスタンスを監視します。
- link: https://learn.datadoghq.com/courses/visibility-aws-lambda
  tag: ラーニングセンター
  text: Datadog で Serverless Monitoring 用 AWS Lambda を構成する
title: AWS Lambda 向け Serverless Monitoring
---
AWS Lambda 用 Datadog Serverless Monitoring は、Lambda 関数の可視性を提供します。

開始するには、[インストール手順][1]に従って、サーバーレスアプリケーションからメトリクス、トレース、ログを収集してください。

## Lambda コンピューティングタイプ {#lambda-compute-types}

Datadog のサポートは、AWS Lambda コンピューティングタイプによって異なります。

| Lambda タイプ | 実行内容 | Datadog サポート |
|---|---|---|
| Lambda Event Functions | イベントや API 呼び出しに応答して実行されるコード。これは元来の Lambda 関数のタイプです。| Serverless Monitoring: メトリクス、トレース、ログ、およびこのページに記載されている機能。各機能のページでランタイムサポートを確認してください。|
| Lambda Web Functions | HTTP リクエストを直接処理する Web アプリケーションおよび API バックエンド。| [AWS Lambda インテグレーション][2]を通じた CloudWatch メトリクス、すぐに使えるダッシュボード、および推奨モニター。|
| Lambda MicroVMs | ユーザーまたはジョブごとに分離されたコンピューティング環境で、最大 8 時間稼働します。| 自動ログサブスクリプションを含む、[Datadog Forwarder][3]を介した CloudWatch ログ。|

[Lambda Managed Instances][4] と [Lambda Durable Functions][5] は Event Functions を実行する方法であり、Datadog は両方をサポートしています。サポートされているランタイムについては、各ページを参照してください。

Serverless Monitoring のドキュメントでは、特に記載がない限り、「Lambda 関数」は Lambda Event Function を指します。AWS API、SDK、AWS CLI、`AWS::Lambda::Function` リソースタイプ、および ARN では、Event Functions を指す際に「function」が使用されます。既存のインスツルメンテーションとインフラストラクチャーコードは、変更なしでそのまま機能します。詳細については、AWS ドキュメントの「[AWS Lambda とは？][6]」を参照してください。

## 仕組み {#how-it-works}

{{< img src="serverless/serverless_custom_metrics.png" alt="AWS Lambda からの拡張メトリクスの収集" >}}

Datadog Serverless Monitoring は、ランタイム固有の Datadog Lambda Library を Datadog Lambda Extension と組み合わせて使用し、Lambda 関数からテレメトリを送信します。

Datadog Lambda Extension は、Lambda Telemetry API を使用して関数ログを収集するため、CloudWatch が不要になります。また、拡張メトリクスも生成します。これにより、これらのテレメトリ信号が、Datadog Lambda Library からの APM トレース、カスタムスパン、およびカスタムメトリクスと統合されます。

## Usage {#usage}

以下のページでは、メトリクス、トレース、ログを使用して完全な可視性を実現する方法など、AWS Lambda 向けの Serverless Monitoring のインストールおよび設定方法について説明します。

{{< whatsnext desc=" ">}}
    {{< nextlink href="/serverless/installation" >}}<u>インストール</u>: AWS Lambda 向けの Serverless Monitoring をインストールします。{{< /nextlink >}}
    {{< nextlink href="/serverless/enhanced_lambda_metrics" >}}<u>Lambda メトリクス</u>: 拡張メトリクスの詳細と、カスタムメトリクスの送信方法について説明します。{{< /nextlink >}}
    {{< nextlink href="/serverless/distributed_tracing" >}}<u>分散トレーシング</u>: APM と分散トレーシングを使用して、アプリケーションのパフォーマンスをコンテキストとともに詳しく把握します。{{< /nextlink >}}
    {{< nextlink href="/serverless/aws_lambda/logs" >}}
    <u>Log Collection</u>: Read more about log collection, how to filter logs, and how to connect logs and traces.{{< /nextlink >}}
{{< /whatsnext >}}

### Serverless ビューでサーバーレススタック全体を監視 {#monitor-your-entire-serverless-stack-in-the-serverless-view}

Serverless ビューを使用すると、AWS リソースからの高レベルメトリクスを Lambda 関数のメトリクスと関連付けられるため、問題をすばやく発見し調査を開始することができます。

デフォルトでは、Serverless ビューはサーバーレスリソースをサービスごとにグループ化し、アプリケーションの各部分がどのように機能しているかを可視化できるようにします。各サービスについて、そのサービスに属する関数と、それらを呼び出したリソース（Amazon API Gateway、SNS、SQS、DynamoDB、S3、EventBridge、Kinesis）を確認できます。

{{< img src="serverless/serverless-view-hero.jpeg" alt="Datadog Serverless Monitoring" style="width:100%;" >}}

### 呼び出しペイロードを監視して AWS Lambda 関数の障害を迅速に解決{#resolve-aws-lambda-function-failures-faster-by-monitoring-invocation-payloads}

Datadog は、すべての関数呼び出しの関数リクエストとレスポンスを自動的に収集し、問題のトラブルシューティングに役立つ重要な情報を提供します。例えば、Lambda 関数のいずれかで障害が発生しているという通知を受けた場合、関連するリクエストペイロードを分析して、不足しているパラメーター、誤入力されたリソースアドレス、または障害の原因となっている可能性のあるその他の設定ミスを確認できます。

失敗したリクエストの設定ミスを特定することで、開発環境で問題をより簡単に再現できるようになり、テストを実行してバグ修正を検証できます。

{{< img src="serverless/lambda_payload_hero.jpeg" alt="Datadog Serverless Monitoring" style="width:100%;" >}}

### Lambda 関数環境全体の問題についてアラートを出すためのリアルタイムメトリクス{#real-time-metrics-for-alerting-on-issues-across-your-lambda-function-environment}

Datadog の拡張 Lambda メトリクスは、`aws.lambda.enhanced` のプレフィックス付きで Datadog に表示され、秒単位の粒度でほぼリアルタイムに利用できます。拡張 Lambda メトリクスを使用して、すべての Lambda 関数にわたるコールドスタート、推定 AWS コスト、タイムアウト、メモリ不足エラー、メモリ使用量に関するアラートや SLO を設定できます。これにより、サーバーレス環境でパフォーマンスの問題が発生した際にそれを確認し、遅滞なくトラブルシューティングを行うことができます。

{{< img src="serverless/serverless_enhanced_metrics.jpeg" alt="Datadog Serverless Monitoring" style="width:100%;" >}}

### デプロイ追跡によるサーバーレス環境の設定変更の監視{#monitor-serverless-configuration-changes-with-deployment-tracking}

サーバーレスのコード、設定、デプロイの変更を、関数のメトリクス、トレース、ログと簡単に関連付けることで、これらの変更がアプリケーションの健全性やパフォーマンスに与える影響をリアルタイムで把握できます。

{{< img src="serverless/serverless_deployment_tracking.jpeg" alt="Datadog Serverless Monitoring" style="width:100%;" >}}

## その他の機能{#additional-capabilities}

{{< whatsnext desc=" ">}}
    {{< nextlink href="/serverless/aws_lambda/profiling" >}}<u>Continuous Profiler</u>: Datadog の Continuous Profiler を有効にして、Lambda 関数でボトルネックの原因となっているコードの正確な行を特定します。{{< /nextlink >}}
    {{< nextlink href="/serverless/aws_lambda/securing_functions" >}}<u>Secure Functions</u>: App and API Protection (AAP) を使用して、関数に対する脅威を管理します。{{< /nextlink >}}
    {{< nextlink href="/serverless/deployment_tracking" >}}<u>デプロイ追跡</u>: デプロイを追跡して、コードの新しいバージョンやコンフィギュレーションの変更がいつリグレッションを引き起こしたかを確認します。{{< /nextlink >}}
{{< /whatsnext >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/serverless/installation
[2]: /ja/integrations/amazon-lambda/
[3]: /ja/logs/guide/send-aws-services-logs-with-the-datadog-lambda-function/#automatically-set-up-triggers
[4]: /ja/serverless/aws_lambda/managed_instances/
[5]: /ja/serverless/aws_lambda/durable_functions/
[6]: https://docs.aws.amazon.com/lambda/latest/dg/welcome.html