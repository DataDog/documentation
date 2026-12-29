---
description: End User Device Monitoring을 설정하여 직원의 데스크톱 및 노트북에서 성능 및 연결 데이터를 수집하세요.
further_reading:
- link: /infrastructure/end_user_device_monitoring/
  tag: 설명서
  text: End User Device Monitoring
title: End User Device Monitoring 설정하기
---
직원 데스크톱 및 노트북에 Datadog Agent를 설정하여 [End User Device Monitoring 데이터][11]를 수집하세요.

## 지원 플랫폼 {#supported-platforms}

- Windows 10 이상
- macOS 13 이상

## Permissions {#permissions}

다음 권한은 End User Device Monitoring에 대한 액세스를 제어합니다.

| 이름 | 설명 | 기본 역할 |
| --- | --- | --- |
| End User Devices Read(`end_user_devices_read`) | Command Center, 요약 및 장치 탐색기를 포함한 End User Device Monitoring을 봅니다. | Datadog Standard Role |
| End User Devices Config Read(`end_user_devices_config_read`) | End User Device Monitoring 조직 설정을 봅니다. | Datadog Admin Role |
| End User Devices Config Write(`end_user_devices_config_write`) | End User Device Monitoring 조직 설정을 변경합니다. | Datadog Admin Role |

Datadog Standard Role에는 End User Devices Read가 포함되어 있습니다. Datadog Admin Role에는 세 가지 권한이 모두 포함되어 있습니다. 조직에서 [사용자 지정 역할][23]을 사용하는 경우 User Access Manage 권한이 있는 관리자가 End User Device Monitoring을 사용해야 하는 역할에 이러한 권한을 추가해야 합니다. 자세한 내용은 [Datadog 역할 권한][24]을 참조하세요.

전체 제품이 작동할 수 있도록 End User Device Monitoring은 다른 Datadog 제품의 권한도 사용합니다.

Command Center에는 **Work Items Read**(`cases_read`) 및 **Work Items Write**(`cases_write`)가 필요합니다.

ID 매핑에는 작업에 따라 **Reference Tables Read**(`reference_tables_read`) 또는 **Reference Tables Write**(`reference_tables_write`)가 필요합니다. 구성된 참조 표에 대한 액세스 제한도 적용됩니다.

다음 권한은 기본 End User Device Monitoring 액세스가 아닌 해당 기능에 적용됩니다.

- Network Path 데이터에는 **Network Path Data Read**(`network_path_config_read`)가 필요합니다.
- 네트워크 장치 및 액세스 포인트 정보에는 **NDM Read**(`ndm_devices_read`)가 필요합니다.
- 조직에 대해 네트워크 연결 권한 적용이 활성화된 경우 네트워크 연결 데이터에는 **Network Connections Read**(`network_connections_read`)가 필요합니다.

## Datadog Agent 설정 {#set-up-the-datadog-agent}

사용 중인 플랫폼의 설정 지침을 따르세요.
- [macOS][14]
- [Windows][15]

## 다음 단계 {#next-steps}

모니터링되는 장치에서 추가 데이터를 수집하려면 다음 기능 또는 통합 중 하나 이상을 활성화하세요.

- [Live Processes][5]
- [Logs][6]
- [macOS][21] 또는 [Windows][22]의 [Network Path][7]
- [WiFi/WLAN 통합][8]
- [Windows Crash Detection 통합][9]
- [Windows Event Log][13]

## 시작하기 {#getting-started}
장치가 표시되기 시작하면 다음과 같은 방법으로 End User Devices를 살펴보세요.
1. **Reference Table을 사용하여 장치를 최종 사용자에게 매핑** Settings 페이지에서 Edit를 클릭하여 호스트 이름과 같은 장치 식별자와 이름, 이메일, 팀과 같은 사용자 속성 간의 매핑을 업로드하세요.
2. **Bits에 장치 상태 및 추세 질문** [Bits Chat][16]을 열고 자연어로 장치 플릿에 대해 질문하세요. 예를 들어, 어떤 장치가 CPU를 가장 많이 사용하는지, 어떤 노트북의 배터리 용량이 낮은지, 어떤 사용자의 연결이 끊겼는지 질문하세요.
3. **Datadog MCP Server로 장치 데이터 쿼리** Cursor 또는 Claude와 같은 AI 클라이언트를 [Datadog MCP Server][17]에 연결하여 해당 클라이언트를 통해 장치 메트릭, 로그 및 관련 텔레메트리를 검색하세요. 시작하려면 [Datadog MCP Server 설정][18]을 참조하세요.
4. **배터리 상태 검토** 최대 용량, 사이클 횟수, 충전 상태와 같은 [배터리 메트릭][20]으로 대시보드를 생성하여 교체할 노트북을 식별하세요.
5. **목적지까지의 지연 시간 추적** 모니터링되는 [macOS][21] 또는 [Windows][22] 장치에서 [Network Path][7]를 설정하여 장치에서 목적지(예: SaaS 애플리케이션)까지의 지연 시간을 측정하고 지연이 발생하는 홉을 찾으세요. 기본 동적 테스트는 관찰된 트래픽에서 시간당 최대 20개의 목적지를 선택합니다(Agent v7.85 이상 필요). 예시는 [사용자 장치에서 SaaS 애플리케이션까지의 네트워크 경로 추적하기][19]를 참조하세요.


## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[5]: /ko/infrastructure/process/
[6]: /ko/logs/
[7]: /ko/network_monitoring/network_path/setup/
[8]: /ko/integrations/wlan/
[9]: /ko/integrations/wincrashdetect/
[11]: /ko/infrastructure/end_user_device_monitoring/
[13]: /ko/integrations/event-viewer/?tab=logs
[14]: /ko/infrastructure/end_user_device_monitoring/setup/macos/
[15]: /ko/infrastructure/end_user_device_monitoring/setup/windows/
[16]: /ko/bits_ai/bits_chat/
[17]: /ko/mcp_server/
[18]: /ko/mcp_server/setup/
[19]: /ko/infrastructure/end_user_device_monitoring/#trace-network-paths-from-user-devices-to-saas-applications
[20]: /ko/integrations/battery/#data-collected
[23]: /ko/account_management/rbac/permissions/#custom-roles
[24]: /ko/account_management/rbac/permissions/#end-user-device-monitoring
[21]: /ko/infrastructure/end_user_device_monitoring/setup/macos/#set-up-network-path
[22]: /ko/infrastructure/end_user_device_monitoring/setup/windows/#set-up-network-path