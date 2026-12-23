---
further_reading:
- link: profiler/enabling/full_host
  tag: ドキュメント
  text: Full-Host Profilerの有効化
- link: https://github.com/DataDog/datadog-agent/tree/main/cmd/host-profiler/deploy
  tag: ソースコード
  text: Full-Host Profilerのデプロイ手順
private: true
title: Full-Host Profilerのトラブルシューティング
---
このページでは、ポッドが起動しない、プロファイルが Datadog に表示されない、関数名が欠落しているなど、Full-Host Profiler でよくある問題を診断します。この手順は、Datadog Agent と OpenTelemetry の両方のデプロイパスを対象としています。

## Full-Host Profiler のログの確認 {#find-the-full-host-profiler-logs}

Full-Host Profiler を搭載したポッドが想定したノードで実行されていることを確認します。

```shell
kubectl get pods -n <NAMESPACE> -o wide
```

Datadog Agent のデプロイパスを使用している場合、Full-Host Profiler は Agent DaemonSet のサイドカーとして実行されます。OpenTelemetry のデプロイパスを使用している場合、Full-Host Profiler は専用の OpenTelemetry Collector DaemonSet で実行されます。

使用したデプロイパスのログを確認します。

Datadog Agent のデプロイパスでは、Full-Host Profiler のサイドカーコンテナを使用します。

```shell
kubectl logs -n <NAMESPACE> <DATADOG_AGENT_POD_NAME> -c host-profiler
```

OpenTelemetry のデプロイパスでは、ポッドにコンテナが 1 つだけ含まれています。

```shell
kubectl logs -n <NAMESPACE> <POD_NAME>
```

API キーのエラー、エンドポイントのエラー、ネットワークのエラー、権限のエラー、Collector の設定の検証エラーがないか確認します。

## ポッドが起動しない{#pod-does-not-start}

ポッドのイベントを確認します。

```shell
kubectl describe pod -n <NAMESPACE> <POD_NAME>
```

一般的な原因: 

- **イメージのプルエラー**: values またはマニフェスト内のプレビューイメージタグが正しく、クラスターが `registry.datadoghq.com` からプルできることを確認します。
- **API キーのシークレットがない**: OpenTelemetry のデプロイパスの例では、`datadog-secret` Secret が Full-Host Profiler と同じ名前空間に存在し、`api-key` キーが含まれていることを確認します。値を表示せずにキーの存在を確認するには: 

  ```shell
  kubectl get secret -n <NAMESPACE> datadog-secret \
    -o jsonpath='{.data.api-key}' | wc -c
  ```

  `0` より大きい値は、エンコードされたキーが存在することを意味します。

- **クラスターセキュリティポリシー**: ホスト全体の eBPF プロファイリングには、`hostPID: true`、ホストカーネルマウント、eBPF 関連の Linux 機能を含むホストレベルのアクセスが必要です。クラスターで Pod Security Admission、OPA Gatekeeper、Kyverno、またはその他のアドミッションコントローラーを使用している場合は、使用しているデプロイパスの設定が許可されていることを確認します。Full-Host Profilerは特権コンテナとして実行されません。
- **SELinux プロファイルのエラー**: デプロイの例では、`spc_t` SELinux タイプを使用しています。そのタイプが環境で使用できない場合は、お使いのディストリビューションとセキュリティポリシーでサポートされている同等のタイプに置き換えます。デプロイパスの `seLinuxOptions` 設定については、[Full-Host Profiler のデプロイ手順][1]を参照します。置き換え後のタイプは、Full-Host Profilerが必要とするホストおよびプロセスへのアクセスを許可する必要があります。
- **Seccomp または AppArmor プロファイルのエラー**: OpenTelemetry のデプロイパスでは、init コンテナが seccomp プロファイルを自動的にインストールします。ポッドが初期化段階で停止している場合は、init コンテナのログを確認します。Datadog Operator のプレビューパスでは、seccomp はオプションです。有効にする場合は手動でプロビジョニングする必要があります。AppArmor はオプションです。有効にする場合は、Full-Host Profiler を実行できるすべてのノードにプロファイルが読み込まれていることを確認します。
- **サポートされていない環境**: このプレビューには、ホストレベルの DaemonSet をサポートする Kubernetes ノードが必要です。サーバーレス、仮想ノード、および制限付きノード環境はサポートされていません。[サポートされている環境][2]を参照します。

## Datadogにプロファイルが表示されない{#profiles-do-not-appear-in-datadog}

プロファイルは通常、ロールアウト完了後数分以内に [Datadog Profiler][3] ページに表示されます。

プロファイルが表示されない場合: 

1. Full-Host Profiler のポッドが想定したノードで実行されていることを確認します。
2. Full-Host Profiler のログで、エクスポートや設定のエラーがないか確認します。
3. `DD_SITE` が Datadog サイトと一致していることを確認します。例えば、`datadoghq.com`、`datadoghq.eu`、またはその他のサポートされている [Datadog サイト][4]を使用します。
4. Full-Host Profiler が Datadog API キーを使用できることを確認します。OpenTelemetry のデプロイパスでは、設定されたシークレットから読み取ります。Datadog Agent のデプロイパスでは、デフォルトで Agent の設定が使用されます。
5. クラスターが `https://otlp.<DD_SITE>` へのエグレスを許可していることを確認します。NetworkPolicy または CiliumNetworkPolicy を有効にしている場合は、Datadog OTLP のエグレスが許可されていることを確認します。
6. Datadog Profiler UI で、選択した時間範囲、環境、サービス、ホストのフィルターを確認します。

## プロファイルが表示されない、または誤ったサービスにグループ化されている {#profiles-are-missing-or-grouped-under-the-wrong-service}

一部のワークロードではプロファイルが表示されるものの、特定のプロセスでは表示されない場合: 

- Full-Host Profiler DaemonSet がスケジュールされているノードでワークロードが実行されていることを確認します。
- プロセスがサンプリングとエクスポートに十分な時間実行されていることを確認します。短期間で終了するプロセスは、すぐには表示されない場合があります。
- プロファイルが想定したサービスに表示されるよう、ワークロードに `OTEL_SERVICE_NAME` または `DD_SERVICE` を設定します。いずれの環境変数も設定されていない場合、Full-Host Profiler はバイナリ名からサービス名を推測します(インタープリタ型ワークロードの場合は `java` や `python` など)。
- Datadog Profiler UI でより詳細なフィルタリングを行うために、`DD_ENV` と `DD_VERSION` を設定します。

## 関数名が表示されない、または読み取りにくい{#function-names-are-missing-or-hard-to-read}

C、C++、Rust、Goなどのコンパイル言語では、関数名を読み取れるようにするためにデバッグシンボルが必要です。

Full-Host Profilerは、デバッグシンボルがローカルで利用可能な場合、それをDatadogにアップロードします。本番環境のバイナリからシンボルが除去されている場合は、ビルド成果物からシンボルを個別にアップロードします。[デバッグシンボル][5]を参照します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/datadog-agent/tree/main/cmd/host-profiler/deploy
[2]: /ja/profiler/enabling/full_host/#supported-environments
[3]: https://app.datadoghq.com/profiling
[4]: /ja/getting_started/site/
[5]: /ja/profiler/enabling/full_host/#debug-symbols