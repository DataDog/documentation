---
algolia:
  tags:
  - synthetics application key
  - synthetics access token
  - access_token_required
  - service access token
  - personal access token
description: 애플리케이션 키를 서비스 액세스 토큰, 개인 액세스 토큰 또는 워크로드 아이덴티티 페더레이션(Workload Identity
  Federation)으로 교체하여 API, Terraform 및 datadog-ci를 통해 Synthetic 테스트를 생성, 편집 및 실행하세요.
further_reading:
- link: /account_management/service-access-tokens/
  tag: Documentation
  text: 서비스 액세스 토큰
- link: /account_management/personal-access-tokens/
  tag: Documentation
  text: 개인 액세스 토큰
- link: /account_management/org_settings/service_accounts/
  tag: Documentation
  text: 서비스 계정
- link: /account_management/workload_identity_federation/
  tag: Documentation
  text: 워크로드 ID 페더레이션
- link: /continuous_testing/cicd_integrations/configuration
  tag: Documentation
  text: Continuous Testing 및 CI/CD 구성
title: 애플리케이션 키에서 액세스 토큰으로 마이그레이션
---
## Overview {#overview}

<div class="alert alert-warning"> <strong>2027-01-18</strong>부터 Datadog은 API를 사용하여 Synthetic 테스트 및 테스트 제품군을 생성, 편집 또는 실행할 때 액세스 토큰 또는 워크로드 아이덴티티 페더레이션(WIF)만 허용합니다. 이러한 작업에 애플리케이션 키를 사용하는 요청은 다음과 같은 <code>403 access_token_required</code> 오류와 함께 실패합니다.</div>

이는 [Terraform](#terraform), [`datadog-ci`](#datadog-ci)(`synthetics run-tests`, `synthetics deploy-tests`) 및 기타 API 클라이언트에 적용됩니다. Datadog 웹 앱에 대한 대화형 로그인 및 OAuth 기반 클라이언트는 이 변경의 영향을 받지 않습니다.

액세스 토큰은 모든 Synthetics API 작업에서 작동하므로 시행일 이전에 마이그레이션할 수 있습니다. 대체 자격 증명을 선택하려면 [자격 증명 선택](#choose-a-credential)을 참조하세요.

### 영향 여부 {#are-you-affected}

애플리케이션 키를 사용해 다음과 같은 자동화 방식으로 Synthetic 테스트 또는 테스트 제품군을 생성, 수정 또는 실행하는 경우 이 변경 사항의 영향을 받습니다.

- Terraform(`datadog_synthetics_test` 리소스)
- `datadog-ci` 및 이를 기반으로 구축된 CI 통합(예: [GitHub Action][5] 및 [Azure DevOps 확장][6])
- [Datadog API 클라이언트][7]
- [Synthetics API][8]를 호출하는 사용자 지정 스크립트

### 변경 이유{#why-this-change}

애플리케이션 키는 기본적으로 수명이 길고 권한 부여 범위가 필요하지 않으므로 공격자의 매력적인 표적이 됩니다. Synthetic 테스트는 민감한 자격 증명을 참조할 수 있으므로, Datadog은 이를 생성, 수정 및 실행하기 위해 명시적 권한 범위가 있는 액세스 토큰을 요구합니다. 이는 최소 권한 원칙을 강화하고 민감한 정보에 대한 무단 액세스 위험을 줄입니다.

## 자격 증명 선택 {#choose-a-credential}

| 사용 사례 | 권장 자격 증명 | 이유 |
|---|---|---|
| GitHub Actions나 AWS와 같이 WIF를 지원하는 플랫폼의 CI/CD 파이프라인 | [워크로드 아이덴티티 페더레이션][1] | 교체하거나 유출될 수 있는 저장된 비밀 정보가 없음 |
| CI/CD 파이프라인, Terraform, 예약된 작업 | [서비스 액세스 토큰][2] | 개별 사용자에게 귀속되지 않고 [서비스 계정][9]이 소유함; 만료일 지정은 선택 사항 |
| 개인 스크립트 및 일회성 API 호출 | [개인 액세스 토큰][3] | 본인의 사용자 계정에 귀속됨; 24시간에서 1년 사이로 만료일을 지정해야 함 |
| 대화형 명령줄 사용 | [Datadog Pup CLI][4] | 브라우저 로그인을 통한 OAuth 사용; 무인 자동화에는 적합하지 않음 |

Datadog은 자동화를 위해 서비스 계정을 권장합니다. PAT 소유자가 역할을 변경하거나 조직을 떠나면 PAT 작동이 중지됩니다.

서비스 액세스 토큰과 개인 액세스 토큰은 독립형 자격 증명이며 API 키가 필요하지 않습니다.

## 서비스 액세스 토큰으로 마이그레이션 {#migrate-to-a-service-access-token}

1. [**Organization Settings** > **Service Accounts**][10]에서 자동화에 사용하는 서비스 계정을 선택하세요. 계정이 없는 경우 [서비스 계정을 생성][11]하세요.
2. 자동화에 필요한 Synthetics 범위(예: `synthetics_read` 및 `synthetics_write`)를 지정해 [서비스 액세스 토큰을 생성][12]하세요. 자동화가 전역 변수나 비공개 위치도 관리하는 경우 `synthetics_global_variable_write` 또는 `synthetics_private_location_write`과 같은 해당 범위를 추가하세요.
3. `DD_APP_KEY` 환경 변수나 CI 보안 저장소 등 애플리케이션 키가 구성된 모든 곳에서 애플리케이션 키를 새 토큰으로 교체하세요. 도구별 설정은 [도구 업데이트](#update-your-tools)를 참조하세요.
4. 새 토큰으로 자동화가 작동하는지 확인한 후, Datadog 조직의 다른 곳에서 사용되지 않는다면 [애플리케이션 키를 폐기][13]하세요. API 키가 애플리케이션 키와 페어링된 경우, 다른 워크플로에서 필요하지 않다면 [API 키를 폐기][14]할 수도 있습니다.

대신 개인 액세스 토큰을 사용하려면 [**Personal Settings** > **Access Tokens**][15]에서 토큰을 생성하고 동일한 단계를 따르세요. 자세한 내용은 [개인 액세스 토큰 생성][16]을 참조하세요.

## 도구 업데이트 {#update-your-tools}

### Terraform {#terraform}

액세스 토큰은 모든 버전의 [Datadog Terraform 공급자][17]에서 작동하므로:  `app_key` 공급자 인수 또는 `DD_APP_KEY` 환경 변수에 애플리케이션 키 대신 토큰을 설정하세요.

버전 4.11.0부터 공급자는 `bearer_token` 인수 또는 `DD_BEARER_TOKEN` 환경 변수를 통한 네이티브 Bearer 토큰 인증도 지원합니다.

```hcl
provider "datadog" {
  bearer_token = var.datadog_access_token
}
```

저장된 자격 증명 없이 Terraform을 실행하려면 [워크로드 아이덴티티 페더레이션][18]을 참조하세요.

### datadog-ci {#datadog-ci}

액세스 토큰은 모든 버전의 [`datadog-ci`][19]에서 작동하므로:  애플리케이션 키(`DD_APP_KEY` 또는 `DATADOG_APP_KEY`) 대신 토큰을 설정하세요.

버전 5.29.0부터는 `DD_ACCESS_TOKEN` 환경 변수 또는 `--accessToken` 플래그를 사용하여 토큰을 설정할 수도 있습니다. 이 옵션을 사용하면 `datadog-ci`에 API 키나 애플리케이션 키가 필요하지 않습니다.

```shell
export DD_ACCESS_TOKEN="<ACCESS_TOKEN>"
datadog-ci synthetics run-tests --public-id abc-def-ghi
```

[GitHub Action][5] 및 [Azure DevOps 확장][6]과 같이 `datadog-ci`을 래핑하는 CI 통합의 경우, 애플리케이션 키 대신 액세스 토큰을 설정하세요.

### API 및 API 클라이언트 {#api-and-api-clients}

`Authorization` 헤더에 액세스 토큰을 Bearer 토큰으로 전달하세요. 이 방법은 API 키가 필요하지 않습니다.

```shell
curl -X POST "https://api.{{< region-param key="dd_site" >}}/api/v1/synthetics/tests/trigger/ci" \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"tests": [{"public_id": "abc-def-ghi"}]}'
```

스크립트나 API 클라이언트가 이미 `DD-APPLICATION-KEY` 헤더를 전송하는 경우, 해당 헤더에 액세스 토큰을 대신 전달할 수 있습니다. `DD-APPLICATION-KEY` 헤더에 유효한 액세스 토큰이 있으면 Datadog은 토큰으로만 인증하며 `DD-API-KEY` 헤더는 평가하지 않습니다.

## Troubleshooting {#troubleshooting}

`403 access_token_required`
: 애플리케이션 키로 인증된 요청입니다. [서비스 액세스 토큰으로 마이그레이션](#migrate-to-a-service-access-token)에 설명된 대로 애플리케이션 키를 액세스 토큰으로 교체하세요.

`403 Forbidden` 액세스 토큰으로
: 작업에 필요한 범위가 토큰에 없습니다. 토큰을 편집하여 누락된 Synthetics 범위를 추가하세요. 새 토큰을 생성하지 않고 기존 토큰의 범위를 업데이트할 수 있습니다.

이 마이그레이션에 대한 도움이 필요하면 [Datadog 지원팀][20]에 문의하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/account_management/workload_identity_federation/
[2]: /ko/account_management/service-access-tokens/
[3]: /ko/account_management/personal-access-tokens/
[4]: https://github.com/DataDog/pup
[5]: /ko/continuous_testing/cicd_integrations/github_actions
[6]: /ko/continuous_testing/cicd_integrations/azure_devops_extension
[7]: /ko/extend/community/libraries/#api-and-dogstatsd-client-libraries
[8]: /ko/api/latest/synthetics/
[9]: /ko/account_management/org_settings/service_accounts/
[10]: https://app.datadoghq.com/organization-settings/service-accounts
[11]: /ko/account_management/org_settings/service_accounts/#create-service-account
[12]: /ko/account_management/service-access-tokens/#create-a-service-access-token
[13]: /ko/account_management/api-app-keys/#remove-application-keys
[14]: /ko/account_management/api-app-keys/#revoke-api-keys-or-remove-client-tokens
[15]: https://app.datadoghq.com/personal-settings/access-tokens
[16]: /ko/account_management/personal-access-tokens/#create-a-personal-access-token
[17]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs
[18]: /ko/account_management/workload_identity_federation/#run-the-datadog-terraform-provider-from-github-actions
[19]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-synthetics
[20]: /ko/help/