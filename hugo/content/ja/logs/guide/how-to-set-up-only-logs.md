---
aliases:
- /ja/logs/faq/how-to-set-up-only-logs
further_reading:
- link: /containers/docker/log/?tab=containerinstallation
  tag: ドキュメント
  text: Docker ログ収集
- link: /containers/kubernetes/log/
  tag: ドキュメント
  text: Kubernetes ログ収集
title: ログ収集のみに Datadog Agent を使用
---
<div class="alert alert-warning">ペイロードを無効にすると、APM ランタイムメトリクスやカスタムメトリクスを含む、ホストからのすべてのメトリクス送信が停止します。このホストが APM データも送信している場合は、ご利用の APM プランに関するガイダンスに従ってください。
<ul>
<li><strong>Infrastructure Monitoring と併せて APM を購入した場合</strong>: ペイロードを無効にしないでください。Infrastructure Monitoring は APM の前提条件です。</li>
<li><strong>Infrastructure Monitoring なしで APM を購入した場合</strong>: ペイロードを無効にする代わりに、Agent の <a href="/agent/configuration/infrastructure-modes/#none">インフラストラクチャーモード</a>を以下のように設定します。 <code>none</code> (Agent v7.77.0 以降)。Agent は引き続き APM トレース、ランタイムメトリクス、カスタムメトリクスを送信します。</li>
</ul>
どのプランをご利用か不明な場合は、ペイロードを無効にしないでください。アカウント担当者または<a href="mailto:success@datadoghq.com">success@datadoghq.com</a>までお問い合わせください。</div>

ペイロードを無効にするには、Agent v6.4 以降を実行している必要があります。これによりメトリクスデータの送信 (カスタムメトリクスを含む) が無効になり、ホストが Datadog に表示されなくなります。以下の手順に従ってください。

{{< tabs >}}
{{% tab "ホスト " %}}

1. [datadog.yaml 設定ファイル][1]を開きます。
2. 設定ファイル内の任意の場所に、`enable_payloads`をトップレベル属性として以下の設定で追加します。

    ```yaml
    enable_payloads:
        series: false
        events: false
        service_checks: false
        sketches: false
    ```

3. [ログを収集するように Agent を設定][2]します。
4. [Agent を再起動][3]します。

[1]: /ja/agent/configuration/agent-configuration-files/
[2]: /ja/logs/log_collection/
[3]: /ja/agent/configuration/agent-commands/#restart-the-agent
{{% /tab %}}
{{% tab "Docker" %}}

Docker コンテナ版の Agent を使用している場合は、以下の環境変数を `false`に設定します。
- `DD_ENABLE_PAYLOADS_EVENTS`
- `DD_ENABLE_PAYLOADS_SERIES`
- `DD_ENABLE_PAYLOADS_SERVICE_CHECKS`
- `DD_ENABLE_PAYLOADS_SKETCHES`

Docker run コマンドにこれらの設定を含める方法の例を以下に示します。

```shell
docker run -d --name datadog-agent \
           --cgroupns host \
           --pid host \
           -e DD_API_KEY=<DATADOG_API_KEY> \
           -e DD_LOGS_ENABLED=true \
           -e DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL=true \
           -e DD_CONTAINER_EXCLUDE="name:datadog-agent" \
           -e DD_ENABLE_PAYLOADS_EVENTS=false \
           -e DD_ENABLE_PAYLOADS_SERIES=false \
           -e DD_ENABLE_PAYLOADS_SERVICE_CHECKS=false \
           -e DD_ENABLE_PAYLOADS_SKETCHES=false \
           -e DD_PROCESS_AGENT_ENABLED=false \
           -e DD_PROCESS_CONFIG_CONTAINER_COLLECTION_ENABLED=false \
           -v /var/run/docker.sock:/var/run/docker.sock:ro \
           -v /proc/:/host/proc/:ro \
           -v /opt/datadog-agent/run:/opt/datadog-agent/run:rw \
           -v /sys/fs/cgroup/:/host/sys/fs/cgroup:ro \
           registry.datadoghq.com/agent:latest
```

{{% /tab %}}
{{% tab "Kubernetes" %}}

Kubernetes に Agent をデプロイする場合は、Agent の設定に加えて、Helm チャートに以下の変更を行います。

```yaml
 ## Send logs only
clusterAgent:
  enabled: false
datadog:
[...]
  processAgent:
    enabled: false
    containerCollection: false
[...]
  env:
    - name: DD_ENABLE_PAYLOADS_EVENTS
      value: "false"
    - name: DD_ENABLE_PAYLOADS_SERIES
      value: "false"
    - name: DD_ENABLE_PAYLOADS_SERVICE_CHECKS
      value: "false"
    - name: DD_ENABLE_PAYLOADS_SKETCHES
      value: "false"
```

{{% /tab %}}
{{< /tabs >}}

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}