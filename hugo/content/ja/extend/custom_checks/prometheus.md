---
aliases:
- /ja/developers/openmetrics/
- /ja/developers/prometheus/
- /ja/developers/custom_checks/prometheus/
further_reading:
- link: /agent/kubernetes/prometheus
  tag: ドキュメント
  text: OpenMetricsチェックの設定
- link: /extend/custom_checks/write_agent_check/
  tag: ドキュメント
  text: カスタムチェックの作成
- link: /extend/integrations/
  tag: ドキュメント
  text: Agent ベースのインテグレーションの概要
title: カスタム OpenMetrics チェック
---
## 概要 {#overview}

このページでは、[Kong][1] からタイミングメトリクスとステータスイベントを収集する簡単なチェックの例を含め、`OpenMetricsBaseCheckV2` インターフェースの高度な使用方法を詳しく説明します。基本的な OpenMetrics チェックの設定の詳細については、[Kubernetes Prometheus および OpenMetrics メトリクス収集][2]を参照してください。

**注**: `OpenMetricsBaseCheckV2` は Agent v`7.26.x`+ で利用でき、Python 3 が必要です。

<div class="alert alert-info">
レガシー実装をお探しか、または <code>OpenMetricsBaseCheck</code> インターフェースのカスタムチェックガイドについては、<a href="https://docs.datadoghq.com/extend/faq/legacy-openmetrics/">カスタムレガシーOpenMetricsチェック</a>をご覧ください。
</div>

## 高度な使用方法: OpenMetrics チェックインターフェース {#advanced-usage-openmetrics-check-interface}

メトリクスの前処理など、汎用チェックより高度な機能が必要な場合は、カスタム `OpenMetricsBaseCheckV2` を作成できます。これは汎用チェックの[ベースクラス][3]であり、Prometheus で公開されているメトリクス、イベント、サービスチェックを収集するための構造とヘルパーを提供します。このクラスに基づくチェックに必要な最小限の構成は次のとおりです: 

- `namespace` と `metrics` のマッピングを使用したデフォルトインスタンスの作成。
- `check()` メソッドの実装、および/または: 
- 処理対象の OpenMetric メトリクスにちなんだ名前のメソッドの作成(`self.prometheus_metric_name` を参照)。

Prometheus メトリクス `kong_upstream_target_health` の値がサービスチェックとして使用されている[Kong インテグレーションの例][4]を参照してください。

## カスタム OpenMetrics チェックの作成 {#writing-a-custom-openmetrics-check}

これは、`OpenMetricsBaseCheckV2` クラスの使用方法を説明するための、Kong チェックを作成する簡単な例です。以下の例は、次の汎用 Openmetrics チェックの機能を再現しています: 

```yaml
instances:
  - openmetrics_endpoint: http://localhost:8001/status/
    namespace: "kong"
    metrics:
      - kong_bandwidth: bandwidth
      - kong_http_consumer_status: http.consumer.status
      - kong_http_status: http.status
      - kong_latency:
          name: latency
          type: counter
      - kong_memory_lua_shared_dict_bytes: memory.lua.shared_dict.bytes
      - kong_memory_lua_shared_dict_total_bytes: memory.lua.shared_dict.total_bytes
      - kong_nginx_http_current_connections: nginx.http.current_connections
      - kong_nginx_stream_current_connections: nginx.stream.current_connections
      - kong_stream_status: stream.status
```

### 構成{#configuration}

<div class="alert alert-danger">
構成ファイルとチェックファイルの名前は一致している必要があります。チェックの名前が次の場合:  <code>mycheck.py</code> 構成ファイルは <em>必ず</em> 次の名前にします:  <code>mycheck.yaml</code>.
</div>

OpenMetrics チェックの構成は、通常の[Agent チェック][5]とほぼ同じです。主な違いは、`check.yaml` ファイルに変数 `openmetrics_endpoint` を含めることです。これは `conf.d/kong.yaml` に記述します: 

```yaml
init_config:

instances:
    # URL of the Prometheus metrics endpoint
  - openmetrics_endpoint: http://localhost:8001/status/
```

### チェックの作成{#writing-the-check}

すべての OpenMetrics チェックは、[`OpenMetricsBaseCheckV2` クラス][6]を継承します: 

```python
from datadog_checks.base import OpenMetricsBaseCheckV2

class KongCheck(OpenMetricsBaseCheckV2):
```

## インテグレーションの名前空間の定義{#define-the-integration-namespace}

`__NAMESPACE__` の値は、このインテグレーションによって収集されるすべてのメトリクスとサービスチェックの名前の先頭に付加されます。

```python
from datadog_checks.base import OpenMetricsBaseCheckV2

class KongCheck(OpenMetricsBaseCheckV2):
    __NAMESPACE__ = "kong"

```

#### メトリクスマッピングの定義{#define-a-metrics-mapping}

[メトリクス][7]マッピングを使用すると、メトリクス名を変更したり、ネイティブのメトリクスタイプを上書きしたりできます。

```python
from datadog_checks.base import OpenMetricsBaseCheckV2

class KongCheck(OpenMetricsBaseCheckV2):
    __NAMESPACE__ = "kong"

    def __init__(self, name, init_config, instances):
        super(KongCheck, self).__init__(name, init_config, instances)

        self.metrics_map =  {
            'kong_bandwidth': 'bandwidth',
            'kong_http_consumer_status': 'http.consumer.status',
            'kong_http_status': 'http.status',
            'kong_latency': {
                'name': 'latency',
                'type': 'counter',
            },
            'kong_memory_lua_shared_dict_bytes': 'memory.lua.shared_dict.bytes',
            'kong_memory_lua_shared_dict_total_bytes': 'memory.lua.shared_dict.total_bytes',
            'kong_nginx_http_current_connections': 'nginx.http.current_connections',
            'kong_nginx_stream_current_connections': 'nginx.stream.current_connections',
            'kong_stream_status': 'stream.status',
        }
```

#### デフォルトインスタンスの定義{#define-a-default-instance}

デフォルトインスタンスは、チェックに使用される基本的な構成です。デフォルトインスタンスでは、`metrics` と `openmetrics_endpoint` を上書きする必要があります。
OpenMetricsBaseCheckV2 の `get_default_config` をデフォルトインスタンスで[上書き][8]します。

```python
from datadog_checks.base import OpenMetricsBaseCheckV2

class KongCheck(OpenMetricsBaseCheckV2):
    __NAMESPACE__ = "kong"

    def __init__(self, name, init_config, instances):
        super(KongCheck, self).__init__(name, init_config, instances)

        self.metrics_map = {
            'kong_bandwidth': 'bandwidth',
            'kong_http_consumer_status': 'http.consumer.status',
            'kong_http_status': 'http.status',
            'kong_latency': {
                'name': 'latency',
                'type': 'counter',
            },
            'kong_memory_lua_shared_dict_bytes': 'memory.lua.shared_dict.bytes',
            'kong_memory_lua_shared_dict_total_bytes': 'memory.lua.shared_dict.total_bytes',
            'kong_nginx_http_current_connections': 'nginx.http.current_connections',
            'kong_nginx_stream_current_connections': 'nginx.stream.current_connections',
            'kong_stream_status': 'stream.status',
        }

      def get_default_config(self):
            return {'metrics': self.metrics_map}
```


#### check メソッドの実装{#implementing-the-check-method}

追加機能を実装する場合は、`check()` 関数をオーバーライドします。

`instance` から、メトリクスをポーリングする Prometheus または OpenMetrics のメトリクスエンドポイントである `endpoint` を使用します: 

```python
def check(self, instance):
    endpoint = instance.get('openmetrics_endpoint')
```


##### 例外{#exceptions}

不適切な設定、プログラミングエラー、またはメトリクスを収集できなかったことが原因でチェックを実行できない場合は、意味のある例外を発生させる必要があります。この例外はログに記録され、デバッグのために Agent の[status コマンド][9]に表示されます。例: 

    $ sudo /etc/init.d/datadog-agent info

      Checks
      ======

        my_custom_check
        ---------------
          - instance #0 [ERROR]: Unable to find openmetrics_endpoint in config file.
          - Collected 0 metrics & 0 events

`ConfigurationError` を使用して `check()` メソッドを改善します: 

```python
from datadog_checks.base import ConfigurationError

def check(self, instance):
    endpoint = instance.get('openmetrics_endpoint')
    if endpoint is None:
        raise ConfigurationError("Unable to find openmetrics_endpoint in config file.")
```

データが利用可能になったら、すぐにフラッシュします: 

```python

def check(self, instance):
    endpoint = instance.get('openmetrics_endpoint')
    if endpoint is None:
        raise ConfigurationError("Unable to find openmetrics_endpoint in config file.")

    super().check(instance)
```

### すべてをまとめる{#putting-it-all-together}

```python
from datadog_checks.base import OpenMetricsBaseCheckV2
from datadog_checks.base import ConfigurationError

class KongCheck(OpenMetricsBaseCheckV2):
    __NAMESPACE__ = "kong"

    def __init__(self, name, init_config, instances):
        super(KongCheck, self).__init__(name, init_config, instances)

        self.metrics_map = {
            'kong_bandwidth': 'bandwidth',
            'kong_http_consumer_status': 'http.consumer.status',
            'kong_http_status': 'http.status',
            'kong_latency': {
                'name': 'latency',
                'type': 'counter',
            },
            'kong_memory_lua_shared_dict_bytes': 'memory.lua.shared_dict.bytes',
            'kong_memory_lua_shared_dict_total_bytes': 'memory.lua.shared_dict.total_bytes',
            'kong_nginx_http_current_connections': 'nginx.http.current_connections',
            'kong_nginx_stream_current_connections': 'nginx.stream.current_connections',
            'kong_stream_status': 'stream.status',
        }

      def get_default_config(self):
            return {'metrics': self.metrics_map}

      def check(self, instance):
          endpoint = instance.get('openmetrics_endpoint')
          if endpoint is None:
              raise ConfigurationError("Unable to find openmetrics_endpoint in config file.")

          super().check(instance)

```

## さらに詳しく{#going-further}

PrometheusおよびOpenMetricsベースのインテグレーションの詳細については、インテグレーションの[開発者向けドキュメント][10]を参照してください。

Openmetrics で利用可能なすべての設定オプションについては、[conf.yaml.example][11]を参照してください。
追加の設定オプションにデフォルト値を含めることで、OpenMetrics チェックを改善できます: 

`exclude_metrics`
: 一部のメトリクスは、重複しているか、高いカーディナリティをもたらすため無視されます。このリストに含まれるメトリクスは、ログに `Unable to handle metric` のデバッグ行を出力せずにスキップされます。
特定のフィルターに一致するメトリクス以外をすべて除外するには、次のような否定先読み正規表現を使用できます: : ` - ^(?!foo).*$`

`share_labels`
: `share_labels` マッピングが指定されている場合、そのマッピングを使用して複数のメトリクス間でラベルを共有できます。キーは、
ラベルの共有元となる公開メトリクスを表し、値は共有動作を設定するマッピングです。各マッピングには、`labels`、`match`、`values` のいずれかのキーが少なくとも 1 つ必要です。

`exclude_labels`
: `exclude_labels` は除外するラベルの配列です。これらのラベルは、メトリクスを送信する際にタグとして追加されません。

  ラベルを除外すると、個別のタグの組み合わせの数は減りますが、チェックによってサンプルが結合されることはありません。除外後にメトリクスの 2 つ以上のサンプルが同じタグを持つ場合、Agent はそれらを 1 つの時系列として扱います。ゲージの場合、Agent は最後の値のみを保持します。カウンターの場合、報告される値が正しくなくなる可能性があります。区別しておく必要があるサンプルを区別するために使われていないラベルのみを除外します。

  ラベルを除外しても、`max_returned_metrics` の制限(デフォルトで 2000)に対するカウントは減りません。このチェックでは、タグが重複している場合でも、送信するすべてのゲージおよびカウンターのサンプルをカウントします。

## 関連情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/integrations-core/blob/master/kube_dns/datadog_checks/kube_dns/kube_dns.py
[2]: /ja/agent/kubernetes/prometheus/
[3]: https://github.com/DataDog/integrations-core/tree/master/datadog_checks_base/datadog_checks/base/checks/openmetrics/v2
[4]: https://github.com/DataDog/integrations-core/blob/459e8c12a9c828a0b3faff59df69c2e1f083309c/kong/datadog_checks/kong/check.py#L22-L45
[5]: /ja/extend/integrations/
[6]: https://github.com/DataDog/integrations-core/tree/master/datadog_checks_base/datadog_checks/base/checks/openmetrics/v2/base.py
[7]: https://github.com/DataDog/integrations-core/blob/459e8c12a9c828a0b3faff59df69c2e1f083309c/openmetrics/datadog_checks/openmetrics/data/conf.yaml.example#L65-L104
[8]: https://github.com/DataDog/integrations-core/blob/459e8c12a9c828a0b3faff59df69c2e1f083309c/datadog_checks_base/datadog_checks/base/checks/openmetrics/v2/base.py#L86-L87
[9]: /ja/agent/configuration/agent-commands/?tab=agentv6v7#agent-status-and-information
[10]: https://datadoghq.dev/integrations-core/base/openmetrics/
[11]: https://github.com/DataDog/integrations-core/blob/master/openmetrics/datadog_checks/openmetrics/data/conf.yaml.example