---
aliases:
- /ja/synthetics/private_locations/dimensioning
description: コンテナ化されたプライベートロケーションのサイジング要件。
further_reading:
- link: /synthetics/private_locations/monitoring
  tag: ドキュメント
  text: プライベートロケーションを監視する
title: プライベートロケーションのサイジング
---
<div class="alert alert-info">サイジングの推奨事項は、コンテナ化されたプライベートロケーションを対象としています。</div>

## 概要 {#overview}

プライベートロケーションでは、[API][1]、[マルチステップ API][2]、および [ブラウザテスト][3]を実行できます。ブラウザテストは、API テストやマルチステップ API テストよりもリソースを多く消費します。1つのプライベートロケーションで、複数の種類のテストを実行することも可能です。

テストタイプ、最大テスト実行数、およびハードウェア要件の総量を定義することで、プライベートロケーションのサイズを計算し、複数のワーカーにリソースを分散させてテスト実行の効率を向上させることができます。

サイジングを改善するには、テストタイプに基づいてテストの割り当てを分割します。例えば、一部のプライベートロケーションでは API テストとマルチステップ API テストのみを実行し、他のプライベートロケーションではブラウザテストのみを実行するように設定できます。

### 前提条件 {#prerequisites}

プライベートロケーションのサイジングを開始するには、以下が必要です。

1. コンテナオーケストレーションと、プライベートロケーションの実行に使用する特定のオプションに関する基本的な理解。
2. 選択したオーケストレーターを使ってマウントし、プライベートロケーションの基盤となるコンテナからアクセスできる設定ファイル。
3. [IP ブロッキングを使用したブラウザテスト][4]を使用している場合は、`sudo` アクセスが必要になることがあります。

### 最大テスト実行数を定義する {#define-your-maximum-number-of-test-runs}

リソース要件は、プライベートロケーションが並列で実行する可能性のある最大テスト実行数と、テスト対象のアプリケーションによって異なります。オンデマンドテスト(例えば、[CI/CD パイプライン][5]の一部としてテストを実行する場合)で発生する可能性のあるスパイクと、読み込む必要があるアセットのサイズと数を考慮します。

プライベートロケーションの`concurrency`パラメータに、最大テスト実行数を定義します。デフォルトでは、並列で実行されるテストの最大数は 10 です。

詳細については、[高度な構成][4]を参照してください。

### 合計ハードウェア要件を定義する {#define-your-total-hardware-requirements}

実行するテストタイプと、並列で実行する最大テスト実行数が決まったら、プライベートロケーションの合計ハードウェア要件を定義します。 

CPU の基本要件は 150mCores (CPU コアの 0.15)、メモリの基本要件は 150 MiB です。

追加の要件は、プライベートロケーションのテストタイプによって異なります。

| テストタイプ                                     | CPU/メモリ/ディスクの推奨値    |
| --------------------------------------------- | --------------------------------- |
| [API テスト][1] および [マルチステップ API テスト][2] | テスト実行あたり 100mCores/200MiB/100MiB   |
| [ブラウザテスト][3]                           | テスト実行あたり 800mCores/1GiB/500MiB |

例えば、Datadog は、ブラウザテストのみを実行し、最大同時テスト実行数が `10` のプライベートロケーションに、CPU 約 8 コア `(150mCores + (800mCores*10 test runs))`、メモリ ~ 10GiB `(150MiB + (1GiB*10 test runs))`、ディスク ~ 5GiB `(500MiB*10 test runs)` を推奨しています。

**注:** プライベートロケーションで API テストやマルチステップ API テストとブラウザテストの両方を実行する場合は、ブラウザテストの要件に基づいて合計ハードウェア要件を計算することを Datadog は推奨しています。

### プライベートロケーションにリソースを割り当てる {#assign-resources-to-your-private-location}

プライベートロケーションの [合計要件](#define-your-total-hardware-requirements)を決定したら、すべてのリソースを 1 つのワーカーに割り当てるか、複数のワーカーに分散するかを決めます。
すべてのリソースを単一のワーカーに割り当てるには、設定ファイルを使用してプライベートロケーション用のコンテナを 1 つ実行します。
1. [`concurrency` パラメータ][4] を `maximum number of test runs that can be executed in parallel on your private location` に設定します。
2. プライベートロケーションの[合計リソース要件](#define-your-total-hardware-requirements)を、単一のコンテナに割り当てます。
  
リソースを複数のワーカーに分散させるには、設定ファイルを使用してプライベートロケーション用のコンテナを複数実行します。
 
 1. [`concurrency` パラメータ][4] を `maximum number of test runs that can be executed on your private location / number of workers associated with your private location` に設定します。
 2. 各プライベートロケーションコンテナに `total private location resource requirements / number of workers` リソースを割り当てます。


例えば、Datadog は、ブラウザテストのみを実行し、最大同時テスト実行数が `10` のプライベートロケーションに、CPU ~ 8 コア、メモリ ~ 10GiB、ディスク ~ 5GiB を推奨しています。これらのリソースを 2 つのワーカーに分散するには、[`concurrency` パラメータ][4]を 5 に設定し、各ワーカーに CPU ~ 4 コア、メモリ ~ 5GiB、ディスク ~ 2.5GiB を割り当てます。

#### キューイングメカニズム {#queueing-mechanism}

複数のワーカーがプライベートロケーションに関連付けられている場合、各ワーカーは [`concurrency` パラメータ][4] と割り当て可能な追加テスト実行数に応じて、いくつかのテスト実行を要求します。  

例えば、2 つのワーカーが稼働しているプライベートロケーションで、10 個のテストを同時に実行するようにスケジュールされているとします。ワーカー 1 が 2 つのテストを実行している場合、ワーカー 1 は追加で 3 つのテストの実行を要求できます。ワーカー 2 がテストを実行していない場合、ワーカー 2 は続く 5 つのテストの実行を要求できます。

残りの 2 つのテストは、先にテストの実行を終了したワーカー（空きスロットがあるワーカー）が要求できます。

#### Helm マルチコンテナモード {#helm-multi-container-mode}

[Helm チャート][6] を使用して非 root マルチコンテナモード (`multiContainer.enabled=true`) でデプロイする場合、チャートはトップレベルの `resources` 値を無視します。代わりに、各コンテナのリクエストと制限を設定します:

| Helm 値 | デフォルト | 備考 |
| --- | --- | --- |
| `multiContainer.worker.resources` | `500m` CPU、`1Gi` メモリ | ブラウザは `browser-pool` で実行されるため、ワーカーに必要なリソースはシングルコンテナモードよりも少なくなります。|
| `multiContainer.browserPool.resources` | `2` CPU、`6Gi` メモリ | このコンテナのサイズを、同時実行するブラウザテストに合わせて調整します。|
| `multiContainer.browserPool.shmSizeLimit` | `2Gi` | インメモリ `/dev/shm` ボリュームのサイズ。デフォルトの `64Mi` ランタイム制限では、負荷の高いページでレンダラーがクラッシュします。|
| `multiContainer.denoExecutor.resources` | `200m` CPU、`1Gi` メモリ | 各 JavaScript テストステップは 30-50 MiB のメモリを使用します。|
| `multiContainer.tracerouteServer.resources` | `100m` CPU、`128Mi` メモリ | ネットワークパス（traceroute）機能に使用されます。|

`multiContainer.browserPool.maxConcurrent` (デフォルト: `20`)をワーカーの `concurrency` (デフォルト: `10`)の 2 倍に維持し、`multiContainer.browserPool.resources` のサイズもそれに合わせて設定します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/synthetics/api_tests/
[2]: /ja/synthetics/multistep?tab=requestoptions
[3]: /ja/synthetics/browser_tests/?tab=requestoptions
[4]: /ja/synthetics/private_locations/configuration#advanced-configuration
[5]: /ja/synthetics/cicd_integrations
[6]: /ja/synthetics/platform/private_locations/?tab=helmchart