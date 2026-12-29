---
aliases:
- /ja/developers/dogstatsd/high_throughput/
description: 高スループット向けの DogStatsD の最適化
further_reading:
- link: extend/dogstatsd
  tag: ドキュメント
  text: DogStatsD の概要
- link: extend/libraries
  tag: ドキュメント
  text: 公式およびコミュニティ作成の API と DogStatsD クライアントライブラリ
title: 大量のメトリクスの送信
---
DogStatsD は、アプリケーションが生成したメトリクスを、トランスポートプロトコルを介して [Agent][1] に送信することで機能します。このプロトコルには、UDP (ユーザーデータグラムプロトコル) または [UDS (Unix Domain Socket)][2] を使用できます。

DogStatsD を使用して単一の Agent に大量のメトリクスを送信する場合、適切な対策を講じないと、一般的に次のような症状が発生します。

- Agent の CPU 使用率が高い
- データグラム/メトリクスのドロップ
- DogStatsD クライアントライブラリ (UDS) がエラーを返す

多くの場合、以下に説明する設定オプションを調整することで、これらの症状を軽減できます。

<div class="alert alert-info">
<a href="/agent/configuration/agent-data-plane/">Agent Data Plane</a> は、CPU とメモリの効率を高めて大量のカスタムメトリクスのワークロードを処理するためのプレビュー機能です。このプレビュー機能は、<a href="/agent/configuration/agent-data-plane/#enable-the-agent-data-plane">Agent 設定</a>で有効にできます。
</div>

## 一般的なヒント {#general-tips}

### Datadog 公式クライアントを使用する {#use-datadog-official-clients}

Datadog は、主要なプログラミング言語ごとに [公式 DogStatsD クライアント][3] の最新バージョンを使用することを推奨しています。

### クライアントでバッファリングを有効にする {#enable-buffering-on-your-client}

一部の StatsD および DogStatsD クライアントは、デフォルトでデータグラムごとに 1 つのメトリクスを送信します。これにより、クライアント、オペレーティングシステム、および Agent にかなりのオーバーヘッドが加わります。クライアントが 1 つのデータグラムで複数のメトリクスをバッファリングできる場合、このオプションを有効にすると顕著な改善が見られます。

<div class="alert alert-info">
  バッファリングをサポートするコミュニティサポートの DogStatsD クライアントを使用している場合は、Agent 側のデータグラムごとのバッファサイズ (デフォルトは 8 KB で、Agent では <code>dogstatsd_buffer_size</code>設定可能) およびネットワーク/OS の最大データグラムサイズを超えない最大データグラムサイズを設定します。
</div>

[公式の DogStatsD 対応クライアント][3] の例をいくつか紹介します。

{{< programming-lang-wrapper langs="go,python,ruby,java,.NET,PHP" >}}
{{< programming-lang lang="go" >}}

デフォルトでは、Datadog の公式 Golang ライブラリ [DataDog/datadog-go][1] はバッファリングを使用します。各パケットのサイズとメッセージ数は、`UDS`と`UDP`で異なるデフォルト値を使用します。クライアント設定の詳細については、[DataDog/datadog-go][1] を参照してください。

```go
package main

import (
        "log"
        "github.com/DataDog/datadog-go/v5/statsd"
)

func main() {
  // In this example, metrics are buffered by default with the correct default configuration for UDP.
  statsd, err := statsd.New("127.0.0.1:8125")
  if err != nil {
    log.Fatal(err)
  }

  statsd.Gauge("example_metric.gauge", 1, []string{"env:dev"}, 1)
}
```

[1]: https://github.com/DataDog/datadog-go
{{< /programming-lang >}}
{{< programming-lang lang="python" >}}

Datadog の公式 Python ライブラリ [datadogpy][1] を使用する以下の例では、バッファリングされた DogStatsD クライアントが最小限のパケット数でメトリクスを送信します。バッファリングを使用すると、パケットサイズの上限に達したとき、および 300 ms ごと (設定可能) に自動的にフラッシュされます。

```python
from datadog import DogStatsd


# If using client v0.43.0+
dsd = DogStatsd(host="127.0.0.1", port=8125, disable_buffering=False)
dsd.gauge('example_metric.gauge_1', 123, tags=["environment:dev"])
dsd.gauge('example_metric.gauge_2', 1001, tags=["environment:dev"])
dsd.flush()  # Optional manual flush

# If using client before v0.43.0, context manager is needed to use buffering
dsd = DogStatsd(host="127.0.0.1", port=8125)
with dsd:
    dsd.gauge('example_metric.gauge_1', 123, tags=["environment:dev"])
    dsd.gauge('example_metric.gauge_2', 1001, tags=["environment:dev"])
```

<div class="alert alert-danger">
  デフォルトでは、Python DogStatsD クライアントのインスタンス ( <code>statsd</code> グローバルインスタンスを含む) はプロセス間で共有できませんが、スレッドセーフです。このため、親プロセスと各子プロセスでそれぞれクライアントのインスタンスを作成するか、バッファリングを明示的に無効にするために <code>disable_buffering</code> を <code>True</code>に設定します。詳細については、<a href="https://datadogpy.readthedocs.io/en/latest/#datadog-dogstatsd">datadog.dogstatsd</a> のドキュメントを参照してください。
</div>


[1]: https://github.com/DataDog/datadogpy
{{< /programming-lang >}}
{{< programming-lang lang="ruby" >}}

Datadog の公式 Ruby ライブラリ [dogstatsd-ruby][1] を使用する以下の例では、フラッシュ時にメトリクスを 1 つのパケットで送信する、バッファリングされた DogStatsD クライアントのインスタンスを作成します: 

```ruby
require 'datadog/statsd'

statsd = Datadog::Statsd.new('127.0.0.1', 8125)

statsd.increment('example_metric.increment', tags: ['environment:dev'])
statsd.gauge('example_metric.gauge', 123, tags: ['environment:dev'])

# synchronous flush
statsd.flush(sync: true)
```

{{< /programming-lang >}}
{{< programming-lang lang="java" >}}


Datadog の公式 Java ライブラリ [java-dogstatsd-client][1] を使用する以下の例では、最大パケットサイズが 1500 バイトの、バッファリングされた DogStatsD クライアントのインスタンスを作成します。つまり、このインスタンスから送信されるすべてのメトリクスはバッファリングされ、最大 `1500` のパケット長で送信されます: 

```java
import com.timgroup.statsd.NonBlockingStatsDClient;
import com.timgroup.statsd.StatsDClient;
import java.util.Random;

public class DogStatsdClient {

    public static void main(String[] args) throws Exception {

        StatsDClient Statsd = new NonBlockingStatsDClientBuilder()
            .prefix("namespace").
            .hostname("127.0.0.1")
            .port(8125)
            .maxPacketSizeBytes(1500)
            .build();

        Statsd.incrementCounter("example_metric.increment", ["environment:dev"]);
        Statsd.recordGaugeValue("example_metric.gauge", 100, ["environment:dev"]);
    }
}
```


[1]: https://github.com/DataDog/java-dogstatsd-client
{{< /programming-lang >}}
{{< programming-lang lang=".NET" >}}
Datadog の公式 C# ライブラリ [dogstatsd-csharp-client][1] を使用する以下の例では、トランスポートに UDP を使用する DogStatsD クライアントを作成します: 

```csharp
using StatsdClient;

public class DogStatsdClient
{
    public static void Main()
    {
        var dogstatsdConfig = new StatsdConfig
        {
            StatsdServerName = "127.0.0.1",
            StatsdPort = 8125,
        };

        using (var dogStatsdService = new DogStatsdService())
        {
            if (!dogStatsdService.Configure(dogstatsdConfig))
                throw new InvalidOperationException("Cannot initialize DogstatsD. Set optionalExceptionHandler argument in the `Configure` method for more information.");

            // Counter and Gauge are sent in the same datagram
            dogStatsdService.Counter("example_metric.count", 2, tags: new[] { "environment:dev" });
            dogStatsdService.Gauge("example_metric.gauge", 100, tags: new[] { "environment:dev" });
        }
    }
}
```


[1]: https://github.com/DataDog/dogstatsd-csharp-client
{{< /programming-lang >}}
{{< programming-lang lang="PHP" >}}

Datadog の公式 PHP ライブラリ [php-datadogstatsd][1] を使用する以下の例では、ブロック完了時にメトリクスを 1 つのパケットで送信する、バッファリングされた DogStatsD クライアントのインスタンスを作成します: 

```php
<?php

require __DIR__ . '/vendor/autoload.php';

  use DataDog\BatchedDogStatsd;

$client = new BatchedDogStatsd(
  array('host' => '127.0.0.1',
          'port' => 8125,
     )
);

$client->increment('example_metric.increment', array('environment'=>'dev'));
$client->increment('example_metric.increment', $sampleRate->0.5 , array('environment'=>'dev'));
```


[1]: https://github.com/DataDog/php-datadogstatsd
{{< /programming-lang >}}
{{< /programming-lang-wrapper >}}

### メトリクスのサンプリング{#sample-your-metrics}

クライアントにサンプルレートを設定すると、DogStatsD クライアントから Agent へのトラフィックを削減できます。例えば、サンプルレートを `0.5` にすると、送信される UDP パケット数が半分になります。このソリューションはトレードオフの関係にあります。トラフィックは減少しますが、精度と粒度がわずかに低下します。

詳細およびコード例については、[DogStatsD「サンプルレート」パラメータの解説][4] を参照してください。

### UDS (Unix Domain Socket) 経由で DogStatsD を使用する {#use-dogstatsd-over-uds-unix-domain-socket}

UDS は、[DogStatsD ペイロードを転送][2] するために使用されるプロセス間通信プロトコルです。UDP と比較してオーバーヘッドが少なく、システムにおける DogStatsD の全体的なフットプリントを削減します。

### クライアント側集計 {#client-side-aggregation}

クライアントライブラリはクライアント側でメトリクスを集計できるため、Datadog Agent に送信するメッセージ数が減り、IO パフォーマンスとスループットが向上します。

{{< programming-lang-wrapper langs="go,java,.NET" >}}
{{< programming-lang lang="go" >}}

クライアント側集計は、v5.0.0 以降の Go クライアントでのみ利用可能です。

詳細については、[クライアント側集計][1] を参照してください。

[1]: https://github.com/DataDog/datadog-go#client-side-aggregation
{{< /programming-lang >}}
{{< programming-lang lang="java" >}}

クライアント側集計は、java-dogstatsd-client バージョン 2.11.0 以降で利用でき、バージョン 3.0.0 以降ではデフォルトで有効です。

```java
StatsDClient Statsd = new NonBlockingStatsDClientBuilder()
    // regular setup
    .enableAggregation(true)
    .build();
```

クライアント側集計は、ゲージ、カウンター、セットで利用可能です。

詳細については、[クライアント側集計][1] を参照してください。

[1]: https://github.com/DataDog/java-dogstatsd-client#aggregation
{{< /programming-lang >}}

{{< programming-lang lang=".NET" >}}

クライアント側集計は、DogStatsD C# クライアント v7.0.0 以降で利用でき、デフォルトで有効です。クライアント側集計は、ゲージ、カウンター、およびセットで利用可能です。

```csharp
var dogstatsdConfig = new StatsdConfig
{
    StatsdServerName = "127.0.0.1",
    StatsdPort = 8125,
    ClientSideAggregation = new ClientSideAggregationConfig()
};
```


詳細については、[DogStatsD for C# リポジトリ][1] を参照してください。

[1]: https://github.com/DataDog/dogstatsd-csharp-client#client-side-aggregation
{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

### 複数のメトリクス処理パイプラインを実行してパケットドロップを制限する {#run-multiple-metrics-processing-pipelines-to-limit-packet-drops}

DogStatsD サーバーが UDS を使用しており、高スループットでパケットがドロップされている場合、サーバーがより多くの CPU を使用するように設定すると、処理速度が向上し、パケットドロップが減少する可能性があります。

クライアントのテレメトリでパケットドロップが示され、利用可能であるにもかかわらずサーバーが 2 基を超える CPU または 2 コアを超える CPU を使用していない場合も、DogStatsD サーバーの設定を変更できます。

パケットドロップを減らすには: 

1. クライアントのキューサイズを`8192`に増やします。詳細については、クライアントライブラリの設定を参照してください。ドロップ数は減少する可能性がありますが、アプリケーションの RAM 使用量が増加する場合があります。
2. さらに、Datadog Agent の設定で `dogstatsd_pipeline_autoadjust: true` 機能を有効にすることもできます。Agent は複数のコアを使用してカスタムメトリクスを処理するため、CPU 使用率は高くなる可能性がありますが、パケットドロップは減少します。

## オペレーティングシステムのカーネルバッファ {#operating-system-kernel-buffers}

ほとんどのオペレーティングシステムは、メトリクスを含む着信 UDP および UDS データグラムを、最大サイズが設定されたバッファに追加します。バッファが最大サイズに達すると、メトリクスを含むデータグラムがドロップされ始めます。値を調整すると、Agent が着信メトリクスを処理する時間を増やせます: 

### UDP (ユーザーデータグラムプロトコル) 経由 {#over-udp-user-datagram-protocol}

#### Linux {#linux}

ほとんどの Linux ディストリビューションでは、カーネルバッファの最大サイズはデフォルトで `212992` (208 KiB) に設定されています。これは、次のコマンドを使用して確認できます。

```bash
$ sysctl net.core.rmem_max
net.core.rmem_max = 212992
```

DogStatsD ソケットバッファの最大サイズを 25 MiB に設定するには、次を実行します:

```bash
sysctl -w net.core.rmem_max=26214400
```

この変更を永続化するには、`/etc/sysctl.conf` に次の設定を追加します:

```conf
net.core.rmem_max = 26214400
```

次に、`datadog.yaml` で Agent の `dogstatsd_so_rcvbuf` 設定オプションを同じ数値に設定します:

```yaml
dogstatsd_so_rcvbuf: 26214400
```

Kubernetes で Agent または DogStatsD をデプロイしている場合は、[Kubernetes での sysctl に関する注記][5]セクションを参照してください。

### UDS (Unix ドメインソケット) 経由 {#over-uds-unix-domain-socket}

#### Linux {#linux-1}

UDS ソケットの場合、読み取り側が書き込み側よりも遅いと、Linux は内部でデータグラムをキューにバッファリングします。このキューのサイズは、Linux がソケットごとにバッファリングするデータグラムの最大数を表します。この値は、次のコマンドで確認できます:

```bash
sysctl net.unix.max_dgram_qlen
```

値が < 512 の場合は、次のコマンドを使用して 512 以上に増やすことができます:

```bash
sysctl -w net.unix.max_dgram_qlen=512
```

この変更を永続化するには、`/etc/sysctl.conf` に次の設定を追加します:

```conf
net.unix.max_dgram_qlen = 512
```

同様に、`net.core.wmem_max` を 4 MiB に増やすことで、
クライアントの書き込みパフォーマンスを向上させることができます:

```conf
net.core.wmem_max = 4194304
```

次に、`datadog.yaml` で Agent の `dogstatsd_so_rcvbuf` 設定オプションを同じ数値に設定します:

```yaml
dogstatsd_so_rcvbuf: 4194304
```

#### Kubernetes における sysctl に関する注記 {#note-on-sysctl-in-kubernetes}

Kubernetes を使用して Agent や DogStatsD をデプロイし、前述の sysctl を設定する場合は、コンテナごとに値を設定します。`net.*` sysctl が名前空間化されている場合は、ポッドごとに設定できます。Kubernetes のドキュメント「[Kubernetes クラスターでの sysctl の使用][6]」を参照してください。

## 適切なパケットサイズの確保{#ensure-proper-packet-sizes}

Datadog Agent の DogStatsD サーバーに適切なサイズのパケットを送信して、余分な CPU 使用を避けます。公式 DogStatsD クライアントの最新バージョンは、パフォーマンスに最適なサイズのパケットを送信します。

最新の Datadog DogStatsD クライアントのいずれかを使用している場合は、このセクションをスキップできます。

送信されるパケットが小さすぎる場合、Datadog Agent は複数のパケットをまとめて、パイプラインの後段でバッチ処理します。公式 DogStatsD クライアントはメトリクスをグループ化し、パケットあたりのメトリクス数を最適化できます。

DogStatsD クライアントが `dogstatsd_buffer_size` と同じサイズのパケットを送信すると、Datadog Agent は最も効率よく動作します。パケットはバッファサイズを超えてはいけません。超えると、Agent はメトリクスを破損させずにパケット全体をバッファに読み込むことができません。DogStatsD クライアントの対応する設定フィールドを使用します。

<div class="alert alert-info">
  <strong>UDP に関する注記</strong>: UDP パケットは通常 Ethernet 層と IP 層を経由するため、パケットサイズをネットワーク上の 1 つの Ethernet フレームより小さくすると、IP パケットの断片化を回避できます。多くの場合、IPv4 ネットワークの MTU (最大転送単位) は 1500 バイトに設定されているため、この場合は送信パケットのサイズを 1472 バイトに制限する必要があります。
</div>

<div class="alert alert-info">
  <strong>UDS に関する注記</strong>: パフォーマンスを最大限に高めるには、UDS パケットサイズを 8192 バイトにする必要があります。
</div>

## Agent の最大メモリ使用量の制限 {#limit-the-maximum-memory-usage-of-the-agent}

Agent は DogStatsD クライアントから送信されるメトリクスのバーストを吸収しようとしますが、そのためにはメモリが必要です。短時間で使用したメモリがすぐに OS に解放されるとしても、メモリ使用量は一時的に急増するため、メモリ使用量の制限によってポッドやコンテナが退避される可能性があるコンテナ環境では問題になることがあります。

アプリケーションからメトリクスをバースト的に送信しないでください。これにより、Datadog Agent が最大メモリ使用量に達するのを防げます。

最大メモリ使用量を制限するために検討すべきもう一つの点は、バッファリングを削減することです。Agent 内の DogStatsD サーバーのメインバッファは `dogstatsd_queue_size` フィールドで設定できます (Datadog Agent 6.1.0 以降)。デフォルト値の `1024` では、最大メモリ使用量は約 768 MB になります。

<div class="alert alert-danger">
  <strong>注</strong>: バッファサイズを小さくすると、パケットドロップ数が増加する可能性があります。
</div>

この例では、DogStatsD の最大メモリ使用量を約 384 MB に削減します:

```yaml
dogstatsd_queue_size: 512
```

アプリケーションからのメトリクスのバーストを検出するのに役立つ、バースト検出に関する次のセクションを参照してください。

## メトリクス処理統計とバースト検出の有効化 {#enable-metrics-processing-stats-and-burst-detection}

DogStatsD には、どのメトリクスが最も多く処理されているかを確認できる統計モードがあります。

<div class="alert alert-danger">
  <strong>注</strong>: メトリクス統計モードを有効にすると、DogStatsD のパフォーマンスが低下する可能性があります。
</div>

統計モードを有効にするには、次のいずれかの方法を使用します:

- 設定ファイルで `dogstatsd_metrics_stats_enable` を `true` に設定する
- 環境変数 `DD_DOGSTATSD_METRICS_STATS_ENABLE` を `true` に設定する
- `datadog-agent config set dogstatsd_stats true` コマンドを使用して実行時に有効にするコマンド `datadog-agent config set dogstatsd_stats false` を使用して、実行時に無効にすることができます。

このモードが有効な場合は、コマンド `datadog-agent dogstatsd-stats` を実行します。処理されたメトリクスのリストが、受信したメトリクス数が多い順に返されます。

**注**: [Agent Data Plane][7] が有効な場合、統計モードは常に利用可能であり、有効化する必要はありません。代わりに `agent-data-plane dogstatsd stats` を実行します。

このモードでの実行中は、DogStatsD サーバーのバースト検出メカニズムが作動します。バーストが検出されると、警告ログが出力されます。例:

```text
A burst of metrics has been detected by DogStatSd: here is the last 5 seconds count of metrics: [250 230 93899 233 218]
```

## クライアント側のテレメトリ {#client-side-telemetry}

DogStatsD クライアントは、デフォルトでテレメトリメトリクスを Agent に送信します。これにより、ボトルネックの発生箇所をより調査しやすくなります。各メトリクスには、クライアントの言語とクライアントのバージョンがタグ付けされます。これらのメトリクスはカスタムメトリクスとしてカウントされません。

各クライアントは共通のタグセットを共有します。

| タグ                | 説明                                       | 例                |
| ------------------ | ------------------------------------------------- | ---------------------- |
| `client`           | クライアントの言語                        | `client:py`            |
| `client_version`   | クライアントのバージョン                         | `client_version:1.2.3` |
| `client_transport` | クライアントが使用するトランスポート (`udp` または `uds`) | `client_transport:uds` |

**注**: UDP を使用する場合、クライアントはネットワークエラーを検出できず、対応するメトリクスにはバイトやパケットの損失が反映されません。

{{< programming-lang-wrapper langs="python,ruby,go,java,PHP,.NET" >}}
{{< programming-lang lang="python" >}}

Python クライアントのバージョン `0.34.0` から。

`datadog.dogstatsd.client.metrics`
: **メトリクスタイプ**: カウント<br>
アプリケーションから DogStatsD クライアントに送信された `metrics` の数 (サンプリング前)。

`datadog.dogstatsd.client.events`
: **メトリクスタイプ**: カウント<br>
アプリケーションから DogStatsD クライアントに送信された `events` の数。

`datadog.dogstatsd.client.service_checks`
: **メトリクスタイプ**: カウント<br>
アプリケーションから DogStatsD クライアントに送信された `service_checks` の数。

`datadog.dogstatsd.client.bytes_sent`
: **メトリクスタイプ**: カウント<br>
Agent に正常に送信されたバイト数です。

`datadog.dogstatsd.client.bytes_dropped`
: **メトリクスタイプ**: カウント<br>
DogStatsD クライアントによって破棄されたバイト数です。

`datadog.dogstatsd.client.packets_sent`
: **メトリクスタイプ**: カウント<br>
Agent に正常に送信されたデータグラムの数です。

`datadog.dogstatsd.client.packets_dropped`
: **メトリクスタイプ**: カウント<br>
DogStatsD クライアントによって破棄されたデータグラムの数です。

テレメトリを無効にするには、`disable_telemetry` メソッドを使用します:

```python
statsd.disable_telemetry()
```

クライアント設定の詳細については、[DataDog/datadogpy][1] を参照してください。


[1]: https://github.com/DataDog/datadogpy
{{< /programming-lang >}}
{{< programming-lang lang="ruby" >}}

Ruby クライアントのバージョン `4.6.0` 以降。

`datadog.dogstatsd.client.metrics`
: **メトリクスタイプ**: カウント<br>
アプリケーションから DogStatsD クライアントに送信された `metrics` の数です(サンプリング前)。

`datadog.dogstatsd.client.events`
: **メトリクスタイプ**: カウント<br>
アプリケーションから DogStatsD クライアントに送信された `events` の数です。

`datadog.dogstatsd.client.service_checks`
: **メトリクスタイプ**: カウント<br>
アプリケーションから DogStatsD クライアントに送信された `service_checks` の数です。

`datadog.dogstatsd.client.bytes_sent`
: **メトリクスタイプ**: カウント<br>
Agent に正常に送信されたバイト数です。

`datadog.dogstatsd.client.bytes_dropped`
: **メトリクスタイプ**: カウント<br>
DogStatsD クライアントによって破棄されたバイト数です。

`datadog.dogstatsd.client.packets_sent`
: **メトリクスタイプ**: カウント<br>
Agent に正常に送信されたデータグラムの数です。

`datadog.dogstatsd.client.packets_dropped`
: **メトリクスタイプ**: カウント<br>
DogStatsD クライアントによって破棄されたデータグラムの数です。

テレメトリを無効にするには、`disable_telemetry` パラメータを `true` に設定します:

```ruby
Datadog::Statsd.new('localhost', 8125, disable_telemetry: true)
```

クライアント設定の詳細については、[DataDog/dogstatsd-ruby][1] を参照してください。


[1]: https://github.com/DataDog/dogstatsd-ruby
{{< /programming-lang >}}
{{< programming-lang lang="go" >}}

Go クライアントのバージョン `3.4.0` 以降。

`datadog.dogstatsd.client.metrics`
: **メトリクスタイプ**: カウント<br>
アプリケーションから DogStatsD クライアントに送信された `metrics` の数です(サンプリングおよび集計前)。

`datadog.dogstatsd.client.metrics_by_type`
: **メトリクスタイプ**: カウント<br>
サンプリングおよび集計前に DogStatsD クライアントによって送信された `metrics` の数で、メトリクスタイプ(`gauge`、
`set`、`count`、`timing`、`histogram`、または `distribution`)でタグ付けされています。Go クライアントの v5.0.0 以降。

`datadog.dogstatsd.client.events`
: **メトリクスタイプ**: カウント<br>
アプリケーションから DogStatsD クライアントに送信された `events` の数です。

`datadog.dogstatsd.client.service_checks`
: **メトリクスタイプ**: カウント<br>
アプリケーションから DogStatsD クライアントに送信された `service_checks` の数です。

`datadog.dogstatsd.client.bytes_sent`
: **メトリクスタイプ**: カウント<br>
Agent に正常に送信されたバイト数です。

`datadog.dogstatsd.client.bytes_dropped`
: **メトリクスタイプ**: カウント<br>
DogStatsD クライアントによって破棄されたバイト数です(これには `datadog.dogstatsd.client.bytes_dropped_queue` および
`datadog.dogstatsd.client.bytes_dropped_writer`).

`datadog.dogstatsd.client.bytes_dropped_queue`
: **メトリクスタイプ**: カウント<br>
DogStatsD クライアントのキューがいっぱいになったために破棄されたバイト数です。

`datadog.dogstatsd.client.bytes_dropped_writer`
: **メトリクスタイプ**: カウント<br>
ネットワークのタイムアウトまたはエラーによって Datadog への書き込みに失敗したために破棄されたバイト数です。

`datadog.dogstatsd.client.packets_sent`
: **メトリクスタイプ**: カウント<br>
Agent に正常に送信されたデータグラムの数です。

`datadog.dogstatsd.client.packets_dropped`
: **メトリクスタイプ**: カウント<br>
DogStatsD クライアントによって破棄されたデータグラムの数です(これには `datadog.dogstatsd.client.packets_dropped_queue`
および `datadog.dogstatsd.client.packets_dropped_writer` が含まれます)。

`datadog.dogstatsd.client.packets_dropped_queue`
: **メトリクスタイプ**: カウント<br>
DogStatsD クライアントのキューがいっぱいになったために破棄されたデータグラムの数です。

`datadog.dogstatsd.client.packets_dropped_writer`
: **メトリクスタイプ**: カウント<br>
ネットワークのタイムアウトまたはエラーによって Datadog への書き込みに失敗したために破棄されたデータグラムの数です。

`datadog.dogstatsd.client.metric_dropped_on_receive`
: **メトリクスタイプ**: カウント<br>
内部受信チャネルがいっぱいになったために破棄されたメトリクスの数です(`WithChannelMode()` を使用している場合)。開始:
Go クライアントの v3.6.0 以降(`WithChannelMode()` が有効な場合)。

`datadog.dogstatsd.client.aggregated_context`
: **メトリクスタイプ**: カウント<br>
クライアント側の集計が有効な場合にクライアントがフラッシュしたコンテキストの総数です。Go
クライアントの v5.0.0 以降。このメトリクスは、集計が有効な場合(デフォルト)にのみ報告されます。

`datadog.dogstatsd.client.aggregated_context_by_type`
: **メトリクスタイプ**: カウント<br>
クライアント側の集計が有効な場合にクライアントがフラッシュしたコンテキストの総数で、メトリクスタイプ別にタグ付けされています
(`gauge`、`set`、`count`、`timing`、`histogram`、または `distribution`)。Go クライアントの v5.0.0 以降。このメトリクスは、
集計が有効な場合(デフォルト)にのみ報告されます。

テレメトリを無効にするには、`WithoutTelemetry` 設定を使用します:

```go
statsd, err: = statsd.New("127.0.0.1:8125", statsd.WithoutTelemetry())
```

クライアント設定の詳細については、[DataDog/datadog-go][1] を参照してください。


[1]: https://github.com/DataDog/datadog-go
{{< /programming-lang >}}
{{< programming-lang lang="java" >}}

Java クライアントのバージョン `2.10.0` 以降。

`datadog.dogstatsd.client.metrics`
: **メトリクスタイプ**: カウント<br>
アプリケーションから DogStatsD クライアントに送信された `metrics` の数です(サンプリング前)。

`datadog.dogstatsd.client.events`
: **メトリクスタイプ**: カウント<br>
アプリケーションから DogStatsD クライアントに送信された `events` の数です。

`datadog.dogstatsd.client.service_checks`
: **メトリクスタイプ**: カウント<br>
アプリケーションから DogStatsD クライアントに送信された `service_checks` の数です。

`datadog.dogstatsd.client.bytes_sent`
: **メトリクスタイプ**: カウント<br>
Agent に正常に送信されたバイト数です。

`datadog.dogstatsd.client.bytes_dropped`
: **メトリクスタイプ**: カウント<br>
DogStatsD クライアントによって破棄されたバイト数です。

`datadog.dogstatsd.client.packets_sent`
: **メトリクスタイプ**: カウント<br>
Agent に正常に送信されたデータグラムの数です。

`datadog.dogstatsd.client.packets_dropped`
: **メトリクスタイプ**: カウント<br>
DogStatsD クライアントによって破棄されたデータグラムの数です。

`datadog.dogstatsd.client.packets_dropped_queue`
: **メトリクスタイプ**: カウント<br>
DogStatsD クライアントのキューがいっぱいになったために破棄されたデータグラムの数です。

`datadog.dogstatsd.client.aggregated_context`
: **メトリクスタイプ**: カウント<br>
クライアント側の集計が有効な場合に集計されるコンテキストの数です。バージョン `v2.11.0` 以降。

`datadog.dogstatsd.client.aggregated_context_by_type`
: **メトリクスタイプ**: カウント<br>
クライアント側の集計が有効な場合にタイプ別に集計されるコンテキストの数です。バージョン `v2.13.0` 以降。このメトリックは `v3.0.0` からデフォルトで有効になりますが、`v2.13.0` には `enableDevMode(true)` が必要です。このメトリックは `metrics_type` によってタグ付けされます。

`datadog.dogstatsd.client.metrics_by_type`
: **メトリックタイプ**: カウント<br>
アプリケーションから DogStatsD クライアントに送信された、タイプ別にタグ付けされたメトリックの数 (サンプリング前)。`enableDevMode(true)` を使用する場合はバージョン `v2.13.0` 以降、デフォルトでは `v3.0.0` 以降。このメトリックは `metrics_type` によってタグ付けされます。

テレメトリを無効にするには、`enableTelemetry(false)` ビルダーオプションを使用します:

```java
StatsDClient client = new NonBlockingStatsDClientBuilder()
.hostname("localhost")
.port(8125)
.enableTelemetry(false)
.build();
```

クライアント設定の詳細については、[DataDog/java-dogstatsd-client][1] を参照してください。


[1]: https://github.com/DataDog/java-dogstatsd-client
{{< /programming-lang >}}
{{< programming-lang lang="PHP" >}}

PHP (PHP: Hypertext Preprocessor) クライアントのバージョン `1.5.0` 以降、テレメトリは
`BatchedDogStatsd` クライアントではデフォルトで有効になり、
`DogStatsd` クライアントではデフォルトで無効になります。

`datadog.dogstatsd.client.metrics`
: **メトリックタイプ**: カウント<br>
アプリケーションから DogStatsD クライアントに送信された `metrics` の数 (サンプリング前)。

`datadog.dogstatsd.client.events`
: **メトリックタイプ**: カウント<br>
アプリケーションから DogStatsD クライアントに送信された `events` の数。

`datadog.dogstatsd.client.service_checks`
: **メトリックタイプ**: カウント<br>
アプリケーションから DogStatsD クライアントに送信された `service_checks` の数。

`datadog.dogstatsd.client.bytes_sent`
: **メトリックタイプ**: カウント<br>
Agent に正常に送信されたバイト数です。

`datadog.dogstatsd.client.bytes_dropped`
: **メトリックタイプ**: カウント<br>
DogStatsD クライアントによって破棄されたバイト数です。

`datadog.dogstatsd.client.packets_sent`
: **メトリックタイプ**: カウント<br>
Agent に正常に送信されたデータグラムの数です。

`datadog.dogstatsd.client.packets_dropped`
: **メトリックタイプ**: カウント<br>
DogStatsD クライアントによって破棄されたデータグラムの数です。

テレメトリを有効または無効にするには、`disable_telemetry` 引数を使用します。注意:
`DogStatsd` クライアントでテレメトリを使用すると、ネットワーク使用量が
大幅に増加します。テレメトリを使用する場合は、`BatchedDogStatsd` を使用します。

`DogStatsd` クライアントで有効にするには:

```php
use DataDog\DogStatsd;

$statsd = new DogStatsd(
array('host' => '127.0.0.1',
'port' => 8125,
'disable_telemetry' => false,
)
);
```

`BatchedDogStatsd` クライアントでテレメトリを無効にするには:

```php
use DataDog\BatchedDogStatsd;

$statsd = new BatchedDogStatsd(
array('host' => '127.0.0.1',
'port' => 8125,
'disable_telemetry' => true,
)
);
```

クライアント設定の詳細については、[DataDog/php-datadogstatsd][1] を参照してください。

[1]: https://github.com/DataDog/php-datadogstatsd
{{< /programming-lang >}}
{{< programming-lang lang=".NET" >}}

.NET クライアントのバージョン `5.0.0` 以降。

`datadog.dogstatsd.client.metrics`
: **メトリックタイプ**: カウント<br>
アプリケーションから DogStatsD クライアントに送信された `metrics` の数 (サンプリング前)。

`datadog.dogstatsd.client.events`
: **メトリックタイプ**: カウント<br>
アプリケーションから DogStatsD クライアントに送信された `events` の数。

`datadog.dogstatsd.client.service_checks`
: **メトリックタイプ**: カウント<br>
アプリケーションから DogStatsD クライアントに送信された `service_checks` の数。

`datadog.dogstatsd.client.bytes_sent`
: **メトリックタイプ**: カウント<br>
Agent に正常に送信されたバイト数。

`datadog.dogstatsd.client.bytes_dropped`
: **メトリックタイプ**: カウント<br>
DogStatsD クライアントによって破棄されたバイト数。

`datadog.dogstatsd.client.packets_sent`
: **メトリックタイプ**: カウント<br>
Agent に正常に送信されたデータグラム数。

`datadog.dogstatsd.client.packets_dropped`
: **メトリックタイプ**: カウント<br>
DogStatsD クライアントによって破棄されたデータグラム数。

`datadog.dogstatsd.client.packets_dropped_queue`
: **メトリックタイプ**: カウント<br>
DogStatsD クライアントのキューがいっぱいになったために破棄されたデータグラム数。

`datadog.dogstatsd.client.aggregated_context_by_type`
: **メトリックタイプ**: カウント<br>
クライアント側の集計が有効な場合に、タイプ別に集計されたコンテキストの数。バージョン `7.0.0` 以降。

テレメトリを無効にするには、`null` で `TelemetryFlushInterval` を設定します:

```csharp
var dogstatsdConfig = new StatsdConfig
{
    StatsdServerName = "127.0.0.1",
    StatsdPort = 8125,
};

// Disable Telemetry
dogstatsdConfig.Advanced.TelemetryFlushInterval = null;
```

クライアント設定の詳細については、[DataDog/dogstatsd-csharp-client][1] を参照してください。



[1]: https://github.com/DataDog/dogstatsd-csharp-client
{{< /programming-lang >}}
{{< /programming-lang-wrapper >}}

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/agent/
[2]: /ja/extend/dogstatsd/unix_socket/
[3]: /ja/extend/dogstatsd/#code
[4]: /ja/metrics/custom_metrics/dogstatsd_metrics_submission/#sample-rates
[5]: /ja/extend/dogstatsd/high_throughput/#note-on-sysctl-in-kubernetes
[6]: https://kubernetes.io/docs/tasks/administer-cluster/sysctl-cluster/
[7]: /ja/agent/configuration/agent-data-plane/#run-dogstatsd-debug-commands