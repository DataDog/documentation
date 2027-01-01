---
aliases:
- /ja/synthetics/private_locations/configuration
description: プライベートロケーションを設定する
further_reading:
- link: getting_started/synthetics/private_location
  tag: ドキュメント
  text: プライベートロケーションを使い始める
- link: synthetics/private_locations/dimensioning
  tag: ドキュメント
  text: プライベートロケーションのサイジング
- link: synthetics/platform/private_locations/network_security
  tag: ドキュメント
  text: プライベートロケーションのネットワークセキュリティ強化
title: プライベートロケーションの構成
---
## 概要 {#overview}

<div class="alert alert-warning"><p>ワーカーバージョン1.76.0以降では、プライベートロケーションはデフォルトで予約済みIP範囲および重要インフラストラクチャへのリクエストをブロックします。このデフォルト設定は、構成ファイル、環境変数、またはコマンドラインオプションでこれらのオプションを設定していないすべてのプライベートロケーションに適用されます。</p><p><strong>必要な対応</strong>: 明示的に設定せずにワーカーバージョン 1.76.0 以降にアップグレードした場合 <code>enableDefaultBlockedIpRanges</code>、プライベートIPアドレスや予約済みIPアドレスをターゲットとするテストは失敗します。これらのテストが失敗するのを防ぐには、アドレスを <code>allowedIPRanges</code>。</p><p>テストが重要インフラストラクチャを対象としている場合は、 <code>allowCriticalInfraRequests</code> に設定します <code>true</code>。</p><p>すでに <code>enableDefaultBlockedIpRanges</code> に設定している場合 <code>false</code>、新しいデフォルト設定は適用されず、ワーカーは予約済み IP 範囲をブロックしません。</p><p>アクセスを確認して制限するには、<a href="/synthetics/platform/private_locations/network_security">プライベートロケーションのネットワークセキュリティ強化</a>を参照します。</p></div>

Syntheticプライベートロケーションには、環境要件に合わせて構成できる一連のオプションが用意されています。[プライベートロケーションワーカー][1]のすべてのオプションは、`help` コマンドを実行して確認できます:

{{< tabs >}}
{{% tab "Docker" %}}

```shell
docker run --rm datadog/synthetics-private-location-worker --help
```
{{% /tab %}}
{{% tab "Windows" %}}

```
synthetics-pl-worker.exe --help
```
{{% /tab %}}
{{% tab "Kubernetes" %}}

[Datadog Helm リポジトリ][1]の例を参照します。

[1]: https://github.com/DataDog/helm-charts/tree/main/charts/synthetics-private-location

{{% /tab %}}
{{< /tabs >}}

## プライベートロケーションをカスタマイズする {#customize-your-private-location}
利用可能なパラメータは以下の通りです。
プライベートロケーションのこれらの設定オプションは、**JSON 設定ファイルのパラメータ**として、または **起動コマンドの引数**として渡すことができます。例:

{{< tabs >}}
{{% tab "Docker" %}}

```shell
docker run -d --restart always -v $PWD/<MY_WORKER_CONFIG_FILE_NAME>.json:/etc/datadog/synthetics-check-runner.json datadog/synthetics-private-location-worker:latest --logFormat=json
```
{{% /tab %}}
{{% tab "Windows" %}}

```cmd
synthetics-pl-worker.exe --config=<PathToYourConfiguration> --logFormat=json
```
{{% /tab %}}
{{< /tabs >}}

起動コマンドで設定された引数は、設定ファイルよりも優先されます。ただし、これらのオプションは保存されないため、特定の起動に対してのみ有効です。

## 主な設定オプション {#top-configuration-options}

### Datadogサイト設定 {#datadog-site-configuration}

`site`
: **型**: 文字列 <br>
**デフォルト**: `datadoghq.com`<br>
プライベートロケーションがテスト設定を取得し、テスト結果を送信するDatadogサイトです。お客様の `site` は {{< region-param key="dd_site" code="true" >}}.

### DNS設定 {#dns-configuration}

以下のパラメータを使用して、APIテストでのDNS解決をカスタマイズできます。

`dnsUseHost`
: **型**: ブール値 <br>
**デフォルト**: `true`<br>
ホストのローカルDNS設定（例：`etc/resolv.conf` ファイルの設定）を最初に使用し、次に `dnsServer` パラメータで指定されたDNSサーバーを使用します。

`dnsServer`
: **型**: 文字列の配列 <br>
**デフォルト**: `["8.8.8.8","1.1.1.1"]`<br>
指定した順序で使用するDNSサーバーのIPアドレス（例: `--dnsServer="8.8.4.4" --dnsServer="8.8.8.8"`）。

ブラウザテストでは、DNS 解決は通常ホストから DNS サーバーを読み取るブラウザによって直接行われます。あるいは、コンテナレベルで設定することも可能です（例: [Docker][1] では `--dns` フラグ、[Kubernetes][2] では `dnsConfig.nameservers` を使用）。

### プロキシ設定 {#proxy-configuration}

以下のパラメータを使用して、Datadogに接続するためのプロキシを設定できます。

`proxyDatadog`
: **型**: 文字列 <br>
**デフォルト**: `none`<br>
プライベートロケーションがDatadogにリクエストを送信するために使用するプロキシURL（例: `--proxyDatadog=http://<YOUR_USER>:<YOUR_PWD>@<YOUR_IP>:<YOUR_PORT>`）。

`proxyIgnoreSSLErrors`
: **型**: ブール値 <br>
**デフォルト**: `false`<br>
プライベートロケーションがプロキシを使用してDatadogにリクエストを送信する際のSSLエラーを無視します。

`proxyEnableConnectTunnel`
: **型**: ブール値 <br>
**デフォルト**: `none`<br>
HTTPプロキシの `HTTP CONNECT` トンネリングを有効にします。このオプションが設定されていない場合、`HTTP CONNECT` トンネリングはHTTPSプロキシに対してのみ使用されます。

**注:** SquidのようなHTTPフォワードプロキシでは、プライベートロケーションとDatadog間の初期TCP接続を確立するために `HTTP CONNECT` リクエストが必要になる場合があります。そのため、`proxyEnableConnectTunnel` パラメータを `true` に設定する必要があります。ただし、`HTTP CONNECT` リクエストをDatadogに転送するHAProxyのようなリバースプロキシは、このオプションを有効にすると機能しない可能性があります。

**注:** `proxy` パラメータは非推奨であり、`proxyDatadog` に置き換える必要があります。

以下のパラメータを使用して、Synthetic Monitoringテストで使用するデフォルトのプロキシを設定できます。

`proxyTestRequests`
: **型**: 文字列 <br>
**デフォルト**: `none`<br>
プライベートロケーションがエンドポイントにテストリクエストを送信するために使用するプロキシURL。これは、`pac+http://...`、`pac+https://...`、`pac+file://...`、または`pac+data:...`の構文でHTTP(S)、SOCKS、およびPACファイルをサポートしています。

`proxyTestRequestsBypassList`
: **型**: 文字列の配列 <br>
**デフォルト**: `none`<br>
`proxyTestRequests`で定義されたプロキシが使用されないホスト（例: `--proxyTestRequestsBypassList="example.org" --proxyTestRequestsBypassList="*.com"`）。

### 高度な設定 {#advanced-configuration}

`concurrency`
: **型**: 数値 <br>
**デフォルト**: `10`<br>
並列で実行されるテストの最大数。

`maxNumberMessagesToFetch`
: **型**: 数値 <br>
**デフォルト**: `10`<br>
Datadogから取得されるテストの最大数。

`maxAPIDownloadBodySize`
: **型**: 数値 <br>
**デフォルト**: `52428800`<br>
ダウンロードの最大HTTPボディサイズ（バイト単位）。デフォルトは 50 MB (50 * 1024 * 1024) です。

`maxAPIBodySizeIfProcessed`
: **型**: 数値 <br>
**デフォルト**: `5242880`<br>
アサーションの最大HTTPボディサイズ（バイト単位）。デフォルトは 5 MB (5 * 1024 * 1024) です。

`apiRequestMaxTimeout`
: **型**: 数値 <br>
**デフォルト**: `60000`<br>
APIテストの最長実行時間（ミリ秒単位）。デフォルトは 1 min (60 * 1000) です。

**注**: プライベートロケーションコンテナは、コンテナ内に保存することなく、ログを`stdout`および`stderr`に出力します。

### ネットワークセキュリティ設定{#network-security-configuration}

プライベートロケーションは、その設定でエグレスが制限されていない限り、ホストが到達可能なあらゆるネットワークアドレスに到達できます。デフォルトでは、ワーカーは予約済みおよびプライベート IP 範囲をブロックします (`enableDefaultBlockedIpRanges` は `true` です)。このデフォルト設定はワーカーバージョン 1.76.0 以降に適用され、それより前のバージョンでは `false` がデフォルトです。以下のオプションでエグレスを制限します: 

`allowedIPRanges`, `blockedIPRanges`, `enableDefaultBlockedIpRanges`, `allowedDomainNames`, `blockedDomainNames`

Datadog では、`enableDefaultBlockedIpRanges` を `true` に設定したままにし、テストに必要なアドレスのみを許可することを推奨しています。推奨設定と例については、[プライベートロケーションのネットワークセキュリティ強化][6]を参照してください。

ワーカーバージョン 1.76.0 以降では、ワーカーは Vault、Kubernetes API、Docker Engine などの重要なインフラストラクチャへのリクエストもブロックします。このブロックは `allowedIPRanges` および `allowedDomainNames` よりも優先されます。テストでこれらのサービスにアクセスできるようにするには、`allowCriticalInfraRequests` を `true` に設定します。詳細については、[重要なインフラストラクチャのブロック][7]を参照してください。

## すべての設定オプション{#all-configuration-options}

`--accessKey`
: **型**: 文字列 <br>
**デフォルト**: `none`<br>
Datadog API 認証用のアクセスキーです。

`--secretAccessKey`
: **型**: 文字列 <br>
**デフォルト**: `none`<br>
Datadog API 認証用のシークレットアクセスキーです。

`--datadogApiKey`
: **型**: 文字列 <br>
**デフォルト**: `none`<br>
ブラウザテストのアーティファクト(スクリーンショットなど)を送信するための Datadog API キーです。

`--privateKey`
: **型**: 配列 <br>
**デフォルト**: `none`<br>
テスト設定の復号に使用する秘密鍵です。

`--publicKey`
: **型**: 配列 <br>
**デフォルト**: `none`<br>
テスト結果の暗号化に Datadog が使用する公開鍵です。`--publicKey.pem` で構成されています。

`--site`
: **型**: 文字列 <br>
**デフォルト**: `datadoghq.com`<br>
プライベートロケーションがテスト設定を取得し、テスト結果を送信する Datadog サイトです。お客様のサイトは {{< region-param key="dd_site" code="true" >}}.

`--concurrency`
: **型**: 数値 <br>
**デフォルト**: `10`<br>
並列で実行されるテストの最大数。

`--maxNumberMessagesToFetch`
: **型**: 数値 <br>
**デフォルト**: `10`<br>
Datadog から取得されるテストの最大数。

`--proxyDatadog`
: **型**: 文字列 <br>
**デフォルト**: `none`<br>
プライベートロケーションが Datadog にリクエストを送信するために使用するプロキシ URL(例: `--proxyDatadog=http://<YOUR_USER>:<YOUR_PWD>@<YOUR_IP>:<YOUR_PORT>`)。

`--dumpConfig`
: **型**: ブール値 <br>
**デフォルト**: `none`<br>
シークレットを含めずにワーカー設定パラメータを表示します。

`--enableStatusProbes`
: **型**: ブール値 <br>
プライベートロケーションプローブのレディネスおよびライブネスを有効にします。これにより、: `http://127.0.0.1:8080/liveness` および `http://127.0.0.1:8080/readiness` の 2 つのエンドポイントが有効になります。

`--statusProbesPort`
: **型**: 数値 <br>
**デフォルト**: `8080`<br>
プライベートロケーションステータスプローブのポートを上書きします。

`--config`
: **型**: 文字列 <br>
**デフォルト**: `/etc/datadog/synthetics-check-runner.json`</br>
**Windows**: `C:\ProgramData\Datadog-Synthetics\worker-config.json`</br>
JSON 設定ファイルへのパス。

`--proxyTestRequests`
: **型**: 文字列 <br>
**デフォルト**: `none`<br>
プライベートロケーションがエンドポイントにテストリクエストを送信するために使用するプロキシ URL。PAC ファイルでは、次の構文がサポートされています: : `pac+https://...` または `pac+http://...`。

`proxyTestRequestsBypassList`
: **型**: 文字列の配列 <br>
**デフォルト**: `none`<br>
`proxyTestRequests` で定義されたプロキシを使用しないホスト(例: `--proxyTestRequestsBypassList="example.org" --proxyTestRequestsBypassList="*.com"`)。

`--proxyIgnoreSSLErrors`
: **型**: ブール値 <br>
**デフォルト**: `false`<br>
プライベートロケーションがプロキシを使用して Datadog にリクエストを送信する際は、SSL エラーを無視します。

`--dnsUseHost`
: **型**: ブール値 <br>
**デフォルト**: `true`<br>
ホストのローカル DNS 設定(例: `etc/resolv.conf` ファイルの設定)を最初に使用し、次に `dnsServer` パラメータで指定された DNS サーバーを使用します。

`--dnsServer`
: **型**: 文字列の配列 <br>
**デフォルト**: `["8.8.8.8","1.1.1.1"]`<br>
指定された順序で使用する DNS サーバーの IP アドレス(例: `--dnsServer="8.8.4.4" --dnsServer="8.8.8.8"`)。

`--variableOverride`
: **型**: 文字列 <br>
プライベートロケーションで実行されるテストで使用される変数を上書きします。形式: `VARIABLE=value`。
この方法でインポートされたすべての変数は難読化されます。

`--environmentVariableOverride`
: **型**: 文字列 <br>
プライベートロケーションで実行されるテストで使用される変数を、環境変数で上書きします。これには、コンテナ化された環境に環境変数をインポートする必要があります。
例えば、Docker では `docker run --env VARIABLE gcr.io/datadoghq/synthetics-private-location-worker --environmentVariableOverride VARIABLE` を使用します。
この方法でインポートされたすべての変数は難読化されます。

`--retryAPIErrors`
: **型**: ブール値 <br>
**デフォルト**: `false`<br>
API テストで発生したすべてのエラーを再試行します

`--allowCriticalInfraRequests`
: **型**: ブール値 <br>
**デフォルト**: `false`<br>
テストから重要なインフラストラクチャ(Vault、Consul、Nomad、Kubernetes API、kubelet、etcd、Docker Engine)へのリクエスト送信を許可します。ワーカーバージョン 1.76.0 以降では、プライベートロケーションはデフォルトでこれらのリクエストをブロックします。このブロック設定は `--allowedIPRanges` および `--allowedDomainNames` よりも優先されます。[重要なインフラストラクチャのブロック][7]を参照してください。

`--allowedIPRanges`
: **型**: 文字列の配列 <br>
**デフォルト**: `none`<br>
`--enableDefaultBlockedIpRanges` または `blockedIPRanges` によってブロックされた IP 範囲のうち、特定の IP や CIDR へのアクセスを許可します(例: `"allowedIPRanges.4": "10.0.0.0/8"`)。**注:** `allowedIPRanges` は `blockedIPRanges` よりも優先されます。[プライベートロケーションのネットワークセキュリティ強化][6]を参照してください。

`--blockedIPRanges`
: **型**: 文字列の配列 <br>
**デフォルト**: `none`<br>
`--enableDefaultBlockedIpRanges` パラメータを `true` に設定した場合にブロックされる IP 範囲に加えて、設定の有無にかかわらず特定の IP や CIDR へのアクセスをブロックします(例: `--blockedIPRanges.4="127.0.0.0/8" --blockedIPRanges.6="::1/128"`)。`--allowedDomainNames` パラメータで設定された許可ドメイン名は、`--blockedIPRanges` によってブロックされた IP 範囲をバイパスします。[プライベートロケーションのネットワークセキュリティ強化][6] を参照します。

`--enableDefaultBlockedIpRanges`
: **型**: Boolean <br>
**デフォルト**: `true` (ワーカーのバージョンが 1.76.0 以降の場合。それ以前のバージョンでは `false`)<br>
`--allowedIPRanges` または `--allowedDomainNames` パラメータで明示的に設定されたものを除き、予約済み IP 範囲 (IANA の [IPv4][4] および [IPv6][5] 特別用途アドレスレジストリ) を使用するエンドポイントを対象とした Synthetic テストをユーザーが作成できないようにします。[プライベートロケーションのネットワークセキュリティ強化][6] を参照します。

`--allowedDomainNames`
: **型**: Array <br>
**デフォルト**: `none`<br>
テストでドメイン名へのアクセスを許可します。`--blockedDomainNames` よりも優先されます (例: `--allowedDomainNames="*.example.com"`)。ドメイン名は完全なホスト名と一致し、`*` ワイルドカードをサポートします。許可されたドメイン名は、`--enableDefaultBlockedIpRanges` によってブロックされた予約済み IP 範囲を含め、IP ブロックリストをバイパスします。[プライベートロケーションのネットワークセキュリティ強化][6] を参照します。

`--blockedDomainNames`
: **型**: Array <br>
**デフォルト**: `none`<br>
テストでドメイン名へのアクセスを拒否します (例: `--blockedDomainNames="example.org" --blockedDomainNames="*.com"`)。[プライベートロケーションのネットワークセキュリティ強化][6] を参照します。

`--enableIPv6`
: **型**: Boolean <br>
**デフォルト**: `false`<br>
IPv6 を使用してテストを実行します。**注**: Docker での IPv6 は、Linux ホストでのみサポートされています。

`--version`
: **型**: Boolean <br>
**デフォルト**: `none`<br>
ワーカーのバージョン番号を表示します。

`--logFormat`
: **型**: String <br>
**デフォルト**: `pretty`<br>
ログ出力の形式を `"compact"`、`"pretty"`、`"pretty-compact"`、`"json"` から選択します。ログ形式を `json` に設定すると、Datadog で収集されたログが自動的に解析されます。

`--verbosity`
: **型**: Number <br>
**デフォルト**: `3`<br>
詳細レベルは `1` (エラーのみ) から `4` (デバッグログ以上) までです。コマンドラインからの詳細レベルの設定は、`-v`、`-vv`、`-vvv`、および `-vvvv` 引数で行います。<br><br>
詳細レベル| CLI 引数| JSON 設定オプション
-- | -- | --
DEBUG | `-vvvv` | `"verbosity": 4`
INFO (デフォルト) | `-vvv` | `"verbosity": 3`
WARNING | `-vv` | `"verbosity": 2`
ERROR | `-v` | `"verbosity": 1`

`--help`
: **型**: Boolean <br>
**デフォルト**: `none`<br>
ヘルプコマンドの出力を表示します。

## 環境変数 {#environment-variables}
コマンドオプションは、`DATADOG_API_KEY="...", DATADOG_WORKER_CONCURRENCY="15", DATADOG_TESTS_DNS_USE_HOST="true"` などの環境変数を使用して設定することもできます。複数の引数を受け入れるオプションには、JSON 文字列の配列表記 (`DATADOG_TESTS_DNS_SERVER='["8.8.8.8", "1.1.1.1"]'`) を使用します。
### サポートされている環境変数: {#supported-environment-variables}
`DATADOG_ACCESS_KEY`, `DATADOG_API_KEY`, `DATADOG_PRIVATE_KEY`, `DATADOG_PUBLIC_KEY_PEM`, `DATADOG_SECRET_ACCESS_KEY`, `DATADOG_SITE`, `DATADOG_WORKER_CONCURRENCY`, `DATADOG_WORKER_LOG_FORMAT`, `DATADOG_WORKER_LOG_VERBOSITY`, `DATADOG_WORKER_MAX_NUMBER_MESSAGES_TO_FETCH`, `DATADOG_WORKER_PROXY`, `DATADOG_TESTS_DNS_SERVER`, `DATADOG_TESTS_DNS_USE_HOST`, `DATADOG_TESTS_PROXY`, `DATADOG_TESTS_PROXY_ENABLE_CONNECT_TUNNEL`, `DATADOG_TESTS_PROXY_IGNORE_SSL_ERRORS`, `DATADOG_ALLOWED_IP_RANGES_4`, `DATADOG_ALLOWED_IP_RANGES_6`, `DATADOG_BLOCKED_IP_RANGES_4`, `DATADOG_BLOCKED_IP_RANGES_6`, `DATADOG_ENABLE_DEFAULT_BLOCKED_IP_RANGES`, `DATADOG_ENABLE_DEFAULT_WINDOWS_FIREWALL_RULES`, `DATADOG_ALLOWED_DOMAIN_NAMES`, `DATADOG_BLOCKED_DOMAIN_NAMES`, `DATADOG_ALLOW_CRITICAL_INFRA_REQUESTS`, `DATADOG_WORKER_ENABLE_STATUS_PROBES`, `DATADOG_WORKER_STATUS_PROBES_PORT`

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://hub.docker.com/r/datadog/synthetics-private-location-worker
[2]: https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/#pod-dns-config
[3]: https://csrc.nist.gov/projects/cryptographic-module-validation-program/certificate/4282
[4]: https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml
[5]: https://www.iana.org/assignments/iana-ipv6-special-registry/iana-ipv6-special-registry.xhtml
[6]: /ja/synthetics/platform/private_locations/network_security
[7]: /ja/synthetics/platform/private_locations/network_security#critical-infrastructure-blocking