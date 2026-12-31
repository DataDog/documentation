---
further_reading:
- link: profiler/enabling/full_host
  tag: ドキュメント
  text: Full-Host Profiler の有効化
private: true
title: Full-Host Profiler のデプロイ
---
{{< callout url="#" btn_hidden="true" header="限定提供" >}}
Full-Host Profiler は限定提供中です。プロファイラーが最初にデータを送信した時点から 14 日間、無料で試用できます。試用期間終了後も継続して使用する場合は、Datadog アカウントチームにお問い合わせください。
{{< /callout >}}

続行する前に、Full-Host Profiler の[サポートされている環境][1]を確認します。

Kubernetes クラスターの管理方法に対応するタブを選択します。Datadog Agent がすでにインストールされている場合 (Agent の Collector を含む) は、Agent がインフラストラクチャメタデータでプロファイルを強化できるよう、Datadog Agent のタブを使用します。それ以外の場合は、OpenTelemetry のタブを使用します。

{{< tabs >}}

{{% tab "Datadog Helm チャート" %}}

Datadog Agent が Helm でインストール済みの場合 (Agent の Collector を含む) は、この手順を使用します。Agent が Datadog Operator で管理されている場合は、代わりに [**Datadog Operator**] タブを使用します。

Full-Host Profiler は Datadog Agent DaemonSet のサイドカーとして実行され、Agent が Datadog のインフラストラクチャメタデータでプロファイルを強化します。

**前提条件**: Datadog Agent Helm チャートのバージョン `3.240.2` 以降[Datadog Agent のインストール][1]を参照してください。

**デプロイ**: 

1. Datadog Agent Helm リリースの `values.yaml` ファイルに Full-Host Profiler の構成を追加します: 

   ```yaml
   datadog:
     hostProfiler:
       enabled: true
       image: "registry.datadoghq.com/ddot-ebpf:7.81.0-preview-host-profiler-1.0"
   agents:
     containers:
       hostProfiler:
         # Explicit zero requests avoid reserving CPU or memory on every node,
         # while limits cap runaway usage.
         resources:
           requests:
             cpu: "0"
             memory: "0"
           limits:
             cpu: "500m"
             memory: "1Gi"
   ```

   プレビューイメージは Datadog のコンテナレジストリで利用できます。クラスターが別の Datadog レジストリからイメージをプルする場合は、`registry.datadoghq.com` プレフィックスを使用するレジストリのプレフィックスに置き換えます。[コンテナレジストリの変更][2]を参照してください。

2. 既存の Datadog Agent Helm リリースを更新した値でアップグレードします。このコマンドを Helm または GitOps のワークフローに合わせて調整し、このリリースで使用中の values ファイルもすべて含めます: 

   ```shell
   helm upgrade <RELEASE_NAME> datadog/datadog \
     --namespace <NAMESPACE> \
     --values values.yaml
   ```

Datadog Helm チャートは、必要なケイパビリティと seccomp プロファイルを自動的に構成します。

Full-Host Profiler は、構成の大部分を Datadog Agent の構成から推定します。オプションのオーバーライドについては、[Datadog Agent デプロイメントの構成](#configuration-for-datadog-agent-deployments)を参照してください。

更新した値を適用すると、Helm は Full-Host Profiler サイドカーを含む新しい Agent DaemonSet リビジョンを展開します。プロファイルを検証する前に、その展開が完了するまで待ちます。

**SELinux**: Datadog Helm チャートは、デフォルトで `spc_t` SELinux タイプを使用して Full-Host Profiler を構成します。環境で `spc_t` を利用できない場合は、`agents.containers.hostProfiler.securityContext.seLinuxOptions.type` をディストリビューションとセキュリティポリシーでサポートされている同等のタイプに設定します: 

```yaml
agents:
  containers:
    hostProfiler:
      securityContext:
        seLinuxOptions:
          type: <SELINUX_TYPE>
```

SELinux タイプは、Full-Host Profiler とその seccomp セットアップ用 init コンテナに適用されます。置き換え後のタイプは、Full-Host Profiler に必要なホストとプロセスへのアクセスを提供する必要があります。

**AppArmor (オプション)**: AppArmor は、利用可能な Linux ディストリビューションと Kubernetes クラスターでセキュリティをさらに強化します。Full-Host Profiler の実行に AppArmor は必要ありません。

ノードが AppArmor をサポートし、ノードローカルの AppArmor プロファイルをすでに管理している場合にのみ、AppArmor を有効にします。これらのプロファイルは、Kubernetes がポッドに適用する前に各ノードにロードしておく必要があります。

提供されたプロファイルを有効にするには、各ノードに [`apparmor-profile`][3] をロードしてから、次のように設定します: 

```yaml
datadog:
  hostProfiler:
    apparmor: localhost/host-profiler
```

提供されたプロファイルは、Full-Host Profiler コンテナが実行できるプログラムを制限します。このプロファイルでは、デバッグシンボルの抽出に使用する `objcopy` の実行を許可します。

[1]: /ja/containers/kubernetes/installation
[2]: /ja/containers/guide/changing_container_registry/
[3]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/apparmor-profile

{{% /tab %}}

{{% tab "Datadog Operator" %}}

Agent の Collector を含め、Datadog Agent が Datadog Operator でインストール済みの場合は、この手順を使用します。Agent が Helm でインストールされている場合は、代わりに [**Datadog Helm chart**](Datadog Helm チャート) タブを使用します。

Full-Host Profiler は Datadog Agent DaemonSet のサイドカーとして実行され、Agent が Datadog のインフラストラクチャメタデータでプロファイルを強化します。

**前提条件**: Datadog Operator バージョン `1.25.0` 以降[Datadog Agentのインストール][1]を参照してください。

**デプロイ**: 

既存の `DatadogAgent` カスタムリソースを、以下のアノテーションと `host-profiler` コンテナオーバーライドで更新します。無関係なフィールドを置き換えず、このスニペットを既存のリソースにマージします: 

```yaml
metadata:
  annotations:
    # Enable the Full-Host Profiler sidecar and set the preview image.
    agent.datadoghq.com/host-profiler-enabled: "true"
    experimental.agent.datadoghq.com/image-override-config: |
      {"host-profiler": {"name": "registry.datadoghq.com/ddot-ebpf:7.81.0-preview-host-profiler-1.0"}}
spec:
  override:
    nodeAgent:
      containers:
        host-profiler:
          # Required because the Datadog Operator doesn't configure the
          # Full-Host Profiler security context automatically.
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              # Drop default capabilities and add only the ones the Full-Host Profiler needs.
              drop: ["ALL"]
              add: ["BPF", "PERFMON", "SYS_PTRACE", "SYS_RESOURCE", "DAC_READ_SEARCH", "SYSLOG", "CHECKPOINT_RESTORE", "IPC_LOCK"]
            # Keep AppArmor unconfined so it doesn't block cross-process access.
            appArmorProfile:
              type: Unconfined
            # Use spc_t, or an equivalent type, so SELinux permits the required host and process access.
            seLinuxOptions:
              type: spc_t
          # Explicit zero requests avoid reserving CPU or memory on every node,
          # while limits cap runaway usage.
          resources:
            requests:
              cpu: "0"
              memory: "0"
            limits:
              cpu: "500m"
              memory: "1Gi"
```

プレビューイメージは Datadog のコンテナレジストリで利用できます。クラスターが別の Datadog レジストリからイメージをプルする場合は、イメージオーバーライドの `registry.datadoghq.com` プレフィックスを使用するレジストリのプレフィックスに置き換えます。[コンテナレジストリの変更][2]を参照してください。

更新した `DatadogAgent` カスタムリソースを通常のワークフローで適用します。

Full-Host Profiler は、構成の大部分を Datadog Agent の構成から推定します。オプションのオーバーライドについては、[Datadog Agent デプロイメントの構成](#configuration-for-datadog-agent-deployments)を参照してください。

更新したカスタムリソースを適用すると、Datadog Operator は Full-Host Profiler サイドカーを含む新しい Agent DaemonSet リビジョンを展開します。プロファイルを検証する前に、その展開が完了するまで待ちます。

**Seccomp (オプション)**: Seccomp は、Full-Host Profiler コンテナで利用可能なシステムコールを制限し、セキュリティをさらに強化します。このプレビューで Full-Host Profiler を実行するために Seccomp は必要ありません。

Datadog Operator は、Full-Host Profiler の seccomp プロファイルをインストールも構成もしません。

ノードローカルの seccomp プロファイルをすでに管理している場合、または手動でセキュリティをさらに強化したい場合にのみ、seccomp を有効にします。プロファイルは Full-Host Profiler イメージ内の `/etc/dd-host-profiler/seccomp.json` にあり、すべてのノードの `/var/lib/kubelet/seccomp/host-profiler.json` にコピーする必要があります。

次に、`DatadogAgent` カスタムリソース内の同じ `host-profiler` コンテナオーバーライドに `seccompProfile` を追加します: 

```yaml
spec:
  override:
    nodeAgent:
      containers:
        host-profiler:
          securityContext:
            seccompProfile:
              type: Localhost
              localhostProfile: host-profiler.json
```

**AppArmor (オプション)**: AppArmor は、利用可能な Linux ディストリビューションと Kubernetes クラスターでセキュリティをさらに強化します。Full-Host Profiler の実行に AppArmor は必要ありません。

ノードが AppArmor をサポートし、Kubernetes がポッドに適用する前に各ノードへロードする必要があるノードローカルの AppArmor プロファイルをすでに管理している場合にのみ、AppArmor を有効にします。

提供されたプロファイルを有効にするには、各ノードに [`apparmor-profile`][3] をロードしてから、`DatadogAgent` カスタムリソースの `host-profiler` コンテナオーバーライドに `appArmorProfileName` を追加します: 

```yaml
spec:
  override:
    nodeAgent:
      containers:
        host-profiler:
          appArmorProfileName: localhost/host-profiler
```

提供されたプロファイルは、Full-Host Profiler コンテナが実行できるプログラムを制限します。このプロファイルでは、デバッグシンボルの抽出に使用する `objcopy` の実行を許可します。

[1]: https://app.datadoghq.com/fleet/install-agent/latest?platform=kubernetes
[2]: /ja/containers/guide/changing_container_registry/
[3]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/apparmor-profile

{{% /tab %}}

{{% tab "OpenTelemetry Helm チャート" %}}

クラスターで Datadog Agent を実行しておらず、Helm でデプロイメントを管理している場合は、この手順を使用します。Datadog Agent がすでにインストールされている場合 (Agent の Collector を含む) は、代わりに Datadog Agent のタブを使用します。

Full-Host Profiler は独立して実行され、プロファイルを Datadog に直接送信します。この手順では、OpenTelemetry Collector を推奨モードの DaemonSet としてデプロイします。

**前提条件**: 

- [OpenTelemetry Collector Helm チャート][1]バージョン `0.152.1` 以降。
- Full-Host Profiler 用の名前空間。既存の名前空間を再利用するか、専用の名前空間を作成できます。
- Collector が `DD_API_KEY` として利用できる Datadog API キー。

サンプル値は、Helmリリースと同じ名前空間にある`datadog-secret`という名前のKubernetesシークレットから、キー`api-key`を使用して`DD_API_KEY`を読み取ります。別のシークレット管理方法を使用する場合は、それに応じて構成ファイルを調整します。

**注**: Helm の値や Collector の構成はクラスターに保存される可能性があるため、生の API キーを直接記述しないでください。

**Helm の値ファイルの調整**: デプロイ前に、提供された Helm の値ファイルを環境に合わせて更新します。これらのファイルは、`--values` を使用して OpenTelemetry Collector Helm チャートに渡されます:

1. [`collector-values.yaml`][2] で:
   - Datadog サイトが `datadoghq.com` でない場合は、`DD_SITE` を設定します。[Datadog サイト][3]を参照します。
   - 例の `datadog-secret` Kubernetes Secret を使用しない場合は、`DD_API_KEY` シークレット参照を調整します。
   - 別の Datadog コンテナレジストリを使用するには、Full-Host Profiler イメージの `registry.datadoghq.com` プレフィックスを、使用するレジストリのプレフィックスに置き換えます。[コンテナレジストリの変更][4]を参照します。
   - リソース要求と制限を含む、残りのポッド設定を確認します。サポートされているすべての値については、[OpenTelemetry Collector Helm チャートの値][5]を参照します。
   - プロファイルに Kubernetes クラスター名のタグを付けるには、このタブの後半にある **Kubernetes クラスター名 (オプション)**を参照します
2. [`collector-config-values.yaml`][6] で:
   - OpenTelemetry Collector のパイプラインと Datadog へのエクスポート設定を確認します。
   - 他の [OpenTelemetry Collector の構成][7]と同様に調整します。
3. ネットワークポリシーの値ファイルを選択します:
   - クラスターで Kubernetes NetworkPolicy が適用されている場合は、デフォルトで [`network-policy-values.yaml`][8] を使用します。
   - クラスターで Cilium を使用しており、FQDN の範囲に限定したエグレス制御を適用する場合は、代わりに [`cilium-network-policy-values.yaml`][9] を使用します。

クラスターでNetworkPolicyリソースが適用されていない場合、これらの値はエグレスを制限しません。代わりに、クラスターでサポートされているネットワーク制御を使用します。

**Kubernetes クラスター名 (オプション)**: プロファイルに Kubernetes クラスター名のタグを付けるには、[`collector-values.yaml`][2] で `presets.resourceDetection.enabled: true` を設定し、必要な検出器を有効にします:

- **明示的**: `presets.resourceDetection.env.enabled: true` を設定し、`extraEnvs` の下にある `OTEL_RESOURCE_ATTRIBUTES` 環境変数を `k8s.cluster.name=<CLUSTER_NAME>` に設定します。
- **自動**: `eks`、`aks`、または `gcp` 検出器を有効にします。プリセットにより、これらの検出器に対して`k8s.cluster.name`が有効になります。

クラウド検出器の要件はプロバイダーによって異なります。いずれかを有効にするには、[OpenTelemetry のリソース検出に関するドキュメント][10]を参照します。

**Collector のヘルスメトリクス (オプション)**: Collector のヘルスメトリクスは追加料金が発生する可能性があるため、デフォルトでは Datadog に送信されません。各ホストがこれらのメトリクスを出力するため、プランや、そのホストがすでにDatadogの課金対象になっているかどうかによっては、Infrastructure Monitoringの請求に影響する可能性があります。[ホストの請求][11]と[使用状況の詳細][12]を参照します。

これらを送信するには、Collector の構成でメトリクスレベルを `normal` に設定します:

```yaml
service:
  telemetry:
    metrics:
      level: normal
```

**デプロイ**:

以下の例では、Kubernetes NetworkPolicyの値ファイルを使用します。クラスターで Cilium を使用している場合は、実行前に `network-policy-values.yaml` を `cilium-network-policy-values.yaml` に置き換えます。

```shell
helm upgrade --install <RELEASE_NAME> open-telemetry/opentelemetry-collector \
  --namespace <NAMESPACE> \
  --values collector-values.yaml \
  --values collector-config-values.yaml \
  --values network-policy-values.yaml
```

提供されたHelm値により、必要な機能とseccompプロファイルが自動的に構成されます。initコンテナが各ノードにseccompプロファイルをインストールするため、手動でのseccomp設定は不要です。

値を適用すると、HelmはFull-Host Profilerを備えたOpenTelemetry Collector DaemonSetを展開します。プロファイルを検証する前に、その展開が完了するまで待機します。

**AppArmor (オプション)**: AppArmor は、利用可能な Linux ディストリビューションや Kubernetes クラスターでセキュリティをさらに強化します。Full-Host Profilerの実行にAppArmorは必須ではありません。

ノードが AppArmor をサポートし、ノードローカルの AppArmor プロファイルをすでに管理している場合にのみ有効にします。このプロファイルは、Kubernetes がポッドに適用する前に各ノードに読み込む必要があります。

提供されたプロファイルを有効にするには、各ノードに [`apparmor-profile`][13] を読み込み、[`collector-values.yaml`][2] の `securityContext` を更新します:

```yaml
securityContext:
  # ... existing fields ...
  appArmorProfile:
    type: Localhost
    localhostProfile: host-profiler
```

提供されたプロファイルは、Full-Host Profilerコンテナが実行できるものを制限します。これにより、デバッグシンボルの抽出に使用される`objcopy`が許可されます。

[1]: https://opentelemetry.io/docs/platforms/kubernetes/helm/collector/
[2]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/helm/collector-values.yaml
[3]: /ja/getting_started/site/
[4]: /ja/containers/guide/changing_container_registry/
[5]: https://github.com/open-telemetry/opentelemetry-helm-charts/blob/main/charts/opentelemetry-collector/values.yaml
[6]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/helm/collector-config-values.yaml
[7]: https://opentelemetry.io/docs/collector/configuration/
[8]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/helm/network-policy-values.yaml
[9]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/helm/cilium-network-policy-values.yaml
[10]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/resourcedetectionprocessor/README.md#supported-detectors
[11]: /ja/account_management/billing/#hosts
[12]: /ja/account_management/plan_and_usage/usage_details/
[13]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/apparmor-profile

{{% /tab %}}

{{% tab "OpenTelemetry Operator" %}}

クラスターで Datadog Agent を実行しておらず、OpenTelemetry Operator を使用して Collector のデプロイを管理する場合は、この方法を使用します。Agent の Collector を含め、Datadog Agent がすでにインストールされている場合は、代わりに Datadog Agent タブを使用します。

Full-Host Profilerは独立して実行され、プロファイルをDatadogに直接送信します。このパスでは、推奨されるOpenTelemetry Collector DaemonSetデプロイメントを使用します。

**前提条件**:

- [OpenTelemetry Operator][1] のインストール。
- Full-Host Profiler用の名前空間。既存の名前空間を再利用するか、専用の名前空間を作成できます。
- Collectorが`DD_API_KEY`として使用できるDatadog APIキー。

サンプルマニフェストは、`OpenTelemetryCollector`カスタムリソースと同じ名前空間にある`datadog-secret`という名前のKubernetes Secretから、キー`api-key`を使用して`DD_API_KEY`を読み取ります。別のシークレット管理方法を使用する場合は、それに応じて [`collector.yaml`][2] を調整します。

**注**: APIキーがクラスター内に保存される可能性があるため、生のAPIキーをCollectorの設定に直接記述しないでください。

**マニフェストの調整**: デプロイ前に、提供されたマニフェストを環境に合わせて更新します:

1. [`rbac.yaml`][3] で:
   - `host-profiler` 以外の名前空間を使用する場合は、`ClusterRoleBinding` サブジェクトの名前空間を更新します。
   - `OpenTelemetryCollector` 名を変更する場合は、`ClusterRoleBinding` サブジェクトのサービスアカウント名を更新します。
2. [`collector.yaml`][2] で:
   - `metadata.namespace` を選択した名前空間に設定します。
   - Datadog サイトが `datadoghq.com` でない場合は、`DD_SITE` を設定します。[Datadog サイト][4]を参照します。
   - 例の `datadog-secret` Kubernetes Secret を使用しない場合は、`DD_API_KEY` シークレット参照を調整します。
   - 別の Datadog コンテナレジストリを使用するには、Full-Host Profiler イメージの `registry.datadoghq.com` プレフィックスを、使用するレジストリのプレフィックスに置き換えます。[コンテナレジストリの変更][5]を参照します。
   - `spec.resources` の下にあるリソース要求と制限を確認します。
   - `spec.config` の下にある OpenTelemetry Collector の構成を確認します。他の [OpenTelemetry Collector の構成][6]と同様に調整します。
   - プロファイルに Kubernetes クラスター名のタグを付けるには、このタブの後半にある **Kubernetes クラスター名** (オプション)を参照します。
3. ネットワークポリシーマニフェストを選択します:
   - クラスターで Kubernetes NetworkPolicy が適用されている場合は、デフォルトで [`network-policy.yaml`][7] を使用します。
   - クラスターで Cilium を使用しており、FQDN を対象としたエグレス制御を適用する場合は、代わりに [`cilium-network-policy.yaml`][8] を使用します。
   - 名前空間または `OpenTelemetryCollector` の名前を変更する場合は、ポリシーのメタデータとポッドセレクターを更新します。

クラスターで NetworkPolicy リソースが適用されていない場合、これらのマニフェストはエグレスを制限しません。代わりに、クラスターでサポートされているネットワーク制御を使用します。

**Kubernetes クラスター名 (オプション)**: プロファイルに Kubernetes クラスター名をタグ付けするには、[`collector.yaml`][2] の `resourcedetection` の下にある検出器の 1 つとその設定のコメントを解除します:

- **明示的**: `env` 検出器のコメントを解除し、`spec.env` 内の `OTEL_RESOURCE_ATTRIBUTES` 環境変数のコメントを解除して、`k8s.cluster.name=<CLUSTER_NAME>` に設定します。
- **自動**: `eks`、`aks`、または `gcp` 検出器とその設定ブロックのコメントを解除します。

クラウド検出器の要件はプロバイダーによって異なります。有効にするには、[OpenTelemetry リソース検出のドキュメント][9]を参照します。

**Collector のヘルスメトリクス (オプション)**: 追加料金が発生する可能性があるため、Collector のヘルスメトリクスはデフォルトでは Datadog に送信されません。各ホストがこれらのメトリクスを出力するため、プランやそのホストがすでに Datadog の課金対象になっているかどうかによって、Infrastructure Monitoring の料金に影響する可能性があります。[ホストの課金][10]および[使用状況の詳細][11]を参照します。

これらを送信するには、Collector の設定で Collector のメトリクスレベルを `normal` に設定します:

```yaml
service:
  telemetry:
    metrics:
      level: normal
```

**デプロイ**

通常の Kubernetes ワークフローを通じて、調整したマニフェストを適用します:

```shell
kubectl apply -f rbac.yaml
kubectl apply -f collector.yaml
kubectl apply -f network-policy.yaml
```

クラスターで Cilium を使用している場合は、[`network-policy.yaml`][7] の代わりに [`cilium-network-policy.yaml`][8] を適用します。

提供されているマニフェストは、必要な機能と seccomp プロファイルを自動的に設定します。init コンテナが各ノードに seccomp プロファイルをインストールするため、手動での seccomp 設定は不要です。

マニフェストを適用すると、OpenTelemetry Operator がカスタムリソースを調整し、Full-Host Profiler を含む OpenTelemetry Collector DaemonSet を展開します。プロファイルを検証する前に、その展開が完了するまで待ちます。

**AppArmor (オプション)**: AppArmor は、利用可能な Linux ディストリビューションおよび Kubernetes クラスターで、セキュリティをさらに強化します。Full-Host Profiler の実行に AppArmor は必須ではありません。

ノードが AppArmor をサポートし、ノードローカルの AppArmor プロファイルをすでに管理している場合にのみ、Kubernetes がポッドに適用する前に各ノードにロードする必要がある AppArmor を有効にします。

提供されているプロファイルを有効にするには、各ノードで [`apparmor-profile`][12] を読み込み、[`collector.yaml`][2] で `securityContext` を更新します:

```yaml
securityContext:
  # ... existing fields ...
  appArmorProfile:
    type: Localhost
    localhostProfile: host-profiler
```

提供されているプロファイルは、Full-Host Profiler コンテナが実行できるものを制限します。これにより、デバッグシンボルの抽出に使用される `objcopy` の実行が許可されます。

[1]: https://opentelemetry.io/docs/platforms/kubernetes/operator/
[2]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/operator/collector.yaml
[3]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/operator/rbac.yaml
[4]: /ja/getting_started/site/
[5]: /ja/containers/guide/changing_container_registry/
[6]: https://opentelemetry.io/docs/collector/configuration/
[7]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/operator/network-policy.yaml
[8]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/operator/cilium-network-policy.yaml
[9]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/resourcedetectionprocessor/README.md#supported-detectors
[10]: /ja/account_management/billing/#hosts
[11]: /ja/account_management/plan_and_usage/usage_details/
[12]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/apparmor-profile

{{% /tab %}}

{{< /tabs >}}

## Datadog Agent デプロイメントの設定 {#configuration-for-datadog-agent-deployments}

Datadog Helm チャートおよび Datadog Operator を使用する場合、Full-Host Profiler は Agent DaemonSet のサイドカーとして実行され、設定の大部分を Agent から推定します。

### Datadog インテーク設定 {#datadog-intake-configuration}

バンドルデプロイメントでは、Full-Host Profiler は Datadog Agent の設定を使用して、プロファイルとデバッグシンボルの送信先を決定します。ほとんどの場合、Full-Host Profiler 用に Datadog サイト、API キー、またはプロファイリングインテークエンドポイントを個別に設定する必要はありません。

Full-Host Profiler は以下を使用します:

- `apm_config.profiling_dd_url` が設定されている場合は、優先するプロファイリングインテーク URL として使用
`apm_config.profiling_dd_url` が設定されていない場合は - `site` を使用
メインの Datadog サイトには - `api_key` を使用
- `apm_config.profiling_additional_endpoints` が設定されている場合は、それぞれの API キーを使用して追加の Datadog サイトにプロファイルを送信

Agent が複数の Datadog エンドポイントにプロファイルを送信するように設定されている場合、Full-Host Profiler はプロファイルのエクスポートとデバッグシンボルのアップロードに対応する送信先を使用します。

### オプションのオーバーライド{#optional-overrides}

ほとんどのバンドルデプロイメントでは、これらの設定は不要です。これらを使用して、Full-Host Profiler のヘルスデータを公開したり、診断情報を収集したり、Datadog Support の指示に従ったりします。これらは、Datadog Helm チャートまたは Datadog Operator の Datadog Agent 設定で指定します。例えば、ヘルスメトリクスを有効にするには、次のようにします。

**Datadog Helm チャート** (`values.yaml`):

```yaml
agents:
  containers:
    hostProfiler:
      env:
        - name: DD_HOSTPROFILER_HEALTH_METRICS_ENABLED
          value: "true"
```

**Datadog Operator** (`DatadogAgent` カスタムリソース):

```yaml
spec:
  override:
    nodeAgent:
      containers:
        host-profiler:
          env:
            - name: DD_HOSTPROFILER_HEALTH_METRICS_ENABLED
              value: "true"
```

#### ヘルスメトリクス{#health-metrics}

| 名前                                  | 値 | デフォルト          | 説明 |
|:--------------------------------------|:-------|:-----------------|:------------|
| `hostprofiler.health_metrics.enabled` | bool   | `false`          | Full-Host Profiler の内部ヘルスメトリクスを Datadog に送信します。これらは[カスタムメトリクス][2]としてカウントされる場合があります。[`infrastructure_mode`][3] が `full` または `basic` の場合にのみ送信されます。|
| `hostprofiler.health_metrics.target`  | string | `127.0.0.1:8889` | Full-Host Profiler の内部 Prometheus メトリクスエンドポイントに使用されるアドレス。デフォルトのアドレスが他のサービスと競合する場合にのみ変更してください。|

#### 診断情報 {#diagnostics}

| 名前                                    | 値                        | デフォルト                         | 説明 |
|:----------------------------------------|:------------------------------|:--------------------------------|:------------|
| `hostprofiler.hpflare.port`             | int                           | `7778`                          | Full-Host Profiler のフレア診断情報を収集するために使用されるローカルポート。デフォルトのポートが他のサービスと競合する場合にのみ変更してください。 |
| `hostprofiler.debug.exporter.verbosity` | `basic`, `normal`, `detailed` | _(無効)_                    | トラブルシューティング用に OpenTelemetry デバッグエクスポーターを有効にします。[デバッグエクスポーターの冗長性に関するドキュメント][4]を参照します。ログの量が増える可能性があるため、一時的な使用にとどめてください。|
| `hostprofiler.debug.ebpf_logs`          | bool                          | `false`                         | 詳細な eBPF プロファイラーログを有効にします。|
| `hostprofiler.log_file`                 | string                        | `${log_path}/host-profiler.log` | Full-Host Profiler のログファイルへのパス。`${log_path}` は、Agent で設定されたログディレクトリに解決されます。|

#### 高度なエクスポート設定 {#advanced-export-settings}

| 名前                                   | 値                   | デフォルト   | 説明 |
|:---------------------------------------|:-------------------------|:----------|:------------|
| `hostprofiler.reporter_interval`       | duration                 | `60s`     | プロファイルレポート間の間隔。`60s` 以上にする必要があり、それより短い間隔は拒否されます。|
| `hostprofiler.additional_http_headers` | map[string]string        | _(空)_ | アウトバウンドプロキシやゲートウェイで必要な場合などに、プロファイルエクスポートリクエストにカスタムヘッダーを追加します。|
| `hostprofiler.send_error_frames`       | bool                     | `false`   | トラブルシューティングのために、プロファイルにアンワインドエラーフレームを含めます。|
| `hostprofiler.include_env_vars`        | string (カンマ区切り) | _(空)_ | デフォルトのメタデータ収集に加え、プロファイル対象プロセスから追加の環境変数を収集します。プロファイルと一緒に送信しても安全な値を持つ変数のみを含めてください。シークレットは含めないでください。|
| `hostprofiler.filter_min_process_age`  | duration                 | `0s`      | 短命なプロセスを除外するため、起動後の経過時間がこの期間に満たないプロセスのプロファイリングをスキップします。`0s` はフィルターを無効にします。|

#### シンボルアップローダー {#symbol-uploader}

| 名前                                                       | 値 | デフォルト | 説明 |
|:-----------------------------------------------------------|:-------|:--------|:------------|
| `hostprofiler.symbol_uploader.enabled`                     | ブール値   | `true`  | Agent のプロファイリング取り込み先と API キーを使用して、デバッグシンボルを Datadog にアップロードします。無効にすると、ネイティブフレームや Go フレームが解決されない可能性があります。|
| `hostprofiler.symbol_uploader.report.interval`             | 整数    | `300`   | Full-Host Profiler がシンボルアップロードレポートを記録する間隔 (秒単位)。最大 `86400` (24 時間)。`1` から `86400` の範囲外の値は、デフォルトに戻ります。|
| `hostprofiler.symbol_uploader.report.max_paths_per_report` | 整数    | `100`   | シンボルアップロードレポートごとに保持されるバイナリパスの最大数 (ログレベルごと)。最大 `100000`。`1` から `100000` の範囲外の値は、デフォルトに戻ります。|

#### 自己プロファイリング (Datadog Support の診断専用) {#self-profiling-datadog-support-diagnostics-only}

Datadog Support から有効にするよう依頼されない限り、自己プロファイリングは無効のままにしてください。

| 名前                                | 値 | デフォルト                     | 説明                                                                                                        |
|:--------------------------------------|:-------|:-------------------------------|:-----------------------------------------------------------------------------------------------------------------------|
| `hostprofiler.ddprofiling.enabled`  | ブール値   | `false`                       | Full-Host Profiler プロセス自体の Datadog プロファイリングを有効にします。これは、ワークロードのプロファイリングを制御するものではありません。|
| `hostprofiler.ddprofiling.period`   | 整数    | `60` s (有効時)     | 自己プロファイリングの収集間隔。`hostprofiler.ddprofiling.enabled` が `true` の場合にのみ使用されます。                      |
| `hostprofiler.ddprofiling.port`     | 整数    | `7501`                        | 自己プロファイリング HTTP サーバーで使用されるローカルポート。`hostprofiler.ddprofiling.enabled` が `true` の場合にのみ使用されます。デフォルトのポートが他のサービスと競合する場合にのみ変更してください。|

## デプロイ後{#after-deployment}

プロファイルは、デプロイ後数分以内に [Datadog Profiler][5] ページに表示されます。プロファイルが表示されない場合は、[Datadog Support][6] にお問い合わせください。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/profiler/enabling/full_host/#supported-environments
[2]: /ja/metrics/custom_metrics/
[3]: /ja/agent/configuration/infrastructure-modes/
[4]: https://pkg.go.dev/go.opentelemetry.io/collector/exporter/debugexporter#readme-verbosity-levels
[5]: https://app.datadoghq.com/profiling
[6]: /ja/help/