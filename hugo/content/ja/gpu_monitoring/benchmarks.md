---
description: OpenAI 互換の推論エンドポイントに制御された負荷をかけ、最初のトークンまでの時間、出力トークンあたりの時間、スループットを測定し、処理に使用した
  GPU や推論サーバーのデータと並べて表示します。
further_reading:
- link: /gpu_monitoring/inference
  tag: ドキュメント
  text: GPU Monitoring による推論ワークロードの監視
- link: /gpu_monitoring/setup
  tag: ドキュメント
  text: GPU Monitoring のセットアップ
- link: /gpu_monitoring
  tag: ドキュメント
  text: GPU Monitoring の機能について詳しく見る
title: GPU Monitoring を使用した推論エンドポイントのベンチマーク
---
## 概要 {#overview}

モデルサーバーのバージョン、デプロイメント設定、カーネル、またはモデルサーバーが稼働する GPU を変更する前に、その変更がユーザーにどのような影響を与えるかを知る必要があります。GPU Monitoring のベンチマークでは、OpenAI 互換の Chat Completion エンドポイントに制御された負荷をかけ、ユーザーが体験する性能: 最初のトークンまでの時間、その後のトークンのストリーミング速度、エンドポイントが 1 秒あたりに処理するリクエスト数とトークン数を測定します。実行結果は Datadog 内にあるため、GPU、推論サーバー、コストデータと並べて確認し、各実行結果を以前のものと比較できます。

ベンチマークを使用すると、次のような疑問に答えることができます。

- **エンドポイントは負荷がかかっている状態でどのように動作しますか？**想定される同時実行数で、最初のトークンまでの時間 (TTFT) と出力トークンあたりの時間を測定します。
- **前回の変更で状況は改善しましたか、それとも悪化しましたか？**変更後に同じベンチマークを再実行し、結果を比較します。
- **デプロイメントはどの程度の負荷に耐えられますか？**負荷スイープを実行して、レイテンシ目標内に収まる最大の同時実行数を見つけます。

## 前提条件 {#prerequisites}

- vLLM、SGLang、TensorRT-LLM、NVIDIA Dynamo など、OpenAI のチャット補完 API を提供する推論エンドポイント。
- GPU ベンチマーク権限を持つ Datadog ロール: 
  - `gpu_benchmarks_read`ベンチマーク、実行、およびスイープを表示します。
  - `gpu_benchmarks_write`ベンチマークの作成、編集、削除、およびエンドポイントのテストを行います。
  - `gpu_benchmarks_run`エンドポイントに負荷を送信する実行とスイープを開始またはキャンセルします。

## 実行場所 {#where-runs-execute}

各ベンチマークには、トラフィックの送信元を指定する実行場所があります。

[From Datadog](Datadog から)
: Datadog は、独自のインフラストラクチャからトラフィックを送信します。エンドポイントは、パブリックHTTPS経由で到達可能である必要があります。ホストされたエンドポイントやパブリックゲートウェイには、この実行場所を使用します。

[In your Kubernetes cluster](Kubernetes クラスター内)
: Datadog は、Datadog Cluster Agent の Private Action Runner を通じて、実行ごとにクラスター内で Kubernetes Job を作成します。このジョブは、内部サービスを含め、クラスターが到達可能なすべてのエンドポイントにアクセスできます。[Kubernetes クラスターでベンチマークを実行する](#run-benchmarks-in-your-kubernetes-cluster)を参照してください。

## ベンチマークの作成{#create-a-benchmark}

ベンチマークは、エンドポイント、実行場所、および送信するトラフィックを定義します。エンドポイントのみが必須です。

### エンドポイント{#endpoint}

[- **URL**](URL) および [**Model**](モデル): エンドポイントのベース URL と、リクエストで送信されるモデル名です。
[- **Streaming**](ストリーミング): リクエストがレスポンスをストリーミングするかどうか。出力トークンあたりの時間は、ストリーミングされたレスポンスに対してのみ測定されます。
[- **Custom headers**](カスタムヘッダー) (オプション): `Authorization` ヘッダーなど、すべてのリクエストとともに送信される最大 20 個のヘッダー。ヘッダー値は暗号化され、二度と表示されません。カスタムヘッダーは、Datadog からの実行でのみ利用可能です。

保存する前に [**Test connection**](接続テスト) を使用して、エンドポイントに短いリクエストを 1 回送信します。このテストでは、HTTP ステータス、最初のトークンまでの時間、合計レイテンシ、出力トークン数、レスポンスがストリーミングされたかどうか、および `/v1/models` にモデルが記載されているかどうかが報告されます。テストリクエストは Datadog から送信されるため、クラスター内からのみ到達可能なエンドポイントには到達できません。

### 負荷とプロンプト{#load-and-prompts}

実行時には、次のような合成プロンプトが送信されます。

| 設定| 説明| 値|
| --- | --- | --- |
[| Concurrency| ](同時実行数) 同時に処理中のリクエスト数。| 1〜1,024|
[| Requests| ](リクエスト数) 測定されるリクエストの数。会話の各ターンがカウントされます。| 1〜10,000|
[| Warmup requests| ](ウォームアップリクエスト) 測定前に、別途設定した同時実行数で送信されるリクエスト。| 0〜1,000|
[| Input and output tokens| ](入力および出力トークン) ターンごとのトークン数 (平均値および標準偏差)。| 最大1,000,000|
[| Conversations| ](会話数) 生成され、繰り返し使用される合成会話の数。| 1〜10,000|
[| Turns| ](ターン数) 会話ごとのリクエスト数 (平均値および標準偏差)。後のターンでは、会話の履歴が再送されます。| 1〜50|
[| Random seed| ](乱数シード) 任意。同じシードで実行すると同じプロンプトが送信されるため、実行結果の比較が容易になります。| 整数 |

Datadog からの実行では、代わりに **AgentX** シナリオ ([SemiAnalysis](https://inferencex.semianalysis.com/infx/agentx) が公開したコーディングエージェントのトレース) を、最大 128 の同時セッションと 15 分から 60 分のプロファイリングフェーズでリプレイできます。

ベンチマークの最大期間 (最長 24 時間) を超えて続く実行は停止されます。

### 目標 {#targets}

オプションで、最初のトークンまでの時間および出力トークンごとの時間に対するレイテンシ目標を設定します。各実行は、すべての目標を達成したリクエストの割合を報告します。目標は実行を失敗させるものではありません。

### モデルのデプロイメント {#model-deployment}

オプションで、ベンチマークを GPU Monitoring がすでに追跡しているモデルのデプロイメントにリンクします。実行はデプロイメントのページに表示され、各実行は開始時と終了時のデプロイメントの構成 (推論エンジンとそのバージョン、レプリカ、GPU、並列処理、エンジンの設定) を記録します。[Inference page][1](推論ページ) のデプロイメントから開始することもできます。

## ベンチマークの実行と結果の確認 {#run-a-benchmark-and-read-the-results}

ベンチマークから実行を開始します。実行は非同期で処理され、ベンチマークで同時に実行できるのは 1 つの実行またはスイープのみです。進行中の実行はキャンセルできます。

実行のステータスは、進行中は `queued`、`applying`、`running`、または `collecting` であり、完了時は `completed`、`cancelled`、`failed`、`invalid`、または `timeout` です。失敗、無効、またはタイムアウトした実行には、その理由が含まれます。

完了した実行では、以下の情報が表示されます。

- **最初のトークンまでの時間** (TTFT): p50、p90、p99 (ミリ秒単位)。
- **出力トークンごとの時間** (トークン間レイテンシ): p50、p90、p99 (ミリ秒単位)。
- **スループット**: 出力トークン、合計トークン、および 1 秒あたりのリクエスト数。
- **目標を満たしたリクエスト**: ベンチマークに目標が設定されている場合、すべての目標を満たしたリクエストの割合。

各実行は、開始時のベンチマークの定義を記録します。エンドポイント、場所、または負荷を編集すると新しい定義バージョンが作成されるため、どの実行が直接比較可能かを確認できます。

## 負荷スイープを実行する {#run-a-load-sweep}

負荷スイープは、ベンチマークを複数の同時実行レベルで順番に実行します。

検索
: 目標を満たしたリクエストの割合がしきい値 (デフォルトでは 95%) を上回る最大の同時実行数を検索します。検索には目標の設定が必要です。

曲線
: 指定したすべての同時実行レベル (最大 16 レベル) でベンチマークを実行し、負荷に応じてレイテンシとスループットがどのように変化するかを表示します。

スイープは、同時実行数 1,024 まで、AgentX シナリオの場合は 128 まで実行されます。スイープの各ステップは、個別に開くことができる実行です。

## Kubernetes クラスターでベンチマークを実行する {#run-benchmarks-in-your-kubernetes-cluster}

クラスター内の実行は、`datadog-gpu-benchmark` 名前空間の Kubernetes Job として実行されます。Datadog は、Datadog Cluster Agent の [Private Action Runner](/actions/private_actions) を通じてそれらを作成および削除します。ランナーポッドは GPU を必要とせず、Kubernetes API を呼び出すこともなく、進捗状況や結果をログを通じて報告します。

### 要件 {#requirements}

- Datadog Cluster Agent 7.85 以降。
- GPU ノード以外の場所での実行に必要な CPU 容量。
- `datadog-gpu-benchmark` 名前空間からベンチマーク対象のエンドポイントへのネットワークアクセス。
- Datadog のパブリックレジストリ、またはミラーからのイメージプル ([イメージミラーの使用](#use-an-image-mirror) を参照)。

### 1. Cluster Agent での Private Action Runner の有効化 {#1-enable-the-private-action-runner-in-the-cluster-agent}

ランナーを有効にし、ベンチマークで使用するアクションを許可します。Datadog Helm チャートを使用する場合は、values に以下を追加します。

```yaml
clusterAgent:
  privateActionRunner:
    enabled: true
    actionsAllowlist:
      - com.datadoghq.kubernetes.batch.createJob
      - com.datadoghq.kubernetes.batch.getJob
      - com.datadoghq.kubernetes.batch.deleteJob
      - com.datadoghq.kubernetes.core.listPod
      - com.datadoghq.kubernetes.core.getPodLogs
      - com.datadoghq.kubernetes.core.getConfigMap
```

### 2. datadog-gpu-benchmark チャートのインストール {#2-install-the-datadog-gpu-benchmark-chart}

`datadog-gpu-benchmark` Helm チャートは、Cluster Agent の ServiceAccount に対し、`datadog-gpu-benchmark` 名前空間内のベンチマーク Job のみを管理する権限を付与します。また、権限やトークンを持たないランナーポッドの ServiceAccount も作成されます。

```shell
helm repo add datadog https://helm.datadoghq.com
helm repo update
helm install datadog-gpu-benchmark datadog/datadog-gpu-benchmark \
  --namespace datadog-gpu-benchmark --create-namespace \
  --set clusterAgent.namespace=<CLUSTER_AGENT_NAMESPACE> \
  --set clusterAgent.serviceAccount=<CLUSTER_AGENT_SERVICE_ACCOUNT>
```

Datadog Helm チャートで Agent をインストールした場合、Cluster Agent の ServiceAccount は `<RELEASE_NAME>-cluster-agent` となり、Datadog Operator を使用した場合は `<DATADOGAGENT_NAME>-cluster-agent` となります。これを確認するには、`kubectl get serviceaccounts --all-namespaces | grep cluster-agent` を実行します。

このチャートは、Datadog が Job を作成する `datadog-gpu-benchmark` 名前空間にインストールする必要があります。ランナーポッドは非 root ユーザーとして実行され、ケーパビリティを持たず、ルートファイルシステムは読み取り専用であるため、名前空間で `restricted` Pod Security Standard を適用できます。

```shell
kubectl label namespace datadog-gpu-benchmark pod-security.kubernetes.io/enforce=restricted
```

### 3. ランナーポッドの配置 {#3-place-the-runner-pods}

ランナーポッドを GPU ノード上で実行せず、推論ワークロードから分離するには、チャートの values で `podOverrides` を設定します。例えば、テイントされた CPU ノードプールでそれらを実行するには、次のようにします。

```yaml
podOverrides:
  nodeSelector:
    node-pool: cpu
  tolerations:
    - key: dedicated
      operator: Equal
      value: benchmarks
      effect: NoSchedule
```

### イメージミラーを使用する {#use-an-image-mirror}

クラスターが Datadog のパブリックレジストリからプルできない場合は、ベンチマークイメージ (`gpu-benchmark`) をミラーリングし、タグやダイジェストを含めずに、`podOverrides.imageRepository` をミラーのリポジトリに設定します。Datadog はダイジェストでイメージを固定するため、ミラーにはそのイメージと完全に同一のものを保持する必要があります。レジストリに認証情報が必要な場合は、`podOverrides.imagePullSecrets` を設定します。

### クラスター内で実行するベンチマークの作成 {#create-a-benchmark-that-runs-in-your-cluster}

ベンチマークを作成する際は、場所としてクラスターを選択します。エンドポイントには、クラスター内の `http://` サービスを含む内部 URL を使用できます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/gpu_monitoring/inference