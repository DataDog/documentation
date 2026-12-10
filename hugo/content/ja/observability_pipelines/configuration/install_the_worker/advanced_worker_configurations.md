---
aliases:
- /ja/observability_pipelines/setup_opw/
- /ja/observability_pipelines/advanced_configurations/
description: Worker のブートストラップオプションおよびその他の設定オプションについて学習します。
disable_toc: false
further_reading:
- link: /observability_pipelines/sensitive_data_redaction/
  tag: ドキュメント
  text: Observability Pipelines によるデータ秘匿化の編集
- link: /observability_pipelines/configuration/update_existing_pipelines/
  tag: ドキュメント
  text: 既存のパイプラインの更新
title: 高度な Worker 設定
---
## 概要 {#overview}

このドキュメントでは、Observability Pipelines Worker の [ブートストラップ](#bootstrap-options)、[その他の Worker 設定オプション](#other-worker-configuration-options)、および [ヘルスチェックエンドポイントとライブネスプローブおよびレディネスプローブを有効にする](#enable-the-health-check-endpoint-and-the-liveness-and-readiness-probes)方法について説明します。

## ブートストラップオプション {#bootstrap-options}

<div class="alert alert-danger">パイプラインで指定するすべての設定ファイルのパスは、次の場所の配下に置く必要があります <code>/DD_OP_DATA_DIR/config</code>.
OPW の実行中にその場所にあるファイルを変更すると、悪影響が生じる可能性があります。
</div>

パイプラインをセットアップする前に、インフラストラクチャ内で Observability Pipelines Worker をブートストラップします。これらの環境変数は、パイプラインの環境変数とは別個のものです。関連するディレクトリおよびファイルの場所は次のとおりです。

- デフォルトのデータディレクトリ: `/var/lib/observability-pipelines-worker`
- ブートストラップファイル: `/etc/observability-pipelines-worker/bootstrap.yaml`
- 環境変数ファイル: `/etc/default/observability-pipelines-worker`

**注**: `DD_OP_DATA_DIR`は、1 つの Observability Pipelines Worker のみが所有できます。複数の Worker がある場合は、一意のデータディレクトリを使用する必要があります。

ブートストラップオプションを設定するには、次のいずれかの操作を行います。
- 環境変数を使用します。
- `bootstrap.yaml`を作成し、`--bootstrap-config /path/to/bootstrap.yaml`を使用して Worker インスタンスを起動します。

以下は、ブートストラップオプション、それに関連するパイプライン環境変数、および両方が設定されている場合にブートストラップ値と環境変数のどちらが優先されるか（優先順位）のリストです。

`api`
: **パイプライン環境変数**: `DD_OP_API_ENABLED`
: **優先度**: `DD_OP_API_ENABLED`
: 設定例: 
: &nbsp;&nbsp;&nbsp;&nbsp;`api`:<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;`enabled`: `true`<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;`address`: `"127.0.0.1:8686" # optional`
: 注: : `address`の設定は任意です。これは、API がバインドするネットワークアドレスです。Docker コンテナ内で Worker を実行している場合は、`0.0.0.0`にバインドします。そうしないと、API はコンテナの外部に公開されません。
: **説明**: Observability Pipelines Worker API を有効にすると、`tap`または `top`コマンドで Worker のプロセスを確認できるようになります。詳細については、[Worker の run、tap、top コマンド][8]を参照してください。[パイプラインをセットアップする][7]際に提供される Helm チャートを使用している場合、API はすでに有効になっています。そうでない場合は、`/etc/observability-pipelines-worker/bootstrap.yaml`内で環境変数 `DD_OP_API_ENABLED`が `true`に設定されていることを確認してください。これにより、API は `localhost`のポート `8686`でリッスンするように設定されます。これは `tap`の CLI が想定する設定です。
<br><br>`/health`エンドポイントを公開する方法については、[ライブネスプローブとレディネスプローブの有効化](#enable-the-health-check-endpoint-and-the-liveness-and-readiness-probes)を参照してください。

`api_key`
: **パイプライン環境変数**: `DD_API_KEY`
: **優先度**: `DD_API_KEY`
: **説明**: この環境変数用に [Datadog API キー][1]を作成します。API キーには [Remote Configuration][6]を有効にする必要があります。Remote Configuration に実装されている保護手段については、[セキュリティに関する考慮事項][11]を参照してください。

`data_dir`
: **パイプライン環境変数**: `DD_OP_DATA_DIR`
: **優先度**: `DD_OP_DATA_DIR`
: **説明**: データディレクトリ(任意、デフォルトは : `/var/lib/observability-pipelines-worker`)。これは、Observability Pipelines Worker がローカル状態に使用するファイルシステムディレクトリです。

`pipeline_id`
: **パイプライン環境変数**: `DD_OP_PIPELINE_ID`
: **優先度**: `DD_OP_PIPELINE_ID`
: **説明**: この環境変数用に [Observability Pipelines のパイプライン ID][2]を作成します。

`proxy`
: **パイプライン環境変数**: `DD_PROXY_HTTP`、`DD_PROXY_HTTPS`、`DD_PROXY_NO_PROXY`
: Observability Pipelines Worker のプロキシサーバーを設定します。Worker のプロキシ設定は、[Datadog Agent][4]の場合と同じように機能します。
: **優先度**: 設定は Worker プロセス全体に適用されます。HTTP プロキシと HTTPS プロキシの値は、次の順序で解決されます。
<br>&nbsp;&nbsp;&nbsp;1. `DD_PROXY_HTTP(S)`
<br>&nbsp;&nbsp;&nbsp;2. `HTTP(S)_PROXY`
<br>&nbsp;&nbsp;&nbsp;3. `proxy`
:
: プロキシ設定の例:
: &nbsp;&nbsp;&nbsp;&nbsp;`proxy`:<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;`enabled`: `true`<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;`https`: `https://foo.bar:3128`
: **説明**: Observability Pipelines Worker は、Squid などのフォワードプロキシを介して外部リクエストをルーティングできます。フォワードプロキシは、Observability Pipelines Worker からのクライアントリクエストをインターネットに転送します。これらは、特定のドメイン、ポート、またはプロトコルへのアクセスを禁止または許可する Web ファイアウォールとして使用できます。フォワードプロキシは通常 SSL を終端しないため、リクエストの内容にアクセスできません。これらはクライアントと宛先の間でパケットをやり取りするだけです。[HTTPトンネル][5]は、フォワードプロキシを介した通信を保護するために使用されます。
: **注**: 
: <li style="list-style-type: '- '">このオプションは、Observability Pipelines Worker 2.1 以降で使用できます。</li>
: <li style="list-style-type: '- '">Observability Pipelines Worker は、HAProxy や NGINX などのリバースプロキシを介して外部リクエストをルーティングできません。</li>
: <li style="list-style-type: '- '">この <code>DD_PROXY_HTTP(S)</code> および <code>HTTP(S)_PROXY</code> 環境変数は、Worker がそれらを解決できるように、あらかじめ環境にエクスポートしておく必要があります。これらを Worker のインストールスクリプトの先頭に付加することはできません。</li>

`secret`
: **パイプライン環境変数**: なし
: **優先度**: 該当なし
: **説明**: Worker をシークレットマネージャーに接続します。設定情報については、[シークレット管理][12]を参照してください。

`site`
: **パイプライン環境変数**: `DD_SITE`
: **優先度**: `DD_SITE`
: **説明**: 利用する Datadog サイト(任意、デフォルト: `datadoghq.com`)。
: 詳細については、[サイトの使用開始][3]を参照してください。

`tags: []`
: **パイプライン環境変数**: `DD_OP_TAGS`
: **優先度**: `DD_OP_TAGS`
: **説明**: 内部メトリクスとともに報告されるタグです。Remote Configuration のデプロイ対象となる Observability Pipelines インスタンスの絞り込みに使用できます。

`threads`
: **パイプライン環境変数**: `DD_OP_THREADS`
: **優先度**: `DD_OP_THREADS`
: **説明**: 処理に使用するスレッド数(任意、デフォルト: 利用可能なコア数)。

## その他の Worker 構成オプション{#other-worker-configuration-options}

### ホスト名を割り当てる{#assign-a-hostname}

`VECTOR_HOSTNAME` 環境変数を使用して一意のホスト名を割り当て、Worker の識別を容易にします。

### グレースフルシャットダウンの制限時間を設定する{#set-the-graceful-shutdown-time-limit}

`DD_OP_GRACEFUL_SHUTDOWN_LIMIT_SECS` 環境変数を使用して、グレースフルシャットダウン中に Worker がコンポーネントを停止する前に、バッファリングされたイベントをドレインしようとする時間を設定します。デフォルトは 60 秒です。詳細については、[グレースフルシャットダウンとドレイン][14]を参照してください。

**注**: `DD_OP_GRACEFUL_SHUTDOWN_LIMIT_SECS` 環境変数は、Worker バージョン 2.19.0 以降で使用可能です。

## ヘルスチェックエンドポイントと、生存性プローブおよび準備状態プローブを有効にする{#enable-the-health-check-endpoint-and-the-liveness-and-readiness-probes}

ロードバランサーのヘルスチェックを `/health` エンドポイントで構成し、Worker が稼働していることを確認します。Worker の前にロードバランサーをセットアップするためのその他の推奨事項については、[ロードバランサーの構成][13]を参照してください。

Kubernetes の場合、生存性プローブと準備状態プローブは、[Helm チャート][9]および [values.yaml][10] ファイルでデフォルトで有効になっています。これらのプローブは、`/health` エンドポイントではなく、Worker API (アプリケーションプログラミングインターフェース) ポート上の TCP (Transmission Control Protocol) ソケットをチェックします。

VM (仮想マシン) ベースなどの他のインストールでは、`DD_OP_API_ENABLED` を `true` に設定し、`DD_OP_API_ADDRESS` を `0.0.0.0:8686` に設定して、`/health` エンドポイントを公開する必要があります。構成例:

```
api:
  enabled: true
  address: "0.0.0.0:8686"
```

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/organization-settings/api-keys
[2]: https://app.datadoghq.com/observability-pipelines
[3]: /ja/getting_started/site/
[4]: /ja/agent/configuration/proxy/?tab=linux#environment-variables
[5]: https://en.wikipedia.org/wiki/HTTP_tunnel
[6]: /ja/remote_configuration
[7]: /ja/observability_pipelines/set_up_pipelines/
[8]: /ja/observability_pipelines/install_the_worker/worker_commands/#run-tap-or-top-the-worker
[9]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml#L33-L40
[10]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml#L303-L329
[11]: /ja/remote_configuration/#security-considerations
[12]: /ja/observability_pipelines/configuration/secrets_management/
[13]: /ja/observability_pipelines/scaling_and_performance/best_practices_for_scaling_observability_pipelines/#load-balancer-configurations
[14]: /ja/observability_pipelines/scaling_and_performance/buffering_and_backpressure/#graceful-shutdown-and-draining