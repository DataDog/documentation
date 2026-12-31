---
description: Bits Investigation からインフラストラクチャアクションを設定して実行します。
site_support_id: bits_remediation
title: インフラストラクチャアクション
---
調査中、Bits は Kubernetes デプロイメントのロールバックや EC2 インスタンスの再起動など、インフラストラクチャに対するアクションを推奨、実行できます。インフラストラクチャアクションは、インフラストラクチャに関連する根本原因を解決したり、長期的な修正に取り組んでいる間に問題の影響を軽減したりすることができます。Bits に推奨アクションを実行させるには、調査内または Slack 通知内の {{< ui >}}Approve{{< /ui >}} をクリックします。

Bits は、[ガードレール][9]がそのアクションと対象リソースをカバーしている場合にのみ、インフラストラクチャアクションを実行できます。ガードレールは、Bits が実行できるアクション、その適用先、承認が必要な人を定義します。

## サポートされているインフラストラクチャ {#supported-infrastructure}

アクションは、以下のインフラストラクチャで利用可能です。
- **Kubernetes**: デプロイメント、StatefulSet、DaemonSet、Job、CronJob、ポッド、ConfigMap、PersistentVolumeClaim に対するアクション。アクションは、クラスター内の [Private Action Runner][1] を通じて実行されます。
- **AWS**: AWS Lambda 関数、Amazon EC2 インスタンス、Amazon ECS サービスに対するアクション。アクションは、[Datadog AWS インテグレーション][2]を通じて実行されます。

調査を開始する前に以下の手順を完了してインフラストラクチャアクションを有効にし、Bits が提案する修復アクションを実行できるようにします。

## Kubernetesアクション {#kubernetes-actions}

Kubernetes インフラストラクチャの場合、Bits は Datadog Cluster Agent 内のオーナーなしの [Private Action Runner][3] を通じてアクションを実行します。

### 要件 {#requirements}

- Datadog Agent と Cluster Agent が、[最新バージョン][11]の Datadog Operator、または Datadog Helm chart 3.265.0 以降を使用してクラスターにインストールされていること。Cluster Agent のバージョンが 7.84.0 以降である必要があります。
- 組織の {{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Remote Configuration{{< /ui >}} で Remote Configuration が有効になっていること。
- Agent が使用する API キーで、{{< ui >}}Remote Configuration{{< /ui >}} と {{< ui >}}Private Action Runner{{< /ui >}} の機能が有効になっていること。[{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}API Keys{{< /ui >}}][4] でこれらを有効にします。
- Private Action Runner をセットアップするには、Datadog Admin ロールが必要です。

### Kubernetes アクションの有効化{#enable-kubernetes-actions}

Kubernetes のアクションをセットアップするには:

1. Datadog Cluster Agent の設定を更新し、[Private Action Runner][3] と Kubernetes アクションの両方を有効にします:

   - ランナーをオーナーなしとして登録します (`api_key_only_enrollment`)。Private Action Runner はオーナーなしである必要があります。ガードレールが [Execution Policies][5] を通じてアクションを承認し、オーナーなしのランナーでのみプライベートアクションを承認するためです。
   - Kubernetes Actions を有効にします (`kubernetesActions`)。これにより、Cluster Agent にポッドの削除と、デプロイメントのスケーリング、再起動、パッチ適用、ロールバックを行う権限が付与されます。
   - Bits に実行させたいアクションを `actions_allowlist` に追加します。許可リストは、ランナーが実行できるアクションを制御します。Bits は [サポートされている Kubernetes アクション](#supported-kubernetes-actions)のいずれかを推奨できますが、実行できるのはこの許可リストに含まれるアクションだけです。

   {{< tabs >}}
   {{% tab "Datadog Operator" %}}

   1. 以下の内容を `DatadogAgent` マニフェスト (例: `datadog-agent.yaml`) に追加します:

      ```yaml
      apiVersion: datadoghq.com/v2alpha1
      kind: DatadogAgent
      metadata:
        name: datadog
        annotations:
          cluster-agent.datadoghq.com/private-action-runner-enabled: "true"
          cluster-agent.datadoghq.com/private-action-runner-configdata: |
            private_action_runner:
              enabled: true
              api_key_only_enrollment: true
              actions_allowlist:
                # Deployments
                - "com.datadoghq.kubernetes.apps.scaleDeployment"
                - "com.datadoghq.kubernetes.apps.scaleDeploymentVertically"
                - "com.datadoghq.kubernetes.apps.rollbackDeployment"
                - "com.datadoghq.kubernetes.apps.restartDeployment"
                - "com.datadoghq.kubernetes.apps.patchDeployment"
                # StatefulSets and DaemonSets
                - "com.datadoghq.kubernetes.apps.patchStatefulSet"
                - "com.datadoghq.kubernetes.apps.patchDaemonSet"
                # Jobs and CronJobs
                - "com.datadoghq.kubernetes.batch.patchCronJob"
                - "com.datadoghq.kubernetes.batch.deleteJob"
                # Pods, ConfigMaps, and PersistentVolumeClaims
                - "com.datadoghq.kubernetes.core.deletePod"
                - "com.datadoghq.kubernetes.core.patchConfigMap"
                - "com.datadoghq.kubernetes.core.patchPersistentVolumeClaim"
      spec:
        features:
          remoteConfiguration:
            enabled: true
          kubernetesActions:
            enabled: true
      ```

   1. マニフェストを適用します:

      ```bash
      kubectl apply -f datadog-agent.yaml
      ```

   {{% /tab %}}
   {{% tab "Helm" %}}

   1. 以下の内容を `values.yaml` に追加します:

      ```yaml
      remoteConfiguration:
        enabled: true
      datadog:
        kubernetesActions:
          enabled: true
      clusterAgent:
        enabled: true
        privateActionRunner:
          enabled: true
          apiKeyOnlyEnrollment: true
          actionsAllowlist:
            # Deployments
            - "com.datadoghq.kubernetes.apps.scaleDeployment"
            - "com.datadoghq.kubernetes.apps.scaleDeploymentVertically"
            - "com.datadoghq.kubernetes.apps.rollbackDeployment"
            - "com.datadoghq.kubernetes.apps.restartDeployment"
            - "com.datadoghq.kubernetes.apps.patchDeployment"
            # StatefulSets and DaemonSets
            - "com.datadoghq.kubernetes.apps.patchStatefulSet"
            - "com.datadoghq.kubernetes.apps.patchDaemonSet"
            # Jobs and CronJobs
            - "com.datadoghq.kubernetes.batch.patchCronJob"
            - "com.datadoghq.kubernetes.batch.deleteJob"
            # Pods, ConfigMaps, and PersistentVolumeClaims
            - "com.datadoghq.kubernetes.core.deletePod"
            - "com.datadoghq.kubernetes.core.patchConfigMap"
            - "com.datadoghq.kubernetes.core.patchPersistentVolumeClaim"
      ```

   1. リリースをアップグレードします:

      ```bash
      helm upgrade <RELEASE_NAME> datadog/datadog -f values.yaml
      ```

   {{% /tab %}}
   {{< /tabs >}}

1. [{{< ui >}}Automation{{< /ui >}} > {{< ui >}}Action Catalog{{< /ui >}} > {{< ui >}}Private Action Runners{{< /ui >}}][6] に移動し、ランナーが **Active** と表示されていることを確認します。その作成者はユーザーではなく、API キーである必要があります。

1. Kubernetes Actions は、StatefulSet、DaemonSet、CronJob、Job、ConfigMap、PersistentVolumeClaim のアクションに必要な権限を付与しません。Bits がこれらのアクションを実行できるようにするには、Cluster Agent のサービスアカウントに追加の権限を付与します。まず、Agent をインストールした名前空間でサービスアカウントを見つけます:

   ```bash
   kubectl get serviceaccounts -n <DATADOG_NAMESPACE> | grep cluster-agent
   ```

   デフォルトでは、Datadog Operator の場合は `<DATADOGAGENT_NAME>-cluster-agent` (例: `datadog-cluster-agent`)、Helm の場合は `<RELEASE_NAME>-cluster-agent` という名前です。

1. 以下の内容で `bits-remediation-rbac.yaml` という名前のファイルを作成します。`<CLUSTER_AGENT_SERVICE_ACCOUNT>` と `<DATADOG_NAMESPACE>` を実際の値に置き換えます。

   ```yaml
   apiVersion: rbac.authorization.k8s.io/v1
   kind: ClusterRole
   metadata:
     name: datadog-bits-remediation-actions
   rules:
     # Roll back deployments
     - apiGroups: ["apps"]
       resources: ["replicasets"]
       verbs: ["get", "list"]
     # Patch StatefulSets and DaemonSets
     - apiGroups: ["apps"]
       resources: ["statefulsets", "daemonsets"]
       verbs: ["get", "patch"]
     # Patch CronJobs
     - apiGroups: ["batch"]
       resources: ["cronjobs"]
       verbs: ["get", "patch"]
     # Delete Jobs
     - apiGroups: ["batch"]
       resources: ["jobs"]
       verbs: ["get", "delete"]
     # Patch ConfigMaps and PersistentVolumeClaims
     - apiGroups: [""]
       resources: ["configmaps", "persistentvolumeclaims"]
       verbs: ["get", "patch"]
   ---
   apiVersion: rbac.authorization.k8s.io/v1
   kind: ClusterRoleBinding
   metadata:
     name: datadog-bits-remediation-actions
   roleRef:
     apiGroup: rbac.authorization.k8s.io
     kind: ClusterRole
     name: datadog-bits-remediation-actions
   subjects:
     - kind: ServiceAccount
       name: <CLUSTER_AGENT_SERVICE_ACCOUNT>
       namespace: <DATADOG_NAMESPACE>
   ```

1. ファイルを適用します:

   ```bash
   kubectl apply -f bits-remediation-rbac.yaml
   ```

1. Bits に実行させたいアクションに対して[ガードレールを作成][8]し、それらのアクションを実行する対象リソースに範囲を限定します。

### サポートされているKubernetesアクション {#supported-kubernetes-actions}

以下の表に、Bits がサポートする Kubernetes アクションを示します。アクションを許可するには、Datadog Agent の設定の許可リストに追加します。アクションを許可リストに追加する方法については、[Kubernetes アクションの有効化](#enable-kubernetes-actions)セクションを参照します。

| アクション ID                                                  | 説明                                                  |
| ---------------------------------------------------------- | ------------------------------------------------------------ |
| `com.datadoghq.kubernetes.apps.scaleDeployment`            | デプロイメントのレプリカ数を変更する                     |
| `com.datadoghq.kubernetes.apps.scaleDeploymentVertically`  | デプロイメントの CPU とメモリの要求量または制限値を変更する |
| `com.datadoghq.kubernetes.apps.rollbackDeployment`         | デプロイメントを以前のリビジョンにロールバックする                |
| `com.datadoghq.kubernetes.apps.restartDeployment`          | デプロイメント内のポッドを再起動する                             |
| `com.datadoghq.kubernetes.apps.patchDeployment`            | デプロイメントにパッチを適用する                                           |
| `com.datadoghq.kubernetes.apps.patchStatefulSet`           | StatefulSet にパッチを適用する                                          |
| `com.datadoghq.kubernetes.apps.patchDaemonSet`             | Patch a DaemonSet                                            |
| `com.datadoghq.kubernetes.batch.patchCronJob`              | CronJob にパッチを適用する|
| `com.datadoghq.kubernetes.batch.deleteJob`                 | Job を削除する|
| `com.datadoghq.kubernetes.core.deletePod`                  | ポッドを削除する|
| `com.datadoghq.kubernetes.core.patchConfigMap`             | Patch a ConfigMap                                            |
| `com.datadoghq.kubernetes.core.patchPersistentVolumeClaim` | Patch a PersistentVolumeClaim                                |

## AWSアクション {#aws-actions}

{{< callout url="https://www.datadoghq.com/product-preview/bits-autonomous-operations-preview-capabilities" >}}
  AWS アクションはプレビュー版です。[<strong>Request Access</strong>](アクセスをリクエスト)をクリックして、プレビュープログラムに参加します。
{{< /callout >}}

Bits は、Datadog AWS インテグレーションを通じて AWS アクションを実行します。つまり、これらのアクションに Private Action Runner や個別の接続は必要ありません。

### AWS アクションの有効化{#enable-aws-actions}

AWS のアクションをセットアップするには:

1. Bits がアクションを実行できる各アカウントに対して、[Datadog AWS インテグレーション][2]を設定します。Datadog で {{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Amazon Web Services{{< /ui >}} に移動し、アカウントが接続済みとして表示されていることを確認します。

1. Bits にアクションを実行させるには、そのアクションに必要な IAM 権限をロールに追加します。

   Datadog は、AWS インテグレーションの設定時に AWS アカウントで作成した IAM ロールを引き受けて、AWS アクションを実行します。デフォルトでは、このロールはデータの読み取りのみが可能です。

   次の表に、各アクションに必要な IAM 権限を示します:

   | リソース   | アクション                        | 必要な IAM 権限              |
   | ---------- | ----------------------------- | ------------------------------------ |
   | AWS Lambda | Lambda 関数を呼び出す        | `lambda:InvokeFunction`              |
   | AWS Lambda | 関数の同時実行数を設定する      | `lambda:PutFunctionConcurrency`      |
   | AWS Lambda | 関数設定の更新 | `lambda:UpdateFunctionConfiguration` |
   | Amazon EC2 | EC2 インスタンスの再起動 | `ec2:RebootInstances`                |
   | Amazon EC2 | EC2 インスタンスの起動 | `ec2:StartInstances`                 |
   | Amazon EC2 | EC2 インスタンスの停止 | `ec2:StopInstances`                  |
   | Amazon ECS | ECS サービスの更新 | `ecs:UpdateService`                  |

1. Bits に実行させたいアクションを許可するインラインポリシーを、Datadog 統合ロールに追加します。CloudFormation で統合をセットアップした場合、ロール名はデフォルトで `DatadogIntegrationRole` になります。手順については、AWS ドキュメントの [IAM ID 権限の追加と削除][7] を参照します。

1. Bits に実行させたいアクションの [ガードレールを作成][8] し、その対象を Bits にアクションを実行させたいリソースに限定します。

## アクションを実行 {#run-an-action}

調査でインフラストラクチャのアクションが推奨された場合:

1. 調査の {{< ui >}}Next Steps{{< /ui >}} で、提案されたアクション、そのターゲット、およびそのパラメータ値を確認します。
1. 調査内、または Slack の承認リクエストで {{< ui >}}Approve{{< /ui >}} をクリックします。ガードレールで指定された承認者のみが承認できます。Slack では、メッセージがその場で更新され、アクションの承認者と実行ステータスが表示されます。
1. アクションの実行後、{{< ui >}}Verify Resolution{{< /ui >}} をクリックして [問題が解決したことを確認][10] します。

[1]: /ja/actions/private_actions/
[2]: /ja/integrations/amazon_web_services/
[3]: /ja/actions/private_actions/set_up_agent_based/
[4]: https://app.datadoghq.com/organization-settings/api-keys
[5]: /ja/actions/execution_policies/
[6]: https://app.datadoghq.com/actions/private-action-runners
[7]: https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_manage-attach-detach.html
[8]: /ja/bits_ai/bits_remediation/guardrails/#create-a-guardrail
[9]: /ja/bits_ai/bits_remediation/guardrails/
[10]: /ja/bits_ai/bits_remediation/#validate-that-issues-are-resolved
[11]: https://github.com/DataDog/datadog-operator/releases