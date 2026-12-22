---
description: Claude Code, Codex, Cursor와 같은 코딩 Agent를 Trajectory 후크를 통해 AI Guard로
  보호하세요.
further_reading:
- link: /security/ai_guard/setup/
  tag: 설명서
  text: AI Guard 설정하기
- link: /security/ai_guard/policies/
  tag: 설명서
  text: AI Guard 정책 관리
- link: https://github.com/datadog-labs/trajectory
  tag: 소스 코드
  text: Trajectory
private: true
title: 코딩 Agent
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard는 {{< region-param key="dd_site_name" >}} 사이트에서 지원되지 않습니다.</div>
{{< /site-region >}}

{{< callout url="https://www.datadoghq.com/product-preview/coding-agent-security-guardrails/" header="false" >}}
코딩 Agent용 AI Guard는 현재 미리 보기 상태입니다.
{{< /callout >}}

AI Guard는 Claude Code, Codex, Cursor와 같이 개발자가 컴퓨터에서 실행하는 코딩 Agent를 보호할 수 있습니다. AI Guard는 각 코딩 Agent 세션의 프롬프트, 도구 호출 및 도구 결과를 실시간으로 평가합니다. 안전하지 않은 작업이 실행되기 전에 차단할 수 있습니다.

AI Guard는 개발자를 신뢰할 수 있는 대상으로 간주하며, 개발자가 요청한 내용과 일치하지 않는 작업을 플래그로 표시합니다. 예로는 파일이나 웹 페이지에 숨겨진 지침(간접 프롬프트 주입), 자격 증명을 읽거나 보내려는 시도, 파괴적인 명령 및 악성 패키지 설치 등이 있습니다.

## 코딩 Agent용 AI Guard 작동 방식 {#how-ai-guard-for-coding-agents-works}

코딩 Agent용 AI Guard는 코딩 Agent의 후크를 통해 연결되는 Datadog의 오픈 소스 도구인 [Trajectory][1] 내부에서 실행됩니다.

1. Trajectory는 사용자가 선택한 각 코딩 Agent에 후크를 설치합니다.
1. 개발자가 프롬프트를 제출하거나 코딩 Agent가 도구를 호출하거나 도구 결과를 수신할 때, 후크는 최근 대화 내용을 AI Guard로 보냅니다.
1. AI Guard는 적용 가능한 [정책](#configure-policies)의 설정을 사용하여 대화 내용을 평가하고 이유와 함께 `ALLOW` 또는 `DENY` 작업을 반환합니다.
1. 차단이 설정되어 있고 작업이 `DENY`인 경우, 후크는 프롬프트나 도구 호출을 중지하고 개발자는 그 이유를 확인하게 됩니다.

도구 결과에 대한 차단은 해당 결과를 생성한 도구 호출을 취소할 수 없습니다. 차단은 코딩 Agent가 해당 결과를 사용하지 못하도록 합니다.

Trajectory는 차단 없이 결과를 기록하는 관찰 모드나 작업을 차단할 수 있는 강제 적용 모드에서 실행됩니다. [구성 옵션](#configuration-options) 섹션을 참조하세요.

## 지원되는 코딩 Agent {#supported-coding-agents}

AI Guard는 다음 코딩 Agent를 지원합니다.

- Claude Code
- Codex
- Cursor
- GitHub Copilot CLI
- Kiro CLI

Kiro CLI는 프롬프트를 중지할 수 없습니다. AI Guard가 프롬프트를 차단하면 Kiro CLI는 모델에 이를 거부하도록 지시합니다.

코딩 Agent용 AI Guard는 Trajectory가 지원하는 플랫폼을 지원합니다. Agent 버전 및 플랫폼 요구 사항은 Trajectory 문서의 [지원되는 클라이언트][3]를 참조하세요.

## 지원되는 기능 {#supported-features}

AI Guard는 코딩 Agent에 대해 다음과 같은 보호 기능을 제공합니다.

- **가드레일**: 프롬프트 주입, 자격 증명 도용, 파괴적인 명령과 같은 위협이 있는지 각 프롬프트와 도구 호출을 확인합니다. AI Guard는 안전하지 않은 프롬프트와 도구 호출을 차단할 수 있습니다.
- **공급망 보호**: [Supply Chain Firewall][2]을 사용하여 코딩 Agent가 설치하는 각 패키지를 확인하며, 악성 패키지를 차단할 수 있습니다.
- **민감 데이터 스캔**: 코딩 Agent 세션에서 API 키 및 비밀번호와 같은 비밀 정보를 탐지합니다. AI Guard는 비밀 정보를 보고하지만, 이를 차단하거나 가리지는 않습니다.

가드레일 및 공급망 보호는 [차단 기능을 켠](#turn-on-blocking) 후에만 작업을 차단합니다.

## 전제 조건 {#prerequisites}

코딩 Agent용 AI Guard는 Datadog Agent나 Datadog SDK를 사용하지 않습니다. Trajectory는 각 개발자 컴퓨터에서 Datadog으로 평가를 직접 전송합니다.

1. AI Guard [권한][4]이 있는지 확인하세요.
1. [API 키 및 애플리케이션 키를 생성합니다][5]. `ai_guard_evaluate` 범위 외에도 애플리케이션 키에 `appsec_vm_read` 범위를 추가하세요. 이 범위가 없으면 AI Guard는 공급망 보호를 건너뜁니다.

## 코딩 Agent용 AI Guard 설치 및 활성화 {#install}

{{< tabs >}}
{{% tab "개별 개발자" %}}

1. 환경 변수에 API 키와 애플리케이션 키를 설정하세요.

   ```bash
   export DD_API_KEY=<YOUR_API_KEY>
   export DD_APP_KEY=<YOUR_APPLICATION_KEY>
   ```

1. 관찰 모드에서 Trajectory 설치 프로그램을 실행하세요. 이 명령은 [개인정보 보호 모드](#privacy-mode)의 값을 `unredacted`로 설정하여 전체 프롬프트와 도구 콘텐츠를 Datadog에 저장합니다.

   ```bash
   bash <(curl -fsSL https://raw.githubusercontent.com/datadog-labs/trajectory/main/install.sh) --security --security-mode observe --security-privacy unredacted
   ```

   메시지가 표시되면 Datadog 사이트를 선택하세요. 설치 프로그램은 두 키를 모두 운영 체제 키체인에 저장합니다. 그런 다음 발견된 각 지원 코딩 Agent에 대해 AI Guard를 켭니다.

1. 코딩 Agent를 다시 시작하세요.

이미 Trajectory를 사용 중이라면 동일한 명령을 실행하세요. 설치 프로그램은 Trajectory 구성을 유지하고 코딩 Agent에 AI Guard를 추가합니다.

설치 시 다른 옵션을 설정하려면 [구성 옵션](#configuration-options) 섹션을 참조하세요.

{{% /tab %}}
{{% tab "관리형 플릿(MDM)" %}}

Jamf Pro 또는 Microsoft Intune과 같은 MDM 또는 UEM 제품으로 AI Guard를 배포하려면 [관리형 엔드포인트 관리자 가이드][1]를 따르세요.

[1]: https://github.com/datadog-labs/trajectory/blob/main/docs/MANAGED-ENDPOINTS.md
{{% /tab %}}
{{< /tabs >}}

### 설치 프로그램 없이 AI Guard 활성화 {#enable-ai-guard-without-the-installer}

비밀 저장소와 같은 자체 도구로 AI Guard를 켜려면 키체인에 두 키를 모두 저장하고 설정 명령을 실행하세요.

```bash
<COMMAND_THAT_PRINTS_YOUR_API_KEY> | trajectory config set-secret dd_api_key --stdin
<COMMAND_THAT_PRINTS_YOUR_APPLICATION_KEY> | trajectory config set-secret dd_app_key --stdin
trajectory plugins security setup --mode observe --clients cc,codex,cursor
```

`--clients` 값을 보호하려는 코딩 Agent의 클라이언트 ID로 바꾸세요.

| 코딩 Agent       | 클라이언트 ID |
|--------------------|-----------|
| Claude Code        | `cc`      |
| Codex              | `codex`   |
| Cursor             | `cursor`  |
| GitHub Copilot CLI | `copilot` |
| Kiro CLI           | `kiro`    |

## 구성 옵션 {#configuration-options}

설치 프로그램을 실행할 때 다음 옵션을 설정하거나 나중에 Trajectory CLI로 변경할 수 있습니다. 관리형 플릿의 경우 관리형 구성에서 설정하세요. [관리형 엔드포인트 관리자 가이드][6]를 참조하세요.

### 모드 {#mode}

이 모드는 AI Guard가 코딩 Agent 작업을 차단할 수 있는지 여부를 제어합니다.
- `observe` (기본값): AI Guard는 각 작업을 평가하고 결과를 기록하지만 아무것도 차단하지 않습니다. 이 모드를 사용하여 차단을 켜기 전에 결과를 검토하고 정책을 조정하세요.
- `enforce`: AI Guard가 작업을 차단할 수 있습니다. 차단을 수행하려면 정책 적용 모드도 {{< ui >}}Block unsafe{{< /ui >}}이어야 합니다. [차단 켜기](#turn-on-blocking) 섹션을 참조하세요.

| 시점               | 플래그 또는 명령                     |
|--------------------|-------------------------------------|
| 설치 시    | `--security-mode <MODE>`            |
| 설치 후 | `trajectory plugins security setup` |

설치 후 모드를 변경하려면 다음 명령을 실행하세요. `<CLIENT_IDS>` 값을 보호하려는 코딩 Agent의 [클라이언트 ID](#enable-ai-guard-without-the-installer)로 바꾸고, `enforce` 확인을 위해 `--yes`를 추가하세요.

```bash
trajectory plugins security setup --mode <MODE> --clients <CLIENT_IDS>
```

### 개인정보 보호 모드 {#privacy-mode}

개인정보 보호 모드는 각 평가 결과와 함께 Trajectory가 Datadog에 저장할 콘텐츠를 제어합니다.
- `coding_agent` (기본값): Trajectory는 메시지 콘텐츠를 제거하고 작업, 이유, 공격 범주와 같은 메타데이터만 유지합니다.
- `unredacted`: Trajectory는 전체 프롬프트와 도구 콘텐츠를 저장합니다.

| 시점               | 플래그 또는 명령                                  |
|--------------------|--------------------------------------------------|
| 설치 시    | `--security-privacy <PRIVACY_MODE>`              |
| 설치 후 | `trajectory plugins modules evaluator configure` |

설치 후 개인정보 보호 모드를 변경하려면 다음을 실행하세요.

```bash
trajectory plugins modules evaluator configure agent-security ai_guard --privacy-mode <PRIVACY_MODE>
```

## 설치 확인 {#verify}

1. `trajectory plugins security status`을 실행하여 AI Guard가 켜져 있는지, 어떤 모드인지 확인합니다.
1. `trajectory doctor`을 실행하여 키를 포함한 Trajectory 설치를 확인합니다. Trajectory가 키를 읽을 수 없으면 평가가 실패하고 코딩 Agent는 보호 없이 계속 작동합니다.
1. 보호된 코딩 Agent에서 세션을 시작한 다음, 해당 평가가 AI Guard {{< ui >}}Investigate{{< /ui >}} 탭에 나타나는지 확인합니다.

## 정책 구성 {#configure-policies}

코딩 Agent에는 사용자 지정 Agent 정책과 별도로 자체 AI Guard 정책이 있습니다. 코딩 Agent 정책은 사용자 지정 Agent 정책과 동일한 [정책 설정][8]을 가집니다. 이 정책의 범위는 서비스 및 환경이 아닌 Claude Code나 Codex와 같은 코딩 Agent입니다.

코딩 Agent 정책을 관리하려면 AI Guard {{< ui >}}Policies{{< /ui >}} 탭에서 {{< ui >}}Coding Agents{{< /ui >}}을 선택한 다음, [정책 편집 또는 생성][9]을 수행합니다. 정책은 가장 덜 구체적인 것부터 가장 구체적인 것까지 다음과 같습니다.

1. 모든 코딩 Agent에 적용되는 기본 정책
1. 특정 코딩 Agent에 대한 정책

요청에 일치하는 정책이 여러 개인 경우, AI Guard는 가장 구체적인 정책을 적용합니다. 상속은 사용자 지정 Agent 정책과 동일하게 작동합니다. [정책 범위 및 상속][10]을 참조하세요.

[도구 정책][11]의 경우, 코딩 Agent가 사용하는 도구 이름을 사용합니다(예: Claude Code의 셸 도구에는 `Bash`). [민감 데이터 스캔][12]은 모니터링 전용입니다. AI Guard는 탐지 결과를 보고하지만, Trajectory는 코딩 Agent가 모델에 보내는 데이터를 마스킹하지 않습니다.

## 차단 켜기 {#turn-on-blocking}

관찰 모드에서 결과를 검토하고 정책을 조정한 후:

1. 코딩 Agent 정책에서 {{< ui >}}Enforcement mode{{< /ui >}} 값을 {{< ui >}}Block unsafe{{< /ui >}}로 설정합니다. [정책 편집 또는 생성][9]을 참조하세요.
1. 각 개발자 컴퓨터에서 [모드](#mode)를 `enforce`로 설정합니다. `<CLIENT_IDS>` 자리에 보호하는 코딩 Agent의 [클라이언트 ID](#enable-ai-guard-without-the-installer)를 넣습니다.

   ```bash
   trajectory plugins security setup --mode enforce --clients <CLIENT_IDS> --yes
   ```

Trajectory는 각 코딩 Agent에서 차단된 요청을 처리하므로 차단을 위해 코딩 Agent를 변경할 필요는 없습니다.

## 결과 보기 {#view-results}

코딩 Agent 평가를 보려면 AI Guard {{< ui >}}Investigate{{< /ui >}} 탭에서 `@ai_guard.coding_agent:*` 기준으로 필터링합니다. 모든 평가를 보관하려면 [AI Guard 스팬에 대한 보존 필터 생성][13]을 수행하세요. 평가를 볼 수 있는 사용자를 제한하려면 [AI Guard 스팬에 대한 액세스 제한][14]을 참조하세요.

## 코딩 Agent에 대해 AI Guard 비활성화 {#disable}

AI Guard를 끄고 후크를 제거하려면 보호 중인 코딩 Agent의 [클라이언트 ID](#enable-ai-guard-without-the-installer)를 사용하여 다음 명령을 실행합니다. Trajectory 관찰 기능은 계속 작동합니다.

```bash
trajectory plugins security disable --clients cc,codex,cursor --remove-hooks
```

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/datadog-labs/trajectory
[2]: /ko/security/code_security/software_composition_analysis/supply_chain_firewall/
[3]: https://github.com/datadog-labs/trajectory/blob/main/docs/SUPPORTED-CLIENTS.md
[4]: /ko/security/ai_guard/setup/#permissions
[5]: /ko/security/ai_guard/setup/#create-keys
[6]: https://github.com/datadog-labs/trajectory/blob/main/docs/MANAGED-ENDPOINTS.md
[8]: /ko/security/ai_guard/policies/#policy-settings
[9]: /ko/security/ai_guard/policies/#edit-or-create-a-policy
[10]: /ko/security/ai_guard/policies/#policy-scope-and-inheritance
[11]: /ko/security/ai_guard/policies/#tools-policies
[12]: /ko/security/ai_guard/policies/#sensitive-data-scanning
[13]: /ko/security/ai_guard/setup/#retention-filter
[14]: /ko/security/ai_guard/setup/#limit-access