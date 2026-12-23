---
algolia:
  tags:
  - ebpf
  - ebpf profiler
  - full-host profiler
  - full host profiler
  - host profiler
  - opentelemetry ebpf profiler
  - otel profiler
  - otel ebpf
aliases:
- /ja/profiler/enabling/ebpf/
- /ja/profiler/ebpf/
description: OpenTelemetry (OTel) eBPF Profiler を基盤とする Datadog Full-Host Profiler
  を有効にして、Kubernetes ノード上のすべてのプロセスにわたって CPU プロファイルを収集します。
further_reading:
- link: getting_started/profiler
  tag: ドキュメント
  text: プロファイラーの使用開始
- link: https://www.datadoghq.com/blog/datadog-opentelemetry/
  tag: ブログ
  text: Datadog OpenTelemetry (DDOT) を使用した、自分のペースでの OpenTelemetry への移行
title: Full-Host Profiler の有効化
---
{{< callout url="#" btn_hidden="true" header="限定公開" >}}
Full-Host Profiler は現在、限定公開中です。プロファイラーが最初にデータを送信した時点から 14 日間、無料で試せます。トライアル終了後も継続して使用する場合は、Datadog アカウントチームにお問い合わせください。
{{< /callout >}}

Full-Host Profiler は、アプリケーションを変更または再起動することなく、Kubernetes ノード上のすべてのプロセスにわたって CPU プロファイルを収集します。これは DaemonSet として実行され、[OpenTelemetry eBPF Profiler][1] を基盤としています。

## ユースケース {#use-cases}

Full-Host Profiler を使用して、以下のことが可能です。

- **フリート全体の CPU 使用状況を把握**: 各サービスに計装を施すことなく、クラスター内のすべてのプロセスをプロファイリングします。
- **ネイティブおよびサードパーティのワークロードをプロファイリング**: C、C++、Rust のサービスに加え、プロキシやデータベースなどのサードパーティ製またはオープンソースのコンポーネントをプロファイリングします。
- **ランタイムの境界を越えてデバッグ**: Python、Java、Node.js からネイティブライブラリやカーネルに至るまでの CPU 使用状況を追跡します。
- **OpenTelemetry ベースのプロファイリングを使用**: Datadog Agent と併用するか、OpenTelemetry Helm または Operator を使用してスタンドアロンで、プロファイルを OTLP 経由でエクスポートします。

## サポートされている環境 {#supported-environments}

| 要件 | サポート対象 |
|---|---|
| オペレーティングシステム | Linux |
| カーネル | 5.10 以降 |
| CPU アーキテクチャ | `amd64` または `arm64` |
| Kubernetes ワークロード | `hostPID: true` を使用するホストレベルの DaemonSet (セルフマネージド Kubernetes、EKS on EC2、GKE Standard、AKS VM ノードプール) |
| Kubernetes バージョン | スタンドアロンの OpenTelemetry の例では 1.30 以降 |

**サポート対象外**: ホストまたは VM への直接インストール、Kubernetes を使用しない Docker、サーバーレスランタイム、およびホストレベルの DaemonSet を使用しない Kubernetes モード (EKS on Fargate、GKE Autopilot、AKS 仮想ノードなど)。

### サポートされている言語とランタイム {#supported-languages-and-runtimes}

Full-Host Profiler は、コードの変更やコンパイラフラグなしで、コンパイル済みバイナリとマネージドランタイムまたはインタープリタ型ランタイムをプロファイリングします:

- **コンパイル済みおよびネイティブ**: C、C++、Rust、Go、Zig に加え、Linux カーネルとシステムライブラリ ([デバッグシンボル](#debug-symbols)を参照)。
- **マネージドおよびインタープリタ型**: JVM (HotSpot)、Python、Ruby、PHP、Node.js (V8)、.NET、Perl、Erlang。

## デプロイメント {#deployment}

Kubernetes クラスターに合うデプロイ方法を選択します。

{{< tabs >}}
{{< tab "Datadog Agent" >}}

<p>クラスターで既に Datadog Agent (Agent の Collector を含む) が実行されている場合は、この方法を使用します。Full-Host Profiler は Agent DaemonSet のサイドカーとして実行されるため、Agent はインフラストラクチャのメタデータでプロファイルを補完します。</p>

{{< whatsnext desc=" " >}}
{{< nextlink href="https://github.com/DataDog/datadog-agent/blob/821030c6b54100dc7aa7692eee95019866a22f33/cmd/host-profiler/deploy/bundled/helm.md" tag="GitHub" >}}Datadog Helm チャートガイド{{< /nextlink >}}
{{< nextlink href="https://github.com/DataDog/datadog-agent/blob/821030c6b54100dc7aa7692eee95019866a22f33/cmd/host-profiler/deploy/bundled/operator.md" tag="GitHub" >}}Datadog Operator ガイド{{< /nextlink >}}
{{< /whatsnext >}}

{{< /tab >}}
{{< tab "OpenTelemetry" >}}

<p>Datadog Agent を使わず、OpenTelemetry ツールを使用してデプロイする場合は、この方法を使用します。Full-Host Profiler は独立した OpenTelemetry Collector DaemonSet として実行され、他の Collector ディストリビューションと並行して実行できます。これらの例には Kubernetes 1.30 以降が必要です。</p>

{{< whatsnext desc=" " >}}
{{< nextlink href="https://github.com/DataDog/datadog-agent/blob/821030c6b54100dc7aa7692eee95019866a22f33/cmd/host-profiler/deploy/standalone/helm.md" tag="GitHub" >}}OpenTelemetry Helm チャートガイド{{< /nextlink >}}
{{< nextlink href="https://github.com/DataDog/datadog-agent/blob/821030c6b54100dc7aa7692eee95019866a22f33/cmd/host-profiler/deploy/standalone/operator.md" tag="GitHub" >}}OpenTelemetry Operator ガイド{{< /nextlink >}}
{{< /whatsnext >}}

{{< /tab >}}
{{< /tabs >}}

### リソース使用量 {#resource-usage}

高密度の Kubernetes クラスターを対象とした Datadog のテストでは、Full-Host Profiler はノードあたり平均約 15m CPU と 350 MB のメモリを使用します (実際の使用量は、ノード密度、プロセスの生成・終了の頻度、デバッグシンボルの処理によって異なります)。デプロイの例では、デフォルトのコンテナ制限として `500m` CPU と `1Gi` メモリを設定します。調整方法については、[どの程度のオーバーヘッドが見込まれますか？][2] を参照してください。

## デプロイ後{#after-deploying}

プロファイルは数分以内に [Datadog Profiler][3] ページに表示されます。Continuous Profiler を使用したパフォーマンス調査を開始するには、[プロファイラーの使用開始][4] を参照してください。

### サービスの命名{#service-naming}

<div class="alert alert-info">個別に識別したい各ワークロードで、<b>OTEL_SERVICE_NAME</b> または <b>DD_SERVICE</b> を設定します。両方が設定されている場合、Datadog は <b>DD_SERVICE</b> を使用します。</div>

サービス名を設定しない場合、プロファイラーはバイナリ名を使用します。インタープリタ型言語の場合、これはインタープリタ名 (`java` または `python` など) になるため、同じランタイムを使用する複数のサービスがグループ化されます。

また、`OTEL_RESOURCE_ATTRIBUTES`で`DD_ENV`と`DD_VERSION`、または`deployment.environment.name`と`service.version`を設定して、環境やバージョンごとにプロファイルをフィルタリングすることもできます。優先順位の詳細については、[Full-Host Profiler はサービスにどのように名前を付けますか？][5] を参照してください。

### デバッグシンボル{#debug-symbols}

C、C++、Rust、Go などのコンパイル言語では、プロファイルに関数名を表示するためにデバッグシンボルが必要です。

Full-Host Profiler は、デバッグシンボルがローカルで利用可能な場合、Datadog にアップロードします。本番環境のバイナリからシンボルが除去されている場合は、[デバッグシンボルのアップロード][6] を参照してください。

## セキュリティ{#security}

ノード上のすべてのプロセスをプロファイリングするために、Full-Host Profiler にはホストレベルのプロセスの可視性が必要ですが、特権コンテナとしては実行されません。デプロイメントガイドでは、そのアクセスを以下のように制限しています。

- **最小限の権限**: `hostPID: true` で実行し、デフォルトの Linux ケーパビリティを削除して、eBPF プロファイリングに必要なものだけを追加します (`CAP_SYS_ADMIN` は使用しません)。
- **強化されたコンテナ**: 読み取り専用のルートファイルシステムを使用し、デフォルトですべてを拒否する seccomp プロファイルを適用し、デプロイの例では非 root ユーザーとして実行します。
- **オプションの AppArmor**: バイナリの実行を制限するプロファイルを提供します。

Linux ケーパビリティの完全な一覧、SELinux に関する注意事項、ネットワークポリシーについては、[Full-Host Profiler にはどのようなセキュリティ権限が必要ですか？][7] を参照してください。

## OpenTelemetryとの関係 {#relationship-to-opentelemetry}

Full-Host Profiler は、[OpenTelemetry eBPF Profiler][1] を基盤とする OpenTelemetry Collector ディストリビューションであり、OpenTelemetry Protocol (OTLP) を介してプロファイルをエクスポートします。

OTLP Profiles シグナルは [Alpha][8] 段階であり、シグナルとアップストリームの eBPF Profiler はいずれも活発に開発されているため、アップストリームのリリースで破壊的変更やパフォーマンスの変化が生じる可能性があります。Datadog は、OTLP Profiles シグナル、OpenTelemetry eBPF Profiler、およびトレースとプロファイルの関連付けの基礎となる [プロセス][9] と [スレッド][10] のコンテキスト共有仕様に対して、アップストリームで積極的に貢献しています。

これらのアップストリームコンポーネントを基盤とする Datadog ディストリビューションは、Datadog によって本番環境での使用がサポートされており、以下が追加されています:

- **大規模環境でテスト済みのデフォルト設定**: 数千台のホストを対象にオーバーヘッドと安定性がテストされた構成。
- **デバッグシンボルの自動アップロード**: 別途 CI ステップを実行せずに、C、C++、Go、Rust のバイナリのローカルデバッグシンボルをアップロードします (詳細は [デバッグシンボル](#debug-symbols)を参照)。
- **強化されたコンテナセットアップ**: 非 root での実行のサポート、seccomp プロファイル、およびオプションの AppArmor プロファイル (詳細は [セキュリティ](#security)を参照)。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-ebpf-profiler
[2]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/faq.md#what-overhead-should-i-expect
[3]: https://app.datadoghq.com/profiling
[4]: /ja/getting_started/profiler/
[5]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/faq.md#how-does-the-host-profiler-name-services
[6]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/faq.md#do-i-need-debug-symbols
[7]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/faq.md#what-security-privileges-does-the-host-profiler-require
[8]: https://opentelemetry.io/blog/2026/profiles-alpha/
[9]: https://github.com/open-telemetry/opentelemetry-specification/pull/4719
[10]: https://github.com/open-telemetry/opentelemetry-specification/pull/4947