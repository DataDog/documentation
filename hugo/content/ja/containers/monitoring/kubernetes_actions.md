---
description: Kubernetes Explorerから、ポッドの削除やデプロイのロールバックなど、Kubernetesリソースに対するアクションを実行します。
further_reading:
- link: /containers/monitoring/kubernetes_explorer/
  tag: ドキュメント
  text: Kubernetes Explorer
- link: /account_management/teams/
  tag: ドキュメント
  text: Datadog Teams
- link: https://www.datadoghq.com/blog/kubernetes-actions/
  tag: ブログ
  text: Kubernetes Actionsを使用してDatadogでKubernetesワークロードを修正する
site_support_id: kubernetes_actions
title: Kubernetes Actions
---
{{< callout url="https://www.datadoghq.com/product-preview/kubernetes-actions/" >}}
Kubernetes Actionsはプレビュー版です。サインアップするには、<strong>[Request Access](アクセスをリクエスト)</strong> をクリックし、フォームに記入します。
{{< /callout >}}

Kubernetes Actionsを使用すると、[Kubernetes Explorer][4]からKubernetesリソースに対してアクションを実行できます。これらのアクションを使用して、問題を発見したそのページから、`kubectl`に切り替えることなく問題を修正できます。

以下のアクションを実行できます。

- ポッドの削除
- デプロイの再起動
- デプロイのロールバック
- ConfigMapの完全なマニフェストを表示

クラスター内のDatadog Cluster Agentが各アクションを実行します。Datadog は、署名付きタスクとして各アクションを受信する Cluster Agent の [Private Action Runner][2] と、[Remote Configuration][3] の 2 つの配信チャネルを通じて、Cluster Agent にアクションを配信します。

Kubernetes Actionsは、以下の保護された名前空間内のリソースに対してはアクションを実行しません。

- `kube-system`
- `kube-public`
- `kube-node-lease`
- `datadog`
- `datadog-agent`
- `cert-manager`
- `kyverno`
- `gatekeeper-system`
- `istio-system`
- `linkerd`

## 前提条件 {#prerequisites}

- Datadog Cluster Agent 7.84.0以降。
- Datadogは、Datadog Helmチャート（`datadog/datadog`）3.265.0以降、またはDatadog Operator 1.32.0以降の使用を推奨しています。Helmチャート3.228.0以降、またはOperator 1.29.0以降も使用できますが、より多くの設定が必要になります。
- [Remote Configuration][3] が有効であること。Remote Configuration は、Helm チャートと Operator でデフォルトで有効になっています。Remote Configuration が無効な状態で Kubernetes Actions を有効にすると、Cluster Agent は起動に失敗します。
- Cluster Agentのリーダー選出が有効であること。リーダー選出は、HelmチャートおよびOperatorでデフォルトで有効になっています。
- ノード上で実行されているDatadog Agent。Agentはポッドの情報をDatadogに報告します。これがないと、Datadogがポッドを見つけられないため、ポッドに対するアクションは失敗します。
- [Kubernetes Explorer][4]が有効であること。Datadogはこれを使用して各リソースとその`team`タグを検索します。Kubernetes Explorerは、HelmチャートおよびOperatorでデフォルトで有効になっています。
- Datadog [APIキー][5]。Agent が使用している API キーを使用します。アプリケーションキーは必要ありません。

## ユーザーにKubernetes Actionsへのアクセス権を付与する{#give-users-access-to-kubernetes-actions}

### Kubernetes Actionsの権限を持つロールを作成する{#create-a-role-with-the-kubernetes-actions-permissions}

Kubernetes Actionsでは、以下の権限を使用します。

- **Kubernetes Actions Read**: アクションとその履歴を表示します。
- **Kubernetes Actions Write**: アクションを実行します。

アクションを実行するには、ユーザーには両方の権限が必要で、かつリソースを所有するチームのメンバーである必要があります。[リソースにチームのタグを付ける](#tag-your-resources-with-a-team)セクションを参照してください。

ユーザーが必要な権限またはチームメンバーシップを持っていない場合、そのアクションはKubernetes Explorerでは利用できません。アクションにカーソルを合わせて、必要な権限を確認します。

Datadog管理ロールには、Kubernetes Actions Writeは含まれていません。ユーザーにこの権限を付与するには、{{< ui >}}Kubernetes Actions Read{{< /ui >}} および {{< ui >}}Kubernetes Actions Write{{< /ui >}} 権限を持つ[カスタムロール][6]を作成します。次に、アクションを実行する各ユーザーに[ロールを割り当てます][7]。ユーザーは既存のロールを保持したまま、新しいロールによって権限が追加されます。

### リソースにチームのタグを付ける {#tag-your-resources-with-a-team}

ユーザーは、自身の[Datadogチーム][8]のいずれかに属するリソースに対してのみアクションを実行できます。アクションが実行される前に、Datadogはターゲットリソースの `team` タグを読み取り、ユーザーがそのチームのメンバーであるかどうかを確認します。リソースに `team` タグがない場合、またはユーザーがそのチームのメンバーでない場合、Datadogはアクションを拒否します。

リソースをチームに割り当てるには、チームの表示名ではなく、チームのハンドルを値に設定した `team` ラベルを追加します。例えば、表示名が `My Team` でハンドルが `my-team` のチームの場合、`team: my-team` を使用します。Cluster Agentは、ラベルから `team` タグを追加します。

| アクション | `team` ラベルが必要なリソース |
| --- | --- |
| ポッドの削除 | ポッドすべてのポッドにラベルが付くように、デプロイのポッドテンプレートにラベルを追加します。|
| デプロイの再起動またはロールバック | デプロイ|
| ConfigMap の完全なマニフェストの表示 | ConfigMap|

例えば、次のマニフェストを使用すると、`my-team` チームのメンバーは `my-app` デプロイを再起動またはロールバックし、そのポッドを削除できます: 

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: my-app
  labels:
    team: my-team          # Restart and roll back the deployment
spec:
  template:
    metadata:
      labels:
        app: my-app
        team: my-team      # Delete pods
```

リソースをチームに割り当てる際は、次のルールに従います: 

- **複数のチームにはアノテーションを使用する**: ラベルの値にカンマは使用できません。リソースを複数のチームに割り当てるには、ラベルの代わりに `team` アノテーションを使用し、カンマで区切ったハンドルのリストを指定します(例: `team: "my-team,other-team"`)。
- **新しいラベルが有効になるまで待つ**: Datadog は、過去 15 分間に受信したリソースデータを使用します。新しいラベルが有効になるまで数分かかる場合があります。
- **適切な組織のチームにユーザーを追加する**: チームへの所属は、1 つの Datadog 組織に適用されます。ユーザーは、アクションを実行する組織内のチームのメンバーである必要があります。

## Cluster Agent で Kubernetes Actions を有効にする {#enable-kubernetes-actions-on-the-cluster-agent}

デプロイ方法とバージョンに応じた手順に従います。各例で、`7.84.6` を実行中の Cluster Agent のバージョン(7.84.0 以降)に置き換えます。

{{< tabs >}}
{{% tab "Datadog Operator" %}}

### Datadog Operator 1.32.0以降 {#datadog-operator-1320-or-later}

1. Datadog Operator を 1.32.0 以降にアップグレードします: 

   ```bash
   helm repo update
   helm upgrade --install datadog-operator datadog/datadog-operator \
     --namespace <NAMESPACE>
   ```

1. `DatadogAgent` マニフェスト(例: `datadog-agent.yaml`)で、`features.kubernetesActions` を有効にし、Cluster Agent のイメージタグを設定します: 

   ```yaml
   apiVersion: datadoghq.com/v2alpha1
   kind: DatadogAgent
   metadata:
     name: datadog
     namespace: <NAMESPACE>
   spec:
     features:
       kubernetesActions:
         enabled: true
     override:
       clusterAgent:
         image:
           tag: 7.84.6
   ```

   `spec.features.remoteConfiguration.enabled: false`は設定しないでください。

1. マニフェストを適用します: 

   ```bash
   kubectl apply -f datadog-agent.yaml
   ```

このOperatorバージョンは、アクションに必要なすべてのKubernetes権限をCluster Agentに付与します。

### Datadog Operator 1.29.0〜1.31.x {#datadog-operator-1290-to-131x}

これらのOperatorバージョンでは、`DatadogAgent`リソースのアノテーションを通じてのみ、Private Action Runner配信チャネルが有効になります。

1. `DatadogAgent` マニフェストにアノテーションを追加し、`features.kubernetesActions` を有効にして、Cluster Agent のイメージタグを設定します: 

   ```yaml
   apiVersion: datadoghq.com/v2alpha1
   kind: DatadogAgent
   metadata:
     name: datadog
     namespace: <NAMESPACE>
     annotations:
       cluster-agent.datadoghq.com/private-action-runner-enabled: "true"
       cluster-agent.datadoghq.com/private-action-runner-configdata: |
         private_action_runner:
           enabled: true
           self_enroll: true
           identity_secret_name: datadog-private-action-runner-identity
   spec:
     features:
       kubernetesActions:
         enabled: true
     override:
       clusterAgent:
         image:
           tag: 7.84.6
   ```

   `self_enroll` と `identity_secret_name` を含め、`private-action-runner-configdata` アノテーションを正確にコピーします。いずれかの行が欠けていると、Cluster Agentは認証情報を保存できず、アクションが実行されません。`features.kubernetesActions.enabled: true` で許可されているため、`actions_allowlist` に Kubernetes Actions を追加する必要はありません。

   `spec.features.remoteConfiguration.enabled: false`は設定しないでください。

1. マニフェストを適用します: 

   ```bash
   kubectl apply -f datadog-agent.yaml
   ```

1. ユーザーがデプロイをロールバックできるようにするには、[ロールバック権限の付与](#grant-the-rollback-permission-earlier-versions-only)セクションの手順に従います。これらの Operator バージョンでは、ロールバックに必要な ReplicaSet を読み取る権限が Cluster Agent に付与されません。

{{% /tab %}}
{{% tab "Helm" %}}

### Helm チャート 3.265.0 以降 {#helm-chart-32650-or-later}

1. `values.yaml` ファイルに以下を追加します。

   ```yaml
   datadog:
     kubernetesActions:
       enabled: true

   clusterAgent:
     enabled: true
     image:
       tag: 7.84.6
   ```

   その他の設定は `values.yaml` ファイルに残してください。`datadog.leaderElection: false` または `remoteConfiguration.enabled: false` は設定しないでください。

1. リリースをアップグレードします。

   ```bash
   helm repo update
   helm upgrade --install <RELEASE_NAME> datadog/datadog \
     --version <CHART_VERSION> \
     --namespace <NAMESPACE> \
     -f values.yaml
   ```

このチャートバージョンでは、アクションに必要なすべての Kubernetes 権限が Cluster Agent に付与されます。

### Helm チャート 3.228.0〜3.264.x {#helm-chart-32280-to-3264x}

1. `clusterAgent.privateActionRunner.enabled` で Private Action Runner の配信チャネルを有効にするには、`values.yaml` ファイルに以下を追加します。

   ```yaml
   datadog:
     kubernetesActions:
       enabled: true

   clusterAgent:
     enabled: true
     image:
       tag: 7.84.6
     privateActionRunner:
       enabled: true
   ```

   その他の設定は `values.yaml` ファイルに残してください。`datadog.leaderElection: false` または `remoteConfiguration.enabled: false` は設定しないでください。

1. 現在のチャートバージョンでリリースをアップグレードします。

   ```bash
   helm repo update
   helm upgrade --install <RELEASE_NAME> datadog/datadog \
     --version <CHART_VERSION> \
     --namespace <NAMESPACE> \
     -f values.yaml
   ```

1. ユーザーがデプロイメントをロールバックできるようにするには、[ロールバック権限の付与](#grant-the-rollback-permission-earlier-versions-only) (以前のバージョンのみ) セクションの手順に従います。これらのチャートバージョンでは、ロールバックに必要な ReplicaSet の読み取り権限が Cluster Agent に付与されません。

{{% /tab %}}
{{< /tabs >}}

### ロールバック権限の付与 (以前のバージョンのみ) {#grant-the-rollback-permission-earlier-versions-only}

Helm チャート 3.228.0〜3.264.x または Operator 1.29.0〜1.31.x を使用している場合にのみ、これらの手順を実行します。これらのバージョンでは、Cluster Agent が Pod を削除し、デプロイメントを再起動できます。デプロイメントをロールバックするには、Cluster Agent が ReplicaSet を読み取る必要もあります。Helm チャート 3.265.0 以降および Operator 1.32.0 以降ではこの権限が付与されるため、これらの手順は不要です。

1. Cluster Agent のサービスアカウント名を確認します。

   ```bash
   kubectl -n <NAMESPACE> get deploy -l app.kubernetes.io/component=cluster-agent \
     -o jsonpath='{.items[0].spec.template.spec.serviceAccountName}'
   ```

   Helm の場合、名前は通常 `datadog-cluster-agent` ですが、リリース名に `datadog` が含まれていない場合は `<RELEASE_NAME>-datadog-cluster-agent` となります。Operator の場合、名前は `<DATADOGAGENT_NAME>-cluster-agent` です (例: `datadog-cluster-agent`)。

1. `<SERVICE_ACCOUNT>` と `<NAMESPACE>` を実際の値に置き換え、以下の内容で `datadog-kubernetes-actions-extra.yaml` という名前のファイルを作成します。

   ```yaml
   apiVersion: rbac.authorization.k8s.io/v1
   kind: ClusterRole
   metadata:
     name: datadog-kubernetes-actions-extra
   rules:
     - apiGroups: ["apps"]
       resources: ["replicasets"]
       verbs: ["get", "list"]
   ---
   apiVersion: rbac.authorization.k8s.io/v1
   kind: ClusterRoleBinding
   metadata:
     name: datadog-kubernetes-actions-extra
   roleRef:
     apiGroup: rbac.authorization.k8s.io
     kind: ClusterRole
     name: datadog-kubernetes-actions-extra
   subjects:
     - kind: ServiceAccount
       name: <SERVICE_ACCOUNT>
       namespace: <NAMESPACE>
   ```

1. ファイルを適用します。

   ```bash
   kubectl apply -f datadog-kubernetes-actions-extra.yaml
   ```

### 以前のバージョン用の設定の削除{#remove-configuration-for-earlier-versions}

Helm チャート 3.228.0〜3.264.x および Operator 1.29.0〜1.31.x では、それ以降のバージョンには不要な設定が必要です。Helm チャート 3.265.0 以降または Operator 1.32.0 以降にアップグレードした後、以下の手順を実行します。

1. 新しいバージョンの手順に合わせて、`values.yaml` ファイルまたは `DatadogAgent` マニフェストを更新します。
1. 新しいバージョンで不要になった設定を削除します。
   - **Helm**: Kubernetes Actions のためだけに `clusterAgent.privateActionRunner.enabled: true` を追加した場合は、削除します。`datadog.kubernetesActions.enabled: true` は Private Action Runner を有効にします。
   - **Operator**: `cluster-agent.datadoghq.com/private-action-runner-enabled` および `cluster-agent.datadoghq.com/private-action-runner-configdata` のアノテーションを削除します。
1. 新しいバージョンでは不要になった、ロールバック用の ClusterRole および ClusterRoleBinding を削除します。

   ```bash
   kubectl delete clusterrolebinding datadog-kubernetes-actions-extra
   kubectl delete clusterrole datadog-kubernetes-actions-extra
   ```

Cluster Agent は `datadog-private-action-runner-identity` シークレットを保持しているため、再登録は不要です。

## オプション設定{#optional-configuration}

### Remote Configuration 配信チャネルの無効化 {#disable-the-remote-configuration-delivery-channel}

Remote Configuration を介したアクションの送信を停止できます。その場合、アクションは Private Action Runner のみを使用します。Cluster Agent では Remote Configuration が有効なままです。

このオプションには、Cluster Agent 7.86.0 以降、および Helm チャート 3.265.0 以降または Operator 1.32.0 以降が必要です。Cluster Agent 7.84.x および 7.85.x では、Remote Configuration は常に 2 番目の配信チャネルとなり、無効にできません。

- **Helm**: `datadog.kubernetesActions.communication.remoteConfiguration.enabled: false` を設定します。
- **Operator**: `spec.features.kubernetesActions.communication.remoteConfiguration.enabled: false` を設定します。

### ConfigMap マニフェストの表示権限の付与 {#grant-permission-to-view-configmap-manifests}

ユーザーが ConfigMap の完全なマニフェストを表示できるようにするには、Cluster Agent が ConfigMap を読み取る必要があります。この権限により、Cluster Agent はクラスター内のすべての ConfigMap に対する読み取りアクセス権を取得します。ユーザーが ConfigMap のキーと値を表示する必要がある場合にのみ、これらの手順を実行します。

1. Cluster Agent のサービスアカウント名を確認します: 

   ```bash
   kubectl -n <NAMESPACE> get deploy -l app.kubernetes.io/component=cluster-agent \
     -o jsonpath='{.items[0].spec.template.spec.serviceAccountName}'
   ```

1. `<SERVICE_ACCOUNT>` と `<NAMESPACE>` を実際の値に置き換え、以下の内容で `datadog-kubernetes-actions-configmaps.yaml` という名前のファイルを作成します: 

   ```yaml
   apiVersion: rbac.authorization.k8s.io/v1
   kind: ClusterRole
   metadata:
     name: datadog-kubernetes-actions-configmaps
   rules:
     - apiGroups: [""]
       resources: ["configmaps"]
       verbs: ["get"]
   ---
   apiVersion: rbac.authorization.k8s.io/v1
   kind: ClusterRoleBinding
   metadata:
     name: datadog-kubernetes-actions-configmaps
   roleRef:
     apiGroup: rbac.authorization.k8s.io
     kind: ClusterRole
     name: datadog-kubernetes-actions-configmaps
   subjects:
     - kind: ServiceAccount
       name: <SERVICE_ACCOUNT>
       namespace: <NAMESPACE>
   ```

1. ファイルを適用します: 

   ```bash
   kubectl apply -f datadog-kubernetes-actions-configmaps.yaml
   ```

## セットアップの確認 {#verify-the-setup}

1. Cluster Agent がバージョン 7.84.0 以降で再起動し、稼働していることを確認します: 

   ```bash
   kubectl -n <NAMESPACE> get pods -l app.kubernetes.io/component=cluster-agent \
     -o jsonpath='{range .items[*]}{.metadata.name}{"  "}{.spec.containers[0].image}{"  "}{.status.phase}{"\n"}{end}'
   ```

1. Cluster Agent が Datadog に登録されていることを確認します。認証情報シークレットは、Cluster Agent の起動後 1-2 分で表示されます: 

   ```bash
   kubectl -n <NAMESPACE> get secret datadog-private-action-runner-identity
   ```

1. Kubernetes Actions が有効になっていることを確認します: 

   ```bash
   kubectl -n <NAMESPACE> logs -l app.kubernetes.io/component=cluster-agent --tail=-1 | grep -i kubeactions
   ```

   出力には `Starting kubeactions component` が含まれます。

1. (任意) Datadog で [{{< ui >}}Private Action Runners{{< /ui >}}][9] に移動し、クラスターを見つけます。ランナー名の形式は `<CLUSTER_NAME>-<DATE><TIME>` です (例: `prod-us1-20261026132607`)。

1. テストアクションを実行します。[Kubernetes Explorer][1] で、いずれかのチームを示す `team` ラベルが付いた、削除しても問題のない Pod を削除します。

   アクションのステータスは、通常数秒以内に **[Pending]** から **[Received]**、**[Completed]** へと変わります。その後、Kubernetesが代替のポッドを作成します。

## アクションの実行 {#run-an-action}

1. [Kubernetes Explorer][1] でリソースをクリックし、サイドパネルを開きます。
1. 実行するアクションをクリックします。
1. アクションのステータスを確認します。ステータスは **[Pending]** から **[Received]**、**[Completed]** へと変わります。

### ConfigMap の完全なマニフェストの表示 {#view-the-full-manifest-of-a-configmap}

Datadog に機密データを保存するリスクを抑えるため、Agent は ConfigMap のメタデータのみを収集します。Agent は、ConfigMap を Datadog に送信する前に、クラスター内で `data`、`binaryData`、および `managedFields` フィールドを削除します。ConfigMap のキーと値を確認するには、Cluster Agent に完全なマニフェストを要求します。Cluster Agent には ConfigMap を読み取る権限が必要です。[ConfigMap マニフェストの表示権限の付与](#grant-permission-to-view-configmap-manifests) セクションを参照してください。

完全なマニフェストの表示は、個別の Kubernetes アクションです。他のアクションと同じ権限およびチームチェックを使用します。

ConfigMap の完全なマニフェストを表示するには、次の手順に従います。

1. [Kubernetes Explorer][1] で ConfigMap をクリックし、サイドパネルを開きます。
1. [{{< ui >}}YAML{{< /ui >}}] タブをクリックします。
1. [{{< ui >}}View Full Manifest{{< /ui >}}] をクリックします。

[{{< ui >}}View Full Manifest{{< /ui >}}] が使用できない場合は、カーソルを合わせると必要な権限を確認できます。

## トラブルシューティング{#troubleshooting}

| 問題| 原因| 解決策|
| --- | --- | --- |
| Kubernetes Explorer でアクションが使用できません。| ユーザーに必要な権限がないか、リソースを所有するチームのメンバーではありません。| アクションにカーソルを合わせると、必要な権限を確認できます。[Kubernetes Actions の権限を持つロールを作成する](#create-a-role-with-the-kubernetes-actions-permissions)セクションを参照します。|
| Kubernetes Actions の権限がロールエディターに表示されません。| 組織で Kubernetes Actions が有効になっていません。| [プレビューに登録する][10]。|
| アクションが `permission denied: failed to retrieve resource team tag: no pod found matching query` または `no deployment found` で失敗します。| Datadog がリソースを受信していません。Datadog Agent がそのノードで実行されていないか、リソースが新しいものです。| 各ノードで Datadog Agent が実行されていることを確認します。数分待ってから、もう一度アクションを実行します。|
| アクションが `permission denied: resource has no team tags` で失敗します。| リソースに `team` ラベルがありません。| `team` ラベルを追加し、数分待ちます。[リソースにチームのタグを付ける](#tag-your-resources-with-a-team)セクションを参照します。|
| アクションが `permission denied: user is not a member of team(s)` で失敗します。| ユーザーがリソースに設定されたチームのメンバーではありません。| アクションを実行する組織のチームにユーザーを追加するか、リソースの `team` ラベルを修正します。|
| Cluster Agent が `remote config is a required dependency for kubeactions` で再起動します。| リモート構成が無効になっています。| リモート構成を有効にします。|
| `datadog-private-action-runner-identity` シークレットが表示されません。| リーダー選出が無効になっているか、Cluster Agent のバージョンが 7.84.0 より前か、Operator の `private-action-runner-configdata` アノテーションが不完全です。| [前提条件](#prerequisites)セクションの要件を確認します。Operator 1.29.0 から 1.31.x の場合は、アノテーションを正確にコピーします。|
| Cluster Agent のログに Kubernetes Actions に関する記述がありません。| Cluster Agent のバージョンが 7.84.0 より前です。| Cluster Agent をアップグレードします。|
| アクションは [**Pending**](保留中) ステータスのままです。| Cluster Agent が登録されていません。| [セットアップの確認](#verify-the-setup)セクションの手順 1 と 2 を完了します。|
| ロールバックが `forbidden` で失敗します。| Cluster Agent は ReplicaSets を読み取れません。| Helm チャートまたは Operator をアップグレードするか、[ロールバック権限の付与](#grant-the-rollback-permission-earlier-versions-only)セクションの手順に従います。|
| ConfigMap の完全なマニフェストを表示しようとすると、`forbidden` で失敗します。| Cluster Agent は ConfigMaps を読み取れません。| [ConfigMap マニフェストを表示する権限の付与](#grant-permission-to-view-configmap-manifests)セクションの手順に従います。|
| Datadog は、`kube-system` のような名前空間でのアクションを拒否します。| Kubernetes Actions は、保護された名前空間内のリソースに対してアクションを実行しません。| この動作は想定通りです。|

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/orchestration/overview
[2]: /ja/actions/private_actions/
[3]: /ja/remote_configuration/
[4]: /ja/containers/monitoring/kubernetes_explorer/
[5]: /ja/account_management/api-app-keys/#api-keys
[6]: /ja/account_management/rbac/?tab=datadogapplication#custom-roles
[7]: /ja/account_management/users/
[8]: /ja/account_management/teams/
[9]: https://app.datadoghq.com/actions/private-action-runners
[10]: https://www.datadoghq.com/product-preview/kubernetes-actions/