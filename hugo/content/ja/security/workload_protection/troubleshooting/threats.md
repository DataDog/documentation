---
aliases:
- /ja/security/cloud_security_management/troubleshooting/threats
- /ja/security_platform/cloud_workload_security/troubleshooting/
- /ja/security_platform/cloud_security_management/troubleshooting/
description: Agent flare、セルフテスト、ネットワークプラグインの互換性を含む Workload Protection のトラブルシューティング
title: Workload Protection のトラブルシューティング
---
Workload Protection で問題が発生した場合は、以下のトラブルシューティングガイドラインを使用します。さらにサポートが必要な場合は、[Datadog サポート][1]にお問い合わせください。

## Security Agent flare {#security-agent-flare}

[Agent flare][3] と同様に、1 つの flare コマンドで、トラブルシューティングに必要な情報を Datadog サポートチームに送信できます。

flare はアップロード前に確認を求めるため、Security Agent が送信する前に内容を確認できます。

以下のコマンドで、サポートケース ID がある場合は `<CASE_ID>` を Datadog サポートケース ID に置き換え、そのケースに関連付けられたメールアドレスを入力します。

ケース ID がない場合は、Datadog へのログインに使用するメールアドレスを入力してサポートケースを開きます。

| プラットフォーム     | コマンド                                                                             |
| --------     | -------                                                                             |
| Docker       | `docker exec -it datadog-agent security-agent flare <CASE_ID>`                      |
| Kubernetes   | `kubectl exec -it <POD_NAME> -c security-agent -- security-agent flare <CASE_ID>`   |
| ホスト         | `sudo /opt/datadog-agent/embedded/bin/security-agent flare <CASE_ID>`               |

## Agentセルフテスト {#agent-self-tests}

Workload Protection がシステムイベントを検出できることを確認するには、次のコマンドを実行してセルフテストを手動でトリガーします。

| プラットフォーム     | コマンド                                                                             |
| --------     | -------                                                                             |
| Docker       | `docker exec -it datadog-agent system-probe runtime self-test`                    |
| Kubernetes   | `kubectl exec -it <POD_NAME> -c system-probe -- system-probe runtime self-test` |
| ホスト         | `sudo /opt/datadog-agent/embedded/bin/system-probe runtime self-test`             |

セルフテスト手順では、一時ファイルとそれらを監視するためのルールが作成され、それらのルールがトリガーされてイベントが正しく伝播されることが確認されます。

ルールが伝播されると、次の応答が表示されます。

```
Runtime self test: OK
```

イベントは {{< ui >}}Events Explorer{{< /ui >}} に表示されます。

## カスタム Kubernetes ネットワークプラグインとの互換性 {#compatibility-with-custom-kubernetes-network-plugins}

Workload Protection のネットワークベースの検出は、Linux カーネルのトラフィック制御サブシステムに依存しています。このサブシステムは、複数のベンダーが clsact イングレス qdisc 上のフィルターの挿入、置換、削除を試みると、競合状態を引き起こすことが知られています。次のチェックリストを使用して、Workload Protection が正しく構成されていることを確認します。

- ベンダーが eBPF トラフィック制御分類子を使用しているかどうかを確認します。そうでない場合は、この段落を無視できます。
- ベンダーがネットワークパケットへのアクセスを許可した後に、TC_ACT_OK または TC_ACT_UNSPEC を返すかどうかを確認します。TC_ACT_UNSPEC が返される場合は、この段落を無視できます。
- ベンダーが eBPF 分類子をどの優先度で接続しているかを確認します。
  - 優先度 1 を使用している場合、Workload Protection のネットワーク検出はコンテナ内で機能しません。
  - 優先度 2 から 10 を使用している場合は、`event_monitoring_config.network.classifier_priority` (`DD_EVENT_MONITORING_CONFIG_NETWORK_CLASSIFIER_PRIORITY`) をベンダーの優先度より低い数値に設定します。
  - 優先度 11 以上を使用している場合は、この段落を無視できます。

Datadog Agent またはサードパーティベンダーの設定で問題の発生を防げない場合は、以下の手順に従って Workload Protection のネットワークベースの検出を無効にします。

- ホストへのインストールでは、`system-probe.yaml` 構成ファイルに次のパラメーターを追加します。

```yaml
event_monitoring_config:
  network:
    enabled: false
```
- 公開 Helm Chart を使用して Datadog Agent をデプロイしている場合は、次の値を追加します。

```yaml
datadog:
  securityAgent:
    runtime:
      network:
        enabled: false
```
- Datadog Agent コンテナを手動でデプロイしている場合は、次の環境変数を追加します。

```bash
DD_EVENT_MONITORING_CONFIG_NETWORK_ENABLED=false
```

## Kubernetes リモートセッションまたはポッドアドミッションの障害のトラブルシューティング {#troubleshooting-kubernetes-remote-session-or-pod-admission-disruptions}

Workload Protection は Kubernetes のユーザー ID を収集し、インフラストラクチャへのリモートアクセスとワークロードによって生成されたアクティビティを区別するために必要なコンテキストを Workload Protection イベントに追加します。この統合は、`kubectl exec` セッションを計測するために [Kubernetes Mutating Webhook][2] を使用します。この計測がポッドのアドミッションや `kubectl exec` セッションの作成を妨げる場合は、以下の手順でこの機能を無効にします。

{{< tabs >}}

{{% tab "Datadog Operator" %}}

1. `datadog-agent.yaml` ファイルの `spec` セクションに以下を追加します。

    ```yaml
    # datadog-agent.yaml file
    apiVersion: datadoghq.com/v2alpha1
    kind: DatadogAgent
    metadata:
      name: datadog
    spec:
      features:
        # Integrate with Kubernetes to enrich Workload Protection events with Kubernetes user identities
        admissionController:
          cwsInstrumentation:
            enabled: false
    ```

2. 変更を適用し、Agent を再起動します。

{{% /tab %}}

{{% tab "Helm" %}}

1. `datadog-values.yaml` ファイルの `datadog` セクションに以下を追加します。

    ```yaml
    # datadog-values.yaml file

    # Integrate with Kubernetes to enrich Workload Protection events with Kubernetes user identities
    clusterAgent:
      admissionController:
        cwsInstrumentation:
          enabled: false
    ```

2. Agent を再起動します。

{{% /tab %}}

{{% tab "DaemonSet" %}}

1. (任意) `cluster-agent-deployment.yaml` ファイル内の `cluster-agent` の `env` セクションに以下の設定を追加します。

    ```bash
      # Source: datadog/templates/cluster-agent-deployment.yaml
      apiVersion:app/1
      kind: Deployment
      [...]
      spec:
        [...]
        template:
          [...]
          spec:
            [...]
            containers:
            [...]
              - name: cluster-agent
                [...]
                env:
                  - name: DD_RUNTIME_ADMISSION_CONTROLLER_CWS_INSTRUMENTATION_ENABLED
                    value: "false"
    ```

{{% /tab %}}
{{< /tabs >}}

## Workload Protection の無効化 {#disable-workload-protection}

Workload Protection を無効にするには、使用している Agent のプラットフォームに対応する手順に従います。

### Helm {#helm}

Helm `values.yaml` で、`datadog.securityAgent.runtime.enabled` を `false` に設定します: 

{{< code-block lang="yaml" filename="values.yaml" disable_copy="false" collapsible="true" >}}

# values.yaml file
datadog:
  # Set to false to disable Workload Protection
  securityAgent:
    runtime:
      enabled: false
{{< /code-block >}}

### Daemonset/Docker {#daemonsetdocker}

Daemonset の場合は、System Probe と Security Agent の両方のデプロイメントに以下の環境変数の変更を適用します: 

{{< code-block lang="shell" disable_copy="false" collapsible="true" >}}
DD_RUNTIME_SECURITY_CONFIG_ENABLED=false
{{< /code-block >}}

### ホスト {#host}

ランタイム設定を無効にするには、`system-probe.yaml` と `security-agent.yaml` を変更します: 

1. `/etc/datadog-agent/system-probe.yaml` で Workload Protection を無効にします。`runtime_security_config` を `enabled: false` に設定します: 
    {{< code-block lang="yaml" filename="system-probe.yaml" disable_copy="false" collapsible="true" >}}

    ##########################################
    ## Security Agent Runtime Configuration ##
    ##                                      ##
    ## Settings to send logs to Datadog are ##
    ## fetched from section `logs_config`   ##
    ## in datadog-agent.yaml                ##
    ##########################################

    runtime_security_config:
    ## @param enabled - boolean - optional - default: false
    ## Set to true to enable full Workload Protection.
    #
    enabled: false

    ## @param fim_enabled - boolean - optional - default: false
    ## Set to true to only enable the File Integrity Monitoring feature.
    # fim_enabled: false

    ## @param socket - string - optional - default: /opt/datadog-agent/run/runtime-security.sock
    ## The full path of the unix socket where the security runtime module is accessed.
    #
    # socket: /opt/datadog-agent/run/runtime-security.sock
    {{< /code-block >}}
2. `/etc/datadog-agent/security-agent.yaml` で Workload Protection を無効にします。`runtime_security_config` を `enabled: false` に設定します: 
    {{< code-block lang="yaml" filename="security-agent.yaml" disable_copy="false" collapsible="true" >}}

    ##########################################
    ## Security Agent Runtime Configuration ##
    ##                                      ##
    ## Settings to send logs to Datadog are ##
    ## fetched from section `logs_config`   ##
    ## in datadog-agent.yaml                ##
    ##########################################

    runtime_security_config:
    ## @param enabled - boolean - optional - default: false
    ## Set to true to enable the Security Runtime Module.
    #
    enabled: false

    ## @param socket - string - optional - default: /opt/datadog-agent/run/runtime-security.sock
    ## The full path of the unix socket where the security runtime module is accessed.
    #
    # socket: /opt/datadog-agent/run/runtime-security.sock
    {{< /code-block >}}
3. Agent を再起動します。

[1]: /ja/help/
[2]: https://kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/
[3]: /ja/agent/troubleshooting/send_a_flare/?tab=agent