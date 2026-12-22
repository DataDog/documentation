---
description: Datadog の Kubernetes Explorer ページを使用して、Kubernetes 上で実行されている AI 推論ワークロードを監視します。
further_reading:
- link: https://learn.datadoghq.com/courses/getting-started-k8s
  tag: ラーニングセンター
  text: Kubernetes オブザーバビリティの使用開始
- link: https://www.datadoghq.com/blog/kubernetes-inference-workload-monitoring/
  tag: ブログ
  text: Datadog で Kubernetes の推論ワークロードをトラブルシューティングする
title: Kubernetes 上の推論ワークロードを監視する
---
{{< callout url="https://www.datadoghq.com/product-preview/kubernetes-inference/"
 btn_hidden="false" header="プレビューへの参加">}}
Inference Workloads はプレビュー版です。サインアップするには、[<strong>Request Access</strong>](アクセスをリクエスト)をクリックし、フォームに記入します。
{{< /callout >}}

Kubernetes Explorer の[Inference Workloads ビュー][1]を使用して、Kubernetes 上で実行されている AI 推論ワークロードを監視します。AI 推論ビューは、エンドポイントからコンピューティングまでのインサイトを提供し、トラブルシューティング、調査、デバッグを簡素化します。これを使用して、関連するポッド、デプロイメント、およびその他の Kubernetes リソースを監視します。また、デプロイメント内の失敗したポッドのリソース仕様を表示し、ノードのアクティビティを関連するメトリクス、ログ、トレースと関連付けることもできます。

Inference Workloads ビューは、以下を使用してデプロイされたワークロードで利用できます。
- Dynamo
- KubeAI
- KServe
- Ray

Inference Workloads は Infrastructure Monitoring に含まれています。

## 前提条件 {#prerequisites}

- [orchestratorExplorer 機能][2]が有効になっている Datadog Agent v7.86.0 以降
- Cluster Agent v7.86.0 以降
- Kubernetes リソースを収集するには、Datadog Agent と Cluster Agent の両方が実行されている必要があります

## 推論ワークロードを表示 {#view-inference-workloads}

Kubernetes Explorer で、{{< ui >}}AI{{< /ui >}} > {{< ui >}}Inference Workloads{{< /ui >}} を選択します。

ワークロードリストビューには、実行中の推論ワークロードが表示され、それぞれについて以下のリソース情報が示されます。

- {{< ui >}}Cluster{{< /ui >}}
- {{< ui >}}Namespace{{< /ui >}}
- {{< ui >}}Model{{< /ui >}}
- {{< ui >}}GPU Device Types{{< /ui >}}

これらの列のいずれかの値をクリックすると、フィルターオプションへのアクセス、関連情報の表示、またはリソースの詳細パネルの表示を行うことができます。

リストには、各ワークロードの健全性とパフォーマンスメトリクスも表示されます。

- {{< ui >}}Ready{{< /ui >}}: トラフィックを処理する準備ができているポッドの数と、ポッドの総数
- {{< ui >}}Latency{{< /ui >}}: フロントエンドプロセスを除いた、vLLM エンジン内の平均エンドツーエンドレイテンシー
- {{< ui >}}Requests{{< /ui >}}: 実行中のリクエスト数と、実行中および待機中のリクエストの合計数
- {{< ui >}}Error Rate{{< /ui >}}: エラーステータスの Dynamo フロントエンドリクエストの割合(Dynamo でのみ利用可能)

これらの列の異常値は、調査対象となる可能性がある箇所を示すために強調表示されます。検出された異常には以下が含まれます。

- トラフィックを処理する準備ができていないポッド
- 待機中のリクエスト(エンジンの飽和を示す)
- 1% を超えるエラー率(黄色)および 5% を超えるエラー率(赤色)

### ワークロードの詳細 {#workload-details}

リストからワークロードを選択して、詳細パネルを表示します。詳細パネルには、リスト表示またはマップ表示で確認できる関連リソースやワークロードコンポーネントなど、ワークロードに関する詳細情報が表示されます。また、関連するメトリクス、ログ、トレースも表示されます。GPU Monitoring が有効になっている場合は、{{< ui >}}View in GPU Monitoring{{< /ui >}} をクリックして、ワークロードのパフォーマンスと正常性に関するメトリクスをさらに表示します。推論ワークロードの GPU Monitoring を設定するには、[推論ワークロードのモニタリング][3]を参照します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/orchestration/explorer/inferenceWorkload
[2]: /ja/containers/monitoring/kubernetes_explorer_configuration/?tab=datadogoperator
[3]: /ja/gpu_monitoring/inference/?tab=standalonevllm