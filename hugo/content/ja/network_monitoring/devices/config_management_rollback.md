---
description: NDM からネットワークデバイスを以前の構成にロールバックします。
further_reading:
- link: /network_monitoring/devices/config_management
  tag: ドキュメント
  text: ネットワーク構成管理
- link: /actions/private_actions/
  tag: ドキュメント
  text: Private Action Runner
site_support_id: network_config_management_rollback
title: ネットワーク構成管理のロールバック
---
## 概要 {#overview}

ネットワーク構成管理 (NCM) のロールバックを使用すると、Datadog から直接ネットワークデバイスを以前の構成に復元できます。ロールバックでは、[Private Action Runner (PAR)][1] を使用して、選択した構成をデバイスに適用します。

ロールバックは、以下のベンダーおよびプラットフォームでサポートされています。

- Cisco IOS
- Arista (EOS)

## 前提条件 {#prerequisites}

- [Network Configuration Management][2] がデバイスに対して設定されている必要があります。
- Datadog Agent のバージョンが `7.83.0` 以降である必要があります。
- Agent の IPC ポート (デフォルト `5001`) から同一ホスト上またはネットワーク経由で到達できる [Private Action Runner][1]。

## セットアップ {#setup}

### Agent {#agent}

1. ロールバックを有効にするには、`datadog.yaml` に以下を追加します。

   ```yaml
   network_devices:
     config_management:
       rollback:
         enabled: true
   ```

   または、`network_devices.config_management.rollback.enabled` 構成オプションを `true` に設定します。

2. `conf.d/network_config_management.d/conf.yaml` で、Agent が構成インベントリを報告する頻度を必要に応じて設定します。

   ```yaml
   init_config:
     ## @param inventory_report_max_interval - integer - optional - default: 3600 (1 hour)
     ## Maximum interval, in seconds, between inventory reports.
     inventory_report_max_interval: 3600
   ```

3. 必要に応じて、ロールバック可能な構成を保持するローカルストアを構成します。

   ```yaml
   init_config:
     store:
       ## @param min_configs_per_device - integer - optional - default: 2
       ## Minimum number of configurations to retain per device, regardless of age.
       min_configs_per_device: 2
       ## @param max_configs_per_device - integer - optional - default: 24
       ## Maximum number of configurations to retain per device before older ones are evicted.
       max_configs_per_device: 24
       ## @param max_raw_config_store_bytes - integer - optional - default: 2000000000 (2 GB)
       ## Maximum size, in bytes, of the local configuration store before older configurations are evicted.
       max_raw_config_store_bytes: 2000000000
   ```

4. Agent プロセスには、ロールバックデータがローカルに保存される `run_path` ディレクトリへの書き込みアクセス権が必要です。

5. Agent を再起動して、構成の変更を適用します。

### Private Action Runner {#private-action-runner}

1. Agent の IPC ポートから到達できるホスト上に [Private Action Runner をセットアップする][1]。
2. `/etc/datadog-agent/datadog.yaml` の `private_action_runner.actions_allowlist` セクションに `com.datadoghq.remoteaction.networkconfigmanagement.rollbackConfig` を追加します。詳細については、[ランナーの許可リストを変更する][3]を参照してください。
3. Datadog にランナーを登録し、実行グループに割り当てます。そのグループ内で、`com.datadoghq.remoteaction.networkconfigmanagement.rollbackConfig` アクションを許可するポリシーを作成します。
   - このポリシーでは、`NCM Device Config Write` ロールを持つユーザーに対して `Editor` アクセス権を付与する必要があります。

   {{< img src="/network_device_monitoring/config_mgmt/execution_group_policy.png" alt="実行グループポリシーに NCM Write ロールを追加する方法を示すスクリーンショット" style="width:100%;" >}}

### 権限 {#permissions}

ロールバックには、以下の NCM 権限を使用します。

| 権限 | 許可される操作 |
|---|---|
| NCM Read | デバイス構成の表示 |
| NCM Write | ロールバックの開始 |


## ロールバックの開始 {#trigger-a-rollback}

1. NDM デバイスビューで、デバイスの [Configuration(構成) タブ][2] に移動します。
2. ロールバック先の構成バージョンを選択します。サイドパネルに、そのバージョンの {{< ui >}}Rollback{{< /ui >}} ボタンが表示されます。
3. {{< ui >}}Rollback{{< /ui >}} をクリックし、確認モーダルで差分を確認します。
4. もう一度 {{< ui >}}Rollback{{< /ui >}} をクリックして確定します。

   {{< img src="/network_device_monitoring/config_mgmt/config_rollback.png" alt="ロールバックの開始時と、その後に何が起こるかを示すスクリーンショット" style="width:100%;" >}}


## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/actions/private_actions/
[2]: /ja/network_monitoring/devices/config_management/#viewing-configurations
[3]: /ja/actions/private_actions/set_up_agent_based/?tab=linux#change-the-allowlist