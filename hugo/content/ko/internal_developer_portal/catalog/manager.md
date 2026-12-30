---
description: Catalog를 완전하고 최신 상태로 유지하려면 권장 서비스 소유자와 코드 위치를 검토하세요.
further_reading:
- link: /internal_developer_portal/catalog/set_up/
  tag: 설명서
  text: Catalog 설정
- link: /internal_developer_portal/catalog/set_up/ownership/
  tag: 설명서
  text: 카탈로그 엔터티 소유권 정의
title: Catalog Manager
---
{{< callout url="https://www.datadoghq.com/product-preview/catalog-manager-preview/" btn_hidden="false" header="Join the Preview!" >}}
Catalog Manager는 미리 보기 상태입니다. 액세스를 요청하려면 이 양식을 사용하세요.
{{< /callout >}}

Catalog Manager는 코드 위치를 감지하고 서비스 소유자를 추천하여 Catalog를 완전하고 최신 상태로 유지하는 수동 작업을 줄여줍니다. 클릭 한 번으로 엔터티 정의를 수동으로 편집하는 대신 누락된 메타데이터를 채울 수 있습니다.

정확한 소유권과 코드 위치는 팀에 다음과 같은 도움을 줍니다.

- **문제 식별 및 해결**: 프로덕션에서 발생한 문제의 원인이 되는 코드를 찾아갑니다.
- **인시던트에 더 빠르게 대응**: 알림 및 인시던트를 영향을 받은 서비스를 소유한 팀으로 라우팅합니다.
- **소유권 명확화**: 모든 서비스에 상태와 표준에 대한 책임이 있는 팀을 지정합니다.

{{< img src="/internal_developer_portal/manager/catalog-manager.png" alt="Datadog의 Catalog Manager 페이지입니다." style="width:60%;">}}

## 전제 조건 {#prerequisites}

- 읽기 권한이 활성화된 [GitHub][1] 또는 [GitLab][2] 소스 코드 통합.
- 권장 사항을 기존 팀에 매핑할 수 있도록 조직에 설정된 [Datadog Teams][3]

## 권장 사항 검토 {#review-recommendations}

1. Datadog에서 {{< ui >}}IDP{{< /ui >}} > {{< ui >}}Catalog{{< /ui >}} > [{{< ui >}}Catalog Manager{{< /ui >}}][4]로 이동합니다.
1. (선택 사항) 목록을 전환하여 Datadog 팀과 관련된 권장 사항을 표시합니다.
   - 팀이 이미 소유한 엔터티
   - 팀이 소유해야 한다고 Datadog이 권장하는 엔터티
1. 작업 선택:
   - {{< ui >}}Accept{{< /ui >}}: 값을 Catalog의 엔터티에 저장합니다.
   - {{< ui >}}Dismiss{{< /ui >}}: 잘못된 권장 사항을 거부합니다.

권장 사항은 Catalog 표와 각 서비스의 측면 패널에도 표시됩니다.

### 코드로 관리되는 엔터티 업데이트 {#update-entities-managed-as-code}

권장 사항을 수락하면 해당 값이 Catalog에 저장됩니다. YAML 파일로 엔터티를 관리하는 경우 Datadog은 해당 파일에 값을 추가하기 위한 풀 요청도 자동으로 엽니다. 이후 동기화 시 수락된 값이 덮어쓰이지 않도록 풀 요청을 병합하세요.

풀 요청을 자동으로 열려면 Datadog에 다음이 필요합니다.
  - 조직에 대해 설정된 [GitHub 통합][1]
  - 변경을 수행하는 사용자에 대해 Datadog에 연결된 GitHub 계정
  - YAML 파일이 포함된 리포지토리에 대한 해당 사용자의 쓰기 권한

[설정][5]에서 자동 풀 요청을 해제할 수 있습니다. 해제하는 경우, 권장 사항을 수락한 후 YAML 파일을 수동으로 업데이트하세요.

## 권장 사항 작동 방식 {#how-recommendations-work}

### 서비스 소유자 권장 사항 {#service-owner-recommendations}

Datadog은 다음 신호를 사용하여 서비스 소유자를 권장합니다.

| 신호 | 설명 |
|---|---|
| **GitHub CODEOWNERS** | 서비스 코드가 GitHub `CODEOWNERS` 파일에서 이 팀에 할당된 경로에 있습니다. |
| **GitLab CODEOWNERS** | 서비스 코드가 GitLab `CODEOWNERS` 파일에서 이 팀에 할당된 경로에 있습니다. |
| **모니터 알림 라우팅** | 서비스의 모니터 알림이 이 온콜 팀으로 라우팅됩니다. |
| **모니터 태그** | 서비스의 모니터에 이 팀에 대한 `team` 태그가 있습니다. |

### 코드 위치 권장 사항 {#code-location-recommendations}

Datadog은 다음 신호를 사용하여 서비스 코드가 어디에 있는지 찾습니다. 각 권장 사항은 기반이 되는 신호를 보여줍니다.

| 신호 | 설명 |
|---|---|
| **수동 링크** | 서비스가 [Source Code Integration 설정][6]에서 이 저장소에 수동으로 연결되었습니다. |
| **APM SDK에 의해 보고됨** | 서비스의 APM SDK가 [이 저장소를 보고합니다][7]. |
| **커밋 일치** | 서비스의 APM 스팬에는 이 저장소의 커밋 ID가 포함되어 있습니다(예: `version` 태그에 포함). |
| **컨테이너 이미지 일치** | 서비스는 CI가 이 저장소에서 빌드한 컨테이너 이미지를 실행합니다. |
| **서비스 진입점** | Datadog은 저장소에서 서비스가 시작되는 파일을 찾았습니다. |
| **이름 일치** | 저장소 이름이 서비스 이름과 유사합니다. 수락하기 전에 검토하세요. |

대부분의 신호는 저장소만 감지합니다. **서비스 진입점**은 파일 경로도 감지할 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/integrations/github/configuration
[2]: https://app.datadoghq.com/integrations/gitlab-source-code?subPath=configuration
[3]: /ko/account_management/teams/
[4]: https://app.datadoghq.com/software?selectedComponent=suggestionsTable
[5]: https://app.datadoghq.com/software/settings/code-sync
[6]: https://app.datadoghq.com/source-code/setup/apm
[7]: /ko/source_code/service-mapping/