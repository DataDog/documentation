---
description: エンドユーザーデバイス監視のために、Windows デバイスに Datadog Agent をデプロイします。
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
title: Windows でエンドユーザーデバイス監視をセットアップする
---
エンドユーザーデバイス監視のために Windows デバイスに Datadog Agent をデプロイする方法は 2 つあります。環境に適した方法を選択します: 

- **手動インストール**: デバイス上で直接 PowerShell コマンドを実行します。この方法は、単一のマシンのテストや、モバイルデバイス管理 (MDM) ソリューションで管理されていないデバイスに使用します。
- **MDM デプロイ**: 登録済みの Windows デバイス群に Agent をプッシュします。この例では、Microsoft Intune を使用して、各デバイスで操作を行うことなく、バックグラウンドで Agent を Win32 アプリとしてデプロイします。

<div class="alert alert-danger">この <code>infrastructure_mode: end_user_device</code> 設定が必要です。これがないと、デバイスは [End User Devices](エンドユーザーデバイス) ビューに表示されず、ホストとして課金されます。</div>

{{< tabs >}}
{{% tab "手動インストール" %}}

この方法は、単一のマシンのテストや、MDM ソリューションで管理されていないデバイスに使用します。

### 前提条件 {#prerequisites}

- Windows デバイスでの管理者アクセス権。
- 有効な Datadog API キー。手順については、[API and Application Keys][101] を参照してください。
- Windows 10 (64-bit) または Windows 11。
- PowerShell 5.1 以降。
- デバイス上のアクティブなインターネット接続。

### Agent のインストール {#install-the-agent}

1. Datadog で、[{{< ui >}}Fleet Automation{{< /ui >}} > {{< ui >}}Install Agents{{< /ui >}} > {{< ui >}}Windows{{< /ui >}}][102] に移動します。
1. [{{< ui >}}Enable End User Device Monitoring{{< /ui >}}] をオンに切り替えます。
1. [{{< ui >}}Select API Key{{< /ui >}}] をクリックし、API キーを選択します。
1. `[System.Net.ServicePointManager]::SecurityProtocol =` で始まる提供されたインストールコマンドをコピーします。
1. [**Start**](スタート) メニューを右クリックし、[**Windows PowerShell (Admin)**](Windows PowerShell (管理者)) または [**Terminal (Admin)**](ターミナル (管理者)) を選択します。ユーザーアカウント制御のプロンプトで [**Yes**](はい) をクリックします。
1. PowerShell にコマンドを貼り付けて実行します。スクリプトがインストーラーをダウンロードし、Agent をサイレントインストールして、Datadog Agent サービスを開始します。インストールには 2〜3 分かかります。

### インストールの確認 {#verify-the-installation}

Agent が実行されていることを確認するには、Datadog で [**Infrastructure** > **End User Devices**][103](インフラストラクチャ > エンドユーザーデバイス) に移動します。5〜10 分以内にデバイスが表示されます。10 分経過しても表示されない場合は、API キーを確認し、構成が保存され、Agent が再起動されたことを確認します。

または、PowerShell で次のコマンドを実行してインストールを確認します。

```powershell
& "C:\Program Files\Datadog\Datadog Agent\bin\agent.exe" status
```

出力で、以下を確認します。
- Agent のバージョンは 7.80 以降です。
[- **Status**](ステータス) は `Running` です。
- `infrastructure_mode: end_user_device`が設定されています。

[101]: /ja/account_management/api-app-keys/
[102]: https://app.datadoghq.com/fleet/install-agent/latest?platform=windows
[103]: https://app.datadoghq.com/end-user-devices

{{% /tab %}}

{{% tab "MDM デプロイ (Microsoft Intune を使用した例)" %}}

この例では、Datadog Agent MSI と PowerShell 構成スクリプトを Intune Win32 アプリにパッケージ化し、Intune が登録済みの Windows デバイスにバックグラウンドでプッシュします。各デバイスで手動の手順は必要ありません。

### インストールスクリプトとパッケージファイルの準備 {#prepare-the-install-script-and-package-files}

コンピューター上に `C:\DDPackage\` などの作業フォルダーを作成し、以下の 3 つのファイルを追加します。

- **The Datadog Agent MSI.**[最新の Agent MSI を Datadog からダウンロード][201] し、フォルダーに配置します。ファイル名は `datadog-agent-7-latest.amd64.msi` のようになります。
- **`Install.ps1`.**このファイルを作成し、以下の内容を記述して、プレースホルダーを API キーに置き換えます。

    ```powershell
    # Install.ps1 - Datadog Agent End User Device Monitoring (Intune Win32)

    $apiKey = "<YOUR_API_KEY>"
    $site   = "datadoghq.com"
    $msi    = Join-Path $PSScriptRoot 'datadog-agent-7-latest.amd64.msi'

    # Silent install - passes API key and site directly to the MSI
    $p = Start-Process msiexec.exe -PassThru -Wait -ArgumentList (
    '/qn', '/norestart',
    '/log', 'C:\Windows\SystemTemp\install-datadog.log',
    '/i', "`"$msi`"",
    "APIKEY=`"$apiKey`"",
    "SITE=`"$site`"",
    'DD_INFRASTRUCTURE_MODE="end_user_device"'
    )
    if ($p.ExitCode -ne 0) {
    Write-Host "msiexec failed with exit code $($p.ExitCode). Check the log at C:\Windows\SystemTemp\install-datadog.log" -ForegroundColor Red
    exit 1
    }

    Write-Host 'Datadog Agent installation complete.'
    ```

    - If your Datadog site is not US1, update `$site` to match. For the list of sites, see [Datadog sites][202].

    - For production deployments, avoid hardcoding the API key in the script. Consider storing the key in an Intune Proactive Remediations environment variable, or deploy it separately using the Intune Win32 app SYSTEM context.

- **`Uninstall.ps1`.**クリーンな削除のためにこのファイルを作成します。

    ```powershell
    # Uninstall.ps1 - Datadog Agent
    $productCode = (@(Get-ChildItem -Path "HKLM:SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall" -Recurse) | Where {$_.GetValue("DisplayName") -like "Datadog Agent" }).PSChildName
    Write-Host "Uninstalling Datadog Agent $productCode"
    Start-Process msiexec -Wait -ArgumentList ('/log', 'C:\Windows\SystemTemp\uninstall-datadog.log', '/q', '/x', "$productCode", 'REBOOT=ReallySuppress')
    Write-Host 'Datadog Agent uninstalled.'
    ```

### Intune Content Prep Tool によるパッケージ化 {#package-with-the-intune-content-prep-tool}

1. まだダウンロードしていない場合は、[Microsoft Win32 Content Prep Tool][203] (`IntuneWinAppUtil.exe`) をダウンロードします。
1. PowerShell またはコマンドプロンプトからツールを実行して、ファイルをパッケージ化します。

   {{< code-block lang="powershell" >}}
IntuneWinAppUtil.exe `
  -c C:\DDPackage `
  -s Install.ps1 `
  -o C:\DDPackage\output
{{< /code-block >}}

   これにより、`C:\DDPackage\output` に `Install.intunewin` が作成されます。このパッケージを Intune にアップロードします。

### Intune での Win32 アプリの作成 {#create-the-win32-app-in-intune}

1. [Microsoft Intune 管理センター][204] で、[**Apps**](アプリ) > [**All apps**](すべてのアプリ) に移動し、[**Add**](追加) をクリックします。
1. アプリの種類として [**Windows app (Win32)**](Windows アプリ (Win32)) を選択し、[**Select**](選択) をクリックします。
1. `Install.intunewin` パッケージをアップロードし、[**OK**] をクリックします。
1. [**App information**](アプリ情報) タブに入力します: 
   [- **Name**](名前): `Datadog Agent EUDM`
   [- **Description**](説明): エンドユーザーデバイス監視用 Datadog Agent
   [- **Publisher**](発行元): `Datadog`
1. [**Program**](プログラム) タブで、以下を設定します: 
   [- **Install command**](インストールコマンド): `powershell.exe -ExecutionPolicy Bypass -File Install.ps1`
   [- **Uninstall command**](アンインストールコマンド): `powershell.exe -ExecutionPolicy Bypass -File Uninstall.ps1`
   [- **Install behavior**](インストールの動作): [**System**](システム)
   [- **Device restart behavior**](デバイスの再起動の動作): [**No specific action**](特定の操作なし)
1. [**Detection rules**](検出ルール) タブで、[**Manually configure detection rules**](検出ルールを手動で構成する) を選択し、[**File**](ファイル) 検出ルールを追加します: 
   [- **Path**](パス): `C:\Program Files\Datadog\Datadog Agent\bin`
   [- **File or folder**](ファイルまたはフォルダー): `agent.exe`
   [- **Detection method**](検出方法): [**File or folder exists**](ファイルまたはフォルダーが存在する)
1. [**Assignments**](割り当て) タブで、ターゲットにするデバイスグループまたはユーザーにアプリを割り当てます。ユーザーの操作なしでバックグラウンドでアプリをプッシュするには、[**Required**](必須) を使用します。
1. [**Review + create**](レビュー + 作成) をクリックし、[**Create**](作成) をクリックしてアプリを公開します。

   Intune は、Intune 管理拡張機能を使用して Win32 アプリをデプロイします。スクリプトは SYSTEM コンテキストで実行されるため、MSI をインストールして `C:\ProgramData\Datadog\datadog.yaml` を変更するために必要な権限があります。

### デプロイの確認 {#verify-the-deployment}

デバイスに Agent がインストールされていることを確認するには、次のいずれかの方法を使用します: 

- Intune で、[**Apps**] > [**All apps**] > [**Datadog Agent EUDM**] に移動し、[**Device install status**](デバイスのインストール状態) を確認します。インストールが成功すると、[**Installed**](インストール済み) と表示されます。デバイスに [**Failed**](失敗) と表示される場合は、`C:\ProgramData\Microsoft\IntuneManagementExtension\Logs\IntuneManagementExtension.log` で詳細を確認します。
- ターゲットデバイスで PowerShell を開き、`& "C:\Program Files\Datadog\Datadog Agent\bin\agent.exe" status` を実行します。出力で、[**Status**] が `Running` であり、`infrastructure_mode: end_user_device` が設定されていることを確認します。
- Datadog で、[[**Infrastructure**] > [**End User Devices**]][205] に移動します。登録されたデバイスは、Agent の起動から 5-10 分以内に表示されます。

[201]: https://windows-agent.datadoghq.com/datadog-agent-7-latest.amd64.msi
[202]: /ja/getting_started/site/
[203]: https://github.com/microsoft/Microsoft-Win32-Content-Prep-Tool
[204]: https://intune.microsoft.com
[205]: https://app.datadoghq.com/end-user-devices

{{% /tab %}}
{{< /tabs >}}

## ネットワークパスの設定 {#set-up-network-path}

[Network Path][2] は、デバイスから宛先までのルートをトレースし、遅延やパケット損失が発生するホップを表示します。

Agent 7.85 以降では、各エンドユーザーデバイスでデフォルトで **基本的な動的テスト**が実行されます。Agent は、デバイスで観測されたトラフィックから 1 時間あたり最大 20 件の宛先を選択します。最初の選択は Agent の起動から約 5 分後に実行され、それ以降は 1 時間に 1 回実行されます。この間隔を変更することはできません。

基本的な動的テストは、End User Device Monitoring に含まれています:

- これらは、設定した [include and exclude filters][3] に従います。
- これらは [[Plan & Usage](プランと使用状況)][4] ページには表示されません。
- これらは課金対象の使用量には含まれません。

Agent 7.85 より前のバージョンについては、[旧バージョンの Agent](#earlier-agent-versions) を参照します。

### 基本的な動的テスト {#basic-dynamic-tests}

基本的な動的テストには Agent 7.85 以降が必要で、`infrastructure_mode: end_user_device` が設定されている必要があります。

Agent は、基本的な動的テストの traceroute を有効にします。`%ProgramData%\Datadog\system-probe.yaml` で `traceroute.enabled` が `false` に設定されている場合、基本的な動的テストは実行されません。その設定を削除するか、`true` に設定してから、Agent を再起動します。

デフォルトでは、基本的な動的テストはドメイン名を持たない宛先をスキップします。それらの宛先を含めるには、`%ProgramData%\Datadog\datadog.yaml` に以下を追加します:

```yaml
network_path:
  collector:
    monitor_ip_without_domain: true
```

#### 宛先のフィルタリング {#filter-destinations}

フィルターは、観測された宛先のうち、どれを対象とするかを制御します。基本的な動的テストでは、これらのフィルターを通過した宛先から、1 時間あたり最大 20 件の宛先が選択されます。フィルターは順番に適用され、後のフィルターが前のフィルターを上書きします。

`%ProgramData%\Datadog\datadog.yaml` にフィルターを追加します:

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

IP 範囲やワイルドカードを含むフィルター構文の詳細については、[Filter syntax][3] を参照します。

ファイルを保存した後、Agent を再起動します。

#### テストの実行状況の確認 {#confirm-that-tests-are-running}

Agent の起動から約 5 分後に、[Network Path][5] を開きます。パスが表示されない場合は、Agent が 7.85 以降であること、デバイスからドメイン名を持つ宛先へのトラフィックがあること、フィルターがその宛先を除外していないことを確認します。

#### 基本的な動的テストの無効化 {#turn-off-basic-dynamic-tests}

デバイスで基本的な動的テストを停止するには、`%ProgramData%\Datadog\datadog.yaml` に以下を追加し、Agent を再起動します:

```yaml
network_path:
  connections_monitoring:
    eudm_basic_tests_enabled: false
```

### フル動的テスト {#full-dynamic-tests}

フル動的テストは、[Cloud Network Monitoring][6] が観測する接続を監視します。これらは、そのデバイス上の基本的な動的テストを置き換えます。

フル動的テストは [Network Path tests][7] として課金され、[Plan & Usage][4] ページに表示されます。

Agent 7.85 以降が必要です。

1. `%ProgramData%\Datadog\system-probe.yaml` で Cloud Network Monitoring を有効にします:

   ```yaml
   network_config:
     enabled: true
   ```

2. `%ProgramData%\Datadog\datadog.yaml` で動的テストを有効にします:

   ```yaml
   network_path:
     connections_monitoring:
       enabled: true
   ```

   同じ [include and exclude filters][3] が適用されます。ワーカー、テスト間隔、および存続時間の設定については、[Dynamic tests][8] を参照します。それらの間隔設定は、フル動的テストにのみ適用されます。

3. Agent を再起動します。

### スケジュール済みテスト {#scheduled-tests}

スケジュール済みテストは、重要な API(アプリケーションプログラミングインターフェース) や SaaS(サービスとしてのソフトウェア) アプリケーションなど、指定したエンドポイントを監視します。

スケジュール済みテストは、そのデバイス上の基本的な動的テストに取って代わります。スケジュール済みテストは [Network Path tests][7] として課金され、[Plan & Usage][4] ページに表示されます。

1. `%ProgramData%\Datadog\datadog.yaml` で基本的な動的テストをオフにします:

   ```yaml
   network_path:
     connections_monitoring:
       eudm_basic_tests_enabled: false
   ```

2. `%ProgramData%\Datadog\system-probe.yaml` で traceroute を有効にします:

   ```yaml
   traceroute:
     enabled: true
   ```

3. `%ProgramData%\Datadog\conf.d\network_path.d\conf.yaml` を作成し、各宛先を記載します:

   ```yaml
   init_config:
     min_collection_interval: 60 # in seconds
   instances:
     # Leave port unset when protocol is UDP. A UDP port can make traceroute report the destination as unreachable.
     - hostname: zoom.us
       protocol: TCP
       port: 443
   ```

   タイムアウトやタグなどのオプション設定については、[Scheduled tests][9] を参照します。

4. Agent を再起動します。

### 旧バージョンの Agent {#earlier-agent-versions}

| Agent のバージョン | デバイス上の Network Path |
| --- | --- |
| 7.85 以降 | 基本的な動的テストでは、1 時間あたり最大 20 件の宛先を選択します。これらのテストは課金対象外であり、[Plan & Usage] ページには表示されません。|
| 7.74～7.84 | デバイスからの動的テストは、[Network Path tests][7] として課金されます。基本的な動的テストは利用できません。基本的な動的テストを使用するには、Agent を 7.85 以降にアップグレードします。|
| 7.73 以前 | デバイスからの Network Path トラフィックは課金されません。|

## トラブルシューティング {#troubleshooting}

詳細な手順については、[Agent のトラブルシューティング][1] を参照します。

## 関連情報 {#further-reading}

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