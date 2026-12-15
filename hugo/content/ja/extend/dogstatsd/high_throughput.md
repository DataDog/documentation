---
aliases:
- /ja/developers/dogstatsd/high_throughput/
description: 高スループットに向けた DogStatsD の最適化
further_reading:
- link: extend/dogstatsd
  tag: ドキュメント
  text: DogStatsD の概要
- link: extend/libraries
  tag: ドキュメント
  text: 公式およびコミュニティ作成の API と DogStatsD クライアントライブラリ
title: 大量のメトリクスの送信
---
DogStatsD は、アプリケーションから生成されたメトリクスを、トランスポートプロトコルを介して [Agent][1] に送信することで機能します。このプロトコルには、UDP (ユーザーデータグラムプロトコル) または [UDS (Unix Domain Socket)][2] を使用できます。

DogStatsD を使用して単一の Agent に大量のメトリクスを送信する場合、適切な対策を講じないと、一般的に次のような症状が発生します。

- Agent の CPU 使用率が高い
- データグラム / メトリクスのドロップ
- DogStatsD クライアントライブラリ (UDS) がエラーを返す

多くの場合、以下に説明する設定オプションを調整することで、これらの症状を軽減できます。

<div class="alert alert-info">
<a href="/agent/configuration/agent-data-plane/">Agent Data Plane</a> は、大量のカスタムメトリクスを扱うワークロードを、CPU とメモリをより効率的に使用して処理するためのプレビュー機能です。このプレビュー機能は、<a href="/agent/configuration/agent-data-plane/#enable-the-agent-data-plane">Agent 設定</a>で有効にできます。
</div>

## 一般的なヒント {#general-tips}

### Datadog 公式クライアントの使用 {#use-datadog-official-clients}

Datadog では、すべての主要なプログラミング言語において、[公式 DogStatsD クライアント][3] の最新バージョンを使用することを推奨しています。

### クライアントでのバッファリングの有効化 {#enable-buffering-on-your-client}

一部の StatsD および DogStatsD クライアントは、デフォルトでデータグラムごとに 1 つのメトリクスを送信します。これにより、クライアント、オペレーティングシステム、および Agent にかなりのオーバーヘッドが生じます。クライアントが 1 つのデータグラムで複数のメトリクスをバッファリングすることをサポートしている場合、このオプションを有効にすると顕著な改善が見られます。

<div class="alert alert-info">
  バッファリングをサポートするコミュニティ提供の DogStatsD クライアントを使用している場合は、Agent 側のデータグラムごとのバッファサイズ (デフォルトは 8 KB で、Agent で設定可能 <code>dogstatsd_buffer_size</code>) とネットワーク / OS の最大データグラムサイズを超えないよう、データグラムの最大サイズを設定します。
</div>

[公式にサポートされている DogStatsD クライアント][3] の例をいくつか紹介します。

{{< programming-lang-wrapper langs="go,python,ruby,java,.NET,PHP" >}}
{{< programming-lang lang="go" >}}

デフォルトでは、Datadog の公式 Golang ライブラリ [DataDog/datadog-go][1] はバッファリングを使用します。各パケットのサイズとメッセージ数は、`UDS` と `UDP` で異なるデフォルト値を使用します。クライアント設定の詳細については、[DataDog/datadog-go][1] を参照してください。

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

Datadog の公式 Python ライブラリ [datadogpy][1] を使用した以下の例では、メトリクスを最小限のパケット数で送信する、バッファリングされた DogStatsD クライアントを使用します。バッファリングを使用すると、パケットサイズの上限に達したとき、および 300 ms ごと (設定可能) に自動的にフラッシュされます。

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
  デフォルトでは、Python の DogStatsD クライアントインスタンス ( <code>statsd</code> グローバルインスタンスを含む) は、プロセス間で共有できませんが、スレッドセーフです。このため、親プロセスと各子プロセスはそれぞれ独自のクライアントインスタンスを作成するか、バッファリングを明示的に無効にするために <code>disable_buffering</code> を <code>True</code>に設定する必要があります。詳細については、<a href="https://datadogpy.readthedocs.io/en/latest/#datadog-dogstatsd">datadog.dogstatsd</a>のドキュメントを参照してください。
</div>


[1]: https://github.com/DataDog/datadogpy
{{< /programming-lang >}}
{{< programming-lang lang="ruby" >}}

Datadog の公式 Ruby ライブラリ [dogstatsd-ruby][1] を使用した以下の例では、フラッシュがトリガーされるとメトリクスを 1 つのパケットで送信する、バッファリングされた DogStatsD クライアントインスタンスを作成します: 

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


Datadog の公式 Java ライブラリ [java-dogstatsd-client][1] を使用した以下の例では、最大パケットサイズが 1500 バイトの、バッファリングされた DogStatsD クライアントインスタンスを作成します。つまり、このクライアントインスタンスから送信されるすべてのメトリクスはバッファリングされ、パケット長が最大 `1500` のパケットで送信されます: 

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
Datadog の公式 C# ライブラリ [dogstatsd-csharp-client][1] を使用した以下の例では、トランスポートとして UDP を使用する DogStatsD クライアントを作成します: 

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

Datadog の公式 PHP ライブラリ [php-datadogstatsd][1] を使用した以下の例では、ブロックが完了するとメトリクスを 1 つのパケットで送信する、バッファリングされた DogStatsD クライアントインスタンスを作成します: 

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

### メトリクスのサンプリング {#sample-your-metrics}

クライアントにサンプルレート値を設定することで、DogStatsD クライアントから Agent へのトラフィックを削減できます。例えば、`0.5` のサンプルレートは、送信される UDP パケットの数を半分にします。この方法にはトレードオフがあります。トラフィックは減少しますが、精度と粒度がわずかに低下します。

詳細およびコード例については、[DogStatsD の「サンプルレート」パラメーターの解説][4]を参照してください。

### UDS (Unix Domain Socket) 経由での DogStatsD の使用 {#use-dogstatsd-over-uds-unix-domain-socket}

UDS は、[DogStatsD ペイロードを転送][2]するために使用されるプロセス間通信プロトコルです。UDP と比較してオーバーヘッドが少なく、システムにおける DogStatsD の全体的なフットプリントを削減します。

### クライアント側集計 {#client-side-aggregation}

クライアントライブラリはクライアント側でメトリクスを集計できるため、Datadog Agent に送信する必要があるメッセージ数が減り、IO パフォーマンスとスループットが向上します。

{{< programming-lang-wrapper langs="go,java,.NET" >}}
{{< programming-lang lang="go" >}}

クライアント側集計は、v5.0.0 以降の Go クライアントでのみ利用可能です。

詳細については、[クライアント側集計][1]を参照してください。

[1]: https://github.com/DataDog/datadog-go#client-side-aggregation
{{< /programming-lang >}}
{{< programming-lang lang="java" >}}

クライアント側集計は、java-dogstatsd-client バージョン 2.11.0 以降で利用可能であり、バージョン 3.0.0 以降ではデフォルトで有効になっています。

```java
StatsDClient Statsd = new NonBlockingStatsDClientBuilder()
    // regular setup
    .enableAggregation(true)
    .build();
```

クライアント側集計は、ゲージ、カウンター、セットで利用可能です。

詳細については、[クライアント側集計][1]を参照してください。

[1]: https://github.com/DataDog/java-dogstatsd-client#aggregation
{{< /programming-lang >}}

{{< programming-lang lang=".NET" >}}

クライアント側集計は、DogStatsD C# クライアント v7.0.0 以降で利用可能であり、デフォルトで有効になっています。クライアント側集計は、ゲージ、カウンター、およびセットで利用可能です。

```csharp
var dogstatsdConfig = new StatsdConfig
{
    StatsdServerName = "127.0.0.1",
    StatsdPort = 8125,
    ClientSideAggregation = new ClientSideAggregationConfig()
};
```


詳細については、[DogStatsD for C# のリポジトリ][1]を参照してください。

[1]: https://github.com/DataDog/dogstatsd-csharp-client#client-side-aggregation
{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

### パケットのドロップを抑えるための複数のメトリクス処理パイプラインの実行 {#run-multiple-metrics-processing-pipelines-to-limit-packet-drops}

DogStatsD サーバーが UDS を使用しており、高スループット時にパケットがドロップされる場合、サーバーがより多くの CPU を使用するように設定することで、処理速度が向上し、パケットのドロップが減少する可能性があります。

クライアントのテレメトリでパケットのドロップが確認され、使用可能な CPU またはコアがあってもサーバーが 2 CPU または 2 コアを超えて使用していない場合は、DogStatsD サーバーの設定を変更することもできます。

パケットのドロップを減らすには: 

1. クライアントのキューサイズを `8192` に増やします。詳細については、クライアントライブラリの設定を参照してください。ドロップ数が減少し、アプリケーションの RAM 使用量が増加する可能性があります。
2. さらに、Datadog Agent の設定で `dogstatsd_pipeline_autoadjust: true` 機能を有効にすることもできます。Agent は複数のコアを使用してカスタムメトリクスを処理するため、CPU 使用率が高くなる可能性がありますが、パケットのドロップは減少します。

## オペレーティングシステムのカーネルバッファ {#operating-system-kernel-buffers}

ほとんどのオペレーティングシステムは、メトリクスを含む着信 UDP および UDS データグラムを、最大サイズが設定されたバッファに追加します。バッファが最大サイズに達すると、メトリクスを含むデータグラムがドロップされ始めます。値を調整して、Agent が着信メトリクスを処理するための時間を増やすことができます: 

### UDP (User Datagram Protocol) 経由 {#over-udp-user-datagram-protocol}

#### Linux {#linux}

ほとんどの Linux ディストリビューションでは、カーネルバッファの最大サイズはデフォルトで `212992` (208 KiB) に設定されています。これは、次のコマンドを使用して確認できます:

```bash
$ sysctl net.core.rmem_max
net.core.rmem_max = 212992
```

DogStatsD ソケットバッファの最大サイズを 25MiB に設定するには、次のコマンドを実行します:

```bash
sysctl -w net.core.rmem_max=26214400
```

この変更を永続的にするには、次の設定を `/etc/sysctl.conf` に追加します:

```conf
net.core.rmem_max = 26214400
```

次に、`datadog.yaml` で Agent の `dogstatsd_so_rcvbuf` 設定オプションを同じ数値に設定します:

```yaml
dogstatsd_so_rcvbuf: 26214400
```

Kubernetes で Agent または DogStatsD をデプロイする場合は、[Kubernetes での sysctl に関する注記][5]セクションを参照します。

### UDS (Unix Domain Socket) 経由 {#over-uds-unix-domain-socket}

#### Linux {#linux-1}

UDS ソケットの場合、読み取り側が書き込み側よりも遅いと、Linux は内部的にデータグラムをキューにバッファリングします。このキューのサイズは、Linux がソケットごとにバッファリングするデータグラムの最大数を表します。この値は、次のコマンドで照会できます:

```bash
sysctl net.unix.max_dgram_qlen
```

値が < 512 の場合は、次のコマンドを使用して 512 以上に増やすことができます:

```bash
sysctl -w net.unix.max_dgram_qlen=512
```

この変更を永続的にするには、次の設定を `/etc/sysctl.conf` に追加します:

```conf
net.unix.max_dgram_qlen = 512
```

同様に、`net.core.wmem_max` を 4MiB に増やすことで、
クライアントの書き込みパフォーマンスを向上できます:

```conf
net.core.wmem_max = 4194304
```

次に、`datadog.yaml` で Agent の `dogstatsd_so_rcvbuf` 設定オプションを同じ数値に設定します:

```yaml
dogstatsd_so_rcvbuf: 4194304
```

#### Kubernetes での sysctl に関する注記 {#note-on-sysctl-in-kubernetes}

Kubernetes を使用して Agent または DogStatsD、あるいはその両方をデプロイし、前述の sysctl を設定する場合は、コンテナごとに値を設定します。`net.*` sysctl が名前空間化されている場合は、ポッドごとに設定できます。[Kubernetes クラスターでの sysctl の使用][6]に関する Kubernetes ドキュメントを参照します。

## 適切なパケットサイズの確保 {#ensure-proper-packet-sizes}

Datadog Agent の DogStatsD サーバーに適切なサイズのパケットを送信することで、余分な CPU 使用を避けます。公式 DogStatsD クライアントの最新バージョンは、パフォーマンスのために最適化されたサイズのパケットを送信します。

最新の Datadog DogStatsD クライアントのいずれかを使用している場合は、このセクションをスキップできます。

送信されるパケットが小さすぎる場合、Datadog Agent はそれらをまとめて、パイプラインの後半でバッチ処理します。公式 DogStatsD クライアントは、パケットあたりのメトリクス数が最適になるよう、メトリクスをグループ化できます。

DogStatsD クライアントが `dogstatsd_buffer_size` のサイズのパケットを送信すると、Datadog Agent は最も効率的に動作します。パケットはバッファサイズを超えてはなりません。超えると、メトリクスを不正な形式にすることなく Agent がパケット全体をバッファに読み込むことができなくなります。DogStatsD クライアントの対応する設定フィールドを使用します。

<div class="alert alert-info">
  <strong>UDP に関する注記</strong>: UDP パケットは通常イーサネット層と IP 層を経由するため、パケットサイズをネットワーク上の単一のイーサネットフレームより小さい値に制限することで、IP パケットの断片化を回避できます。ほとんどの場合、IPv4 ネットワークの MTU (最大転送単位)は 1500 バイトに設定されているため、この場合、送信するパケットのサイズは 1472 バイト以下に制限する必要があります。
</div>

<div class="alert alert-info">
  <strong>UDS に関する注記</strong>: 最高のパフォーマンスを得るには、UDS パケットサイズを 8192 バイトにする必要があります。
</div>

## Agent の最大メモリ使用量の制限 {#limit-the-maximum-memory-usage-of-the-agent}

Agent は DogStatsD クライアントから送信されるメトリクスのバーストを吸収しようとしますが、そのためにはメモリを使用する必要があります。たとえ短時間でメモリがすぐに OS に返されるとしても、メモリ使用量は急増します。メモリ使用量に制限があるコンテナ環境では、これが原因でポッドやコンテナが退避される可能性があります。

アプリケーションでメトリクスをバースト的に送信することを避けます。これにより、Datadog Agent が最大メモリ使用量に達するのを防げます。

最大メモリ使用量を制限するために検討すべきもう一つの点は、バッファリングを減らすことです。Agent 内の DogStatsD サーバーのメインバッファは `dogstatsd_queue_size` フィールドで設定可能で (Datadog Agent 6.1.0 以降)、デフォルト値の `1024` では最大メモリ使用量が約 768 MB になります。

<div class="alert alert-danger">
  <strong>注</strong>: バッファサイズを小さくすると、パケットドロップの数が増加する可能性があります。
</div>

この例では、DogStatsD の最大メモリ使用量を約 384 MB に減らします:

```yaml
dogstatsd_queue_size: 512
```

アプリケーションからのメトリクスのバーストを検出するのに役立つ、バースト検出に関する次のセクションを参照します。

## メトリクス処理統計とバースト検出の有効化 {#enable-metrics-processing-stats-and-burst-detection}

DogStatsD には、どのメトリクスが最も多く処理されているかを確認できる統計モードがあります。

<div class="alert alert-danger">
  <strong>注</strong>: メトリクス統計モードを有効にすると、DogStatsD のパフォーマンスが低下する可能性があります。
</div>

統計モードを有効にするには、以下のいずれかの方法をとります:

- 設定ファイルで `dogstatsd_stats_enable` を `true` に設定します
- 環境変数 `DD_DOGSTATSD_STATS_ENABLE` を `true` に設定します
- `datadog-agent config set dogstatsd_stats true` コマンドを使用して、実行時に有効にします。コマンド `datadog-agent config set dogstatsd_stats false` を使用して、実行時に無効にすることができます。

コマンド `datadog-agent dogstatsd-stats` を実行すると、このモードが有効になります。処理されたメトリクスのリストが、受信したメトリクス数が多い順に返されます。

**注**: [Agent Data Plane][7] が有効な場合、統計モードは常に利用可能であり、有効にする必要はありません。代わりに `agent-data-plane dogstatsd stats` を実行します。

このモードで動作している間、DogStatsD サーバーではバースト検出機能が動作します。バーストが検出されると、警告ログが出力されます。例:

```text
A burst of metrics has been detected by DogStatSd: here is the last 5 seconds count of metrics: [250 230 93899 233 218]
```

## クライアント側テレメトリ {#client-side-telemetry}

DogStatsD クライアントは、デフォルトでテレメトリメトリクスを Agent に送信します。これにより、ボトルネックの発生箇所を特定し、問題を調査しやすくなります。各メトリクスには、クライアントの言語とクライアントのバージョンがタグ付けされます。これらのメトリクスはカスタムメトリクスとしてカウントされません。

各クライアントは共通のタグセットを共有します。

| タグ                | 説明                                       | 例                |
| ------------------ | ------------------------------------------------- | ---------------------- |
| `client`           | クライアントの言語                        | `client:py`            |
| `client_version`   | クライアントのバージョン                         | `client_version:1.2.3` |
| `client_transport` | クライアントが使用するトランスポート (`udp` または `uds`) | `client_transport:uds` |

**注**: UDP を使用する場合、クライアントはネットワークエラーを検出できず、対応するメトリクスにはバイトやパケットの損失は反映されません。

{{< programming-lang-wrapper langs="python,ruby,go,java,PHP,.NET" >}}
{{< programming-lang lang="python" >}}

Python クライアントのバージョン `0.34.0` 以降。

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
Agent に正常に送信されたバイト数。

`datadog.dogstatsd.client.bytes_dropped`
: **メトリクスタイプ**: カウント<br>
DogStatsD クライアントによってドロップされたバイト数。

`datadog.dogstatsd.client.packets_sent`
: **メトリクスタイプ**: カウント<br>
Agent に正常に送信されたデータグラムの数。

`datadog.dogstatsd.client.packets_dropped`
: **メトリクスタイプ**: カウント<br>
DogStatsD クライアントによってドロップされたデータグラムの数。

テレメトリを無効にするには、`disable_telemetry` メソッドを使用します: 

```python
statsd.disable_telemetry()
```

クライアント設定の詳細については、[DataDog/datadogpy][1] を参照します。


[1]: https://github.com/DataDog/datadogpy
{{< /programming-lang >}}
{{< programming-lang lang="ruby" >}}

Ruby クライアントのバージョン `4.6.0` 以降。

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
Agent に正常に送信されたバイト数。

`datadog.dogstatsd.client.bytes_dropped`
: **メトリクスタイプ**: カウント<br>
DogStatsD クライアントによってドロップされたバイト数。

`datadog.dogstatsd.client.packets_sent`
: **メトリクスタイプ**: カウント<br>
Agent に正常に送信されたデータグラムの数。

`datadog.dogstatsd.client.packets_dropped`
: **メトリクスタイプ**: カウント<br>
DogStatsD クライアントによってドロップされたデータグラムの数。

テレメトリを無効にするには、`disable_telemetry` パラメータを `true` に設定します: 

```ruby
Datadog::Statsd.new('localhost', 8125, disable_telemetry: true)
```

クライアント設定の詳細については、[DataDog/dogstatsd-ruby][1] を参照します。


[1]: https://github.com/DataDog/dogstatsd-ruby
{{< /programming-lang >}}
{{< programming-lang lang="go" >}}

Go クライアントのバージョン `3.4.0` 以降。

`datadog.dogstatsd.client.metrics`
: **メトリクスタイプ**: カウント<br>
アプリケーションから DogStatsD クライアントに送信された `metrics` の数 (サンプリングおよび集計前)。

`datadog.dogstatsd.client.metrics_by_type`
: **メトリクスタイプ**: カウント<br>
サンプリングおよび集計前に DogStatsD クライアントが送信した `metrics` の数。メトリクスタイプ (`gauge`、
`set`、`count`、`timing`、`histogram`、または `distribution`) でタグ付けされています。Go クライアントの v5.0.0 以降。

`datadog.dogstatsd.client.events`
: **メトリクスタイプ**: カウント<br>
アプリケーションから DogStatsD クライアントに送信された `events` の数。

`datadog.dogstatsd.client.service_checks`
: **メトリクスタイプ**: カウント<br>
アプリケーションから DogStatsD クライアントに送信された `service_checks` の数。

`datadog.dogstatsd.client.bytes_sent`
: **メトリクスタイプ**: カウント<br>
Agent に正常に送信されたバイト数。

`datadog.dogstatsd.client.bytes_dropped`
: **メトリクスタイプ**: カウント<br>
DogStatsD クライアントによってドロップされたバイト数 (`datadog.dogstatsd.client.bytes_dropped_queue` と
`datadog.dogstatsd.client.bytes_dropped_writer`).

`datadog.dogstatsd.client.bytes_dropped_queue`
: **メトリクスタイプ**: カウント<br>
DogStatsD クライアントのキューがいっぱいになったためにドロップされたバイト数。

`datadog.dogstatsd.client.bytes_dropped_writer`
: **メトリクスタイプ**: カウント<br>
ネットワークのタイムアウトまたはエラーによって Datadog への書き込み中にエラーが発生したためにドロップされたバイト数。

`datadog.dogstatsd.client.packets_sent`
: **メトリクスタイプ**: カウント<br>
Agent に正常に送信されたデータグラムの数。

`datadog.dogstatsd.client.packets_dropped`
: **メトリクスタイプ**: カウント<br>
DogStatsD クライアントによってドロップされたデータグラムの数 (`datadog.dogstatsd.client.packets_dropped_queue`
と `datadog.dogstatsd.client.packets_dropped_writer` を含みます)。

`datadog.dogstatsd.client.packets_dropped_queue`
: **メトリクスタイプ**: カウント<br>
DogStatsD クライアントのキューがいっぱいになったためにドロップされたデータグラムの数。

`datadog.dogstatsd.client.packets_dropped_writer`
: **メトリクスタイプ**: カウント<br>
ネットワークのタイムアウトまたはエラーによって Datadog への書き込み中にエラーが発生したためにドロップされたデータグラムの数。

`datadog.dogstatsd.client.metric_dropped_on_receive`
: **メトリクスタイプ**: カウント<br>
内部受信チャネルがいっぱいのためにドロップされたメトリクスの数 (`WithChannelMode()` を使用する場合)。開始バージョンは
Go クライアントの v3.6.0 (`WithChannelMode()` が有効な場合)。

`datadog.dogstatsd.client.aggregated_context`
: **メトリクスタイプ**: カウント<br>
クライアント側集計が有効な場合にクライアントがフラッシュしたコンテキストの総数。Go
クライアントの v5.0.0 以降。このメトリクスは、集計が有効な場合 (デフォルト) にのみ報告されます。

`datadog.dogstatsd.client.aggregated_context_by_type`
: **メトリクスタイプ**: カウント<br>
クライアント側集計が有効な場合にクライアントがフラッシュしたコンテキストの総数。メトリクスタイプ
(`gauge`、`set`、`count`、`timing`、`histogram`、または `distribution`) でタグ付けされています。Go クライアントの v5.0.0 以降。このメトリクスは、
集計が有効な場合 (デフォルト) にのみ報告されます。

テレメトリを無効にするには、`WithoutTelemetry` 設定を使用します: 

```go
statsd, err: = statsd.New("127.0.0.1:8125", statsd.WithoutTelemetry())
```

クライアント設定の詳細については、[DataDog/datadog-go][1] を参照します。


[1]: https://github.com/DataDog/datadog-go
{{< /programming-lang >}}
{{< programming-lang lang="java" >}}

Java クライアントのバージョン `2.10.0` 以降。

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
Agent に正常に送信されたバイト数。

`datadog.dogstatsd.client.bytes_dropped`
: **メトリクスタイプ**: カウント<br>
DogStatsD クライアントによってドロップされたバイト数。

`datadog.dogstatsd.client.packets_sent`
: **メトリクスタイプ**: カウント<br>
Agent に正常に送信されたデータグラムの数。

`datadog.dogstatsd.client.packets_dropped`
: **メトリクスタイプ**: カウント<br>
DogStatsD クライアントによってドロップされたデータグラムの数。

`datadog.dogstatsd.client.packets_dropped_queue`
: **メトリクスタイプ**: カウント<br>
DogStatsD クライアントのキューがいっぱいになったためにドロップされたデータグラムの数。

`datadog.dogstatsd.client.aggregated_context`
: **メトリクスタイプ**: カウント<br>
クライアント側集計が有効な場合に集計されたコンテキストの数。バージョン `v2.11.0` 以降。

`datadog.dogstatsd.client.aggregated_context_by_type`
: **メトリクスタイプ**: カウント<br>
クライアント側集計が有効な場合にタイプ別に集計されたコンテキストの数。バージョン `v2.13.0` 以降。このメトリクスは `v3.0.0` 以降、デフォルトで有効ですが、`v2.13.0` には `enableDevMode(true)` が必要です。このメトリックは `metrics_type` でタグ付けされます。

`datadog.dogstatsd.client.metrics_by_type`
: **メトリックタイプ**: カウント<br>
アプリケーションから DogStatsD クライアントに送信された、タイプ別にタグ付けされたメトリックの数 (サンプリング前)。`enableDevMode(true)` を使用する場合はバージョン `v2.13.0` 以降、デフォルトでは `v3.0.0` 以降です。このメトリックには `metrics_type` のタグが付けられます。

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

PHP クライアントのバージョン `1.5.0` 以降、テレメトリは
`BatchedDogStatsd` クライアントではデフォルトで有効ですが、
`DogStatsd` クライアントではデフォルトで無効です。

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
DogStatsD クライアントによってドロップされたバイト数。

`datadog.dogstatsd.client.packets_sent`
: **メトリックタイプ**: カウント<br>
Agent に正常に送信されたデータグラムの数。

`datadog.dogstatsd.client.packets_dropped`
: **メトリックタイプ**: カウント<br>
DogStatsD クライアントによってドロップされたデータグラムの数。

テレメトリを有効または無効にするには、`disable_telemetry` 引数を使用します。注意してください。
`DogStatsd` クライアントでテレメトリを使用すると、ネットワーク使用量が
大幅に増加します。テレメトリを使用する場合は、`BatchedDogStatsd` を使用することをお勧めします。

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