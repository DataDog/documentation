---
description: Datadog CD Visibility で Argo CD のデプロイメントを監視する方法を学びます。
further_reading:
- link: /continuous_delivery/deployments
  tag: ドキュメント
  text: デプロイメントの可視性について学ぶ
- link: /continuous_delivery/explorer
  tag: ドキュメント
  text: デプロイメント実行のクエリと可視化の方法を学ぶ
is_beta: true
title: Argo CD デプロイメントを監視する
---
{{< callout btn_hidden="true" header="false" >}}
CD Visibility はプレビュー版です。アクセスは、すでに登録済みの組織に限定されています。
{{< /callout >}}

## 概要 {#overview}

[Argo CD][1] は、Kubernetes 向けの宣言型 GitOps 継続的デリバリー (CD) ツールです。Git リポジトリを使用して目的のアプリケーション状態を定義する GitOps パターンに従い、指定されたターゲット環境へのアプリケーションのデプロイを自動化します。

Datadog CD Visibility は、[Argo CD Notifications][2] を使用して Argo CD と統合します。Argo CD Notifications は、主に 2 つのコンポーネントで構成されています。
1. [トリガー][3]: 通知を送信する _タイミング_を定義します。
2. [テンプレート][4]: 通知で送信する _内容_を定義します。

## 最小限のセットアップ {#minimal-setup}

以下のセットアップでは、Argo CD の [Webhook 通知サービス][5] を使用して Datadog に通知を送信します。

まず、`argocd-notifications-secret` シークレットの `dd-api-key` キーに [Datadog API キー][11] を追加します。`argocd-notifications-secret` の変更については、[Argo CD ガイド][2] を参照してください。

Argo CD のインストール方法に応じて、以下のセットアップ方法から 1 つを選択します。

- **標準セットアップ (kubectl apply)**: `kubectl apply` を使用する標準的な Argo CD インストールの場合
- **Helm**: Helm ベースの Argo CD デプロイメントの場合

### 標準セットアップ (kubectl apply) {#regular-setup-kubectl-apply}

`argocd-notifications-cm` ConfigMap を変更して、Datadog に通知を送信するための通知サービス、テンプレート、トリガーを作成します。

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: argocd-notifications-cm
data:
  service.webhook.cd-visibility-webhook: |
    url: https://webhook-intake.{{< region-param key="dd_site" code="true" >}}/api/v2/webhook
    headers:
    - name: "DD-CD-PROVIDER-ARGOCD"
      value: "true"
    - name: "DD-API-KEY"
      value: $dd-api-key
    - name: "Content-Type"
      value: "application/json"
  template.cd-visibility-template: |
    webhook:
      cd-visibility-webhook:
        method: POST
        body: |
            {
              "app": {{toJson .app}},
              "context": {{toJson .context}},
              "service_type": {{toJson .serviceType}},
              "recipient": {{toJson .recipient}},
              "commit_metadata": {{toJson (call .repo.GetCommitMetadata .app.status.operationState.syncResult.revision)}}
            }
  trigger.cd-visibility-trigger: |
    - when: app.status.operationState.phase in ['Succeeded', 'Failed', 'Error'] and app.status.health.status in ['Healthy', 'Degraded']
      send: [cd-visibility-template]
    - when: app.status.operationState.phase == 'Running' and app.status.health.status in ['Healthy', 'Degraded']
      send: [cd-visibility-template]
```

### Helm セットアップ {#helm-setup}

Helm を使用して Argo CD をインストールした場合は、以下の構成を `values.yaml` に追加します。

```yaml
notifications:
  notifiers:
    service.webhook.cd-visibility-webhook: |
      url: https://webhook-intake.{{< region-param key="dd_site" code="true" >}}/api/v2/webhook
      headers:
        - name: "DD-CD-PROVIDER-ARGOCD"
          value: "true"
        - name: "Content-Type"
          value: "application/json"
        - name: "DD-API-KEY"
          value: $dd-api-key
  templates:
    template.cd-visibility-template: |
      webhook:
        cd-visibility-webhook:
          method: POST
          body: |
            {
              "app": {{toJson .app}},
              "context": {{toJson .context}},
              "service_type": {{toJson .serviceType}},
              "recipient": {{toJson .recipient}},
              "commit_metadata": {{toJson (call .repo.GetCommitMetadata .app.status.operationState.syncResult.revision)}}
            }
  triggers:
    trigger.cd-visibility-trigger: |
      - when: app.status.operationState.phase in ['Succeeded', 'Failed', 'Error'] and app.status.health.status in ['Healthy', 'Degraded']
        send: [cd-visibility-template]
      - when: app.status.operationState.phase == 'Running' and app.status.health.status in ['Healthy', 'Degraded']
        send: [cd-visibility-template]
```

### 構成の概要 {#configuration-summary}

以下のリソースが追加されました。
1. `cd-visibility-webhook` サービスは Datadog の取り込みエンドポイントを対象とし、リクエストに適切なヘッダーを設定します。`DD-API-KEY` ヘッダーは、以前 `argocd-notifications-secret` に追加した `dd-api-key` エントリを参照します。
2. `cd-visibility-template` は、`cd-visibility-webhook` サービスのリクエストで送信する内容を定義します。
3. `cd-visibility-trigger` は、通知を送信するタイミングを定義し、`cd-visibility-template` を参照します。

`commit_metadata` フィールドは任意で、Git 情報を追加してデプロイメントの情報を充実させるために使用できます。以下の場合は、前の行のカンマとともに削除する必要があります。
- リポジトリ情報をすでに Datadog に同期している場合 ([リポジトリメタデータを Datadog に同期する][20] を参照してください)。
- Argo CD アプリケーションのソースにコミット SHA が定義されていない場合 (例: Helm リポジトリを使用している場合)。

通知サービス、トリガー、テンプレートを ConfigMap に追加した後、任意の Argo CD アプリケーションをこの統合にサブスクライブできます。
Argo CD UI を使用するか、以下のアノテーションを使用してアプリケーション定義を変更することで、Argo CD アプリケーションのアノテーションを変更します。

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  annotations:
    notifications.argoproj.io/subscribe.cd-visibility-trigger.cd-visibility-webhook: ""
    dd_env: <YOUR_ENV>
    dd_service: <YOUR_SERVICE>
    dd_customtags: "region:us1-east, team:backend"
```

上記のスニペットの内容: 
1. 通知アノテーションは、Argo CD アプリケーションを上記で作成した通知設定にサブスクライブします。アプリケーションのサブスクリプションについて詳しくは、[Argo CD 公式ガイド][12] を参照してください。
2. `dd_env` アノテーションを使用して、アプリケーションの環境を構成できます。上記の `YOUR_ENV` を、このアプリケーションのデプロイ先環境
   (例: `staging` または `prod`) に置き換えます。このアノテーションを設定しない場合、
   環境はデフォルトで `none` になります。
3. `dd_service` アノテーションを使用して、アプリケーションのサービスを構成できます。上記の `YOUR_SERVICE` を、Argo CD アプリケーションのデプロイ先サービス
   (例: `transaction-service`) に置き換えます。このアノテーションを使用すると、サービス名が
   アプリケーションから生成されるすべてのデプロイメント実行に追加されます。さらに、サービスが
   [Catalog][13] に登録されている場合は、チーム名もすべてのデプロイメント実行に追加されます。Argo CD
   アプリケーションが複数のサービスをデプロイするように構成されている場合は、[複数のサービスをデプロイする Argo CD アプリケーションのタグ付け](#tag-an-argo-cd-application-deploying-multiple-services)を参照してください。
4. `dd_customtags` アノテーションを使用して、この Argo CD アプリケーションから生成されるデプロイメント実行にカスタムタグを追加することもできます。
   値には、`key:value` ペアで構成されたカンマ区切りのタグリストを設定します。

上記のアノテーションを追加して Argo CD アプリケーションをサブスクライブすると、そのアプリケーションの新しいデプロイメントが Datadog に表示され始めます。

以下の [推奨セットアップ](#recommended-setup) セクションには、CD Visibility で報告される監視結果を改善するための推奨手順が記載されています。

## 推奨セットアップ {#recommended-setup}

### リソースが健全な状態になるまで待機するための所要時間の変更 {#change-duration-to-wait-for-resources-health}
デプロイメントイベントで報告される所要時間は、Argo CD の同期所要時間と一致します。ただし、同期所要時間は一般的に、Argo CD が Git リポジトリの状態と Kubernetes クラスターの状態を同期するために費やした時間を表します。
つまり、同期後の処理 (例えば、Kubernetes リソースが起動するまでの時間) は、その所要時間に含まれません。

構成されたリソースが起動して健全な状態になるまでの時間を報告される所要時間に含めるには、[PostSync Hook][19] アノテーションを付けた新しい no-op リソースを、Argo CD アプリケーションの監視対象に追加します。
PostSync Hook は、すべてのリソースが [Healthy](健全) 状態に達した後に実行され、Argo CD の同期は PostSync Hook の結果を待ってからアプリケーションのステータスを [Healthy] に更新します。

以下は、単純な `echo` コマンドを実行する PostSync Hook ジョブの例です。

```yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: cdvisibility-postsync-job # Ensures that the Argo CD sync duration waits for resources health
  annotations:
    argocd.argoproj.io/hook: PostSync
    argocd.argoproj.io/hook-delete-policy: HookSucceeded
spec:
  template:
    spec:
      containers:
        - name: noop-echo
          image: alpine:latest
          command: ["echo", "all the sync resources have reached a healthy state"]
      restartPolicy: Never
  backoffLimit: 0
```

### デプロイメントと CI パイプラインを関連付ける {#correlate-deployments-with-ci-pipelines}

デフォルトでは、デプロイメントイベントで報告される Git メタデータは、Argo CD が監視するリポジトリに関連付けられています。ただし、一般的な設定は以下の通りです。
- ソースコードを保存するアプリケーションリポジトリと、Kubernetes マニフェストを保存する構成リポジトリを用意します。次に、[Argo CD ベストプラクティスページ][17] で概説されているように、構成リポジトリを監視するよう Argo CD を設定します。
- アプリケーションリポジトリに変更が発生したら、構成リポジトリを更新するコミットを自動的に作成します (例: Kubernetes リソースで使用するイメージを変更する)。

次の図は、この種の設定の例を表しています。

{{< img src="ci/diagram_argo-cd-deployment_240910.png" alt="git を使用した Argo CD デプロイメントのトリガー" style="width:100%;">}}

<div class="alert alert-info">イメージの関連付けには、Argo CD v3.1.0 以降が必要です。</div>

[`datadog-ci deployment correlate-image` コマンド][14] を使用して、イメージをアプリケーションリポジトリのコミットに関連付けることができます。Argo CD デプロイメントが発生した場合、デプロイされたイメージから関連するアプリケーションリポジトリのコミットが見つかれば、デプロイメントイベントの構成リポジトリのコミット情報がそのコミットに置き換えられます。

この関連付けを有効にするには、`dd_k8s_cluster` アノテーションを Argo CD アプリケーションに追加し、アプリケーションのデプロイ先である Kubernetes クラスターの名前に設定します。この名前は、[Kubernetes Explorer][16] で報告されるクラスター名と一致する必要があります。

後で Argo CD によってデプロイされるイメージを生成する際に、コマンドを実行する方法の例を次に示します。

```yaml
 steps:
    - name: Correlate image with Datadog
      shell: bash
      run: |
        echo "Correlating image: ${{ inputs.image-name }} with Datadog"
        datadog-ci deployment correlate-image --image ${{ inputs.image-name }} --repository-url ${{ inputs.repository-url }} --commit-sha ${{ inputs.commit-sha }}
        echo "Successfully correlated ${{ inputs.image-name }} with Datadog"
```


このコマンドは、Kubernetes Deployment リソースのイメージのみを関連付けます。サービスの Deployment に複数の関連付けられたイメージが含まれる場合、名前にサービス名を含むイメージが使用されます。



#### 検証 {#validation}

コマンドが正しく実行された場合、デプロイメントには構成リポジトリではなく、アプリケーションリポジトリの Git メタデータが含まれます。また、デプロイメント実行ビューには、関連する CI パイプラインのトレースを表す新しい {{< ui >}}Pipeline{{< /ui >}} タブが表示されるようになりました。

## 複数のサービスをデプロイする Argo CD アプリケーションへのタグ付け {#tag-an-argo-cd-application-deploying-multiple-services}

Argo CD アプリケーションが複数のサービスをデプロイする場合、Datadog はアプリケーションの同期からデプロイされたサービスを自動的に推論できます。Datadog は、変更された Kubernetes リソースに基づいてサービスを推論します。

<div class="alert alert-danger">
<a href="https://argo-cd.readthedocs.io/en/stable/user-guide/sync-options/#server-side-apply">Server-Side Apply</a> が使用されている場合、自動サービス検出はサポートされていません。
</div>

自動サービスタグ付けを有効にするには、[Datadog Agent を使用して Kubernetes インフラストラクチャを監視][15]する必要があり、Kubernetes リソースには以下のラベルが必要です。
- `tags.datadoghq.com/service` (必須): このリソースの Datadog サービスを指定します。詳細については、[統合サービスタグ付け][18]を参照してください。
- `team`(任意): このリソースの Datadog チームを指定します。このラベルが省略された場合、チームはサービスラベルに基づいて [カタログ][13] から自動的に取得されます。

対象となるのは、`Deployment`、`Rollout`、`ReplicaSet`、`StatefulSet`、`Service`、`DaemonSet`、`Pod`、`Job`、および `CronJob` の種類の Kubernetes リソースのみです。

Argo CD アプリケーションに以下のアノテーションを追加します。
- `dd_multiservice`: `true`.このアノテーションは、変更された Kubernetes リソースに基づいて、Datadog が同期でデプロイされたサービスを自動的に推論するかどうかを指定します。
- `dd_k8s_cluster`: Argo CD アプリケーションのデプロイ先となる Kubernetes クラスターの名前に設定します。名前は、[Datadog Kubernetes 製品][16]で報告されている名前と一致している必要があります。

例:

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  annotations:
    notifications.argoproj.io/subscribe.cd-visibility-trigger.cd-visibility-webhook: ""
    dd_env: <YOUR_ENV>
    dd_multiservice: true
    dd_k8s_cluster: example-cluster
```

## Datadog でのデプロイの可視化 {#visualize-deployments-in-datadog}

[**Deployments**][6]ページと[**Executions**][7]ページには、デプロイが完了するとデータが表示されます。詳細については、[Explore CD Visibility Deployments][10]を参照してください。

## トラブルシューティング {#troubleshooting}

通知が送信されない場合は、`argocd-notification-controller` ポッドのログを確認します。コントローラーは、通知を送信するとき(例: `Sending notification ...`)や、受信者への通知に失敗したとき
(例: `Failed to notify recipient ...`)にログを記録します。その他のトラブルシューティングのシナリオについては、[Argo CD 公式ドキュメント][8]を参照してください。

### Argo CD と Datadog 間のステータスの不一致 {#status-discrepancies-between-argo-cd-and-datadog}

Argo CD では成功しているのに Datadog ではエラーとして表示されるなど、デプロイのステータス報告に不一致が生じることがあります。主な違いは、各プラットフォームがデプロイの成功をどのように評価するかという点にあります。
- **Argo CD** は、リソースの実行時の状態に関係なく、Kubernetes マニフェストに変更を適用できれば、同期は成功したとみなします。
- **Datadog CD Visibility** は、デプロイの結果をより包括的に評価します。同期中に変更されたリソースのいずれかが(不正なイメージや構成の問題などが原因で)劣化した状態になった場合、Argo CD が成功と報告していても、Datadog ではデプロイは失敗または劣化としてマークされます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://argo-cd.readthedocs.io/en/stable/
[2]: https://argo-cd.readthedocs.io/en/stable/operator-manual/notifications/
[3]: https://argo-cd.readthedocs.io/en/stable/operator-manual/notifications/triggers/
[4]: https://argo-cd.readthedocs.io/en/stable/operator-manual/notifications/templates/
[5]: https://argo-cd.readthedocs.io/en/stable/operator-manual/notifications/services/webhook/
[6]: https://app.datadoghq.com/ci/deployments
[7]: https://app.datadoghq.com/ci/deployments/executions
[8]: https://argo-cd.readthedocs.io/en/stable/operator-manual/notifications/troubleshooting/
[9]: /ja/continuous_delivery/search
[10]: /ja/continuous_delivery/explorer
[11]: https://app.datadoghq.com/organization-settings/api-keys
[12]: https://argo-cd.readthedocs.io/en/stable/operator-manual/notifications/subscriptions/
[13]: /ja/internal_developer_portal/catalog/
[14]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-deployment#correlate
[15]: /ja/containers/kubernetes
[16]: https://app.datadoghq.com/orchestration/explorer
[17]: https://argo-cd.readthedocs.io/en/stable/user-guide/best_practices/#separating-config-vs-source-code-repositories
[18]: /ja/getting_started/tagging/unified_service_tagging/?tab=kubernetes#configuration-1
[19]: https://argo-cd.readthedocs.io/en/stable/user-guide/resource_hooks/#resource-hooks
[20]: /ja/continuous_delivery/features/code_changes_detection#synchronize-repository-metadata-to-datadog