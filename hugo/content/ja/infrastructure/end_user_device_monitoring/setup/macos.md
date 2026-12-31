---
description: エンドユーザーデバイス監視のために、macOS デバイスに Datadog Agent をデプロイします。
further_reading:
- link: /infrastructure/end_user_device_monitoring/
  tag: ドキュメント
  text: エンドユーザーデバイス監視
- link: /infrastructure/end_user_device_monitoring/setup/
  tag: ドキュメント
  text: エンドユーザーデバイス監視をセットアップする
- link: /network_monitoring/network_path/
  tag: ドキュメント
  text: ネットワークパス
title: macOS でエンドユーザーデバイス監視をセットアップする
---
エンドユーザーデバイス監視のために macOS デバイスに Datadog Agent をデプロイするには、2 つの方法があります。環境に適した方法を選択します:

- **手動インストール**: デバイス上で直接ワンライナースクリプトを実行します。単一のマシンをテストする場合や、モバイルデバイス管理 (MDM) ソリューションで管理されていないデバイスに最適です。
- **MDM デプロイ**: 管理対象の Mac 群に Agent を配布します。この例では、Jamf Pro ポリシーとシェルスクリプトを使用して、各デバイスでユーザーの操作なしにバックグラウンドで Agent をインストールします。

どちらの方法でも、インストーラーは `_dd-agent` という名前の専用システムユーザーを作成します。これにより、Agent は適切なシステム権限を持つバックグラウンドサービスとして実行されます。このユーザーを管理する必要はありません。

<div class="alert alert-danger">この <code>infrastructure_mode: end_user_device</code> 設定が必要です。これがないと、デバイスは [End User Devices] (エンドユーザーデバイス) ビューに表示されず、ホストとして課金されます。</div>

{{< tabs >}}
{{% tab "手動インストール" %}}

この方法は、単一のマシンをテストする場合や、MDM ソリューションで管理されていないデバイスに使用します。

### 前提条件 {#prerequisites}

- Mac での管理者 (`sudo`) アクセス権。
- 有効な Datadog API キー。手順については、[API and Application Keys][101] を参照してください。
- macOS 11 以降。
- デバイスでのアクティブなインターネット接続。

### Agent のインストール {#install-the-agent}

1. Datadog で、[{{< ui >}}Fleet Automation{{< /ui >}} > {{< ui >}}Install Agents{{< /ui >}} > {{< ui >}}macOS{{< /ui >}}][102] に移動します。
1. {{< ui >}}Enable End User Device Monitoring{{< /ui >}}をオンに切り替えます。
1. [{{< ui >}}Select API Key{{< /ui >}}] をクリックし、API キーを選択します。
1. `sudo DD_API_KEY=` で始まる、提示されたインストールコマンドをコピーします。
1. ターミナルを開き、インストールコマンドを貼り付けて実行します。プロンプトが表示されたら、Mac のパスワードを入力します。

    スクリプトは Agent をインストールし、`_dd-agent` というシステムユーザーを作成して、Agent をバックグラウンドの起動デーモンとして登録します。インストールには 1〜2 分かかります。

### インストールの確認 {#verify-the-installation}

Agent が実行されていることを確認するには、Datadog で [**Infrastructure** > **End User Devices**][104] に移動します。5〜10 分以内にデバイスが表示されます。10 分経過しても表示されない場合は、API キーと設定を確認し、Agent を再起動します。

または、ターミナルで次のコマンドを実行してインストールを確認します:

```shell
sudo datadog-agent status
```

出力で次の項目を確認します:
- Agent のバージョンが 7.80 以降であること。
- **[Status]** が `Running` であること。
- `infrastructure_mode: end_user_device`が設定されていること。

[101]: /ja/account_management/api-app-keys/
[102]: https://app.datadoghq.com/fleet/install-agent/latest?platform=macos
[103]: /ja/agent/supported_platforms/osx/#commands
[104]: https://app.datadoghq.com/end-user-devices

{{% /tab %}}

{{% tab "MDM デプロイ (Jamf Pro を使用する例)" %}}

この例では、Jamf Pro のポリシーとシェルスクリプトを使用して、各デバイスで手動操作を行うことなく、管理対象の Mac すべてに Datadog Agent をインストールして構成する方法を説明します。このスクリプトは手動インストールと同じアクションを実行しますが、ポリシーがトリガーされるとバックグラウンドで実行されます。

他の MDM も使用できますが、この手順では Jamf Pro を例に説明します。

### 前提条件 {#prerequisites-1}

- Jamf Pro 管理コンソールへのアクセス権。
- 有効な Datadog API キー。手順については、[API and Application Keys][201] を参照してください。
- macOS 11 以降を実行しているデバイス。
- Jamf Pro に登録され、インターネットに接続されている対象デバイス。

### Jamf でインストールスクリプトを作成する {#create-the-install-script-in-jamf}

1. Jamf Pro コンソールで、[**Settings**] > [**Computer Management**] > [**Scripts**] に移動し、[**New**] をクリックします。
1. スクリプトに名前を付けます (例: `Datadog Agent EUDM`)。
1. 次の内容を [**Script**] フィールドに貼り付けます:

    ```shell
    #!/bin/zsh
    # Datadog Agent - End User Device Monitoring install script
    DD_API_KEY="$4"
    DD_SITE="datadoghq.com"

    DD_API_KEY="$DD_API_KEY" \
      DD_SITE="$DD_SITE" \
      DD_INFRASTRUCTURE_MODE="end_user_device" \
      bash -c "$(curl -L https://install.datadoghq.com/scripts/install_mac_os.sh)"

    echo "Datadog Agent installation complete."
    ```

    If your Datadog site is not US1, update `DD_SITE` to match. For the list of sites, see [Datadog sites][202].

1. API キーをスクリプト本体に保存しないようにするには、Jamf スクリプトパラメータとして渡します。[**Options**] タブで、パラメータ 4 に `DD_API_KEY` というラベルを付けます。スクリプトはこの値を `$4` から読み取り、実際のキーは次のステップで [ポリシーを作成する](#create-the-jamf-policy)際に入力します。

    インストールスクリプトは Jamf を通じて root として実行されるため、ユーザーの操作なしで Agent をインストールし、`_dd-agent` というシステムユーザーを作成するために必要な権限が得られます。

### Jamf ポリシーの作成 {#create-the-jamf-policy}

1. [**Computers**] > [**Policies**] に移動し、[**New**] をクリックします。
1. [**General**] タブで:
   - ポリシーに名前を付けます (例: `Deploy Datadog Agent EUDM`)。
   - [**Execution Frequency**] を [**Once per computer**] に設定します。
   - 目的のトリガーを選択します。[**Enrollment Complete**] と [**Recurring Check-In**] は、バックグラウンドでのデプロイで一般的な選択肢です。
1. [**Scripts**] ペイロードをクリックし、作成したスクリプトを追加します。[**Priority**] を [**After**] に設定し、[**Parameter 4**] フィールドに API キーを入力します。
1. [**Scope**] タブで、Agent を配布するコンピューター、グループ、またはスマートグループを追加します。
1. [**Save**] をクリックします。スコープ内のデバイスは次回のチェックイン時にポリシーを受信し、Agent がバックグラウンドでインストールされます。

### デプロイの確認 {#verify-the-deployment}

Agent がデバイスにインストールされたことを確認するには、次のいずれかの方法を使用します:

- ポリシー詳細ビューで [**Logs**] をクリックし、どのデバイスでポリシーが実行されたか、スクリプトが `0` (成功) コードで終了したかを確認します。
- SSH を使用して対象デバイスに接続し、`datadog-agent status` を実行します。出力で、[**Status**] が `Running` であり、`infrastructure_mode: end_user_device` が設定されていることを確認します。
- Datadog で [**Infrastructure** > **End User Devices**][203] に移動します。登録済みデバイスは、Agent の起動から 5〜10 分以内に表示されます。

[201]: /ja/account_management/api-app-keys/
[202]: /ja/getting_started/site/
[203]: https://app.datadoghq.com/end-user-devices

{{% /tab %}}
{{< /tabs >}}

## ネットワークパスの設定 {#set-up-network-path}

[Network Path][2] は、デバイスから宛先までのルートを追跡し、遅延やパケット損失が発生しているホップを表示します。

Agent 7.85 以降では、各エンドユーザーデバイスでデフォルトで **基本的な動的テスト**が実行されます。エージェントは、デバイスで観測されたトラフィックから1時間あたり最大20個の宛先を選択します。最初の選択はエージェントの起動から約5分後に実行され、それ以降の選択は1時間に1回実行されます。この間隔を変更することはできません。

基本的な動的テストは End User Device Monitoring に含まれています: 

- これらは、設定した [包含フィルターと除外フィルター][3] に従います。
- これらは [[Plan & Usage][4]](プランと使用状況) ページには表示されません。
- これらは課金対象の使用量には含まれません。

Agent 7.85 より前のバージョンについては、[以前の Agent バージョン](#earlier-agent-versions)を参照します。

### 基本的な動的テスト {#basic-dynamic-tests}

基本的な動的テストには、`infrastructure_mode: end_user_device`が設定された Agent 7.85 以降が必要です。

Agent は、基本的な動的テストで traceroute を有効にします。`/opt/datadog-agent/etc/system-probe.yaml`で`traceroute.enabled`が`false`に設定されている場合、基本的な動的テストは実行されません。その設定を削除するか、`true`に設定してから、Agent を再起動します。

デフォルトでは、基本的な動的テストはドメイン名のない宛先をスキップします。これらの宛先を含めるには、`/opt/datadog-agent/etc/datadog.yaml`に以下を追加します: 

```yaml
network_path:
  collector:
    monitor_ip_without_domain: true
```

#### 宛先のフィルタリング {#filter-destinations}

フィルターは、観測された宛先のうち、どれが対象となるかを制御します。基本的な動的テストでは、これらのフィルターを通過した宛先から、1時間あたり最大20件の宛先を選択します。フィルターは順番に適用され、後のフィルターが前のフィルターを上書きします。

`/opt/datadog-agent/etc/datadog.yaml`にフィルターを追加します: 

```yaml
network_path:
  collector:
    filters:
      # Exclude a domain, then include one host within it.
      - match_domain: '*.example.com'
        type: exclude
      - match_domain: 'api.example.com'
        type: include
```

IP 範囲やワイルドカードを含むフィルター構文の詳細については、[フィルター構文][3]を参照します。

ファイルを保存した後、Agent を再起動します。

#### テストの実行状況の確認 {#confirm-that-tests-are-running}

Agent の起動から約 5 分後に、[Network Path][5] を開きます。パスが表示されない場合は、Agent がバージョン 7.85 以降であること、デバイスからドメイン名のある宛先へのトラフィックがあること、フィルターでその宛先が除外されていないことを確認します。

#### 基本的な動的テストの無効化 {#turn-off-basic-dynamic-tests}

デバイスで基本的な動的テストを停止するには、`/opt/datadog-agent/etc/datadog.yaml`に以下を追加して Agent を再起動します: 

```yaml
network_path:
  connections_monitoring:
    eudm_basic_tests_enabled: false
```

### フル動的テスト{#full-dynamic-tests}

フル動的テストは、[Cloud Network Monitoring][6] が観測する接続を監視します。これらは、そのデバイス上の基本的な動的テストを置き換えます。

フル動的テストは [Network Path tests][7] として課金され、[[Plan & Usage][4]] ページに表示されます。

Agent 7.85 以降が必要です。

1. `/opt/datadog-agent/etc/system-probe.yaml`での Cloud Network Monitoring の有効化: 

   ```yaml
   network_config:
     enabled: true
   ```

2. `/opt/datadog-agent/etc/datadog.yaml`での動的テストの有効化: 

   ```yaml
   network_path:
     connections_monitoring:
       enabled: true
   ```

   同じ [包含フィルターと除外フィルター][3] が適用されます。ワーカー、テスト間隔、TTL (Time-to-Live) の設定については、[動的テスト][8]を参照します。それらの間隔設定は、フル動的テストにのみ適用されます。

3. Agent を再起動します。

### スケジュールされたテスト{#scheduled-tests}

スケジュールされたテストは、重要な API や SaaS (Software as a Service) アプリケーションなど、リストに登録したエンドポイントを監視します。

スケジュールされたテストは、そのデバイス上の基本的な動的テストを置き換えます。スケジュールされたテストは [Network Path tests][7] として課金され、[[Plan & Usage][4]] ページに表示されます。

1. `/opt/datadog-agent/etc/datadog.yaml`での基本的な動的テストの無効化: 

   ```yaml
   network_path:
     connections_monitoring:
       eudm_basic_tests_enabled: false
   ```

2. `/opt/datadog-agent/etc/system-probe.yaml`での traceroute の有効化: 

   ```yaml
   traceroute:
     enabled: true
   ```

3. `/opt/datadog-agent/etc/conf.d/network_path.d/conf.yaml`を作成し、各宛先を記載します: 

   ```yaml
   init_config:
     min_collection_interval: 60 # in seconds
   instances:
     # Leave port unset when protocol is UDP. A UDP port can make traceroute report the destination as unreachable.
     - hostname: zoom.us
       protocol: TCP
       port: 443
   ```

   タイムアウトやタグなどのオプション設定については、[スケジュールされたテスト][9]を参照します。

4. Agent を再起動します。

### 以前の Agent バージョン {#earlier-agent-versions}

| Agent バージョン | デバイス上の Network Path |
| --- | --- |
| 7.85 以降 | 基本的な動的テストは、1 時間あたり最大 20 件の宛先を選択します。これらのテストは課金対象外であり、[Plan & Usage] ページには表示されません。|
| 7.74 から 7.84 | デバイスからの動的テストは [Network Path tests][7] として課金されます。基本的な動的テストは利用できません。基本的な動的テストを使用するには、Agent 7.85 以降にアップグレードします。|
| 7.73 以前 | デバイスからの Network Path トラフィックは課金されません。|

## トラブルシューティング {#troubleshooting}

詳細な手順については、[Agent のトラブルシューティング][1]を参照します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/agent/troubleshooting/
[2]: /ja/network_monitoring/network_path/
[3]: /ja/network_monitoring/network_path/setup/#filter-syntax
[4]: /ja/account_management/plan_and_usage/
[5]: https://app.datadoghq.com/network/path
[6]: /ja/network_monitoring/cloud_network_monitoring/
[7]: https://www.datadoghq.com/pricing/?product=network-monitoring
[8]: /ja/network_monitoring/network_path/setup/#dynamic-tests
[9]: /ja/network_monitoring/network_path/setup/#scheduled-tests