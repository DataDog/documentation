---
description: AI 에이전트와 Datadog MCP Server, Pup CLI 및 파이프라인 빌더의 Bits AI를 사용하여 Observability
  Pipelines에서 파이프라인을 빌드, 검사, 업데이트 및 삭제하는 방법을 알아보세요.
disable_toc: false
further_reading:
- link: mcp_server/tools/#observability-pipelines
  tag: 설명서
  text: Observability Pipelines MCP 도구
- link: cli/
  tag: 설명서
  text: Pup CLI
- link: https://docs.datadoghq.com/api/latest/observability-pipelines/
  tag: 설명서
  text: Observability Pipelines API
title: AI 에이전트를 통한 Observability Pipelines 관리
---
## 개요 {#overview}

AI 에이전트를 사용하여 다음 방법으로 파이프라인을 빌드하고 유지 관리할 수 있습니다.

- [파이프라인 빌더의 Bits](#bits-in-the-pipeline-builder): Observability Pipelines UI에서 Bits에게 파이프라인 검사, 유효성 검사, 빌드 및 편집을 요청하세요. Bits는 MCP Server 도구 세트가 수행하는 모든 작업을 수행할 수 있으며 파이프라인을 업데이트할 수도 있습니다. 변경 사항을 배포하기 전에 각 변경 사항을 검토할 수 있습니다.
- [Datadog MCP Server](#datadog-mcp-server): Claude Code 또는 Cursor와 같은 AI 에이전트를 `observability-pipelines` 도구 세트에 연결하여 파이프라인을 검사, 유효성 검사 및 생성하세요.
- [Pup CLI](#pup-cli): AI 에이전트가 Pup 명령을 실행하여 파이프라인 나열, 생성, 업데이트 및 삭제와 같이 API에서 사용 가능한 모든 작업을 수행하도록 하세요.

| 작업 | 파이프라인 빌더의 Bits | MCP Server | Pup CLI |
|---|---|---|---|
| 파이프라인 나열 및 검사 | {{< X >}} | {{< X >}} | {{< X >}} |
| 구성 유효성 검사 | {{< X >}} | {{< X >}} | {{< X >}} |
| 파이프라인 생성 | {{< X >}} | {{< X >}} | {{< X >}} |
| 파이프라인 업데이트하기 | {{< X >}} | | {{< X >}} |
| 파이프라인 삭제 | | | {{< X >}} |

새 파이프라인은 [Worker를 설치][1]하기 전까지는 데이터를 처리하지 않습니다. 변경 사항에는 UI에서 수행한 변경 사항과 동일한 [권한][2]이 적용됩니다.

활성 파이프라인에 대한 업데이트가 이루어지는 방식은 변경에 사용된 도구에 따라 다릅니다.

- **파이프라인 빌더의 Bits**: 변경 사항은 파이프라인의 Edit 페이지에 유지됩니다. {{< ui >}}Next: Deploy changes{{< /ui >}}을 클릭할 때까지 파이프라인은 배포된 구성을 계속 실행합니다.
- **Pup CLI 및 API**: 검토 또는 배포 단계가 없습니다. 새 구성이 Worker로 푸시되며 파이프라인을 실행 중인 모든 Worker에서 **즉시 적용됩니다**.

<div class="alert alert-warning">에이전트가 파이프라인을 업데이트하도록 허용하기 전에 <a href="#risks-of-updating-pipelines-with-pup-or-the-api">Pup 또는 API를 사용한 파이프라인 업데이트의 위험</a>을 확인하세요.</div>

## 파이프라인 빌더의 Bits {#bits-in-the-pipeline-builder}

{{< callout url="#" btn_hidden="true">}}
파이프라인 빌더의 Bits는 미리 보기 상태입니다. 액세스 권한을 요청하려면 계정 관리자에게 문의하세요.
{{< /callout >}}

Bits로 파이프라인을 만들려면:

1. [{{< ui >}}Create pipeline{{< /ui >}}][8] 페이지에서 원하는 파이프라인을 설명하거나, 제안된 파이프라인 중 하나를 선택하거나, {{< ui >}}Let Bits guide you{{< /ui >}}을 클릭하세요. Bits는 파이프라인 빌더에서 초안을 열고 한 번에 하나의 구성 요소씩 빌드합니다. 각 단계는 캔버스에서 미리 볼 수 있으며, 추가되거나 변경되는 구성 요소가 강조 표시됩니다.
1. 강조 표시된 구성 요소를 클릭하여 설정을 검토한 다음, 단계를 수락하거나 거부하세요. 사용자 지정 함수와 필터 쿼리를 주의 깊게 확인하세요. 단계를 자동으로 수락하려면 Bits에서 {{< ui >}}Auto-approve{{< /ui >}}을 켜세요.
1. Bits가 완료되면 파이프라인을 검토하고 {{< ui >}}Next: Install{{< /ui >}}을 클릭하여 Worker를 설치하고 파이프라인을 배포하세요. Bits는 초안을 배포하지 않습니다.

배포된 파이프라인을 업데이트하려면:

1. 파이프라인을 열고 Bits에 변경을 요청하세요. Bits는 캔버스에서 각 단계를 미리 보고 변경되는 구성 요소를 강조 표시합니다.
1. 강조 표시된 구성 요소를 클릭하여 설정을 검토한 다음, 단계를 수락하거나 거부하세요. 사용자 지정 함수와 필터 쿼리를 주의 깊게 확인하세요. 수락된 단계는 자동으로 배포되지 않으며, 파이프라인은 현재 구성을 계속 실행합니다.
1. {{< ui >}}Next: Deploy changes{{< /ui >}}을 클릭하여 수락된 변경 사항을 배포하세요. 페이지를 떠나거나 새로고침하면 배포되지 않은 변경 사항이 삭제됩니다.

## Datadog MCP Server {#datadog-mcp-server}

`observability-pipelines` 도구 세트를 사용하면 AI 에이전트가 파이프라인을 나열 및 설명하고, 각 소스, 프로세서, 대상의 필드를 조회하고, 구성을 검증하고, 파이프라인을 생성할 수 있습니다. 이 도구 세트는 기존 파이프라인을 업데이트하거나 삭제할 수 없습니다. 파이프라인을 업데이트하려면 Datadog은 [파이프라인 빌더의 Bits](#bits-in-the-pipeline-builder)를 사용할 것을 권장합니다.

1. [Datadog MCP Server를 설정합니다][4].
1. `observability-pipelines`를 MCP Server 엔드포인트의 `toolsets` 쿼리 매개변수에 추가하세요. 예:
   
1. 에이전트에게 파이프라인에 대해 물어보세요. 예를 들면 다음과 같습니다.
   - 'Prod Agent Logs 파이프라인이 무엇을 하는지 설명해 주세요.'
   - 'Datadog Agent로부터 로그를 수신하고, 디버그 로그를 제외하며, 나머지는 Datadog으로 전송하는 로그 파이프라인을 생성해 주세요.'

도구 목록 및 각 도구에 필요한 권한은 [Observability Pipelines 도구][5]를 참조하세요.

## Pup CLI {#pup-cli}

<div class="alert alert-danger"><code>pup obs-pipelines update</code> 배포 단계나 자동 롤백 없이 새 구성을 실행 중인 Worker에 직접 푸시합니다. 파이프라인을 실행하는 모든 Worker가 최신 버전이고, 구성에서 참조하는 모든 보안 비밀, 환경 변수, 파일(TLS 인증서, 보강 표 파일, 자격 증명 파일 등)이 각 Worker 호스트에 존재하는 경우에만 사용하세요. <a href="#risks-of-updating-pipelines-with-pup-or-the-api">Pup 또는 API를 사용하여 파이프라인을 업데이트할 때의 위험</a>을 참조하세요.</div>

[Pup][6]은 AI 에이전트 및 자동화를 위한 Datadog의 명령줄 인터페이스입니다. 이 `obs-pipelines` 명령은 업데이트 및 삭제를 포함하여 파이프라인 수명 주기 전체를 다룹니다.

| 명령 | 설명 |
|---|---|
| `pup obs-pipelines list` | 파이프라인 목록 |
| `pup obs-pipelines get` | 파이프라인 구성 JSON으로 가져오기 |
| `pup obs-pipelines validate` | 생성하지 않고 구성 유효성 검사하기 |
| `pup obs-pipelines create` | JSON 파일에서 파이프라인 생성하기 |
| `pup obs-pipelines diff` | JSON 파일과 실행 중인 파이프라인 비교하기 |
| `pup obs-pipelines update` | JSON 파일에서 파이프라인 업데이트하기 변경 사항은 즉시 적용됩니다. |
| `pup obs-pipelines delete` | 배포된 파이프라인을 포함한 파이프라인 삭제하기 |

Pup은 [Observability Pipelines API][3] 형식을 사용합니다. 각 명령의 인수와 옵션은 [Pup 명령 참조][12]를 확인하거나 `pup obs-pipelines --help`을 실행하세요.

### Pup 또는 API를 사용하여 파이프라인을 업데이트할 때의 위험 {#risks-of-updating-pipelines-with-pup-or-the-api}

- **변경 사항은 즉시 적용됩니다.** Pup은 새 구성을 Worker에 푸시합니다. 초안, 검토 또는 배포 단계가 없으며 자동 롤백도 없습니다.
- **이전 버전의 Worker에는 유효성 검사만으로 충분하지 않습니다.** `pup obs-pipelines validate`은 최신 Worker 버전을 기준으로 구성을 확인합니다. 유효성 검사를 통과한 구성이라도 이전 버전의 Worker와 호환되지 않을 수 있습니다. 파이프라인 빌더 UI는 추가 검사를 실행하여 구성이 Worker 버전과 호환되지 않을 때 경고를 표시하지만, Pup과 API는 그렇지 않습니다.
- **구성을 로드하지 못하면 파이프라인이 중단됩니다.** Worker가 새 구성을 로드할 수 없는 경우, 이전 구성으로 되돌아가는 대신 파이프라인 실행을 중단합니다. 수정된 구성을 푸시할 때까지 해당 Worker에서 파이프라인이 데이터를 처리하지 않습니다. 이렇게 하면 모든 워커가 동일한 구성을 사용하여 데이터를 처리하게 됩니다.
- **Pup은 워커 오류를 보고하지 않습니다.** API가 구성을 수락하는 즉시 `pup obs-pipelines update` 작업이 성공합니다. 워커가 구성을 로드했는지 여부는 알려주지 않습니다.

Pup을 사용한 파이프라인 업데이트:

1. 파이프라인을 실행하는 [모든 워커를 최신 버전으로 업그레이드][9]합니다. 그럴 수 없는 경우, 대신 [파이프라인 빌더의 Bits](#bits-in-the-pipeline-builder) 또는 UI에서 변경합니다.
1. 나중에 복원할 수 있도록 `pup obs-pipelines get`을 사용해 현재 구성을 백업 파일로 저장합니다. API가 두 필드를 모두 포함한 구성을 거부하므로, 레거시 `processors` 필드가 여전히 있으면 파일에서 해당 필드를 제거하고 `processor_groups`는 유지합니다.
1. 백업 사본을 만들어 프로세서 설정을 변경하는 등의 편집을 합니다.
1. 구성이 참조하는 모든 보안 정보, 파일 및 [환경 변수][10]가 각 워커 호스트에 있는지 확인합니다.
1. `pup obs-pipelines validate` 및 `pup obs-pipelines diff`로 변경 사항을 확인합니다.
1. `pup obs-pipelines update`으로 변경 사항을 적용합니다.
1. 소스, 대상 또는 관련 보안 정보를 추가, 업데이트 또는 삭제한 경우, 변경 사항이 적용되도록 워커를 다시 시작합니다. [기존 Pipelines 업데이트][7]를 참조하세요.
1. 워커가 새 구성을 로드했고 데이터가 흐르고 있는지 확인합니다. 문제를 조사하려면 [모니터링 및 문제 해결][11]을 참조하세요. 데이터가 흐르지 않으면 `pup obs-pipelines update`를 사용하여 즉시 백업을 복원합니다.

AI 에이전트가 사용자를 대신하여 Pup을 실행하는 경우, `pup obs-pipelines update` 또는 `pup obs-pipelines delete`을 실행하기 전에 사용자의 승인을 요청하도록 AI 에이전트를 구성합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/observability_pipelines/configuration/install_the_worker/
[2]: /ko/observability_pipelines/configuration/access_control/
[3]: /ko/api/latest/observability-pipelines/
[4]: /ko/mcp_server/setup/
[5]: /ko/mcp_server/tools/#observability-pipelines
[6]: /ko/cli/
[7]: /ko/observability_pipelines/configuration/update_existing_pipelines/
[8]: /ko/observability_pipelines/configuration/set_up_pipelines/
[9]: /ko/observability_pipelines/guide/upgrade_worker/
[10]: /ko/observability_pipelines/guide/environment_variables/
[11]: /ko/observability_pipelines/monitoring_and_troubleshooting/
[12]: https://github.com/DataDog/pup/blob/main/docs/COMMANDS.md