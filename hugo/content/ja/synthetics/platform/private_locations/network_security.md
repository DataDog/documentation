---
description: Synthetic Monitoring プライベートロケーションのネットワークアクセスを、送信許可リストおよびブロックリストで制限します。
further_reading:
- link: synthetics/platform/private_locations/configuration
  tag: ドキュメント
  text: プライベートロケーションの構成
- link: synthetics/platform/private_locations/dimensioning
  tag: ドキュメント
  text: プライベートロケーションのディメンション
title: プライベートロケーションネットワークのセキュリティ強化
---
## 概要 {#overview}

<div class="alert alert-warning"><strong>要対応</strong>: ワーカーバージョン 1.76.0 以降へのアップグレードを、明示的に <code>enableDefaultBlockedIpRanges</code>設定せずに行う場合、プライベート IP アドレスや予約済み IP アドレスをターゲットとするテストは失敗します。これらのテストの失敗を防ぐには、アドレスを <code>allowedIPRanges</code>に追加してください。重要なインフラストラクチャーをターゲットとするテストについては、<a href="#critical-infrastructure-blocking">重要なインフラストラクチャーのブロック</a>を参照してください。</div>

プライベートロケーションワーカーは、その基盤となるホストがリーチ可能なすべてのエンドポイントにリーチできます。ただし、設定によって送信 (egress) ネットワークアクセスが制限されている場合はこの限りではありません。制限がない場合、プライベートロケーションでテストを作成できるユーザーは誰でも、そのテストをリーチ可能なあらゆるアドレスに指定することができます。

このリスクを軽減するには、以下を実行します。

- [ワーカー設定で許可リストとブロックリストを使用して送信を制限します](#restrict-egress-with-allow-and-block-lists)。これらのリストは、プライベートロケーションで実行されるすべてのテストタイプに適用されます。
- [重要なインフラストラクチャーのブロック](#critical-infrastructure-blocking)をオンのままにします。
- [推奨されるデフォルト設定を適用します](#recommended-defaults)。
- [プロキシ設定を構成します](#proxy-settings)。

## 許可リストとブロックリストを使用して送信を制限する {#restrict-egress-with-allow-and-block-lists}

ワーカーは、テストがリーチできるアドレスやホスト名を制御するための 5 つのオプションをサポートしています。完全なリファレンスについては、[すべての構成オプション][1]を参照してください。

| オプション | タイプ | デフォルト | 効果 |
|--------|------|---------|--------|
| [`enableDefaultBlockedIpRanges`][1] | ブール値 | `true` (ワーカーバージョン 1.76.0 以降。それ以前のバージョンでは `false`) | 予約済みおよびプライベート IP 範囲をブロックします ([デフォルトでブロックされる範囲](#default-blocked-ranges)を参照)。|
| [`blockedIPRanges`][1] | IP ファミリーごとの文字列の配列 | なし | 追加の IP アドレスまたは CIDR 範囲をブロックします。|
| [`allowedIPRanges`][1] | IP ファミリーごとの文字列の配列 | なし | ブロックリストによってブロックされる IP アドレスまたは CIDR 範囲を許可します。|
| [`blockedDomainNames`][1] | 文字列の配列 | なし | ホスト名をブロックします。`*.example.com` などのワイルドカードを受け入れます。|
| [`allowedDomainNames`][1] | 文字列の配列 | なし | ブロックリストでブロックされるホスト名を許可します。ワイルドカードを受け入れます。|

ワーカーは以下の順序でリストを評価します。

1. DNS ルックアップの前に、ワーカーはホスト名をチェックします。`allowedDomainNames` に一致するホスト名は許可され、ワーカーはそのリクエストに対する IP チェックをスキップします。`blockedDomainNames` に一致するホスト名はブロックされます。
2. DNS ルックアップの後に、ワーカーは解決済み IP アドレスをチェックします。`allowedIPRanges` 内のアドレスは許可されます。`blockedIPRanges` 内、または `enableDefaultBlockedIpRanges` が`true` の場合のデフォルトのブロック範囲内のアドレスはブロックされます。

許可リストはブロックリストよりも優先されます。IP 範囲がブロックされていない場合、`allowedIPRanges` は無効です。その場合、ワーカーは起動時に警告を記録します。

<div class="alert alert-warning"> <code>allowedDomainNames</code> 内のホスト名はすべての IP チェックをバイパスします。許可されたホスト名がプライベートアドレスまたはメタデータアドレスに解決される場合、テストはそのアドレスにリーチできます。</div>

### デフォルトのブロック範囲 {#default-blocked-ranges}

`enableDefaultBlockedIpRanges` オプションは、予約済みおよびプライベート IP 範囲をブロックします。そのデフォルト値はワーカーバージョンによって異なります。

- **1.76.0 以降**: `true` (デフォルト)。ただし、オプションを自分で設定した場合を除きます。
- **1.76.0 以前**: `false`。

<div class="alert alert-info">構成ファイル内で <code>enableDefaultBlockedIpRanges</code> を、 <code>DATADOG_ENABLE_DEFAULT_BLOCKED_IP_RANGES</code> 環境変数または <code>--enableDefaultBlockedIpRanges</code> コマンドラインオプションで設定できます。これらのいずれかで <code>false</code> に設定した場合、新しいデフォルトは適用されず、ワーカーはこれらの範囲をブロックしません。</div>

`enableDefaultBlockedIpRanges` が `true` の場合、ワーカーは以下の IPv4 範囲をブロックします。

- `0.0.0.0/8`、`10.0.0.0/8`、`100.64.0.0/10`、`127.0.0.0/8`、`169.254.0.0/16`、`172.16.0.0/12`、`192.168.0.0/16`
- `192.0.0.0/24`、`192.0.2.0/24`、`192.31.196.0/24`、`192.52.193.0/24`、`192.88.99.0/24`、`192.175.48.0/24`、`198.18.0.0/15`、`198.51.100.0/24`、`203.0.113.0/24`
- `224.0.0.0/4`、`240.0.0.0/4`、`255.255.255.255/32`

また、`::1/128`、`fc00::/7`、`fe80::/10`、`::ffff:0:0/96`、`2002::/16` を含む IPv6 の特殊用途範囲もブロックします。これらの範囲は、IANA の [IPv4][2] および [IPv6][3] 特殊用途アドレスレジストリに基づいています。

**注**: デフォルトリストには、プライベート範囲である `10.0.0.0/8`、`172.16.0.0/12`、`192.168.0.0/16` が含まれています。プライベートロケーションで内部アプリケーションをテストする場合は、アドレス範囲を `allowedIPRanges` に追加してください。

## 重要インフラストラクチャーのブロック {#critical-infrastructure-blocking}

ワーカーバージョン 1.76.0 以降では、ワーカーはデフォルトで重要なインフラストラクチャーへのリクエストをブロックします。このブロックは、以下のサービスに適用されます。

- HashiCorp Vault
- HashiCorp Consul
- HashiCorp Nomad
- Kubernetes API
- kubelet
- etcd
- Docker Engine

ワーカーは以下の 2 つの方法でこれらのリクエストを識別します。

- **リクエストパスとヘッダー**: HTTP、マルチステップ、WebSocket、およびブラウザテストにおいて、ワーカーはサービスのシグネチャと一致するリクエストをブロックします。例えば、`X-Vault-Token` ヘッダーや `/v1/kv/data/` パスをブロックします。
- **Kubernetes API アドレス**: プライベートロケーションが Kubernetes 内で実行されている場合、ワーカーはクラスターの Kubernetes API アドレスもブロックします。このブロックは、すべてのテストタイプおよび `kubernetes.default` ホスト名に適用されます。

このブロックは `allowedIPRanges` および `allowedDomainNames` よりも優先されるため、許可リストエントリがあってもテストがこれらのサービスにリーチすることはできません。ブロックされたリクエストがあると、サービス名を示すエラーが発生し、テストは失敗します。

```text
Request denied because it matches a <SERVICE_NAME> signature (<SIGNATURE>). A private location administrator can allow it with the allowCriticalInfraRequests option.
```

テストがこれらのサービスにリーチできるようにするには、以下のいずれかの場所で [`allowCriticalInfraRequests`][1] を `true` に設定してください。

- 構成ファイル: `"allowCriticalInfraRequests": true`
- コマンドライン: `--allowCriticalInfraRequests`
- 環境: `DATADOG_ALLOW_CRITICAL_INFRA_REQUESTS=true`

## 推奨されるデフォルト設定 {#recommended-defaults}

Datadog では、以下の構成を推奨しています。

- `enableDefaultBlockedIpRanges` を `true` に設定したままにします。ワーカーバージョン 1.76.0 以降では、構成ファイル、環境変数、またはコマンドラインオプションで設定されていない場合、ワーカーは `true` を使用します。以前のワーカーバージョンの場合は、`true` に設定します。
- テストで[重要なインフラストラクチャーのブロック](#critical-infrastructure-blocking)に記載されているサービスへのリーチが必要な場合を除き、`allowCriticalInfraRequests` を `false` に設定したままにしてください。
- テストに必要な範囲のみを `allowedIPRanges` に追加します。可能な限り小さい範囲を使用し、単一のホストには `/32` (IPv4) または `/128` (IPv6) を使用します。
- DNS レコードを管理しているホスト名に対してのみ `allowedDomainNames` を使用します。
- オプションとして、テストを既知のホスト名のセットに制限するには、`blockedDomainNames` を `*` に設定し、テストに必要なホスト名を `allowedDomainNames` にリストします。`*` エントリはすべてのホスト名に一致するため、ワーカーは明示的に許可されていないすべてのホスト名をブロックします。

次の例では、デフォルトの範囲をブロックし、1 つの内部アプリケーションサブネットと 1 つのホスト名を許可します。

{{< tabs >}}
{{% tab "JSON 構成" %}}

```json
{
  "enableDefaultBlockedIpRanges": true,
  "allowedIPRanges": {
    "4": ["10.20.30.0/24"]
  },
  "allowedDomainNames": ["app.internal.example.com"]
}
```

{{% /tab %}}
{{% tab "Docker" %}}

```shell
docker run --rm --cap-add=NET_ADMIN -v $PWD/worker-config.json:/etc/datadog/synthetics-check-runner.json \
  datadog/synthetics-private-location-worker \
  --enableDefaultBlockedIpRanges \
  --allowedIPRanges.4="10.20.30.0/24" \
  --allowedDomainNames="app.internal.example.com"
```

{{% /tab %}}
{{% tab "Helm" %}}

オプションを `configFile` で渡す JSON 構成にマージします。

```yaml
configFile: |-
  {
    "enableDefaultBlockedIpRanges": true,
    "allowedIPRanges": {
      "4": ["10.20.30.0/24"]
    },
    "allowedDomainNames": ["app.internal.example.com"]
  }
```

`configSecret` を使用して独自のシークレットで構成を管理している場合は、そのシークレットに同じオプションを追加します。

{{% /tab %}}
{{< /tabs >}}

## プロキシ設定 {#proxy-settings}

許可リストとブロックリストはテストトラフィックに適用されます。以下のテーブルは、各プロキシ設定にどのチェックが適用されるかを示しています。

| プロキシ | トラフィック | 適用されるチェック |
|-------|---------|-------------------|
| [`proxyDatadog`][4] | ワーカーから Datadog へのリクエスト | 許可リストとブロックリストはこのトラフィックには適用されません。|
| HTTP テストでの{{< ui >}}Proxy URL{{< /ui >}} (`request.proxy.url`) | テストリクエスト | プロキシ URL およびターゲット URL。|
| HTTP テストでの [`proxyTestRequests`][4] | {{< ui >}}Proxy URL{{< /ui >}} を設定しない HTTP テストからのテストリクエスト | プロキシ URL およびターゲット URL。|

### Datadog へのワーカートラフィック {#worker-traffic-to-datadog}

`blockedIPRanges`、`allowedIPRanges`、`blockedDomainNames`、`allowedDomainNames`、および [デフォルトのブロック範囲](#default-blocked-ranges)は、テストトラフィックに適用されます。これらは、[`proxyDatadog`][4] で設定したプロキシ経由で送信されるリクエストを含め、ワーカーが Datadog に送信するリクエストには適用されません。このトラフィックを制御するには、ネットワークまたはプロキシで送信ルールを使用します。

### プロキシ経由のテストリクエスト {#test-requests-through-a-proxy}

HTTP テストでは、[{{< ui >}}Proxy URL{{< /ui >}}][5] 詳細オプション (`request.proxy.url`) を使用してプロキシ経由でリクエストを送信できます。{{< ui >}}Proxy URL{{< /ui >}} を設定しない HTTP テストは、ターゲットが `proxyTestRequestsBypassList` に一致する場合を除き、[`proxyTestRequests`][4] で設定されたプロキシを使用します。どちらのプロキシソースについても、ワーカーはリクエストの前にターゲット URL とプロキシ URL に対して許可リストとブロックリストを適用します。HTTP または HTTPS プロキシを使用する場合、プロキシがターゲットのホスト名を解決します。ドメインリストはターゲットのホスト名に適用されます。IP リストはプロキシアドレスに適用され、プロキシがターゲットについて解決したアドレスには適用されません。

`http://203.0.113.10:3128` のような IP アドレスを使用するプロキシ URL の場合、ワーカーは IP リストを適用します。`blockedDomainNames` 内の `*` エントリを含むドメインリストは、ホスト名にのみ適用されます。IP アドレスを使用する `proxyTestRequests` URL の場合、IP リストはワーカーバージョン 1.76.0 以降で適用されます。それより前のバージョンでは、DNS ルックアップを通じて HTTP および HTTPS `proxyTestRequests` ホスト名にのみ適用されます。

HTTP または HTTPS プロキシが `10.0.0.0/8` のようなデフォルトのブロック範囲内にある場合は、そのアドレスを `allowedIPRanges` に追加するか、ホスト名を `allowedDomainNames` に追加します。プロキシ HTTP テストでは、プロキシに接続するためにこのエントリが必要です。

### 推奨されるプロキシ設定 {#recommended-proxy-settings}

{{< ui >}}Proxy URL{{< /ui >}} オプションの場合:

- プライベートロケーションでのテストでプロキシを使用しないようにするには、プロキシのホスト名を `blockedDomainNames` に追加します。IP アドレスを使用するプロキシ URL の場合は、そのアドレスを `blockedIPRanges` に追加します。
- テストを既知のホスト名のセットに制限するには、`blockedDomainNames` を `*` に設定し、[推奨されるデフォルト値](#recommended-defaults)で説明されている `allowedDomainNames` でテストに必要なホスト名をリストします。テストで使用するプロキシのホスト名を含めます。
- プロキシが許可する送信先を制限します。

`proxyTestRequests` の場合：

- プロキシが許可する送信先をテストに必要なホストに制限します。{{< ui >}}Proxy URL{{< /ui >}} を設定しないすべての HTTP テストはこのプロキシを使用するため、プロキシルールによってこのトラフィックが制御されます。
- テストがリーチしてはいけないホスト名を `blockedDomainNames` に追加します。ワーカーは、プロキシにリクエストを送信する前にターゲットホスト名に対してドメインリストを適用します。
- `blockedDomainNames` を `*` に設定する場合は、`proxyTestRequests` ホスト名を `allowedDomainNames` に追加します。ドメインリストはプロキシホスト名にも適用されるため、プロキシを使用するテストにはこのエントリが必要です。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/synthetics/platform/private_locations/configuration/#all-configuration-options
[2]: https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml
[3]: https://www.iana.org/assignments/iana-ipv6-special-registry/iana-ipv6-special-registry.xhtml
[4]: /ja/synthetics/platform/private_locations/configuration/#proxy-configuration
[5]: /ja/synthetics/api_tests/http_tests/#advanced-options