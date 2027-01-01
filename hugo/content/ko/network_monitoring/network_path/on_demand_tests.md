---
description: Private Action Runner를 사용하여 Network Path에서 필요할 때 Datadog Agent 호스트의 Network
  Path 트레이스라우트를 실행합니다.
further_reading:
- link: /network_monitoring/network_path/setup
  tag: 설명서
  text: Network Path 설정
- link: /actions/private_actions/
  tag: 설명서
  text: Private Action Runner
- link: /actions/private_actions/execution_policies/
  tag: 설명서
  text: 실행 정책
is_beta: true
title: 온디맨드 테스트
---
<div class="alert alert-info">Network Path의 온디맨드 테스트는 미리 보기 상태입니다. 액세스 권한을 요청하려면 Datadog 담당자에게 문의하세요.</div>

## 개요 {#overview}

온디맨드 테스트를 사용하면 언제든지 소스 호스트에서 대상까지 Network Path 테스트를 실행할 수 있습니다. 방화벽 규칙이나 라우팅 업데이트와 같은 네트워크 변경 직후 경로를 확인하는 데 사용하세요. 또한 연결 문제가 발생할 때 이를 조사하는 데 사용할 수도 있습니다.

Network Path UI에서 온디맨드 테스트를 실행할 수 있습니다. 온디맨드 테스트는 소스 호스트의 Datadog Agent에 있는 [Private Action Runner][1]를 통해 실행됩니다.

## 전제 조건 {#prerequisites}

온디맨드 테스트를 설정하고 실행하려면 다음이 필요합니다.

- 소스 호스트의 Datadog Agent는 다음 조건을 충족해야 합니다.
    - [Private Action Runner 요구 사항][2]을 충족합니다.
    - **Private Action Runner** 기능이 있는 API 키를 사용합니다. 자세한 내용은 [소유자 없는 러너][3]를 참조하세요.
- 다음 권한:
    - **Execution Groups Write** (`execution_groups_write`) - [실행 정책 생성](#create-an-execution-policy)용.
    - **Network Path Test Run** (`network_path_test_run`) - 온디맨드 테스트 실행용.
    - **Network Path Data Read** (`network_path_config_read`) - 테스트 결과 보기용.

권한을 부여하려면 [Datadog 역할 권한][6]을 참조하세요.

## 설정 {#setup}

온디맨드 테스트를 설정하려면 다음 단계를 따릅니다.

각 소스 호스트에서 1. [Agent를 구성](#configure-the-agent)합니다.
해당 호스트에서 사용자가 온디맨드 테스트를 실행할 수 있도록 1. [실행 정책을 생성](#create-an-execution-policy)합니다.

### Agent 구성 {#configure-the-agent}

{{< tabs >}}
{{% tab "Linux" %}}

1. 다음 내용을 추가하여 `/etc/datadog-agent/system-probe.yaml`에서 `system-probe` 트레이스라우트 모듈을 활성화합니다.

   ```yaml
   traceroute:
     enabled: true
   ```

2. `/etc/datadog-agent/datadog.yaml`에서 Private Action Runner를 활성화하고 Network Path 작업을 허용합니다.

   ```yaml
   private_action_runner:
     enabled: true
     ## Enroll as ownerless with an API key that has the Private Action Runner capability.
     api_key_only_enrollment: true
     actions_allowlist:
       - com.datadoghq.remoteaction.networks.runNetworkPath
   ```

   자세한 내용은 [허용 목록 변경][1]을 참조하세요.

3. 구성 변경 사항을 적용하려면 Agent를 다시 시작합니다.

   ```shell
   sudo systemctl restart datadog-agent
   ```

[1]: /ko/actions/private_actions/set_up_agent_based/?tab=linux#change-the-allowlist

{{% /tab %}}
{{% tab "Windows" %}}

1. 다음 내용을 추가하여 `%ProgramData%\Datadog\system-probe.yaml`에서 `system-probe` 트레이스라우트 모듈을 활성화합니다.

   ```yaml
   traceroute:
     enabled: true
   ```

2. `%ProgramData%\Datadog\datadog.yaml`에서 Private Action Runner를 활성화하고 Network Path 작업을 허용합니다.

   ```yaml
   private_action_runner:
     enabled: true
     ## Enroll as ownerless with an API key that has the Private Action Runner capability.
     api_key_only_enrollment: true
     actions_allowlist:
       - com.datadoghq.remoteaction.networks.runNetworkPath
   ```

   자세한 내용은 [허용 목록 변경][1]을 참조하세요.

3. 구성 변경 사항을 적용하려면 Agent를 다시 시작합니다. 관리자 권한 PowerShell 프롬프트에서 다음을 실행합니다.

   ```powershell
   Restart-Service -Force datadogagent
   ```

[1]: /ko/actions/private_actions/set_up_agent_based/?tab=windows#change-the-allowlist

{{% /tab %}}
{{< /tabs >}}

Agent가 다시 시작되면 러너가 Datadog에 등록됩니다. [{{< ui >}}Actions{{< /ui >}} > {{< ui >}}Private Action Runners{{< /ui >}}][4]로 이동하여 소스 호스트용 러너가 나열되어 있는지 확인합니다.

### 실행 정책 생성 {#create-an-execution-policy}

`Run Network Path` 작업을 허용하고 소스 호스트의 Agent에 대한 **Targets**를 설정하는 [실행 정책을 생성][5]합니다. 온디맨드 테스트를 실행하는 사용자 및 팀에 액세스 권한을 부여합니다.

{{< img src="network_performance_monitoring/network_path/on_demand_execution_policy.png" alt="Allow 효과, Run network path 작업, hostname:auth-dotnet 대상 및 Access 설정이 포함된 실행 정책 양식입니다." style="width:60%;" >}}

## 온디맨드 테스트 실행 {#run-an-on-demand-test}

1. [Network Path][7]에서 경로를 엽니다.
2. {{< ui >}}Run Test Now{{< /ui >}}를 클릭합니다. Datadog은 동일한 프로토콜 및 포트를 사용하여 경로의 소스 호스트에서 대상까지 테스트를 실행합니다.

   {{< img src="network_performance_monitoring/network_path/on_demand_run_test_now.png" alt="auth-dotnet에서 1.1.1.1까지의 경로를 보여주는 Network Path 보기이며, Run Test Now 버튼이 강조 표시되어 있습니다." style="width:100%;" >}}

3. {{< ui >}}Test Runs{{< /ui >}} 탭에서 실행 상태를 확인합니다. 실행이 완료되면 클릭하여 홉별 경로를 확인합니다.

## 결과 보기 {#view-results}

온디맨드 테스트 결과는 특정 경로의 {{< ui >}}Test Runs{{< /ui >}} 탭에 다른 테스트 실행과 함께 표시됩니다.

{{< img src="network_performance_monitoring/network_path/on_demand_test_runs_tab.png" alt="auth-dotnet에서 1.1.1.1까지의 경로에 대한 Test Runs 탭으로, RTT, 패킷 손실, 홉 및 지터가 포함된 Triggered 실행 3개가 나열되어 있습니다." style="width:100%;" >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/actions/private_actions/
[2]: /ko/actions/private_actions/set_up_agent_based/#prerequisites
[3]: /ko/actions/private_actions/enroll_runner/#ownerless-runners
[4]: https://app.datadoghq.com/actions/private-action-runners
[5]: /ko/actions/private_actions/execution_policies/#create-an-execution-policy
[6]: /ko/account_management/rbac/permissions/
[7]: https://app.datadoghq.com/network/path