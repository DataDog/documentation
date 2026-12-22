---
further_reading:
- link: /serverless/step_functions/installation
  tag: ドキュメント
  text: AWS Step Functions 向けサーバーレスモニタリングのインストール
- link: /serverless/step_functions/merge-step-functions-lambda
  tag: ドキュメント
  text: Step Functions と Lambda トレースのマージ
- link: /serverless/step_functions/enhanced-metrics
  tag: ドキュメント
  text: AWS Step Functions 向け拡張メトリクス
- link: /serverless/step_functions/redrive
  tag: ドキュメント
  text: 実行の再実行 (Redrive)
- link: /serverless/step_functions/distributed-maps
  tag: ドキュメント
  text: 分散マップ状態のトレーシング
- link: /serverless/step_functions/troubleshooting
  tag: ドキュメント
  text: AWS Step Functions 向けサーバーレスモニタリングのトラブルシューティング
- link: /serverless/guide/disable_serverless
  tag: ドキュメント
  text: サーバーレスモニタリングの無効化
title: AWS Step Functions 向けサーバーレスモニタリング
---
AWS Step Functions は、開発者がマルチステップのアプリケーションワークフローを作成および管理できるようにするサーバーレスオーケストレーションサービスです。Datadog の [AWS Step Functions インテグレーション][2] から CloudWatch メトリクスを取得することに加え、Datadog は CloudWatch ログの収集を通じて、AWS Step Functions のトレーシング、ログ、および [拡張メトリクス][3] も提供します。

{{< img src="serverless/step_functions/overview_725.png" alt="AWS Step Function の概要タブ。" style="width:100%;" >}}

### 仕組み {#how-it-works}
Datadog AWS Step Functions モニタリングは、[AWS Step Functions インテグレーション][2] からの CloudWatch メトリクスと、Datadog Forwarder または Amazon Data Firehose 経由で送信される CloudWatch ログを利用します。Forwarder と Firehose はどちらもお客様の環境で実行されます。CloudWatch ログを送信することで、トレーシングと [拡張メトリクス][3] が提供されます。

<!-- {{< img src="serverless/step_functions/how_it_works.png" alt="Datadog AWS Step Function モニタリングの 2 つのコンポーネントを示す図: AWS Step Functions インテグレーション経由で送信される CloudWatch メトリクスと、Datadog Lambda Forwarder または Amazon Data Firehose 経由で送信されるログ、トレース、拡張メトリクス。" style="width:100%;" >}} -->

### サーバーレスビューでの Step Functions の全体的な健全性の監視 {#monitor-the-overall-health-of-step-functions-in-the-serverless-view}
{{< ui >}}Serverless{{< /ui >}} ビューには、Step Functions の主要なメトリクスが 1 か所に表示され、Step Functions の健全性のスナップショットを簡単に把握できます。各 Step Function の詳細ビューにアクセスして、特定の期間内のすべての関連メトリクス、ログ、トレースを確認し、問題のある実行に対してモニターを設定できます。

{{< img src="serverless/step_functions/overview_trace_725.png" alt="スパンタグ付きの AWS Step Function の可視化。" style="width:100%;" >}}


###  ステートマシンマップ上での AWS Step Function のトレースの可視化 {#visualize-aws-step-function-traces-on-a-state-machine-map}
[Step Function のトレースが有効になっている][1] 場合、ステートマシンマップで AWS Step Function の実行を視覚的に確認できます。成功した実行も失敗した実行も、ステートマシン内で想定どおりの経路を通ったかどうかを一目で確認できます。異常な実行を詳細に調査し、どのステートに問題があるか、またはレイテンシーが高いかを特定します。

{{< img src="serverless/step_functions/traceview_725.png" alt="フレームチャートで表示された AWS Step Function のスパン。" style="width:100%;" >}}


### 詳細な実行トレースによる Step Function のデバッグ時間の短縮 {#reduce-step-function-debugging-time-with-detailed-execution-traces}
単一の Step Function 実行のエンドツーエンドのトレースと、それに関連するログ、エラー、メトリクスを表示できるため、Step Function のロジックにおける問題を特定できます。Step Function のスパンには、ステップの入力と出力、関連する Lambda トレース、ステップの実行時間に関する豊富なメタデータも含まれており、バグの再現やボトルネックの修正に役立ちます。

開始するには、[インストール手順][1] に従います。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/serverless/step_functions/installation
[2]: /ja/integrations/amazon_step_functions/
[3]: /ja/serverless/step_functions/enhanced-metrics