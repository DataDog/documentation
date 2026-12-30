---
description: End User Device Monitoring을 위해 Windows 장치에 Datadog Agent를 배포합니다.
further_reading:
- link: /infrastructure/end_user_device_monitoring/
  tag: 설명서
  text: End User Device Monitoring
- link: /infrastructure/end_user_device_monitoring/setup/
  tag: 설명서
  text: End User Device Monitoring 설정하기
- link: /network_monitoring/network_path/
  tag: 설명서
  text: Network Path
title: Windows에서 End User Device Monitoring 설정
---
End User Device Monitoring을 위해 Windows 장치에 Datadog Agent를 배포하는 방법은 두 가지가 있습니다. 환경에 맞는 방법을 선택하세요.

- **수동 설치**: 장치에서 직접 PowerShell 명령을 실행합니다. 이 방법은 단일 머신을 테스트하거나 모바일 장치 관리(MDM) 솔루션으로 관리되지 않는 장치에 사용하세요.
- **MDM 배포**: 등록된 Windows 장치 그룹에 Agent를 푸시합니다. 이 예시에서는 Microsoft Intune을 사용하여 각 장치에서 상호 작용 없이 백그라운드에서 Agent를 Win32 앱으로 배포합니다.

<div class="alert alert-danger"> <code>infrastructure_mode: end_user_device</code> 설정이 필요합니다. 이 설정이 없으면 장치가 End User Devices 보기에 표시되지 않으며 호스트로 청구됩니다.</div>

{{< tabs >}}
{{% tab "수동 설치" %}}

이 방법은 단일 머신을 테스트하거나 MDM 솔루션으로 관리되지 않는 장치에 사용하세요.

### 전제 조건 {#prerequisites}

- Windows 장치에 대한 관리자 액세스 권한.
- 유효한 Datadog API 키. 지침은 [API 및 애플리케이션 키][101]를 참조하세요.
- Windows 10(64-bit) 또는 Windows 11.
- PowerShell 5.1 이상.
- 장치의 활성 인터넷 연결.

### Agent 설치 {#install-the-agent}

1. Datadog에서 [{{< ui >}}Fleet Automation{{< /ui >}} > {{< ui >}}Install Agents{{< /ui >}} > {{< ui >}}Windows{{< /ui >}}][102]로 이동합니다.
1. {{< ui >}}Enable End User Device Monitoring{{< /ui >}} 토글을 활성화합니다.
1. {{< ui >}}Select API Key{{< /ui >}}을 클릭하고 API 키를 선택합니다.
1. `[System.Net.ServicePointManager]::SecurityProtocol =`로 시작하는 제공된 설치 명령을 복사합니다.
1. **Start** 메뉴를 마우스 오른쪽 버튼으로 클릭하고 **Windows PowerShell (Admin)** 또는 **Terminal (Admin)**를 선택합니다. 사용자 계정 컨트롤 프롬프트에서 **Yes**를 클릭합니다.
1. PowerShell에 명령을 붙여넣고 실행합니다. 스크립트가 설치 프로그램을 다운로드하고, Agent를 자동으로 설치하며, Datadog Agent 서비스를 시작합니다. 설치에는 2~3분이 소요됩니다.

### 설치 검증 {#verify-the-installation}

Agent가 실행 중인지 확인하려면 Datadog에서 [**Infrastructure** > **End User Devices**][103]로 이동합니다. 장치가 5~10분 이내에 나타납니다. 10분이 지나도 나타나지 않으면 API 키를 확인하고 구성이 저장되었으며 Agent가 다시 시작되었는지 확인합니다.

또는 PowerShell에서 다음 명령을 실행하여 설치를 확인합니다.

```powershell
& "C:\Program Files\Datadog\Datadog Agent\bin\agent.exe" status
```

출력에서 다음 사항을 확인합니다.
- Agent 버전이 7.80 이상입니다.
- **Status**가 `Running`입니다.
- `infrastructure_mode: end_user_device` 가 설정되어 있습니다.

[101]: /ko/account_management/api-app-keys/
[102]: https://app.datadoghq.com/fleet/install-agent/latest?platform=windows
[103]: https://app.datadoghq.com/end-user-devices

{{% /tab %}}

{{% tab "MDM 배포(Microsoft Intune 예시)" %}}

이 예시 방법은 Datadog Agent MSI와 PowerShell 구성 스크립트를 Intune Win32 앱으로 패키징하며, Intune은 이를 백그라운드에서 등록된 Windows 장치로 푸시합니다. 각 장치에서 수동 단계가 필요하지 않습니다.

### 설치 스크립트 및 패키지 파일 준비 {#prepare-the-install-script-and-package-files}

컴퓨터에 `C:\DDPackage\`와 같은 작업 폴더를 만들고 다음 세 개의 파일을 추가합니다.

- **Datadog Agent MSI.** [Datadog에서 최신 Agent MSI 다운로드][201]하여 폴더에 넣습니다. 파일 이름은 `datadog-agent-7-latest.amd64.msi`과 유사합니다.
- **`Install.ps1`.** 플레이스홀더를 API 키로 바꾸어 다음 내용으로 이 파일을 만듭니다.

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

- **`Uninstall.ps1`.** 깔끔한 제거를 위해 이 파일을 만듭니다.

    ```powershell
    # Uninstall.ps1 - Datadog Agent
    $productCode = (@(Get-ChildItem -Path "HKLM:SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall" -Recurse) | Where {$_.GetValue("DisplayName") -like "Datadog Agent" }).PSChildName
    Write-Host "Uninstalling Datadog Agent $productCode"
    Start-Process msiexec -Wait -ArgumentList ('/log', 'C:\Windows\SystemTemp\uninstall-datadog.log', '/q', '/x', "$productCode", 'REBOOT=ReallySuppress')
    Write-Host 'Datadog Agent uninstalled.'
    ```

### Intune Content Prep Tool로 패키징 {#package-with-the-intune-content-prep-tool}

1. 아직 없는 경우 [Microsoft Win32 Content Prep Tool][203](`IntuneWinAppUtil.exe`)을 다운로드합니다.
1. PowerShell 또는 명령 프롬프트에서 도구를 실행하여 파일을 패키징합니다.

   {{< code-block lang="powershell" >}}
IntuneWinAppUtil.exe `
  -c C:\DDPackage `
  -s Install.ps1 `
  -o C:\DDPackage\output
{{< /code-block >}}

   이 작업은 `C:\DDPackage\output`에 `Install.intunewin`을 생성합니다. 이 패키지를 Intune에 업로드합니다.

### Intune에서 Win32 앱 만들기 {#create-the-win32-app-in-intune}

1. [Microsoft Intune 관리 센터][204]에서 **Apps** > **All apps**으로 이동한 다음 **Add**를 클릭합니다.
1. 앱 유형으로 **Windows app (Win32)**를 선택하고 **Select**을 클릭합니다.
1. `Install.intunewin` 패키지를 업로드하고 **OK**를 클릭합니다.
1. **App information** 탭을 작성합니다.
   - **Name**: `Datadog Agent EUDM`
   - **Description**: End User Device Monitoring을 위한 Datadog Agent
   - **Publisher**: `Datadog`
1. **Program** 탭에서 다음을 설정합니다.
   - **Install command**: `powershell.exe -ExecutionPolicy Bypass -File Install.ps1`
   - **Uninstall command**: `powershell.exe -ExecutionPolicy Bypass -File Uninstall.ps1`
   - **Install behavior**: **System**
   - **Device restart behavior**: **No specific action**
1. **Detection rules** 탭에서 **Manually configure detection rules**을 선택하고 **File** 검색 규칙을 추가합니다.
   - **Path**: `C:\Program Files\Datadog\Datadog Agent\bin`
   - **File or folder**: `agent.exe`
   - **Detection method**: **File or folder exists**
1. **Assignments** 탭에서 앱을 대상으로 지정할 장치 그룹 또는 사용자에게 할당합니다. 사용자 작업 없이 백그라운드에서 앱을 푸시하려면 **Required**를 사용하세요.
1. **Review + create**를 클릭한 다음 **Create**를 클릭하여 앱을 게시합니다.

   Intune은 Intune 관리 확장을 사용하여 Win32 앱을 배포합니다. 스크립트는 SYSTEM 컨텍스트에서 실행되므로 MSI를 설치하고 `C:\ProgramData\Datadog\datadog.yaml`을 수정하는 데 필요한 권한이 있습니다.

### 배포 확인 {#verify-the-deployment}

Agent가 장치에 설치되었는지 확인하려면 다음 방법 중 하나를 사용하세요.

- Intune에서 **Apps** > **All apps** > **Datadog Agent EUDM**으로 이동하여 **Device install status**를 확인합니다. 성공적으로 설치되면 **Installed**로 표시됩니다. 장치에 **Failed**가 표시되면 `C:\ProgramData\Microsoft\IntuneManagementExtension\Logs\IntuneManagementExtension.log`에서 세부 정보를 확인하세요.
- 대상 장치에서 PowerShell을 열고 `& "C:\Program Files\Datadog\Datadog Agent\bin\agent.exe" status`를 실행합니다. 출력에서 **Status**가 `Running`이고 `infrastructure_mode: end_user_device`이 설정되어 있는지 확인합니다.
- Datadog에서 [**Infrastructure** > **End User Devices**][205]로 이동합니다. 등록된 장치는 Agent가 시작된 후 5-10분 이내에 나타납니다.

[201]: https://windows-agent.datadoghq.com/datadog-agent-7-latest.amd64.msi
[202]: /ko/getting_started/site/
[203]: https://github.com/microsoft/Microsoft-Win32-Content-Prep-Tool
[204]: https://intune.microsoft.com
[205]: https://app.datadoghq.com/end-user-devices

{{% /tab %}}
{{< /tabs >}}

## Network Path 설정 {#set-up-network-path}

[Network Path][2]는 장치에서 대상까지의 경로를 추적하고 지연 시간이나 패킷 손실이 발생하는 홉을 보여줍니다.

Agent 7.85 이상 버전에서는 각 최종 사용자 장치가 기본적으로 **기본 동적 테스트**를 실행합니다. Agent는 장치에서 관찰된 트래픽을 기반으로 시간당 최대 20개의 대상을 선택합니다. 첫 번째 선택은 Agent가 시작된 후 약 5분 뒤에 실행되며, 이후 선택은 시간당 한 번씩 실행됩니다. 이 간격은 변경할 수 없습니다.

기본 동적 테스트는 End User Device Monitoring에 포함되어 있습니다.

- 이 테스트는 구성한 [포함 및 제외 필터][3]를 따릅니다.
- 이 테스트는 [Plan & Usage][4] 페이지에 표시되지 않습니다.
- 이 테스트는 청구 가능한 사용량에 포함되지 않습니다.

7.85 이전 버전의 Agent에 대해서는 [이전 Agent 버전](#earlier-agent-versions)을 참조하세요.

### 기본 동적 테스트 {#basic-dynamic-tests}

기본 동적 테스트를 수행하려면 `infrastructure_mode: end_user_device` 설정이 포함된 Agent 7.85 이상 버전이 필요합니다.

Agent는 기본 동적 테스트를 위해 traceroute를 활성화합니다. `%ProgramData%\Datadog\system-probe.yaml`에서 `traceroute.enabled` 설정값이 `false`인 경우 기본 동적 테스트가 실행되지 않습니다. 해당 설정을 제거하거나 값을 `true`로 설정한 후 Agent를 다시 시작합니다.

기본적으로 기본 동적 테스트는 도메인 이름이 없는 대상을 건너뜁니다. 해당 대상을 포함하려면 `%ProgramData%\Datadog\datadog.yaml`에 다음을 추가합니다.

```yaml
network_path:
  collector:
    monitor_ip_without_domain: true
```

#### 대상 필터링 {#filter-destinations}

필터는 관찰된 대상 중 어떤 대상이 선택 대상이 될 수 있는지 결정합니다. 기본 동적 테스트는 이러한 필터를 통과한 대상 중에서 시간당 최대 20개의 대상을 선택합니다. 필터는 순서대로 적용되며, 나중에 적용된 필터가 이전 필터보다 우선합니다.

`%ProgramData%\Datadog\datadog.yaml`에 필터를 추가합니다.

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

IP 범위 및 와일드카드를 포함한 전체 필터 구문은 [필터 구문][3]을 참조하세요.

파일을 저장한 후 Agent를 다시 시작합니다.

#### 테스트 실행 확인 {#confirm-that-tests-are-running}

Agent가 시작된 후 약 5분 뒤에 [Network Path][5]를 엽니다. 경로가 표시되지 않으면 Agent가 7.85 이상인지, 장치에서 도메인 이름이 있는 대상으로 트래픽이 발생하는지, 필터가 해당 대상을 제외하지 않는지 확인합니다.

#### 기본 동적 테스트 끄기 {#turn-off-basic-dynamic-tests}

장치에서 기본 동적 테스트를 중지하려면 `%ProgramData%\Datadog\datadog.yaml`에 다음을 추가하고 Agent를 다시 시작합니다.

```yaml
network_path:
  connections_monitoring:
    eudm_basic_tests_enabled: false
```

### 전체 동적 테스트 {#full-dynamic-tests}

전체 동적 테스트는 [Cloud Network Monitoring][6]이 관찰하는 연결을 모니터링합니다. 이 테스트는 해당 장치의 기본 동적 테스트를 대체합니다.

전체 동적 테스트는 [Network Path 테스트][7]로 청구되며 [Plan & Usage][4] 페이지에 표시됩니다.

Agent 7.85 이상이 필요합니다.

1. `%ProgramData%\Datadog\system-probe.yaml`에서 Cloud Network Monitoring을 활성화합니다.

   ```yaml
   network_config:
     enabled: true
   ```

2. `%ProgramData%\Datadog\datadog.yaml`에서 동적 테스트를 활성화합니다.

   ```yaml
   network_path:
     connections_monitoring:
       enabled: true
   ```

   동일한 [포함 및 제외 필터][3]가 적용됩니다. 작업자, 테스트 간격 및 time-to-live 설정은 [동적 테스트][8]를 참조하세요. 해당 간격 설정은 전체 동적 테스트에만 적용됩니다.

3. Agent를 재시작합니다.

### 예약된 테스트 {#scheduled-tests}

예약된 테스트는 중요한 API나 SaaS 애플리케이션과 같이 나열한 엔드포인트를 모니터링합니다.

예약된 테스트는 해당 장치의 기본 동적 테스트를 대체합니다. 예약된 테스트는 [Network Path 테스트][7]로 청구되며 [Plan & Usage][4] 페이지에 표시됩니다.

1. `%ProgramData%\Datadog\datadog.yaml`에서 기본 동적 테스트를 끕니다.

   ```yaml
   network_path:
     connections_monitoring:
       eudm_basic_tests_enabled: false
   ```

2. `%ProgramData%\Datadog\system-probe.yaml`에서 traceroute를 활성화합니다.

   ```yaml
   traceroute:
     enabled: true
   ```

3. `%ProgramData%\Datadog\conf.d\network_path.d\conf.yaml`를 생성하고 각 대상을 나열합니다.

   ```yaml
   init_config:
     min_collection_interval: 60 # in seconds
   instances:
     # Leave port unset when protocol is UDP. A UDP port can make traceroute report the destination as unreachable.
     - hostname: zoom.us
       protocol: TCP
       port: 443
   ```

   시간 제한 및 태그와 같은 선택적 설정은 [예약된 테스트][9]를 참조하세요.

4. Agent를 다시 시작합니다.

### 이전 Agent 버전 {#earlier-agent-versions}

| Agent 버전 | 장치의 Network Path |
| --- | --- |
| 7.85 이상 | 기본 동적 테스트는 시간당 최대 20개의 대상을 선택합니다. 이러한 테스트는 요금이 청구되지 않으며 Plan & Usage 페이지에 표시되지 않습니다. |
| 7.74 ~ 7.84 | 장치의 동적 테스트는 [Network Path 테스트][7]로 요금이 청구됩니다. 기본 동적 테스트를 사용할 수 없습니다. 기본 동적 테스트를 사용하려면 Agent 7.85 이상으로 업그레이드하세요. |
| 7.73 이하 | 장치의 Network Path 트래픽은 요금이 청구되지 않습니다. |

## 문제 해결 {#troubleshooting}

자세한 단계는 [Agent 문제 해결][1]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/agent/troubleshooting/
[2]: /ko/network_monitoring/network_path/
[3]: /ko/network_monitoring/network_path/setup/#filter-syntax
[4]: /ko/account_management/plan_and_usage/
[5]: https://app.datadoghq.com/network/path
[6]: /ko/network_monitoring/cloud_network_monitoring/
[7]: https://www.datadoghq.com/pricing/?product=network-monitoring
[8]: /ko/network_monitoring/network_path/setup/#dynamic-tests
[9]: /ko/network_monitoring/network_path/setup/#scheduled-tests