---
description: Datadog에 대한 프로그래밍 방식의 대규모 액세스를 위해 API 키, 애플리케이션 키 및 단기 토큰을 관리하세요.
further_reading:
- link: /account_management/api-app-keys/
  tag: 설명서
  text: API 및 애플리케이션 키
- link: /account_management/api-app-keys/#scopes
  tag: 설명서
  text: 애플리케이션 키 범위
- link: /account_management/org_settings/service_accounts/
  tag: 설명서
  text: 서비스 계정
- link: /account_management/audit_trail/
  tag: 설명서
  text: Audit Trail
- link: /account_management/personal-access-tokens/
  tag: 설명서
  text: 개인 액세스 토큰(PAT)
- link: /account_management/service-access-tokens/
  tag: 설명서
  text: 서비스 액세스 토큰(SAT)
- link: /account_management/workload_identity_federation/
  tag: 설명서
  text: 워크로드 ID 페더레이션
title: 자격 증명 관리
---
## 개요 {#overview}

CI/CD 파이프라인, Terraform, 사용자 지정 통합 및 자동화 스크립트를 통해 Datadog과 프로그래밍 방식으로 상호 작용할 수 있습니다. 이러한 액세스를 가능하게 하는 키와 토큰을 관리하는 것은 보안 태세의 중요한 부분입니다. 유출되거나 과도한 권한이 부여된 키는 조직 전체의 데이터를 노출할 수 있습니다.

이 섹션에서는 Datadog의 5가지 프로그래밍 방식 자격 증명 유형, 대규모 관리 모범 사례 및 수명 주기 관리 전략을 다룹니다.

## 프로그래밍 방식 자격 증명 유형 {#types-of-programmatic-credentials}

| 자격 증명 | 용도 | 범위 | 수명 |
| :---- | :---- | :---- | :---- |
| **API 키** | Datadog으로 데이터(메트릭, 로그, 트레이스, 이벤트) 제출. Agent, 통합 및 데이터 제출 파이프라인에서 사용됩니다. | 조직 전체. API 키로 제출된 모든 데이터는 조직과 연결됩니다. | 장기 수명. 기본 제공 만료 없음. |
| **개인 액세스 토큰(PAT)** | 개별 사용자 API 액세스를 위한 단기 토큰. 사용자의 ID 및 권한에 연결됩니다. | 생성한 사용자의 권한으로 범위가 지정됨. | 단기 수명. 구성 가능한 만료 시간. |
| **서비스 액세스 토큰(SAT)** | 서비스 간 API 액세스를 위한 토큰으로, 짧은 유효 기간을 선택적으로 설정할 수 있습니다. 서비스 계정의 ID 및 권한에 연결됩니다. | 서비스 계정의 권한으로 범위가 지정됩니다. | 단기 수명(선택 사항). 구성 가능한 만료 시간. |
| **애플리케이션 키** | 데이터 읽기, 리소스 관리 및 관리 작업 수행을 위해 Datadog API에 액세스합니다. | 이를 생성한 사용자 또는 서비스 계정의 권한으로 범위가 지정됩니다. [범위][1]를 사용하여 추가로 제한할 수 있습니다. | 장기 수명. 기본 만료 기간 없음. |
| **RUM 클라이언트 토큰** | 최종 사용자의 브라우저에서 수집한 데이터를 특정 RUM 애플리케이션에 연결하는 데 사용됩니다. | 특정 RUM 애플리케이션으로 범위가 지정됩니다. | 장기 수명. 기본 만료 기간 없음. |

### 상황별 사용 가이드 {#when-to-use-which}

- **API 키**는 데이터 수집 전용입니다. 모든 Agent와 데이터 제출 파이프라인에 하나씩 필요합니다. 데이터 읽기나 리소스 관리 권한은 부여하지 않습니다.
- **PAT 및 SAT**가 권장되는 인증 방식입니다. 대화형 개발자 워크플로우에는 PAT를, 자동화된 파이프라인에는 SAT를 사용하세요. 수명이 짧아 유출 시 위험이 줄어듭니다.
- **애플리케이션 키**는 대시보드 읽기, 모니터 관리, 통합 구성 등 API 액세스에 사용되는 레거시 보안 비밀입니다. 이들은 생성한 사용자나 서비스 계정의 권한을 상속받으며, 수행할 수 있는 작업을 제한하기 위해 범위를 더 좁힐 수 있습니다.
- **RUM 클라이언트 토큰**은 RUM 데이터의 클라이언트 측 구현에 특화되어 있습니다.

## 대규모 자격 증명 관리를 위한 모범 사례 {#best-practices-for-managing-credentials-at-scale}

{{% collapse-content title="팀, 서비스 또는 환경당 키 하나씩 할당" %}}
단일 API 키나 애플리케이션 키를 여러 팀이나 서비스에서 공유하지 마세요. 키를 공유하면 누가 사용 중인지 감사할 수 없게 되며, 키를 취소하면 모든 사람에게 지장을 주게 됩니다.

- 데이터를 제출하는 각 팀이나 주요 서비스에 전용 API 키를 생성하세요.
- 각 자동화 파이프라인(예: Terraform, CI/CD, 사용자 지정 스크립트)에 SAT를 사용하는 전용 서비스 계정을 생성하세요.
- 소유자와 목적을 알 수 있도록 키에 설명적인 이름을 지정하세요(예: `payments-team-terraform` 또는 `ci-pipeline-staging`).
{{% /collapse-content %}}

{{% collapse-content title="보안 비밀의 범위를 필요한 최소한으로 제한" %}}
키의 [범위를 지정][1]하여 액세스할 수 있는 API 엔드포인트를 제한할 수 있습니다. 모니터 관리만 필요한 키에 사용자 관리나 로그 읽기 권한을 부여해서는 안 됩니다.

- 키를 생성할 때 액세스를 제한하도록 범위를 명시적으로 설정하세요.
- 보안 비밀의 권한은 이를 생성한 사용자나 서비스 계정의 권한을 초과할 수 없지만, 추가로 제한할 수 있으며 그렇게 하는 것이 좋습니다.
{{% /collapse-content %}}

{{% collapse-content title="수명이 짧은 토큰 사용" %}}
가능한 경우 수명이 긴 애플리케이션 키 대신 PAT나 SAT를 사용하세요. 수명이 짧은 토큰은 자동으로 만료되므로 토큰이 유출될 경우 노출 범위를 줄이고 특정 사용자나 서비스 계정에 연결된 더 명확한 Audit Trail을 남길 수 있습니다.

자동화된 파이프라인의 경우 서비스 계정을 사용하는 SAT가 권장되는 패턴입니다. 서비스 계정이 권한 경계를 정의하고, SAT는 해당 경계 내에서 시간 제한이 있는 액세스를 제공합니다. SAT는 필요할 때 수명이 길게 구성할 수 있지만, 짧은 만료 기간을 강력히 권장합니다.
{{% /collapse-content %}}

{{% collapse-content title="서비스 계정 사용" %}}
[서비스 계정][2]은 자동화를 위해 설계된 비인적 계정입니다. 이 계정은 개별 사용자와 독립적인 고유 역할 및 권한을 가집니다. 다음과 같은 경우 서비스 계정을 사용하세요.

- 자동화 파이프라인(Terraform, CI/CD)에 실제 사용자 계정과 연결되지 않아야 하는 API 액세스가 필요한 경우
- 직원의 재직 기간보다 오래 지속되는 서비스를 위한 안정적인 ID가 필요한 경우
- 실제 사용자의 액세스에 영향을 주지 않고 파이프라인의 권한 범위를 구체적으로 지정하려는 경우
{{% /collapse-content %}}

{{% collapse-content title="RUM 토큰에 인증된 프록시 사용" %}}
RUM 클라이언트 토큰에 [인증된 프록시][3]를 사용하면 최종 사용자에게 토큰이 숨겨지면서도 데이터가 올바른 RUM 애플리케이션으로 라우팅됩니다.
{{% /collapse-content %}}

## 키 수명 주기 관리 전략 {#strategies-for-key-lifecycle-management}

### 사용하지 않는 키 감사 {#audit-unused-keys}

시간이 지나면 키가 누적됩니다. 팀 구성원이 변경되고, 파이프라인이 폐기되며, 일회성 작업을 위해 생성된 키는 잊혀집니다. 다음 사항을 식별하기 위해 키를 정기적으로 감사하세요.

- **최근 사용 기록이 없는 키** 키를 90일 동안 사용하지 않았다면, 여전히 필요한지 조사하세요.
- **소유자를 알 수 없는 키** 키의 목적을 식별할 수 없다면, 해당 키는 폐기 대상입니다.

[Governance Console][4], [Safety Center][5] 및 [Audit Trail][6]을 사용하여 키 사용 패턴을 식별할 수 있습니다.

### 교체 주기 설정 {#establish-a-rotation-cadence}

수명이 긴 키라도 주기적으로 교체해야 합니다. 실용적인 주기:

- **API 키:** 분기별로 교체하거나 침해가 의심되는 경우 즉시 교체하세요.
- **애플리케이션 키:** 프로덕션 파이프라인의 경우 분기별로 교체하세요. 침해가 의심되거나 키를 생성한 사용자가 조직을 떠나는 경우 즉시 교체하세요.
- **PAT 및 SAT:** 교체가 필요하지 않습니다. PAT는 자동으로 만료됩니다. SAT를 수명이 길게 구성하더라도 분기별 교체를 권장합니다.

### 키를 코드로 관리 {#manage-keys-as-code}

[Terraform][7] 또는 기타 코드형 인프라(IaC) 도구를 통해 Datadog 구성을 관리하는 조직은 API 키와 애플리케이션 키도 코드로 관리할 수 있습니다. 이를 통해 다음과 같은 이점을 얻을 수 있습니다.

- 어떤 키가 존재하고 누가 생성했는지에 대한 버전 관리 기록
- 인프라 프로비저닝의 일부로 자동화된 키 생성
- 기존 IaC 검토 프로세스를 통한 더 쉬운 감사 및 수명 주기 관리

Terraform을 통해 키를 관리할 때는 실제 키 값을 Terraform 상태나 소스 코드가 아닌 비밀 관리자(HashiCorp Vault, AWS Secrets Manager, Azure Key Vault 등)에 저장하세요.

Datadog은 [Workload Identity Federation][8]을 통한 키 없는 인증도 지원합니다.

## Recommendations {#recommendations}

- **팀 또는 서비스당 하나의 키를 생성하세요.** 공유 키는 감사와 폐기 측면에서 위험 요소입니다.
- **애플리케이션 키의 범위를** 필요한 최소 권한으로 제한하세요.
API 액세스를 위해 수명이 긴 애플리케이션 키보다 - **PAT와 SAT를 사용하세요.**
자동화 파이프라인용 - **서비스 계정을 사용하세요**. 파이프라인 액세스를 개별 사용자 계정에 연결하지 마세요.
- **분기별로 키를 감사하세요.** 사용하지 않는 키를 제거하고, 퇴사자의 키를 교체하며, 프로덕션 키를 정기적으로 교체하세요.
- **키 값은 비밀 관리자에 저장하고**, 소스 코드, 환경 파일 또는 Terraform 상태에는 저장하지 마세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/account_management/api-app-keys/#scopes
[2]: /ko/account_management/org_settings/service_accounts/
[3]: /ko/data_security/real_user_monitoring/#authenticated-proxy
[4]: /ko/account_management/governance_console/
[5]: /ko/account_management/safety_center/
[6]: /ko/account_management/audit_trail/
[7]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs
[8]: /ko/account_management/workload_identity_federation/