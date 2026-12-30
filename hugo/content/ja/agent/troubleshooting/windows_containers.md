---
further_reading:
- link: /containers/docker/?tab=windows
  tag: ドキュメント
  text: Docker Agent
- link: /containers/kubernetes/
  tag: ドキュメント
  text: Kubernetes Agent
- link: /agent/troubleshooting/
  tag: ドキュメント
  text: Agent のトラブルシューティング
- link: /containers/guide/kubernetes-windows-deployments
  tag: ドキュメント
  text: Windows ノードを含む Kubernetes への Datadog Agent のインストール
title: Windows コンテナの問題
---
このページでは、コンテナ化された Windows アプリケーションの監視に関する既知の問題と未解決の問題について説明します。混合ノードの Kubernetes クラスターでの初期設定については、[Windows ノードを含む Kubernetes への Datadog Agent のインストール][1]を参照します。

## 一般的な問題 {#common-issues}

コンテナ化された Windows アプリケーションの監視には、Datadog Agent 7.19 以降が必要です。

サポートされている OS(オペレーティングシステム)のバージョンは次のとおりです。
- Windows Server 2019 (LTSC(長期サービスチャネル) / 1809)
- Windows Server 2019 1909 (Agent 7.39 まで、Microsoft によるサポートは終了しています)
- Windows Server 2019 2004 または 20H1 (Agent 7.39 まで、Microsoft によるサポートは終了しています)
- Windows Server 2019 20H2 (Agent 7.33 から 7.39 まで、Microsoft によるサポートは終了しています)
- Windows Server 2022 LTSC (Agent 7.34 以降)

Hyper-V 分離モードはサポートされていません。

ディスク、IO(入出力)、ネットワークのホストメトリクスは無効になっています。これらは Windows Server でサポートされていないため、Agent チェックはデフォルトで無効になっています。

## Docker の問題 {#docker-issues}

ライブプロセスはコンテナ内には表示されません (Datadog Agent を除く)。

## Kubernetes の問題 {#kubernetes-issues}

ライブプロセスはコンテナ内には表示されません (Datadog Agent を除く)。

### 混合クラスター (Linux + Windows) {#mixed-clusters-linux-windows}

混合ノードクラスターに Datadog Agent をデプロイする推奨方法については、[Windows ノードを含む Kubernetes への Datadog Agent のインストール][1]を参照します。このセットアップでは、クラスターレベルの監視用に 1 つの Cluster Agent デプロイメントと、2 つの DaemonSet (Linux ノード用と Windows ノード用)をデプロイします。各 Agent ポッドは、自身のノードを監視します。DaemonSet は、`nodeSelector` と `nodeAffinity` のルールを使用して、適切なノードにポッドをスケジュールします。

ノードにデフォルトの `kubernetes.io/os: linux` および `kubernetes.io/os: windows` ラベルがない場合、デフォルトの DaemonSet セットアップは失敗します。各ノードに一致するラベルを追加します。

### Windows デプロイメントで利用できる設定オプションの制限 {#limited-configuration-options-for-windows-deployments}

<div class="alert alert-info">Windows ノードに Agent をデプロイする際、 <code>DatadogAgent</code> リソースのみを使用することはサポートされていません。</div>

一部の機能は、Windows Kubernetes ノードでは利用できません。一覧については、[Windows デプロイメントで利用できる設定オプションの制限][2]を参照します。

### Windows デプロイメントで利用できるメトリクスの制限 {#limited-metrics-for-windows-deployments}

プラットフォームの制限により、Windows ノード上の Agent ポッドは標準メトリクスの一部のみを報告します。一覧については、[収集されるデータ][3]を参照します。

### HostPort for APM or DogStatsD {#hostport-for-apm-or-dogstatsd}

`HostPort` は、基盤となる OS のバージョンと CNI(コンテナネットワークインターフェース)プラグインに応じて、Kubernetes で部分的にサポートされています。
`HostPort` を機能させるための要件は次のとおりです。

* Windows Server のバージョンは 1909 以上である必要があります
* CNI プラグインは `portMappings` 機能をサポートしている必要があります

次の CNI プラグインがこの機能をサポートしています。

* 公式 `win-bridge` プラグイン (バージョン 0.8.6 以降) - GKE(Google Kubernetes Engine)で使用
* Azure CNI プラグイン - AKS(Azure Kubernetes Service)で使用
* `vpc-bridge` プラグイン (Kubernetes 1.27.1 以降) - EKS(Amazon Elastic Kubernetes Service)で使用

セットアップがこれらの要件を満たしていない場合、APM と DogStatsD は、Tracer と Agent 間でポッド間ネットワークが構成されている場合にのみ機能します。ポッド間ネットワークをセットアップするには、[Kubernetes サービスベースの通信][4]を使用します。

### Kubelet チェック {#kubelet-check}

Kubernetes のバージョンによっては、一部の Kubelet メトリクスが利用できない (または Kubelet チェックがタイムアウトする)場合があります。
最適に利用するには、Datadog Agent v7.19.2 以降で次のいずれかを使用します。

* Kubelet v1.16.13 以降 (GKE では v1.16.11 以降)
* Kubelet v1.17.9 以降 (GKE では v1.17.6 以降)
* Kubelet v1.18.6+
* Kubelet v1.19 以降

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/containers/guide/kubernetes-windows-deployments
[2]: /ja/containers/guide/kubernetes-windows-deployments#limited-configuration-options-for-windows-deployments
[3]: /ja/containers/guide/kubernetes-windows-deployments#data-collected
[4]: /ja/tracing/guide/setting_up_apm_with_kubernetes_service