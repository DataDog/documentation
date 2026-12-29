---
description: Private Action Runner を使用して、Network Path から Datadog Agent ホスト上で Network
  Path のトレースルートをオンデマンドで実行します。
further_reading:
- link: /network_monitoring/network_path/setup
  tag: ドキュメント
  text: Network Path のセットアップ
- link: /actions/private_actions/
  tag: ドキュメント
  text: Private Action Runner
- link: /actions/private_actions/execution_policies/
  tag: ドキュメント
  text: 実行ポリシー
is_beta: true
title: オンデマンドテスト
---
<div class="alert alert-info">Network Path でのオンデマンドテストはプレビュー版です。アクセスをリクエストするには、Datadog 担当者にお問い合わせください。</div>

## 概要 {#overview}

オンデマンドテストを使用すると、ソースホストから宛先への Network Path テストをいつでも実行できます。ファイアウォールルールやルーティングの更新など、ネットワーク変更の直後にパスを確認するために使用します。また、接続の問題が発生した際に調査するためにも使用できます。

Network Path の UI(ユーザーインターフェース)からオンデマンドテストを実行できます。オンデマンドテストは、ソースホスト上の Datadog Agent 内の [Private Action Runner][1] を通じて実行されます。

## 前提条件 {#prerequisites}

オンデマンドテストをセットアップして実行するには、以下が必要です。

- ソースホスト上の Datadog Agent は、以下の条件を満たす必要があります。
    - [Private Action Runner の要件][2]を満たしていること。
    - **Private Action Runner** 機能を持つ API(アプリケーションプログラミングインターフェース)キーを使用すること。詳細については、[所有者のいないランナー][3]を参照してください。
- 以下の権限：
    - **Execution Groups Write** (`execution_groups_write`): [実行ポリシーを作成](#create-an-execution-policy)するための権限。
    - **Network Path Test Run** (`network_path_test_run`): オンデマンドテストを実行するための権限。
    - **Network Path Data Read** (`network_path_config_read`): テスト結果を表示するための権限。

権限を付与するには、[Datadog ロール権限][6]を参照してください。

## セットアップ {#setup}

オンデマンドテストをセットアップするには: 

各ソースホストで1. [エージェントを設定](#configure-the-agent)します。
ユーザーがそれらのホストからオンデマンドテストを実行できるようにする1. [実行ポリシーを作成](#create-an-execution-policy)します。

### エージェントの設定 {#configure-the-agent}

{{< tabs >}}
{{% tab "Linux" %}}

1. `/etc/datadog-agent/system-probe.yaml`に以下を追加して、`system-probe` traceroute モジュールを有効にします。

   ```yaml
   traceroute:
     enabled: true
   ```

2. `/etc/datadog-agent/datadog.yaml`で、Private Action Runner を有効にし、Network Path アクションを許可します。

   ```yaml
   private_action_runner:
     enabled: true
     ## Enroll as ownerless with an API key that has the Private Action Runner capability.
     api_key_only_enrollment: true
     actions_allowlist:
       - com.datadoghq.remoteaction.networks.runNetworkPath
   ```

   詳細は[許可リストの変更][1]を参照してください。

3. エージェントを再起動して設定変更を適用します。

   ```shell
   sudo systemctl restart datadog-agent
   ```

[1]: /ja/actions/private_actions/set_up_agent_based/?tab=linux#change-the-allowlist

{{% /tab %}}
{{% tab "Windows" %}}

1. `%ProgramData%\Datadog\system-probe.yaml`に以下を追加して、`system-probe` traceroute モジュールを有効にします。

   ```yaml
   traceroute:
     enabled: true
   ```

2. `%ProgramData%\Datadog\datadog.yaml`で、Private Action Runner を有効にし、Network Path アクションを許可します。

   ```yaml
   private_action_runner:
     enabled: true
     ## Enroll as ownerless with an API key that has the Private Action Runner capability.
     api_key_only_enrollment: true
     actions_allowlist:
       - com.datadoghq.remoteaction.networks.runNetworkPath
   ```

   詳細は[許可リストの変更][1]を参照してください。

3. エージェントを再起動して設定変更を適用します。管理者権限の PowerShell プロンプトで、以下を実行します。

   ```powershell
   Restart-Service -Force datadogagent
   ```

[1]: /ja/actions/private_actions/set_up_agent_based/?tab=windows#change-the-allowlist

{{% /tab %}}
{{< /tabs >}}

エージェントの再起動後、ランナーが Datadog に登録されます。[{{< ui >}}Actions{{< /ui >}} > {{< ui >}}Private Action Runners{{< /ui >}}][4]に移動し、ソースホストのランナーがリストされていることを確認します。

### 実行ポリシーの作成 {#create-an-execution-policy}

[実行ポリシーを作成][5]し、`Run Network Path`アクションを許可して、ソースホスト上のエージェントの [**Targets**](ターゲット)を設定します。オンデマンドテストを実行するユーザーおよびチームにアクセス権を付与します。

{{< img src="network_performance_monitoring/network_path/on_demand_execution_policy.png" alt="[Allow](許可)エフェクト、[Run network path](ネットワークパスを実行)アクション、hostname:auth-dotnet ターゲット、および [Access](アクセス)設定を含む実行ポリシーフォーム。" style="width:60%;" >}}

## オンデマンドテストの実行 {#run-an-on-demand-test}

1. [Network Path][7] でパスを開きます。
2. [{{< ui >}}Run Test Now{{< /ui >}}] をクリックします。Datadog は、パスのソースホストから宛先まで、同じプロトコルとポートを使用してテストを実行します。

   {{< img src="network_performance_monitoring/network_path/on_demand_run_test_now.png" alt="auth-dotnet から 1.1.1.1 へのパスを示す Network Path のビュー。[Run Test Now](今すぐテストを実行)ボタンが強調表示されています。" style="width:100%;" >}}

3. [{{< ui >}}Test Runs{{< /ui >}}] タブで実行を追跡します。実行が完了したら、それをクリックしてホップバイホップのパスを表示します。

## 結果の表示 {#view-results}

オンデマンドテストの結果は、特定のパスの [{{< ui >}}Test Runs{{< /ui >}}] タブに、他のテスト実行とともに表示されます。

{{< img src="network_performance_monitoring/network_path/on_demand_test_runs_tab.png" alt="auth-dotnet から 1.1.1.1 へのパスの [Test Runs](テスト実行)タブ。[Triggered](トリガー済み)の実行が 3 件表示され、RTT(往復時間)、パケットロス、ホップ、ジッターを確認できます。" style="width:100%;" >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/actions/private_actions/
[2]: /ja/actions/private_actions/set_up_agent_based/#prerequisites
[3]: /ja/actions/private_actions/enroll_runner/#ownerless-runners
[4]: https://app.datadoghq.com/actions/private-action-runners
[5]: /ja/actions/private_actions/execution_policies/#create-an-execution-policy
[6]: /ja/account_management/rbac/permissions/
[7]: https://app.datadoghq.com/network/path