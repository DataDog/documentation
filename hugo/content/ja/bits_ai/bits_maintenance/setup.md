---
description: 組織の接続を確認し、Kubernetes クラスターを登録して、Bits Maintenance をセットアップします。
further_reading:
- link: /bits_ai/bits_maintenance/
  tag: ドキュメント
  text: Bits Maintenance
- link: /bits_ai/bits_maintenance/campaigns_plans/
  tag: ドキュメント
  text: Bits Maintenance のキャンペーンとプラン
- link: /bits_ai/bits_maintenance/instructions_memories/
  tag: ドキュメント
  text: Bits Maintenance のアップグレード手順とメモリー
- link: /actions/private_actions/
  tag: ドキュメント
  text: プライベートアクション
- link: /containers/monitoring/
  tag: ドキュメント
  text: コンテナモニタリング
title: Bits Maintenance のセットアップ
---
{{< callout url="https://www.datadoghq.com/product-preview/bits-maintenance/" btn_hidden="false" header="プレビューへの参加" >}}
Bits Maintenance はプレビュー版です。このフォームからアクセスを申請してください。
{{< /callout >}}

[Bits Maintenance][1] をセットアップするには、組織の接続を確認し、クラスターを登録します。また、特定のアップグレード手順を定義したり、運用プロファイルを作成したり、ロールアウト順序を設定してアップグレードの実行方法を制御したりすることもできます。その他の機能については、[高度な構成](#advanced-configuration-optional) を参照してください。

## 前提条件{#prerequisites}

Bits Maintenance のセットアップを開始する前に、以下の前提条件が満たされていることを確認してください。

- [Container Monitoring][2] が有効になっていること。
- Bits Maintenance に登録する各クラスターで、以下を確認してください。
    - Datadog Agent がインストールされていること。
    - [Kubernetes Explorer][6] が有効になっていること。

## ステップ 1: 組織のセットアップ接続の確認 {#step-1-verify-organization-setup-connections}

1. {{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Organization Setup{{< /ui >}}に移動します。
1. [{{< ui >}}Source code integration{{< /ui>}}][7] と [{{< ui >}}Bits Code{{< /ui>}}][8] の接続が正しく構成されていることを確認します。

## ステップ 2: クラスターの登録 {#step-2-enroll-clusters}

Bits Maintenance を使用するには、Datadog にオンボーディング済みのクラスターを登録する必要があります。

クラスターを登録するには: 
1. {{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui>}} > {{< ui >}}Cluster Enrollment{{< /ui>}}に移動します。
1. クラスターのリストで、登録する各クラスターの横にあるチェックボックスをクリックします。
1. {{< ui >}}Enroll Selected{{< /ui>}}をクリックします。

クラスターを登録すると、Bits Maintenance がそのクラスターをスキャンし、サポートされているソフトウェアプロジェクトのインストール状況を特定します。Bits は、登録されたクラスターを定期的に再スキャンし、ソフトウェアインベントリを把握します。手動で再スキャンを実行することもできます。

## ステップ 3 (推奨): アップグレード手順の作成 {#step-3-recommended-create-upgrade-instructions}

アップグレード手順を作成すると、Bits Maintenance を組織の既存の業務手順に合わせて動作させることができます。[Upgrade Instructions and Memories](アップグレード手順とメモリー) ページの [アップグレード手順を追加][15] に記載された手順に従います。

## ステップ 4 (推奨): 運用プロファイルの作成 {#step-4-recommended-create-an-operational-profile}

運用プロファイルは、Bits Maintenance がユーザーの承認なしに [プラン][3] を実行できるかどうかを決定します。運用プロファイルが定義されていない場合、Bits がプランを実行する前に、その都度承認する必要があります。

運用プロファイルを作成するには: 
1. {{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui>}} > {{< ui >}}Operational Profile{{< /ui>}}に移動します。
1. {{< ui >}}Configure Profile{{< /ui>}}をクリックします。
1. {{< ui >}}Labels{{< /ui>}} と {{< ui >}}Rules{{< /ui>}} の設定を含め、フォームに入力します。
1. {{< ui >}}Save Changes{{< /ui>}}をクリックします。

## ステップ 5 (任意): ロールアウト順序の作成 {#step-5-optional-create-a-rollout-order}

ロールアウト順序は、[プロジェクトキャンペーン][4] がクラスター全体にアップグレードをデプロイする順序を定義します。1つのロールアウト順序をデフォルトとして設定できます。

ロールアウト順序を作成するには: 
1. {{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui>}} > {{< ui >}}Rollout Order{{< /ui>}}に移動します。
1. {{< ui >}}Create New Rollout Order{{< /ui>}}をクリックします。
1. {{< ui >}}Name{{< /ui>}}フィールドに、ロールアウト順序の名前を入力します。
1. {{< ui >}}Group by tag{{< /ui>}} フィールドで、クラスタータグを選択します。
    - 対応するタグ値が表示されます。
1. 値をドラッグして、希望するクラスターのロールアウト順序を設定します。
    - {{< ui >}}Cluster assignment preview{{< /ui>}} には、このロールアウト順序を使用してクラスターへのアップグレードがデプロイされる順序が表示されます。
1. {{< ui >}}Save Rollout Order{{< /ui>}}をクリックします。

ロールアウト順序を作成した後、[プロジェクトキャンペーンの設定][5] 時に選択できます。キャンペーンの設定中にロールアウト順序を作成することもできます。

## 高度な構成 (任意) {#advanced-configuration-optional}

Bits Maintenance は Private Action Runner (PAR) なしで動作します。Bits Maintenance がクラスター内のカスタムリソースを読み取れるようにするには、PAR をセットアップします。これにより、アップグレード中にカスタムリソース定義 (CRD) の互換性の問題や破壊的変更を検出するのに役立ちます。

Bits Maintenance 用の PAR をセットアップするには、以下のセクションを順番に進めます。

### リモート構成を有効にする{#enable-remote-configuration}

組織で[{{< ui >}}Remote Configuration{{< /ui>}}][9]を有効にします。

### Agent の API キーで PAR を有効にする {#enable-par-on-the-agents-api-key}

新しい PAR の場合は、[所有者なしの登録][10] を使用します。Agent の API キーで **Private Action Runner** 機能を有効にします。

### エージェントの権限を構成する{#configure-agent-permissions}

PAR がクラスター内のカスタムオブジェクトおよび CRD にアクセスするには、読み取り専用の権限が必要です。

[Helm][11]または[Datadog Operator][12]の手順を使用して、クラスターエージェントでランナーをセットアップします。以下のアクションをランナーの許可リストに追加します。既に使用しているアクションはそのまま維持してください。

- **Helm**: `values.yaml` で `clusterAgent.privateActionRunner.actionsAllowlist` を編集します。
- **Datadog Operator**: `DatadogAgent` マニフェストで、`cluster-agent.datadoghq.com/private-action-runner-configdata` アノテーション内の `private_action_runner.actions_allowlist` を編集します。

```yaml
- com.datadoghq.kubernetes.apiextensions.getCustomResourceDefinition
- com.datadoghq.kubernetes.apiextensions.listCustomResourceDefinition
- com.datadoghq.kubernetes.customresources.getCustomObject
- com.datadoghq.kubernetes.customresources.listCustomObject
- com.datadoghq.kubernetes.customresources.getClusterCustomObject
- com.datadoghq.kubernetes.customresources.listClusterCustomObject
```

ランナーを使用する各クラスターに [更新された構成を適用][13] します。

### 既存の所有者付き PAR の変更 {#modify-an-existing-owned-par}

既存の所有者付きランナーがある場合は、Bits Maintenance にクラスターの接続へのアクセス権を付与します。所有者なしランナーは代わりに [Execution Policies][14] を使用するため、このセクションはスキップできます。

Bits Maintenance に登録する各クラスターについて、以下を実行します。

1. {{< ui >}}Actions{{< /ui>}} > {{< ui >}}Actions Catalog{{< /ui>}} > {{< ui >}}Connections{{< /ui>}}に移動します。
1. クラスターの行にカーソルを合わせ、{{< ui >}}Edit{{< /ui>}}をクリックします。
1. {{< ui >}}Access{{< /ui>}}内で、{{< ui >}}Edit Access{{< /ui>}}をクリックします。
1. {{< ui >}}Organization Access{{< /ui>}} の下で、現在の Datadog 組織を {{< ui >}}Editor{{< /ui>}} として追加します。
1. {{< ui >}}Save{{< /ui>}}をクリックします。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/bits_ai/bits_maintenance/
[2]: /ja/containers/monitoring/
[3]: /ja/bits_ai/bits_maintenance/campaigns_plans/#plans
[4]: /ja/bits_ai/bits_maintenance/campaigns_plans/#project-campaigns-vs-cluster-campaigns
[5]: /ja/bits_ai/bits_maintenance/campaigns_plans/#create-a-campaign
[6]: /ja/containers/monitoring/kubernetes_explorer/#enable-kubernetes-explorer
[7]: /ja/source_code/source-code-management/
[8]: /ja/bits_ai/bits_code/setup/
[9]: /ja/remote_configuration/#enable-remote-configuration
[10]: /ja/actions/private_actions/enroll_runner/#ownerless-runners
[11]: /ja/actions/private_actions/set_up_agent_based/?tab=kuberneteshelm#manual-installation
[12]: /ja/actions/private_actions/set_up_agent_based/?tab=kubernetesoperator#manual-installation
[13]: /ja/actions/private_actions/set_up_agent_based/#change-the-allowlist
[14]: /ja/actions/execution_policies/
[15]: /ja/bits_ai/bits_maintenance/instructions_memories/#add-upgrade-instructions