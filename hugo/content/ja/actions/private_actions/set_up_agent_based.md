---
aliases:
- /ja/service_management/workflows/private_actions/use_private_actions
- /ja/service_management/app_builder/private_actions/use_private_actions
- /ja/actions/private_actions/use_private_actions/
- /ja/actions/private_actions/update_private_action_runner/
description: Datadog Agent 内で実行されるプライベートアクションランナーをインストール、登録、管理、更新します。
disable_toc: false
further_reading:
- link: /actions/private_actions/
  tag: ドキュメント
  text: Private Actions
- link: /actions/private_actions/enroll_runner
  tag: ドキュメント
  text: 登録と所有権
- link: /actions/execution_policies
  tag: ドキュメント
  text: Execution Policies
- link: /actions/private_actions/set_up_standalone
  tag: ドキュメント
  text: スタンドアロンのプライベートアクションランナーをセットアップする
title: Datadog Agent でプライベートアクションランナーをセットアップする
---
{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Datadog Agent ランナーは、お客様の <a href="/getting_started/site">Datadog サイト</a>ではサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## 概要 {#overview}

新規デプロイメントでは、Datadog Agent でプライベートアクションランナーを実行することを推奨します。すでに Datadog Agent を実行している場合は、1 つの設定フラグでランナーを有効にし、Agent のライフサイクルを通じて管理できます。

ランナーのセットアップは、次の 3 つのステップで行います。

1. [**インストール**](#install-the-runner): 環境に適したデプロイメントオプションを使用してランナーをインストールします。
1. [**登録**](#enroll-the-runner): ランナーを登録し、所有権とランナーが使用する認可モデルを設定します。
1. [**更新**](#update-the-runner): Agent のアップグレードの一環としてランナーを更新します。

ランナーを別のバイナリとしてデプロイする場合は、[スタンドアロンのプライベートアクションランナーをセットアップする][1] を参照します。

## 前提条件 {#prerequisites}

- **Datadog Agent 7.81.0 以降**がインストールされた Linux または Windows ホスト、あるいは **Datadog Operator v1.28.0 以降**または **Datadog Helm chart 3.231.6 以降**を使用する Kubernetes クラスター。
- [Remote Configuration][2] が組織で有効になっていること。
- Datadog へのネットワークアクセス: `https://{{< region-param key=dd_site >}}`.

## ランナーをインストールする {#install-the-runner}

Datadog Agent 内のランナーには、ランナーが動作する場所に応じて 3 つのデプロイメントオプションがあります。

| デプロイメントオプション | 実行方法 | デプロイ方法 | 適した用途 |
|---|---|---|---|
| **ホスト** | Linux または Windows ホスト上で Datadog Agent と並行して実行される独立したプロセス。| ホストインストール | 特定のホストをターゲットとするアクション。|
| **Kubernetes ノード Agent** | ホストプロセスと同じランナーバイナリを使用する、ノード Agent 内のコンテナ。| Helm、Operator | Kubernetes クラスター内のノードローカルなアクション。|
| **Kubernetes Cluster Agent** | Cluster Agent 内で別個のバイナリを使用せずに実行されるインプロセスのランナー。1つのランナーがクラスター全体を担当します。| Helm、Operator | クラスター全体にわたる Kubernetes アクション。|

**Fleet Automation** (ランナーを owned として登録する UI 主導のフロー) または、登録タイプを自分で選択する **手動インストール**のいずれかでインストールできます。

### Fleet Automation を使用する (推奨) {#using-fleet-automation-recommended}

Fleet Automation のインストールフローは、すべてのプラットフォームで同じです。

1. [Fleet Automation インストールページ][3] に移動し、プラットフォームを選択します。Kubernetes の場合は、使用する [[Manual installation](#manual-installation)](手動インストール) タブに合わせて、インストール方法として **Helm Chart** または **Datadog Operator** も選択します。
1. [**Customize your Agent coverage**](Agent の対象範囲をカスタマイズ) で、[**Optimization & Remediation**](最適化と修復) セクションに移動し、[**Enable Agent to take action**](Agent にアクションを実行させる) をオンにします。これにより、`on_prem_runner_write`スコープを持つアプリケーションキーが作成され、ランナーが **owned** として登録され、[Connections][4] によって認可されます。代わりに [Execution Policies][5] で認可される ownerless のランナーを登録する場合は、[[Manual installation](#manual-installation)](手動インストール) を使用します。
1. インストールパネルの残りの手順に従って API キーを追加し、インストールを完了します。
1. インストール後、[Private Action Runners][6] に移動し、ランナーがリストに表示されていることを確認します。

### 手動インストール {#manual-installation}

以下の例では、`<DATADOG_SITE>` をご利用の Datadog サイトに置き換えます: {{< region-param key=dd_site code="true" >}}.

{{< tabs >}}
{{% tab "Linux" %}}
Agent をインストールまたは実行する際に、以下の環境変数を設定します。ホスト上では、プライベートアクションランナーの設定に `DD_PRIVATE_ACTION_RUNNER_*` プレフィックスを使用します: 

```bash
DD_API_KEY=<API_KEY> \
DD_APP_KEY=<APP_KEY> \
DD_SITE="<DATADOG_SITE>" \
DD_PRIVATE_ACTION_RUNNER_ENABLED=true \
DD_PRIVATE_ACTION_RUNNER_ACTIONS_ALLOWLIST=com.datadoghq.kubernetes.*,com.datadoghq.remoteaction.* \
bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
```

`DD_APP_KEY` は、Fleet Automation と同様に、ランナーを owned として登録します。アプリケーションキーには `on_prem_runner_write` スコープが必要です。`DD_PRIVATE_ACTION_RUNNER_ACTIONS_ALLOWLIST` は、カンマ区切りのリストを受け取ります。Datadog Agent 内のランナーが実行できるアクションを許可するには、バンドルワイルドカード `com.datadoghq.kubernetes.*` と `com.datadoghq.remoteaction.*` を使用します。代わりにランナーの組み込みデフォルトアクション (読み取り専用の Remote Action アクションと、Cluster Agent 上の読み取り専用 Kubernetes アクションのセット) を使用する場合は、許可リストを設定しないままにします。

インストール後、[Private Action Runners][1] に移動して、ランナーがリストに表示されていることを確認します。

[1]: https://app.datadoghq.com/actions/action-catalog

{{% /tab %}}
{{% tab "Windows" %}}

Datadog Agent 7.81.0 以降をインストールするか、そのバージョン以降にアップグレードしてから、`C:\ProgramData\Datadog\datadog.yaml` を編集します: 

```yaml
app_key: <YOUR_APP_KEY>

private_action_runner:
  enabled: true
  self_enroll: true
  actions_allowlist:
    - "com.datadoghq.kubernetes.*"
    - "com.datadoghq.remoteaction.*"
```

`app_key` は、上記の Fleet Automation と同様にランナーを owned として登録し、アプリケーションキーには `on_prem_runner_write` スコープが必要です。

Agent を再起動して設定を適用します: 

```powershell
Restart-Service -Force datadogagent
```

Agent の再起動後、[Private Action Runners][1] に移動して、ランナーがリストに表示されていることを確認します。

ホストプロセスは **node Agent** ランナーを実行します。Cluster Agent でランナーを実行するには、[Kubernetes (Helm)](Kubernetes (Helm)) または [Kubernetes (Operator)](Kubernetes (Operator)) タブを使用します。

[1]: https://app.datadoghq.com/actions/action-catalog

{{% /tab %}}
{{% tab "Kubernetes (Helm)" %}}

Datadog Helm chart では、次の 2 箇所でランナーを有効にできます: 

- サイドカーコンテナとしての **node Agent** ランナー。node Agent ランナーは **Linux 専用**です。
- インプロセスの **Cluster Agent** ランナー。Cluster Agent ランナーは Helm または Operator でのみ利用可能で (スタンドアロンバイナリはありません)、Cluster Agent のレプリカ間で ID を調整するためにリーダー選出が必要です。

[Organization Settings][1] で Private Action Runner 機能を持つ API キーを作成し、チャートが `apiKeyExistingSecret` を通じて読み取る Kubernetes シークレットに保存します: 

```bash
kubectl create secret generic datadog-secret \
  --from-literal api-key=<DD_API_KEY>
```

この例では、ランナーを **ownerless** (`apiKeyOnlyEnrollment: true`、API キーのみを使用) として登録し、Execution Policies によって認可します。その他の登録オプションと所有権の仕組みについては、[Enrollment and ownership][2] を参照します。

Helm の設定では、camelCase の `privateActionRunner.*` キーを使用します。`values.yaml` を作成します: 

```yaml
datadog:
  apiKeyExistingSecret: datadog-secret
  site: <DATADOG_SITE>
  clusterName: <YOUR_CLUSTER_NAME>
  remoteConfiguration:
    enabled: true
  privateActionRunner:
    enabled: true
    apiKeyOnlyEnrollment: true
    actionsAllowlist:
      - "com.datadoghq.remoteaction.*"
      - "com.datadoghq.script.*"
clusterAgent:
  enabled: true
  privateActionRunner:
    enabled: true
    apiKeyOnlyEnrollment: true
    actionsAllowlist:
      - "com.datadoghq.kubernetes.*"
      - "com.datadoghq.script.*"
```

利用可能なすべてのランナー設定オプションについては、Helm chart の [`datadog.privateActionRunner`][3] と [`clusterAgent.privateActionRunner`][4] を参照します。チャートをインストールします: 

```bash
helm repo add datadog https://helm.datadoghq.com
helm repo update
helm install datadog-agent datadog/datadog -f values.yaml
```

インストール後、[Private Action Runners][5] に移動して、ランナーがリストに表示されていることを確認します。

[1]: https://app.datadoghq.com/organization-settings/api-keys
[2]: /ja/actions/private_actions/enroll_runner/
[3]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/values.yaml#L523
[4]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/values.yaml#L1842
[5]: https://app.datadoghq.com/actions/action-catalog

{{% /tab %}}
{{% tab "Kubernetes (Operator)" %}}

Datadog Operator は、`DatadogAgent` リソースのアノテーションを通じてランナーを有効にします。`-configdata` アノテーション内のランナー設定では、snake_case の `private_action_runner.*` キーを使用します。Operator は、node Agent ランナーとインプロセスの Cluster Agent ランナーの両方を有効にできます。

[Organization Settings][1] で Private Action Runner 機能を持つ API キーを作成し、`DatadogAgent` リソースが `credentials` を通じて読み取る Kubernetes シークレットに保存します: 

```bash
kubectl create secret generic datadog-secret \
  --from-literal api-key=<DD_API_KEY>
```

この例では、ランナーを**オーナーなし**（`api_key_only_enrollment: true`、APIキーのみを使用）として登録し、実行ポリシーによって認可します。その他の登録オプションと所有権の仕組みについては、[Enrollment and ownership][2] を参照します。

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
  annotations:
    agent.datadoghq.com/private-action-runner-enabled: "true"
    agent.datadoghq.com/private-action-runner-configdata: |
      private_action_runner:
        enabled: true
        api_key_only_enrollment: true
        actions_allowlist:
          - "com.datadoghq.remoteaction.*"
          - "com.datadoghq.script.*"
    cluster-agent.datadoghq.com/private-action-runner-enabled: "true"
    cluster-agent.datadoghq.com/private-action-runner-configdata: |
      private_action_runner:
        enabled: true
        api_key_only_enrollment: true
        actions_allowlist:
          - "com.datadoghq.kubernetes.*"
          - "com.datadoghq.script.*"
spec:
  global:
    clusterName: <YOUR_CLUSTER_NAME>
    site: <DATADOG_SITE>
    credentials:
      apiSecret:
        secretName: datadog-secret
        keyName: api-key
```

マニフェストを適用します:

```bash
kubectl apply -f datadog-agent.yaml
```

Helm と同様に、Cluster Agent ランナーにはリーダー選出が必要で、ノード Agent ランナーは Linux 専用です。マニフェストを適用した後、[Private Action Runners][3] に移動し、ランナーがリストに表示されていることを確認します。

[1]: https://app.datadoghq.com/organization-settings/api-keys
[2]: /ja/actions/private_actions/enroll_runner/
[3]: https://app.datadoghq.com/actions/action-catalog

{{% /tab %}}
{{< /tabs >}}

### 設定フィールド名{#configuration-field-names}

ランナーの設定は、各インストール方法で標準の Datadog Agent 設定規則に従います:
- ホスト上の環境変数。
- Helm の `privateActionRunner` 配下の CamelCase キー。
- Operator の `private_action_runner` 配下の Snake_case キー。

3 つのインストール方法すべてにわたるフィールド名の対応表、および設定キーとデフォルト値の完全なリストについては、[private action runner reference][7] を参照します。

## ランナーの登録{#enroll-the-runner}

登録すると、ランナーが Datadog 組織に登録され、認可モデルを決定する**所有権**が設定されます。Private Action Runner 機能を持つ API キーで登録されたオーナーなしのランナーは、[Execution Policies][5] を使用します。アプリケーションキーで登録されたオーナーありのランナーは、[Connections][4]を使用します。モデルは登録時に固定されるため、デプロイ前にどちらを使用するか決定します。

プロセスの詳細については、[Enrollment and ownership][8] を参照します。

## ランナーの管理{#manage-the-runner}

Datadog Agent 7.86以降では、Agent設定でランナーの認証情報を定義します。[Runner credentials in the Datadog Agent][9] を参照します。

### 許可リストの変更{#change-the-allowlist}

Datadog Agent でランナーの許可リストを編集するには:

{{< tabs >}}
{{% tab "Linux" %}}
1. `/etc/datadog-agent/datadog.yaml`の`private_action_runner.actions_allowlist`セクションを編集します。
1. Agent を再起動します: `sudo systemctl restart datadog-agent`。
{{% /tab %}}
{{% tab "Windows" %}}
1. `C:\ProgramData\Datadog\datadog.yaml`の`private_action_runner.actions_allowlist`セクションを編集します。
1. Agent を再起動します: `Restart-Service -Force datadogagent`。
{{% /tab %}}
{{% tab "Kubernetes (Operator)" %}}
1. `DatadogAgent` マニフェストの注釈 `agent.datadoghq.com/private-action-runner-configdata` と `cluster-agent.datadoghq.com/private-action-runner-configdata` の両方で `actions_allowlist` を更新します。
1. 更新したマニフェストを適用します: `kubectl apply -f datadog-agent.yaml`。
{{% /tab %}}
{{% tab "Kubernetes (Helm)" %}}
1. `values.yaml` 内の `privateActionRunner.actionsAllowlist` (ノード Agent) または `clusterAgent.privateActionRunner.actionsAllowlist` (クラスター Agent) を更新します。
1. 更新したチャートを適用します: `helm upgrade datadog-agent datadog/datadog -f values.yaml`。
{{% /tab %}}
{{< /tabs >}}

### 非アクティブなランナーの自動削除 {#automatic-deletion-of-inactive-runners}

未使用のリソースを解放するため、Datadog は API キーのみを使用するオーナーなしの構成で登録された、非アクティブなノード Agent ベースのプライベートアクションランナーを自動的に削除します。ランナーは、35 日間 Datadog にヘルスチェックを送信していない場合に非アクティブとみなされます。この自動クリーンアップは、オーナーありのランナーや Cluster Agent ランナーには適用されません。

非アクティブが原因でランナーが削除された場合、再起動するとエラーが発生します。インストール手順を繰り返して、ランナーを再登録する必要があります。

## ログを使用したデバッグ{#debugging-with-logs}

{{< tabs >}}
{{% tab "Linux" %}}

```bash
cat /var/log/datadog/private-action-runner.log
```

{{% /tab %}}
{{% tab "Windows" %}}

```powershell
Get-Content C:\ProgramData\Datadog\logs\private-action-runner.log
```

{{% /tab %}}
{{% tab "Kubernetes" %}}

```bash
kubectl logs -l app.kubernetes.io/component=cluster-agent --tail=1000 | grep private
```

{{% /tab %}}
{{< /tabs >}}

## ランナーの更新 {#update-the-runner}

Datadog Agent のランナーを更新して、Agent のアップグレードに合わせて最新の状態に保ちます。

{{< tabs >}}
{{% tab "Linux" %}}

Datadog Agent を最新バージョンにアップグレードします。ランナーは Agent にバンドルされています。

```bash
sudo apt-get update && sudo apt-get install datadog-agent
```

または RHEL/CentOS の場合:

```bash
sudo yum update datadog-agent
```

アップグレード後に Agent を再起動します:

```bash
sudo systemctl restart datadog-agent
```

詳細なアップグレード手順については、[Agent v7 へのアップグレード][1]を参照してください。

[1]: /ja/agent/versions/upgrade_to_agent_v7/

{{% /tab %}}
{{% tab "Windows" %}}

[Datadog Agent ダウンロードページ][1]から最新の Agent MSI インストーラーをダウンロードして実行するか、PowerShell を使用します:

```powershell
# Download the latest installer
Invoke-WebRequest -Uri "https://s3.amazonaws.com/ddagent-windows-stable/ddagent-cli-latest.msi" -OutFile ddagent-cli-latest.msi

# Run the installer
Start-Process -Wait -PassThru msiexec -ArgumentList '/qn /i ddagent-cli-latest.msi'
```

アップグレード後に Agent を再起動します:

```powershell
Restart-Service -Force datadogagent
```

[1]: https://app.datadoghq.com/account/settings#agent/windows

{{% /tab %}}
{{% tab "Kubernetes (Operator)" %}}

`DatadogAgent`マニフェスト内の Datadog Operator および Agent イメージのバージョンを更新します。

1. Datadog Operator を更新します:

   ```bash
   helm repo update
   helm upgrade datadog-operator datadog/datadog-operator \
       --set image.repository=registry.datadoghq.com/operator \
       --set image.tag=latest
   ```

   特定のバージョンを固定することができます。利用可能なタグを参照するには、[Docker Hub][1] を使用します。

1. `datadog-agent.yaml`マニフェスト内の Agent イメージのバージョンを更新します:

   ```yaml
   override:
     nodeAgent:
       image:
         name: registry.datadoghq.com/agent:<NEW_AGENT_VERSION>
     clusterAgent:
       image:
         name: registry.datadoghq.com/cluster-agent:<NEW_AGENT_VERSION>
   ```

1. 更新されたマニフェストを適用します: `kubectl apply -f datadog-agent.yaml`。
1. 更新を確認します:

   ```bash
   kubectl get pods
   kubectl logs -l app.kubernetes.io/component=cluster-agent --tail=100 | grep private
   ```

Cluster Agent ランナーは、共有 Kubernetes シークレットに ID を保存するため、更新後もその ID を保持します。ノード Agent ランナーは ID をファイルに保存するため、そのパスが永続ボリュームで保持されていない場合、更新によって ID が消去され、ランナーの再登録が必要になることがあります。[Kubernetes 上の ID ストレージ][2] を参照してください。

[1]: https://hub.docker.com/r/datadog/operator/tags
[2]: /ja/actions/private_actions/enroll_runner/#identity-storage-on-kubernetes

{{% /tab %}}
{{% tab "Kubernetes (Helm)" %}}

ランナーの更新は、標準的な Datadog Agent Helm チャートのアップグレードプロセスの一部です。

```bash
helm repo update
helm upgrade datadog-agent datadog/datadog -f values.yaml
```

詳細なアップグレード手順については、[Datadog Helm のアップグレード][1] を参照してください。

[1]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md#upgrading

{{% /tab %}}
{{% tab "Terraform (Operator)" %}}

Terraform 設定内のバージョン変数を更新します:

```hcl
locals {
  helm_operator_version = "<NEW_OPERATOR_VERSION>"
  agent_version         = "<NEW_AGENT_VERSION>"
  # ...
}
```

変更を適用します:

```bash
terraform plan
terraform apply -var="datadog_api_key=<YOUR_API_KEY>" -var="datadog_app_key=<YOUR_APP_KEY>"
```

{{% /tab %}}
{{< /tabs >}}

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/actions/private_actions/set_up_standalone/
[2]: /ja/remote_configuration
[3]: https://app.datadoghq.com/fleet/install-agent/latest
[4]: /ja/actions/connections/
[5]: /ja/actions/execution_policies/
[6]: https://app.datadoghq.com/actions/action-catalog
[7]: /ja/actions/private_actions/reference/
[8]: /ja/actions/private_actions/enroll_runner/
[9]: /ja/actions/connections/private_action_credentials/#runner-credentials-in-the-datadog-agent