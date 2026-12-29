---
description: Kubernetes クラスターに OpenTelemetry をインストールし、トレース、メトリクス、ログを Datadog に送信します。
further_reading:
- link: /opentelemetry/correlate/
  tag: ドキュメント
  text: OpenTelemetry データの関連付け
- link: /opentelemetry/config/hostname_tagging/
  tag: ドキュメント
  text: ホスト名とタグ付け
- link: /opentelemetry/compatibility/
  tag: ドキュメント
  text: Datadog と OpenTelemetry の互換性
title: 'クイックスタート: Kubernetes での OpenTelemetry'
---
## 概要 {#overview}

OpenTelemetry を使用して、Datadog で Kubernetes アプリケーションとインフラストラクチャを監視します。このクイックスタートでは、Collector をインストールし、アプリケーションにインストルメンテーションを追加して、Datadog でサービス、トレース、ログを確認できる場所を示します。

<div class="alert alert-info">Datadog でのガイド付きセットアップには、アプリ内の <a href="https://app.datadoghq.com/signup/setup/plan/opentelemetry">OpenTelemetry オンボーディング</a>を使用します。</div>

Datadog が推奨するプレビュー版の DDOT コンポーネント、またはアップストリームの OpenTelemetry コンポーネントを使用します。インストール手順は同じです。ステップ 1 で、[**DDOT**] タブまたは [**Upstream**](アップストリーム) タブでセットアップを選択します。両者の比較については、[セットアップの選択][25]を参照します。

このクイックスタートは Kubernetes 上で実行され、DDOT Collector も Kubernetes 上で動作します。他のプラットフォームでは、アップストリームの OpenTelemetry Collector または Datadog Agent を使用します。[OpenTelemetry データを Datadog に送信する][17]を参照します。

## 前提条件 {#prerequisites}

- `kubectl`を通じて cluster-admin 権限でアクセスできる Kubernetes クラスター。
- [Helm][4] v4 以降、および `curl`。
- [Datadog API キー][5]。
- Java、Python、Node.js、または .NET で記述され、クラスター内で Deployment として実行されるアプリケーション。

## 1. 設定 {#1-set-your-configuration}

このクイックスタートの残りの手順で使用するターミナルで、次の環境変数を設定します。

{{< tabs >}}
{{% tab "DDOT" %}}

**注**: DDOT SDK と DDOT Collector はプレビュー版です。

```shell
export DD_API_KEY="<DATADOG_API_KEY>"
export DD_SITE="<DATADOG_SITE>"
export DD_INSTALL_FLOW=ddot
export K8S_CLUSTER_TYPE="<CLUSTER_TYPE>"
export K8S_CLUSTER_NAME="<CLUSTER_NAME>"
export DEPLOYMENT_ENVIRONMENT_NAME="<ENVIRONMENT>"
```

インストーラーは、Datadog Operator と Datadog Agent も `datadog` 名前空間にインストールします。Datadog は、Live Debugger、Dynamic Instrumentation、リモート構成サンプリング、Continuous Profiler など、DDOT SDK の Datadog 固有の機能を利用するために、DDOT と並行して Datadog Agent を実行することを推奨しています。トレース、メトリクス、ログは、引き続き OTLP 経由で Collector に送信されます。[機能の互換性](/opentelemetry/compatibility/#feature-compatibility)を参照してください。Datadog Agent をインストールしない場合は、`DD_AGENT_ENABLED=false`も設定します。それがないと、これらの機能は利用できません。

[Full-Host Profiler](/profiler/enabling/full_host/)(限定提供)もインストールするには、`DD_HOST_PROFILER_ENABLED=true`を設定します。これには、カーネル 5.10 以降を搭載した Linux ノードと、Kubernetes 1.30 以降が必要です。

{{% /tab %}}
{{% tab "アップストリーム" %}}

```shell
export DD_API_KEY="<DATADOG_API_KEY>"
export DD_SITE="<DATADOG_SITE>"
export DD_INSTALL_FLOW=upstream
export K8S_CLUSTER_TYPE="<CLUSTER_TYPE>"
export K8S_CLUSTER_NAME="<CLUSTER_NAME>"
export DEPLOYMENT_ENVIRONMENT_NAME="<ENVIRONMENT>"
```

{{% /tab %}}
{{< /tabs >}}

プレースホルダーを置き換えます。

| 変数 | 値 |
|---|---|
| `DD_API_KEY` | Datadog API キー。|
| `DD_SITE` | [Datadog サイト][6]のドメイン。対象 {{< region-param key=dd_datacenter code="true" >}}の場合は {{< region-param key="dd_site" code="true" >}}. |
| `K8S_CLUSTER_TYPE` | `eks`、`gcp`、`aks`、または`other`。`eks`、`gcp`、および `aks`については、Collector がクラスター名を検出するため、`K8S_CLUSTER_NAME`は省略できます。|
| `K8S_CLUSTER_NAME` | `K8S_CLUSTER_TYPE`が`other`の場合に設定します。Kubernetesクラスターの名前（小文字、数字、ハイフンを使用）。Datadog では、クラスター名が Kubernetes Explorer に表示されます。|
| `DEPLOYMENT_ENVIRONMENT_NAME` | `staging`など、すべてのデータの`env`タグ（小文字、数字、ハイフンを使用）。省略した場合、インストーラーは`production`を使用します。|

## 2. インストーラーの実行 {#2-run-the-installer}

1. インストーラーを実行します。

   ```shell
   DD_INSTALL_SOURCE=docs bash -c "$(curl -fsSL https://raw.githubusercontent.com/DataDog/opentelemetry-examples/v0.1.0/guides/kubernetes/configuration/opentelemetry-kube-stack/install)"
   ```

2. OpenTelemetry Operator の準備が完了するまで待機してから、ポッドを一覧表示します。OpenTelemetry Operator は、準備完了後に開始されたポッドのみをインストルメント化します。

   ```shell
   kubectl rollout status deployment/opentelemetry-kube-stack-opentelemetry-operator -n opentelemetry-operator-system --timeout=5m
   kubectl get pods -n opentelemetry-operator-system
   ```

   1〜2 分以内に、これらのポッド (OpenTelemetry Operator、kube-state-metrics、`cluster` Collector、および各ノードの `daemon` Collector 1 つ) が `Running`になります。

## 3. アプリケーションのインストルメンテーション {#3-instrument-your-application}

DDOT を使用する場合、アプリケーションにすでに SDK が含まれている場合は、アノテーションを追加する前に[既存のデプロイメントを適応させる][28]を参照します。

1. Deployment のポッドテンプレートに言語アノテーションを追加します。`<DEPLOYMENT_NAME>`と `<NAMESPACE>`を Deployment の名前と名前空間に、`<LANGUAGE>`を `java`、`python`、`nodejs`、または `dotnet`に置き換えます: 

   ```shell
   kubectl patch deployment <DEPLOYMENT_NAME> -n <NAMESPACE> --type merge -p '{"spec":{"template":{"metadata":{"annotations":{"instrumentation.opentelemetry.io/inject-<LANGUAGE>":"opentelemetry-operator-system/opentelemetry-kube-stack"}}}}}'
   kubectl rollout status deployment/<DEPLOYMENT_NAME> -n <NAMESPACE> --timeout=5m
   ```

   このパッチにより、DDOT を使用する場合は DDOT SDK、Upstream を使用する場合はアップストリームの OpenTelemetry SDK でインストルメント化された状態で、ポッドが再起動します。2番目のコマンドは、再起動が完了するのを待機します。SDK は `daemon` Collector にデータを送信するため、エンドポイントを設定する必要はありません。

2. アプリケーションにいくつかリクエストを送信して、トレースを生成させます。

## 4. Datadog でのデータ確認 {#4-verify-your-data-in-datadog}

データは数分以内に表示されます。`<SERVICE_NAME>`は、別のサービス名を設定していない限り、デプロイメントの名前です。`<ENVIRONMENT>`は、ステップ 1 で設定した値です。

| 確認項目| 確認場所| 表示内容|
|---|---|---|
| サービス | [Catalog][9]: 環境を `<ENVIRONMENT>`に設定し、`<SERVICE_NAME>`を検索します。| リクエスト、エラー、レイテンシーが表示されるサービスページ。|
| トレース | [Trace Explorer][10]: `service:<SERVICE_NAME> env:<ENVIRONMENT>`を検索します。| スパンを確認するために開くことができるトレース。|
| ログ | [Log Explorer][15]: `service:<SERVICE_NAME> env:<ENVIRONMENT>`を検索します。| アプリケーションのログ。|

## トラブルシューティング{#troubleshooting}

### Datadog にデータが表示されない {#no-data-in-datadog}

`DD_SITE`が Datadog サイトと一致し、API キーが有効であることを確認します。`daemon` Collector のログでエクスポートエラーを検索します: 

```shell
kubectl logs -n opentelemetry-operator-system daemonset/opentelemetry-kube-stack-daemon-collector | grep -iE "403|401|forbidden|exporting failed"
```

`403`または `401`は、通常、API キーまたはサイトが間違っていることを意味します。

### サービスが表示されない {#your-service-doesnt-appear}

アノテーションにアプリケーションの言語が指定されていることを確認します。指定されている場合、ポッドはOpenTelemetry Operatorの準備が整う前に起動した可能性があります。ポッドがインストルメンテーションを適用した状態で起動するよう、Deployment を再起動します: 

```shell
kubectl rollout restart deployment <DEPLOYMENT_NAME> -n <NAMESPACE>
```

詳細については、[OpenTelemetry Troubleshooting][16]を参照します。

## 構成の変更 {#change-your-configuration}

インストーラーは、[OpenTelemetry Kube Stack][7] Helm チャートをインストーラー独自の values ファイルと共にインストールします。構成を変更するには、変更内容を values ファイルに記述します。次に、ステップ 1 の変数を設定した状態で、ファイルがあるフォルダーからインストーラーを再度実行します: 

```shell
DD_INSTALL_SOURCE=docs bash -c "$(curl -fsSL https://raw.githubusercontent.com/DataDog/opentelemetry-examples/v0.1.0/guides/kubernetes/configuration/opentelemetry-kube-stack/install)" install my-values.yaml
```

インストーラーは、インストーラー独自の values ファイルに重ねて、指定したファイルを適用します。設定可能な項目については、[インストーラーの README][24]を参照します。

## 次のステップ {#next-steps}

- **サービスのインストルメンテーションを追加**: [ステップ 3](#3-instrument-your-application)と同様に、各サービスの Deployment にアノテーションを追加します。カスタムスパンとメトリクスを追加するには、[アプリケーションのインストルメンテーション][8]を参照します。
- **データにタグを付ける**: Datadog が `service.name`、`deployment.environment.name`、`service.version` をどのように使用するかについては、[統合サービスタグ付け][18]を参照してください。
- **Collector を自分で管理する (オプション)**: インストーラーの代わりに独自の Helm チャートまたは OpenTelemetry Operator の構成を使用して Collector をインストールおよび管理するには、[Kubernetes への DDOT Collector のインストール][19]または[アップストリーム OpenTelemetry Collector のセットアップ][20]を参照してください。

## アンインストール{#uninstall}

<div class="alert alert-warning">アンインストールスクリプトは、 <code>opentelemetry-operator-system</code>,<code>cert-manager</code>、および <code>datadog</code> 名前空間を削除します。また、cert-manager、OpenTelemetry Operator、および Datadog Operator のカスタムリソース定義も削除します。これにより、別途インストールした Datadog Agent など、他のツールが作成したリソースを含め、クラスター内の一致するすべてのリソースが削除されます。</div>

1. Deployment からアノテーションを削除します。ポッドはインスツルメンテーションなしで再起動します: 

   ```shell
   kubectl patch deployment <DEPLOYMENT_NAME> -n <NAMESPACE> --type json -p '[{"op":"remove","path":"/spec/template/metadata/annotations/instrumentation.opentelemetry.io~1inject-<LANGUAGE>"}]'
   ```

2. アンインストールスクリプトを実行し、確認を求められたら `yes` と入力します: 

   ```shell
   bash -c "$(curl -fsSL https://raw.githubusercontent.com/DataDog/opentelemetry-examples/v0.1.0/guides/kubernetes/configuration/opentelemetry-kube-stack/uninstall)"
   ```

## 参考文献 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[4]: https://helm.sh/docs/intro/install/
[5]: /ja/account_management/api-app-keys/#api-keys
[6]: /ja/getting_started/site/
[7]: https://github.com/open-telemetry/opentelemetry-helm-charts/tree/main/charts/opentelemetry-kube-stack
[8]: /ja/opentelemetry/instrument/
[9]: https://app.datadoghq.com/software
[10]: https://app.datadoghq.com/apm/traces
[15]: https://app.datadoghq.com/logs
[16]: /ja/opentelemetry/troubleshooting/
[17]: /ja/opentelemetry/setup/
[18]: /ja/opentelemetry/correlate/#prerequisite-unified-service-tagging
[19]: /ja/opentelemetry/setup/ddot_collector/kubernetes/
[20]: /ja/opentelemetry/setup/collector_exporter/?tab=kubernetes
[24]: https://github.com/DataDog/opentelemetry-examples/tree/v0.1.0/guides/kubernetes/configuration/opentelemetry-kube-stack#readme
[25]: /ja/opentelemetry/#choose-a-setup
[28]: https://github.com/DataDog/opentelemetry-examples/blob/v0.1.0/guides/kubernetes/configuration/opentelemetry-kube-stack/ddot/ADAPT-EXISTING-CONFIG.md