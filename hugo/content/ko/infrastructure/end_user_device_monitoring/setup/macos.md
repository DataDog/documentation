---
description: End User Device Monitoring을 위해 macOS 장치에 Datadog Agent를 배포합니다.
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
title: macOS에서 End User Device Monitoring 설정
---
End User Device Monitoring을 위해 macOS 장치에 Datadog Agent를 배포하는 방법은 두 가지가 있습니다. 환경에 맞는 방법을 선택하세요.

- **수동 설치**: 장치에서 직접 한 줄 스크립트를 실행합니다. 단일 머신을 테스트하거나 모바일 장치 관리(MDM) 솔루션으로 관리되지 않는 장치에 가장 적합합니다.
- **MDM 배포**: 관리되는 여러 Mac에 Agent를 배포합니다. 이 예제에서는 Jamf Pro 정책과 셸 스크립트를 사용하여 각 장치에서 사용자 조작 없이 백그라운드로 Agent를 설치합니다.

방법과 관계없이 설치 프로그램은 `_dd-agent`라는 이름의 전용 시스템 사용자를 생성합니다. 이를 통해 Agent가 적절한 시스템 권한을 가진 백그라운드 서비스로 실행될 수 있습니다. 이 사용자를 관리할 필요는 없습니다.

<div class="alert alert-danger"> <code>infrastructure_mode: end_user_device</code> 설정은 필수입니다. 이 설정이 없으면 장치가 End User Devices 보기에 나타나지 않으며 호스트로 청구됩니다.</div>

{{< tabs >}}
{{% tab "수동 설치" %}}

단일 머신을 테스트하거나 MDM 솔루션으로 관리되지 않는 장치에 이 방법을 사용하세요.

### 전제 조건 {#prerequisites}

- Mac에 대한 관리자(`sudo`) 권한.
- 유효한 Datadog API 키. 지침은 [API 및 애플리케이션 키][101]를 참조하세요.
- macOS 11 이상.
- 장치의 활성 인터넷 연결.

### Agent 설치 {#install-the-agent}

1. Datadog에서 [{{< ui >}}Fleet Automation{{< /ui >}} > {{< ui >}}Install Agents{{< /ui >}} > {{< ui >}}macOS{{< /ui >}}][102]로 이동합니다.
1. {{< ui >}}Enable End User Device Monitoring{{< /ui >}} 토글을 활성화합니다.
1. {{< ui >}}Select API Key{{< /ui >}}을 클릭하고 API 키를 선택합니다.
1. 시작 부분이 `sudo DD_API_KEY=`인 제공된 설치 명령을 복사합니다.
1. 터미널을 열고 설치 명령을 붙여넣은 후 실행합니다. 메시지가 표시되면 Mac 암호를 입력합니다.

    스크립트가 Agent를 설치하고 `_dd-agent` 시스템 사용자를 생성하며 Agent를 백그라운드 실행 데몬으로 등록합니다. 설치에는 1~2분이 소요됩니다.

### 설치 검증 {#verify-the-installation}

Agent가 실행 중인지 확인하려면 Datadog에서 [**Infrastructure** > **End User Devices**][104]로 이동합니다. 5~10분 내에 장치가 나타납니다. 10분이 지나도 나타나지 않으면 API 키를 확인하고 구성을 검토한 다음 Agent를 다시 시작하세요.

또는 터미널에서 다음 명령을 실행하여 설치를 확인합니다.

```shell
sudo datadog-agent status
```

출력에서 다음 사항을 확인합니다.
- Agent 버전이 7.80 이상입니다.
- **Status**가 `Running`입니다.
- `infrastructure_mode: end_user_device` 가 설정되어 있습니다.

[101]: /ko/account_management/api-app-keys/
[102]: https://app.datadoghq.com/fleet/install-agent/latest?platform=macos
[103]: /ko/agent/supported_platforms/osx/#commands
[104]: https://app.datadoghq.com/end-user-devices

{{% /tab %}}

{{% tab "MDM 배포(Jamf Pro 예시)" %}}

이 예시 방법은 Jamf Pro 정책과 셸 스크립트를 사용하여 각 장치에서 수동 작업을 하지 않고도 관리 대상 Mac 전체에 Datadog Agent를 설치하고 구성합니다. 이 스크립트는 수동 설치와 동일한 작업을 수행하지만 정책이 트리거될 때 백그라운드에서 실행됩니다.

다른 MDM을 사용할 수 있지만, 이 절차에서는 예시로 Jamf Pro를 사용합니다.

### 전제 조건 {#prerequisites-1}

- Jamf Pro 관리자 콘솔에 대한 액세스 권한.
- 유효한 Datadog API 키. 지침은 [API 및 애플리케이션 키][201]를 참조하세요.
- macOS 11 이상을 실행하는 장치.
- Jamf Pro에 등록되어 있고 인터넷 연결이 활성화된 대상 장치.

### Jamf에서 설치 스크립트 생성 {#create-the-install-script-in-jamf}

1. Jamf Pro 콘솔에서 **Settings** > **Computer Management** > **Scripts**로 이동하여 **New**를 클릭합니다.
1. 스크립트 이름을 지정합니다(예: `Datadog Agent EUDM`).
1. **Script** 필드에 다음을 붙여넣습니다.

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

1. API 키가 스크립트 본문에 저장되지 않도록 하려면 Jamf 스크립트 매개변수로 전달하세요. **Options** 탭에서 매개변수 4에 `DD_API_KEY` 라벨을 지정합니다. 스크립트는 `$4`에서 이 값을 읽으며, 다음 단계에서 [정책을 생성할](#create-the-jamf-policy) 때 실제 키를 입력합니다.

    설치 스크립트는 Jamf를 통해 루트 권한으로 실행되므로, 사용자 상호 작용 없이 Agent를 설치하고 `_dd-agent` 시스템 사용자를 생성하는 데 필요한 권한이 제공됩니다.

### Jamf 정책 생성 {#create-the-jamf-policy}

1. **Computers** > **Policies**로 이동하여 **New**를 클릭합니다.
1. **General** 탭에서:
   - 정책 이름을 지정합니다(예: `Deploy Datadog Agent EUDM`).
   - **Execution Frequency**를 **Once per computer**로 설정합니다.
   - 원하는 트리거를 선택합니다. **Enrollment Complete**와 **Recurring Check-In**은 백그라운드 배포에 흔히 사용되는 트리거입니다.
1. **Scripts** 페이로드를 클릭하고 생성한 스크립트를 추가합니다. **Priority**를 **After**로 설정하고 **Parameter 4** 필드에 API 키를 입력합니다.
1. **Scope** 탭에서 Agent를 설치할 컴퓨터, 그룹 또는 스마트 그룹을 추가합니다.
1. **Save**를 클릭합니다. 범위에 포함된 장치는 다음 체크인 시 정책을 수신하며, Agent가 백그라운드에서 설치됩니다.

### 배포 확인 {#verify-the-deployment}

Agent가 장치에 설치되었는지 확인하려면 다음 방법 중 하나를 사용합니다.

- 정책 세부 정보 보기에서 **Logs**를 클릭하여 정책을 실행한 장치와 스크립트가 `0` (성공) 코드로 종료되었는지 확인합니다.
- SSH를 사용하여 대상 장치에 연결하고 `datadog-agent status` 명령을 실행합니다. 출력에서 **Status**가 `Running`이고 `infrastructure_mode: end_user_device` 항목이 설정되어 있는지 확인합니다.
- Datadog에서 [**Infrastructure** > **End User Devices**][203]로 이동합니다. 등록된 장치는 Agent가 시작된 후 5~10분 이내에 나타납니다.

[201]: /ko/account_management/api-app-keys/
[202]: /ko/getting_started/site/
[203]: https://app.datadoghq.com/end-user-devices

{{% /tab %}}
{{< /tabs >}}

## Network Path 설정 {#set-up-network-path}

[Network Path][2]는 장치에서 대상까지의 경로를 추적하고 지연 시간이나 패킷 손실이 발생하는 홉을 보여줍니다.

Agent 7.85 이상 버전에서는 각 최종 사용자 장치가 기본적으로 **기본 동적 테스트**를 실행합니다. Agent는 장치에서 관찰된 트래픽을 기반으로 시간당 최대 20개의 대상을 선택합니다. 첫 번째 선택은 Agent가 시작된 후 약 5분 뒤에 실행되며, 이후 선택은 시간당 한 번씩 실행됩니다. 이 간격은 변경할 수 없습니다.

기본 동적 테스트는 End User Device Monitoring에 포함되어 있습니다.

- 이 테스트는 구성한 [포함 및 제외 필터][3]를 따릅니다.
- [Plan & Usage][4] 페이지에는 나타나지 않습니다.
- 청구 가능한 사용량에는 포함되지 않습니다.

7.85 이전의 Agent 버전은 [이전 Agent 버전](#earlier-agent-versions)을 참조하세요.

### 기본 동적 테스트 {#basic-dynamic-tests}

기본 동적 테스트를 수행하려면 `infrastructure_mode: end_user_device`이 설정된 Agent 7.85 이상이 필요합니다.

Agent는 기본 동적 테스트를 위해 traceroute를 활성화합니다. `/opt/datadog-agent/etc/system-probe.yaml`에서 `traceroute.enabled`이 `false`로 설정된 경우 기본 동적 테스트가 실행되지 않습니다. 해당 설정을 제거하거나 `true`로 설정한 후 Agent를 다시 시작합니다.

기본적으로 기본 동적 테스트는 도메인 이름이 없는 대상을 건너뜁니다. 해당 대상을 포함하려면 `/opt/datadog-agent/etc/datadog.yaml`에 다음을 추가합니다.

```yaml
network_path:
  collector:
    monitor_ip_without_domain: true
```

#### 대상 필터링 {#filter-destinations}

필터는 관찰된 대상 중 어떤 대상이 적격한지 결정합니다. 기본 동적 테스트는 이러한 필터를 통과한 대상 중에서 시간당 최대 20개의 대상을 선택합니다. 필터는 순서대로 적용되며, 나중에 적용된 필터가 이전 필터보다 우선합니다.

`/opt/datadog-agent/etc/datadog.yaml`에 필터를 추가합니다.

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

Agent가 시작된 후 약 5분이 지나면 [Network Path][5]를 엽니다. 경로가 나타나지 않으면 Agent 버전이 7.85 이상인지, 장치에 도메인 이름이 있는 대상으로의 트래픽이 있는지, 필터가 해당 대상을 제외하지 않는지 확인합니다.

#### 기본 동적 테스트 끄기 {#turn-off-basic-dynamic-tests}

장치에서 기본 동적 테스트를 중지하려면 `/opt/datadog-agent/etc/datadog.yaml`에 다음을 추가하고 Agent를 다시 시작합니다.

```yaml
network_path:
  connections_monitoring:
    eudm_basic_tests_enabled: false
```

### 전체 동적 테스트 {#full-dynamic-tests}

전체 동적 테스트는 [Cloud Network Monitoring][6]이 관찰하는 연결을 모니터링합니다. 이 테스트는 해당 장치의 기본 동적 테스트를 대체합니다.

전체 동적 테스트는 [Network Path 테스트][7]로 청구되며 [Plan & Usage][4] 페이지에 표시됩니다.

Agent 7.85 이상이 필요합니다.

1. `/opt/datadog-agent/etc/system-probe.yaml`에서 Cloud Network Monitoring 활성화:

   ```yaml
   network_config:
     enabled: true
   ```

2. `/opt/datadog-agent/etc/datadog.yaml`에서 동적 테스트 활성화:

   ```yaml
   network_path:
     connections_monitoring:
       enabled: true
   ```

   동일한 [포함 및 제외 필터][3]가 적용됩니다. 워커, 테스트 간격 및 TTL(Time-to-Live) 설정은 [동적 테스트][8]를 참조하세요. 해당 간격 설정은 전체 동적 테스트에만 적용됩니다.

3. Agent를 재시작합니다.

### 예약된 테스트 {#scheduled-tests}

예약된 테스트는 중요한 API나 SaaS 애플리케이션과 같이 나열한 엔드포인트를 모니터링합니다.

예약된 테스트는 해당 장치의 기본 동적 테스트를 대체합니다. 예약된 테스트는 [Network Path 테스트][7]로 청구되며 [Plan & Usage][4] 페이지에 표시됩니다.

1. `/opt/datadog-agent/etc/datadog.yaml`에서 기본 동적 테스트 끄기:

   ```yaml
   network_path:
     connections_monitoring:
       eudm_basic_tests_enabled: false
   ```

2. `/opt/datadog-agent/etc/system-probe.yaml`에서 traceroute 활성화:

   ```yaml
   traceroute:
     enabled: true
   ```

3. `/opt/datadog-agent/etc/conf.d/network_path.d/conf.yaml`를 생성하고 각 대상을 나열합니다.

   ```yaml
   init_config:
     min_collection_interval: 60 # in seconds
   instances:
     # Leave port unset when protocol is UDP. A UDP port can make traceroute report the destination as unreachable.
     - hostname: zoom.us
       protocol: TCP
       port: 443
   ```

   타임아웃 및 태그와 같은 선택적 설정은 [예약된 테스트][9]를 참조하세요.

4. Agent를 다시 시작합니다.

### 이전 Agent 버전 {#earlier-agent-versions}

| Agent 버전 | 장치의 Network Path |
| --- | --- |
| 7.85 이상 | 기본 동적 테스트는 시간당 최대 20개의 대상을 선택합니다. 이러한 테스트는 요금이 청구되지 않으며 Plan & Usage 페이지에 표시되지 않습니다. |
| 7.74부터 7.84까지 | 장치의 동적 테스트는 [Network Path 테스트][7]로 요금이 청구됩니다. 기본 동적 테스트를 사용할 수 없습니다. 기본 동적 테스트를 사용하려면 Agent 7.85 이상으로 업그레이드하세요. |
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